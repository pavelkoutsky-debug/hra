// Stavba v bezhlavém prohlížeči, myší i prstem na telefonu (390 × 844):
// - napojení lana na pilíř v libovolné výšce (hlášení hráče z 4-03: most pro mistrovskou
//   z nápovědy nešel nakreslit, protože pylon neměl styčník v 11 m),
// - Delete u styčníku vybraného nástrojem přídavku odebere jen přídavek (laděný tlumič),
// - mezera u břehu jde dotáhnout tlačítkem: při spuštění zkoušky, v pruhu výsledku a u značky
//   při stavbě; deník o tom ví.
import { mkdirSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { chromium, type Browser, type BrowserContext, type CDPSession, type Page } from "playwright";
import { preview, type PreviewServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Kreslic } from "../../src/data/kreslic";
import { mezeryTras, navrhNaText, navrhZTextu, type NavrhMostu } from "../../src/data/navrh";
import type { DavkaDeniku, UdalostDeniku } from "../../src/denik/udalosti";
import { prijmiDenik, prijmiVazbu, type ProstrediServeru } from "../../src/server/obsluha";
import { SkladVPameti } from "../../src/server/sklad";
import { nactiKampan } from "../../urovne/index";
import { RESENI } from "../../urovne/reseni";
import { rozbalPaletu } from "./pomoc";

const SLOZKA = process.env.MM_SNIMKY ?? new URL("./vystup/", import.meta.url).pathname;
const PLATNO = "#obrazovka-uroven canvas.vykres__platno";
const TELEFON = { width: 390, height: 844 };

let server: PreviewServer;
let prohlizec: Browser;
let adresa: string;
const chyby: string[] = [];
const sklad = new SkladVPameti();
let cislo = 0;
const prostredi: ProstrediServeru = {
  sklad,
  ted: () => new Date(),
  nahoda: () => (++cislo).toString(16).padStart(6, "0"),
  prostredi: "test",
  hesloSpravce: "tajne-heslo-spravce-123",
  adresa: () => "203.0.113.7",
};

/** Zapojí obsluhu serveru do náhledového serveru: deník jde do skladu v paměti (jako v `denik.e2e.ts`). */
function napoj(cesta: string, obsluha: (zadost: Request, p: ProstrediServeru) => Promise<Response>): void {
  const vyrid = (zadost: IncomingMessage, odpoved: ServerResponse): void => {
    const casti: Buffer[] = [];
    zadost.on("data", (cast: Buffer) => casti.push(cast));
    zadost.on("end", () => {
      const hlavicky = new Headers();
      for (const [jmeno, hodnota] of Object.entries(zadost.headers)) if (typeof hodnota === "string") hlavicky.set(jmeno, hodnota);
      const predana = new Request(new URL(cesta, adresa), { method: "POST", headers: hlavicky, body: Buffer.concat(casti).toString("utf8") });
      void obsluha(predana, prostredi).then(async (vysledek) => {
        odpoved.statusCode = vysledek.status;
        vysledek.headers.forEach((hodnota, jmeno) => odpoved.setHeader(jmeno, hodnota));
        odpoved.end(await vysledek.text());
      });
    });
  };
  server.middlewares.stack.unshift({ route: cesta, handle: vyrid });
}

async function udalostiHrace(hrac: string): Promise<UdalostDeniku[]> {
  const davky = (await Promise.all((await sklad.klice("denik/")).map((k) => sklad.cti(k)))) as DavkaDeniku[];
  return davky
    .filter((d) => d.hlavicka.hrac === hrac)
    .sort((a, b) => a.hlavicka.zacatek - b.hlavicka.zacatek || a.poradi - b.poradi)
    .flatMap((d) => d.udalosti);
}

/** Počká, až server dostane od hráče aspoň `pocet` událostí daného druhu, a vrátí je. */
async function pockejNa(hrac: string, druh: string, pocet = 1): Promise<UdalostDeniku[]> {
  const najdi = async (): Promise<UdalostDeniku[]> => (await udalostiHrace(hrac)).filter((u) => u.druh === druh);
  await expect.poll(async () => (await najdi()).length, { timeout: 30_000 }).toBeGreaterThanOrEqual(pocet);
  return najdi();
}

const cisloHrace = (s: Page): Promise<string> => s.evaluate(() => window.localStorage.getItem("mostmistr.hrac") ?? "");
const telo = (s: Page, atribut: string): Promise<string | null> => s.locator("body").getAttribute(`data-${atribut}`);
const pocetPrutu = async (s: Page): Promise<number> => Number(await telo(s, "pruty"));
/** Text údaje s obyčejnými mezerami: hra v číslech a před jednotkami píše nezlomitelné. */
const udaj = async (s: Page, jmeno: string): Promise<string> =>
  ((await s.locator(`[data-udaj="${jmeno}"]`).textContent()) ?? "").replace(/[  ]/g, " ");
const hlaseni = (s: Page): Promise<string> => udaj(s, "hlaseni");
/** Počká na vykreslení, aby se stav stihl promítnout do háčků pro testy. */
const snimek = (s: Page): Promise<void> =>
  s.evaluate(() => new Promise<void>((hotovo) => requestAnimationFrame(() => requestAnimationFrame(() => hotovo()))));

async function novaStranka(volby: Parameters<Browser["newContext"]>[0] = {}): Promise<{ kontext: BrowserContext; s: Page }> {
  const kontext = await prohlizec.newContext({ locale: "cs-CZ", viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, ...volby });
  const s = await kontext.newPage();
  s.on("pageerror", (chyba) => chyby.push(chyba.message));
  s.on("console", (zprava) => {
    if (zprava.type() === "error") chyby.push(zprava.text());
  });
  return { kontext, s };
}

const telefon = (): Promise<{ kontext: BrowserContext; s: Page }> => novaStranka({ viewport: TELEFON, hasTouch: true, isMobile: true });

/** Otevře úroveň a zavře zadání. `zaznam`: nechat deník zapnutý (jinak se zkoušky autorů nezapisují). */
async function otevri(s: Page, id: string, zaznam = false): Promise<void> {
  await s.goto(`${adresa}?uroven=${id}${zaznam ? "" : "&zaznam=vypnout"}`);
  await s.locator(PLATNO).waitFor();
  const zavrit = s.locator('#okno-zadani[open] button[value="zavrit"]');
  if ((await zavrit.count()) > 0) await zavrit.click();
}

async function nactiMost(s: Page, navrh: NavrhMostu): Promise<void> {
  await rozbalPaletu(s);
  await s.locator('#obrazovka-uroven .paleta [data-akce="import"]').click();
  await s.locator("#okno-obsah").fill(navrhNaText(navrh));
  await s.locator('[data-akce="okno-nacist"]').click();
  // Na telefonu je paleta pod výkresem: zpátky nahoru, ať je výkres celý v okně.
  await s.evaluate(() => window.scrollTo(0, 0));
  await snimek(s);
}

/** Návrh, který má hra právě na výkresu. */
async function mostNaVykresu(s: Page): Promise<NavrhMostu> {
  await rozbalPaletu(s);
  await s.locator('#obrazovka-uroven .paleta [data-akce="export"]').click();
  const text = await s.locator("#okno-obsah").inputValue();
  await s.keyboard.press("Escape");
  await s.evaluate(() => window.scrollTo(0, 0));
  return navrhZTextu(text);
}

/** Místo na stránce, kde leží bod světa (metry, y nahoru). */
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

async function tahniMysi(s: Page, od: [number, number], k: [number, number], predPustenim?: () => Promise<void>): Promise<void> {
  const a = await bodSveta(s, ...od);
  const b = await bodSveta(s, ...k);
  await s.mouse.move(a.x, a.y);
  await s.mouse.down();
  await s.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 3 });
  await s.mouse.move(b.x, b.y, { steps: 3 });
  await predPustenim?.();
  await s.mouse.up();
}

async function klikni(s: Page, misto: [number, number]): Promise<void> {
  const p = await bodSveta(s, ...misto);
  await s.mouse.click(p.x, p.y);
}

/** Pošle prohlížeči stav dotyků ladicím protokolem: hra dostává stejné události jako na telefonu. */
async function dotyk(protokol: CDPSession, typ: "touchStart" | "touchMove" | "touchEnd", prsty: readonly { x: number; y: number }[]): Promise<void> {
  await protokol.send("Input.dispatchTouchEvent", { type: typ, touchPoints: prsty.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y), id: 1 })) });
}

async function tahniPrstem(s: Page, protokol: CDPSession, od: [number, number], k: [number, number], predZvednutim?: () => Promise<void>): Promise<void> {
  const a = await bodSveta(s, ...od);
  const b = await bodSveta(s, ...k);
  await dotyk(protokol, "touchStart", [a]);
  for (let krok = 1; krok <= 4; krok++) await dotyk(protokol, "touchMove", [{ x: a.x + ((b.x - a.x) * krok) / 4, y: a.y + ((b.y - a.y) * krok) / 4 }]);
  await snimek(s);
  await predZvednutim?.();
  await dotyk(protokol, "touchEnd", []);
  await snimek(s);
}

async function tukni(s: Page, protokol: CDPSession, misto: [number, number]): Promise<void> {
  const p = await bodSveta(s, ...misto);
  await dotyk(protokol, "touchStart", [p]);
  await dotyk(protokol, "touchEnd", []);
  await snimek(s);
}

async function pustADopocitej(s: Page): Promise<void> {
  await s.locator('#obrazovka-uroven [data-akce="zkouska"]').click();
  await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 150_000 });
  expect(await telo(s, "zkouska")).toBe("hotovo");
}

async function naKonec(s: Page): Promise<void> {
  await s.locator('[data-akce="na-konec"]').click();
  await s.locator(".vysledek").waitFor({ state: "visible" });
}

/** Řádek rad pod výkresem nesmí zajet pod popisové pole v rohu výkresu. */
async function radaSeVejde(s: Page): Promise<void> {
  const rada = s.locator('[data-udaj="rada-stavby"]');
  const r = (await rada.boundingBox())!;
  const pole = (await s.locator("#obrazovka-uroven dl.pole").boundingBox())!;
  expect(r.x + r.width, await rada.innerText()).toBeLessThanOrEqual(pole.x);
}

/** Nic na stránce není širší než okno. */
async function nepretika(s: Page): Promise<void> {
  expect(await s.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

/** Je prvek celý v okně telefonu? */
async function jeVOkne(s: Page, volic: string): Promise<boolean> {
  const o = await s.locator(volic).boundingBox();
  return o !== null && o.x >= 0 && o.y >= 0 && o.x + o.width <= TELEFON.width + 0.5 && o.y + o.height <= TELEFON.height + 0.5;
}

const kampan = nactiKampan();
const pilire = (most: NavrhMostu): string[] => {
  const st = new Map(most.stycniky.map((x) => [x.id, x]));
  return most.pruty.filter((p) => p.prvek === "pilir").map((p) => `${st.get(p.a)!.y}→${st.get(p.b)!.y}`);
};

beforeAll(async () => {
  mkdirSync(SLOZKA, { recursive: true });
  server = await preview({ preview: { port: 4233, strictPort: false, host: "127.0.0.1" }, logLevel: "silent" });
  const mistni = server.resolvedUrls?.local[0];
  if (!mistni) throw new Error("Náhledový server neoznámil adresu.");
  adresa = mistni;
  napoj("/api/denik", prijmiDenik);
  napoj("/api/vazba", prijmiVazbu);
  prohlizec = await chromium.launch();
});

afterAll(async () => {
  await prohlizec?.close();
  await new Promise<void>((hotovo) => server?.httpServer.close(() => hotovo()));
});

describe("napojení na pilíř (4-03)", () => {
  it("myš: most pro mistrovskou jde nakreslit tahy, lano se v 11 m chytí pylonu, a po dopnutí dostane mistrovskou medaili", async () => {
    const { kontext, s } = await novaStranka();
    await otevri(s, "4-03");
    // Mostovka jedním tahem od břehu k břehu; hra pak sama vezme do ruky levnější prut.
    await tahniMysi(s, [0, 0], [60, 0]);
    expect(await pocetPrutu(s)).toBe(10);
    // Pylon jedním tahem od základu do hlavy, přes hotovou mostovku: spojí se s ní (−10→0, 0→7, 7→13).
    await s.locator('.paleta__prvky [data-prvek="pilir"]').click();
    await tahniMysi(s, [24, -10], [24, 13]);
    expect(await pocetPrutu(s)).toBe(13);
    // Lana z hlavy do styčníků mostovky.
    await s.locator('.paleta__prvky [data-prvek="lano"]').click();
    for (const x of [0, 6, 12, 18, 30, 36, 42, 48, 54]) await tahniMysi(s, [24, 13], [x, 0]);
    expect(await pocetPrutu(s)).toBe(22);
    // Druhé kotevní lano z 11 m, kde pylon styčník nemá: kurzor nad pilířem ukáže, že se tam dá
    // začít, a při tažení je místo napojení označené.
    const predtim = await mostNaVykresu(s);
    expect(pilire(predtim)).toEqual(["-10→0", "0→7", "7→13"]);
    await tahniMysi(s, [24, 11], [0, 0], async () => {
      expect(await telo(s, "napojeni")).toBe("24;11");
      await s.screenshot({ path: `${SLOZKA}/stavba-napojeni-na-pilir.png` });
    });
    expect(await telo(s, "napojeni")).toBeNull();
    // Přibylo lano a díl pilíře (pylon se v 11 m rozdělil); nic z toho hra neodmítla.
    expect(await pocetPrutu(s)).toBe(24);
    const most = await mostNaVykresu(s);
    expect(pilire(most)).toEqual(["-10→0", "0→7", "7→11", "11→13"]);
    const stred = most.stycniky.find((st) => st.x === 24 && st.y === 11)!;
    expect(most.pruty.filter((p) => p.a === stred.id || p.b === stred.id).map((p) => p.prvek).sort()).toEqual(["lano", "pilir", "pilir"]);
    // Jeden krok Zpět vrátí lano i rozdělení pilíře; Znovu obojí položí.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Control+z");
    expect(await pocetPrutu(s)).toBe(22);
    await s.keyboard.press("Control+y");
    expect(await pocetPrutu(s)).toBe(24);
    // Tah z těla mostovky (ne ze styčníku) prut nezačne a hra řekne proč.
    await tahniMysi(s, [3, 0], [3, -4]);
    expect(await pocetPrutu(s)).toBe(24);
    expect(await hlaseni(s)).toContain("Uprostřed prutu styčník není");
    expect(await hlaseni(s)).toContain("z pilíře");
    await s.keyboard.press("Escape");
    // Dopnout lana a zkouška: most je tvarem i cenou most pro mistrovskou z nápovědy.
    await s.locator('[data-akce="dopnout"]').click();
    await s.locator('body[data-dopnuti="hotovo"]').waitFor({ timeout: 60_000 });
    await pustADopocitej(s);
    await naKonec(s);
    expect(await s.locator('[data-udaj="verdikt"]').getAttribute("data-stav")).toBe("obstal");
    expect(await s.locator('[data-udaj="vysledek-medaile"] [data-ziskana="true"]').count()).toBe(3);
    await s.screenshot({ path: `${SLOZKA}/stavba-4-03-mistrovska.png` });
    await kontext.close();
  }, 300_000);

  it("myš: vzpěra přetažená koncem na dřík pylonu se napojí; tah pilířem po pilíři nic nepřidá; rámeček z těla prutu, který něco vybral, je jen výběr", async () => {
    const { kontext, s } = await novaStranka();
    await otevri(s, "4-03");
    await tahniMysi(s, [0, 0], [60, 0]);
    await s.locator('.paleta__prvky [data-prvek="pilir"]').click();
    await tahniMysi(s, [24, -10], [24, 13]);
    expect(await pocetPrutu(s)).toBe(13);
    // Tah pilířem po pilíři, který už stojí (3→5 m uvnitř dílu 0→7): pilíř se nedělí, krok
    // Zpět nevznikne a hra řekne, že tam prut už vede.
    await tahniMysi(s, [24, 3], [24, 5]);
    expect(await pocetPrutu(s)).toBe(13);
    expect(await hlaseni(s)).toContain("už prut vede");
    expect(pilire(await mostNaVykresu(s))).toEqual(["-10→0", "0→7", "7→13"]);
    // Vzpěra z mostovky do volného místa vedle pylonu.
    await s.locator('.paleta__prvky [data-prvek="ocel-lehka"]').click();
    await tahniMysi(s, [18, 0], [21, 5]);
    expect(await pocetPrutu(s)).toBe(14);
    // Nástroj Výběr a posun: konec vzpěry přetažený na dřík (24, 5). Při tažení je místo napojení
    // označené; po puštění je pilíř v 5 m rozdělený a vzpěra do něj vede.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Escape");
    await s.keyboard.press("v");
    await tahniMysi(s, [21, 5], [24, 5], async () => {
      expect(await telo(s, "napojeni")).toBe("24;5");
      await s.screenshot({ path: `${SLOZKA}/stavba-posun-na-pilir.png` });
    });
    expect(await telo(s, "napojeni")).toBeNull();
    expect(await pocetPrutu(s)).toBe(15);
    const most = await mostNaVykresu(s);
    expect(pilire(most)).toEqual(["-10→0", "0→5", "5→7", "7→13"]);
    const konec = most.stycniky.filter((st) => st.x === 24 && st.y === 5);
    expect(konec).toHaveLength(1);
    expect(most.pruty.filter((p) => p.a === konec[0]!.id || p.b === konec[0]!.id).map((p) => p.prvek).sort()).toEqual(["ocel-lehka", "pilir", "pilir"]);
    // Jeden krok Zpět vrátí posun i rozdělení pilíře.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Control+z");
    expect(await pocetPrutu(s)).toBe(14);
    expect(pilire(await mostNaVykresu(s))).toEqual(["-10→0", "0→7", "7→13"]);
    // Zpátky ke kreslení: rámeček začatý na těle mostovky, který vybral styčník (6, 0), je výběr
    // a hra k němu neříká, odkud se táhne. Tah, který nic nevybral, to řekne.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Escape");
    await s.keyboard.press("v");
    await tahniMysi(s, [3, 0.1], [8, -3]);
    expect(await telo(s, "posun-vyberu")).not.toBeNull();
    expect(await hlaseni(s)).not.toContain("Uprostřed prutu");
    await s.keyboard.press("Escape");
    await tahniMysi(s, [3, 0], [3, -4]);
    expect(await hlaseni(s)).toContain("Uprostřed prutu styčník není");
    await kontext.close();
  }, 120_000);

  it("telefon: lano tažené prstem z dříku pylonu se napojí a pilíř se rozdělí", async () => {
    const { kontext, s } = await telefon();
    const protokol = await kontext.newCDPSession(s);
    await otevri(s, "4-03");
    // Most bez druhého kotevního lana, s pylonem, jak ho rozdělí tah od základu do hlavy.
    const k = new Kreslic("4-03");
    for (let x = 0; x < 60; x += 6) k.prut("mostovka-ocelobeton", [x, 0], [x + 6, 0]);
    k.prut("pilir", [24, -10], [24, 0]);
    k.prut("pilir", [24, 0], [24, 7]);
    k.prut("pilir", [24, 7], [24, 13]);
    for (const x of [0, 6, 12, 18, 30, 36, 42, 48, 54]) k.prut("lano", [24, 13], [x, 0]);
    await nactiMost(s, k.navrh());
    expect(await pocetPrutu(s)).toBe(22);
    await s.locator('.paleta__prvky [data-prvek="lano"]').tap();
    await s.evaluate(() => window.scrollTo(0, 0));
    await snimek(s);
    await tahniPrstem(s, protokol, [24, 11], [0, 0], async () => {
      expect(await telo(s, "napojeni")).toBe("24;11");
      await s.screenshot({ path: `${SLOZKA}/stavba-telefon-napojeni.png` });
    });
    expect(await pocetPrutu(s)).toBe(24);
    expect(pilire(await mostNaVykresu(s))).toEqual(["-10→0", "0→7", "7→11", "11→13"]);
    await nepretika(s);
    // Zpět v liště vrátí lano i rozdělení pilíře jedním krokem.
    await s.locator('#obrazovka-uroven .lista [data-akce="zpet-rychle"]').tap();
    expect(await pocetPrutu(s)).toBe(22);
    await kontext.close();
  }, 120_000);
});

describe("Delete u styčníku vybraného přídavkem (5-02)", () => {
  // Most pro průchod 5-02: laděný tlumič ve styčníku mostovky (16, 0).
  const most = RESENI["5-02"]!.pruchod;
  const tlumice = (navrh: NavrhMostu): number => navrh.stycniky.filter((st) => st.tlumic).length;

  it("myš: Delete odebere jen laděný tlumič; styčník vybraný nástrojem Výběr a posun maže s pruty jako dřív", async () => {
    const { kontext, s } = await novaStranka();
    await otevri(s, "5-02");
    await nactiMost(s, most);
    const prutu = most.pruty.length;
    expect(await pocetPrutu(s)).toBe(prutu);
    // Nástroj Laděný tlumič: kliknutí na styčník s tlumičem ho vybere (druhý nepřidá).
    await s.locator('.paleta__prvky button[data-pridavek="ladeny"]').click();
    await klikni(s, [16, 0]);
    expect(await s.locator('[data-udaj="rada-stavby"]').getAttribute("data-rada")).toBe("ladeny");
    expect(await udaj(s, "rada-stavby")).toContain("Del: odebere jen tlumič");
    await radaSeVejde(s);
    expect(await s.locator('.paleta [data-akce="smazat"]').isEnabled()).toBe(true);
    await s.screenshot({ path: `${SLOZKA}/stavba-tlumic-vybrany.png` });
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Delete");
    // Tlumič je pryč, most stojí celý.
    expect(await pocetPrutu(s)).toBe(prutu);
    let naVykresu = await mostNaVykresu(s);
    expect(tlumice(naVykresu)).toBe(0);
    expect(naVykresu.stycniky).toHaveLength(most.stycniky.length);
    // Styčník už tlumič nemá: Delete nemá co odebrat a nic nesmaže (tlačítko Smazat je vypnuté).
    expect(await s.locator('.paleta [data-akce="smazat"]').isEnabled()).toBe(false);
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Backspace");
    expect(await pocetPrutu(s)).toBe(prutu);
    // Jeden krok Zpět tlumič vrátí.
    await s.keyboard.press("Control+z");
    naVykresu = await mostNaVykresu(s);
    expect(tlumice(naVykresu)).toBe(1);
    await s.screenshot({ path: `${SLOZKA}/stavba-tlumic-zpet.png` });
    // Backspace dělá totéž co Delete.
    await klikni(s, [16, 0]);
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Backspace");
    expect(await pocetPrutu(s)).toBe(prutu);
    expect(tlumice(await mostNaVykresu(s))).toBe(0);
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Control+z");
    // Nástroj Výběr a posun: vybraný styčník Delete smaže i s pruty, jako dřív.
    await s.keyboard.press("Escape");
    await s.keyboard.press("v");
    await klikni(s, [16, 0]);
    await s.keyboard.press("Delete");
    expect(await pocetPrutu(s)).toBeLessThan(prutu);
    expect((await mostNaVykresu(s)).stycniky.some((st) => st.x === 16 && st.y === 0)).toBe(false);
    await kontext.close();
  }, 120_000);

  it("myš: přepnutí z nástroje přídavku do Výběru a posunu (klávesa V i tlačítko) výběr zruší, takže Delete nic nesmaže", async () => {
    const { kontext, s } = await novaStranka();
    await otevri(s, "5-02");
    await nactiMost(s, most);
    const prutu = most.pruty.length;
    for (const prepni of [async () => s.keyboard.press("v"), async () => s.locator('.paleta [data-akce="vyber"]').click()]) {
      await s.locator('.paleta__prvky button[data-pridavek="ladeny"]').click();
      await klikni(s, [16, 0]);
      expect(await s.locator('.paleta [data-akce="smazat"]').isEnabled()).toBe(true);
      await s.locator(PLATNO).focus();
      await prepni();
      // Výběr, který udělal nástroj přídavku, je pryč i s jeho návodem; Smazat nemá co mazat.
      expect(await s.locator('[data-udaj="rada-stavby"]').getAttribute("data-rada")).toBe("vyber");
      expect(await telo(s, "posun-vyberu")).toBeNull();
      expect(await s.locator('.paleta [data-akce="smazat"]').isEnabled()).toBe(false);
      expect(await hlaseni(s)).toBe("");
      await s.locator(PLATNO).focus();
      await s.keyboard.press("Delete");
      expect(await pocetPrutu(s)).toBe(prutu);
      const naVykresu = await mostNaVykresu(s);
      expect(naVykresu.stycniky).toHaveLength(most.stycniky.length);
      expect(tlumice(naVykresu)).toBe(1);
      // Zpět do kreslení pro další kolo.
      await s.locator(PLATNO).focus();
      await s.keyboard.press("Escape");
      await s.keyboard.press("v");
    }
    await kontext.close();
  }, 120_000);

  it("myš: závaží a svar se odebírají stejně a řádek rad to u jejich nástrojů říká (a vejde se)", async () => {
    const { kontext, s } = await novaStranka();
    // 2-03: nástroj Závaží. Kliknutí na styčník mostovky závaží přidá, Delete ho odebere.
    await otevri(s, "2-03");
    const lavka = RESENI["2-03"]!.pruchod;
    await nactiMost(s, { ...lavka, stycniky: lavka.stycniky.map((st) => ({ id: st.id, x: st.x, y: st.y })) });
    const prutu = lavka.pruty.length;
    const misto = lavka.stycniky.find((st) => st.y === 0 && st.x > 0 && st.x < 10)!;
    await s.locator('.paleta__prvky button[data-pridavek="zavazi"]').click();
    await klikni(s, [misto.x, misto.y]);
    expect(await s.locator('[data-udaj="rada-stavby"]').getAttribute("data-rada")).toBe("zavazi");
    expect(await udaj(s, "rada-stavby")).toContain("Del: odebere · Esc");
    await radaSeVejde(s);
    expect((await mostNaVykresu(s)).stycniky.filter((st) => (st.zavazi ?? 0) > 0)).toHaveLength(1);
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Delete");
    const bezZavazi = await mostNaVykresu(s);
    expect(bezZavazi.stycniky.filter((st) => (st.zavazi ?? 0) > 0)).toHaveLength(0);
    expect(bezZavazi.pruty).toHaveLength(prutu);
    // 4-02: nástroj Svar. Kliknutí styčník svaří, Delete svar odebere a styčník zůstane.
    await otevri(s, "4-02");
    const ram = RESENI["4-02"]!.pruchod;
    await nactiMost(s, { ...ram, stycniky: ram.stycniky.map((st) => ({ id: st.id, x: st.x, y: st.y })) });
    await s.locator('.paleta__prvky button[data-pridavek="svar"]').click();
    await klikni(s, [6, 0]);
    expect(await s.locator('[data-udaj="rada-stavby"]').getAttribute("data-rada")).toBe("pridavek");
    expect(await udaj(s, "rada-stavby")).toContain("Del: odebere, styčník zůstane");
    await radaSeVejde(s);
    expect((await mostNaVykresu(s)).stycniky.filter((st) => st.svar)).toHaveLength(1);
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Delete");
    const bezSvaru = await mostNaVykresu(s);
    expect(bezSvaru.stycniky.filter((st) => st.svar)).toHaveLength(0);
    expect(bezSvaru.pruty).toHaveLength(ram.pruty.length);
    expect(bezSvaru.stycniky).toHaveLength(ram.stycniky.length);
    await kontext.close();
  }, 120_000);

  it("telefon: Smazat v liště u tlumiče vybraného ťuknutím odebere jen tlumič", async () => {
    const { kontext, s } = await telefon();
    const protokol = await kontext.newCDPSession(s);
    await otevri(s, "5-02");
    await nactiMost(s, most);
    const prutu = most.pruty.length;
    expect(await pocetPrutu(s)).toBe(prutu);
    await s.locator('.paleta__prvky button[data-pridavek="ladeny"]').tap();
    await s.evaluate(() => window.scrollTo(0, 0));
    await snimek(s);
    await tukni(s, protokol, [16, 0]);
    const smazat = s.locator('#obrazovka-uroven .lista [data-akce="smazat-rychle"]');
    expect(await smazat.isEnabled()).toBe(true);
    await s.screenshot({ path: `${SLOZKA}/stavba-telefon-tlumic.png` });
    await smazat.tap();
    expect(await pocetPrutu(s)).toBe(prutu);
    const naVykresu = await mostNaVykresu(s);
    expect(tlumice(naVykresu)).toBe(0);
    expect(naVykresu.stycniky).toHaveLength(most.stycniky.length);
    await nepretika(s);
    await kontext.close();
  }, 120_000);
});

describe("mezera u břehu: Dotáhnout k břehu (1-02)", () => {
  const uroven = kampan.find((u) => u.id === "1-02")!;
  // Lávka na vzpěrách z kotev ve svazích, které chybí poslední díl mostovky: stojí, jen na
  // pravý břeh nedosáhne (mostovka končí v 8 m, trasa ve 12 m).
  const k = new Kreslic("1-02");
  k.prut("mostovka-drevo", [0, 0], [4, 0]);
  k.prut("mostovka-drevo", [4, 0], [8, 0]);
  k.prut("drevo-lehke", [2, -3], [4, 0]);
  k.prut("drevo-lehke", [10, -3], [8, 0]);
  const bezKonce = k.navrh();
  const mezera = mezeryTras(bezKonce, uroven)[0]!;
  const DOTAHNOUT = '[data-udaj="hlaseni"] [data-akce="dotahnout-mostovku"]';
  const V_PRUHU = '.vysledek [data-akce="vysledek-dotahnout"]';

  it("myš: tlačítko je v pruhu výsledku, u značky při stavbě i v hlášení při spuštění zkoušky; dotažený most projde a deník to ví", async () => {
    expect([mezera.od, mezera.do]).toEqual([8, 12]);
    const { kontext, s } = await novaStranka();
    await otevri(s, "1-02", true);
    await nactiMost(s, bezKonce);
    const prutu = bezKonce.pruty.length;
    expect(await pocetPrutu(s)).toBe(prutu);
    // Při stavbě se o mezeře ještě nemluví (most může být rozestavěný) a tlačítko v pruhu není.
    expect(await telo(s, "mezera")).toBeNull();
    // Zkouška se spustí i s mezerou; hlášení ji jmenuje a nabízí dotažení.
    await s.locator('#obrazovka-uroven [data-akce="zkouska"]').click();
    await s.locator(DOTAHNOUT).waitFor({ state: "visible" });
    expect(await hlaseni(s)).toContain(`od ${mezera.od} m do ${mezera.do} m chybí mostovka`);
    await s.screenshot({ path: `${SLOZKA}/stavba-mezera-zkouska.png` });
    await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 150_000 });
    await naKonec(s);
    expect(await s.locator('[data-udaj="verdikt"]').getAttribute("data-stav")).toBe("neobstal");
    expect(await telo(s, "kod-priciny")).toBe("mezera");
    // Pruh výsledku: příčinou je mezera, Dotáhnout k břehu je hlavní tlačítko, Upravit most vedle něj.
    const vPruhu = s.locator(V_PRUHU);
    expect(await vPruhu.isVisible()).toBe(true);
    expect(await vPruhu.innerText()).toBe("Dotáhnout k břehu");
    expect(await vPruhu.evaluate((t) => t.classList.contains("tlacitko--hlavni"))).toBe(true);
    expect(await s.locator('.vysledek__pruh [data-akce="upravit"]').evaluate((t) => t.classList.contains("tlacitko--hlavni"))).toBe(false);
    await s.screenshot({ path: `${SLOZKA}/stavba-mezera-vysledek.png` });
    // Kliknutí vrátí ke stavbě a mezeru dotáhne: jeden díl, žádné okno s dotazem.
    await vPruhu.click();
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(await pocetPrutu(s)).toBe(prutu + 1);
    expect(await hlaseni(s)).toContain("Mostovka je dotažená k břehu. Přidáno dílů: 1.");
    expect(await telo(s, "mezera")).toBeNull();
    expect(mezeryTras(await mostNaVykresu(s), uroven)).toEqual([]);
    await s.screenshot({ path: `${SLOZKA}/stavba-mezera-dotazeno.png` });
    // Jeden krok Zpět: zpátky most, který zkouškou kvůli mezeře neprošel. Značka svítí a hlášení
    // u ní nabízí totéž tlačítko.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Control+z");
    expect(await pocetPrutu(s)).toBe(prutu);
    await s.locator(DOTAHNOUT).waitFor({ state: "visible" });
    expect(await telo(s, "mezera")).toBe(`breh;${mezera.od};0`);
    expect(await hlaseni(s)).toContain(`Mostovce chybí k břehu ${mezera.do - mezera.od} m.`);
    await s.screenshot({ path: `${SLOZKA}/stavba-mezera-znacka.png` });
    // Hlášení s tlačítkem samo nemizí.
    await s.waitForTimeout(1500);
    expect(await s.locator(DOTAHNOUT).isVisible()).toBe(true);
    await s.locator(DOTAHNOUT).click();
    expect(await pocetPrutu(s)).toBe(prutu + 1);
    expect(await s.locator(DOTAHNOUT).count()).toBe(0);
    // Ještě jednou zpět a tentokrát z hlášení při spuštění zkoušky: vrátí ke stavbě a dotáhne.
    await s.locator(PLATNO).focus();
    await s.keyboard.press("Control+z");
    expect(await pocetPrutu(s)).toBe(prutu);
    await s.locator('#obrazovka-uroven [data-akce="zkouska"]').click();
    await s.locator(DOTAHNOUT).waitFor({ state: "visible" });
    expect(await telo(s, "rezim")).toBe("zkouska");
    await s.locator(DOTAHNOUT).click();
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(await pocetPrutu(s)).toBe(prutu + 1);
    // Dotažený most zkouškou projde.
    await pustADopocitej(s);
    await naKonec(s);
    expect(await s.locator('[data-udaj="verdikt"]').getAttribute("data-stav")).toBe("obstal");
    expect(await s.locator(V_PRUHU).isVisible()).toBe(false);
    // Deník: nabídka ze všech tří míst a tři dotažení po jednom dílu.
    const hrac = await cisloHrace(s);
    expect(hrac).not.toBe("");
    const dotazeni = await pockejNa(hrac, "mezera.dotazeni", 3);
    expect(dotazeni.map((u) => u.data?.kde)).toEqual(["vysledek", "stavba", "zkouska"]);
    for (const u of dotazeni) expect(u.data).toMatchObject({ dilu: 1, useku: 1, metru: mezera.do - mezera.od, od: [mezera.od, 0], k: [mezera.do, 0] });
    const nabidky = await pockejNa(hrac, "mezera.nabidka", 3);
    expect(new Set(nabidky.map((u) => u.data?.kde))).toEqual(new Set(["zkouska", "vysledek", "stavba"]));
    const zmeny = (await udalostiHrace(hrac)).filter((u) => u.druh === "stavba.zmena" && u.data?.co === "dotazeni");
    expect(zmeny).toHaveLength(3);
    await kontext.close();
  }, 300_000);

  it("nabídka dotažení nepřepíše nabídku nápovědy: ta přijde, až mezera u břehu není, a deník ji zapíše až tehdy", async () => {
    // Lávka, která na břeh nedosáhne a navíc nestojí (vzpěra jen ve 4 m): po dotažení má v 8 m
    // kloub bez podpory a složí se. Výsledek hráč pokaždé zavře dřív, než ho uvidí (přehrávání
    // stojí), takže nápovědu nenabídl náhled v pruhu a zbývá hlášení „Nedaří se?“ po třetím nezdaru.
    const kr = new Kreslic("1-02");
    kr.prut("mostovka-drevo", [0, 0], [4, 0]);
    kr.prut("mostovka-drevo", [4, 0], [8, 0]);
    kr.prut("drevo-lehke", [2, -3], [4, 0]);
    const { kontext, s } = await novaStranka();
    await otevri(s, "1-02", true);
    await nactiMost(s, kr.navrh());
    const hrac = await cisloHrace(s);
    const nezdar = async (): Promise<void> => {
      await s.locator('#obrazovka-uroven [data-akce="zkouska"]').click();
      await s.keyboard.press("p");
      await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 150_000 });
      expect(await telo(s, "zkouska")).toBe("hotovo");
      expect(await s.locator(".vysledek").isVisible()).toBe(false);
      await s.keyboard.press("Space");
      expect(await telo(s, "rezim")).toBe("stavba");
    };
    for (let i = 0; i < 3; i++) await nezdar();
    // Třetí nezdar: u značky mezery svítí nabídka dotažení a nápověda se nenabídla (ani v deníku).
    await s.locator(DOTAHNOUT).waitFor({ state: "visible" });
    expect(await hlaseni(s)).toContain("Mostovce chybí k břehu 4 m.");
    expect(await hlaseni(s)).not.toContain("Nedaří se?");
    await pockejNa(hrac, "zkouska.zavrena", 3);
    expect((await udalostiHrace(hrac)).filter((u) => u.druh === "napoveda.nabidnuta")).toHaveLength(0);
    await s.screenshot({ path: `${SLOZKA}/stavba-mezera-misto-napovedy.png` });
    // Po dotažení most neprojde z jiné příčiny: teď hlášení o nápovědě přijde a deník ho zapíše jednou.
    await s.locator(DOTAHNOUT).click();
    expect(await pocetPrutu(s)).toBe(4);
    await nezdar();
    expect(await s.locator(DOTAHNOUT).count()).toBe(0);
    expect(await hlaseni(s)).toContain("Nedaří se?");
    expect(await pockejNa(hrac, "napoveda.nabidnuta", 1)).toHaveLength(1);
    await s.screenshot({ path: `${SLOZKA}/stavba-napoveda-po-dotazeni.png` });
    await kontext.close();
  }, 300_000);

  it("okno 1000 × 700: pruh výsledku s tlačítkem navíc nepřetéká a nezakryje most", async () => {
    const { kontext, s } = await novaStranka({ viewport: { width: 1000, height: 700 } });
    await otevri(s, "1-02");
    await nactiMost(s, bezKonce);
    await s.locator('#obrazovka-uroven [data-akce="zkouska"]').click();
    await s.locator(DOTAHNOUT).waitFor({ state: "visible" });
    await nepretika(s);
    await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 150_000 });
    await naKonec(s);
    expect(await s.locator(V_PRUHU).isVisible()).toBe(true);
    await nepretika(s);
    // Všechna tlačítka pruhu jsou celá v okně a pruh nezabere víc než polovinu výkresu.
    const tlacitka = await s.locator(".vysledek__pruh .vysledek__tlacitka > :not([hidden])").evaluateAll((prvky) =>
      prvky.map((prvek) => {
        const o = prvek.getBoundingClientRect();
        return o.width === 0 || (o.left >= 0 && o.right <= window.innerWidth);
      }),
    );
    expect(tlacitka.every(Boolean)).toBe(true);
    const pruh = (await s.locator(".vysledek").boundingBox())!;
    const platno = (await s.locator(PLATNO).boundingBox())!;
    expect(pruh.height).toBeLessThan(platno.height / 2);
    await s.screenshot({ path: `${SLOZKA}/stavba-1000-mezera-vysledek.png` });
    await kontext.close();
  }, 240_000);

  it("telefon: tlačítko v pruhu výsledku je v okně a mostovku dotáhne", async () => {
    const { kontext, s } = await telefon();
    await otevri(s, "1-02");
    await nactiMost(s, bezKonce);
    const prutu = bezKonce.pruty.length;
    expect(await pocetPrutu(s)).toBe(prutu);
    await s.locator('#obrazovka-uroven [data-akce="zkouska"]').tap();
    await s.locator(DOTAHNOUT).waitFor({ state: "visible" });
    expect(await jeVOkne(s, DOTAHNOUT)).toBe(true);
    await nepretika(s);
    await s.screenshot({ path: `${SLOZKA}/stavba-telefon-mezera-zkouska.png` });
    await s.locator('body[data-zkouska="hotovo"], body[data-zkouska="chyba"]').waitFor({ timeout: 150_000 });
    await s.locator('[data-akce="na-konec"]').tap();
    await s.locator(".vysledek").waitFor({ state: "visible" });
    expect(await s.locator(V_PRUHU).isVisible()).toBe(true);
    expect(await jeVOkne(s, V_PRUHU)).toBe(true);
    await nepretika(s);
    // Pruh nesmí zakrýt most: i s tlačítkem navíc zabere míň než polovinu výkresu.
    const pruh = (await s.locator(".vysledek").boundingBox())!;
    const platno = (await s.locator(PLATNO).boundingBox())!;
    expect(pruh.height).toBeLessThan(platno.height / 2);
    await s.screenshot({ path: `${SLOZKA}/stavba-telefon-mezera-vysledek.png` });
    await s.locator(V_PRUHU).tap();
    expect(await telo(s, "rezim")).toBe("stavba");
    expect(await pocetPrutu(s)).toBe(prutu + 1);
    expect(await hlaseni(s)).toContain("Mostovka je dotažená k břehu");
    await nepretika(s);
    await s.screenshot({ path: `${SLOZKA}/stavba-telefon-mezera-dotazeno.png` });
    await kontext.close();
  }, 240_000);
});

describe("stavba: konzole", () => {
  it("hra při tom nenapsala do konzole žádnou chybu", () => {
    expect(chyby).toEqual([]);
  });
});
