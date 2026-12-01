// Stavební režim bez prohlížeče: úpravy návrhu, pravidla kreslení, výběr a historie.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KATALOG, STUPNE_TLUMENI } from "../src/data/katalog";
import { mezeryTras, zkontrolujNavrh } from "../src/data/navrh";
import { nactiUroven } from "../src/data/uroven";
import { Editor } from "../src/editor/editor";
import { duvodProtiPrutu, duvodProtiTahu, lzeZacit } from "../src/editor/pravidla";
import {
  bezOsamelychStycniku,
  napojNaPilir,
  nastavSvar,
  nastavTlumeni,
  nastavZamek,
  nastavZavazi,
  nastavZdvih,
  posunStycnik,
  prazdnyNavrh,
  pridejPrut,
  smaz,
  zmenPrvek,
  zrcadli,
} from "../src/editor/upravy";
import potok from "../urovne/1-01.json";
import kanal from "../urovne/7-01.json";
import dveKridla from "../urovne/7-02.json";
import auto from "../urovne/1-03.json";
import triPole from "../urovne/4-01.json";
import cyklostezka from "../urovne/1-02.json";
import { Kreslic } from "../src/data/kreslic";
import { znackaZatezeU } from "../src/vykres/navrh";
import { vymenaMostovky } from "../src/data/mezery";
import { cenaNavrhu } from "../src/data/cena";
import naLanech from "../urovne/4-03.json";
import nakladStoleti from "../urovne/4-04.json";

const uroven = nactiUroven(potok);
const B = (x: number, y: number) => ({ x, y });

describe("úpravy návrhu", () => {
  it("přidání prutu založí styčníky a původní návrh nezmění", () => {
    const prazdny = prazdnyNavrh("1-01");
    const jeden = pridejPrut(prazdny, B(0, 0), B(4, 0), "mostovka-drevo");
    expect(prazdny.pruty).toHaveLength(0);
    expect(jeden.stycniky).toEqual([{ id: 0, x: 0, y: 0 }, { id: 1, x: 4, y: 0 }]);
    expect(jeden.pruty).toEqual([{ id: 0, a: 0, b: 1, prvek: "mostovka-drevo" }]);
    const dva = pridejPrut(jeden, B(4, 0), B(8, 0), "mostovka-drevo");
    expect(dva.stycniky).toHaveLength(3);
    expect(dva.pruty[1]).toEqual({ id: 1, a: 1, b: 2, prvek: "mostovka-drevo" });
  });

  it("prut na místě existujícího ho jen přepíše na jiný prvek", () => {
    const jeden = pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo");
    const prepsany = pridejPrut(jeden, B(4, 0), B(0, 0), "drevo-lehke");
    expect(prepsany.pruty).toEqual([{ id: 0, a: 0, b: 1, prvek: "drevo-lehke" }]);
  });

  it("smazání styčníku odstraní i jeho pruty a styčníky, které osiřely", () => {
    let navrh = pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo");
    navrh = pridejPrut(navrh, B(4, 0), B(8, 0), "mostovka-drevo");
    navrh = pridejPrut(navrh, B(0, 0), B(4, 2), "drevo-lehke");
    const bezStredu = smaz(navrh, new Set(), new Set([1]));
    expect(bezStredu.pruty.map((p) => p.id)).toEqual([2]);
    expect(bezStredu.stycniky.map((s) => s.id)).toEqual([0, 3]);
    expect(smaz(navrh, new Set([2]), new Set()).stycniky.map((s) => s.id)).toEqual([0, 1, 2]);
  });

  it("nová id nikdy neopakují id smazaných sousedů v tomtéž návrhu", () => {
    let navrh = pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo");
    navrh = pridejPrut(navrh, B(4, 0), B(8, 0), "mostovka-drevo");
    navrh = smaz(navrh, new Set([0]), new Set());
    navrh = pridejPrut(navrh, B(4, 0), B(4, 2), "drevo-lehke");
    expect(new Set(navrh.pruty.map((p) => p.id)).size).toBe(navrh.pruty.length);
    expect(new Set(navrh.stycniky.map((s) => s.id)).size).toBe(navrh.stycniky.length);
  });

  it("posun styčníku na obsazené místo odmítne", () => {
    const navrh = pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo");
    expect(posunStycnik(navrh, 1, B(0, 0))).toBeNull();
    expect(posunStycnik(navrh, 1, B(3, 1))!.stycniky[1]).toEqual({ id: 1, x: 3, y: 1 });
  });

  it("změna prvku a úklid osamělých styčníků", () => {
    const navrh = pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo");
    expect(zmenPrvek(navrh, [0], "drevo-lehke").pruty[0]!.prvek).toBe("drevo-lehke");
    expect(zmenPrvek(navrh, [0], "mostovka-drevo")).toBe(navrh);
    expect(bezOsamelychStycniku({ ...navrh, pruty: [] }).stycniky).toEqual([]);
  });

  it("zrcadlení doplní druhou polovinu mostu a podruhé už nic nepřidá", () => {
    let navrh = pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo");
    navrh = pridejPrut(navrh, B(0, 0), B(4, 2), "drevo-lehke");
    navrh = pridejPrut(navrh, B(4, 0), B(4, 2), "drevo-lehke");
    const cely = zrcadli(navrh, 4);
    expect(cely.pruty).toHaveLength(5); // svislice leží na ose a zrcadlí se sama na sebe
    expect(cely.stycniky.some((s) => s.x === 8 && s.y === 0)).toBe(true);
    expect(zrcadli(cely, 4)).toBe(cely);
    // Jen vybraný prut.
    expect(zrcadli(navrh, 4, new Set([0])).pruty).toHaveLength(4);
  });
});

describe("pravidla kreslení", () => {
  it("začít lze jen z kotvy, ze základu nebo ze styčníku mostu", () => {
    const prazdny = prazdnyNavrh("1-01");
    expect(lzeZacit(prazdny, uroven, B(0, 0))).toBe(true);
    expect(lzeZacit(prazdny, uroven, B(8, 0))).toBe(true);
    expect(lzeZacit(prazdny, uroven, B(4, 0))).toBe(false);
    const sMostovkou = pridejPrut(prazdny, B(0, 0), B(4, 0), "mostovka-drevo");
    expect(lzeZacit(sMostovkou, uroven, B(4, 0))).toBe(true);
  });

  it("hlídá délku, povolené prvky, terén a výřez", () => {
    const prazdny = prazdnyNavrh("1-01");
    expect(duvodProtiPrutu(prazdny, uroven, B(0, 0), B(4, 0), "mostovka-drevo")).toBeNull();
    expect(duvodProtiPrutu(prazdny, uroven, B(0, 0), B(0, 0), "mostovka-drevo")).toBe("prut-kratky");
    expect(duvodProtiPrutu(prazdny, uroven, B(0, 0), B(5, 0), "mostovka-drevo")).toBe("prut-dlouhy");
    expect(duvodProtiPrutu(prazdny, uroven, B(0, 0), B(4, 0), "ocel-lehka")).toBe("prvek-nepovoleny");
    expect(duvodProtiPrutu(prazdny, uroven, B(0, 0), B(-2, -2), "drevo-lehke")).toBe("stycnik-v-terenu");
    expect(duvodProtiPrutu(prazdny, uroven, B(0, 0), B(-4, 0), "drevo-lehke")).toBeNull();
    expect(duvodProtiPrutu(prazdny, nactiUroven(auto), B(0, 0), B(0, 12), "drevo-lehke")).toBe("stycnik-mimo-vyrez");
  });

  it("překročený rozpočet kreslení neblokuje, jen zkoušku", () => {
    const chuda = { ...uroven, rozpocet: 5000 };
    const prazdny = prazdnyNavrh("1-01");
    expect(duvodProtiPrutu(prazdny, chuda, B(0, 0), B(4, 0), "mostovka-drevo")).toBeNull();
    expect(zkontrolujNavrh(pridejPrut(prazdny, B(0, 0), B(4, 0), "mostovka-drevo"), chuda)).toEqual([{ druh: "nad-rozpocet" }]);
  });
});

describe("editor", () => {
  /** Editor, do kterého se kreslí tahy myší z bodu do bodu. */
  function novy(): { e: Editor; zmen: () => number; tahni: (od: [number, number], k: [number, number]) => boolean } {
    let zmen = 0;
    const e = new Editor(uroven, prazdnyNavrh("1-01"), () => zmen++);
    return {
      e,
      zmen: () => zmen,
      tahni: (od, k) => {
        e.stiskni(B(od[0], od[1]));
        e.tahni(B((od[0] + k[0]) / 2, (od[1] + k[1]) / 2));
        e.tahni(B(k[0], k[1]));
        return e.pust();
      },
    };
  }

  it("tažením z kotvy nakreslí prut zvoleným prvkem; kurzor se chytá rastru", () => {
    const { e, tahni } = novy();
    expect(e.prvek).toBe("mostovka-drevo");
    expect(tahni([0.1, -0.1], [3.8, 0.2])).toBe(true);
    expect(e.navrh.pruty).toEqual([{ id: 0, a: 0, b: 1, prvek: "mostovka-drevo" }]);
    e.zvolPrvek("drevo-lehke");
    expect(tahni([4, 0], [4, 2])).toBe(true);
    expect(e.navrh.pruty[1]!.prvek).toBe("drevo-lehke");
  });

  it("během tažení ví, jestli prut půjde položit, a neplatný prut nepoloží", () => {
    const { e } = novy();
    e.stiskni(B(0, 0));
    expect(e.tah).toMatchObject({ druh: "prut", od: { x: 0, y: 0 } });
    e.tahni(B(3, 0));
    expect(e.tah).toMatchObject({ k: { x: 3, y: 0 }, duvod: null });
    // Trám delší, než prvek dovoluje, se odmítne (mostovka by se rozdělila na díly).
    e.zvolPrvek("drevo-lehke");
    e.tahni(B(7, 0));
    expect(e.tah).toMatchObject({ duvod: "prut-dlouhy" });
    expect(e.pust()).toBe(false);
    expect(e.navrh.pruty).toHaveLength(0);
    expect(e.posledniDuvod).toBe("prut-dlouhy");
  });

  it("tah, který na stejné díly rozdělit nejde, rozdělí na co nejmíň dílů: 5 m je 3 + 2, ne 5 × 1", () => {
    const { e } = novy();
    e.stiskni(B(0, 0));
    e.tahni(B(5, 0));
    expect(e.tah).toMatchObject({ duvod: null, dilu: 2, deleni: [0.6] });
    expect(e.pust()).toBe(true);
    expect(e.navrh.pruty).toHaveLength(2);
    expect(e.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([0, 3, 5]);
    // Sedm metrů jsou čtyři a tři.
    const dalsi = novy().e;
    dalsi.stiskni(B(0, 0));
    dalsi.tahni(B(7, 0));
    expect(dalsi.tah).toMatchObject({ duvod: null, dilu: 2 });
    expect(dalsi.pust()).toBe(true);
    expect(dalsi.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([0, 4, 7]);
  });

  it("mostovku delší než jeden díl rozdělí na stejné díly", () => {
    const { e } = novy();
    e.stiskni(B(0, 0));
    e.tahni(B(8, 0));
    expect(e.tah).toMatchObject({ duvod: null, dilu: 2 });
    expect(e.pust()).toBe(true);
    expect(e.navrh.pruty).toHaveLength(2);
    expect(e.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([0, 4, 8]);
  });

  it("mostovka tažená přes kraj břehu má na konci trasy a na kotvě styčník (hlášení z 1-02)", () => {
    // 1-02: trasa 0 až 12 m, posuvná kotva ve 12 m. Tah 0 → 13 m se dřív rozdělil na
    // 4 + 3 + 3 + 3 m a díl 10 → 13 m přes kraj břehu provoz nenesl: lidé jím propadli.
    const lavka = nactiUroven(JSON.parse(readFileSync(new URL("../urovne/1-02.json", import.meta.url), "utf8")));
    const e = new Editor(lavka, prazdnyNavrh("1-02"));
    // Tah z trasy za její konec teď končí na kraji břehu: metr mostovky na břehu nic nenese,
    // při zkoušce se sklopí na zem a most kvůli němu neprojde (nález recenze hraním).
    e.stiskni(B(0, 0));
    e.tahni(B(13, 0));
    expect(e.tah).toMatchObject({ duvod: null, k: { x: 12, y: 0 }, zkraceno: true, dilu: 3 });
    expect(e.pust()).toBe(true);
    expect(e.posledniPrut).toMatchObject({ zkraceno: true, k: { x: 12, y: 0 } });
    expect(e.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([0, 4, 8, 12]);
    // Zprava doleva totéž: tah z 12 m za levý kraj končí v 0 m.
    const zprava = new Editor(lavka, prazdnyNavrh("1-02"));
    zprava.stiskni(B(12, 0));
    zprava.tahni(B(-3, 0));
    expect(zprava.tah).toMatchObject({ duvod: null, k: { x: 0, y: 0 }, zkraceno: true });
    expect(zprava.pust()).toBe(true);
    expect(zprava.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([0, 4, 8, 12]);
    // Kdo mostovku na břehu opravdu chce, nakreslí ji zvlášť od kraje (hra ji označí značkou):
    // tah, který na konci trasy začíná, se nekrátí.
    e.stiskni(B(12, 0));
    e.tahni(B(13, 0));
    expect(e.tah).toMatchObject({ duvod: null, k: { x: 13, y: 0 } });
    expect((e.tah as { zkraceno?: boolean }).zkraceno).toBeUndefined();
    expect(e.pust()).toBe(true);
    expect(e.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([0, 4, 8, 12, 13]);
    // Tah zkrácený na díl, který už leží, nic nepřidá (obrazovka k tomu řekne větu o kraji břehu).
    const kratky = new Editor(lavka, prazdnyNavrh("1-02"));
    kratky.stiskni(B(12, 0));
    kratky.tahni(B(10, 0));
    kratky.pust();
    kratky.stiskni(B(10, 0));
    kratky.tahni(B(13, 0));
    expect(kratky.tah).toMatchObject({ k: { x: 12, y: 0 }, zkraceno: true });
    kratky.pust();
    expect(kratky.navrh.pruty).toHaveLength(1);
    expect(kratky.navrh.stycniky.map((st) => st.x).sort((a, b) => a - b)).toEqual([10, 12]);
    // Mostovka šikmo z trasy (po svahu dolů) se nekrátí: z přímky trasy odchází.
    const sikmo = new Editor(lavka, prazdnyNavrh("1-02"));
    sikmo.stiskni(B(0, 0));
    sikmo.tahni(B(2, -3));
    expect((sikmo.tah as { zkraceno?: boolean }).zkraceno).toBeUndefined();
    // Tah, který žádnou kotvu ani konec trasy nepřejíždí, se nemění.
    const bez = new Editor(lavka, prazdnyNavrh("1-02"));
    bez.stiskni(B(0, 0));
    bez.tahni(B(3, 0));
    expect(bez.tah).toMatchObject({ duvod: null });
    expect(bez.tah).not.toHaveProperty("dilu");
  });

  it("z místa, kde nic není, se kreslit nezačne", () => {
    const { e, tahni } = novy();
    expect(tahni([4, 0], [6, 0])).toBe(false);
    expect(e.navrh.pruty).toHaveLength(0);
  });

  it("zpět a znovu procházejí historií; nová úprava větev znovu zahodí", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    tahni([4, 0], [8, 0]);
    expect(e.lzeZpet).toBe(true);
    e.zpet();
    expect(e.navrh.pruty).toHaveLength(1);
    expect(e.lzeZnovu).toBe(true);
    e.znovu();
    expect(e.navrh.pruty).toHaveLength(2);
    e.zpet();
    tahni([4, 0], [4, 2]);
    expect(e.lzeZnovu).toBe(false);
    e.zpet();
    e.zpet();
    expect(e.navrh.pruty).toHaveLength(0);
    expect(e.lzeZpet).toBe(false);
  });

  it("výměna mostu za jiný zapomene historii: Zpět cizí most nevrátí", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    tahni([4, 0], [8, 0]);
    const vlastni = e.navrh;
    // Most z odkazu: jiný návrh téže úrovně.
    const cizi = pridejPrut(pridejPrut(prazdnyNavrh(uroven.id), B(0, 0), B(4, 0), "mostovka-drevo"), B(0, 0), B(2, 2), "drevo-lehke");
    e.vymen(cizi);
    expect(e.navrh).toBe(cizi);
    expect(e.lzeZpet).toBe(false);
    expect(e.lzeZnovu).toBe(false);
    expect(e.posledniAkce).toBe("import");
    // Úprava cizího mostu jde vzít zpět jen k němu, ne dál k mostu hráče.
    tahni([4, 0], [8, 0]);
    e.zpet();
    expect(e.navrh).toBe(cizi);
    expect(e.lzeZpet).toBe(false);
    // A zpátky: ani tady Zpět cizí most nevrátí.
    e.vymen(vlastni);
    expect(e.navrh).toBe(vlastni);
    expect(e.lzeZpet).toBe(false);
    expect(e.lzeZnovu).toBe(false);
  });

  it("odložený výkres se vrátí i s historií kroků; nahrazení mostu po návratu jde vzít zpět", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    tahni([4, 0], [8, 0]);
    e.zpet();
    const vlastni = e.navrh;
    expect(e.lzeZpet).toBe(true);
    expect(e.lzeZnovu).toBe(true);
    // Nahlédnutí na cizí most: výkres hráče jde stranou, cizí most má vlastní prázdnou historii.
    const odlozeny = e.odloz();
    const cizi = pridejPrut(pridejPrut(prazdnyNavrh(e.navrh.uroven), B(0, 0), B(4, 0), "mostovka-drevo"), B(0, 0), B(2, 2), "drevo-lehke");
    e.vymen(cizi);
    tahni([4, 0], [8, 0]);
    expect(e.lzeZnovu).toBe(false);
    // Návrat: most hráče i jeho Zpět a Znovu jsou zpátky a úpravy cizího mostu v historii nezůstaly.
    e.vrat(odlozeny);
    expect(e.navrh).toBe(vlastni);
    expect(e.lzeZpet).toBe(true);
    expect(e.lzeZnovu).toBe(true);
    e.znovu();
    expect(e.navrh.pruty.length).toBe(2);
    e.zpet();
    expect(e.navrh).toBe(vlastni);
    // „Nahradit jím můj most“: cizí most se vloží jako krok, který Zpět vrátí.
    e.nahrad(cizi);
    expect(e.navrh).toBe(cizi);
    e.zpet();
    expect(e.navrh).toBe(vlastni);
  });

  it("kliknutím vybere prut nebo styčník, Shift přidává, Delete maže", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    tahni([4, 0], [8, 0]);
    e.zvolPrvek("drevo-lehke");
    tahni([0, 0], [4, 2]);
    // Klik doprostřed prvního pole mostovky.
    e.stiskni(B(2, 0.1));
    e.pust();
    expect([...e.vybranePruty]).toEqual([0]);
    e.stiskni(B(6, 0), { pridat: true });
    e.pust();
    expect([...e.vybranePruty].sort()).toEqual([0, 1]);
    // Klik na styčník bez Shiftu výběr nahradí.
    e.stiskni(B(4, 2));
    e.pust();
    expect([...e.vybranePruty]).toEqual([]);
    expect([...e.vybraneStycniky]).toEqual([3]);
    expect(e.smazVybrane()).toBe(true);
    expect(e.navrh.pruty.map((p) => p.id)).toEqual([0, 1]);
    expect(e.neconiJeVybrano).toBe(false);
    // Klik do prázdna výběr zruší.
    e.vyberVse();
    e.stiskni(B(-3, 4));
    e.pust();
    expect(e.neconiJeVybrano).toBe(false);
  });

  it("tažením z prázdného místa vybere obdélníkem pruty, které má celé uvnitř", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    tahni([4, 0], [8, 0]);
    e.zvolPrvek("drevo-lehke");
    tahni([0, 0], [4, 2]);
    tahni([4, 2], [8, 0]);
    e.stiskni(B(2.5, 3));
    expect(e.tah).toMatchObject({ druh: "obdelnik" });
    e.tahni(B(9, -1));
    e.pust();
    // Uvnitř jsou styčníky (4,0), (8,0), (4,2): pravé pole mostovky a pravá krokev.
    expect([...e.vybranePruty].sort()).toEqual([1, 3]);
    expect(e.vybraneStycniky.size).toBe(3);
  });

  it("volba prvku změní vybrané pruty, pokud to pravidla dovolí", () => {
    const { e, tahni } = novy();
    e.zvolPrvek("drevo-lehke");
    tahni([0, 0], [4, 3]); // 5 m: pro mostovku příliš dlouhé
    tahni([0, 0], [4, 0]);
    e.vyberVse();
    e.zvolPrvek("mostovka-drevo");
    expect(e.navrh.pruty.map((p) => p.prvek)).toEqual(["drevo-lehke", "mostovka-drevo"]);
    expect(e.posledniDuvod).toBe("prut-dlouhy");
  });

  it("posun styčníku s klávesou Alt přesune konce prutů; nedovolený posun vrátí", () => {
    const { e, tahni } = novy();
    e.zvolPrvek("drevo-lehke");
    tahni([0, 0], [4, 2]);
    e.stiskni(B(4, 2), { posouvat: true });
    e.tahni(B(4, 3));
    expect(e.tah).toMatchObject({ druh: "posun", duvod: null });
    expect(e.pust()).toBe(true);
    expect(e.navrh.stycniky[1]).toEqual({ id: 1, x: 4, y: 3 });
    e.stiskni(B(4, 3), { posouvat: true });
    e.tahni(B(7, 4)); // 8,06 m: lehké dřevo smí mít nejvýš 6 m
    expect(e.pust()).toBe(false);
    expect(e.posledniDuvod).toBe("prut-dlouhy");
    expect(e.navrh.stycniky[1]).toEqual({ id: 1, x: 4, y: 3 });
  });

  it("zrcadlení dostaví druhou polovinu podle osy trasy", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    e.zvolPrvek("drevo-lehke");
    tahni([0, 0], [4, 2]);
    tahni([4, 0], [4, 2]);
    expect(e.zrcadli()).toBe(true);
    expect(e.navrh.pruty).toHaveLength(5);
    expect(zkontrolujNavrh(e.navrh, uroven)).toEqual([]);
    expect(e.zrcadli()).toBe(false);
  });

  it("zrcadlení spojí pás dotažený k ose s jeho obrazem v jeden prut; kde do styčníku vede ještě něco, nechá ho být", () => {
    const { e, tahni } = novy();
    tahni([0, 0], [4, 0]);
    e.zvolPrvek("drevo-lehke");
    tahni([0, 0], [2, 2]);
    tahni([2, 2], [4, 2]);
    expect(e.zrcadli()).toBe(true);
    const bod = (id: number): [number, number] => {
      const st = e.navrh.stycniky.find((x) => x.id === id)!;
      return [st.x, st.y];
    };
    const konce = e.navrh.pruty.map((p) => [bod(p.a), bod(p.b)].sort((p1, p2) => p1[0] - p2[0] || p1[1] - p2[1]));
    // Horní pás je jeden prut od (2, 2) do (6, 2); styčník na ose zmizel a s ním i kloub.
    expect(konce).toContainEqual([[2, 2], [6, 2]]);
    expect(e.navrh.stycniky.some((st) => st.x === 4 && st.y === 2)).toBe(false);
    // Mostovka se nespojila: čtyřmetrová pole jsou nejdelší, jaká jdou, a osmimetrové by pravidla nepustila.
    expect(konce).toContainEqual([[0, 0], [4, 0]]);
    expect(konce).toContainEqual([[4, 0], [8, 0]]);
    expect(e.navrh.pruty).toHaveLength(5);
    expect(zkontrolujNavrh(e.navrh, uroven)).toEqual([]);
    // Krok zpět vrátí stav před zrcadlením celý.
    e.zpet();
    expect(e.navrh.pruty).toHaveLength(3);
  });

  it("hlásí každou změnu, kterou je potřeba překreslit nebo uložit", () => {
    const { e, zmen, tahni } = novy();
    tahni([0, 0], [4, 0]);
    expect(zmen()).toBe(1);
    e.zpet();
    expect(zmen()).toBe(2);
    e.zvolPrvek("drevo-lehke");
    expect(zmen()).toBe(3);
  });

  it("Escape zruší rozdělaný tah", () => {
    const { e } = novy();
    e.stiskni(B(0, 0));
    e.tahni(B(3, 0));
    e.zrusTah();
    expect(e.tah).toBeNull();
    expect(e.pust()).toBe(false);
    expect(e.navrh.pruty).toHaveLength(0);
  });
});

describe("závaží a tlumiče", () => {
  const lavka = nactiUroven(JSON.parse(readFileSync(new URL("../urovne/2-04.json", import.meta.url), "utf-8")));

  function sMostovkou(): Editor {
    const editor = new Editor(lavka, prazdnyNavrh("2-04"));
    for (let x = 0; x < 32; x += 4) {
      editor.stiskni(B(x, 0));
      editor.tahni(B(x + 4, 0));
      editor.pust();
    }
    return editor;
  }

  it("úpravy: závaží se nastaví, nula ho odebere a původní návrh se nezmění", () => {
    const navrh = pridejPrut(prazdnyNavrh("2-04"), B(0, 0), B(4, 0), "mostovka-drevo");
    const tezsi = nastavZavazi(navrh, new Set([1]), (kg) => kg + 300);
    expect(navrh.stycniky[1]).toEqual({ id: 1, x: 4, y: 0 });
    expect(tezsi.stycniky[1]).toEqual({ id: 1, x: 4, y: 0, zavazi: 300 });
    expect(nastavZavazi(tezsi, new Set([1]), () => 0).stycniky[1]).toEqual({ id: 1, x: 4, y: 0 });
    expect(nastavZavazi(tezsi, new Set([1]), (kg) => kg)).toBe(tezsi);
  });

  it("úpravy: tlumení se zapíše k prutu", () => {
    const navrh = pridejPrut(prazdnyNavrh("2-04"), B(8, 0), B(8, -4), "tlumic");
    expect(nastavTlumeni(navrh, new Set([0]), () => 75_000).pruty[0]).toMatchObject({ prvek: "tlumic", tlumeni: 75_000 });
  });

  it("vybranému styčníku jde přidávat a ubírat závaží po krocích až do meze úrovně", () => {
    const editor = sMostovkou();
    expect(editor.zavaziVyberu).toBeNull();
    expect(editor.zmenZavazi(1)).toBe(false);
    // Nástroj výběru: kliknutí na styčník bez tažení ho vybere.
    editor.stiskni(B(16, 0), { posouvat: true, bezKresleni: true });
    editor.pust();
    expect(editor.zavaziVyberu).toBe(0);
    expect(editor.zmenZavazi(1)).toBe(true);
    expect(editor.zmenZavazi(1)).toBe(true);
    expect(editor.zavaziVyberu).toBe(200);
    expect(editor.zmenZavazi(-1)).toBe(true);
    expect(editor.zavaziVyberu).toBe(100);
    for (let i = 0; i < 40; i++) editor.zmenZavazi(1);
    expect(editor.zavaziVyberu).toBe(lavka.nejvetsiZavazi);
    expect(zkontrolujNavrh(editor.navrh, lavka)).toEqual([]);
    editor.zpet();
    expect(editor.zavaziVyberu).toBeLessThan(lavka.nejvetsiZavazi);
  });

  it("závaží nad mez úrovně a tlumič mimo rozsah kontrola návrhu odmítne", () => {
    const editor = sMostovkou();
    const navrh = editor.navrh;
    const pretizeny = nastavZavazi(navrh, new Set([navrh.stycniky[2]!.id]), () => lavka.nejvetsiZavazi + 100);
    expect(zkontrolujNavrh(pretizeny, lavka).map((p) => p.druh)).toEqual(["zavazi-nepovolene"]);
    const sTlumicem = pridejPrut(navrh, B(8, 0), B(8, -4), "tlumic");
    const id = sTlumicem.pruty.at(-1)!.id;
    expect(zkontrolujNavrh(sTlumicem, lavka)).toEqual([]);
    expect(zkontrolujNavrh(nastavTlumeni(sTlumicem, new Set([id]), () => 1e7), lavka).map((p) => p.druh)).toEqual([
      "tlumeni-mimo-rozsah",
    ]);
    // V první kapitole závaží není vůbec.
    const potokSZavazim = nastavZavazi(pridejPrut(prazdnyNavrh("1-01"), B(0, 0), B(4, 0), "mostovka-drevo"), new Set([1]), () => 100);
    expect(zkontrolujNavrh(potokSZavazim, uroven).map((p) => p.druh)).toContain("zavazi-nepovolene");
  });

  it("vybranému tlumiči jde přepínat sílu po stupních", () => {
    const editor = sMostovkou();
    editor.zvolPrvek("tlumic");
    editor.stiskni(B(8, 0));
    editor.tahni(B(8, -4));
    expect(editor.pust()).toBe(true);
    expect(editor.tlumeniVyberu).toBeNull();
    editor.stiskni(B(8, -2), { bezKresleni: true });
    editor.pust();
    expect(editor.tlumeniVyberu).toBe(KATALOG.tlumic.tlumeni!.vychozi);
    expect(editor.zmenTlumeni(1)).toBe(true);
    expect(editor.tlumeniVyberu).toBe(75_000);
    for (let i = 0; i < 20; i++) editor.zmenTlumeni(1);
    expect(editor.tlumeniVyberu).toBe(STUPNE_TLUMENI.at(-1));
    for (let i = 0; i < 20; i++) editor.zmenTlumeni(-1);
    expect(editor.tlumeniVyberu).toBe(STUPNE_TLUMENI[0]);
    expect(zkontrolujNavrh(editor.navrh, lavka)).toEqual([]);
  });

  it("zrcadlení přenese na druhou stranu i tlumič s nastavením a závaží", () => {
    const editor = sMostovkou();
    editor.zvolPrvek("tlumic");
    editor.stiskni(B(8, 0));
    editor.tahni(B(8, -4));
    editor.pust();
    editor.stiskni(B(8, -2), { bezKresleni: true });
    editor.pust();
    editor.zmenTlumeni(1);
    editor.zrusVyber();
    editor.stiskni(B(12, 0), { bezKresleni: true });
    editor.pust();
    editor.zmenZavazi(1);
    editor.zrusVyber();
    expect(editor.zrcadli()).toBe(true);
    const navrh = editor.navrh;
    const pravy = navrh.pruty.find((p) => {
      const a = navrh.stycniky.find((s) => s.id === p.a)!;
      return p.prvek === "tlumic" && a.x === 24;
    });
    expect(pravy).toMatchObject({ tlumeni: 75_000 });
    expect(navrh.stycniky.find((s) => s.x === 20 && s.y === 0)).toMatchObject({ zavazi: 100 });
    expect(zkontrolujNavrh(navrh, lavka)).toEqual([]);
  });
  it("odebrání přídavku nechá styčník i pruty: tak maže Delete u styčníku vybraného nástrojem přídavku", () => {
    // Zpráva hráče: „nejde označit tlumič a smazat deletem – vždy mi smaže i okolní konstrukci“.
    const lavka = nactiUroven(JSON.parse(readFileSync(new URL("../urovne/5-01.json", import.meta.url), "utf8")));
    const k = new Kreslic("5-01");
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("mostovka-drevo", [4, 0], [8, 0]);
    k.prut("drevo-lehke", [0, 0], [4, 2]);
    k.prut("drevo-lehke", [4, 2], [4, 0]);
    k.bod(4, 0, { tlumic: { hmota: 300, frekvence: 2 }, zavazi: 500, svar: true });
    const e = new Editor(lavka, k.navrh());
    const stred = e.navrh.stycniky.find((st) => st.x === 4 && st.y === 0)!.id;
    const pred = e.navrh;
    // Bez výběru není co odebrat.
    expect(e.odeberPridavek("ladeny")).toBe(false);
    e.vyberJenStycnik(stred);
    expect(e.maPridavek("ladeny")).toBe(true);
    expect(e.odeberPridavek("ladeny")).toBe(true);
    // Zmizel jen tlumič: závaží, svar, styčník i všechny pruty zůstaly a výběr taky.
    expect(e.navrh.pruty).toEqual(pred.pruty);
    expect(e.navrh.stycniky.find((st) => st.id === stred)).toEqual({ id: stred, x: 4, y: 0, zavazi: 500, svar: true });
    expect([...e.vybraneStycniky]).toEqual([stred]);
    expect(e.posledniAkce).toBe("ladeny");
    // Podruhé už tlumič nemá: nic se nestane a historie nepřibude.
    expect(e.maPridavek("ladeny")).toBe(false);
    expect(e.odeberPridavek("ladeny")).toBe(false);
    // Závaží a svar stejně, každé zvlášť.
    expect(e.odeberPridavek("zavazi")).toBe(true);
    expect(e.odeberPridavek("svar")).toBe(true);
    expect(e.navrh.stycniky.find((st) => st.id === stred)).toEqual({ id: stred, x: 4, y: 0 });
    expect(e.navrh.pruty).toEqual(pred.pruty);
    // Každé odebrání je jeden krok Zpět.
    e.zpet();
    e.zpet();
    e.zpet();
    expect(e.navrh).toBe(pred);
    expect(e.lzeZpet).toBe(false);
    // Pro srovnání: smazání vybraného styčníku (nástroj Výběr) bere i jeho pruty, jako dřív.
    e.vyberJenStycnik(stred);
    expect(e.smazVybrane()).toBe(true);
    expect(e.navrh.pruty).toHaveLength(1);
  });

  it("jedinému vybranému styčníku jde odebrat závaží i tlumič naráz, styčník a pruty zůstanou (Delete nástrojem Výběr)", () => {
    // Hraní 2-03 a 5-02: svítí panel „Závaží ve styčníku“, a Delete smazal styčník i s mostovkou.
    const lavka = nactiUroven(JSON.parse(readFileSync(new URL("../urovne/5-01.json", import.meta.url), "utf8")));
    const k = new Kreslic("5-01");
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("mostovka-drevo", [4, 0], [8, 0]);
    k.prut("mostovka-drevo", [8, 0], [12, 0]);
    k.bod(4, 0, { tlumic: { hmota: 300, frekvence: 2 }, zavazi: 500, svar: true });
    k.bod(8, 0, { zavazi: 200 });
    const e = new Editor(lavka, k.navrh());
    const id = (x: number): number => e.navrh.stycniky.find((st) => st.x === x && st.y === 0)!.id;
    const pred = e.navrh;
    // Bez výběru, s prutem ve výběru a se dvěma styčníky pravidlo neplatí: maže se výběr jako dřív.
    expect(e.zatezVyberu).toEqual([]);
    expect(e.odeberZatez()).toEqual([]);
    e.vyberJenStycnik(id(4));
    e.vybraneStycniky.add(id(8));
    expect(e.zatezVyberu).toEqual([]);
    e.vyberJenStycnik(id(8));
    e.vybranePruty.add(e.navrh.pruty[0]!.id);
    expect(e.zatezVyberu).toEqual([]);
    expect(e.odeberZatez()).toEqual([]);
    expect(e.navrh).toBe(pred);
    // Jediný styčník se závažím: zmizí závaží, styčník zůstane vybraný a je to jeden krok Zpět.
    e.vyberJenStycnik(id(8));
    expect(e.zatezVyberu).toEqual(["zavazi"]);
    expect(e.odeberZatez()).toEqual(["zavazi"]);
    expect(e.navrh.stycniky.find((st) => st.x === 8)).toEqual({ id: id(8), x: 8, y: 0 });
    expect(e.navrh.pruty).toEqual(pred.pruty);
    expect([...e.vybraneStycniky]).toEqual([id(8)]);
    expect(e.posledniAkce).toBe("zavazi");
    // Teď už nic nenese: další Delete je na řadě se styčníkem.
    expect(e.zatezVyberu).toEqual([]);
    expect(e.odeberZatez()).toEqual([]);
    // Závaží i tlumič jdou naráz; svar je vlastnost spoje a zůstane.
    e.vyberJenStycnik(id(4));
    expect(e.odeberZatez()).toEqual(["zavazi", "ladeny"]);
    expect(e.navrh.stycniky.find((st) => st.x === 4)).toEqual({ id: id(4), x: 4, y: 0, svar: true });
    expect(e.navrh.pruty).toEqual(pred.pruty);
    e.zpet();
    expect(e.navrh.stycniky.find((st) => st.x === 4)).toMatchObject({ zavazi: 500, tlumic: { hmota: 300, frekvence: 2 } });
    e.zpet();
    expect(e.navrh).toBe(pred);
    // Styčník jen se svarem pravidlo nemá: smazání ho vezme i s pruty.
    e.znovu();
    e.znovu();
    e.vyberJenStycnik(id(4));
    expect(e.zatezVyberu).toEqual([]);
    expect(e.smazVybrane()).toBe(true);
    expect(e.navrh.pruty).toHaveLength(1);
  });

  it("kliknutí na značku závaží nebo tlumiče (bedna, pružina, popisek) vybere jeho styčník; táhnout za ni nejde", () => {
    const lavka = nactiUroven(JSON.parse(readFileSync(new URL("../urovne/5-01.json", import.meta.url), "utf8")));
    const k = new Kreslic("5-01");
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("mostovka-drevo", [4, 0], [8, 0]);
    k.prut("mostovka-drevo", [8, 0], [12, 0]);
    k.bod(4, 0, { tlumic: { hmota: 300, frekvence: 2 } });
    k.bod(8, 0, { zavazi: 200 });
    const navrh = k.navrh();
    const id = (x: number): number => navrh.stycniky.find((st) => st.x === x && st.y === 0)!.id;
    // Kamera 20 px na metr se středem ve (6, 0) na plátně 800 × 600: styčník (4, 0) je v obraze na (360, 300).
    const kamera = { x: 6, y: 0, meritko: 20 };
    const rozmer = { sirka: 800, vyska: 600 };
    const na = (x: number, y: number) => znackaZatezeU(navrh, kamera, rozmer, { x, y });
    // Tlumič visí metr (20 px) pod styčníkem: pružina, bedna (16 × 9,6 px) a popisek pod ní.
    expect(na(360, 310)).toEqual({ stycnik: id(4), co: "ladeny" });
    expect(na(366, 326)).toEqual({ stycnik: id(4), co: "ladeny" });
    expect(na(330, 345)).toEqual({ stycnik: id(4), co: "ladeny" });
    // Závaží visí hned pod styčníkem, popisek pod bednou.
    expect(na(440, 305)).toEqual({ stycnik: id(8), co: "zavazi" });
    expect(na(452, 322)).toEqual({ stycnik: id(8), co: "zavazi" });
    // Nad styčníkem, vedle bedny a pod popiskem značka není; styčník bez přídavku ji nemá vůbec.
    expect(na(360, 290)).toBeNull();
    expect(na(380, 315)).toBeNull();
    expect(na(360, 390)).toBeNull();
    expect(na(440, 345)).toBeNull();
    expect(na(520, 305)).toBeNull();

    // Editor: kliknutí bez tažení na značku vybere styčník v kreslení i nástrojem Výběr.
    const e = new Editor(lavka, navrh);
    for (const volby of [{}, { posouvat: true, bezKresleni: true }]) {
      e.zrusVyber();
      e.stiskni(B(4, -1.3), { ...volby, znacka: id(4) });
      expect(e.tah).toMatchObject({ druh: "obdelnik" });
      expect(e.pust()).toBe(false);
      expect([...e.vybraneStycniky]).toEqual([id(4)]);
      expect(e.vybranePruty.size).toBe(0);
      expect(e.zatezVyberu).toEqual(["ladeny"]);
    }
    // Tažení ze značky je rámeček jako z prázdna: styčník se nehne a vybere se jen to, co rámeček obejme.
    e.zrusVyber();
    e.stiskni(B(4, -1.3), { posouvat: true, bezKresleni: true, znacka: id(4) });
    e.tahni(B(5, -3));
    expect(e.pust()).toBe(false);
    expect(e.navrh).toBe(navrh);
    expect(e.vybraneStycniky.size).toBe(0);
    // Styčník nebo prut pod kurzorem má přednost před značkou.
    e.stiskni(B(8, 0), { posouvat: true, bezKresleni: true, znacka: id(4) });
    e.pust();
    expect([...e.vybraneStycniky]).toEqual([id(8)]);
    e.stiskni(B(2, 0), { znacka: id(4) });
    e.pust();
    expect(e.vybraneStycniky.size).toBe(0);
    expect(e.vybranePruty.size).toBe(1);
  });

  it("zámek zvedacího mostu se odebere stejně; viskózní tlumič a lano jsou pruty a mažou se samy, bez okolí", () => {
    const zvedaci = nactiUroven(kanal);
    const k = new Kreslic("7-01");
    k.prut("mostovka-ocel", [0, 0], [6, 0]);
    k.prut("mostovka-ocel", [6, 0], [12, 0]);
    k.bod(6, 0, { zamek: true });
    const e = new Editor(zvedaci, k.navrh());
    e.vyberJenStycnik(e.navrh.stycniky.find((st) => st.x === 6)!.id);
    expect(e.odeberPridavek("zamek")).toBe(true);
    expect(e.navrh.stycniky.some((st) => st.zamek)).toBe(false);
    expect(e.navrh.pruty).toHaveLength(2);
    // Viskózní tlumič (prut „tlumic“) vybraný kliknutím: Delete smaže jen ten prut. Styčník na
    // mostovce zůstane s mostovkou; konec, do kterého nic jiného nevede, zmizí s ním.
    const s = new Kreslic("2-04");
    s.prut("mostovka-drevo", [0, 0], [4, 0]);
    s.prut("mostovka-drevo", [4, 0], [8, 0]);
    s.prut("tlumic", [4, 0], [4, -3], { tlumeni: STUPNE_TLUMENI[2]! });
    const t = new Editor(nactiUroven(JSON.parse(readFileSync(new URL("../urovne/2-04.json", import.meta.url), "utf8"))), s.navrh());
    t.vyberJenPrut(2);
    expect(t.smazVybrane()).toBe(true);
    expect(t.navrh.pruty.map((p) => p.prvek)).toEqual(["mostovka-drevo", "mostovka-drevo"]);
    expect(t.navrh.stycniky.map((st) => `${st.x};${st.y}`).sort()).toEqual(["0;0", "4;0", "8;0"]);
    // Lano vybrané nástrojem Napínák (napínák je nastavení lana, ne přídavek styčníku): totéž.
    const l = new Kreslic("4-03");
    l.prut("mostovka-ocelobeton", [18, 0], [24, 0]);
    l.prut("pilir", [24, -10], [24, 0]);
    l.prut("pilir", [24, 0], [24, 12]);
    l.prut("lano", [24, 12], [18, 0], { predpeti: 0.2 });
    const n = new Editor(nactiUroven(naLanech), l.navrh());
    n.vyberJenPrut(3);
    expect(n.predpetiVyberu).not.toBeNull();
    expect(n.smazVybrane()).toBe(true);
    expect(n.navrh.pruty.map((p) => p.prvek)).toEqual(["mostovka-ocelobeton", "pilir", "pilir"]);
    expect(n.navrh.stycniky).toHaveLength(4);
  });
});

describe("pohyblivý most v editoru", () => {
  const jednoKridlo = nactiUroven(kanal);
  const dvoukridly = nactiUroven(dveKridla);

  /** Editor se svařeným křídlem z dílů po `dil` metrech od čepu (0, 0) do `konec`. */
  function sKridlem(urovenMostu: typeof jednoKridlo, konec: number, dil: number): Editor {
    const e = new Editor(urovenMostu, prazdnyNavrh(urovenMostu.id), () => {});
    e.zvolPrvek("mostovka-ocel");
    for (let x = 0; x < konec; x += dil) {
      e.stiskni(B(x, 0));
      e.tahni(B(x + dil, 0));
      e.pust();
    }
    return e;
  }

  const stycnik = (e: Editor, x: number, y: number) => e.navrh.stycniky.find((s) => s.x === x && s.y === y);

  it("úpravy: zámek a svar se v jednom styčníku vylučují; zdvih se zapíše k pístu", () => {
    let navrh = pridejPrut(prazdnyNavrh("7-01"), B(0, 0), B(6, 0), "mostovka-ocel");
    navrh = pridejPrut(navrh, B(6, 0), B(12, 0), "mostovka-ocel");
    navrh = pridejPrut(navrh, B(0, -3), B(6, 0), "pist");
    const stred = navrh.stycniky.find((s) => s.x === 6)!.id;
    const svareny = nastavSvar(navrh, new Set([stred]), true);
    expect(svareny.stycniky.find((s) => s.id === stred)).toMatchObject({ svar: true });
    // Zámek je čep: svar ze styčníku zmizí a zpátky do zamčeného styčníku nejde.
    const zamceny = nastavZamek(svareny, new Set([stred]), true);
    expect(zamceny.stycniky.find((s) => s.id === stred)).toEqual({ id: stred, x: 6, y: 0, zamek: true });
    expect(nastavSvar(zamceny, new Set([stred]), true)).toBe(zamceny);
    // Odebrání zámku nic dalšího nemění a původní návrh zůstává.
    expect(nastavZamek(zamceny, new Set([stred]), false).stycniky.find((s) => s.id === stred)).toEqual({ id: stred, x: 6, y: 0 });
    expect(navrh.stycniky.find((s) => s.id === stred)).toEqual({ id: stred, x: 6, y: 0 });
    const pist = navrh.pruty.find((p) => p.prvek === "pist")!;
    expect(nastavZdvih(navrh, new Set([pist.id]), () => 2).pruty.find((p) => p.id === pist.id)).toMatchObject({ zdvih: 2 });
  });

  it("nově nakreslený píst je vybraný a jeho zdvih jde krokovat; panel zná úhel, o který křídlo zvedne", () => {
    const e = sKridlem(jednoKridlo, 12, 6);
    const zamek = stycnik(e, 12, 0)!;
    e.vyberJenStycnik(zamek.id);
    expect(e.prepniZamek()).toBe(true);
    e.zvolPrvek("pist");
    e.stiskni(B(0, -3));
    e.tahni(B(6, 0));
    expect(e.pust()).toBe(true);
    // Píst z (0, −3) do (6, 0): výchozí zdvih 1 m, největší polovina délky zaokrouhlená na krok.
    expect(e.zdvihVyberu).toMatchObject({ zdvih: 1, nejvetsi: 3.25, ruzne: false });
    expect(e.zmenZdvih(4)).toBe(true);
    const zdvih = e.zdvihVyberu!;
    expect(zdvih.zdvih).toBe(2);
    // Zdvih 2 m zvedne křídlo o 59° (pata 3 m pod čepem, úchyt 6 m od něj).
    expect((Math.acos(zdvih.otoceni!) * 180) / Math.PI).toBeCloseTo(58.9, 0);
    expect(zkontrolujNavrh(e.navrh, jednoKridlo)).toEqual([]);
    // O krok dál už by to bylo přes 70°: panel to ví a kontrola návrhu to odmítne.
    e.zmenZdvih(1);
    expect(e.zdvihVyberu!.otoceni!).toBeLessThan(Math.cos((70 * Math.PI) / 180));
    expect(zkontrolujNavrh(e.navrh, jednoKridlo).map((p) => p.druh)).toEqual(["zdvih-za-uvrati"]);
    // Bez zámku křídlo drží ložisko na opěře a neotočí se: úhel není.
    e.zmenZdvih(-1);
    e.vyberJenStycnik(zamek.id);
    e.prepniZamek();
    const pist = e.navrh.pruty.find((p) => p.prvek === "pist")!;
    e.vyberJenPrut(pist.id);
    expect(e.zdvihVyberu!.otoceni).toBeNull();
  });

  it("zrcadlení křídla nechá v ose styčník pro zámek, ať je křídlo z jakkoli dlouhých dílů", () => {
    for (const dil of [2, 3, 4, 6]) {
      const e = sKridlem(dvoukridly, 12, dil);
      expect(e.zrcadli(), `díly ${dil} m`).toBe(true);
      // Křídla se potkávají ve styčníku (12, 0); mostovka přes osu spojená není.
      expect(stycnik(e, 12, 0), `díly ${dil} m`).toBeDefined();
      expect(e.navrh.pruty).toHaveLength(2 * (12 / dil));
      const stred = stycnik(e, 12, 0)!;
      e.vyberJenStycnik(stred.id);
      expect(e.prepniZamek()).toBe(true);
      expect(zkontrolujNavrh(e.navrh, dvoukridly), `díly ${dil} m`).toEqual([]);
    }
  });

  it("zrcadlení přenese píst se zdvihem a zámek jen tam, kde zámek být smí", () => {
    // Dvoukřídlý most: zámek na konci levého křídla leží v ose a píst dostane obraz se stejným zdvihem.
    const e = sKridlem(dvoukridly, 12, 6);
    e.vyberJenStycnik(stycnik(e, 12, 0)!.id);
    e.prepniZamek();
    e.zvolPrvek("pist");
    e.stiskni(B(0, -5));
    e.tahni(B(6, 0));
    e.pust();
    e.zmenZdvih(6);
    e.zrusVyber();
    expect(e.zrcadli()).toBe(true);
    const pisty = e.navrh.pruty.filter((p) => p.prvek === "pist");
    expect(pisty.map((p) => p.zdvih)).toEqual([2.5, 2.5]);
    expect(e.navrh.stycniky.filter((s) => s.zamek)).toHaveLength(1);
    expect(zkontrolujNavrh(e.navrh, dvoukridly)).toEqual([]);

    // Jednokřídlý most: obraz zámku z opěry (12, 0) by padl na čep (0, 0); tam zámek nepatří.
    const jedno = sKridlem(jednoKridlo, 12, 6);
    jedno.vyberJenStycnik(stycnik(jedno, 12, 0)!.id);
    jedno.prepniZamek();
    jedno.zrusVyber();
    jedno.zrcadli();
    expect(jedno.navrh.stycniky.filter((s) => s.zamek).map((s) => s.x)).toEqual([12]);
  });
});

describe("výměna mostovky mimo cestu (jeden krok, stejná pravidla jako jiné úpravy)", () => {
  it("vymění pruty jedním krokem Zpět; prvek v ruce i výběr zůstávají", () => {
    const u = nactiUroven(cyklostezka);
    const k = new Kreslic("1-02");
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("mostovka-drevo", [4, 0], [8, 0]);
    k.prut("mostovka-drevo", [8, 0], [12, 0]);
    k.prut("mostovka-drevo", [2, -3], [4, 0]);
    k.prut("mostovka-drevo", [10, -3], [8, 0]);
    let zmen = 0;
    const e = new Editor(u, k.navrh(), () => zmen++);
    e.vyberJenPrut(0);
    const pred = e.navrh;
    const vymena = vymenaMostovky(e.navrh, u)!;
    expect(e.vymenPrvek(vymena.pruty, vymena.prvek)).toEqual({ vymeneno: 2, zustalo: 0, duvod: null });
    expect(e.navrh.pruty.map((p) => p.prvek)).toEqual(["mostovka-drevo", "mostovka-drevo", "mostovka-drevo", "drevo-lehke", "drevo-lehke"]);
    expect(cenaNavrhu(pred) - cenaNavrhu(e.navrh)).toBe(vymena.usetri);
    expect(e.posledniAkce).toBe("vymena");
    expect(e.prvek).toBe("mostovka-drevo");
    expect([...e.vybranePruty]).toEqual([0]);
    expect(zmen).toBeGreaterThan(0);
    e.zpet();
    expect(e.navrh).toBe(pred);
    // Nic k výměně: žádný krok navíc v historii.
    e.znovu();
    const po = e.navrh;
    expect(e.vymenPrvek(vymena.pruty, vymena.prvek)).toEqual({ vymeneno: 0, zustalo: 0, duvod: null });
    expect(e.navrh).toBe(po);
    e.zpet();
    expect(e.navrh).toBe(pred);
  });

  it("díly dlouhého tahu mostovky, které na sebe navazují v přímce, spojí po výměně v jeden prut", () => {
    // Nález recenze hraním M19: šikmina 0;0 → 4;2 z mostovky (nejvýš 4 m) je ze dvou dílů se
    // styčníkem uprostřed. Po výměně za trám by v něm zůstal kloub a most by se v něm složil.
    const u = nactiUroven(potok);
    const e = new Editor(u, prazdnyNavrh("1-01"));
    e.zvolPrvek("mostovka-drevo");
    const tah = (a: [number, number], b: [number, number]): void => {
      e.stiskni({ x: a[0], y: a[1] });
      e.tahni({ x: b[0], y: b[1] });
      expect(e.pust()).toBe(true);
    };
    tah([0, 0], [4, 0]);
    tah([4, 0], [8, 0]);
    tah([0, 0], [4, 2]);
    tah([4, 2], [8, 0]);
    tah([4, 2], [4, 0]);
    // Dvě šikminy po dvou dílech, dva díly mostovky a svislice.
    expect(e.navrh.pruty).toHaveLength(7);
    expect(e.navrh.stycniky.some((st) => st.x === 2 && st.y === 1)).toBe(true);
    const pred = e.navrh;
    const vymena = vymenaMostovky(e.navrh, u)!;
    expect(vymena.pruty).toHaveLength(5);
    expect(e.vymenPrvek(vymena.pruty, vymena.prvek)).toEqual({ vymeneno: 5, zustalo: 0, duvod: null });
    // Šikminy jsou vcelku (4,47 m, lehký trám smí 6 m) a klouby uprostřed zmizely.
    expect(e.navrh.pruty.map((p) => p.prvek).sort()).toEqual(["drevo-lehke", "drevo-lehke", "drevo-lehke", "mostovka-drevo", "mostovka-drevo"]);
    expect(e.navrh.stycniky.map((st) => `${st.x};${st.y}`).sort()).toEqual(["0;0", "4;0", "4;2", "8;0"]);
    expect(zkontrolujNavrh(e.navrh, u)).toEqual([]);
    // Pořád jeden krok Zpět.
    e.zpet();
    expect(e.navrh).toBe(pred);
  });

  it("prut, kterému by výměna porušila pravidlo úrovně, nechá a řekne proč", () => {
    // 4-01: mostovka je jediné, co dělá z hlavy pilíře styčník mostovky. Lehký profil na hlavě
    // pilíře by byl pahýl (levný sloup na metru betonu), takže ten prut zůstane mostovkou.
    const u = nactiUroven(triPole);
    const k = new Kreslic("4-01");
    k.prut("pilir", [18, -12], [18, -4]);
    k.prut("mostovka-ocelobeton", [18, -4], [18, 0]);
    k.prut("mostovka-ocelobeton", [12, 0], [18, 0]);
    k.prut("mostovka-ocelobeton", [18, 0], [24, 0]);
    k.prut("mostovka-ocelobeton", [12, 0], [15, -3]);
    const navrh = k.navrh();
    expect(zkontrolujNavrh(navrh, u).filter((p) => p.druh !== "nad-rozpocet")).toEqual([]);
    const e = new Editor(u, navrh);
    const vymena = vymenaMostovky(navrh, u)!;
    expect(vymena).toMatchObject({ pruty: [1, 4], prvek: "ocel-lehka" });
    expect(e.vymenPrvek(vymena.pruty, vymena.prvek)).toEqual({ vymeneno: 1, zustalo: 1, duvod: "pilir-pahyl" });
    expect(e.navrh.pruty.map((p) => p.prvek)).toEqual(["pilir", "mostovka-ocelobeton", "mostovka-ocelobeton", "mostovka-ocelobeton", "ocel-lehka"]);
    // Výsledný most jde postavit: výměna nepřidala žádný problém.
    expect(zkontrolujNavrh(e.navrh, u).filter((p) => p.druh !== "nad-rozpocet")).toEqual([]);
  });
});

describe("napojení na pilíř a tah přes styčník (hlášení hráče z 4-03)", () => {
  const u = nactiUroven(triPole);
  /** Editor úrovně 4-01 s pilířem na základu (18, −12) vysokým po mostovku, z jednoho dílu. */
  function sPilirem(uroven = u): { e: Editor; tah: (prvek: Parameters<Editor["zvolPrvek"]>[0], od: [number, number], k: [number, number]) => boolean } {
    const e = new Editor(uroven, prazdnyNavrh(uroven.id));
    const tah = (prvek: Parameters<Editor["zvolPrvek"]>[0], od: [number, number], k: [number, number]): boolean => {
      e.zrusVyber();
      e.zvolPrvek(prvek);
      e.stiskni(B(od[0], od[1]));
      e.tahni(B(k[0], k[1]));
      return e.pust();
    };
    expect(tah("pilir", [18, -12], [18, 0])).toBe(true);
    expect(e.navrh.pruty).toHaveLength(1);
    return { e, tah };
  }
  const mista = (e: Editor): string[] => e.navrh.stycniky.map((st) => `${st.x};${st.y}`).sort();
  const dily = (e: Editor, prvek: string): string[] => {
    const st = new Map(e.navrh.stycniky.map((s) => [s.id, s]));
    return e.navrh.pruty.filter((p) => p.prvek === prvek).map((p) => `${st.get(p.a)!.x};${st.get(p.a)!.y}→${st.get(p.b)!.x};${st.get(p.b)!.y}`);
  };

  it("tah z bodu uvnitř pilíře pilíř rozdělí a prut napojí; je to jeden krok Zpět", () => {
    const { e } = sPilirem();
    const pred = e.navrh;
    // V půlce pilíře styčník není, a přesto se tam dá začít: výkres místo zvýrazní.
    expect(lzeZacit(e.navrh, u, B(18, -6))).toBe(true);
    expect(e.mistoZacatku(B(18.2, -6.1))).toEqual(B(18, -6));
    expect(lzeZacit(e.navrh, u, B(17, -6))).toBe(false);
    e.zvolPrvek("ocel-lehka");
    e.stiskni(B(18.1, -5.9));
    expect(e.tah).toMatchObject({ druh: "prut", od: { x: 18, y: -6 } });
    e.tahni(B(13, -2));
    // Při tažení je vidět, že se bod na pilíři chytil.
    expect(e.tah).toMatchObject({ duvod: null, napojeni: [{ x: 18, y: -6 }] });
    expect(e.pust()).toBe(true);
    expect(dily(e, "pilir")).toEqual(["18;-12→18;-6", "18;-6→18;0"]);
    expect(dily(e, "ocel-lehka")).toEqual(["18;-6→13;-2"]);
    // Díly pilíře stojí v pořadí prutů za sebou a nový styčník je jen jeden.
    expect(e.navrh.pruty.map((p) => p.prvek)).toEqual(["pilir", "pilir", "ocel-lehka"]);
    expect(mista(e)).toEqual(["13;-2", "18;-12", "18;-6", "18;0"]);
    expect(zkontrolujNavrh(e.navrh, u)).toEqual([]);
    expect(cenaNavrhu({ ...e.navrh, pruty: e.navrh.pruty.filter((p) => p.prvek === "pilir") })).toBe(cenaNavrhu(pred));
    expect(e.posledniPrut).toMatchObject({ prvek: "ocel-lehka", napojeno: 1 });
    e.zpet();
    expect(e.navrh).toBe(pred);
    e.znovu();
    expect(e.navrh.pruty).toHaveLength(3);
  });

  it("tah, který uvnitř pilíře končí, se napojí stejně; do styčníku pilíře se nic nedělí", () => {
    const { e, tah } = sPilirem();
    expect(tah("mostovka-ocelobeton", [0, 0], [18, 0])).toBe(true);
    e.zvolPrvek("ocel-lehka");
    e.stiskni(B(12, 0));
    e.tahni(B(18, -4));
    expect(e.tah).toMatchObject({ duvod: null, napojeni: [{ x: 18, y: -4 }] });
    expect(e.pust()).toBe(true);
    expect(dily(e, "pilir")).toEqual(["18;-12→18;-4", "18;-4→18;0"]);
    // Další prut do téhož styčníku pilíř znovu nedělí.
    e.stiskni(B(18, -4));
    e.tahni(B(22, -2));
    expect(e.tah).not.toHaveProperty("napojeni");
    expect(e.pust()).toBe(true);
    expect(dily(e, "pilir")).toHaveLength(2);
    expect(zkontrolujNavrh(e.navrh, u).filter((p) => p.druh !== "nad-rozpocet")).toEqual([]);
  });

  it("tah, který pravidla nedovolí, se odmítne s důvodem a pilíř zůstane vcelku", () => {
    const { e } = sPilirem();
    const pred = e.navrh;
    e.zvolPrvek("ocel-lehka");
    // Delší prut, než lehký profil smí měřit.
    e.stiskni(B(18, -6));
    e.tahni(B(18 - KATALOG["ocel-lehka"].nejvetsiDelka - 1, -6));
    expect(e.tah).toMatchObject({ duvod: "prut-dlouhy" });
    expect(e.tah).not.toHaveProperty("napojeni");
    expect(e.pust()).toBe(false);
    expect(e.posledniDuvod).toBe("prut-dlouhy");
    expect(e.navrh).toBe(pred);
    // Pilíř zasypaný terénem: styčník by vznikl pod povrchem, a tam se staví jen v kotvách a na základech.
    const zasypana = { ...u, teren: u.teren.map((b) => (b.y === -12 ? { ...b, y: -8 } : b)) };
    const z = sPilirem(zasypana).e;
    expect(duvodProtiTahu(z.navrh, zasypana, B(18, -10), B(22, -6), "ocel-lehka")).toBe("stycnik-v-terenu");
    z.zvolPrvek("ocel-lehka");
    z.stiskni(B(18, -10));
    z.tahni(B(22, -6));
    expect(z.tah).toMatchObject({ duvod: "stycnik-v-terenu" });
    expect(z.pust()).toBe(false);
    expect(z.posledniDuvod).toBe("stycnik-v-terenu");
    expect(z.navrh.pruty).toHaveLength(1);
  });

  it("jen pilíř: uprostřed jiného prutu ani mostovky se začít nedá a editor ví proč", () => {
    const { e, tah } = sPilirem();
    expect(tah("mostovka-ocelobeton", [0, 0], [18, 0])).toBe(true);
    const pred = e.navrh;
    expect(lzeZacit(e.navrh, u, B(3, 0))).toBe(false);
    e.zvolPrvek("ocel-lehka");
    e.stiskni(B(3, 0));
    e.tahni(B(3, -4));
    expect(e.tah).toMatchObject({ druh: "obdelnik" });
    expect(e.pust()).toBe(false);
    expect(e.navrh).toBe(pred);
    expect(e.posledniDuvod).toBeNull();
    // Tah z těla prutu: uprostřed prutu styčník není. Tah z prázdna jen vybírá.
    expect(e.posledniMimo).toBe("na-prutu");
    // Rámeček začatý na těle prutu, který něco vybral, je výběr: hra k němu nic neříká.
    e.stiskni(B(3, 0.1));
    e.tahni(B(8, -3));
    expect(e.tah).toMatchObject({ druh: "obdelnik" });
    e.pust();
    expect(e.vybraneStycniky.size).toBeGreaterThan(0);
    expect(e.posledniMimo).toBeNull();
    e.zrusVyber();
    e.stiskni(B(30, 5));
    e.tahni(B(34, 8));
    e.pust();
    expect(e.posledniMimo).toBe("v-prazdnu");
    // Kliknutí bez tahu a tah, který prut začal, nic nehlásí; nástroj Výběr a posun taky ne.
    e.stiskni(B(30, 5));
    e.pust();
    expect(e.posledniMimo).toBeNull();
    e.stiskni(B(3, 0), { bezKresleni: true, posouvat: true });
    e.tahni(B(3, -4));
    e.pust();
    expect(e.posledniMimo).toBeNull();
    e.stiskni(B(18, 0));
    e.tahni(B(22, 0));
    expect(e.pust()).toBe(true);
    expect(e.posledniMimo).toBeNull();
  });

  it("pylon tažený jedním tahem přes hotovou mostovku se s ní spojí; mostovka tažená přes hotový pylon taky", () => {
    const lana = nactiUroven(naLanech);
    // Mostovka napřed: tah pylonu od základu do hlavy má ve styčníku mostovky povinný styčník.
    const a = new Editor(lana, prazdnyNavrh("4-03"));
    a.zvolPrvek("mostovka-ocelobeton");
    a.stiskni(B(0, 0));
    a.tahni(B(60, 0));
    expect(a.pust()).toBe(true);
    a.zvolPrvek("pilir");
    a.stiskni(B(24, -10));
    a.tahni(B(24, 13));
    expect(a.tah).toMatchObject({ duvod: null, dilu: 3 });
    expect(a.pust()).toBe(true);
    expect(dily(a, "pilir")).toEqual(["24;-10→24;0", "24;0→24;7", "24;7→24;13"]);
    expect(a.navrh.stycniky.filter((st) => st.x === 24 && st.y === 0)).toHaveLength(1);
    // Pylon napřed (−10→2, 2→13): mostovka ho v 0 m kříží uvnitř dílu a díl se tam rozdělí.
    const b = new Editor(lana, prazdnyNavrh("4-03"));
    b.zvolPrvek("pilir");
    b.stiskni(B(24, -10));
    b.tahni(B(24, 13));
    expect(b.pust()).toBe(true);
    expect(dily(b, "pilir")).toEqual(["24;-10→24;2", "24;2→24;13"]);
    const pred = b.navrh;
    b.zvolPrvek("mostovka-ocelobeton");
    b.stiskni(B(0, 0));
    b.tahni(B(60, 0));
    expect(b.tah).toMatchObject({ duvod: null, dilu: 10, napojeni: [{ x: 24, y: 0 }] });
    expect(b.pust()).toBe(true);
    expect(dily(b, "pilir")).toEqual(["24;-10→24;0", "24;0→24;2", "24;2→24;13"]);
    expect(b.navrh.stycniky.filter((st) => st.x === 24 && st.y === 0)).toHaveLength(1);
    expect(zkontrolujNavrh(b.navrh, lana).filter((p) => p.druh !== "nad-rozpocet")).toEqual([]);
    b.zpet();
    expect(b.navrh).toBe(pred);
    // I krátký díl mostovky přes pylon (22→26 m) má v pylonu styčník.
    b.stiskni(B(0, 0));
    b.tahni(B(22, 0));
    expect(b.pust()).toBe(true);
    b.stiskni(B(22, 0));
    b.tahni(B(26, 0));
    expect(b.tah).toMatchObject({ duvod: null, dilu: 2, deleni: [0.5] });
    expect(b.pust()).toBe(true);
    expect(dily(b, "pilir")).toHaveLength(3);
  });

  it("tah pilíře po pilíři, který už stojí, díly nezdvojí: přidá jen to, co chybí", () => {
    const lana = nactiUroven(naLanech);
    const e = new Editor(lana, prazdnyNavrh("4-03"));
    e.zvolPrvek("pilir");
    e.stiskni(B(24, -10));
    e.tahni(B(24, 0));
    expect(e.pust()).toBe(true);
    // Znovu od základu, tentokrát až do 13 m: spodní díl už stojí, přibude jen horní.
    e.stiskni(B(24, -10));
    e.tahni(B(24, 13));
    expect(e.tah).toMatchObject({ duvod: null });
    expect(e.pust()).toBe(true);
    expect(dily(e, "pilir")).toEqual(["24;-10→24;0", "24;0→24;7", "24;7→24;13"]);
    expect(zkontrolujNavrh(e.navrh, lana)).toEqual([]);
  });

  it("tah pilířem po pilíři, který už stojí, nic nepřidá: pilíř se nedělí, krok nevznikne a editor řekne proč", () => {
    const lana = nactiUroven(naLanech);
    let zmen = 0;
    const e = new Editor(lana, prazdnyNavrh("4-03"), () => zmen++);
    e.zvolPrvek("pilir");
    e.stiskni(B(24, -10));
    e.tahni(B(24, 13));
    expect(e.pust()).toBe(true);
    expect(dily(e, "pilir")).toEqual(["24;-10→24;2", "24;2→24;13"]);
    const pred = e.navrh;
    // Uvnitř jednoho dílu (3→5 m), přes styčník (1→9 m) i od dříku po hlavu (5→13 m): pokaždé
    // by přibyly jen styčníky uprostřed pilíře. Návrh zůstává tentýž a Zpět nemá nový krok.
    for (const [od, k] of [[3, 5], [1, 9], [5, 13], [13, 5]] as const) {
      e.stiskni(B(24, od));
      e.tahni(B(24, k));
      expect(e.tah, `${od}→${k}`).toMatchObject({ druh: "prut", duvod: "prut-dvakrat" });
      expect(e.tah).not.toHaveProperty("napojeni");
      expect(e.tah).not.toHaveProperty("dilu");
      expect(e.pust(), `${od}→${k}`).toBe(false);
      expect(e.posledniDuvod).toBe("prut-dvakrat");
      expect(e.navrh).toBe(pred);
    }
    e.zpet();
    expect(e.navrh.pruty).toHaveLength(0);
    e.znovu();
    // Tah z dříku až nad hlavu (5→16 m) pilíř prodlouží o díl nad hlavou; v 5 m ho nedělí.
    e.stiskni(B(24, 5));
    e.tahni(B(24, 16));
    expect(e.tah).toMatchObject({ duvod: null });
    expect(e.tah).not.toHaveProperty("napojeni");
    expect(e.pust()).toBe(true);
    expect(dily(e, "pilir")).toEqual(["24;-10→24;2", "24;2→24;13", "24;13→24;16"]);
    expect(e.posledniPrut).not.toHaveProperty("napojeno");
    // Tah po prutu, který stojí mezi styčníky (bez dříku pilíře), je tichý jako dřív.
    e.stiskni(B(24, 2));
    e.tahni(B(24, 13));
    expect(e.tah).toMatchObject({ duvod: null });
    expect(e.pust()).toBe(false);
    // Most uložený před opravou (pylon −10→2 prochází styčníkem mostovky bez spojení): tah pilířem
    // od základu do toho styčníku pilíř s mostovkou spojí. To změna je, i když prut nepřibyl.
    const k = new Kreslic("4-03");
    k.prut("mostovka-ocelobeton", [18, 0], [24, 0]);
    k.prut("pilir", [24, -10], [24, 2]);
    const stary = new Editor(lana, k.navrh());
    stary.zvolPrvek("pilir");
    stary.stiskni(B(24, -10));
    stary.tahni(B(24, 0));
    expect(stary.tah).toMatchObject({ duvod: null, napojeni: [{ x: 24, y: 0 }] });
    expect(stary.pust()).toBe(true);
    expect(dily(stary, "pilir")).toEqual(["24;-10→24;0", "24;0→24;2"]);
    expect(stary.navrh.stycniky).toHaveLength(4);
  });

  it("styčník posunutý na dřík pilíře se na něj napojí: tažením, s Altem i šipkou; je to jeden krok Zpět", () => {
    const lana = nactiUroven(naLanech);
    /** Mostovka, pylon (−10→0, 0→7, 7→13) a vzpěra z mostovky (18, 0) do (21, 5). */
    const seVzperou = (): Editor => {
      const e = new Editor(lana, prazdnyNavrh("4-03"));
      for (const [prvek, od, k] of [
        ["mostovka-ocelobeton", [0, 0], [60, 0]],
        ["pilir", [24, -10], [24, 13]],
        ["ocel-lehka", [18, 0], [21, 5]],
      ] as const) {
        e.zrusVyber();
        e.zvolPrvek(prvek);
        e.stiskni(B(od[0], od[1]));
        e.tahni(B(k[0], k[1]));
        expect(e.pust()).toBe(true);
      }
      e.zrusVyber();
      return e;
    };
    const napojeno = (e: Editor): void => {
      expect(dily(e, "pilir")).toEqual(["24;-10→24;0", "24;0→24;5", "24;5→24;7", "24;7→24;13"]);
      const konec = e.navrh.stycniky.filter((st) => st.x === 24 && st.y === 5);
      expect(konec).toHaveLength(1);
      const uStycniku = e.navrh.pruty.filter((p) => p.a === konec[0]!.id || p.b === konec[0]!.id).map((p) => p.prvek);
      expect(uStycniku.sort()).toEqual(["ocel-lehka", "pilir", "pilir"]);
      expect(zkontrolujNavrh(e.navrh, lana).filter((p) => p.druh !== "nad-rozpocet")).toEqual([]);
    };
    // Nástroj Výběr a posun: tah za nevybraný styčník.
    const a = seVzperou();
    const pred = a.navrh;
    a.stiskni(B(21, 5), { posouvat: true, bezKresleni: true });
    a.tahni(B(24, 5));
    expect(a.tah).toMatchObject({ druh: "posun", duvod: null, napojeni: [{ x: 24, y: 5 }] });
    expect(a.pust()).toBe(true);
    napojeno(a);
    a.zpet();
    expect(a.navrh).toBe(pred);
    // Alt+tah při kreslení.
    const b = seVzperou();
    b.stiskni(B(21, 5), { posouvat: true });
    b.tahni(B(24, 5));
    expect(b.pust()).toBe(true);
    napojeno(b);
    // Šipky s vybraným styčníkem: po metru doprava; na pilíři se napojí.
    const c = seVzperou();
    c.vyberJenStycnik(c.navrh.stycniky.find((st) => st.x === 21 && st.y === 5)!.id);
    expect(c.posunVybrane(1, 0)).toBe(true);
    expect(dily(c, "pilir")).toHaveLength(3);
    expect(c.posunVybrane(1, 0)).toBe(true);
    expect(c.posunVybrane(1, 0)).toBe(true);
    napojeno(c);
    c.zpet();
    expect(dily(c, "pilir")).toEqual(["24;-10→24;0", "24;0→24;7", "24;7→24;13"]);
    // Konec vzpěry přetažený na dřík tak, že vzpěra lehne podél pilíře (z (24, 0) do (24, 5)),
    // se odmítne: mezi těmi styčníky by vedl díl pilíře i vzpěra.
    const d = new Editor(lana, prazdnyNavrh("4-03"));
    for (const [prvek, od, k] of [
      ["mostovka-ocelobeton", [0, 0], [60, 0]],
      ["pilir", [24, -10], [24, 13]],
      ["ocel-lehka", [24, 0], [27, 5]],
    ] as const) {
      d.zrusVyber();
      d.zvolPrvek(prvek);
      d.stiskni(B(od[0], od[1]));
      d.tahni(B(k[0], k[1]));
      expect(d.pust()).toBe(true);
    }
    const predD = d.navrh;
    d.stiskni(B(27, 5), { posouvat: true, bezKresleni: true });
    d.tahni(B(24, 5));
    expect(d.tah).toMatchObject({ duvod: "prut-dvakrat" });
    expect(d.pust()).toBe(false);
    expect(d.posledniDuvod).toBe("prut-dvakrat");
    expect(d.navrh).toBe(predD);
  });

  it("značka napojení při dělení tahu sedí i tam, kde podíl délky nevyjde na celé číslo (mostovka 0→47 m přes pylon)", () => {
    const lana = nactiUroven(naLanech);
    for (const konec of [47, 48, 60, 53, 29]) {
      const e = new Editor(lana, prazdnyNavrh("4-03"));
      e.zvolPrvek("pilir");
      e.stiskni(B(24, -10));
      e.tahni(B(24, 13));
      expect(e.pust()).toBe(true);
      e.zvolPrvek("mostovka-ocelobeton");
      e.stiskni(B(0, 0));
      e.tahni(B(konec, 0));
      expect(e.tah, `0→${konec}`).toMatchObject({ duvod: null, napojeni: [{ x: 24, y: 0 }] });
      expect(e.pust()).toBe(true);
      expect(e.posledniPrut, `0→${konec}`).toMatchObject({ napojeno: 1 });
      expect(dily(e, "pilir")).toEqual(["24;-10→24;0", "24;0→24;2", "24;2→24;13"]);
    }
  });

  it("mostovka se dělí ve styčnících, přes které vede; patu pilíře na základu a kraj břehu to nemění", () => {
    // 1-03 (16 m): vzpěry se sbíhají v 6 m. Mostovka od břehu k břehu se dřív rozdělila na
    // 4 × 4 m a styčníku v 6 m se nedotkla; teď v něm má styčník a zbytek dělí co nejstejněji.
    const e = new Editor(nactiUroven(auto), prazdnyNavrh("1-03"));
    const tah = (prvek: Parameters<Editor["zvolPrvek"]>[0], od: [number, number], k: [number, number]): boolean => {
      e.zrusVyber();
      e.zvolPrvek(prvek);
      e.stiskni(B(od[0], od[1]));
      e.tahni(B(k[0], k[1]));
      return e.pust();
    };
    expect(tah("drevo-lehke", [0, 0], [3, 2])).toBe(true);
    expect(tah("drevo-lehke", [3, 2], [6, 0])).toBe(true);
    expect(tah("mostovka-drevo", [0, 0], [16, 0])).toBe(true);
    expect(e.navrh.stycniky.filter((st) => st.y === 0).map((st) => st.x).sort((p, q) => p - q)).toEqual([0, 3, 6, 10, 13, 16]);
    // 1-02: tah za kraj břehu končí na kraji dál (zkrácení platí i se styčníky na cestě).
    const lavka = nactiUroven(cyklostezka);
    const l = new Editor(lavka, prazdnyNavrh("1-02"));
    l.zvolPrvek("drevo-lehke");
    l.stiskni(B(12, 0));
    l.tahni(B(9, 2));
    l.pust();
    l.stiskni(B(9, 2));
    l.tahni(B(6, 0));
    l.pust();
    l.zrusVyber();
    l.zvolPrvek("mostovka-drevo");
    l.stiskni(B(0, 0));
    l.tahni(B(14, 0));
    expect(l.tah).toMatchObject({ duvod: null, k: { x: 12, y: 0 }, zkraceno: true });
    expect(l.pust()).toBe(true);
    expect(l.navrh.stycniky.filter((st) => st.y === 0).map((st) => st.x).sort((p, q) => p - q)).toEqual([0, 3, 6, 9, 12]);
    // 4-04: pylon stojí na základu (−4, 0) za opěrou. Mostovka tažená od opěry přes jeho patu se
    // v ní nedělí (do základu smí jen pilíř; tah by pravidlo odmítlo) a vede dál vcelku jako dřív.
    // (Údolí bez zakázaných zón, které dnes v 4-04 hlídají prostor nad roklí i za opěrami.)
    const visuta = { ...nactiUroven(nakladStoleti), zakazaneZony: [] };
    const v = new Editor(visuta, prazdnyNavrh("4-04"));
    v.zvolPrvek("pilir");
    v.stiskni(B(-4, 0));
    v.tahni(B(-4, 9));
    expect(v.pust()).toBe(true);
    v.zvolPrvek("mostovka-ocelobeton");
    v.stiskni(B(0, 0));
    v.tahni(B(-6, 0));
    expect(v.tah).toMatchObject({ duvod: null });
    expect(v.tah).not.toHaveProperty("dilu");
  });

  it("zrcadlení pokládá obraz jako tah: prut, který končí uvnitř pilíře na druhé straně, se na něj napojí", () => {
    // 4-01: vlevo pilíř rozdělený vzpěrou v −6 m, vpravo pilíř z jednoho dílu. Obraz vzpěry končí
    // uvnitř pravého pilíře; ten se tam rozdělí a nic se nezdvojí.
    const { e, tah } = sPilirem();
    expect(tah("pilir", [36, -12], [36, 0])).toBe(true);
    expect(tah("ocel-lehka", [18, -6], [14, -2])).toBe(true);
    expect(e.navrh.pruty).toHaveLength(4);
    e.zrusVyber();
    expect(e.zrcadli()).toBe(true);
    expect(dily(e, "pilir").sort()).toEqual(["18;-12→18;-6", "18;-6→18;0", "36;-12→36;-6", "36;-6→36;0"]);
    expect(dily(e, "ocel-lehka").sort()).toEqual(["18;-6→14;-2", "36;-6→40;-2"]);
    expect(zkontrolujNavrh(e.navrh, u)).toEqual([]);
  });

  it("napojNaPilir použije styčník, kterým díl pilíře jen procházel, a mimo pilíř nic nemění", () => {
    // Most uložený před touhle opravou: pylon −10→2 m prochází styčníkem mostovky (24, 0) bez spojení.
    const k = new Kreslic("4-03");
    k.prut("mostovka-ocelobeton", [18, 0], [24, 0]);
    k.prut("pilir", [24, -10], [24, 2]);
    const stary = k.navrh();
    const spojeny = napojNaPilir(stary, B(24, 0));
    expect(spojeny.stycniky).toHaveLength(stary.stycniky.length);
    expect(spojeny.pruty.map((p) => p.prvek)).toEqual(["mostovka-ocelobeton", "pilir", "pilir"]);
    const stred = spojeny.stycniky.find((st) => st.x === 24 && st.y === 0)!;
    expect(spojeny.pruty.filter((p) => p.a === stred.id || p.b === stred.id)).toHaveLength(3);
    expect(new Set(spojeny.pruty.map((p) => p.id)).size).toBe(3);
    // Bod mimo pilíř, bod v jeho konci a bod na mostovce návrh nemění (vrací tentýž objekt).
    expect(napojNaPilir(stary, B(25, 0))).toBe(stary);
    expect(napojNaPilir(stary, B(24, 2))).toBe(stary);
    expect(napojNaPilir(stary, B(21, 0))).toBe(stary);
  });
});

describe("konec tahu: chytá styčník, kotvu a dřík pilíře z dosahu v pixelech (hraní 4-03 na počítači i v telefonu)", () => {
  const u = nactiUroven(cyklostezka);
  /** 1-02 s mostovkou 0–4–8–12 m; kreslí se trámem z kotvy (2, −3). */
  function sMostovkou(): Editor {
    const e = new Editor(u, prazdnyNavrh(u.id));
    e.stiskni(B(0, 0));
    e.tahni(B(12, 0));
    expect(e.pust()).toBe(true);
    expect(e.navrh.pruty).toHaveLength(3);
    e.zrusVyber();
    e.zvolPrvek("drevo-lehke");
    return e;
  }

  it("konec uprostřed dílu mostovky se nepoloží a editor řekne proč; volný styčník na mostovce nevznikne", () => {
    const e = sMostovkou();
    const pred = e.navrh;
    e.stiskni(B(2, -3));
    e.tahni(B(6, 0));
    expect(e.tah).toMatchObject({ k: { x: 6, y: 0 }, duvod: "konec-na-prutu" });
    expect(e.pust()).toBe(false);
    expect(e.posledniDuvod).toBe("konec-na-prutu");
    expect(e.navrh).toBe(pred);
    expect(e.lzeZpet).toBe(true);
    e.zpet();
    // Zpět vrátil mostovku, ne neplatný tah: ten krok historie nezaložil.
    expect(e.navrh.pruty).toHaveLength(0);
  });

  it("blízký styčník konec chytí: dosah je vzdálenost kurzoru, ne bodu rastru", () => {
    const e = sMostovkou();
    // Kurzor 0,7 m od styčníku (4, 0): rastr by dal bod (5, 0) uprostřed dílu 4–8 m.
    e.stiskni(B(2, -3));
    e.tahni(B(4.7, 0.1), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 4, y: 0 }, duvod: null });
    expect(e.pust()).toBe(true);
    expect(e.navrh.stycniky).toHaveLength(5);
    expect(e.navrh.stycniky.some((st) => st.x === 5 && st.y === 0)).toBe(false);
    // Stejný kurzor s menším dosahem (větší přiblížení): styčník je daleko, tah neplatí.
    e.stiskni(B(10, -3));
    e.tahni(B(8.7, 0.1), 0.4);
    expect(e.tah).toMatchObject({ k: { x: 9, y: 0 }, duvod: "konec-na-prutu" });
    // Z bodu uprostřed dílu (6, 0) je to ke styčníkům dva metry: v dosahu 1,3 m žádný není.
    e.tahni(B(6, 0), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 6, y: 0 }, duvod: "konec-na-prutu" });
    // Ze dvou konců dílu chytí ten bližší ke kurzoru.
    e.tahni(B(6.6, 0), 3);
    expect(e.tah).toMatchObject({ k: { x: 8, y: 0 }, duvod: null });
    e.tahni(B(5.4, 0), 3);
    expect(e.tah).toMatchObject({ k: { x: 4, y: 0 } });
    // Styčník přitáhne i kurzor nad mostovkou, kde by rastr dal volný bod ve vzduchu nad ním, ale
    // jen z tří čtvrtin metru: dál od něj volný bod platí, i když pixelový dosah je větší.
    e.tahni(B(7.8, 0.8), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 8, y: 1 }, duvod: null });
    e.tahni(B(7.8, 0.7), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 8, y: 0 }, duvod: null });
    expect(e.pust()).toBe(true);
    // Začátek tahu se nechytá sám sebe: tah po dílu mostovky z jeho konce do jeho středu neplatí.
    e.stiskni(B(4, 0));
    e.tahni(B(5, 0), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 5, y: 0 }, duvod: "konec-na-prutu" });
    expect(e.pust()).toBe(false);
  });

  it("kotvu bez styčníku chytí stejně: mostovka puštěná kousek před břehem na něj dosáhne", () => {
    const e = new Editor(u, prazdnyNavrh(u.id));
    // Mostovka z (0, 0) puštěná 0,6 m před pravou opěrou (12, 0): rastr by dal 11 m a metr by chyběl.
    e.stiskni(B(0, 0));
    e.tahni(B(11.4, 0.1), 0.8);
    expect(e.tah).toMatchObject({ k: { x: 12, y: 0 }, duvod: null, dilu: 3 });
    // S větším přiblížením (dosah 0,3 m) je to bod rastru jako dřív.
    e.tahni(B(11.4, 0.1), 0.3);
    expect(e.tah).toMatchObject({ k: { x: 11, y: 0 } });
    e.tahni(B(11.4, 0.1), 0.8);
    expect(e.pust()).toBe(true);
    expect(mezeryTras(e.navrh, u)).toEqual([]);
  });

  it("běžné kreslení zůstává: volný bod rastru jde položit i hned vedle styčníku, při každém přiblížení", () => {
    const e = sMostovkou();
    // Volný bod metr pod mostovkou a metr od styčníku (dosah 0,4 m, tedy 10 px při 25 px na metr).
    e.stiskni(B(2, -3));
    e.tahni(B(5, -1), 0.4);
    expect(e.tah).toMatchObject({ k: { x: 5, y: -1 }, duvod: null });
    // I kurzor na kraji buňky rastru směrem ke styčníku (0,55 m od něj) dává volný bod.
    e.tahni(B(4.5, -0.55), 0.4);
    expect(e.tah).toMatchObject({ k: { x: 5, y: -1 }, duvod: null });
    expect(e.pust()).toBe(true);
    // Konec přesně ve styčníku mostovky.
    e.stiskni(B(5, -1));
    e.tahni(B(8, 0), 0.4);
    expect(e.tah).toMatchObject({ k: { x: 8, y: 0 }, duvod: null });
    expect(e.pust()).toBe(true);
    // Při malém přiblížení (dosah 1,3 m) i pod prstem (dosah přes 5 m) zůstává volný bod metr od
    // styčníku dosažitelný: styčník konec přetáhne nejvýš z tří čtvrtin metru.
    e.stiskni(B(10, -3));
    e.tahni(B(8.8, 0.9), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 9, y: 1 }, duvod: null });
    e.tahni(B(9, 1), 5.2);
    expect(e.tah).toMatchObject({ k: { x: 9, y: 1 }, duvod: null });
    e.tahni(B(8.4, 0.6), 1.3);
    expect(e.tah).toMatchObject({ k: { x: 8, y: 0 }, duvod: null });
    e.tahni(B(10, 2), 5.2);
    expect(e.tah).toMatchObject({ k: { x: 10, y: 2 }, duvod: null });
    expect(e.pust()).toBe(true);
  });

  it("vrchol příhrady dva metry nad styčníkem mostovky jde položit i prstem na celém výkresu", () => {
    const e = sMostovkou();
    // Telefon: 10 px na metr, dosah prstu 22 px je 2,2 m. Vrchol (4, 2) je od styčníku (4, 0) dva metry.
    e.stiskni(B(0, 0));
    e.tahni(B(4.1, 1.9), 2.2);
    expect(e.tah).toMatchObject({ k: { x: 4, y: 2 }, duvod: null });
    expect(e.pust()).toBe(true);
    e.stiskni(B(4, 2));
    e.tahni(B(7.9, 0.2), 2.2);
    expect(e.tah).toMatchObject({ k: { x: 8, y: 0 }, duvod: null });
    expect(e.pust()).toBe(true);
    // Prst na těle dílu mostovky (tam tah skončit nesmí) se chytí styčníku z celého dosahu.
    e.stiskni(B(2, -3));
    e.tahni(B(1.8, 0.1), 2.2);
    expect(e.tah).toMatchObject({ k: { x: 0, y: 0 }, duvod: null });
    expect(e.pust()).toBe(true);
    expect(e.navrh.stycniky.every((st) => st.y !== 0 || st.x % 4 === 0)).toBe(true);
  });

  it("dřík pilíře: nejdřív blízký styčník, potom bod na pilíři, teprve potom volný bod rastru", () => {
    const tri = nactiUroven(triPole);
    const p = new Editor(tri, prazdnyNavrh(tri.id));
    p.zvolPrvek("pilir");
    p.stiskni(B(18, -12));
    p.tahni(B(18, 0));
    expect(p.pust()).toBe(true);
    p.zvolPrvek("ocel-lehka");
    p.stiskni(B(18, -6));
    p.tahni(B(22, -2));
    expect(p.pust()).toBe(true);
    // Kurzor 0,7 m vedle osy pilíře: rastr by dal volný bod (19, −3) ve vzduchu metr od dříku.
    p.stiskni(B(22, -2));
    p.tahni(B(18.7, -3.2), 0.9);
    expect(p.tah).toMatchObject({ k: { x: 18, y: -3 }, duvod: null, napojeni: [{ x: 18, y: -3 }] });
    // Bez dosahu (velké přiblížení) je to volný bod rastru jako dřív.
    p.tahni(B(18.7, -3.2));
    expect(p.tah).toMatchObject({ k: { x: 19, y: -3 }, duvod: null });
    // Blízký styčník má přednost před bodem na dříku: hlava pilíře (18, 0) je 0,67 m od kurzoru.
    p.tahni(B(18.6, -0.3), 0.9);
    expect(p.tah).toMatchObject({ k: { x: 18, y: 0 } });
    // Dál od hlavy (0,85 m) už ne: chytí se nejbližší bod dříku.
    p.tahni(B(18.6, -0.6), 0.9);
    expect(p.tah).toMatchObject({ k: { x: 18, y: -1 }, duvod: null, napojeni: [{ x: 18, y: -1 }] });
    // Bod přímo na dříku se chytá i bez dosahu (pilíř jde napojit kdekoli).
    p.tahni(B(18, -3));
    expect(p.tah).toMatchObject({ k: { x: 18, y: -3 }, duvod: null, napojeni: [{ x: 18, y: -3 }] });
    p.tahni(B(18.7, -3.2), 0.9);
    expect(p.pust()).toBe(true);
    expect(p.navrh.stycniky.some((st) => st.x === 19 && st.y === -3)).toBe(false);
    expect(zkontrolujNavrh(p.navrh, tri)).toEqual([]);
    // Uprostřed šikmého ocelového prutu (20, −4) styčník není: konec tam neplatí.
    p.stiskni(B(18, -3));
    p.tahni(B(20, -4));
    expect(p.tah).toMatchObject({ k: { x: 20, y: -4 }, duvod: "konec-na-prutu" });
    expect(p.pust()).toBe(false);
  });

  /** 4-03 s mostovkou 0–60 m a pylonem −10 až 14 m, obojí jedním tahem; lano v ruce. */
  function naLanech403(): { e: Editor; mostovka: number[] } {
    const lana = nactiUroven(naLanech);
    const e = new Editor(lana, prazdnyNavrh(lana.id));
    e.zvolPrvek("mostovka-ocelobeton");
    e.stiskni(B(0, 0));
    e.tahni(B(60, 0));
    expect(e.pust()).toBe(true);
    e.zvolPrvek("pilir");
    e.stiskni(B(24, -10));
    e.tahni(B(24, 14));
    expect(e.pust()).toBe(true);
    e.zvolPrvek("lano");
    return { e, mostovka: e.navrh.stycniky.filter((st) => st.y === 0).map((st) => st.x).sort((a, b) => a - b) };
  }

  it("4-03 na počítači (12,6 px/m): lano z hlavy pylonu puštěné 8 px vedle styčníku mostovky se ho chytí", () => {
    const { e, mostovka } = naLanech403();
    const cil = mostovka.find((x) => x > 40 && x < 60)!;
    expect(mostovka).not.toContain(cil - 1);
    const meritko = 12.6;
    e.stiskni(B(24, 14));
    // Myš: dosah 10 px, kurzor 8 px vlevo od styčníku (rastr dá bod o metr vedle, na těle dílu).
    e.tahni(B(cil - 8 / meritko, 0), 10 / meritko);
    expect(e.tah).toMatchObject({ k: { x: cil, y: 0 }, duvod: null });
    // Bez dosahu (jak to bylo) by konec ležel na mostovce bez styčníku; teď se odmítne.
    e.tahni(B(cil - 8 / meritko, 0));
    expect(e.tah).toMatchObject({ k: { x: cil - 1, y: 0 }, duvod: "konec-na-prutu" });
    e.tahni(B(cil - 8 / meritko, 0), 10 / meritko);
    expect(e.pust()).toBe(true);
    const st = new Map(e.navrh.stycniky.map((s) => [s.id, s]));
    const lano = e.navrh.pruty.find((p) => p.prvek === "lano")!;
    expect([st.get(lano.a), st.get(lano.b)].map((s) => `${s!.x};${s!.y}`).sort()).toEqual([`24;14`, `${cil};0`].sort());
    expect(zkontrolujNavrh(e.navrh, e.uroven)).toEqual([]);
  });

  it("4-03 v telefonu: lano tažené k pylonu 3 px vedle jeho osy se chytí pylonu, ne vzduchu metr vedle", () => {
    const { e, mostovka } = naLanech403();
    // Pylon z jednoho tahu má styčníky v patě, u mostovky, v 7 m a v hlavě.
    const pylon = e.navrh.stycniky.filter((st) => st.x === 24).map((st) => st.y).sort((a, b) => a - b);
    expect(pylon).toEqual([-10, 0, 7, 14]);
    const od = mostovka.find((x) => x > 40 && x < 60)!;
    // Celý výkres (4,2 px/m, dosah prstu 22 px je přes 5 m). Prst 3 px vpravo od osy ve výšce
    // 8 m: rastr by dal volný bod metr vedle pylonu; chytí se bod dříku v té výšce a pilíř se tam
    // rozdělí (styčník v 7 m je dál než tři čtvrtě metru, konec si nepřetáhne).
    let meritko = 4.2;
    e.stiskni(B(od, 0));
    e.tahni(B(24 + 3 / meritko, 8), 22 / meritko);
    expect(e.tah).toMatchObject({ k: { x: 24, y: 8 }, duvod: null, napojeni: [{ x: 24, y: 8 }] });
    // Dřív: bod rastru metr vedle pylonu, lano končí ve vzduchu a hra mlčí.
    e.tahni(B(24 + 3 / meritko, 8));
    expect(e.tah).toMatchObject({ k: { x: 25, y: 8 }, duvod: null });
    e.tahni(B(24 + 3 / meritko, 8), 22 / meritko);
    expect(e.pust()).toBe(true);
    expect(e.navrh.stycniky.some((st) => st.x === 25)).toBe(false);
    // Výška 11 m, kterou potřebuje most z nápovědy, jde trefit i tady (od styčníků v 7 a 14 m
    // je to pod prstem „v dosahu“, ale ten platí jen pro konec na těle prutu).
    e.stiskni(B(od, 0));
    e.tahni(B(24.2, 11.2), 22 / meritko);
    expect(e.tah).toMatchObject({ k: { x: 24, y: 11 }, duvod: null, napojeni: [{ x: 24, y: 11 }] });
    // Dvakrát přiblíženo (8,4 px/m): bod na dříku ve výšce 3 m.
    meritko = 8.4;
    e.tahni(B(24 + 3 / meritko, 3.4), 22 / meritko);
    expect(e.tah).toMatchObject({ k: { x: 24, y: 3 }, duvod: null, napojeni: [{ x: 24, y: 3 }] });
    expect(e.pust()).toBe(true);
    expect(e.navrh.stycniky.filter((st) => st.x === 24).map((st) => st.y).sort((a, b) => a - b)).toEqual([-10, 0, 3, 7, 8, 14]);
    // Prst na mostovce mezi styčníky (tam lano skončit nesmí) se chytí bližšího styčníku z celého dosahu.
    meritko = 4.2;
    const dalsi = mostovka.find((x) => x > 24 && x !== od)!;
    e.stiskni(B(24, 14));
    e.tahni(B(dalsi + 8 / meritko, 0.2), 22 / meritko);
    expect(e.tah).toMatchObject({ k: { x: dalsi, y: 0 }, duvod: null });
    expect(e.pust()).toBe(true);
    // Daleko od mostu (víc než dosah od všeho) se dál kreslí do volného bodu rastru.
    e.stiskni(B(24, 14));
    e.tahni(B(12, 14), 22 / meritko);
    expect(e.tah).toMatchObject({ k: { x: 12, y: 14 }, duvod: null });
    expect(e.pust()).toBe(true);
    expect(zkontrolujNavrh(e.navrh, e.uroven)).toEqual([]);
  });
});
