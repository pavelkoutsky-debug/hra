// Deník hraní a zpětná vazba: sbírání událostí ve hře, příjem a kontrola na serveru,
// správa s heslem a denní souhrn. Všechno bez prohlížeče a bez Netlify.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getStore } from "@netlify/blobs";
import { BlobsServer } from "@netlify/blobs/server";
import { describe, expect, it } from "vitest";
import {
  ADRESA_DENIKU,
  Denik,
  NEJDELSI_CEKANI,
  PRESTAVKA_PO_NEZDARECH,
  UDALOSTI_NA_DAVKU,
  type PametDeniku,
  type ProstrediDeniku,
  type VysledekOdeslani,
} from "../src/denik/denik";
import { jeVytah, slucVytahy, souhrnDeniku, souhrnZVytahu, vytahDeniku } from "../src/denik/souhrn";
import {
  nactiDavku,
  nactiVazbu,
  NEJVIC_UDALOSTI_V_DAVCE,
  VERZE_DENIKU,
  type DavkaDeniku,
  type EvidovanaVazba,
  type HlavickaDeniku,
  type HodnotaDeniku,
  type UdalostDeniku,
} from "../src/denik/udalosti";
import { skladNadBlobs } from "../src/server/blobs";
import {
  NEJVETSI_DAVKA,
  NEJVIC_DAVEK_NAJEDNOU,
  NEJVIC_VAZEB_DENNE,
  NEJVIC_VAZEB_V_SEZNAMU,
  prijmiDenik,
  prijmiVazbu,
  spravuj,
  type OdpovedSouhrnu,
  type PolozkaSeznamuVazeb,
  type ProstrediServeru,
  type SezeniDne,
} from "../src/server/obsluha";
import { SkladVPameti, type SkladZaznamu } from "../src/server/sklad";

const WEB = "https://mostmistr.example";

/** Začátek sezení, se kterým testy počítají, když jim na něm nezáleží (ms). */
const ZACATEK = 1_795_000_000_000;

function hlavicka(hrac = "aaaaaaaaaaaaaaaa", sezeni = "bbbbbbbbbbbbbbbb", dotyk = false, zacatek = ZACATEK): HlavickaDeniku {
  return { verze: VERZE_DENIKU, hrac, sezeni, zacatek, hra: "0.10.0", sestaveni: "abc1234", jazyk: "cs-CZ", okno: [1280, 720], dotyk };
}

function davka(udalosti: UdalostDeniku[], poradi = 0, h = hlavicka()): DavkaDeniku {
  return { hlavicka: h, poradi, udalosti };
}

function pamet(pocatek: Record<string, string> = {}): PametDeniku & { data: Map<string, string> } {
  const data = new Map(Object.entries(pocatek));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

/** Prostředí deníku s hodinami, které posouvá test, a se záznamem všeho odeslaného. */
function prostrediHry(volby: { prijima?: () => boolean | VysledekOdeslani; trvala?: PametDeniku | null; sezeni?: PametDeniku | null } = {}) {
  const stav = { cas: 1_000_000, cislo: 0, odeslane: [] as { adresa: string; davka: DavkaDeniku; naOdchodu: boolean }[] };
  const p: ProstrediDeniku = {
    trvala: volby.trvala === undefined ? pamet() : volby.trvala,
    sezeni: volby.sezeni === undefined ? pamet() : volby.sezeni,
    ted: () => stav.cas,
    nahoda: () => (++stav.cislo).toString(16).padStart(16, "0"),
    posli: (adresa, telo, naOdchodu) => {
      const odpoved = volby.prijima ? volby.prijima() : true;
      const vysledek: VysledekOdeslani = odpoved === true ? "prijato" : odpoved === false ? "nedostupne" : odpoved;
      if (vysledek === "prijato") stav.odeslane.push({ adresa, davka: JSON.parse(telo) as DavkaDeniku, naOdchodu });
      return Promise.resolve(vysledek);
    },
    hra: "0.10.0",
    sestaveni: "abc1234",
    jazyk: "cs-CZ",
    okno: [1280, 720],
    dotyk: false,
  };
  return { p, stav };
}

function server(volby: Partial<ProstrediServeru> = {}): ProstrediServeru & { sklad: SkladZaznamu } {
  let cislo = 0;
  return {
    sklad: new SkladVPameti(),
    ted: () => new Date("2026-11-22T20:15:30.000Z"),
    nahoda: () => (++cislo).toString(16).padStart(6, "0"),
    prostredi: "test",
    hesloSpravce: "tajne-heslo-spravce-123",
    ...volby,
  };
}

/** Žádost na server hry; s tělem je to POST ze stránky téhož webu (prohlížeč přidá Origin). */
function zadost(cesta: string, telo?: unknown, hlavicky: Record<string, string> = {}, metoda?: string): Request {
  return new Request(`${WEB}${cesta}`, {
    method: metoda ?? (telo === undefined ? "GET" : "POST"),
    headers: { ...(telo === undefined ? {} : { "content-type": "application/json", origin: WEB }), ...hlavicky },
    ...(telo === undefined ? {} : { body: typeof telo === "string" ? telo : JSON.stringify(telo) }),
  });
}

const SPRAVCE = { authorization: "Bearer tajne-heslo-spravce-123" };

describe("deník ve hře", () => {
  it("nové sezení dostane čísla hráče a sezení a zapíše svůj začátek; další stránka téhož sezení v nich pokračuje", async () => {
    const trvala = pamet();
    const sezeni = pamet();
    const prvni = prostrediHry({ trvala, sezeni });
    const denik = new Denik(prvni.p);
    expect(denik.navrat).toBe(false);
    expect(denik.zapnuto).toBe(true);
    expect(denik.hlavicka).toMatchObject({ verze: 1, hrac: "0000000000000001", sezeni: "0000000000000002", hra: "0.10.0" });
    prvni.stav.cas += 1500;
    denik.zapis("uroven.otevrena", { navrh: false }, "1-01");
    await denik.odesli();
    expect(prvni.stav.odeslane).toHaveLength(1);
    expect(prvni.stav.odeslane[0]).toMatchObject({ adresa: ADRESA_DENIKU, naOdchodu: false });
    expect(prvni.stav.odeslane[0]!.davka).toEqual({
      hlavicka: denik.hlavicka,
      poradi: 0,
      udalosti: [
        { t: 0, druh: "sezeni.start", data: { navrat: false, akce: true } },
        { t: 1500, druh: "uroven.otevrena", uroven: "1-01", data: { navrh: false } },
      ],
    });
    // Co deník pošle, to server přijme: obě strany čtou stejný tvar.
    expect(nactiDavku(prvni.stav.odeslane[0]!.davka)).toEqual(prvni.stav.odeslane[0]!.davka);

    // Přechod na jinou stránku hry: stejné sezení, čas běží dál, dávky se číslují dál.
    const druha = prostrediHry({ trvala, sezeni });
    druha.stav.cas = prvni.stav.cas + 4000;
    const dalsi = new Denik(druha.p);
    expect(dalsi.hlavicka.sezeni).toBe(denik.hlavicka.sezeni);
    dalsi.zapis("prehled.otevren");
    await dalsi.odesli(true);
    expect(druha.stav.odeslane[0]!.davka).toMatchObject({ poradi: 1, udalosti: [{ t: 5500, druh: "prehled.otevren" }] });
    expect(druha.stav.odeslane[0]!.naOdchodu).toBe(true);

    // Nový panel prohlížeče: stejný hráč (návrat), jiné sezení.
    const treti = prostrediHry({ trvala });
    const pozdeji = new Denik(treti.p);
    expect(pozdeji.navrat).toBe(true);
    expect(pozdeji.hlavicka.hrac).toBe(denik.hlavicka.hrac);
    expect(pozdeji.hlavicka.sezeni).not.toBe(denik.hlavicka.sezeni);
    await pozdeji.odesli();
    expect(treti.stav.odeslane[0]!.davka.udalosti[0]).toMatchObject({ druh: "sezeni.start", data: { navrat: true } });
  });

  it("odesílá po dávkách: když se fronta naplní, nebo když nejstarší událost čeká dost dlouho", async () => {
    const { p, stav } = prostrediHry();
    const denik = new Denik(p);
    for (let i = 0; i < UDALOSTI_NA_DAVKU - 2; i++) denik.zapis("stavba.zmena", { co: "prut" }, "1-01");
    denik.tik();
    await Promise.resolve();
    expect(stav.odeslane).toHaveLength(0);
    denik.zapis("stavba.zmena", { co: "prut" }, "1-01");
    await new Promise((hotovo) => setTimeout(hotovo, 0));
    expect(stav.odeslane).toHaveLength(1);
    expect(stav.odeslane[0]!.davka.udalosti).toHaveLength(UDALOSTI_NA_DAVKU);
    // Jedna událost sama počká, až vyprší doba čekání.
    denik.zapis("nastroj", { ktery: "vyber" }, "1-01");
    stav.cas += NEJDELSI_CEKANI - 1;
    denik.tik();
    await new Promise((hotovo) => setTimeout(hotovo, 0));
    expect(stav.odeslane).toHaveLength(1);
    stav.cas += 1;
    denik.tik();
    await new Promise((hotovo) => setTimeout(hotovo, 0));
    expect(stav.odeslane).toHaveLength(2);
    expect(stav.odeslane[1]!.davka.poradi).toBe(1);
    expect(denik.odeslano).toBe(2);
  });

  it("s vypnutým záznamem neodešle nic, ale poslední události si pro zpětnou vazbu pamatuje", async () => {
    const trvala = pamet({ "mostmistr.denik": "0", "mostmistr.hrac": "cccccccccccccccc" });
    const { p, stav } = prostrediHry({ trvala });
    const denik = new Denik(p);
    expect(denik.zapnuto).toBe(false);
    for (let i = 0; i < 100; i++) denik.zapis("stavba.zmena", { co: "prut" }, "1-01");
    stav.cas += 10 * NEJDELSI_CEKANI;
    denik.tik();
    await denik.odesli();
    await denik.odesli(true);
    expect(stav.odeslane).toEqual([]);
    expect(denik.posledni(5)).toHaveLength(5);
    expect(denik.posledni()).toHaveLength(101);
  });

  it("při vypnutí odejde jen zpráva o vypnutí, pak už nic; volba se pamatuje a jde vrátit", async () => {
    const trvala = pamet();
    const { p, stav } = prostrediHry({ trvala });
    const denik = new Denik(p);
    denik.zapis("prehled.otevren");
    denik.zapnuto = false;
    await new Promise((hotovo) => setTimeout(hotovo, 0));
    // Co čekalo ve frontě, se zahodilo: hráč, který záznam vypíná, nechce poslat ani to.
    expect(stav.odeslane).toHaveLength(1);
    expect(stav.odeslane[0]!.davka.udalosti.map((u) => u.druh)).toEqual(["denik.vypnut"]);
    denik.zapis("uroven.otevrena", {}, "1-01");
    await denik.odesli();
    expect(stav.odeslane).toHaveLength(1);
    expect(trvala.data.get("mostmistr.denik")).toBe("0");
    expect(new Denik(prostrediHry({ trvala }).p).zapnuto).toBe(false);
    denik.zapnuto = true;
    await denik.odesli();
    expect(stav.odeslane[1]!.davka.udalosti.map((u) => u.druh)).toEqual(["denik.zapnut"]);
    // Upozornění na záznam se ukazuje, dokud ho hráč nepotvrdí.
    expect(denik.upozorneno).toBe(false);
    denik.potvrdUpozorneni();
    expect(new Denik(prostrediHry({ trvala }).p).upozorneno).toBe(true);
  });

  it("vypnutí v jiném panelu platí i tady: volba se čte před každým odesláním", async () => {
    const trvala = pamet();
    const { p, stav } = prostrediHry({ trvala });
    const denik = new Denik(p);
    denik.zapis("uroven.otevrena", {}, "1-01");
    // Jiná stránka téhož prohlížeče záznam vypne.
    trvala.data.set("mostmistr.denik", "0");
    await denik.odesli(true);
    expect(stav.odeslane).toHaveLength(0);
    expect(denik.zapnuto).toBe(false);
    denik.zapis("stavba.zmena", {}, "1-01");
    denik.tik();
    await denik.odesli();
    expect(stav.odeslane).toHaveLength(0);
    // A zapnutí jinde zase platí.
    trvala.data.set("mostmistr.denik", "1");
    expect(denik.nactiVolbu()).toBe(true);
  });

  it("dvě stránky téhož sezení (návrat tlačítkem Zpět) si číslo dávky nevezmou", async () => {
    const trvala = pamet();
    const sezeni = pamet();
    const prvni = prostrediHry({ trvala, sezeni });
    const prehled = new Denik(prvni.p);
    // Druhá stránka vznikla dřív, než první cokoli odeslala: obě si pamatují pořadí nula.
    const druha = prostrediHry({ trvala, sezeni });
    const uroven = new Denik(druha.p);
    prehled.zapis("prehled.otevren");
    await prehled.odesli();
    uroven.zapis("uroven.otevrena", {}, "1-01");
    await uroven.odesli();
    prehled.zapis("prehled.otevren");
    await prehled.odesli();
    const poradi = [...prvni.stav.odeslane, ...druha.stav.odeslane].map((o) => o.davka.poradi).sort();
    expect(poradi).toEqual([0, 1, 2]);
  });

  it("když server neodpovídá, události zkusí znovu; po třech nezdarech si dá přestávku a pak pokračuje", async () => {
    let prijima: boolean | VysledekOdeslani = false;
    const { p, stav } = prostrediHry({ prijima: () => prijima });
    const denik = new Denik(p);
    denik.zapis("uroven.otevrena", {}, "1-01");
    await denik.odesli();
    expect(denik.vzdano).toBe(false);
    // Mezitím přibude další událost. Server se vzpamatuje: nedoručená dávka odejde znovu
    // tak, jak byla, pod stejným číslem (server ji mohl uložit už napoprvé a souhrn podle
    // čísla pozná, že ji má dvakrát); nová událost jde až za ní.
    denik.zapis("nastroj", { ktery: "vyber" }, "1-01");
    prijima = true;
    await denik.odesli();
    expect(stav.odeslane).toHaveLength(2);
    expect(stav.odeslane[0]!.davka.poradi).toBe(0);
    expect(stav.odeslane[0]!.davka.udalosti.map((u) => u.druh)).toEqual(["sezeni.start", "uroven.otevrena"]);
    expect(stav.odeslane[1]!.davka).toMatchObject({ poradi: 1, udalosti: [{ druh: "nastroj" }] });
    stav.odeslane.length = 0;
    // Trvalý výpadek (hra spuštěná bez serveru): tři nezdary a přestávka.
    prijima = false;
    for (let i = 0; i < 3; i++) {
      denik.zapis("stavba.zmena", { krok: i }, "1-01");
      await denik.odesli();
    }
    expect(denik.vzdano).toBe(true);
    prijima = true;
    denik.zapis("stavba.zmena", { krok: 3 }, "1-01");
    await denik.odesli();
    expect(stav.odeslane).toHaveLength(0);
    // Po přestávce odejde všechno, co se mezitím nasbíralo: nejdřív dávka, která neprošla
    // (pod svým číslem), pak zbytek.
    stav.cas += PRESTAVKA_PO_NEZDARECH + 1;
    expect(denik.vzdano).toBe(false);
    await denik.odesli();
    expect(stav.odeslane.map((o) => [o.davka.poradi, o.davka.udalosti.map((u) => u.data?.krok)])).toEqual([
      [2, [0]],
      [3, [1, 2, 3]],
    ]);
    // Žádost, kterou server odmítl natrvalo (špatný tvar), se neopakuje a za nezdar se nepočítá.
    prijima = "odmitnuto";
    for (let i = 0; i < 5; i++) {
      denik.zapis("stavba.zmena", {}, "1-01");
      await denik.odesli();
    }
    expect(denik.vzdano).toBe(false);
    prijima = true;
    await denik.odesli();
    expect(stav.odeslane).toHaveLength(2);
  });

  it("dávky jedné stránky jdou na server po jedné: druhé odeslání počká, až první doběhne", async () => {
    const { p, stav } = prostrediHry();
    const rozpracovane: { davka: DavkaDeniku; dokonci: () => void }[] = [];
    p.posli = (_adresa, telo, naOdchodu) =>
      new Promise((hotovo) => {
        const davka = JSON.parse(telo) as DavkaDeniku;
        const dokonci = (): void => {
          stav.odeslane.push({ adresa: "", davka, naOdchodu });
          hotovo("prijato");
        };
        if (naOdchodu) dokonci();
        else rozpracovane.push({ davka, dokonci });
      });
    const denik = new Denik(p);
    denik.zapis("uroven.otevrena", {}, "1-01");
    const prvni = denik.odesli();
    // První žádost je na cestě. Hráč mezitím dokončí zkoušku a hra chce deník odeslat hned.
    denik.zapis("zkouska.konec", { pruchod: false }, "1-01");
    await denik.odesli();
    expect(rozpracovane).toHaveLength(1);
    // Teprve po odpovědi na první žádost odejde druhá, s dalším číslem.
    rozpracovane[0]!.dokonci();
    await Promise.resolve();
    await Promise.resolve();
    expect(rozpracovane).toHaveLength(2);
    expect(rozpracovane[1]!.davka).toMatchObject({ poradi: 1, udalosti: [{ druh: "zkouska.konec" }] });
    // Odchod ze stránky čekat nemůže: co je ve frontě, odejde hned, i když předchozí dávka ještě letí.
    denik.zapis("uroven.opustena", { sekund: 5 }, "1-01");
    await denik.odesli(true);
    expect(stav.odeslane.map((o) => o.davka.poradi)).toEqual([0, 2]);
    rozpracovane[1]!.dokonci();
    await prvni;
    expect(stav.odeslane.map((o) => o.davka.poradi)).toEqual([0, 2, 1]);
    expect(stav.odeslane.flatMap((o) => o.davka.udalosti.map((u) => u.druh))).toEqual(["sezeni.start", "uroven.otevrena", "uroven.opustena", "zkouska.konec"]);
  });

  it("velkou frontu rozdělí na dávky; když jedna neprojde, vrátí do fronty ji i všechny další", async () => {
    let pokus = 0;
    // Druhá žádost selže, ostatní projdou.
    const { p, stav } = prostrediHry({ prijima: () => ++pokus !== 2 });
    const denik = new Denik(p);
    const velky = "x".repeat(30_000);
    for (let i = 0; i < 4; i++) denik.zapis("zkouska.start", { navrh: velky, cislo: i }, "4-04");
    await denik.odesli();
    expect(stav.odeslane).toHaveLength(1);
    await denik.odesli();
    expect(stav.odeslane.length).toBeGreaterThan(2);
    for (const o of stav.odeslane) expect(JSON.stringify(o.davka).length).toBeLessThan(NEJVETSI_DAVKA);
    // Nic se neztratilo a nic nepřišlo dvakrát.
    const cisla = stav.odeslane.flatMap((o) => o.davka.udalosti).flatMap((u) => (u.druh === "zkouska.start" ? [u.data!.cislo] : []));
    expect(cisla).toEqual([0, 1, 2, 3]);
    expect(new Set(stav.odeslane.map((o) => o.davka.poradi)).size).toBe(stav.odeslane.length);
  });

  it("bez trvalé paměti si volby pamatuje aspoň do zavření panelu; bez jakékoli paměti deník nevede", async () => {
    // Jen paměť panelu: vypnutí i potvrzení upozornění přežijí přechod na další stránku.
    const sezeni = pamet();
    const prvni = new Denik(prostrediHry({ trvala: null, sezeni }).p);
    expect(prvni.zapnuto).toBe(true);
    prvni.potvrdUpozorneni();
    prvni.zapnuto = false;
    const dalsi = new Denik(prostrediHry({ trvala: null, sezeni }).p);
    expect(dalsi.zapnuto).toBe(false);
    expect(dalsi.upozorneno).toBe(true);
    expect(dalsi.hlavicka.hrac).toBe(prvni.hlavicka.hrac);
    // Žádná paměť: hra by si nepamatovala ani vypnutí, takže se nezaznamenává nic.
    const { p, stav } = prostrediHry({ trvala: null, sezeni: null });
    const bez = new Denik(p);
    expect(bez.zapnuto).toBe(false);
    expect(bez.lzeZapnout).toBe(false);
    bez.zapnuto = true;
    expect(bez.zapnuto).toBe(false);
    bez.zapis("uroven.otevrena", {}, "1-01");
    await bez.odesli(true);
    expect(stav.odeslane).toHaveLength(0);
    // Potvrzení upozornění platí aspoň pro tuhle stránku a zpětnou vazbu poslat jde.
    bez.potvrdUpozorneni();
    expect(bez.upozorneno).toBe(true);
    expect(bez.posledni().map((u) => u.druh)).toContain("uroven.otevrena");
  });

  it("zpětná vazba se posílá i s vypnutým záznamem a nese hlavičku deníku", async () => {
    const { p } = prostrediHry({ trvala: pamet({ "mostmistr.denik": "0" }) });
    const denik = new Denik(p);
    let poslano: { adresa: string; telo: string } | null = null;
    const id = await denik.posliVazbu({ druh: "napad", text: "Chtělo by to lupu.", uroven: "2-03", hodnoceni: 4 }, (adresa, telo) => {
      poslano = { adresa, telo };
      return Promise.resolve({ id: "20261122T201530-000001" });
    });
    expect(id).toBe("20261122T201530-000001");
    expect(poslano!.adresa).toBe("/api/vazba");
    expect(nactiVazbu(JSON.parse(poslano!.telo))).toMatchObject({ druh: "napad", text: "Chtělo by to lupu.", uroven: "2-03", hodnoceni: 4, hlavicka: denik.hlavicka });
    expect(denik.posledni(1)[0]).toMatchObject({ druh: "vazba.odeslana", uroven: "2-03", data: { druh: "napad", hodnoceni: 4 } });
    expect(await denik.posliVazbu({ druh: "chyba", text: "Nejde to." }, () => Promise.resolve(null))).toBeNull();
    expect(await denik.posliVazbu({ druh: "chyba", text: "Nejde to." }, () => Promise.reject(new Error("síť")))).toBeNull();
  });
});

describe("kontrola příchozích dat", () => {
  it("odmítne dávku, která není od hry: cizí klíče, špatná čísla, moc událostí, hluboké zanoření", () => {
    const dobra = davka([{ t: 5, druh: "stavba.zmena", uroven: "1-01", data: { co: "prut", a: [0, 0], b: [4, 0] } }]);
    expect(nactiDavku(JSON.parse(JSON.stringify(dobra)))).toEqual(dobra);
    const spatne: [string, unknown][] = [
      ["davka.navic", { ...dobra, navic: 1 }],
      ["davka.hlavicka.hrac", { ...dobra, hlavicka: { ...dobra.hlavicka, hrac: "Pavel" } }],
      ["davka.hlavicka.verze", { ...dobra, hlavicka: { ...dobra.hlavicka, verze: 2 } }],
      ["davka.poradi", { ...dobra, poradi: -1 }],
      ["davka.udalosti", { ...dobra, udalosti: [] }],
      ["davka.udalosti", { ...dobra, udalosti: Array.from({ length: NEJVIC_UDALOSTI_V_DAVCE + 1 }, () => dobra.udalosti[0]) }],
      ["davka.udalosti[0].druh", { ...dobra, udalosti: [{ t: 0, druh: "<script>" }] }],
      ["davka.udalosti[0].uroven", { ...dobra, udalosti: [{ t: 0, druh: "x", uroven: "../../etc" }] }],
      ["davka.udalosti[0].t", { ...dobra, udalosti: [{ t: 1.5, druh: "x" }] }],
    ];
    for (const [cesta, data] of spatne) expect(() => nactiDavku(data), cesta).toThrowError(new RegExp(`^${cesta.replace(/[[\].]/g, "\\$&")}`));
    let hluboke: unknown = 1;
    for (let i = 0; i < 10; i++) hluboke = { a: hluboke };
    expect(() => nactiDavku({ ...dobra, udalosti: [{ t: 0, druh: "x", data: { hluboke } }] })).toThrow(/zanořená/);
  });

  it("zpětná vazba potřebuje text a známý druh; prázdná volitelná pole zahodí", () => {
    const vazba = { hlavicka: hlavicka(), druh: "chyba", text: "  Most spadl, i když neměl.  ", kontakt: "  ", hodnoceni: 2 };
    expect(nactiVazbu(vazba)).toEqual({ hlavicka: hlavicka(), druh: "chyba", text: "Most spadl, i když neměl.", hodnoceni: 2 });
    expect(() => nactiVazbu({ ...vazba, text: "   " })).toThrow(/prázdná/);
    expect(() => nactiVazbu({ ...vazba, druh: "reklama" })).toThrow(/vazba\.druh/);
    expect(() => nactiVazbu({ ...vazba, hodnoceni: 9 })).toThrow(/vazba\.hodnoceni/);
    expect(() => nactiVazbu({ ...vazba, text: "x".repeat(4001) })).toThrow(/delší/);
    expect(() => nactiVazbu({ ...vazba, heslo: "x" })).toThrow(/neznámý klíč/);
  });
});

describe("server: příjem deníku a zpětné vazby", () => {
  it("dávku uloží pod den, hráče, sezení a pořadí", async () => {
    const p = server();
    const d = davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }], 3);
    const odpoved = await prijmiDenik(zadost("/api/denik", d, { origin: WEB }), p);
    expect(odpoved.status).toBe(204);
    // Jméno dávky začíná časem příjmu (nové dávky přibývají na konec pořadí klíčů) a končí
    // náhodným dovětkem, aby se dvě dávky se stejným číslem (dvě stránky téhož sezení) nepřepsaly.
    const klic = `denik/2026-11-22/${Date.parse("2026-11-22T20:15:30.000Z")}-aaaaaaaaaaaaaaaa-1795000000000-bbbbbbbbbbbbbbbb-00003-000001.json`;
    expect(await p.sklad.klice("denik/")).toEqual([klic]);
    expect(await p.sklad.cti(klic)).toEqual({ prijato: "2026-11-22T20:15:30.000Z", prostredi: "test", ...d });
  });

  it("odmítne cizí web, jinou metodu, nesmysl, špatný tvar a příliš velkou dávku; nic z toho neuloží", async () => {
    const p = server();
    const d = davka([{ t: 0, druh: "x" }]);
    expect((await prijmiDenik(zadost("/api/denik", d, { origin: "https://cizi.example" }), p)).status).toBe(403);
    expect((await prijmiDenik(zadost("/api/denik"), p)).status).toBe(405);
    expect((await prijmiDenik(zadost("/api/denik", "{nesmysl"), p)).status).toBe(400);
    const spatna = await prijmiDenik(zadost("/api/denik", { ...d, poradi: "nula" }), p);
    expect(spatna.status).toBe(400);
    expect(await spatna.json()).toEqual({ chyba: "davka.poradi: očekáváno konečné číslo" });
    const velka = davka([{ t: 0, druh: "x", data: { vata: "y".repeat(NEJVETSI_DAVKA) } }]);
    expect((await prijmiDenik(zadost("/api/denik", velka), p)).status).toBe(413);
    expect(await p.sklad.klice("")).toEqual([]);
  });

  it("zpětnou vazbu zaeviduje jako novou s číslem podle času; robotovi s vyplněnou pastí jen přitaká", async () => {
    const p = server();
    const vazba = { hlavicka: hlavicka(), druh: "obtiznost", text: "Úroveň 2-03 je moc těžká.", uroven: "2-03", navrh: '{"verze":3}', web: "" };
    const odpoved = await prijmiVazbu(zadost("/api/vazba", vazba, { origin: WEB }), p);
    expect(odpoved.status).toBe(201);
    const { id } = (await odpoved.json()) as { id: string };
    expect(id).toBe("20261122T201530-000001");
    const ulozena = (await p.sklad.cti(`vazba/${id}.json`)) as EvidovanaVazba;
    expect(ulozena).toMatchObject({ id, stav: "nova", poznamka: "", upraveno: null, prostredi: "test", prijato: "2026-11-22T20:15:30.000Z", text: "Úroveň 2-03 je moc těžká.", navrh: '{"verze":3}' });
    expect(ulozena).not.toHaveProperty("web");
    const robot = await prijmiVazbu(zadost("/api/vazba", { ...vazba, web: "https://reklama.example" }), p);
    expect(robot.status).toBe(201);
    expect(await p.sklad.klice("vazba/")).toHaveLength(1);
    expect((await prijmiVazbu(zadost("/api/vazba", { ...vazba, text: "" }), p)).status).toBe(400);
    expect((await prijmiVazbu(zadost("/api/vazba", vazba, { origin: "https://cizi.example" }), p)).status).toBe(403);
  });
});

describe("server: odolnost veřejných adres", () => {
  const udalost: UdalostDeniku = { t: 5, druh: "uroven.otevrena", uroven: "1-01" };

  it("žádost bez hlavičky Origin nebo z cizího webu odmítne; adresu webu bere i z hlaviček Netlify", async () => {
    const p = server();
    const bez = new Request(`${WEB}/api/denik`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(davka([udalost])) });
    expect((await prijmiDenik(bez, p)).status).toBe(403);
    expect((await prijmiVazbu(zadost("/api/vazba", { hlavicka: hlavicka(), druh: "jine", text: "x" }, { origin: "https://jinde.example" }), p)).status).toBe(403);
    expect(await p.sklad.klice("")).toEqual([]);
    // Funkce může vidět vnitřní adresu; veřejnou jí Netlify předá v hlavičce.
    const vnitrni = new Request("http://vnitrni.invalid/api/denik", {
      method: "POST",
      headers: { "content-type": "application/json", origin: WEB, "x-forwarded-host": "mostmistr.example" },
      body: JSON.stringify(davka([udalost])),
    });
    expect((await prijmiDenik(vnitrni, p)).status).toBe(204);
  });

  it("dvě dávky se stejným číslem se nepřepíšou (zdvojený panel prohlížeče)", async () => {
    const p = server();
    await prijmiDenik(zadost("/api/denik", davka([udalost], 1)), p);
    await prijmiDenik(zadost("/api/denik", davka([{ t: 9, druh: "uroven.opustena", uroven: "1-01", data: { sekund: 4 } }], 1)), p);
    const klice = await p.sklad.klice("denik/");
    expect(klice).toHaveLength(2);
    const sezeni = (await (await spravuj(zadost("/api/sprava?co=sezeni&den=2026-11-22&hrac=aaaaaaaaaaaaaaaa&slozka=1795000000000-bbbbbbbbbbbbbbbb", undefined, SPRAVCE), p)).json()) as { udalosti: UdalostDeniku[] };
    expect(sezeni.udalosti.map((u) => u.druh)).toEqual(["uroven.otevrena", "uroven.opustena"]);
  });

  it("hlavička smí mít prázdný jazyk; dlouhé texty a nesmyslně velká čísla v událostech neprojdou", () => {
    expect(nactiDavku(davka([udalost], 0, { ...hlavicka(), jazyk: "" })).hlavicka.jazyk).toBe("");
    expect(() => nactiDavku(davka([{ t: 1, druh: "chyba", data: { zprava: "x".repeat(301) } }]))).toThrow(/delší než 300/);
    expect(() => nactiDavku(davka([{ t: 1, druh: "zkouska.konec", uroven: "1-01", data: { cena: 1e300 } }]))).toThrow(/rozumné velikosti/);
    // Zápis mostu dlouhý být smí.
    expect(nactiDavku(davka([{ t: 1, druh: "zkouska.start", uroven: "1-01", data: { navrh: "x".repeat(40_000) } }])).udalosti).toHaveLength(1);
    expect(() => nactiDavku(davka([udalost], 0, { ...hlavicka(), zacatek: -1 }))).toThrow();
  });

  it("zpětných vazeb přijme za den jen omezený počet a seznam je po stránkách", async () => {
    const p = server();
    const posli = (text: string): Promise<Response> => prijmiVazbu(zadost("/api/vazba", { hlavicka: hlavicka(), druh: "jine", text }), p);
    for (let i = 0; i < NEJVIC_VAZEB_DENNE; i++) expect((await posli(`zpráva ${i}`)).status).toBe(201);
    expect((await posli("o jednu víc")).status).toBe(429);
    expect(await p.sklad.klice("vazba/")).toHaveLength(NEJVIC_VAZEB_DENNE);
    type Stranka = { vazby: PolozkaSeznamuVazeb[]; celkem: number; dalsi: string | null };
    const cti = async (dotaz: string): Promise<Stranka> => (await (await spravuj(zadost(`/api/sprava?${dotaz}`, undefined, SPRAVCE), p)).json()) as Stranka;
    const prvni = await cti("co=vazby");
    expect(prvni.vazby).toHaveLength(NEJVIC_VAZEB_V_SEZNAMU);
    expect(prvni.celkem).toBe(NEJVIC_VAZEB_DENNE);
    expect(prvni.vazby[0]!.ukazka).toBe(`zpráva ${NEJVIC_VAZEB_DENNE - 1}`);
    const druha = await cti(`co=vazby&pred=${prvni.dalsi}`);
    expect(druha.vazby).toHaveLength(NEJVIC_VAZEB_DENNE - NEJVIC_VAZEB_V_SEZNAMU);
    expect(druha.dalsi).toBeNull();
    expect(druha.vazby.at(-1)!.ukazka).toBe("zpráva 0");
    // Žádná zpráva není na obou stránkách.
    expect(new Set([...prvni.vazby, ...druha.vazby].map((v) => v.id)).size).toBe(NEJVIC_VAZEB_DENNE);
    // Další den se počítá znovu.
    p.ted = () => new Date("2026-11-23T08:00:00.000Z");
    expect((await posli("nový den")).status).toBe(201);
  });
});

describe("server: správa", () => {
  async function naplneny(): Promise<ProstrediServeru> {
    const p = server();
    const casy = ["2026-11-21T08:00:00.000Z", "2026-11-22T09:30:00.000Z", "2026-11-22T10:00:00.000Z"];
    let i = 0;
    p.ted = () => new Date(casy[Math.min(i, casy.length - 1)]!);
    await prijmiVazbu(zadost("/api/vazba", { hlavicka: hlavicka(), druh: "chyba", text: "První." }), p);
    i = 1;
    await prijmiVazbu(zadost("/api/vazba", { hlavicka: hlavicka(), druh: "napad", text: "Druhá. " + "a".repeat(300), uroven: "1-02", kontakt: "hrac@example.org", navrh: "{}", hodnoceni: 5 }), p);
    await prijmiDenik(zadost("/api/denik", davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 10, druh: "uroven.otevrena", uroven: "1-01" }], 0)), p);
    i = 2;
    await prijmiDenik(zadost("/api/denik", davka([{ t: 20, druh: "zkouska.konec", uroven: "1-01", data: { pruchod: true, sekund: 90, medaile: { pruchod: true, rozpocet: false, mistrovska: false } } }], 1)), p);
    await prijmiDenik(zadost("/api/denik", davka([{ t: 0, druh: "sezeni.start", data: { navrat: true } }], 0, hlavicka("cccccccccccccccc", "dddddddddddddddd", true))), p);
    return p;
  }

  it("heslo jde ověřit samostatně, bez načítání dat", async () => {
    const p = server();
    expect(await (await spravuj(zadost("/api/sprava?co=overeni", undefined, SPRAVCE), p)).json()).toEqual({ ok: true, prostredi: "test" });
    expect((await spravuj(zadost("/api/sprava?co=overeni", undefined, { authorization: "Bearer spatne-heslo" }), p)).status).toBe(401);
  });

  it("bez hesla nepustí nikoho; bez nastaveného nebo krátkého hesla řekne, že správa není nastavená", async () => {
    const p = await naplneny();
    expect((await spravuj(zadost("/api/sprava?co=vazby"), p)).status).toBe(401);
    expect((await spravuj(zadost("/api/sprava?co=vazby", undefined, { authorization: "Bearer tajne-heslo-spravce-124" }), p)).status).toBe(401);
    expect((await spravuj(zadost("/api/sprava?co=vazby", undefined, { authorization: "tajne-heslo-spravce-123" }), p)).status).toBe(401);
    expect((await spravuj(zadost("/api/sprava?co=vazby", undefined, SPRAVCE), p)).status).toBe(200);
    // Heslo kratší než 16 znaků neplatí (ani to, které by dřív stačilo). Odpověď nejmenuje
    // proměnnou prostředí: kdokoli by se z ní dozvěděl, jak se správa nastavuje.
    for (const heslo of [null, "", "kratke", "patnact-znaku-1"]) {
      const bez = await spravuj(zadost("/api/sprava?co=vazby", undefined, { authorization: `Bearer ${heslo ?? ""}` }), { ...p, hesloSpravce: heslo });
      expect(bez.status).toBe(503);
      const { chyba } = (await bez.json()) as { chyba: string };
      expect(chyba).not.toContain("MM_");
      expect(chyba).not.toMatch(/proměnn/);
    }
    expect((await spravuj(zadost("/api/sprava?co=vazby", undefined, { authorization: "Bearer sestnact-znaku-1" }), { ...p, hesloSpravce: "sestnact-znaku-1" })).status).toBe(200);
  });

  it("seznam zpětných vazeb je od nejnovější, bez příloh a s ukázkou textu; detail je celý", async () => {
    const p = await naplneny();
    const { vazby } = (await (await spravuj(zadost("/api/sprava?co=vazby", undefined, SPRAVCE), p)).json()) as { vazby: PolozkaSeznamuVazeb[] };
    expect(vazby.map((v) => v.id)).toEqual(["20261122T093000-000002", "20261121T080000-000001"]);
    expect(vazby[0]).toMatchObject({ stav: "nova", druh: "napad", uroven: "1-02", hodnoceni: 5, maNavrh: true, maKontakt: true });
    expect(vazby[0]!.ukazka).toHaveLength(241);
    expect(vazby[0]).not.toHaveProperty("kontakt");
    expect(vazby[1]).toMatchObject({ uroven: null, hodnoceni: null, maNavrh: false, maKontakt: false, ukazka: "První." });
    const detail = await spravuj(zadost(`/api/sprava?co=vazba&id=${vazby[0]!.id}`, undefined, SPRAVCE), p);
    expect(((await detail.json()) as { vazba: EvidovanaVazba }).vazba).toMatchObject({ kontakt: "hrac@example.org", navrh: "{}" });
    expect((await spravuj(zadost("/api/sprava?co=vazba&id=20261122T093000-ffffff", undefined, SPRAVCE), p)).status).toBe(404);
    expect((await spravuj(zadost("/api/sprava?co=vazba&id=../denik", undefined, SPRAVCE), p)).status).toBe(400);
  });

  it("stav řešení a poznámku jde změnit; neznámý stav odmítne", async () => {
    const p = await naplneny();
    const id = "20261121T080000-000001";
    const zmena = await spravuj(zadost("/api/sprava?co=vazba", { id, stav: "resi-se", poznamka: "Opravuji v M5." }, SPRAVCE), p);
    expect(zmena.status).toBe(200);
    expect(((await zmena.json()) as { vazba: EvidovanaVazba }).vazba).toMatchObject({ stav: "resi-se", poznamka: "Opravuji v M5.", upraveno: "2026-11-22T10:00:00.000Z" });
    expect(await p.sklad.cti(`vazba/${id}.json`)).toMatchObject({ stav: "resi-se", text: "První." });
    // Jen stav: poznámka zůstane.
    await spravuj(zadost("/api/sprava?co=vazba", { id, stav: "vyreseno" }, SPRAVCE), p);
    expect(await p.sklad.cti(`vazba/${id}.json`)).toMatchObject({ stav: "vyreseno", poznamka: "Opravuji v M5." });
    expect((await spravuj(zadost("/api/sprava?co=vazba", { id, stav: "smazat" }, SPRAVCE), p)).status).toBe(400);
    expect((await spravuj(zadost("/api/sprava?co=vazba", { id: "x", stav: "vyreseno" }, SPRAVCE), p)).status).toBe(400);
    expect((await spravuj(zadost("/api/sprava?co=vazba", { id, stav: "vyreseno" }), p)).status).toBe(401);
  });

  it("deník jde projít po dnech a sezeních, sečíst a vyvézt", async () => {
    const p = await naplneny();
    const cti = async <T>(dotaz: string): Promise<T> => (await (await spravuj(zadost(`/api/sprava?${dotaz}`, undefined, SPRAVCE), p)).json()) as T;
    expect(await cti("co=dny")).toEqual({ dny: ["2026-11-22"] });
    const den = await cti<{ sezeni: SezeniDne[] }>("co=den&den=2026-11-22");
    const [v930, v1000] = [Date.parse("2026-11-22T09:30:00.000Z"), Date.parse("2026-11-22T10:00:00.000Z")];
    expect(den.sezeni).toEqual([
      { hrac: "aaaaaaaaaaaaaaaa", sezeni: "bbbbbbbbbbbbbbbb", slozka: "1795000000000-bbbbbbbbbbbbbbbb", zacatek: ZACATEK, davek: 2, prvni: v930, posledni: v1000 },
      { hrac: "cccccccccccccccc", sezeni: "dddddddddddddddd", slozka: "1795000000000-dddddddddddddddd", zacatek: ZACATEK, davek: 1, prvni: v1000, posledni: v1000 },
    ]);
    // Záznam, který dávce deníku nepatří (jiné jméno), se mezi sezení nepočítá.
    await p.sklad.zapis("denik/2026-11-22/poznamka.json", { cizi: true });
    expect((await cti<{ sezeni: SezeniDne[] }>("co=den&den=2026-11-22")).sezeni).toHaveLength(2);
    await p.sklad.smaz("denik/2026-11-22/poznamka.json");
    const sezeni = await cti<{ udalosti: UdalostDeniku[]; hlavicka: HlavickaDeniku }>("co=sezeni&den=2026-11-22&hrac=aaaaaaaaaaaaaaaa&slozka=1795000000000-bbbbbbbbbbbbbbbb");
    expect(sezeni.udalosti.map((u) => u.druh)).toEqual(["sezeni.start", "uroven.otevrena", "zkouska.konec"]);
    expect(sezeni.hlavicka.hrac).toBe("aaaaaaaaaaaaaaaa");
    const souhrn = await cti<OdpovedSouhrnu>("co=souhrn&den=2026-11-22");
    expect(souhrn).toMatchObject({ od: "2026-11-22", do: "2026-11-22", dny: ["2026-11-22"], davek: 3, neuplne: false, nedokonceno: [], souhrn: { hracu: 2, sezeni: 2, novych: 1, dotykovych: 1 } });
    expect(souhrn.souhrn.urovne).toEqual([expect.objectContaining({ uroven: "1-01", hracu: 1, zkousek: 1, pruchodu: 1, minutDoPruchodu: 1.5 })]);
    expect(await cti("co=export&den=2026-11-22")).toMatchObject({ davky: { length: 3 }, neuplne: false, celkem: 3, dalsi: null });
    expect(await cti("co=export&den=2026-11-22&preskocit=2")).toMatchObject({ davky: [{ hlavicka: { hrac: "cccccccccccccccc" } }], celkem: 3, dalsi: null });
    expect((await spravuj(zadost("/api/sprava?co=souhrn&od=2026-11-23&do=2026-11-22", undefined, SPRAVCE), p)).status).toBe(400);
    expect((await spravuj(zadost("/api/sprava?co=den&den=vcera", undefined, SPRAVCE), p)).status).toBe(400);
    expect((await spravuj(zadost("/api/sprava?co=sezeni&den=2026-11-22&hrac=x&slozka=y", undefined, SPRAVCE), p)).status).toBe(400);
    expect((await spravuj(zadost("/api/sprava?co=sezeni&den=2026-11-20&hrac=aaaaaaaaaaaaaaaa&slozka=1795000000000-bbbbbbbbbbbbbbbb", undefined, SPRAVCE), p)).status).toBe(404);
    expect((await spravuj(zadost("/api/sprava?co=neco", undefined, SPRAVCE), p)).status).toBe(400);
    expect((await spravuj(zadost("/api/sprava", undefined, SPRAVCE), p)).status).toBe(404);
  });

  it("zpětnou vazbu i deník dne jde smazat; smazaný den zmizí i ze souhrnu", async () => {
    const p = await naplneny();
    const smaz = (telo: unknown): Promise<Response> => spravuj(zadost("/api/sprava?co=smazat", telo, SPRAVCE), p);
    expect((await spravuj(zadost("/api/sprava?co=smazat", { vazba: "20261121T080000-000001" }), p)).status).toBe(401);
    expect(await (await smaz({ vazba: "20261121T080000-000001" })).json()).toEqual({ smazano: 1, zbyva: 0 });
    expect((await smaz({ vazba: "20261121T080000-000001" })).status).toBe(404);
    expect(await p.sklad.klice("vazba/")).toEqual(["vazba/20261122T093000-000002.json"]);
    for (const spatne of [{}, { vazba: "../denik" }, { den: "dnes" }, null]) expect((await smaz(spatne)).status).toBe(400);

    expect(await (await smaz({ den: "2026-11-22" })).json()).toEqual({ smazano: 3, zbyva: 0 });
    expect(await p.sklad.klice("denik/")).toEqual([]);
    expect(await (await spravuj(zadost("/api/sprava?co=dny", undefined, SPRAVCE), p)).json()).toEqual({ dny: [] });
    // Zpětná vazba zůstala.
    expect(await p.sklad.klice("vazba/")).toHaveLength(1);
  });

  it("souhrn za období sečte dny; uzavřený den si uloží jako výtah a jeho dávky už znovu nečte", async () => {
    const p = server();
    let ted = "2026-11-20T10:00:00.000Z";
    p.ted = () => new Date(ted);
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const konec = (t: number, pruchod: boolean, sekund: number, cena = 0): UdalostDeniku => ({
      t,
      druh: "zkouska.konec",
      uroven: "1-02",
      data: { pruchod, sekund, pokus: null, cena, medaile: { pruchod, rozpocet: false, mistrovska: false } },
    });
    const posli = (d: DavkaDeniku): Promise<Response> => prijmiDenik(zadost("/api/denik", d), p);
    // 20. 11.: Anna dvakrát neuspěje a odejde. 21. 11.: vrátí se a projde napoprvé; Bob projde levněji.
    await posli(davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "1-02" }, konec(100, false, 100), konec(200, false, 200), { t: 300, druh: "uroven.opustena", uroven: "1-02", data: { sekund: 300 } }], 0, anna));
    ted = "2026-11-21T10:00:00.000Z";
    await posli(davka([{ t: 0, druh: "uroven.otevrena", uroven: "1-02" }, { t: 5, druh: "stavba.zmena", uroven: "1-02", data: { co: "prut", prvek: "drevo-lehke" } }, konec(60, true, 60, 30000)], 0, { ...anna, sezeni: "9999999999999999" }));
    await posli(davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "1-02" }, konec(90, true, 90, 26000)], 0, bob));
    ted = "2026-11-22T20:00:00.000Z";
    await posli(davka([{ t: 0, druh: "sezeni.start", data: { navrat: true } }, { t: 1, druh: "uroven.otevrena", uroven: "1-03" }], 0, { ...bob, sezeni: "8888888888888888" }));

    const cteni: string[] = [];
    const puvodni = p.sklad.cti.bind(p.sklad);
    p.sklad.cti = (klic) => {
      cteni.push(klic);
      return puvodni(klic);
    };
    const souhrn = async (dotaz: string): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost(`/api/sprava?co=souhrn&${dotaz}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;

    const obdobi = await souhrn("od=2026-11-01&do=2026-11-30");
    expect(obdobi).toMatchObject({ dny: ["2026-11-20", "2026-11-21", "2026-11-22"], davek: 4, neuplne: false, souhrn: { hracu: 2, sezeni: 4, novych: 2 } });
    expect(obdobi.souhrn.urovne).toEqual([
      expect.objectContaining({
        uroven: "1-02",
        hracu: 2,
        otevreni: 3,
        zkousek: 4,
        pruchodu: 2,
        hracuSPruchodem: 2,
        // Anna prošla až třetí zkouškou (dvě z předchozího dne) po 300 + 60 s, Bob první po 90 s.
        zkousekDoPruchodu: 2,
        minutDoPruchodu: 3.8,
        nejlevnejsiPruchod: 26000,
        cenaPruchodu: 28000,
        prvky: { "drevo-lehke": 1 },
        selhani: { "bez porušení": 2 },
      }),
      expect.objectContaining({ uroven: "1-03", hracu: 1, zkousek: 0 }),
    ]);
    // Uzavřené dny mají uložený výtah; dnešní dávka přišla před okamžikem a ještě se neukládá.
    expect(await p.sklad.klice("vytah/")).toEqual(["vytah/2026-11-20.json", "vytah/2026-11-21.json"]);

    cteni.length = 0;
    expect(await souhrn("od=2026-11-01&do=2026-11-30")).toEqual(obdobi);
    const dnesni = `denik/2026-11-22/${Date.parse(ted)}-b2b2b2b2b2b2b2b2-1795000000000-8888888888888888-00000-000004.json`;
    expect(cteni.filter((k) => k.startsWith("denik/"))).toEqual([dnesni]);
    // O dvě minuty později je dnešní dávka usazená: uloží se do výtahu dne a příště se už nečte.
    ted = "2026-11-22T20:02:00.000Z";
    expect(await souhrn("od=2026-11-01&do=2026-11-30")).toEqual(obdobi);
    expect(await p.sklad.cti("vytah/2026-11-22.json")).toMatchObject({ zpracovano: 1, posledni: dnesni, hotovo: false, otevreny: true });
    cteni.length = 0;
    expect(await souhrn("od=2026-11-01&do=2026-11-30")).toEqual(obdobi);
    expect(cteni.filter((k) => k.startsWith("denik/"))).toEqual([]);
    // Jeden den z období a den bez deníku.
    expect((await souhrn("den=2026-11-21")).souhrn).toMatchObject({ hracu: 2, sezeni: 2, novych: 1 });
    expect(await souhrn("den=2026-11-19")).toMatchObject({ dny: [], davek: 0, neuplne: false, souhrn: { hracu: 0, urovne: [] } });

    // Těsně po půlnoci se včerejšek ještě neuzavírá (opožděná dávka), o chvíli později ano:
    // pak se spočítá ještě jednou od začátku a výtah je konečný.
    ted = "2026-11-23T00:05:00.000Z";
    await souhrn("den=2026-11-22");
    expect(await p.sklad.cti("vytah/2026-11-22.json")).toMatchObject({ hotovo: false, otevreny: true });
    ted = "2026-11-23T00:15:00.000Z";
    cteni.length = 0;
    await souhrn("den=2026-11-22");
    expect(cteni.filter((k) => k.startsWith("denik/"))).toEqual([dnesni]);
    expect(await p.sklad.cti("vytah/2026-11-22.json")).toMatchObject({ zpracovano: 1, hotovo: true, otevreny: false });
    expect(await p.sklad.klice("vytah/")).toHaveLength(3);
    // Smazání dne zahodí i jeho výtah.
    await spravuj(zadost("/api/sprava?co=smazat", { den: "2026-11-21" }, SPRAVCE), p);
    expect(await p.sklad.klice("vytah/")).toEqual(["vytah/2026-11-20.json", "vytah/2026-11-22.json"]);
    expect((await souhrn("od=2026-11-01&do=2026-11-30")).souhrn).toMatchObject({ hracu: 2, sezeni: 2 });
  });

  it("den s víc dávkami, než se stihne na jednu žádost, se dopočítá opakováním a vyjde stejně jako najednou", async () => {
    // Žádost, které čas na souhrn hned vyprší, přečte jen to, co čte vždycky (`NEJVIC_DAVEK_NAJEDNOU` dávek).
    const p = server({ casNaSouhrn: 0 });
    let ted = "2026-11-20T10:00:00.000Z";
    p.ted = () => new Date(ted);
    const vsechny: DavkaDeniku[] = [];
    const hracu = 40;
    const davekHrace = Math.ceil((NEJVIC_DAVEK_NAJEDNOU + 100) / hracu);
    for (let h = 0; h < hracu; h++) {
      const hl = hlavicka(`${h.toString(16).padStart(4, "0")}aaaaaaaaaaaa`, `${h.toString(16).padStart(4, "0")}bbbbbbbbbbbb`);
      for (let d = 0; d < davekHrace; d++) {
        // Každý hráč projde úroveň až poslední dávkou: průchod leží za hranicí první žádosti.
        const pruchod = d === davekHrace - 1;
        const udalosti: UdalostDeniku[] = [
          ...(d === 0 ? [{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }] : []),
          { t: 10 * d + 5, druh: "stavba.zmena", uroven: "3-01", data: { co: "prut", prvek: h % 2 ? "ocel-lehka" : "ocel-tezka" } },
          { t: 10 * d + 9, druh: "zkouska.konec", uroven: "3-01", data: { pruchod, sekund: 10 * d + 9, pokus: null, cena: 100000 + h, medaile: { pruchod, rozpocet: false, mistrovska: false } } },
        ];
        vsechny.push(davka(udalosti, d, hl));
      }
    }
    // Dávky přicházely po kolech: nejdřív první dávka každého hráče, pak druhá…
    const rano = Date.parse(ted);
    for (const [i, d] of vsechny.entries()) {
      const prijato = rano + 1000 * d.poradi + (i % hracu);
      const jmeno = `${prijato}-${d.hlavicka.hrac}-${d.hlavicka.zacatek}-${d.hlavicka.sezeni}-${String(d.poradi).padStart(5, "0")}-000000`;
      await p.sklad.zapis(`denik/2026-11-20/${jmeno}.json`, { prijato: new Date(prijato).toISOString(), prostredi: "test", ...d });
    }
    ted = "2026-11-22T20:00:00.000Z";
    await prijmiDenik(zadost("/api/denik", davka([{ t: 0, druh: "sezeni.start", data: { navrat: true } }], 0, hlavicka("ffffffffffffffff", "eeeeeeeeeeeeeeee"))), p);

    const souhrn = async (): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost("/api/sprava?co=souhrn&od=2026-11-20&do=2026-11-22", undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;
    const prvni = await souhrn();
    expect(prvni).toMatchObject({ davek: NEJVIC_DAVEK_NAJEDNOU, neuplne: true, nedokonceno: ["2026-11-20", "2026-11-22"] });
    expect(prvni.souhrn.urovne[0]!.hracuSPruchodem).toBeLessThan(hracu);
    const druhy = await souhrn();
    expect(druhy).toMatchObject({ davek: vsechny.length + 1, neuplne: false, nedokonceno: [] });
    const najednou = souhrnDeniku([...vsechny, davka([{ t: 0, druh: "sezeni.start", data: { navrat: true } }], 0, hlavicka("ffffffffffffffff", "eeeeeeeeeeeeeeee"))]);
    expect(druhy.souhrn).toEqual(najednou);
    expect(najednou.urovne[0]).toMatchObject({ hracu, hracuSPruchodem: hracu, zkousekDoPruchodu: davekHrace, nejlevnejsiPruchod: 100000, prvky: { "ocel-lehka": (hracu / 2) * davekHrace, "ocel-tezka": (hracu / 2) * davekHrace } });
  });
});

describe("server: souhrn dneška", () => {
  const dnes = "2026-11-22";
  const konec = (t: number, pruchod: boolean): UdalostDeniku => ({ t, druh: "zkouska.konec", uroven: "3-01", data: { pruchod, sekund: t, pokus: null, cena: 90000, medaile: { pruchod, rozpocet: false, mistrovska: false } } });

  it("den, který ještě běží, se dopočítá celý, i když má víc dávek, než se stihne na jednu žádost; nové dávky se jen přičtou", async () => {
    const p = server({ casNaSouhrn: 0 });
    let ted = Date.parse(`${dnes}T08:00:00.000Z`);
    p.ted = () => new Date(ted);
    const hracu = 30;
    const kol = Math.ceil((2 * NEJVIC_DAVEK_NAJEDNOU + 50) / hracu);
    const hl = (h: number): HlavickaDeniku => hlavicka(`${h.toString(16).padStart(4, "0")}aaaaaaaaaaaa`, `${h.toString(16).padStart(4, "0")}bbbbbbbbbbbb`);
    const vsechny: DavkaDeniku[] = [];
    // Hráči posílají dávky na střídačku celé dopoledne; každý projde až poslední dávkou.
    for (let kolo = 0; kolo < kol; kolo++) {
      for (let h = 0; h < hracu; h++) {
        const d = davka([...(kolo === 0 ? [{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }] : []), konec(10 * kolo + 9, kolo === kol - 1)], kolo, hl(h));
        vsechny.push(d);
        ted += 1000;
        expect((await prijmiDenik(zadost("/api/denik", d), p)).status).toBe(204);
      }
    }
    ted += 120_000;
    const cteni: string[] = [];
    const puvodni = p.sklad.cti.bind(p.sklad);
    p.sklad.cti = (klic) => {
      if (klic.startsWith("denik/")) cteni.push(klic);
      return puvodni(klic);
    };
    const souhrn = async (): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost(`/api/sprava?co=souhrn&den=${dnes}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;

    const prvni = await souhrn();
    expect(prvni).toMatchObject({ davek: NEJVIC_DAVEK_NAJEDNOU, neuplne: true, nedokonceno: [dnes] });
    expect(prvni.souhrn.urovne[0]).toMatchObject({ hracu, hracuSPruchodem: 0 });
    expect(await souhrn()).toMatchObject({ davek: 2 * NEJVIC_DAVEK_NAJEDNOU, neuplne: true });
    const treti = await souhrn();
    expect(treti).toMatchObject({ davek: vsechny.length, neuplne: false, nedokonceno: [] });
    expect(treti.souhrn).toEqual(souhrnDeniku(vsechny));
    expect(treti.souhrn.urovne[0]).toMatchObject({ hracu, zkousek: vsechny.length, hracuSPruchodem: hracu, zkousekDoPruchodu: kol });
    // Každá dávka se četla právě jednou.
    expect(cteni).toHaveLength(vsechny.length);
    expect(new Set(cteni).size).toBe(vsechny.length);

    // Přijde další hráč: čte se jen jeho dávka. Dokud je čerstvá, čte se při každé žádosti
    // znovu (do uloženého výtahu se počítají až dávky, které se stihly usadit).
    const novy = davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }], 0, hl(999));
    await prijmiDenik(zadost("/api/denik", novy), p);
    cteni.length = 0;
    expect((await souhrn()).souhrn).toEqual(souhrnDeniku([...vsechny, novy]));
    expect((await souhrn()).souhrn.urovne[0]).toMatchObject({ hracu: hracu + 1 });
    expect(cteni).toHaveLength(2);
    expect(new Set(cteni).size).toBe(1);
    ted += 120_000;
    cteni.length = 0;
    await souhrn();
    expect((await souhrn()).davek).toBe(vsechny.length + 1);
    expect(cteni).toHaveLength(1);
  });

  it("dávka, která se uložila opožděně před už započtené, se započte nejpozději po uzávěrce dne", async () => {
    const p = server();
    let ted = Date.parse(`${dnes}T12:00:00.000Z`);
    p.ted = () => new Date(ted);
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    await prijmiDenik(zadost("/api/denik", davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }], 0, anna)), p);
    ted += 120_000;
    const souhrn = async (): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost(`/api/sprava?co=souhrn&den=${dnes}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;
    expect((await souhrn()).souhrn).toMatchObject({ hracu: 1 });
    // Bobova dávka dostala čas příjmu dřívější než Annina, ale do úložiště dorazila až teď.
    const drive = Date.parse(`${dnes}T11:59:59.000Z`);
    const opozdena = davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }, konec(50, true)], 0, bob);
    await p.sklad.zapis(`denik/${dnes}/${drive}-${bob.hrac}-${bob.zacatek}-${bob.sezeni}-00000-00ffff.json`, { prijato: new Date(drive).toISOString(), prostredi: "test", ...opozdena });
    expect((await souhrn()).souhrn).toMatchObject({ hracu: 1 });
    ted = Date.parse("2026-11-23T00:30:00.000Z");
    const poUzaverce = await souhrn();
    expect(poUzaverce).toMatchObject({ davek: 2, neuplne: false, souhrn: { hracu: 2 } });
    expect(poUzaverce.souhrn.urovne[0]).toMatchObject({ hracu: 2, hracuSPruchodem: 1 });
  });

  /** Den plný dávek: `hracu` hráčů posílá `kol` kol dávek po sekundě; každý projde až poslední. */
  async function plnyDen(p: ProstrediServeru, od: number, hracu: number, kol: number): Promise<{ vsechny: DavkaDeniku[]; konecPrijmu: number }> {
    const hl = (h: number): HlavickaDeniku => hlavicka(`${h.toString(16).padStart(4, "0")}aaaaaaaaaaaa`, `${h.toString(16).padStart(4, "0")}bbbbbbbbbbbb`);
    const vsechny: DavkaDeniku[] = [];
    let cas = od;
    const puvodni = p.ted;
    p.ted = () => new Date(cas);
    for (let kolo = 0; kolo < kol; kolo++) {
      for (let h = 0; h < hracu; h++) {
        const d = davka([...(kolo === 0 ? [{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }] : []), konec(10 * kolo + 9, kolo === kol - 1)], kolo, hl(h));
        vsechny.push(d);
        cas += 1000;
        expect((await prijmiDenik(zadost("/api/denik", d), p)).status).toBe(204);
      }
    }
    p.ted = puvodni;
    return { vsechny, konecPrijmu: cas };
  }

  /** Zapisuje, které dávky deníku se z úložiště četly a kolikrát se ukládal výtah. */
  function sleduj(p: ProstrediServeru): { cteni: string[]; zapisuVytahu: () => number } {
    const cteni: string[] = [];
    let zapisu = 0;
    const cti = p.sklad.cti.bind(p.sklad);
    const zapis = p.sklad.zapis.bind(p.sklad);
    p.sklad.cti = (klic) => {
      if (klic.startsWith("denik/")) cteni.push(klic);
      return cti(klic);
    };
    p.sklad.zapis = (klic, hodnota) => {
      if (klic.startsWith("vytah/")) zapisu += 1;
      return zapis(klic, hodnota);
    };
    return { cteni, zapisuVytahu: () => zapisu };
  }

  it("žádost čte část za částí, dokud má čas, a po každé části si uloží, kam došla", async () => {
    const hracu = 30;
    const kol = Math.ceil((3 * NEJVIC_DAVEK_NAJEDNOU + 50) / hracu);
    const souhrnDne = async (p: ProstrediServeru): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost(`/api/sprava?co=souhrn&den=${dnes}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;

    // S časem nazbyt přečte celý den jedna žádost; výtah uložila po každé části.
    const rychly = server();
    const den = await plnyDen(rychly, Date.parse(`${dnes}T08:00:00.000Z`), hracu, kol);
    rychly.ted = () => new Date(den.konecPrijmu + 120_000);
    const stopa = sleduj(rychly);
    const najednou = await souhrnDne(rychly);
    expect(najednou).toMatchObject({ davek: den.vsechny.length, neuplne: false, nedokonceno: [] });
    expect(najednou.souhrn).toEqual(souhrnDeniku(den.vsechny));
    expect(stopa.cteni).toHaveLength(den.vsechny.length);
    expect(stopa.zapisuVytahu()).toBe(Math.ceil(den.vsechny.length / NEJVIC_DAVEK_NAJEDNOU));

    // Hodiny, které každým dotazem poskočí o sekundu (server se na ně ptá před výpisem dne a
    // před každou částí): čas vyjde na dvě části, před třetí vypršel a dávky, které žádost
    // čte vždycky, už přečtené má.
    let tik = 0;
    const pomaly = server({ casNaSouhrn: 3500, hodiny: () => 1000 * tik++ });
    const druhy = await plnyDen(pomaly, Date.parse(`${dnes}T08:00:00.000Z`), hracu, kol);
    pomaly.ted = () => new Date(druhy.konecPrijmu + 120_000);
    expect(await souhrnDne(pomaly)).toMatchObject({ davek: 2 * NEJVIC_DAVEK_NAJEDNOU, neuplne: true, nedokonceno: [dnes] });
    expect(await pomaly.sklad.cti(`vytah/${dnes}.json`)).toMatchObject({ zpracovano: 2 * NEJVIC_DAVEK_NAJEDNOU, hotovo: false, otevreny: true });
    tik = 0;
    const dopocitany = await souhrnDne(pomaly);
    expect(dopocitany).toMatchObject({ davek: druhy.vsechny.length, neuplne: false });
    expect(dopocitany.souhrn).toEqual(najednou.souhrn);
  });

  it("žádost přerušená uprostřed dne o přečtené části nepřijde; další naváže a žádnou dávku nečte dvakrát", async () => {
    const p = server();
    const hracu = 30;
    const den = await plnyDen(p, Date.parse(`${dnes}T08:00:00.000Z`), hracu, Math.ceil((2 * NEJVIC_DAVEK_NAJEDNOU + 50) / hracu));
    p.ted = () => new Date(den.konecPrijmu + 120_000);
    const stopa = sleduj(p);
    // Úložiště přestane odpovídat uprostřed druhé části (tak končí i žádost, kterou ukončí brána).
    const cti = p.sklad.cti.bind(p.sklad);
    let selze = true;
    p.sklad.cti = (klic) => (selze && klic.startsWith("denik/") && stopa.cteni.length > NEJVIC_DAVEK_NAJEDNOU + 100 ? Promise.reject(new Error("úložiště neodpovídá")) : cti(klic));
    const souhrn = (): Promise<Response> => spravuj(zadost(`/api/sprava?co=souhrn&den=${dnes}`, undefined, SPRAVCE), p);
    await expect(souhrn()).rejects.toThrow("úložiště neodpovídá");
    expect(await p.sklad.cti(`vytah/${dnes}.json`)).toMatchObject({ zpracovano: NEJVIC_DAVEK_NAJEDNOU, hotovo: false });
    selze = false;
    const prvniCast = new Set(stopa.cteni.slice(0, NEJVIC_DAVEK_NAJEDNOU));
    stopa.cteni.length = 0;
    const odpoved = (await (await souhrn()).json()) as OdpovedSouhrnu;
    expect(odpoved).toMatchObject({ davek: den.vsechny.length, neuplne: false });
    expect(odpoved.souhrn).toEqual(souhrnDeniku(den.vsechny));
    expect(stopa.cteni).toHaveLength(den.vsechny.length - NEJVIC_DAVEK_NAJEDNOU);
    expect(stopa.cteni.some((k) => prvniCast.has(k))).toBe(false);
  });

  it("souhrn dneška otevřený mezi dávkami, které se předběhly a zdvojily, se po uzávěrce dne srovná", async () => {
    // Nález recenze M19: výtah skládaný za běhu po kouscích pozná zdvojenou a předběhnutou dávku
    // jen uvnitř jednoho čtení. Po uzávěrce se proto den počítá znovu od začátku, ne navázáním.
    const p = server();
    const T = Date.parse(`${dnes}T09:00:00.000Z`);
    let ted = T;
    p.ted = () => new Date(ted);
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const prvni = davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }, konec(100, false)], 0, anna);
    const druha = davka([konec(200, false), konec(300, true), { t: 400, druh: "uroven.opustena", uroven: "3-01", data: { sekund: 400 } }], 1, anna);
    const souhrn = async (): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost(`/api/sprava?co=souhrn&den=${dnes}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;
    // Druhá dávka dorazila dřív než první a první potom ještě jednou; správce se mezitím díval.
    await prijmiDenik(zadost("/api/denik", druha), p);
    ted = T + 3000;
    await prijmiDenik(zadost("/api/denik", prvni), p);
    ted = T + 23_000;
    await prijmiDenik(zadost("/api/denik", prvni), p);
    for (const kdy of [62_000, 64_000, 200_000]) {
      ted = T + kdy;
      await souhrn();
    }
    expect(await p.sklad.cti(`vytah/${dnes}.json`)).toMatchObject({ zpracovano: 3, otevreny: true });
    ted = Date.parse("2026-11-23T03:43:00.000Z");
    const poUzaverce = await souhrn();
    expect(poUzaverce).toMatchObject({ davek: 3, neuplne: false });
    expect(poUzaverce.souhrn).toEqual(souhrnDeniku([druha, prvni, prvni].map((d, i) => ({ ...d, prijato: new Date(T + [0, 3000, 23_000][i]!).toISOString() }))));
    expect(poUzaverce.souhrn.urovne[0]).toMatchObject({ otevreni: 1, zkousek: 3, pruchodu: 1, zkousekDoPruchodu: 3 });
    expect(await p.sklad.cti(`vytah/${dnes}.json`)).toMatchObject({ zpracovano: 3, hotovo: true, otevreny: false });
  });

  it("dávky sezení, které se cestou předběhly, se čtou v pořadí hry; dávka přijatá dvakrát se počítá jednou", async () => {
    const p = server();
    let ted = Date.parse(`${dnes}T09:00:00.000Z`);
    p.ted = () => new Date(ted);
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const prvni = davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 1, druh: "uroven.otevrena", uroven: "3-01" }, konec(100, false)], 0, anna);
    const druha = davka([konec(200, false), konec(300, true), { t: 400, druh: "uroven.opustena", uroven: "3-01", data: { sekund: 400 } }], 1, anna);
    // Druhá dávka (odchod ze stránky) dorazila dřív než první, která vázla na síti.
    await prijmiDenik(zadost("/api/denik", druha), p);
    ted += 3000;
    await prijmiDenik(zadost("/api/denik", prvni), p);
    // A první přišla ještě jednou: odpověď serveru se ke hře nedostala, tak ji poslala znovu.
    ted += 20_000;
    await prijmiDenik(zadost("/api/denik", prvni), p);
    expect(await p.sklad.klice(`denik/${dnes}/`)).toHaveLength(3);
    ted += 300_000;
    const odpoved = (await (await spravuj(zadost(`/api/sprava?co=souhrn&den=${dnes}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;
    expect(odpoved.souhrn).toMatchObject({ hracu: 1, sezeni: 1, novych: 1, udalosti: 6 });
    // Průchod přišel třetí zkouškou po 300 s; opuštění úrovně je až po něm.
    expect(odpoved.souhrn.urovne[0]).toMatchObject({ otevreni: 1, zkousek: 3, pruchodu: 1, zkousekDoPruchodu: 3, minutDoPruchodu: 5 });
    // Stránka správce ukáže sezení ve stejném pořadí.
    const sezeni = (await (await spravuj(zadost(`/api/sprava?co=sezeni&den=${dnes}&hrac=${anna.hrac}&slozka=${anna.zacatek}-${anna.sezeni}`, undefined, SPRAVCE), p)).json()) as { udalosti: UdalostDeniku[] };
    expect(sezeni.udalosti.slice(0, 3).map((u) => u.druh)).toEqual(["sezeni.start", "uroven.otevrena", "zkouska.konec"]);
  });

  it("záznamy uložené starším tvarem klíče souhrn ani seznam sezení nepočítají a nezdržují; smazání dne je odstraní", async () => {
    const p = server();
    let ted = Date.parse(`${dnes}T09:00:00.000Z`);
    p.ted = () => new Date(ted);
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const stara = davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }], 0, hlavicka("f0f0f0f0f0f0f0f0", "2222222222222222"));
    for (let i = 0; i < 5; i++) await p.sklad.zapis(`denik/${dnes}/f0f0f0f0f0f0f0f0/1795000000000-2222222222222222/0000${i}-00000${i}.json`, { prijato: new Date(ted).toISOString(), prostredi: "test", ...stara });
    await prijmiDenik(zadost("/api/denik", davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }], 0, anna)), p);
    ted += 300_000;
    const cti = async <T>(dotaz: string): Promise<T> => (await (await spravuj(zadost(`/api/sprava?${dotaz}`, undefined, SPRAVCE), p)).json()) as T;
    expect(await cti<OdpovedSouhrnu>(`co=souhrn&den=${dnes}`)).toMatchObject({ davek: 1, neuplne: false, souhrn: { hracu: 1 } });
    expect((await cti<{ sezeni: SezeniDne[] }>(`co=den&den=${dnes}`)).sezeni.map((s) => s.hrac)).toEqual([anna.hrac]);
    expect(await cti(`co=export&den=${dnes}`)).toMatchObject({ celkem: 1, davky: { length: 1 } });
    expect(await (await spravuj(zadost("/api/sprava?co=smazat", { den: dnes }, SPRAVCE), p)).json()).toEqual({ smazano: 6, zbyva: 0 });
    expect(await p.sklad.klice("denik/")).toEqual([]);
  });

  it("vypnutý záznam se počítá podle toho, co hráč udělal naposled, i přes hranici dnů", async () => {
    const p = server();
    let ted = "2026-11-20T10:00:00.000Z";
    p.ted = () => new Date(ted);
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const posli = (d: DavkaDeniku): Promise<Response> => prijmiDenik(zadost("/api/denik", d), p);
    await posli(davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 5, druh: "denik.vypnut" }], 0, anna));
    await posli(davka([{ t: 0, druh: "sezeni.start", data: { navrat: false } }, { t: 5, druh: "denik.vypnut" }], 0, bob));
    ted = "2026-11-21T10:00:00.000Z";
    await posli(davka([{ t: 0, druh: "denik.zapnut" }, { t: 1, druh: "uroven.otevrena", uroven: "1-01" }], 0, { ...anna, sezeni: "3333333333333333" }));
    ted = "2026-11-22T10:00:00.000Z";
    const souhrn = async (dotaz: string): Promise<OdpovedSouhrnu> => (await (await spravuj(zadost(`/api/sprava?co=souhrn&${dotaz}`, undefined, SPRAVCE), p)).json()) as OdpovedSouhrnu;
    expect((await souhrn("den=2026-11-20")).souhrn).toMatchObject({ hracu: 2, vypnuli: 2 });
    expect((await souhrn("den=2026-11-21")).souhrn).toMatchObject({ hracu: 1, vypnuli: 0 });
    expect((await souhrn("od=2026-11-20&do=2026-11-22")).souhrn).toMatchObject({ hracu: 2, vypnuli: 1 });
  });
});

describe("souhrn deníku", () => {
  const u = (t: number, druh: string, uroven: string | undefined, data?: UdalostDeniku["data"]): UdalostDeniku => ({ t, druh, ...(uroven ? { uroven } : {}), ...(data ? { data } : {}) });
  const konec = (t: number, pruchod: boolean, sekund: number, navic: UdalostDeniku["data"] = {}): UdalostDeniku =>
    u(t, "zkouska.konec", "2-03", { pruchod, sekund, pokus: null, medaile: { pruchod, rozpocet: false, mistrovska: false }, ...navic });

  it("spočítá hráče, zkoušky, průchody, čas a pokusy do průchodu a důvody selhání", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222", true);
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const souhrn = souhrnDeniku([
      // Dávky přicházejí na přeskáčku; souhrn si je seřadí.
      davka([konec(900, false, 200, { prvni: { prvek: "ocel-lehka", zpusob: "vzper" } }), konec(1200, true, 320, { cena: 52000, medaile: { pruchod: true, rozpocet: true, mistrovska: false } })], 1, anna),
      davka([u(0, "sezeni.start", undefined, { navrat: false }), u(5, "uroven.otevrena", "2-03"), konec(600, false, 100, { prvni: { prvek: "ocel-lehka", zpusob: "vzper" } }), u(650, "chyba", undefined, { zprava: "TypeError: x is undefined" })], 0, anna),
      // Bob: pokus s brnknutím se nepočítá, pak neúspěch bez porušení (kmitání), odešel, vrátil se a prošel.
      davka([
        u(0, "sezeni.start", undefined, { navrat: true }),
        u(1, "uroven.otevrena", "2-03"),
        u(50, "zkouska.konec", "2-03", { pruchod: false, pokus: "brnknuti", sekund: 30 }),
        konec(100, false, 60, { prvni: null }),
        u(120, "uroven.opustena", "2-03", { sekund: 240 }),
        u(200, "uroven.otevrena", "2-03"),
        konec(300, true, 120, { cena: 61000 }),
        konec(305, true, 125, { cena: 48000 }),
        u(310, "vazba.odeslana", "2-03", { id: "x" }),
        u(320, "denik.vypnut", undefined),
      ], 0, bob),
      // Cyril úroveň jen otevřel.
      davka([u(0, "sezeni.start", undefined, { navrat: false }), u(3, "uroven.otevrena", "2-03"), u(9, "uroven.otevrena", "1-01"), u(9, "chyba", undefined, { zprava: "TypeError: x is undefined" })], 0, cyril),
    ]);
    expect(souhrn).toMatchObject({ hracu: 3, sezeni: 3, novych: 2, dotykovych: 1, chyb: 2, vazeb: 1, vypnuli: 1, chyby: [{ zprava: "TypeError: x is undefined", pocet: 2 }] });
    expect(souhrn.udalosti).toBe(20);
    expect(souhrn.urovne.map((x) => x.uroven)).toEqual(["1-01", "2-03"]);
    expect(souhrn.urovne[1]).toEqual({
      uroven: "2-03",
      hracu: 3,
      otevreni: 4,
      zkousek: 6,
      pruchodu: 3,
      hracuSPruchodem: 2,
      hracuBezZkousky: 1,
      // Anna prošla na třetí zkoušku po 320 s, Bob na druhou po 240 + 120 s.
      zkousekDoPruchodu: 2.5,
      minutDoPruchodu: 5.7,
      medaile: { pruchod: 2, rozpocet: 1, mistrovska: 0 },
      // Bobův nejlevnější průchod je 48 000, Annin 52 000.
      nejlevnejsiPruchod: 48000,
      cenaPruchodu: 50000,
      prvky: {},
      selhani: { "ocel-lehka/vzper": 2, "bez porušení": 1 },
      hracuSNapovedou: 0,
      hracuSObrysem: 0,
      hracuDoZlomu: 0,
      zkousekDoZlomu: 0,
      // Bob hrál na dotyku; nikdo v úrovni nenakreslil prut (mosty měli rozestavěné).
      hracuNaDotyku: 1,
      hracuBezZkouskyNaDotyku: 0,
      hracuBezPrutu: 3,
      rady: {},
      hracuSRadou: 0,
      hracuSRadouPrusli: 0,
      zkousekPoRade: null,
      hracuNapovedaZRady: 0,
      hracuSNahledem: 0,
      hracuNapovedaZNahledu: 0,
      hracuSNahledemPrusli: 0,
      zkousekPoNahledu: null,
      hracuSPosunem: 0,
      posunu: 0,
      posunuVic: 0,
      posunuKlavesou: 0,
      hracuSVice: 0,
      vedlejsi: {},
      hracuSOdmitnutim: 0,
      zkousekOdmitnuto: 0,
      zkousekNadRozpocet: 0,
      odmitnuti: {},
      hracuNadRozpoctem: 0,
      hracuSVymenou: 0,
      hracuSNabidkouDotazeni: 0,
      hracuSDotazenim: 0,
      zkousekNanecisto: 0,
      hracuNanecisto: 0,
      hracuNanecistoPrusli: 0,
      hracuSNabidkouVymeny: 0,
      hracuSNabidkouZlevneni: 0,
      hracuSeZlevnenim: 0,
      znacky: {},
      hracuSeZnackou: {},
      // Nikdo z těch tří na výkres nesáhl (hra marné pokusy zapisuje až od verze 0.26.0).
      hracuBezPrutuNaDotyku: 1,
      sekundBezZkousky: null,
      bezPrutu: { tuknuti: 0, tah: 0, gesto: 0, nic: 3 },
      bezPrutuNaDotyku: { tuknuti: 0, tah: 0, gesto: 0, nic: 1 },
      marneTahy: {},
    });
    expect(souhrn.urovne[0]).toMatchObject({ uroven: "1-01", hracu: 1, zkousek: 0, hracuBezZkousky: 1, zkousekDoPruchodu: null, minutDoPruchodu: null });
    expect(souhrnDeniku([])).toMatchObject({ hracu: 0, sezeni: 0, urovne: [], chyby: [] });
  });

  it("počítá posuny styčníků: kdo posun použil, víc styčníků naráz a šipkou; nesmysly nepočítá navíc", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const posun = (t: number, data: Record<string, HodnotaDeniku>): UdalostDeniku => u(t, "stavba.zmena", "1-04", { co: "posun", prutu: 9, stycniku: 8, cena: 50000, ...data });
    const davky = [
      // Anna: jeden styčník tažením (starší hra posílala jen „co“), skupina tažením a skupina šipkou.
      davka([u(0, "uroven.otevrena", "1-04"), posun(5, {}), posun(6, { posunuto: 4, dx: 0, dy: -1, jak: "tah" }), posun(7, { posunuto: 4, dx: 0, dy: -1, jak: "klavesa" })], 0, anna),
      // Bob: jen kreslil; vymyšlený počet styčníků se za skupinu nepočítá.
      davka([u(0, "uroven.otevrena", "1-04"), u(5, "stavba.zmena", "1-04", { co: "prut", prvek: "drevo-lehke" }), posun(9, { posunuto: 1e9, jak: "x" })], 0, bob),
    ];
    const uroven = souhrnDeniku(davky).urovne[0]!;
    expect(uroven).toMatchObject({ hracuSPosunem: 2, posunu: 4, posunuVic: 2, posunuKlavesou: 1 });
    // Výtahy jdou sloučit a starší výtah bez posunů nic nerozbije.
    const stary = JSON.parse(JSON.stringify(vytahDeniku([davky[1]!]))) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.posunu, delete z.posunuVic, delete z.posunuKlavesou;
    expect(souhrnZVytahu(slucVytahy([vytahDeniku([davky[0]!]), stary])).urovne[0]).toMatchObject({ hracuSPosunem: 1, posunu: 3, posunuVic: 2, posunuKlavesou: 1 });
  });

  it("počítá hráče, kteří si v paletě rozbalili „Více“; rozbalení hrou samou a nesmysly ne", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const vice = (t: number, data: Record<string, HodnotaDeniku>): UdalostDeniku => u(t, "paleta.vice", "1-01", data);
    const davky = [
      // Anna si „Více“ otevřela, zavřela a znovu otevřela: jeden hráč.
      davka([u(0, "uroven.otevrena", "1-01"), vice(5, { otevreno: true }), vice(9, { otevreno: false }), vice(12, { otevreno: true })], 0, anna),
      // Bobovi ho rozbalila hra sama (okno žebříčku) a pak ho zavřel.
      davka([u(0, "uroven.otevrena", "1-01"), vice(5, { otevreno: true, samo: true }), vice(7, { otevreno: false })], 0, bob),
      // Cyril poslal nesmysl.
      davka([u(0, "uroven.otevrena", "1-01"), vice(5, { otevreno: "ano" }), vice(6, { otevreno: 1 })], 0, cyril),
    ];
    expect(souhrnDeniku(davky).urovne[0]).toMatchObject({ hracu: 3, hracuSVice: 1 });
    // Výtahy jdou sloučit (Anna otevřela „Více“ v druhé půlce) a starší výtah bez pole nic nerozbije.
    const pul = [vytahDeniku([davka(davky[0]!.udalosti.slice(0, 1), 0, anna), davky[1]!]), vytahDeniku([davka(davky[0]!.udalosti.slice(1), 1, anna)])];
    expect(souhrnZVytahu(slucVytahy(pul)).urovne[0]).toMatchObject({ hracu: 2, hracuSVice: 1 });
    const stary = JSON.parse(JSON.stringify(pul[0]!)) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.vice;
    expect(souhrnZVytahu(slucVytahy([stary, pul[1]!])).urovne[0]).toMatchObject({ hracu: 2, hracuSVice: 1 });
    expect(souhrnZVytahu(stary).urovne[0]).toMatchObject({ hracuSVice: 0 });
  });

  it("počítá zkoušky, které hra nepustila, a z nich ty kvůli rozpočtu; pokusy ne", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const odmitnuta = (t: number, duvod: string, pokus: string | null = null): UdalostDeniku => u(t, "zkouska.odmitnuta", "1-01", { duvod, pokus, cena: 47361 });
    const davky = [
      davka([u(0, "uroven.otevrena", "1-01"), odmitnuta(5, "nad-rozpocet"), odmitnuta(9, "nad-rozpocet"), odmitnuta(12, "prut-v-zakazane-zone"), odmitnuta(14, "nad-rozpocet", "zlom")], 0, anna),
      davka([u(0, "uroven.otevrena", "1-01")], 0, bob),
    ];
    expect(souhrnDeniku(davky).urovne[0]).toMatchObject({ hracuSOdmitnutim: 1, zkousekOdmitnuto: 3, zkousekNadRozpocet: 2, zkousek: 0 });
    // Výtahy jdou sloučit a starší výtah bez těch údajů nic nerozbije.
    const pul = [vytahDeniku([davka(davky[0]!.udalosti.slice(0, 2), 0, anna)]), vytahDeniku([davka(davky[0]!.udalosti.slice(2), 1, anna)])];
    expect(souhrnZVytahu(slucVytahy(pul)).urovne[0]).toMatchObject({ hracuSOdmitnutim: 1, zkousekOdmitnuto: 3, zkousekNadRozpocet: 2 });
    const stary = JSON.parse(JSON.stringify(pul[1]!)) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.odmitnuto, delete z.nadRozpocet;
    expect(souhrnZVytahu(slucVytahy([pul[0]!, stary])).urovne[0]).toMatchObject({ hracuSOdmitnutim: 1, zkousekOdmitnuto: 1, zkousekNadRozpocet: 1 });
  });

  it("počítá hráče, kteří při stavbě přelezli rozpočet a kteří použili výměnu mostovky; nesmysly ne", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const prekrocen = (t: number, data: Record<string, number | string>): UdalostDeniku => u(t, "rozpocet.prekrocen", "1-03", data);
    const vymena = (t: number, data: Record<string, number | string>): UdalostDeniku => u(t, "rozpocet.vymena", "1-03", data);
    const davky = [
      davka([u(0, "uroven.otevrena", "1-03"), prekrocen(5, { o: 2361, mimoTrasu: 6 }), vymena(7, { prutu: 6, usetreno: 41000, zustalo: 0, kde: "stavba" }), prekrocen(9, { o: 120, mimoTrasu: 0 })], 0, anna),
      // Bob rozpočet přelezl, ale nevyměnil; výměna, která nic nevyměnila, se nepočítá.
      davka([u(0, "uroven.otevrena", "1-03"), prekrocen(5, { o: 800, mimoTrasu: 2 }), vymena(6, { prutu: 0, usetreno: 0, zustalo: 2, kde: "zkouska" })], 0, bob),
      // Vymyšlené hodnoty (záporná částka, nesmyslný počet prutů) souhrn nebere.
      davka([u(0, "uroven.otevrena", "1-03"), prekrocen(5, { o: -5, mimoTrasu: 1 }), prekrocen(6, { o: "hodně" }), vymena(7, { prutu: 1e9 })], 0, cyril),
    ];
    expect(souhrnDeniku(davky).urovne[0]).toMatchObject({ hracu: 3, hracuNadRozpoctem: 2, hracuSVymenou: 1 });
    // Výtahy jdou sloučit a starší výtah bez těch údajů nic nerozbije.
    const pul = [vytahDeniku([davka(davky[0]!.udalosti.slice(0, 2), 0, anna)]), vytahDeniku([davka(davky[0]!.udalosti.slice(2), 1, anna), davky[1]!])];
    expect(souhrnZVytahu(slucVytahy(pul)).urovne[0]).toMatchObject({ hracuNadRozpoctem: 2, hracuSVymenou: 1 });
    const stary = JSON.parse(JSON.stringify(pul[1]!)) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.nadRozpoctem, delete z.vymen;
    expect(souhrnZVytahu(slucVytahy([pul[0]!, stary])).urovne[0]).toMatchObject({ hracuNadRozpoctem: 1, hracuSVymenou: 0 });
  });

  it("počítá hráče, kterým hra nabídla dotažení mostovky k břehu, a ty, kteří ho použili; nesmysly ne", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const nabidka = (t: number, data: Record<string, number | string>): UdalostDeniku => u(t, "mezera.nabidka", "1-02", data);
    const dotazeni = (t: number, data: Record<string, number | string | number[]>): UdalostDeniku => u(t, "mezera.dotazeni", "1-02", data);
    const davky = [
      // Anna nabídku viděla při zkoušce i ve výsledku a tam ji použila.
      davka(
        [u(0, "uroven.otevrena", "1-02"), nabidka(5, { kde: "zkouska", dilu: 1, metru: 4 }), nabidka(9, { kde: "vysledek", dilu: 1, metru: 4 }), dotazeni(11, { kde: "vysledek", dilu: 1, metru: 4, useku: 1, od: [8, 0], k: [12, 0] })],
        0,
        anna,
      ),
      // Bob nabídku viděl u značky při stavbě a nepoužil ji.
      davka([u(0, "uroven.otevrena", "1-02"), nabidka(5, { kde: "stavba", dilu: 2, metru: 6 })], 0, bob),
      // Vymyšlené hodnoty (neznámé místo, nula nebo nesmyslně moc dílů) souhrn nebere.
      davka([u(0, "uroven.otevrena", "1-02"), nabidka(5, { kde: "jinde", dilu: 1 }), dotazeni(6, { kde: "stavba", dilu: 0 }), dotazeni(7, { kde: "stavba", dilu: 1e9 }), dotazeni(8, { kde: "nikde", dilu: 2 })], 0, cyril),
    ];
    expect(souhrnDeniku(davky).urovne[0]).toMatchObject({ hracu: 3, hracuSNabidkouDotazeni: 2, hracuSDotazenim: 1 });
    // Výtahy jdou sloučit a starší výtah bez těch údajů nic nerozbije.
    const pul = [vytahDeniku([davka(davky[0]!.udalosti.slice(0, 2), 0, anna)]), vytahDeniku([davka(davky[0]!.udalosti.slice(2), 1, anna), davky[1]!])];
    expect(souhrnZVytahu(slucVytahy(pul)).urovne[0]).toMatchObject({ hracuSNabidkouDotazeni: 2, hracuSDotazenim: 1 });
    const stary = JSON.parse(JSON.stringify(pul[1]!)) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.nabidekDotazeni, delete z.dotazeni;
    expect(souhrnZVytahu(slucVytahy([pul[0]!, stary])).urovne[0]).toMatchObject({ hracuSNabidkouDotazeni: 1, hracuSDotazenim: 0 });
  });

  it("zkoušky nanečisto: kolik jich bylo, kolika hráčů a kdo po nich prošel v rozpočtu; nabídky a zlevnění", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const dana = hlavicka("d4d4d4d4d4d4d4d4", "4444444444444444");
    const zk = (t: number, pruchod: boolean, navic: UdalostDeniku["data"] = {}): UdalostDeniku =>
      u(t, "zkouska.konec", "1-03", { pruchod, sekund: t, pokus: null, cena: 100_000, prvni: null, medaile: { pruchod, rozpocet: false, mistrovska: false }, ...navic });
    const nabidka = (t: number, data: UdalostDeniku["data"]): UdalostDeniku => u(t, "rozpocet.nabidka", "1-03", data);
    const zlevneni = (t: number, data: UdalostDeniku["data"]): UdalostDeniku => u(t, "rozpocet.zlevneni", "1-03", data);
    const davky = [
      // Anna: nanečisto drží, hra nabídne zlevnění, Anna ho provede a potom projde.
      davka(
        [
          u(0, "uroven.otevrena", "1-03"),
          zk(10, false, { nadRozpoctem: 16_800, pricina: "nad-rozpoctem" }),
          nabidka(11, { druh: "zlevneni", kde: "vysledek", prutu: 3, usetri: 20_800, o: 16_800 }),
          zlevneni(12, { prutu: 3, usetreno: 20_800, zustalo: 0, vRozpoctu: true, kde: "vysledek" }),
          zk(30, true, { nadRozpoctem: null }),
        ],
        0,
        anna,
      ),
      // Bob: dvakrát nanečisto (jednou most spadl), nabídku výměny mostovky viděl, neprošel.
      davka(
        [
          u(0, "uroven.otevrena", "1-03"),
          nabidka(3, { druh: "mostovka", kde: "stavba", prutu: 2, usetri: 7_800, o: 2_100 }),
          zk(10, false, { nadRozpoctem: 2_100, pricina: "poruseni", prvni: { prvek: "drevo-lehke", zpusob: "vzper", cas: 3 } }),
          zk(20, false, { nadRozpoctem: 2_100, pricina: "nad-rozpoctem" }),
        ],
        0,
        bob,
      ),
      // Cyril prošel dřív, než zkoušel nanečisto: „potom prošel“ se mu nepočítá.
      davka([u(0, "uroven.otevrena", "1-03"), zk(10, true), zk(20, false, { nadRozpoctem: 500, pricina: "nad-rozpoctem" })], 0, cyril),
      // Vymyšlené hodnoty souhrn nebere: průchod mostu nad rozpočtem, záporná částka, nabídka bez
      // prutů a neznámého druhu, zlevnění bez prutů.
      davka(
        [
          u(0, "uroven.otevrena", "1-03"),
          zk(10, true, { nadRozpoctem: 900, medaile: { pruchod: true, rozpocet: true, mistrovska: true } }),
          zk(20, false, { nadRozpoctem: -5 }),
          zk(21, false, { nadRozpoctem: "hodně" }),
          nabidka(22, { druh: "zlevneni", kde: "vysledek", prutu: 0, usetri: 0 }),
          nabidka(23, { druh: "<script>", kde: "vysledek", prutu: 2, usetri: 10 }),
          zlevneni(24, { prutu: 0, usetreno: 0, zustalo: 2 }),
          zlevneni(25, { prutu: 1e9 }),
        ],
        0,
        dana,
      ),
    ];
    const souhrn = souhrnDeniku(davky).urovne[0]!;
    expect(souhrn).toMatchObject({
      hracu: 4,
      zkousek: 9,
      // Annin a Cyrilův průchod; Danin „průchod“ mostu nad rozpočtem hra poslat neumí.
      pruchodu: 2,
      hracuSPruchodem: 2,
      medaile: { pruchod: 2, rozpocet: 0, mistrovska: 0 },
      zkousekNanecisto: 5,
      hracuNanecisto: 4,
      hracuNanecistoPrusli: 1,
      hracuSNabidkouVymeny: 1,
      hracuSNabidkouZlevneni: 1,
      hracuSeZlevnenim: 1,
      // Zkouška nanečisto se mezi odmítnuté nepočítá.
      zkousekOdmitnuto: 0,
      zkousekNadRozpocet: 0,
    });
    // Most, který nanečisto držel, má v příčinách vlastní řádek; který nedržel, běžnou příčinu.
    expect(souhrn.selhani).toMatchObject({ "obstál, ale nad rozpočtem": 3, "drevo-lehke/vzper": 1 });
    // Výtahy jdou sloučit: průchod v pozdější části po zkoušce nanečisto v dřívější se pozná.
    const pul = [vytahDeniku([davka(davky[0]!.udalosti.slice(0, 3), 0, anna), davky[1]!]), vytahDeniku([davka(davky[0]!.udalosti.slice(3), 1, anna), davky[2]!, davky[3]!])];
    expect(pul[0]!.urovne["1-03"]![anna.hrac]).toMatchObject({ nanecisto: 1, nanecistoPruchod: false });
    expect(souhrnZVytahu(slucVytahy(pul)).urovne[0]).toEqual(souhrn);
    // Starší výtah bez těch údajů nic nerozbije.
    const stary = JSON.parse(JSON.stringify(pul[0]!)) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.nanecisto, delete z.nanecistoPruchod, delete z.nabidekVymeny, delete z.nabidekZlevneni, delete z.zlevneni;
    expect(souhrnZVytahu(slucVytahy([stary, pul[1]!])).urovne[0]).toMatchObject({ zkousekNanecisto: 2, hracuNanecisto: 2, hracuNanecistoPrusli: 0, hracuSNabidkouVymeny: 0, hracuSNabidkouZlevneni: 0, hracuSeZlevnenim: 1 });
  });

  it("značky o mostovce mimo trasu se počítají po úrovních a jen ty, které hra posílá", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const znacka = (t: number, data: Record<string, string | number>): UdalostDeniku => u(t, "stavba.znacka", "1-02", data);
    const davky = [
      davka([u(0, "uroven.otevrena", "1-02"), znacka(5, { co: "mezera", druh: "presah", od: 10, do: 12, cena: 30000 }), znacka(9, { co: "za-brehem", cena: 31000 })], 0, anna),
      davka(
        [
          u(0, "uroven.otevrena", "1-02"),
          znacka(4, { co: "mezera", druh: "presah", od: 10, do: 12, cena: 28000 }),
          znacka(6, { co: "mezera", druh: "mimo-trasu", od: 0, do: 12, cena: 28000 }),
          // Vymyšlené hodnoty souhrn nebere.
          znacka(7, { co: "mezera", druh: "constructor", od: 0, do: 12 }),
          znacka(8, { co: "neco" }),
        ],
        0,
        bob,
      ),
    ];
    const ocekavane = { "mostovka přes kraj břehu bez styčníku": 2, "mostovka za koncem trasy": 1, "mostovka mimo trasu": 1 };
    expect(souhrnDeniku(davky).urovne[0]!.znacky).toEqual(ocekavane);
    // Výtahy jdou sloučit a starší výtah bez značek nic nerozbije.
    const stary = JSON.parse(JSON.stringify(vytahDeniku([davky[1]!]))) as ReturnType<typeof vytahDeniku>;
    delete stary.znacky;
    expect(souhrnZVytahu(slucVytahy([vytahDeniku([davky[0]!]), vytahDeniku([davky[1]!])])).urovne[0]!.znacky).toEqual(ocekavane);
    expect(souhrnZVytahu(slucVytahy([vytahDeniku([davky[0]!]), stary])).urovne[0]!.znacky).toEqual({ "mostovka přes kraj břehu bez styčníku": 1, "mostovka za koncem trasy": 1 });
  });

  it("zkouška cizího mostu z odkazu se do čísel o úrovni nepočítá", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const cizi = (t: number): UdalostDeniku => u(t, "zkouska.konec", "1-03", { pruchod: true, pokus: null, host: true, cena: 98985, sekund: t });
    const zlomCizi = (t: number): UdalostDeniku => u(t, "zkouska.konec", "1-03", { pruchod: false, pokus: "zlom", host: true, zlom: 400 });
    const uroven = souhrnDeniku([davka([u(0, "uroven.otevrena", "1-03"), cizi(10), zlomCizi(20)], 0, anna)]).urovne[0]!;
    // Hráčka úroveň otevřela, ale nic svého nezkoušela.
    expect(uroven).toMatchObject({ hracu: 1, zkousek: 0, pruchodu: 0, hracuBezZkousky: 1, zkousekDoZlomu: 0 });
  });

  it("počítá nápovědu a zkoušky do zlomu; zkouška do zlomu není zkouška s provozem", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const zlom = (t: number): UdalostDeniku => u(t, "zkouska.konec", "2-03", { pruchod: false, pokus: "zlom", zlom: 850, zlomNaKorunu: 2.1 });
    const davky = [
      // Anna si otevřela soupis a pak i obrys; Bob jen soupis, zato dvakrát zkoušel do zlomu.
      davka([u(0, "uroven.otevrena", "2-03"), u(10, "napoveda", "2-03", { krok: 1 }), u(20, "napoveda", "2-03", { krok: 2 }), konec(30, true, 30)], 0, anna),
      davka([u(0, "uroven.otevrena", "2-03"), u(5, "napoveda", "2-03", { krok: 1 }), zlom(10), zlom(20), u(25, "napoveda", "2-03", { krok: 7 })], 0, bob),
    ];
    const uroven = souhrnDeniku(davky).urovne[0]!;
    expect(uroven).toMatchObject({ hracuSNapovedou: 2, hracuSObrysem: 1, hracuDoZlomu: 1, zkousekDoZlomu: 2 });
    // Zkoušky do zlomu se nepočítají mezi zkoušky s provozem ani mezi neúspěchy.
    expect(uroven).toMatchObject({ zkousek: 1, pruchodu: 1, selhani: {} });
    // Výtahy jdou sloučit a starší uložený výtah (bez těchto údajů) nic nerozbije.
    const prvni = vytahDeniku([davky[0]!]);
    const druhy = vytahDeniku([davky[1]!]);
    const stary = JSON.parse(JSON.stringify(druhy)) as typeof druhy;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.napoveda, delete z.zlomu;
    expect(souhrnZVytahu(slucVytahy([prvni, druhy])).urovne[0]).toMatchObject({ hracuSNapovedou: 2, hracuSObrysem: 1, zkousekDoZlomu: 2 });
    expect(souhrnZVytahu(slucVytahy([prvni, stary])).urovne[0]).toMatchObject({ hracuSNapovedou: 1, hracuSObrysem: 1, zkousekDoZlomu: 0 });
  });

  it("počítá radu po druhém stejném nezdaru: kdo ji viděl, kdo potom prošel a za kolik zkoušek, kdo z ní otevřel nápovědu", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const zkouska = (t: number, pruchod: boolean, navic: UdalostDeniku["data"] = {}): UdalostDeniku =>
      u(t, "zkouska.konec", "1-03", { pruchod, sekund: t, pokus: null, medaile: { pruchod, rozpocet: false, mistrovska: false }, ...navic });
    const vzper = (t: number): UdalostDeniku => zkouska(t, false, { prvni: { prvek: "drevo-lehke", zpusob: "vzper", cas: 3 } });
    const rada = (t: number, data: { [k: string]: string | number | boolean | null }): UdalostDeniku => u(t, "rada.ukazana", "1-03", data);
    const davky = [
      // Anna: dvakrát vzpěr, rada, z rady nápověda a na čtvrtou zkoušku prošla (dvě zkoušky po radě).
      davka([u(0, "uroven.otevrena", "1-03"), vzper(10), vzper(20), rada(21, { druh: "vzper", prvek: "drevo-lehke", zkousek: 2 }), u(22, "rada.napoveda", "1-03", { druh: "vzper" }), vzper(30), zkouska(40, true)], 0, anna),
      // Bob: rada ke kmitání a dál nic. Podvržené hodnoty souhrn nebere.
      davka([u(0, "uroven.otevrena", "1-03"), vzper(10), rada(15, { druh: "kmitani", prvek: null }), rada(16, { druh: "cokoli" }), rada(17, { druh: "vzper", prvek: "drak" }), u(18, "rada.napoveda", "1-03", { druh: "x" })], 0, bob),
      // Cyril radu neviděl.
      davka([u(0, "uroven.otevrena", "1-03"), zkouska(10, true)], 0, cyril),
    ];
    const uroven = souhrnDeniku(davky).urovne[0]!;
    expect(uroven).toMatchObject({
      rady: { "drevo-lehke/vzper": 1, kmitani: 1, vzper: 1 },
      hracuSRadou: 2,
      hracuSRadouPrusli: 1,
      zkousekPoRade: 2,
      hracuNapovedaZRady: 1,
    });
    // Dana úroveň prošla, pak most zlevňovala, dvakrát jí spadl stejně, dostala radu a prošla znovu:
    // počítá se průchod po radě, ne ten první.
    const dana = hlavicka("d4d4d4d4d4d4d4d4", "4444444444444444");
    const zlevnovani = [u(0, "uroven.otevrena", "1-03"), zkouska(10, true), vzper(20), vzper(30), rada(31, { druh: "vzper", prvek: "drevo-lehke", zkousek: 3 }), vzper(40), vzper(50), zkouska(60, true), zkouska(70, true)];
    expect(souhrnDeniku([davka(zlevnovani, 0, dana)]).urovne[0]).toMatchObject({ zkousekDoPruchodu: 1, hracuSRadou: 1, hracuSRadouPrusli: 1, zkousekPoRade: 3 });
    // Totéž s deníkem rozděleným v kterémkoli místě.
    for (let rez = 1; rez < zlevnovani.length; rez++) {
      const casti = [vytahDeniku([davka(zlevnovani.slice(0, rez), 0, dana)]), vytahDeniku([davka(zlevnovani.slice(rez), 1, dana)])];
      expect(souhrnZVytahu(slucVytahy(casti)).urovne[0], `řez ${rez}`).toMatchObject({ zkousekDoPruchodu: 1, hracuSRadou: 1, hracuSRadouPrusli: 1, zkousekPoRade: 3 });
    }
    // Výtahy jdou sloučit (Annin den rozdělený za radou) a starší výtah bez rad nic nerozbije.
    const pred = vytahDeniku([davka(davky[0]!.udalosti.slice(0, 4), 0, anna)]);
    const po = vytahDeniku([davka(davky[0]!.udalosti.slice(4), 1, anna)]);
    expect(souhrnZVytahu(slucVytahy([pred, po])).urovne[0]).toMatchObject({ hracuSRadou: 1, hracuSRadouPrusli: 1, zkousekPoRade: 2, hracuNapovedaZRady: 1 });
    const stary = JSON.parse(JSON.stringify(vytahDeniku([davky[2]!]))) as ReturnType<typeof vytahDeniku>;
    delete stary.rady;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.radaZkousek, delete z.radaNapoveda;
    expect(jeVytah(stary)).toBe(true);
    expect(souhrnZVytahu(slucVytahy([stary, vytahDeniku([davky[0]!])])).urovne[0]).toMatchObject({ hracuSRadou: 1, hracuSRadouPrusli: 1 });
  });

  it("počítá náhled nápovědy u výsledku: kdo ho viděl a kdo z něj nápovědu otevřel; jiné hodnoty a starší výtah nic nerozbijí", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111");
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333");
    const neproslo = (t: number): UdalostDeniku => u(t, "zkouska.konec", "1-01", { pruchod: false, sekund: t, pokus: null, medaile: { pruchod: false, rozpocet: false, mistrovska: false } });
    const napoveda = (t: number, odkud: string | number): UdalostDeniku => u(t, "napoveda", "1-01", { krok: 1, stupen: 2, most: "pruchod", odkud });
    const annin = [u(0, "uroven.otevrena", "1-01"), neproslo(10), neproslo(20), neproslo(30), u(31, "napoveda.nahled", "1-01", { zkousek: 3 }), napoveda(40, "nahled")];
    const davky = [
      // Anna náhled viděla a z něj nápovědu otevřela.
      davka(annin, 0, anna),
      // Bob náhled viděl, nápovědu si pak otevřel z palety; podvržené „odkud“ se nepočítá.
      davka([u(0, "uroven.otevrena", "1-01"), u(31, "napoveda.nahled", "1-01", { zkousek: 3 }), napoveda(40, "paleta"), napoveda(41, 7)], 0, bob),
      // Cyril náhled neviděl, nápovědu otevřel z palety.
      davka([u(0, "uroven.otevrena", "1-01"), napoveda(5, "paleta")], 0, cyril),
    ];
    expect(souhrnDeniku(davky).urovne[0]).toMatchObject({ uroven: "1-01", hracuSNahledem: 2, hracuNapovedaZNahledu: 1, hracuSNapovedou: 3 });
    // Výtahy jdou sloučit (Annin den rozdělený mezi náhledem a otevřením nápovědy).
    const pred = vytahDeniku([davka(annin.slice(0, 5), 0, anna)]);
    const po = vytahDeniku([davka(annin.slice(5), 1, anna)]);
    expect(souhrnZVytahu(slucVytahy([pred, po])).urovne[0]).toMatchObject({ hracuSNahledem: 1, hracuNapovedaZNahledu: 1 });
    // Starší uložený výtah ta pole nemá: nic se nerozbije a počítá se jen to, co nový výtah ví.
    const stary = JSON.parse(JSON.stringify(vytahDeniku([davky[2]!]))) as ReturnType<typeof vytahDeniku>;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.nahled, delete z.napovedaZNahledu;
    expect(jeVytah(stary)).toBe(true);
    expect(souhrnZVytahu(slucVytahy([stary, vytahDeniku([davky[0]!])])).urovne[0]).toMatchObject({ hracuSNahledem: 1, hracuNapovedaZNahledu: 1, hracuSNapovedou: 2 });
  });

  it("doměření 0.26.0: průchod po náhledu, nástroje pod Více, důvody odmítnutí, značky po hráčích, marné pokusy, přehled, aplikace", () => {
    const anna = hlavicka("a1a1a1a1a1a1a1a1", "1111111111111111", true);
    const bob = hlavicka("b2b2b2b2b2b2b2b2", "2222222222222222");
    const cyril = hlavicka("c3c3c3c3c3c3c3c3", "3333333333333333", true);
    const dana = hlavicka("d4d4d4d4d4d4d4d4", "4444444444444444", true);
    const zkouska = (t: number, pruchod: boolean): UdalostDeniku => u(t, "zkouska.konec", "1-01", { pruchod, sekund: t, pokus: null, medaile: { pruchod, rozpocet: false, mistrovska: false } });
    const annin = [
      u(0, "sezeni.start", undefined, { navrat: false, akce: true, aplikace: true }),
      u(1, "uroven.otevrena", "1-01"),
      u(2, "stavba.zmena", "1-01", { co: "prut", prvek: "mostovka-drevo" }),
      zkouska(10, false),
      zkouska(20, false),
      zkouska(30, false),
      u(31, "napoveda.nahled", "1-01", { zkousek: 3 }),
      zkouska(40, false),
      zkouska(50, true),
      u(60, "paleta.vedlejsi", "1-01", { co: "zrcadlit" }),
      u(61, "paleta.vedlejsi", "1-01", { co: "zrcadlit" }),
      u(62, "paleta.vedlejsi", "1-01", { co: "import" }),
      u(63, "paleta.vedlejsi", "1-01", { co: "vymyslene" }),
      u(64, "paleta.vedlejsi", "1-01", { co: 7 }),
      u(70, "zkouska.odmitnuta", "1-01", { duvod: "prut-dlouhy", pokus: null }),
      u(71, "zkouska.odmitnuta", "1-01", { duvod: "zlom-bez-mostovky", pokus: null }),
      u(72, "zkouska.odmitnuta", "1-01", { duvod: "neco-jineho", pokus: null }),
      u(80, "stavba.znacka", "1-01", { co: "mezera", druh: "breh" }),
      u(81, "stavba.znacka", "1-01", { co: "mezera", druh: "breh" }),
      u(82, "stavba.znacka", "1-01", { co: "za-brehem" }),
      u(90, "chyba", undefined, { zprava: "Error invoking postMessage: Java object is gone" }),
      u(91, "chyba", undefined, { zprava: "Script error." }),
      u(92, "chyba", undefined, { zprava: "TypeError: x is undefined" }),
    ];
    const davky = [
      davka(annin, 0, anna),
      // Bob (počítač) nenakreslil nic: dvakrát klikl bez tažení a jednou táhl z prázdného místa.
      davka(
        [
          u(0, "sezeni.start", undefined, { navrat: false, akce: true, aplikace: false }),
          u(1, "uroven.otevrena", "1-01"),
          u(2, "stavba.pokus", "1-01", { jak: "tuknuti", prutu: 0 }),
          u(3, "stavba.pokus", "1-01", { jak: "tuknuti", prutu: 0 }),
          u(4, "stavba.pokus", "1-01", { jak: "tah", duvod: "vyber", prutu: 0 }),
          u(5, "stavba.znacka", "1-01", { co: "mezera", druh: "breh" }),
          u(9, "uroven.opustena", "1-01", { sekund: 40 }),
        ],
        0,
        bob,
      ),
      // Cyril (dotyk) jen posouval dvěma prsty a jeden tah mu editor odmítl; podvržené hodnoty se nepočítají.
      davka(
        [
          u(1, "uroven.otevrena", "1-01"),
          u(2, "stavba.pokus", "1-01", { jak: "gesto", prutu: 0 }),
          u(3, "stavba.pokus", "1-01", { jak: "tah", duvod: "prut-dlouhy", prutu: 0 }),
          u(4, "stavba.pokus", "1-01", { jak: "tah", duvod: "<script>", prutu: 0 }),
          u(5, "stavba.pokus", "1-01", { jak: "let", prutu: 0 }),
          u(9, "uroven.opustena", "1-01", { sekund: 20 }),
        ],
        0,
        cyril,
      ),
      // Dana (dotyk, v aplikaci) do úrovně nevešla: na přehledu klikla na zamčenou úroveň a naprázdno.
      davka(
        [
          u(0, "sezeni.start", undefined, { navrat: false, akce: true, aplikace: true }),
          u(1, "prehled.otevren", undefined, {}),
          u(2, "prehled.klik", undefined, { co: "zamcena" }),
          u(3, "prehled.klik", undefined, { co: "jinde" }),
          u(4, "prehled.klik", undefined, { co: "neco" }),
          u(5, "prehled.opusten", undefined, { sekund: 12 }),
        ],
        0,
        dana,
      ),
    ];
    const souhrn = souhrnDeniku(davky);
    expect(souhrn).toMatchObject({ hracu: 4, vAplikaci: 2, chyb: 1, chybSumu: 2, chyby: [{ zprava: "TypeError: x is undefined", pocet: 1 }] });
    expect(souhrn.bezUrovne).toMatchObject({ hracu: 1, klikZamcena: 1, klikJinde: 1, sekundNaPrehledu: 12, vAplikaci: 1 });
    expect(souhrn.urovne[0]).toMatchObject({
      uroven: "1-01",
      hracuSNahledem: 1,
      hracuSNahledemPrusli: 1,
      zkousekPoNahledu: 2,
      vedlejsi: { zrcadlit: 1, import: 1 },
      odmitnuti: { "prut-dlouhy": 1, "zlom-bez-mostovky": 1 },
      zkousekOdmitnuto: 3,
      znacky: { "mezera u břehu": 3, "mostovka za koncem trasy": 1 },
      hracuSeZnackou: { "mezera u břehu": 2, "mostovka za koncem trasy": 1 },
      hracuBezPrutu: 2,
      hracuBezPrutuNaDotyku: 1,
      bezPrutu: { tuknuti: 1, tah: 2, gesto: 1, nic: 0 },
      bezPrutuNaDotyku: { tuknuti: 0, tah: 1, gesto: 1, nic: 0 },
      marneTahy: { vyber: 1, "prut-dlouhy": 1, jiny: 1 },
      sekundBezZkousky: 30,
    });
    // Sloučení výtahů: Annin den rozdělený v kterémkoli místě dá totéž (průchod po náhledu z jiné části).
    for (let rez = 0; rez <= annin.length; rez++) {
      const casti = [vytahDeniku([davka(annin.slice(0, rez), 0, anna)]), vytahDeniku([davka(annin.slice(rez), 1, anna), ...davky.slice(1)])];
      expect(souhrnZVytahu(slucVytahy(casti)), `řez před událostí ${rez}`).toEqual(souhrn);
    }
    // Starší uložený výtah nová pole nemá: nic se nerozbije.
    const stary = JSON.parse(JSON.stringify(vytahDeniku([davky[1]!]))) as ReturnType<typeof vytahDeniku>;
    delete stary.odmitnuti, delete stary.marneTahy, delete stary.chybSumu;
    for (const hraci of Object.values(stary.urovne)) for (const z of Object.values(hraci)) delete z.vedlejsi, delete z.znacky, delete z.pokusTuknuti, delete z.pokusTah, delete z.pokusGesto, delete z.nahledZkousek, delete z.nahledPruchodPo;
    for (const h of Object.values(stary.hraci)) delete h.klikZamcena, delete h.klikJinde, delete h.sekundNaPrehledu, delete h.vAplikaci;
    expect(jeVytah(stary)).toBe(true);
    expect(souhrnZVytahu(slucVytahy([stary, vytahDeniku([davky[0]!])])).urovne[0]).toMatchObject({ hracu: 2, hracuSNahledemPrusli: 1, hracuBezPrutu: 1, bezPrutu: { tuknuti: 0, tah: 0, gesto: 0, nic: 1 } });
  });

  it("výtahy jdou slučovat: deník rozdělený v kterémkoli místě dá stejný souhrn jako celý", () => {
    const davky: DavkaDeniku[] = [];
    for (const [i, hrac] of ["a1a1a1a1a1a1a1a1", "b2b2b2b2b2b2b2b2", "c3c3c3c3c3c3c3c3"].entries()) {
      for (const [j, sezeni] of ["1111111111111111", "2222222222222222"].entries()) {
        for (let poradi = 0; poradi < 3; poradi++) {
          const n = i * 6 + j * 3 + poradi;
          davky.push(
            davka(
              [
                ...(poradi === 0 ? [u(0, "sezeni.start", undefined, { navrat: j > 0 }), u(1, "uroven.otevrena", "2-03")] : []),
                u(10 + n, "stavba.zmena", "2-03", { co: "prut", prvek: n % 3 ? "ocel-lehka" : "lano" }),
                u(11 + n, "stavba.zmena", "2-03", { co: "smazani" }),
                // Projde se vždy až ve druhém sezení, u každého hráče jinou dávkou.
                konec(20 + n, j === 1 && poradi >= i, 30 * (poradi + 1), { cena: 90000 - 1000 * n, ...(n % 2 ? { prvni: { prvek: "lano", zpusob: "tah" } } : {}) }),
                ...(poradi === 2 ? [u(99, "uroven.opustena", "2-03", { sekund: 100 }), u(100, "chyba", undefined, { zprava: `chyba ${i}` })] : []),
              ],
              poradi,
              hlavicka(hrac, sezeni, i === 2),
            ),
          );
        }
      }
    }
    const cely = souhrnDeniku(davky);
    expect(cely.urovne[0]).toMatchObject({ hracu: 3, hracuSPruchodem: 3, zkousek: 18, pruchodu: 6, prvky: { "ocel-lehka": 12, lano: 6 } });
    // Dávky jsou v pořadí klíčů úložiště (hráč, sezení, pořadí); dělí se mezi dvěma sousedními.
    for (let rez = 0; rez <= davky.length; rez++) {
      const slouceny = souhrnZVytahu(slucVytahy([vytahDeniku(davky.slice(0, rez)), vytahDeniku(davky.slice(rez))]));
      expect(slouceny, `řez před dávkou ${rez}`).toEqual(cely);
    }
    // Výtah přežije uložení: po cestě přes JSON dá stejný souhrn.
    expect(souhrnZVytahu(JSON.parse(JSON.stringify(vytahDeniku(davky))) as ReturnType<typeof vytahDeniku>)).toEqual(cely);
  });

  it("sezení téhož hráče řadí podle času, ne podle čísla sezení", () => {
    // Ráno pět neúspěchů v sezení, jehož číslo je v abecedě až druhé; večer průchod napoprvé.
    const rano = hlavicka("a1a1a1a1a1a1a1a1", "ffffffffffffffff", false, ZACATEK);
    const vecer = hlavicka("a1a1a1a1a1a1a1a1", "0000000000000000", false, ZACATEK + 10 * 3_600_000);
    const souhrn = souhrnDeniku([
      davka([u(1, "uroven.otevrena", "2-03"), konec(600, true, 60)], 0, vecer),
      davka([u(1, "uroven.otevrena", "2-03"), ...[1, 2, 3, 4, 5].map((i) => konec(100 * i, false, 100 * i)), u(700, "uroven.opustena", "2-03", { sekund: 600 })], 0, rano),
    ]);
    expect(souhrn.urovne[0]).toMatchObject({ zkousek: 6, pruchodu: 1, zkousekDoPruchodu: 6, minutDoPruchodu: 11 });
  });

  it("vymyšleným hodnotám nevěří: neznámý prvek, nesmyslná cena a čas se nezapočítají", () => {
    const souhrn = souhrnDeniku([
      davka([
        u(1, "uroven.otevrena", "2-03"),
        u(2, "stavba.zmena", "2-03", { co: "prut", prvek: "zlato", dilu: 5 }),
        u(3, "stavba.zmena", "2-03", { co: "prut", prvek: "ocel-lehka", dilu: 100000 }),
        u(4, "uroven.opustena", "2-03", { sekund: -1e9 }),
        konec(5, false, 10, { prvni: { prvek: "x".repeat(200), zpusob: "kouzlo" } }),
        konec(6, true, -5e10, { cena: 0.001 }),
        konec(7, true, 30, { cena: 5e11 }),
        u(8, "chyba", undefined, { zprava: "y".repeat(250) }),
      ]),
    ]);
    expect(souhrn.urovne[0]).toMatchObject({
      prvky: { "ocel-lehka": 1 },
      selhani: { "?/?": 1 },
      nejlevnejsiPruchod: null,
      cenaPruchodu: null,
      minutDoPruchodu: 0,
    });
    expect(souhrn.chyby[0]!.zprava).toHaveLength(120);
  });

  it("cizí data se nepotkají s vestavěnými vlastnostmi objektů", () => {
    const souhrn = souhrnDeniku([
      davka([u(0, "uroven.otevrena", "constructor"), u(1, "chyba", undefined, { zprava: "__proto__" }), u(2, "chyba", undefined, { zprava: "toString" })], 0),
    ]);
    expect(souhrn.urovne).toEqual([expect.objectContaining({ uroven: "constructor", hracu: 1, prvky: {}, selhani: {} })]);
    expect(souhrn.chyby).toEqual([{ zprava: "__proto__", pocet: 1 }, { zprava: "toString", pocet: 1 }]);
  });
});

describe("úložiště v Netlify Blobs", () => {
  it("sklad nad skutečnou knihovnou a místním serverem čte, zapisuje a vypisuje stejně jako sklad v paměti", async () => {
    const slozka = mkdtempSync(join(tmpdir(), "mostmistr-blobs-"));
    const mistni = new BlobsServer({ directory: slozka, token: "zkouska" });
    const { port } = await mistni.start();
    try {
      const uloziste = getStore({ edgeURL: `http://localhost:${port}`, name: "mostmistr", token: "zkouska", siteID: "zkouska" });
      for (const sklad of [skladNadBlobs(uloziste), skladNadBlobs(uloziste, uloziste), new SkladVPameti()]) {
        await sklad.zapis("denik/2026-11-22/aaaaaaaa/bbbbbbbb/00001.json", { a: 2 });
        await sklad.zapis("denik/2026-11-22/aaaaaaaa/bbbbbbbb/00000.json", { a: 1 });
        await sklad.zapis("denik/2026-11-23/cccccccc/dddddddd/00000.json", { a: 3 });
        await sklad.zapis("vazba/20261122T101010-abcdef.json", { id: "x", text: "ž" });
        expect(await sklad.klice("denik/2026-11-22/")).toEqual([
          "denik/2026-11-22/aaaaaaaa/bbbbbbbb/00000.json",
          "denik/2026-11-22/aaaaaaaa/bbbbbbbb/00001.json",
        ]);
        expect(await sklad.slozky("denik/")).toEqual(["2026-11-22", "2026-11-23"]);
        expect(await sklad.slozky("")).toEqual(["denik", "vazba"]);
        expect(await sklad.cti("vazba/20261122T101010-abcdef.json")).toEqual({ id: "x", text: "ž" });
        expect(await sklad.cti("vazba/neni.json")).toBeNull();
        expect(await sklad.klice("nic/")).toEqual([]);
        await sklad.smaz("denik/2026-11-23/cccccccc/dddddddd/00000.json");
        await sklad.smaz("denik/2026-11-23/neni.json");
        // (Místní server Netlify po smazání nechává prázdnou složku, proto se neptáme na složky.)
        expect(await sklad.klice("denik/2026-11-23/")).toEqual([]);
        expect(await sklad.cti("denik/2026-11-23/cccccccc/dddddddd/00000.json")).toBeNull();
      }
      // Celá cesta: příjem přes obsluhu do skutečného úložiště a čtení správou.
      const p = server({ sklad: skladNadBlobs(uloziste) });
      await prijmiVazbu(zadost("/api/vazba", { hlavicka: hlavicka(), druh: "pochvala", text: "Paráda." }), p);
      const { vazby } = (await (await spravuj(zadost("/api/sprava?co=vazby", undefined, SPRAVCE), p)).json()) as { vazby: PolozkaSeznamuVazeb[] };
      expect(vazby.map((v) => v.ukazka)).toEqual(["Paráda."]);
    } finally {
      await mistni.stop();
      rmSync(slozka, { recursive: true, force: true });
    }
  });
});
