// Rozpočet v bezhlavém prohlížeči: po dokončení mostovky má hráč v ruce levnější prut i mimo
// první úroveň, překročení rozpočtu hra řekne hned při stavbě (částka, cenovky u nejdražších
// prutů) a pruty z mostovky mimo cestu jdou jedním klikem vyměnit za levnější prut (jeden krok
// Zpět). Most nad rozpočtem jde zkoušet nanečisto: výsledek se nepočítá, pruh řekne, o kolik
// je most dražší, a nabídne výměnu mostovky nebo zlevnění podle zkoušky (pruty s rezervou za
// levnější prvek); do zlomu takový most nejde. Komise a most, který se zvedá, výměnu
// nenabízejí. Telefon 390 × 844 česky i anglicky.
// Mosty se načítají jen přes Import (`nactiMostImportem`), jak to dělá hráč.
import { mkdirSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { preview, type PreviewServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Kreslic } from "../../src/data/kreslic";
import { navrhNaText, type NavrhMostu } from "../../src/data/navrh";
import type { DavkaDeniku, UdalostDeniku } from "../../src/denik/udalosti";
import { PRIPADY } from "../../urovne/havarie/index";
import { RESENI } from "../../urovne/reseni";
import { nactiMostImportem } from "./pomoc";

const SLOZKA = process.env.MM_SNIMKY ?? new URL("./vystup/", import.meta.url).pathname;
const PLATNO = "#obrazovka-uroven canvas.vykres__platno";

let server: PreviewServer;
let prohlizec: Browser;
let adresa: string;
const chyby: string[] = [];

const telo = (s: Page, atribut: string): Promise<string | null> => s.locator("body").getAttribute(`data-${atribut}`);
const bezMezer = (text: string): string => text.replace(/[  ]/g, " ");
const hlaseni = (s: Page) => s.locator('[data-udaj="hlaseni"]');
const vymenit = (s: Page) => s.locator('[data-udaj="hlaseni"] [data-akce="vymenit-mostovku"]');
const stavRozpoctu = (s: Page): Promise<string | null> => s.locator("#obrazovka-uroven .rozpocet").getAttribute("data-stav");
/** Tlačítko úspory v pruhu výsledku a totéž zlevnění v hlášení při stavbě. */
const usporaVPruhu = (s: Page) => s.locator('.vysledek [data-akce="zlevnit"]');
const zlevnitVHlaseni = (s: Page) => s.locator('[data-udaj="hlaseni"] [data-akce="zlevnit"]');
const cisloHrace = (s: Page): Promise<string> => s.evaluate(() => window.localStorage.getItem("mostmistr.hrac") ?? "");

/** Dávky deníku, jak je hra poslala (náhledový server je jen potvrzuje). */
const davkyDeniku: DavkaDeniku[] = [];

function prijimejDenik(kam: PreviewServer): void {
  const zapamatuj = (zadost: IncomingMessage, odpoved: ServerResponse): void => {
    const casti: Buffer[] = [];
    zadost.on("data", (cast: Buffer) => casti.push(cast));
    zadost.on("end", () => {
      try {
        davkyDeniku.push(JSON.parse(Buffer.concat(casti).toString("utf8")) as DavkaDeniku);
      } catch {
        // Nečitelná dávka test nezajímá.
      }
      odpoved.statusCode = 204;
      odpoved.end();
    });
  };
  kam.middlewares.stack.unshift({ route: "/api/denik", handle: zapamatuj });
}

/** Události deníku jednoho hráče, v pořadí, jak je hra zapsala. */
function udalostiHrace(hrac: string): UdalostDeniku[] {
  return davkyDeniku
    .filter((d) => d.hlavicka.hrac === hrac)
    .sort((a, b) => a.hlavicka.zacatek - b.hlavicka.zacatek || a.poradi - b.poradi)
    .flatMap((d) => d.udalosti);
}

async function pockejNaUdalost(hrac: string, druh: string, podminka: (u: UdalostDeniku) => boolean = () => true): Promise<UdalostDeniku> {
  await expect.poll(() => udalostiHrace(hrac).some((u) => u.druh === druh && podminka(u)), { timeout: 30_000 }).toBe(true);
  return udalostiHrace(hrac).filter((u) => u.druh === druh && podminka(u)).at(-1)!;
}

/** Most autora s obyčejnými pruty z těžkého trámu: drží, ale stojí víc, než úroveň dovolí. */
function celyZTezkehoDreva(id: string): NavrhMostu {
  const most = RESENI[id]!.pruchod;
  return { ...most, pruty: most.pruty.map((p) => (p.prvek === "drevo-lehke" ? { ...p, prvek: "drevo-tezke" as const } : p)) };
}

/** Pustí zkoušku mezerníkem, počká na výpočet a skočí na konec přehrávání: pruh výsledku je vidět. */
async function zkousejDoVysledku(s: Page): Promise<void> {
  await s.locator(PLATNO).focus();
  await s.keyboard.press("Space");
  await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 120_000 });
  expect(await telo(s, "zkouska")).toBe("hotovo");
  await s.locator('[data-akce="na-konec"]').click();
  await s.locator(".vysledek").waitFor({ state: "visible" });
}

/**
 * Most 1-03 pro průchod (100 400 Kč, rozpočet 110 000 Kč) se svislicemi ve 4 a 8 m z mostovky
 * místo lehkého trámu (108 200 Kč: ještě se vejde). Svislice ve 12 m z mostovky ho přetáhne.
 */
function mostSeSvislicemiZMostovky(svislice: readonly number[]): NavrhMostu {
  const most = RESENI["1-03"]!.pruchod;
  const podleId = new Map(most.stycniky.map((st) => [st.id, st]));
  return {
    ...most,
    pruty: most.pruty.map((p) => {
      const a = podleId.get(p.a)!;
      const b = podleId.get(p.b)!;
      const svisla = a.x === b.x && svislice.includes(a.x) && Math.min(a.y, b.y) === 0;
      return svisla ? { ...p, prvek: "mostovka-drevo" as const } : p;
    }),
  };
}

async function novyKontext(volby: Parameters<Browser["newContext"]>[0] = {}): Promise<{ kontext: BrowserContext; s: Page }> {
  const kontext = await prohlizec.newContext({ locale: "cs-CZ", viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, ...volby });
  const s = await kontext.newPage();
  s.on("pageerror", (chyba) => chyby.push(chyba.message));
  s.on("console", (zprava) => {
    if (zprava.type() === "error") chyby.push(zprava.text());
  });
  return { kontext, s };
}

async function otevri(s: Page, id: string, jazyk = ""): Promise<void> {
  await s.goto(`${adresa}?uroven=${id}${jazyk ? `&jazyk=${jazyk}` : ""}`);
  await s.locator(PLATNO).waitFor();
  const zavrit = s.locator('#okno-zadani[open] button[value="zavrit"]');
  if ((await zavrit.count()) > 0) await zavrit.click();
}

async function bodSveta(s: Page, x: number, y: number): Promise<{ x: number; y: number }> {
  return s.evaluate(
    ([sx, sy, volic]) => {
      const platno = document.querySelector<HTMLCanvasElement>(volic as string)!;
      const [kx, ky, m] = platno.dataset.kamera!.split(";").map(Number) as [number, number, number];
      const o = platno.getBoundingClientRect();
      return { x: o.left + o.width / 2 + ((sx as number) - kx) * m, y: o.top + o.height / 2 - ((sy as number) - ky) * m };
    },
    [x, y, PLATNO] as const,
  );
}

async function tahni(s: Page, od: [number, number], po: [number, number]): Promise<void> {
  const a = await bodSveta(s, ...od);
  const b = await bodSveta(s, ...po);
  await s.mouse.move(a.x, a.y);
  await s.mouse.down();
  await s.mouse.move(b.x, b.y, { steps: 4 });
  await s.mouse.up();
}

/** Nic na stránce není širší než okno. */
async function nepretika(s: Page): Promise<void> {
  expect(await s.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

beforeAll(async () => {
  mkdirSync(SLOZKA, { recursive: true });
  server = await preview({ preview: { port: 4231, strictPort: false, host: "127.0.0.1" }, logLevel: "silent" });
  prijimejDenik(server);
  const mistni = server.resolvedUrls?.local[0];
  if (!mistni) throw new Error("Náhledový server neoznámil adresu.");
  adresa = mistni;
  prohlizec = await chromium.launch();
});

afterAll(async () => {
  await prohlizec?.close();
  await new Promise<void>((hotovo) => server?.httpServer.close(() => hotovo()));
  expect(chyby).toEqual([]);
});

describe("levnější prut v ruce po dokončení mostovky", () => {
  for (const [id, delka] of [["1-02", 12], ["1-03", 16]] as const) {
    it(`${id}: po dokončení mostovky má hráč v ruce Lehký trám, tlačítko blikne a krátké hlášení to řekne`, async () => {
      const { kontext, s } = await novyKontext();
      await otevri(s, id);
      const mostovka = s.locator('.paleta [data-prvek="mostovka-drevo"]');
      const lehky = s.locator('.paleta [data-prvek="drevo-lehke"]');
      expect(await mostovka.getAttribute("aria-pressed")).toBe("true");
      // Jeden tah přes celé údolí: editor ho rozdělí na čtyřmetrové díly a mostovka je hotová.
      await tahni(s, [0, 0], [delka, 0]);
      await expect.poll(() => telo(s, "prvek-prepnut")).toBe("drevo-lehke");
      expect(await lehky.getAttribute("aria-pressed")).toBe("true");
      expect(await lehky.getAttribute("data-prepnuto")).toBe("ano");
      expect(await hlaseni(s).innerText()).toBe("V ruce máš levnější „Lehký trám“.");
      await s.screenshot({ path: `${SLOZKA}/rozpocet-prepnuti-${id}.png` });
      // Zvýraznění je krátké.
      await expect.poll(() => lehky.getAttribute("data-prepnuto"), { timeout: 5_000 }).toBeNull();
      // Kdo si mostovku vezme zpátky, tomu ji hra už nebere.
      await mostovka.click();
      await tahni(s, [4, 0], [4, 2]);
      await expect.poll(() => telo(s, "pruty")).toBe(String(delka / 4 + 1));
      expect(await mostovka.getAttribute("aria-pressed")).toBe("true");
      await kontext.close();
    });
  }

  it("1-02: díl, který mostovku dokončí a zároveň přetáhne rozpočet, nechá svítit upozornění s výměnou", async () => {
    // Nález recenze M19: hlášení o přepnutí prvku upozornění na rozpočet přepsalo a po šesti
    // sekundách nezbylo nic, ani částka, ani tlačítko.
    const { kontext, s } = await novyKontext();
    await otevri(s, "1-02");
    await tahni(s, [0, 0], [8, 0]);
    await expect.poll(() => telo(s, "pruty")).toBe("2");
    // Podpěry a horní pás z mostovky (hráč ji má pořád v ruce): most je těsně pod rozpočtem.
    const tahy: [[number, number], [number, number]][] = [[[2, -3], [4, 0]], [[4, 0], [4, 3]], [[8, 0], [8, 3]], [[4, 3], [8, 3]]];
    for (const [od, po] of tahy) await tahni(s, od, po);
    await expect.poll(() => telo(s, "pruty")).toBe("6");
    expect(await stavRozpoctu(s)).not.toBe("nad");
    await tahni(s, [8, 0], [12, 0]);
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    // Prvek se přepnul (tlačítko v paletě to ukazuje), ale slovo má rozpočet.
    expect(await telo(s, "prvek-prepnut")).toBe("drevo-lehke");
    expect(bezMezer(await hlaseni(s).innerText())).toMatch(/^O [\d ]+ Kč nad rozpočtem\. Vyměnit za „Lehký trám“$/);
    // Hlášení s tlačítkem samo nemizí.
    await s.waitForTimeout(7000);
    expect(await vymenit(s).isVisible()).toBe(true);
    expect(bezMezer(await hlaseni(s).innerText())).toMatch(/nad rozpočtem/);
    await kontext.close();
  });

  it("most, který se zvedá (7-01): po dokončení mostovky se nic nepřepíná", async () => {
    const { kontext, s } = await novyKontext();
    await otevri(s, "7-01");
    await tahni(s, [0, 0], [6, 0]);
    await tahni(s, [6, 0], [12, 0]);
    await expect.poll(() => telo(s, "pruty")).toBe("2");
    expect(await telo(s, "prvek-prepnut")).toBeNull();
    expect(await s.locator('.paleta [data-prvek="mostovka-ocel"]').getAttribute("aria-pressed")).toBe("true");
    await kontext.close();
  });
});

describe("rozpočet při stavbě a výměna mostovky jedním klikem", () => {
  it("1-03: překročení řekne hned s částkou a tlačítkem; výměna zlevní most, jde vzít zpět a zkouška se pak pustí", async () => {
    const { kontext, s } = await novyKontext();
    await otevri(s, "1-03");
    await nactiMostImportem(s, navrhNaText(mostSeSvislicemiZMostovky([4, 8])));
    await expect.poll(() => telo(s, "pruty")).toBe("13");
    expect(await stavRozpoctu(s)).not.toBe("nad");
    // Import hotové mostovky prvek v ruce nepřepíná: v ruce zůstává mostovka.
    expect(await telo(s, "prvek-prepnut")).toBeNull();
    // Svislice ve 12 m z mostovky: cena přeleze rozpočet.
    await tahni(s, [12, 0], [12, 3]);
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("O 2 100 Kč nad rozpočtem. Vyměnit za „Lehký trám“");
    expect(await hlaseni(s).getAttribute("data-druh")).toBe("varovani");
    expect(await vymenit(s).innerText()).toBe("Vyměnit za „Lehký trám“");
    expect(bezMezer((await vymenit(s).getAttribute("title")) ?? "")).toBe("Pruty z mostovky mimo cestu (prutů: 3) změní na „Lehký trám“ a ušetří až 11 700 Kč. Jde vzít zpět.");
    // Ukazatel v liště je nad rozpočtem výrazný: žlutý rámeček a tučná částka.
    const lista = s.locator("#obrazovka-uroven .rozpocet");
    expect(await lista.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe("rgb(255, 209, 102)");
    expect(await lista.locator(".rozpocet__castka").evaluate((e) => getComputedStyle(e).fontWeight)).toBe("600");
    // Hlášení nezakrývá most: leží nad jeho nejvyšším styčníkem nebo vedle něj.
    const box = (await hlaseni(s).boundingBox())!;
    const levyHorni = await bodSveta(s, 0, 3);
    const pravyDolni = await bodSveta(s, 16, 0);
    expect(box.y + box.height <= levyHorni.y || box.x + box.width <= levyHorni.x || box.x >= pravyDolni.x).toBe(true);
    await s.screenshot({ path: `${SLOZKA}/rozpocet-prekroceno.png` });
    await s.locator("#obrazovka-uroven .lista").screenshot({ path: `${SLOZKA}/rozpocet-lista-nad.png` });

    // Výměna klávesnicí: tlačítko jde zaměřit a stisknout Enterem.
    await vymenit(s).focus();
    await s.keyboard.press("Enter");
    await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Vyměněno prutů: 3. Most stojí 100 400 Kč.");
    expect(await s.locator('[data-udaj="cena"]').innerText().then(bezMezer)).toBe("100 400 Kč");
    expect(await telo(s, "pruty")).toBe("13");
    // V ruce zůstala mostovka: výměna mění most, ne nástroj.
    expect(await s.locator('.paleta [data-prvek="mostovka-drevo"]').getAttribute("aria-pressed")).toBe("true");
    await s.screenshot({ path: `${SLOZKA}/rozpocet-vymeneno.png` });

    // Jeden krok Zpět vrátí všechny tři pruty; hlášení o překročení se po kroku Zpět neopakuje.
    await s.locator('[data-akce="zpet"]').first().click();
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    expect(bezMezer(await s.locator('[data-udaj="cena"]').innerText())).toBe("112 100 Kč");
    expect(await vymenit(s).count()).toBe(0);
    // Věta „Vyměněno… Most stojí 100 400 Kč“ po kroku Zpět už neplatí a nesvítí.
    expect(await hlaseni(s).innerText()).toBe("");

    // Zkouška se pustí nanečisto: hlášení to střídmě řekne a háček nese částku.
    const hrac = await cisloHrace(s);
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Space");
    expect(await telo(s, "rezim")).toBe("zkouska");
    expect(await telo(s, "nanecisto")).toBe("2100");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Zkouška nanečisto: most je o 2 100 Kč nad rozpočtem.");
    expect(await hlaseni(s).getAttribute("data-druh")).toBe("info");
    await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 120_000 });
    expect(await telo(s, "zkouska")).toBe("hotovo");
    await s.locator('[data-akce="na-konec"]').click();
    await s.locator(".vysledek").waitFor({ state: "visible" });
    // Pruh: provoz přešel, most je dražší. Žádné razítko, žádná medaile, žádná další úroveň.
    expect(await s.locator(".vysledek").getAttribute("data-stav")).toBe("nanecisto");
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("ZKOUŠKA NANEČISTO");
    // (Tenhle most provoz unesl, ale těžké svislice z mostovky na něm něco zlomily: pruh neříká „drží“.)
    expect(bezMezer(await s.locator('[data-udaj="vysledek-veta"]').innerText())).toBe("Přešli a přejeli všichni (4). Něco se ale na mostě porušilo a je o 2 100 Kč nad rozpočtem.");
    expect(await telo(s, "kod-priciny")).toBe("nad-rozpoctem");
    expect(await s.locator('[data-udaj="verdikt"]').isVisible()).toBe(false);
    expect(await s.locator('[data-udaj="vysledek-medaile-pruh"] [data-ziskana="true"]').count()).toBe(0);
    expect(await s.locator('.vysledek [data-akce="dalsi"]').isVisible()).toBe(false);
    // Nic se nezapočítalo: úroveň nemá rekord ani paměť prošlých mostů.
    const ulozeno = await s.evaluate(() => [window.localStorage.getItem("mostmistr.ulozeni") ?? "", window.localStorage.getItem("mostmistr.prosle") ?? "", window.localStorage.getItem("mostmistr.galerie") ?? ""]);
    expect(ulozeno[0]).not.toContain('"pruchod":true');
    expect(ulozeno[1]).not.toContain("1-03");
    expect(ulozeno[2]).not.toContain("1-03");
    // Mostovka mimo cestu: pruh nabízí tutéž výměnu jako hlášení při stavbě, jako hlavní tlačítko.
    expect(await usporaVPruhu(s).innerText()).toBe("Vyměnit za „Lehký trám“");
    expect(await usporaVPruhu(s).getAttribute("data-druh")).toBe("mostovka");
    expect(await usporaVPruhu(s).getAttribute("class")).toContain("tlacitko--hlavni");
    expect(await s.locator('.vysledek [data-akce="upravit"]').getAttribute("class")).not.toContain("tlacitko--hlavni");
    await s.screenshot({ path: `${SLOZKA}/rozpocet-nanecisto-mostovka.png` });
    // Deník: zkouška nese, o kolik byl most dražší, a nabídka se zapsala (při stavbě i v pruhu).
    expect((await pockejNaUdalost(hrac, "zkouska.konec")).data).toMatchObject({ pruchod: false, pricina: "nad-rozpoctem", nadRozpoctem: 2100, medaile: { pruchod: false, rozpocet: false, mistrovska: false } });
    expect(udalostiHrace(hrac).some((u) => u.druh === "zkouska.odmitnuta")).toBe(false);
    await usporaVPruhu(s).click();
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(await telo(s, "nanecisto")).toBeNull();
    await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Vyměněno prutů: 3. Most stojí 100 400 Kč.");
    // Po výměně se zkouška pustí načisto a most autora projde.
    await zkousejDoVysledku(s);
    expect(await telo(s, "nanecisto")).toBeNull();
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("MOST OBSTÁL");
    expect(await usporaVPruhu(s).isVisible()).toBe(false);
    expect(await s.locator('[data-udaj="verdikt"]').isVisible()).toBe(true);
    const nabidky = udalostiHrace(hrac).filter((u) => u.druh === "rozpocet.nabidka").map((u) => u.data);
    expect(nabidky).toEqual([
      { druh: "mostovka", kde: "stavba", prutu: 3, usetri: 11_700, o: 2100 },
      { druh: "mostovka", kde: "vysledek", prutu: 3, usetri: 11_700, o: 2100 },
    ]);
    expect(udalostiHrace(hrac).filter((u) => u.druh === "rozpocet.vymena").map((u) => u.data?.kde)).toEqual(["stavba", "vysledek"]);
    await kontext.close();
  }, 240_000);

  it("1-04: most z těžkých trámů projde zkouškou nanečisto, zlevní se z hlášení i z pruhu výsledku a v rozpočtu projde", async () => {
    const { kontext, s } = await novyKontext();
    await otevri(s, "1-04");
    const hrac = await cisloHrace(s);
    await nactiMostImportem(s, navrhNaText(celyZTezkehoDreva("1-04")));
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    // Po Importu hlášení řekne částku; nabídnout nemá co (mostovka leží jen na cestě a zkouška ještě nebyla).
    expect(bezMezer(await hlaseni(s).innerText())).toBe("O 16 800 Kč nad rozpočtem.");
    expect(await hlaseni(s).locator("button").count()).toBe(0);
    // Výkres ukazuje cenovky u tří nejdražších prutů (pořadí prutu:cena), mostovka na cestě žádnou nemá.
    await expect.poll(() => telo(s, "cenovky")).toMatch(/^\d+:\d+;\d+:\d+;\d+:\d+$/);
    const ceny = (await telo(s, "cenovky"))!.split(";").map((c) => Number(c.split(":")[1]));
    expect(ceny).toEqual([...ceny].sort((a, b) => b - a));
    expect(Number((await telo(s, "cenovky"))!.split(":")[0])).toBeGreaterThan(6);
    await s.screenshot({ path: `${SLOZKA}/rozpocet-cenovky.png` });

    // Zkouška nanečisto: běží, hlášení to říká, a když most drží, pruh nabídne zlevnění.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Space");
    expect(await telo(s, "rezim")).toBe("zkouska");
    expect(await telo(s, "nanecisto")).toBe("16800");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Zkouška nanečisto: most je o 16 800 Kč nad rozpočtem.");
    await s.screenshot({ path: `${SLOZKA}/rozpocet-nanecisto-bezi.png` });
    await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 120_000 });
    await s.locator('[data-akce="na-konec"]').click();
    await s.locator(".vysledek").waitFor({ state: "visible" });
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("ZKOUŠKA NANEČISTO");
    expect(bezMezer(await s.locator('[data-udaj="vysledek-veta"]').innerText())).toBe("Most drží, ale je o 16 800 Kč nad rozpočtem.");
    expect(await s.locator('[data-udaj="verdikt"]').isVisible()).toBe(false);
    expect(await usporaVPruhu(s).innerText()).toBe("Zlevnit");
    expect(await usporaVPruhu(s).getAttribute("data-druh")).toBe("zlevneni");
    expect(bezMezer((await usporaVPruhu(s).getAttribute("title")) ?? "")).toBe(
      "Pruty s rezervou (prutů: 3) vymění za levnější prvek a ušetří 20 800 Kč. Je to odhad: rozhodne další zkouška. Jde vzít zpět.",
    );
    await s.screenshot({ path: `${SLOZKA}/rozpocet-nanecisto-pruh.png` });
    // Podrobnosti: proč není medaile za průchod a že se zkouška nepočítá.
    await s.locator('[data-akce="vysledek-sbalit"]').click();
    expect(bezMezer(await s.locator('[data-udaj="vysledek-shrnuti"]').innerText())).toContain("Zkouška byla nanečisto: most stojí 216 800 Kč a rozpočet úrovně je 200 000 Kč.");
    expect(bezMezer(await s.locator('[data-udaj="vysledek-medaile"]').innerText())).toContain("most je o 16 800 Kč nad rozpočtem úrovně");
    await s.screenshot({ path: `${SLOZKA}/rozpocet-nanecisto-podrobnosti.png` });

    // „Upravit most“: při stavbě nabídne totéž zlevnění hlášení (pruh už vidět není).
    await s.locator('.vysledek [data-akce="upravit"]').click();
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("O 16 800 Kč nad rozpočtem. Zlevnit");
    await s.screenshot({ path: `${SLOZKA}/rozpocet-zlevnit-pri-stavbe.png` });
    await zlevnitVHlaseni(s).click();
    await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Vyměněno prutů: 3, ušetřeno 20 800 Kč. Most je v rozpočtu; jestli drží, ukáže zkouška.");
    expect(bezMezer(await s.locator('[data-udaj="cena"]').innerText())).toBe("196 000 Kč");
    expect(await telo(s, "pruty")).toBe("20");
    expect(await telo(s, "cenovky")).toBeNull();
    await s.screenshot({ path: `${SLOZKA}/rozpocet-zlevneno.png` });
    // Jeden krok Zpět vrátí všechny tři pruty; hlášení o zlevnění po něm nesvítí.
    await s.locator('[data-akce="zpet"]').first().click();
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    expect(bezMezer(await s.locator('[data-udaj="cena"]').innerText())).toBe("216 800 Kč");
    expect(await hlaseni(s).innerText()).toBe("");

    // Podruhé totéž z pruhu výsledku jedním klikem.
    await zkousejDoVysledku(s);
    expect(await usporaVPruhu(s).innerText()).toBe("Zlevnit");
    await usporaVPruhu(s).click();
    expect(await telo(s, "rezim")).toBe("stavba");
    await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Vyměněno prutů: 3, ušetřeno 20 800 Kč. Most je v rozpočtu; jestli drží, ukáže zkouška.");
    // Zkouška v rozpočtu projde a počítá se.
    await zkousejDoVysledku(s);
    expect(await telo(s, "nanecisto")).toBeNull();
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("MOST OBSTÁL");
    expect(await s.locator('.vysledek [data-akce="dalsi"]').isVisible()).toBe(true);
    expect(await s.evaluate(() => window.localStorage.getItem("mostmistr.ulozeni") ?? "")).toContain('"pruchod":true');
    // Deník: dvě zkoušky nanečisto, nabídka zlevnění v pruhu i při stavbě, dvě provedená zlevnění.
    const konce = udalostiHrace(hrac).filter((u) => u.druh === "zkouska.konec").map((u) => [u.data?.pruchod, u.data?.nadRozpoctem, u.data?.pricina]);
    expect(konce).toEqual([[false, 16_800, "nad-rozpoctem"], [false, 16_800, "nad-rozpoctem"], [true, null, null]]);
    expect(udalostiHrace(hrac).filter((u) => u.druh === "rozpocet.nabidka").map((u) => `${String(u.data?.druh)}/${String(u.data?.kde)}/${String(u.data?.prutu)}`)).toEqual([
      "zlevneni/vysledek/3",
      "zlevneni/stavba/3",
      "zlevneni/vysledek/3",
    ]);
    expect(udalostiHrace(hrac).filter((u) => u.druh === "rozpocet.zlevneni").map((u) => u.data)).toEqual([
      { prutu: 3, usetreno: 20_800, zustalo: 0, vRozpoctu: true, kde: "stavba" },
      { prutu: 3, usetreno: 20_800, zustalo: 0, vRozpoctu: true, kde: "vysledek" },
    ]);
    await kontext.close();
  }, 300_000);

  it("1-03: zlevnění ve dvou kolech (lehčí most má při další zkoušce rezervu větší); most, který nanečisto spadne, má běžný verdikt s dovětkem", async () => {
    const { kontext, s } = await novyKontext();
    await otevri(s, "1-03");
    // Most autora celý z těžkého trámu (143 600 Kč, rozpočet 110 000 Kč): tlačený horní pás
    // a krajní šikminy napoprvé rezervu na lehký trám nemají.
    const drahy = celyZTezkehoDreva("1-03");
    await nactiMostImportem(s, navrhNaText(drahy));
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    await zkousejDoVysledku(s);
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("ZKOUŠKA NANEČISTO");
    // Zlevnění tu je (pět prutů), ale do rozpočtu nestačí: hlášení po něm řekne, kolik zbývá.
    expect(await usporaVPruhu(s).innerText()).toBe("Zlevnit");
    await usporaVPruhu(s).click();
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Vyměněno prutů: 5, ušetřeno 30 400 Kč. Pořád o 3 200 Kč nad rozpočtem: uber pruty.");
    expect(await hlaseni(s).getAttribute("data-druh")).toBe("varovani");
    expect(await stavRozpoctu(s)).toBe("nad");
    // Další zkouška nanečisto: lehčí most tlačí horní pás míň a jeden jeho díl už lehký trám unese.
    await zkousejDoVysledku(s);
    expect(bezMezer(await s.locator('[data-udaj="vysledek-veta"]').innerText())).toBe("Most drží, ale je o 3 200 Kč nad rozpočtem.");
    expect(bezMezer((await usporaVPruhu(s).getAttribute("title")) ?? "")).toContain("(prutů: 1) vymění za levnější prvek a ušetří 6 400 Kč");
    await usporaVPruhu(s).click();
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Vyměněno prutů: 1, ušetřeno 6 400 Kč. Most je v rozpočtu; jestli drží, ukáže zkouška.");
    await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
    // Třetí zkouška je načisto a projde.
    await zkousejDoVysledku(s);
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("MOST OBSTÁL");
    await s.locator('.vysledek [data-akce="upravit"]').click();

    // Most nad rozpočtem, který nanečisto neobstojí: tentýž drahý most bez obou vnitřních šikmin
    // (střední pole pak nic nedrží v trojúhelníku) a se svislicemi z mostovky.
    const podleId = new Map(drahy.stycniky.map((st) => [st.id, st]));
    const sikmaZeStredu = (p: NavrhMostu["pruty"][number]): boolean => {
      const [a, b] = [podleId.get(p.a)!, podleId.get(p.b)!];
      return a.x !== b.x && a.y !== b.y && ((a.x === 8 && a.y === 0) || (b.x === 8 && b.y === 0));
    };
    const svisla = (p: NavrhMostu["pruty"][number]): boolean => podleId.get(p.a)!.x === podleId.get(p.b)!.x;
    expect(drahy.pruty.filter(sikmaZeStredu)).toHaveLength(2);
    const vratky = { ...drahy, pruty: drahy.pruty.filter((p) => !sikmaZeStredu(p)).map((p) => (svisla(p) ? { ...p, prvek: "mostovka-drevo" as const } : p)) };
    await nactiMostImportem(s, navrhNaText(vratky));
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    // Po Importu hlášení řekne částku a nabídne výměnu mostovky mimo cestu; tažení ho schová.
    expect(await vymenit(s).isVisible()).toBe(true);
    const oKolik = bezMezer(await hlaseni(s).innerText()).match(/^O ([\d ]+ Kč) nad rozpočtem\./)![1]!;
    await zkousejDoVysledku(s);
    expect(await s.locator(".vysledek").getAttribute("data-stav")).toBe("neobstal");
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("MOST NEOBSTÁL");
    expect(await s.locator('[data-udaj="verdikt"]').innerText()).toContain("ZAMÍTNUTO");
    // Běžná příčina a za ní krátký dovětek o rozpočtu; zlevnění se nenabízí.
    const veta = bezMezer((await s.locator('[data-udaj="vysledek-veta"]').getAttribute("title")) ?? "");
    expect(veta).toContain(`Navíc je o ${oKolik} nad rozpočtem.`);
    expect(veta).not.toContain("Most drží");
    expect(await telo(s, "kod-priciny")).not.toBe("nad-rozpoctem");
    expect(await usporaVPruhu(s).isVisible()).toBe(false);
    await s.screenshot({ path: `${SLOZKA}/rozpocet-nanecisto-spadl.png` });
    // Po návratu ke stavbě hlášení o rozpočtu zase nabídne výměnu mostovky mimo cestu.
    await s.locator('.vysledek [data-akce="upravit"]').click();
    expect(bezMezer(await hlaseni(s).innerText())).toBe(`O ${oKolik} nad rozpočtem. Vyměnit za „Lehký trám“`);
    await kontext.close();
  }, 300_000);

  it("1-02: kde úroveň levnější prut nemá, pruh řekne, co zbývá, a tlačítko nenabízí", async () => {
    const { kontext, s } = await novyKontext();
    await otevri(s, "1-02");
    // Most autora (55 700 Kč, rozpočet 60 000 Kč) a k němu dvě zbytečné vzpěry z kotev ve svazích:
    // všechno je z lehkého trámu, nejlevnějšího prutu úrovně.
    const k = new Kreslic("1-02");
    for (const x of [0, 4, 8]) k.prut("mostovka-drevo", [x, 0], [x + 4, 0]);
    const tramy: [[number, number], [number, number]][] = [[[0, 0], [4, 2]], [[8, 2], [12, 0]], [[4, 2], [8, 2]], [[4, 0], [4, 2]], [[8, 0], [8, 2]], [[4, 2], [8, 0]], [[2, -3], [4, 0]], [[10, -3], [8, 0]]];
    for (const [a, b] of tramy) k.prut("drevo-lehke", a, b);
    await nactiMostImportem(s, navrhNaText(k.navrh()));
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("O 4 353 Kč nad rozpočtem.");
    await zkousejDoVysledku(s);
    expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe("ZKOUŠKA NANEČISTO");
    expect(bezMezer(await s.locator('[data-udaj="vysledek-veta"]').innerText())).toBe("Most drží, ale je o 4 353 Kč nad rozpočtem. Levnější prvky tu nepomůžou: uber pruty.");
    expect(await usporaVPruhu(s).isVisible()).toBe(false);
    expect(await s.locator('.vysledek [data-akce="upravit"]').getAttribute("class")).toContain("tlacitko--hlavni");
    await s.screenshot({ path: `${SLOZKA}/rozpocet-nanecisto-nejde.png` });
    // Po návratu ke stavbě hlášení řekne částku bez tlačítka.
    await s.locator('.vysledek [data-akce="upravit"]').click();
    expect(bezMezer(await hlaseni(s).innerText())).toBe("O 4 353 Kč nad rozpočtem.");
    expect(await hlaseni(s).locator("button").count()).toBe(0);
    await kontext.close();
  }, 120_000);

  it("most, který se zvedá (7-01): překročení řekne, výměnu nenabízí; do zlomu ho nepustí, zkoušku nanečisto ano", async () => {
    const { kontext, s } = await novyKontext();
    await otevri(s, "7-01");
    await nactiMostImportem(s, navrhNaText(RESENI["7-01"]!.pruchod));
    await expect.poll(() => telo(s, "pruty")).toBe("5");
    // Svislý kus mostovky nad mostovkou: na zvedacím mostě může být mostovka mimo cestu záměr.
    await tahni(s, [6, 0], [6, 3]);
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("O 7 000 Kč nad rozpočtem.");
    expect(await vymenit(s).count()).toBe(0);
    // Zkouška do zlomu se počítá do výzvy: most nad rozpočtem ji nedostane.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("d");
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(bezMezer(await hlaseni(s).innerText())).toBe("Do zlomu jde jen most v rozpočtu: tenhle je o 7 000 Kč dražší.");
    expect(await vymenit(s).count()).toBe(0);
    // Běžná zkouška se pustí nanečisto.
    await s.keyboard.press("Space");
    expect(await telo(s, "rezim")).toBe("zkouska");
    expect(await telo(s, "nanecisto")).toBe("7000");
    await s.keyboard.press("Space");
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(await telo(s, "nanecisto")).toBeNull();
    await kontext.close();
  });

  it("Havarijní komise: rozpočet ani výměnu nehlídá a prvek v ruce nepřepíná", async () => {
    const { kontext, s } = await novyKontext();
    const pripad = PRIPADY[0]!;
    await otevri(s, pripad.uroven.id);
    expect(await telo(s, "havarie")).toBe(pripad.uroven.id);
    // Svislice z mostovky přes lehkou svislici spadlého mostu (jedna změna).
    await s.locator('.paleta [data-prvek="mostovka-drevo"]').click();
    const pred = await telo(s, "pruty");
    await tahni(s, [8, 0], [8, 4]);
    await expect.poll(() => telo(s, "zmen")).toBe("1");
    expect(await telo(s, "pruty")).toBe(pred);
    expect(await stavRozpoctu(s)).toBe("ok");
    expect(await vymenit(s).count()).toBe(0);
    expect(await telo(s, "prvek-prepnut")).toBeNull();
    await kontext.close();
  });
});

describe("hlášení s tlačítkem na telefonu", () => {
  for (const jazyk of ["cs", "en"] as const) {
    it(`390 × 844 (${jazyk}): tlačítko výměny se vejde, jde stisknout prstem a hlášení nezakrývá most`, async () => {
      const { kontext, s } = await novyKontext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await otevri(s, "1-03", jazyk);
      await nactiMostImportem(s, navrhNaText(mostSeSvislicemiZMostovky([4, 8, 12])));
      await expect.poll(() => stavRozpoctu(s)).toBe("nad");
      // Po Importu hlášení řekne částku a nabídne výměnu.
      expect(bezMezer(await hlaseni(s).innerText())).toContain(jazyk === "cs" ? "O 2 100 Kč nad rozpočtem." : "2,100 Kč over budget.");
      const tlacitko = vymenit(s);
      await tlacitko.waitFor({ state: "visible" });
      expect(await tlacitko.innerText()).toBe(jazyk === "cs" ? "Vyměnit za „Lehký trám“" : "Swap for “Light timber”");
      const t = (await tlacitko.boundingBox())!;
      const h = (await hlaseni(s).boundingBox())!;
      expect(t.height).toBeGreaterThanOrEqual(44);
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.x + t.width).toBeLessThanOrEqual(390);
      expect(h.x + h.width).toBeLessThanOrEqual(390);
      // Hlášení nad mostem, ne přes něj (nejvyšší styčník mostu je 3 m nad mostovkou).
      const vrsek = await bodSveta(s, 8, 3);
      expect(h.y + h.height).toBeLessThanOrEqual(vrsek.y);
      await nepretika(s);
      await s.screenshot({ path: `${SLOZKA}/rozpocet-telefon-${jazyk}.png` });
      await tlacitko.tap();
      await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
      expect(bezMezer(await hlaseni(s).innerText())).toBe(jazyk === "cs" ? "Vyměněno prutů: 3. Most stojí 100 400 Kč." : "Members swapped: 3. The bridge costs 100,400 Kč.");
      await nepretika(s);
      await kontext.close();
    }, 120_000);

    it(`390 × 844 (${jazyk}): zkouška nanečisto, pruh se zlevněním a hlášení po něm se vejdou a jdou ovládat prstem`, async () => {
      const { kontext, s } = await novyKontext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await otevri(s, "1-04", jazyk);
      await nactiMostImportem(s, navrhNaText(celyZTezkehoDreva("1-04")));
      await expect.poll(() => stavRozpoctu(s)).toBe("nad");
      await nepretika(s);
      await s.screenshot({ path: `${SLOZKA}/rozpocet-telefon-cenovky-${jazyk}.png` });
      await s.locator('#obrazovka-uroven [data-akce="zkouska"]').first().tap();
      expect(await telo(s, "rezim")).toBe("zkouska");
      expect(bezMezer(await hlaseni(s).innerText())).toBe(jazyk === "cs" ? "Zkouška nanečisto: most je o 16 800 Kč nad rozpočtem." : "Dry run: the bridge is 16,800 Kč over budget.");
      const h = (await hlaseni(s).boundingBox())!;
      expect(h.x).toBeGreaterThanOrEqual(0);
      expect(h.x + h.width).toBeLessThanOrEqual(390);
      await nepretika(s);
      await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 120_000 });
      await s.locator('[data-akce="na-konec"]').tap();
      const pruh = s.locator(".vysledek");
      await pruh.waitFor({ state: "visible" });
      expect(await s.locator('[data-udaj="vysledek-nadpis"]').innerText()).toBe(jazyk === "cs" ? "ZKOUŠKA NANEČISTO" : "DRY RUN");
      expect(bezMezer(await s.locator('[data-udaj="vysledek-veta"]').innerText())).toBe(
        jazyk === "cs" ? "Most drží, ale je o 16 800 Kč nad rozpočtem." : "The bridge holds, but it is 16,800 Kč over budget.",
      );
      const tlacitko = usporaVPruhu(s);
      expect(await tlacitko.innerText()).toBe(jazyk === "cs" ? "Zlevnit" : "Cut cost");
      const t = (await tlacitko.boundingBox())!;
      const p = (await pruh.boundingBox())!;
      expect(t.height).toBeGreaterThanOrEqual(44);
      expect(t.x).toBeGreaterThanOrEqual(p.x);
      expect(t.x + t.width).toBeLessThanOrEqual(p.x + p.width);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + p.width).toBeLessThanOrEqual(390);
      // Pruh nezakrývá most: výkresu pod ním zbývá aspoň třetina výšky plátna.
      const platno = (await s.locator(PLATNO).boundingBox())!;
      expect(platno.y + platno.height - (p.y + p.height)).toBeGreaterThanOrEqual(platno.height / 3);
      await nepretika(s);
      await s.screenshot({ path: `${SLOZKA}/rozpocet-telefon-nanecisto-${jazyk}.png` });
      await tlacitko.tap();
      expect(await telo(s, "rezim")).toBe("stavba");
      await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
      expect(bezMezer(await hlaseni(s).innerText())).toBe(
        jazyk === "cs"
          ? "Vyměněno prutů: 3, ušetřeno 20 800 Kč. Most je v rozpočtu; jestli drží, ukáže zkouška."
          : "Members swapped: 3, saved 20,800 Kč. The bridge is within budget; a test will show whether it holds.",
      );
      const po = (await hlaseni(s).boundingBox())!;
      expect(po.x + po.width).toBeLessThanOrEqual(390);
      await nepretika(s);
      await s.screenshot({ path: `${SLOZKA}/rozpocet-telefon-zlevneno-${jazyk}.png` });
      await kontext.close();
    }, 180_000);
  }

  for (const jazyk of ["cs", "en"] as const) {
    it(`390 × 844 (${jazyk}): pruh zkoušky nanečisto s výměnou mostovky se vejde`, async () => {
      const { kontext, s } = await novyKontext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await otevri(s, "1-03", jazyk);
      await nactiMostImportem(s, navrhNaText(mostSeSvislicemiZMostovky([4, 8, 12])));
      await expect.poll(() => stavRozpoctu(s)).toBe("nad");
      await s.locator('#obrazovka-uroven [data-akce="zkouska"]').first().tap();
      await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 120_000 });
      await s.locator('[data-akce="na-konec"]').tap();
      const pruh = s.locator(".vysledek");
      await pruh.waitFor({ state: "visible" });
      const tlacitko = usporaVPruhu(s);
      expect(await tlacitko.innerText()).toBe(jazyk === "cs" ? "Vyměnit za „Lehký trám“" : "Swap for “Light timber”");
      const t = (await tlacitko.boundingBox())!;
      const p = (await pruh.boundingBox())!;
      expect(t.height).toBeGreaterThanOrEqual(44);
      expect(t.x).toBeGreaterThanOrEqual(p.x);
      expect(t.x + t.width).toBeLessThanOrEqual(p.x + p.width);
      expect(p.x + p.width).toBeLessThanOrEqual(390);
      await nepretika(s);
      await s.screenshot({ path: `${SLOZKA}/rozpocet-telefon-nanecisto-mostovka-${jazyk}.png` });
      await tlacitko.tap();
      expect(await telo(s, "rezim")).toBe("stavba");
      await expect.poll(() => stavRozpoctu(s)).not.toBe("nad");
      await nepretika(s);
      await kontext.close();
    }, 180_000);
  }

  it("okno 1000 × 700: pruh zkoušky nanečisto se zlevněním nepřetéká", async () => {
    const { kontext, s } = await novyKontext({ viewport: { width: 1000, height: 700 } });
    await otevri(s, "1-04");
    await nactiMostImportem(s, navrhNaText(celyZTezkehoDreva("1-04")));
    await expect.poll(() => stavRozpoctu(s)).toBe("nad");
    await zkousejDoVysledku(s);
    expect(await usporaVPruhu(s).isVisible()).toBe(true);
    const p = (await s.locator(".vysledek").boundingBox())!;
    const t = (await usporaVPruhu(s).boundingBox())!;
    expect(t.x + t.width).toBeLessThanOrEqual(p.x + p.width);
    await nepretika(s);
    await s.screenshot({ path: `${SLOZKA}/rozpocet-okno-1000.png` });
    await kontext.close();
  }, 120_000);
});
