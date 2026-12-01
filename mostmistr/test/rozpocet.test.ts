// Rozpočet: zkouška nanečisto (most dražší než rozpočet úrovně se zkouší, ale za prošlý neplatí
// nikde) a zlevnění mostu podle toho, co mu zkouška naměřila. Bez prohlížeče.
import { describe, expect, it } from "vitest";
import { cenaNavrhu, cenaPrutu } from "../src/data/cena";
import { KATALOG, vlastnostiPrutu, type IdPrvku } from "../src/data/katalog";
import { Kreslic } from "../src/data/kreslic";
import { vymenaMostovky } from "../src/data/mezery";
import { zkontrolujNavrh, type NavrhMostu } from "../src/data/navrh";
import { ID_SANDBOXU, urovenSandboxu, vychoziSandbox } from "../src/data/sandbox";
import { BEZ_MEDAILI, vylepsiRekord } from "../src/data/ulozeni";
import type { Uroven } from "../src/data/uroven";
import { Editor } from "../src/editor/editor";
import { prekazkyZkousky } from "../src/editor/pravidla";
import { ZPUSOB_OHYB, ZPUSOB_TAH, ZPUSOB_VZPER } from "../src/jadro/namahani";
import { VERZE_FYZIKY } from "../src/jadro/verze";
import { BehZkousky } from "../src/zkouska/beh";
import { kodPriciny } from "../src/zkouska/pricinaVysledku";
import type { VysledekZkousky, ZpravaZeZkousky } from "../src/zkouska/protokol";
import { urovenRegrese } from "../src/zkouska/regrese";
import { ZKOUSKA_DO_ZLOMU } from "../src/zkouska/zlom";
import { Zkouska } from "../src/zkouska/zkouska";
import { navrhniZlevneni, nejdrazsiPruty, odhadVyuzitiPoVymene, REZERVA_VE_SVARU, REZERVA_ZLEVNENI, type NamahaniPrutu } from "../src/zkouska/zlevneni";
import { nactiKampan, nasadaUrovne } from "../urovne/index";
import { RESENI } from "../urovne/reseni";

const kampan = nactiKampan();
const uroven = (id: string): Uroven => kampan.find((u) => u.id === id)!;

function zkousej(u: Uroven, navrh: NavrhMostu): VysledekZkousky {
  const zkouska = new Zkouska(u, navrh, nasadaUrovne(u));
  let pojistka = 0;
  while (!zkouska.hotovo) {
    zkouska.pokracuj(1);
    expect(pojistka++).toBeLessThan(600);
  }
  return zkouska.vysledek();
}

/** Most s danými pruty vyměněnými za jiný prvek. */
function sPrvky(navrh: NavrhMostu, vymeny: readonly { prut: number; prvek: IdPrvku }[]): NavrhMostu {
  const podle = new Map(vymeny.map((v) => [v.prut, v.prvek]));
  return { ...navrh, pruty: navrh.pruty.map((p) => (podle.has(p.id) ? { ...p, prvek: podle.get(p.id)! } : p)) };
}

/** Most autora s obyčejnými pruty z těžkého trámu: drží, ale stojí víc, než úroveň dovolí. */
function celyZTezkehoDreva(id: string): NavrhMostu {
  const most = RESENI[id]!.pruchod;
  return { ...most, pruty: most.pruty.map((p) => (p.prvek === "drevo-lehke" ? { ...p, prvek: "drevo-tezke" as const } : p)) };
}

describe("zkouška nanečisto: most dražší než rozpočet úrovně", () => {
  // Lávka pod lidmi, silnice pod auty a most, který se zvedá: všude totéž.
  for (const id of ["1-01", "3-01", "7-01"]) {
    it(`${id}: most autora pro mistrovskou o korunu nad rozpočtem zkouškou neprojde a nedostane nic, fyzika je stejná`, () => {
      const u = uroven(id);
      const most = RESENI[id]!.mistrovska;
      const bezne = zkousej(u, most);
      expect(bezne).toMatchObject({ pruchod: true, nadRozpoctem: null, medaile: { pruchod: true, rozpocet: true, mistrovska: true } });
      // Tatáž úroveň s rozpočtem o korunu pod cenou mostu (inženýrský rozpočet zůstává, jak byl).
      const chuda: Uroven = { ...u, rozpocet: cenaNavrhu(most) - 1 };
      expect(zkontrolujNavrh(most, chuda)).toEqual([{ druh: "nad-rozpocet" }]);
      const nanecisto = zkousej(chuda, most);
      expect(nanecisto.pruchod).toBe(false);
      expect(nanecisto.medaile).toEqual(BEZ_MEDAILI);
      expect(nanecisto.nadRozpoctem).toEqual({ oKolik: 1, obstal: true });
      // Simulace o rozpočtu neví: otisk i všechno ostatní ve výsledku je stejné.
      expect(nanecisto.otisk).toBe(bezne.otisk);
      expect({ ...nanecisto, pruchod: true, nadRozpoctem: null, medaile: bezne.medaile }).toEqual(bezne);
      // Kam se výsledek započítává: rekord úrovně zůstane bez průchodu a bez ceny.
      expect(vylepsiRekord(undefined, nanecisto.medaile, nanecisto.cena, VERZE_FYZIKY, 1000, nanecisto.neporuseny)).toMatchObject({
        medaile: BEZ_MEDAILI,
        nejlepsiCena: null,
        nejlepsiHmotnost: null,
      });
      expect(
        kodPriciny({ vysledek: nanecisto, pokus: false, slozeni: false, pricinyPohybu: [], kmitaniNadMezi: false, prvni: null }),
      ).toBe("nad-rozpoctem");
    }, 120_000);
  }

  it("most nad rozpočtem, který neobstojí ani tak: `obstal` je false a příčina zůstává ta běžná", () => {
    const u = uroven("1-01");
    // Jen mostovka bez podpěr: složí se vlastní vahou.
    const k = new Kreslic("1-01");
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("mostovka-drevo", [4, 0], [8, 0]);
    const chuda: Uroven = { ...u, rozpocet: 10_000 };
    const v = zkousej(chuda, k.navrh());
    expect(v.pruchod).toBe(false);
    expect(v.nadRozpoctem).toEqual({ oKolik: 10_000, obstal: false });
    expect(v.medaile).toEqual(BEZ_MEDAILI);
    expect(kodPriciny({ vysledek: v, pokus: false, slozeni: true, pricinyPohybu: [], kmitaniNadMezi: false, prvni: null })).toBe("slozeni");
    // V úrovni bez rozpočtu a s mostem v rozpočtu pole chybí.
    expect(zkousej({ ...u, rozpocet: null }, k.navrh()).nadRozpoctem).toBeNull();
    expect(zkousej(u, k.navrh()).nadRozpoctem).toBeNull();
  }, 60_000);

  it("přes zprávy: běžná zkouška mostu nad rozpočtem proběhne, zkouška do zlomu ne", () => {
    const u: Uroven = { ...uroven("1-01"), rozpocet: 30_000 };
    const most = RESENI["1-01"]!.pruchod;
    expect(cenaNavrhu(most)).toBeGreaterThan(30_000);
    const zpravy: ZpravaZeZkousky[] = [];
    const beh = new BehZkousky((z) => zpravy.push(z));
    beh.prijmi({ typ: "start", vstup: { uroven: u, navrh: most, nasada: nasadaUrovne(u), verzeFyziky: VERZE_FYZIKY } });
    expect(zpravy[0]!.typ).toBe("zacatek");
    let pojistka = 0;
    while (beh.pokracuj(1)) expect(pojistka++).toBeLessThan(600);
    const konec = zpravy.find((z) => z.typ === "konec");
    expect(konec?.typ === "konec" && konec.vysledek).toMatchObject({ pruchod: false, nadRozpoctem: { oKolik: cenaNavrhu(most) - 30_000, obstal: true } });

    const doZlomu: ZpravaZeZkousky[] = [];
    new BehZkousky((z) => doZlomu.push(z)).prijmi({
      typ: "start",
      vstup: { uroven: u, navrh: most, nasada: nasadaUrovne(u), verzeFyziky: VERZE_FYZIKY, zlom: ZKOUSKA_DO_ZLOMU },
    });
    expect(doZlomu).toEqual([{ typ: "chyba", kod: "neplatny-vstup", podrobnosti: "nad-rozpocet" }]);
    // Totéž říká obrazovce úrovně editor: rozpočet zavírá jen zkoušku do zlomu.
    expect(prekazkyZkousky(most, u)).toEqual([]);
    expect(prekazkyZkousky(most, u, true)).toEqual([{ druh: "nad-rozpocet" }]);
  }, 60_000);
});

describe("odhad využití po výměně prvku", () => {
  const tezky = vlastnostiPrutu("drevo-tezke", 4)!;
  const lehky = vlastnostiPrutu("drevo-lehke", 4)!;
  const klid: NamahaniPrutu = { vyuziti: 0, zpusob: 0, osova: 0, moment: 0, tlak: 0 };

  it("tažený prut: poměr únosností v tahu (lehký trám má čtvrtinu průřezu)", () => {
    const sila = 0.1 * tezky.unosnost.tah;
    const odhad = odhadVyuzitiPoVymene(tezky, lehky, 5, { ...klid, vyuziti: 0.1, zpusob: ZPUSOB_TAH, osova: sila });
    expect(odhad).toBeCloseTo(0.4, 9);
  });

  it("tlačený prut: počítá se vzpěrem nového prvku, takže vyjde hůř než poměr průřezů", () => {
    const sila = 0.05 * tezky.unosnost.tlak;
    const namahani = { ...klid, vyuziti: 0.06, zpusob: ZPUSOB_VZPER, osova: -sila, tlak: sila };
    const kratky = odhadVyuzitiPoVymene(tezky, lehky, 1, namahani);
    const dlouhy = odhadVyuzitiPoVymene(tezky, lehky, 5, namahani);
    // Krátký prut se drtí (čtyřnásobek), dlouhý vybočí (šestnáctkrát menší ohybová tuhost).
    expect(kratky).toBeGreaterThan(0.2);
    expect(kratky).toBeLessThan(0.35);
    expect(dlouhy).toBeGreaterThan(1);
  });

  it("prut, kterému rozhodoval tah, ale jindy byl tlačený: rozhodne největší tlak za zkoušku", () => {
    const tah = 0.05 * tezky.unosnost.tah;
    const jenTah = odhadVyuzitiPoVymene(tezky, lehky, 5, { ...klid, vyuziti: 0.05, zpusob: ZPUSOB_TAH, osova: tah });
    const sTlakem = odhadVyuzitiPoVymene(tezky, lehky, 5, { ...klid, vyuziti: 0.05, zpusob: ZPUSOB_TAH, osova: tah, tlak: 60_000 });
    expect(jenTah).toBeCloseTo(0.2, 9);
    expect(sTlakem).toBeGreaterThan(REZERVA_ZLEVNENI);
  });

  it("ohýbaný prut: poměr únosností v ohybu (osminový průřezový modul)", () => {
    const moment = 0.05 * tezky.unosnost.moment;
    const odhad = odhadVyuzitiPoVymene(tezky, lehky, 3, { ...klid, vyuziti: 0.05, zpusob: ZPUSOB_OHYB, moment });
    expect(odhad).toBeCloseTo(0.4, 9);
  });

  it("prut s klouby na obou koncích ohýbá jen vlastní váha: lehčí prvek se ohýbá úměrně míň", () => {
    // Tažený prut s malým ohybem od vlastní váhy: tah 5 % únosnosti těžkého trámu (20 % lehkého)
    // a moment 1 % únosnosti těžkého (8 % lehkého). Ve svaru se moment bere celý, s klouby
    // čtvrtinový (lehký trám váží čtvrtinu těžkého).
    const namahani = { ...klid, vyuziti: 0.05, zpusob: ZPUSOB_TAH, osova: 0.05 * tezky.unosnost.tah, moment: 0.01 * tezky.unosnost.moment };
    expect(lehky.hmotnostNaMetr / tezky.hmotnostNaMetr).toBeCloseTo(0.25, 9);
    expect(odhadVyuzitiPoVymene(tezky, lehky, 4, namahani)).toBeCloseTo(0.2 + 0.08, 9);
    expect(odhadVyuzitiPoVymene(tezky, lehky, 4, namahani, true)).toBeCloseTo(0.2 + 0.02, 9);
    // Těžší prvek místo lehčího si moment nezvětší (odhad se dělá jen směrem k lehčímu).
    expect(odhadVyuzitiPoVymene(lehky, tezky, 4, namahani, true)).toBe(odhadVyuzitiPoVymene(lehky, tezky, 4, namahani));
  });

  it("stejný prvek dá totéž využití a prut bez namáhání nulu", () => {
    const sila = 0.3 * tezky.unosnost.tah;
    expect(odhadVyuzitiPoVymene(tezky, tezky, 4, { ...klid, vyuziti: 0.3, zpusob: ZPUSOB_TAH, osova: sila })).toBeCloseTo(0.3, 9);
    expect(odhadVyuzitiPoVymene(tezky, lehky, 4, klid)).toBe(0);
  });
});

describe("zlevnění mostu nad rozpočtem podle zkoušky", () => {
  it("1-04: most autora celý z těžkého trámu jde zlevnit do rozpočtu a další zkouška projde", () => {
    const u = uroven("1-04");
    const drahy = celyZTezkehoDreva("1-04");
    const pred = zkousej(u, drahy);
    expect(pred.nadRozpoctem).toMatchObject({ obstal: true });
    const zlevneni = navrhniZlevneni(drahy, u, pred.obalka)!;
    expect(zlevneni).not.toBeNull();
    expect(zlevneni.vRozpoctu).toBe(true);
    expect(zlevneni.cena).toBeLessThanOrEqual(u.rozpocet!);
    expect(zlevneni.usetri).toBe(cenaNavrhu(drahy) - zlevneni.cena);
    // Jen pruty s rezervou, od nejjistější, a každá výměna je levnější prvek, který úroveň dovoluje.
    for (const v of zlevneni.vymeny) {
      expect(v.odhad).toBeLessThanOrEqual(REZERVA_ZLEVNENI);
      expect(u.povolenePrvky).toContain(v.prvek);
      expect(KATALOG[v.prvek].druh).toBe("prut");
      expect(v.usetri).toBeGreaterThan(0);
    }
    expect(zlevneni.vymeny.map((v) => v.odhad)).toEqual([...zlevneni.vymeny.map((v) => v.odhad)].sort((a, b) => a - b));
    // Jen tolik, kolik je potřeba: bez poslední výměny by most v rozpočtu nebyl.
    expect(cenaNavrhu(sPrvky(drahy, zlevneni.vymeny.slice(0, -1)))).toBeGreaterThan(u.rozpocet!);
    // Editor ji provede jedním krokem Zpět a most se pak vejde a (tenhle) zkouškou projde.
    const e = new Editor(u, drahy);
    expect(e.vymenPrvky(zlevneni.vymeny)).toEqual({ vymeneno: zlevneni.vymeny.length, zustalo: 0, duvod: null });
    expect(cenaNavrhu(e.navrh)).toBe(zlevneni.cena);
    expect(zkontrolujNavrh(e.navrh, u)).toEqual([]);
    const po = zkousej(u, e.navrh);
    expect(po).toMatchObject({ pruchod: true, nadRozpoctem: null, poruseni: 0 });
    // Odhad nebyl optimistický: žádný vyměněný prut nevyšel při další zkoušce hůř, než slíbil.
    for (const v of zlevneni.vymeny) {
      const poradi = e.navrh.pruty.findIndex((p) => p.id === v.prut);
      expect(po.obalka[poradi]!.vyuziti).toBeLessThanOrEqual(v.odhad + 0.05);
    }
    e.zpet();
    expect(e.navrh).toBe(drahy);
  }, 120_000);

  it("1-03: kde rezerva nestačí na rozpočet, vymění, co jde; lehčí most má při další zkoušce rezervu větší", () => {
    const u = uroven("1-03");
    const drahy = celyZTezkehoDreva("1-03");
    const pred = zkousej(u, drahy);
    expect(pred.nadRozpoctem).toMatchObject({ obstal: true });
    const zlevneni = navrhniZlevneni(drahy, u, pred.obalka)!;
    expect(zlevneni.vymeny.length).toBeGreaterThan(0);
    expect(zlevneni.vRozpoctu).toBe(false);
    expect(zlevneni.cena).toBeGreaterThan(u.rozpocet!);
    // Tlačené pruty horního pásu zůstaly těžké: lehký trám by v nich podle odhadu vybočil.
    const menene = new Set(zlevneni.vymeny.map((v) => v.prut));
    const tlacene = drahy.pruty.filter((_, i) => pred.obalka[i]!.tlak > 50_000).map((p) => p.id);
    expect(tlacene.length).toBeGreaterThan(0);
    for (const id of tlacene) expect(menene.has(id)).toBe(false);
    // Mostovka na cestě se nemění nikdy.
    for (const v of zlevneni.vymeny) expect(KATALOG[drahy.pruty.find((p) => p.id === v.prut)!.prvek].druh).toBe("prut");
    // Most po výměně drží dál (odhad je opatrný), jen je pořád dražší.
    const lehci = sPrvky(drahy, zlevneni.vymeny);
    const po = zkousej(u, lehci);
    expect(po.nadRozpoctem).toEqual({ oKolik: zlevneni.cena - u.rozpocet!, obstal: true });
    // Druhé kolo: lehčí most tlačí horní pás míň, jeden jeho díl už lehký trám unese a most
    // se do rozpočtu vejde. Třetí zkouška je načisto a projde.
    const druhe = navrhniZlevneni(lehci, u, po.obalka)!;
    expect(druhe.vymeny).toHaveLength(1);
    expect(tlacene).toContain(druhe.vymeny[0]!.prut);
    expect(druhe.vRozpoctu).toBe(true);
    const nakonec = zkousej(u, sPrvky(lehci, druhe.vymeny));
    expect(nakonec).toMatchObject({ pruchod: true, nadRozpoctem: null, poruseni: 0 });
    // Odhad u vyměněného prutu horního pásu seděl (0,77 proti naměřeným 0,76).
    const poradi = lehci.pruty.findIndex((p) => p.id === druhe.vymeny[0]!.prut);
    expect(nakonec.obalka[poradi]!.vyuziti).toBeLessThanOrEqual(druhe.vymeny[0]!.odhad + 0.05);
  }, 120_000);

  it("1-05: most autora celý z těžkého trámu se do rozpočtu dostane jedním zlevněním a pak projde", () => {
    const u = uroven("1-05");
    const drahy = celyZTezkehoDreva("1-05");
    const pred = zkousej(u, drahy);
    expect(pred.nadRozpoctem).toMatchObject({ obstal: true });
    const zlevneni = navrhniZlevneni(drahy, u, pred.obalka)!;
    expect(zlevneni.vRozpoctu).toBe(true);
    // Kloubový most: omezení pro svary se ho netýká a mez je pořád `REZERVA_ZLEVNENI`.
    expect(Math.max(...zlevneni.vymeny.map((v) => v.odhad))).toBeLessThanOrEqual(REZERVA_ZLEVNENI);
    const po = zkousej(u, sPrvky(drahy, zlevneni.vymeny));
    expect(po).toMatchObject({ pruchod: true, nadRozpoctem: null, poruseni: 0, neporuseny: true });
  }, 120_000);

  it("svařený rám: v jednom svaru změní nejvýš jeden prut a jen s větší rezervou; most se pak nepoláme", () => {
    // Pískoviště: údolí 12 m, silnice, jedno auto, rozpočet 66 000 Kč. Svařené vzpínadlo z těžkého
    // trámu pod mostovkou: šikmina, dolní pás, šikmina a dva sloupky, svary v obou dolních styčnících.
    // Odhad počítá každý prut zvlášť; čtyři pruty naráz (odhady 47, 48, 67 a 69 %) rám změkčily
    // tak, že další zkouška měla osm porušení.
    const u = urovenSandboxu({ ...vychoziSandbox(), rozpeti: 12, hloubka: 8, druh: "silnice", voda: false, zaklady: 0, provoz: [{ druh: "auto", pocet: 1, smer: 1, cas: 0 }], rozpocet: 66_000 });
    const k = new Kreslic(ID_SANDBOXU);
    for (const x of [0, 4, 8]) k.prut("mostovka-drevo", [x, 0], [x + 4, 0]);
    const sikminy = [k.prut("drevo-tezke", [0, 0], [4, -2]), k.prut("drevo-tezke", [8, -2], [12, 0])];
    const pas = k.prut("drevo-tezke", [4, -2], [8, -2]);
    const sloupky = [k.prut("drevo-tezke", [4, 0], [4, -2]), k.prut("drevo-tezke", [8, 0], [8, -2])];
    const svary = [k.bod(4, -2, { svar: true }), k.bod(8, -2, { svar: true })];
    let navrh = k.navrh();
    let vysledek = zkousej(u, navrh);
    expect(vysledek.nadRozpoctem).toEqual({ oKolik: 20_444, obstal: true });
    expect(vysledek.neporuseny).toBe(true);
    // Stejná čísla bez svarů: pruty mají klouby na obou koncích a omezení na ně neplatí (obě
    // šikminy a oba sloupky naráz, jako dřív i ve svarech).
    const bezSvaru: NavrhMostu = { ...navrh, stycniky: navrh.stycniky.map(({ svar: _svar, ...st }) => st) };
    expect(navrhniZlevneni(bezSvaru, { ...u, rozpocet: 1 }, vysledek.obalka)!.vymeny.map((v) => v.prut).sort()).toEqual([...sikminy, ...sloupky].sort());

    const menene: number[][] = [];
    for (let kolo = 1; kolo <= 6; kolo++) {
      // I kdyby hra chtěla vyměnit všechno, co jde (rozpočet 1 Kč): v jednom svaru nejvýš jeden prut.
      for (const uu of [u, { ...u, rozpocet: 1 }]) {
        const z = navrhniZlevneni(navrh, uu, vysledek.obalka);
        for (const st of svary) {
          const veSvaru = (z?.vymeny ?? []).filter((v) => navrh.pruty.some((p) => p.id === v.prut && (p.a === st || p.b === st)));
          expect(veSvaru.length).toBeLessThanOrEqual(1);
        }
        for (const v of z?.vymeny ?? []) expect(v.odhad).toBeLessThanOrEqual(REZERVA_VE_SVARU);
      }
      const zlevneni = navrhniZlevneni(navrh, u, vysledek.obalka);
      if (!zlevneni) break;
      menene.push(zlevneni.vymeny.map((v) => v.prut));
      const e = new Editor(u, navrh);
      expect(e.vymenPrvky(zlevneni.vymeny)).toMatchObject({ vymeneno: zlevneni.vymeny.length, zustalo: 0 });
      navrh = e.navrh;
      // Další zkouška: most stojí dál a nic se na něm neporušilo, ať už v rozpočtu je, nebo ne.
      vysledek = zkousej(u, navrh);
      expect(vysledek).toMatchObject({ poruseni: 0, neporuseny: true, spadlo: 0, prejelo: 1 });
      expect(vysledek.pruchod || vysledek.nadRozpoctem?.obstal).toBe(true);
      for (const v of zlevneni.vymeny) expect(vysledek.obalka[navrh.pruty.findIndex((p) => p.id === v.prut)]!.vyuziti).toBeLessThan(REZERVA_ZLEVNENI);
      if (vysledek.pruchod) break;
    }
    // První kolo: jen obě šikminy (každá v jiném svaru); sloupky a pás na rezervu ve svaru nedosáhly.
    expect(menene[0]).toEqual(expect.arrayContaining(sikminy));
    expect(menene[0]).toHaveLength(2);
    expect(menene.flat()).not.toContain(pas);
  }, 120_000);

  it("mostovku nemění, ani když leží mimo cestu: tu hra nabízí vyměnit zvlášť a bez zkoušky", () => {
    // 1-03, most autora se svislicemi z mostovky (jako nováček, který staví vše z mostovky).
    const u = uroven("1-03");
    const most = RESENI["1-03"]!.pruchod;
    const podleId = new Map(most.stycniky.map((st) => [st.id, st]));
    const svisla = (p: NavrhMostu["pruty"][number]): boolean => podleId.get(p.a)!.x === podleId.get(p.b)!.x;
    const drahy: NavrhMostu = { ...most, pruty: most.pruty.map((p) => (svisla(p) ? { ...p, prvek: "mostovka-drevo" as const } : p)) };
    expect(cenaNavrhu(drahy)).toBeGreaterThan(u.rozpocet!);
    // I kdyby zkouška nenaměřila nikde skoro nic: vymění se jen těžké trámy, mostovka zůstane.
    const obalka = drahy.pruty.map((): NamahaniPrutu => ({ vyuziti: 0.001, zpusob: ZPUSOB_TAH, osova: 10, moment: 0, tlak: 0 }));
    const zlevneni = navrhniZlevneni(drahy, { ...u, rozpocet: 1 }, obalka)!;
    const menene = zlevneni.vymeny.map((v) => drahy.pruty.find((p) => p.id === v.prut)!.prvek);
    expect(menene.length).toBeGreaterThan(0);
    expect(new Set(menene)).toEqual(new Set(["drevo-tezke"]));
  });

  it("nenabízí nic mostu v rozpočtu, mostu, který se zvedá, a s obálkou jiného návrhu", () => {
    const u = uroven("1-04");
    const drahy = celyZTezkehoDreva("1-04");
    const obalka = drahy.pruty.map((): NamahaniPrutu => ({ vyuziti: 0.01, zpusob: ZPUSOB_TAH, osova: 100, moment: 0, tlak: 0 }));
    expect(navrhniZlevneni(drahy, u, obalka)).not.toBeNull();
    expect(navrhniZlevneni(drahy, { ...u, rozpocet: null }, obalka)).toBeNull();
    expect(navrhniZlevneni(drahy, { ...u, rozpocet: cenaNavrhu(drahy) }, obalka)).toBeNull();
    expect(navrhniZlevneni(drahy, u, obalka.slice(1))).toBeNull();
    // Všechny pruty na mezi: není co vyměnit.
    expect(navrhniZlevneni(drahy, u, obalka.map((o) => ({ ...o, vyuziti: 0.9, osova: 0.9 * vlastnostiPrutu("drevo-tezke", 4)!.unosnost.tah })))).toBeNull();
    // Zvedací most: stejné omezení jako u výměny mostovky (rameno za opěrou a jeho váha bývají záměr).
    const zvedaci = uroven("7-01");
    const most = RESENI["7-01"]!.pruchod;
    const bezNamahani = most.pruty.map((): NamahaniPrutu => ({ vyuziti: 0, zpusob: 0, osova: 0, moment: 0, tlak: 0 }));
    expect(navrhniZlevneni(most, { ...zvedaci, rozpocet: 1000 }, bezNamahani)).toBeNull();
  });

  it("vymění i těžký profil za lehký a prvek, který je na prut krátký, vynechá", () => {
    // 3-02 dovoluje lehký i těžký profil (oba do 12 m).
    const u = uroven("3-02");
    expect(u.povolenePrvky).toEqual(expect.arrayContaining(["ocel-lehka", "ocel-tezka"]));
    const most = RESENI["3-02"]!.pruchod;
    const chuda: Uroven = { ...u, rozpocet: cenaNavrhu(most) - 1 };
    // Samé téměř nenamáhané pruty: stačí první výměna a most je v rozpočtu.
    const obalka = most.pruty.map((): NamahaniPrutu => ({ vyuziti: 0.01, zpusob: ZPUSOB_TAH, osova: 1000, moment: 0, tlak: 0 }));
    const zlevneni = navrhniZlevneni(most, chuda, obalka)!;
    expect(zlevneni.vymeny).toHaveLength(1);
    expect(most.pruty.find((p) => p.id === zlevneni.vymeny[0]!.prut)!.prvek).toBe("ocel-tezka");
    expect(zlevneni.vymeny[0]!.prvek).toBe("ocel-lehka");
    // S dřevem v paletě by vyšlo levněji, ale trám smí mít nejvýš 6 m: delší prut dřevo nedostane.
    const sDrevem: Uroven = { ...chuda, povolenePrvky: [...chuda.povolenePrvky, "drevo-lehke"] };
    const podleId = new Map(most.stycniky.map((st) => [st.id, st]));
    const delka = (p: NavrhMostu["pruty"][number]): number => Math.hypot(podleId.get(p.b)!.x - podleId.get(p.a)!.x, podleId.get(p.b)!.y - podleId.get(p.a)!.y);
    const vse = navrhniZlevneni(most, { ...sDrevem, rozpocet: 1 }, obalka)!;
    for (const v of vse.vymeny) {
      const prut = most.pruty.find((p) => p.id === v.prut)!;
      expect(v.prvek).toBe(delka(prut) <= 6 ? "drevo-lehke" : "ocel-lehka");
      expect(v.usetri).toBeCloseTo(cenaPrutu(prut.prvek, delka(prut)) - cenaPrutu(v.prvek, delka(prut)), 6);
    }
    expect(vse.vymeny.some((v) => v.prvek === "ocel-lehka")).toBe(true);
    expect(vse.vymeny.some((v) => v.prvek === "drevo-lehke")).toBe(true);
  });
});

describe("výměna víc prutů na různé prvky jedním krokem", () => {
  it("každý prut na svůj prvek, jeden krok Zpět, a prut, kterému to pravidla nedovolí, zůstane", () => {
    const u: Uroven = { ...urovenRegrese({ rozpeti: 12 }), povolenePrvky: ["mostovka-drevo", "drevo-lehke", "ocel-lehka", "ocel-tezka"] };
    const k = new Kreslic();
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("ocel-tezka", [0, 0], [3, 4]);
    k.prut("ocel-tezka", [3, 4], [4, 0]);
    k.prut("ocel-tezka", [3, 4], [12, 4]);
    const navrh = k.navrh();
    expect(zkontrolujNavrh(navrh, u)).toEqual([]);
    const e = new Editor(u, navrh);
    // Devítimetrový pás dřevo nedostane (trám smí mít nejvýš 6 m): zůstane, jak byl.
    const vysledek = e.vymenPrvky([
      { prut: 1, prvek: "ocel-lehka" },
      { prut: 2, prvek: "drevo-lehke" },
      { prut: 3, prvek: "drevo-lehke" },
    ]);
    expect(vysledek).toEqual({ vymeneno: 2, zustalo: 1, duvod: "prut-dlouhy" });
    expect(e.navrh.pruty.map((p) => p.prvek)).toEqual(["mostovka-drevo", "ocel-lehka", "drevo-lehke", "ocel-tezka"]);
    expect(e.posledniAkce).toBe("vymena");
    e.zpet();
    expect(e.navrh).toBe(navrh);
    // Nic k výměně: žádný krok v historii.
    expect(e.vymenPrvky([])).toEqual({ vymeneno: 0, zustalo: 0, duvod: null });
    expect(e.lzeZpet).toBe(false);
  });

  it("nanečisto jen spočítá, co by se vyměnilo: návrh ani historie se nezmění", () => {
    const u: Uroven = { ...urovenRegrese({ rozpeti: 12 }), povolenePrvky: ["mostovka-drevo", "drevo-lehke", "ocel-lehka", "ocel-tezka"] };
    const k = new Kreslic();
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    k.prut("ocel-tezka", [0, 0], [3, 4]);
    k.prut("ocel-tezka", [3, 4], [12, 4]);
    const navrh = k.navrh();
    const e = new Editor(u, navrh);
    const zmeny = [{ prut: 1, prvek: "ocel-lehka" as const }, { prut: 2, prvek: "drevo-lehke" as const }];
    expect(e.vymenPrvky(zmeny, new Set(), true)).toEqual({ vymeneno: 1, zustalo: 1, duvod: "prut-dlouhy" });
    expect(e.vymenPrvek([1, 2], "drevo-lehke", true)).toEqual({ vymeneno: 1, zustalo: 1, duvod: "prut-dlouhy" });
    expect(e.navrh).toBe(navrh);
    expect(e.lzeZpet).toBe(false);
    // Naostro vyjde totéž.
    expect(e.vymenPrvky(zmeny)).toEqual({ vymeneno: 1, zustalo: 1, duvod: "prut-dlouhy" });
    expect(e.navrh).not.toBe(navrh);
  });

  it("4-01: výměnu mostovky, kterou pravidla celou odmítnou, pozná editor nanečisto; zlevnění podle zkoušky jde", () => {
    // Most autora z těžkého profilu; pilíře končí dva metry pod mostovkou a nahoru vede sloupek
    // z mostovky (nováček staví z mostovky všechno). Sloupek je mostovka mimo cestu, ale lehký
    // profil místo něj by pilíř nechal končit pahýlem: editor výměnu odmítne u obou.
    const u = uroven("4-01");
    const most = RESENI["4-01"]!.pruchod;
    const podleId = new Map(most.stycniky.map((st) => [st.id, st]));
    let dalsiStycnik = Math.max(...most.stycniky.map((st) => st.id)) + 1;
    let dalsiPrut = Math.max(...most.pruty.map((p) => p.id)) + 1;
    const stycniky = [...most.stycniky];
    const pruty: NavrhMostu["pruty"] = [];
    for (const p of most.pruty) {
      const [a, b] = [podleId.get(p.a)!, podleId.get(p.b)!];
      if (p.prvek === "pilir" && (a.y === 0 || b.y === 0)) {
        const horni = a.y === 0 ? a : b;
        const st = { id: dalsiStycnik++, x: horni.x, y: -2 };
        stycniky.push(st);
        pruty.push({ ...p, ...(a.y === 0 ? { a: st.id } : { b: st.id }) });
        pruty.push({ id: dalsiPrut++, a: st.id, b: horni.id, prvek: "mostovka-ocelobeton" });
      } else pruty.push(KATALOG[p.prvek].druh === "prut" ? { ...p, prvek: "ocel-tezka" } : p);
    }
    const navrh: NavrhMostu = { ...most, stycniky, pruty };
    expect(zkontrolujNavrh(navrh, u)).toEqual([{ druh: "nad-rozpocet" }]);
    const vymena = vymenaMostovky(navrh, u)!;
    expect(vymena.pruty).toHaveLength(2);
    const e = new Editor(u, navrh);
    expect(e.vymenPrvek(vymena.pruty, vymena.prvek, true)).toEqual({ vymeneno: 0, zustalo: 2, duvod: "pilir-pahyl" });
    expect(e.navrh).toBe(navrh);
    // Zkouška nanečisto most podrží a zlevnění podle ní editor provede.
    const vysledek = zkousej(u, navrh);
    expect(vysledek.nadRozpoctem).toMatchObject({ obstal: true });
    expect(vysledek.neporuseny).toBe(true);
    const zlevneni = navrhniZlevneni(navrh, u, vysledek.obalka)!;
    expect(zlevneni.vRozpoctu).toBe(true);
    expect(e.vymenPrvky(zlevneni.vymeny, new Set(), true)).toEqual({ vymeneno: zlevneni.vymeny.length, zustalo: 0, duvod: null });
  }, 120_000);

  it("díly v přímce spojí jen u prutů, o které si volající řekl", () => {
    const u = uroven("1-03");
    const k = new Kreslic("1-03");
    k.prut("mostovka-drevo", [0, 0], [4, 0]);
    // Šikmina ze dvou dílů se styčníkem uprostřed, kde nic dalšího není.
    k.prut("drevo-tezke", [0, 0], [2, 1]);
    k.prut("drevo-tezke", [2, 1], [4, 2]);
    k.prut("drevo-tezke", [4, 2], [4, 0]);
    const navrh = k.navrh();
    const vymeny = [1, 2].map((prut) => ({ prut, prvek: "drevo-lehke" as const }));
    const bezSpojeni = new Editor(u, navrh);
    bezSpojeni.vymenPrvky(vymeny);
    expect(bezSpojeni.navrh.pruty).toHaveLength(4);
    const seSpojenim = new Editor(u, navrh);
    seSpojenim.vymenPrvky(vymeny, new Set([1, 2]));
    expect(seSpojenim.navrh.pruty).toHaveLength(3);
    expect(seSpojenim.navrh.stycniky.some((st) => st.x === 2 && st.y === 1)).toBe(false);
  });
});

describe("nejdražší pruty mostu", () => {
  it("nejvýš tři, od nejdražšího, bez mostovky na cestě; mostovka mimo cestu se počítá", () => {
    const u = uroven("1-03");
    const k = new Kreslic("1-03");
    k.prut("mostovka-drevo", [0, 0], [4, 0]); // na cestě: 10 000 Kč, cenovku nedostane
    k.prut("drevo-lehke", [0, 0], [4, 3]); // 5 m: 6 000 Kč
    k.prut("drevo-tezke", [4, 3], [4, 0]); // 3 m: 8 400 Kč
    k.prut("mostovka-drevo", [4, 3], [8, 3]); // mimo cestu, 4 m: 10 000 Kč
    k.prut("drevo-lehke", [8, 3], [8, 0]); // 3 m: 3 600 Kč
    k.prut("drevo-tezke", [4, 0], [8, 3]); // 5 m: 14 000 Kč
    const navrh = k.navrh();
    expect(nejdrazsiPruty(navrh, u)).toEqual([
      { prut: 5, poradi: 5, cena: 14_000 },
      { prut: 3, poradi: 3, cena: 10_000 },
      { prut: 2, poradi: 2, cena: 8_400 },
    ]);
    expect(nejdrazsiPruty(navrh, u, 1)).toEqual([{ prut: 5, poradi: 5, cena: 14_000 }]);
    // Most jen z mostovky na cestě nemá co označit.
    const jenMostovka = new Kreslic("1-03");
    jenMostovka.prut("mostovka-drevo", [0, 0], [4, 0]);
    expect(nejdrazsiPruty(jenMostovka.navrh(), u)).toEqual([]);
  });

  it("pilíř, lano ani tlumič cenovku nedostanou: ušetřit jde jen na obyčejných prutech", () => {
    // Zavěšený most autora 4-03: nejdražší jsou díly pylonu (pilíř), pak lana. Cenovky na nich
    // visely vedle rady „Levnější prvky tu nepomůžou: uber pruty“ a ukazovaly na to, co ubrat nejde.
    const u = uroven("4-03");
    const most = RESENI["4-03"]!.pruchod;
    const druhy = new Set(most.pruty.map((p) => KATALOG[p.prvek].druh));
    expect(druhy.has("pilir")).toBe(true);
    expect(druhy.has("lano")).toBe(true);
    const drahe = nejdrazsiPruty(most, u, 100);
    for (const d of drahe) expect(KATALOG[most.pruty[d.poradi]!.prvek].druh).toBe("prut");
    expect(drahe).toHaveLength(most.pruty.filter((p) => KATALOG[p.prvek].druh === "prut").length);
    // Most jen z mostovky na cestě, pilíře a lan nemá žádnou.
    const bezPrutu: NavrhMostu = { ...most, pruty: most.pruty.filter((p) => KATALOG[p.prvek].druh !== "prut") };
    expect(nejdrazsiPruty(bezPrutu, u)).toEqual([]);
  });
});
