// Mosty z nápovědy jdou nakreslit tahy v editoru: tak, jak kreslí hráč, ne jak je píše kód.
//
// Proč: most pro mistrovskou ve 4-03 má pylon z dílů −10→0, 0→11 a 11→13 m a druhé kotevní lano
// ze styčníku v 11 m. Editor ale tah pylonu dělil po svém (0→7, 7→13), styčník v 11 m nevznikl
// a lano tam nešlo napojit; pylon tažený jedním tahem přes hotovou mostovku se s ní nespojil.
// Hráč měl „vzorový most s odpovídající cenou“ a mistrovskou medaili nedostal (hlášení z 30. 11. 2026).
import { describe, expect, it } from "vitest";
import { cenaNavrhu } from "../src/data/cena";
import { KATALOG, type IdPrvku } from "../src/data/katalog";
import { zkontrolujNavrh, type NavrhMostu, type PrutNavrhu } from "../src/data/navrh";
import { zjemniPilire } from "../src/data/pilire";
import type { Uroven } from "../src/data/uroven";
import { kanonMostu } from "../src/data/zebricek";
import { Editor } from "../src/editor/editor";
import { lzeZacit } from "../src/editor/pravidla";
import { napojNaPilir, prazdnyNavrh } from "../src/editor/upravy";
import { dopniLana } from "../src/zkouska/dopnuti";
import type { VysledekZkousky } from "../src/zkouska/protokol";
import { Zkouska } from "../src/zkouska/zkouska";
import { nactiKampan, nasadaUrovne } from "../urovne/index";
import { RESENI } from "../urovne/reseni";

type Bod = { x: number; y: number };
const B = (x: number, y: number): Bod => ({ x, y });
const kampan = nactiKampan();

/** Tah myší z bodu do bodu zvoleným prvkem; vrací, jestli se návrh změnil, a co editor o tahu věděl. */
function tahni(e: Editor, prvek: IdPrvku, od: Bod, k: Bod): { zmeneno: boolean; duvod: string | null; zkraceno: boolean } {
  e.zrusVyber();
  e.zvolPrvek(prvek);
  e.stiskni(od);
  e.tahni(k);
  const tah = e.tah;
  const zmeneno = e.pust();
  // Právě nakreslené lano zůstává vybrané kvůli napínáku; další tah začíná bez výběru.
  e.zrusVyber();
  if (!tah || tah.druh !== "prut") return { zmeneno, duvod: "tah nezačal prut", zkraceno: false };
  return { zmeneno, duvod: tah.duvod, zkraceno: tah.zkraceno === true };
}

/** Tvar mostu bez id, pořadí kreslení a nastavení (napínáky, svary, závaží): jen co je kde. */
function tvar(navrh: NavrhMostu): string {
  return kanonMostu({
    ...navrh,
    stycniky: navrh.stycniky.map((s) => ({ id: s.id, x: s.x, y: s.y })),
    pruty: navrh.pruty.map((p) => ({ id: p.id, a: p.a, b: p.b, prvek: p.prvek })),
  });
}

/** Stejný tvar až na to, kde jsou rozdělené pilíře (monolit: díly v přímce jsou jeden sloup). */
function stejnyTvar(a: NavrhMostu, b: NavrhMostu): boolean {
  return tvar(zjemniPilire(a, b)) === tvar(zjemniPilire(b, a));
}

interface Rada {
  prvek: IdPrvku;
  /** Body řady dílů v přímce za sebou; samotný prut má dva. */
  body: Bod[];
}

/**
 * Tahy, kterými hráč most nakreslí: nejdřív mostovka, pak pilíře, pak ostatní pruty v pořadí
 * vzoru. S `rady` se díly mostovky a pilíře, které na sebe navazují v přímce, spojí do jedné řady
 * (jeden dlouhý tah), jinak je každý prut vlastní tah mezi svými konci.
 */
function radyVzoru(vzor: NavrhMostu, rady: boolean, pilireDriv = false): Rada[] {
  const st = new Map(vzor.stycniky.map((s) => [s.id, s]));
  const prvni = pilireDriv ? "pilir" : "mostovka";
  const skupina = (p: PrutNavrhu): number => (KATALOG[p.prvek].druh === prvni ? 0 : KATALOG[p.prvek].druh === "mostovka" || KATALOG[p.prvek].druh === "pilir" ? 1 : 2);
  const pruty = [...vzor.pruty].sort((p, q) => skupina(p) - skupina(q));
  const pouzite = new Set<number>();
  const vysledek: Rada[] = [];
  for (const p of pruty) {
    if (pouzite.has(p.id)) continue;
    pouzite.add(p.id);
    const body: Bod[] = [B(st.get(p.a)!.x, st.get(p.a)!.y), B(st.get(p.b)!.x, st.get(p.b)!.y)];
    for (let pribylo = rady && skupina(p) < 2; pribylo; ) {
      pribylo = false;
      for (const q of pruty) {
        if (pouzite.has(q.id) || q.prvek !== p.prvek) continue;
        const qa: Bod = st.get(q.a)!;
        const qb: Bod = st.get(q.b)!;
        for (const [zde, dal] of [[qa, qb], [qb, qa]] as const) {
          // Navazuje za posledním bodem řady (nebo před prvním) ve stejné přímce a směru.
          for (const naKonci of [true, false]) {
            const kraj = naKonci ? body.at(-1)! : body[0]!;
            const pred = naKonci ? body.at(-2)! : body[1]!;
            if (pouzite.has(q.id) || zde.x !== kraj.x || zde.y !== kraj.y) continue;
            const ux = kraj.x - pred.x;
            const uy = kraj.y - pred.y;
            const vx = dal.x - kraj.x;
            const vy = dal.y - kraj.y;
            if (ux * vy - uy * vx !== 0 || ux * vx + uy * vy <= 0) continue;
            if (naKonci) body.push(B(dal.x, dal.y));
            else body.unshift(B(dal.x, dal.y));
            pouzite.add(q.id);
            pribylo = true;
          }
        }
      }
    }
    vysledek.push({ prvek: p.prvek, body });
  }
  return vysledek;
}

/**
 * Nakreslí vzor tahy v editoru. Řada se táhne jedním tahem; když editor mostovku rozdělí jinak
 * než vzor (vzor má pole kratší, než je největší díl), vezme se tah zpět a mostovka se kreslí díl
 * po dílu, jak ji ukazuje obrys nápovědy. Tah začíná tam, kde začít jde (pilíř zdola); co zatím
 * nemá odkud začít, počká, až k němu most doroste.
 */
function nakresli(uroven: Uroven, vzor: NavrhMostu, rady: boolean, pilireDriv = false): { navrh: NavrhMostu; nejde: string[]; poDilech: boolean } {
  const e = new Editor(uroven, prazdnyNavrh(uroven.id));
  const nejde: string[] = [];
  let poDilech = false;
  const zapis = (r: Rada): string => `${r.prvek} ${r.body.map((b) => `${b.x},${b.y}`).join("→")}`;
  let cekaji = radyVzoru(vzor, rady, pilireDriv);
  while (cekaji.length > 0) {
    const zbyle: Rada[] = [];
    let nakresleno = false;
    for (const rada of cekaji) {
      const pilir = KATALOG[rada.prvek].druh === "pilir";
      const zdola = rada.body[0]!.y <= rada.body.at(-1)!.y ? rada.body : [...rada.body].reverse();
      const smery = pilir ? [zdola] : [rada.body, [...rada.body].reverse()];
      const body = smery.find((s) => lzeZacit(e.navrh, uroven, s[0]!));
      if (!body) {
        zbyle.push(rada);
        continue;
      }
      nakresleno = true;
      const pred = e.navrh;
      const cely = tahni(e, rada.prvek, body[0]!, body.at(-1)!);
      if (cely.duvod !== null || cely.zkraceno) {
        nejde.push(`${zapis(rada)}: ${cely.zkraceno ? "zkráceno" : cely.duvod}`);
        continue;
      }
      if (body.length === 2 || pilir) continue;
      // Řada mostovky: má styčníky tam, kde vzor? Jinak zpět a díl po dílu.
      const stycniky = new Set(e.navrh.stycniky.map((s) => `${s.x};${s.y}`));
      const prutu = e.navrh.pruty.length - pred.pruty.length;
      if (prutu === body.length - 1 && body.every((b) => stycniky.has(`${b.x};${b.y}`))) continue;
      if (e.navrh !== pred) e.zpet();
      poDilech = true;
      for (let i = 0; i + 1 < body.length; i++) {
        const dil = tahni(e, rada.prvek, body[i]!, body[i + 1]!);
        if (dil.duvod !== null || dil.zkraceno) nejde.push(`${rada.prvek} ${body[i]!.x},${body[i]!.y}→${body[i + 1]!.x},${body[i + 1]!.y}: ${dil.zkraceno ? "zkráceno" : dil.duvod}`);
      }
    }
    if (!nakresleno) {
      for (const rada of zbyle) nejde.push(`${zapis(rada)}: není odkud začít`);
      break;
    }
    cekaji = zbyle;
  }
  return { navrh: e.navrh, nejde, poDilech };
}

function zkousej(uroven: Uroven, navrh: NavrhMostu): VysledekZkousky {
  expect(zkontrolujNavrh(navrh, uroven)).toEqual([]);
  const zkouska = new Zkouska(uroven, navrh, nasadaUrovne(uroven));
  let pojistka = 0;
  while (!zkouska.hotovo) {
    zkouska.pokracuj(1);
    expect(pojistka++).toBeLessThan(200);
  }
  return zkouska.vysledek();
}

const MOSTY = ["pruchod", "rozpocet", "mistrovska"] as const;

describe("most z nápovědy jde nakreslit tahy v editoru", () => {
  it("prut po prutu (mostovka, pilíře, ostatní) vyjde přesně tvar vzoru, ve všech úrovních kampaně", () => {
    for (const uroven of kampan) {
      for (const ktery of MOSTY) {
        const vzor = RESENI[uroven.id]![ktery];
        const { navrh, nejde } = nakresli(uroven, vzor, false);
        expect(nejde, `${uroven.id} ${ktery}`).toEqual([]);
        expect(tvar(navrh), `${uroven.id} ${ktery}`).toBe(tvar(vzor));
        expect(cenaNavrhu(navrh), `${uroven.id} ${ktery}`).toBe(cenaNavrhu({ ...vzor, stycniky: vzor.stycniky.map((s) => ({ id: s.id, x: s.x, y: s.y })) }));
      }
    }
  });

  it("dlouhé řady jedním tahem: pilíř od základu po hlavu, mostovka od břehu k břehu; tvar je stejný až na dělení pilířů", () => {
    const sPiliri = new Set<string>();
    const mostovkaPoDilech: string[] = [];
    for (const uroven of kampan) {
      for (const ktery of MOSTY) {
        const vzor = RESENI[uroven.id]![ktery];
        const { navrh, nejde, poDilech } = nakresli(uroven, vzor, true);
        expect(nejde, `${uroven.id} ${ktery}`).toEqual([]);
        expect(stejnyTvar(navrh, vzor), `${uroven.id} ${ktery}`).toBe(true);
        // Dělení pilíře cenu nemění: platí se za metr.
        expect(cenaNavrhu(navrh), `${uroven.id} ${ktery}`).toBe(cenaNavrhu({ ...vzor, stycniky: vzor.stycniky.map((s) => ({ id: s.id, x: s.x, y: s.y })) }));
        if (vzor.pruty.some((p) => KATALOG[p.prvek].druh === "pilir")) {
          sPiliri.add(uroven.id);
          if (poDilech) mostovkaPoDilech.push(`${uroven.id} ${ktery}`);
        }
      }
    }
    expect([...sPiliri]).toEqual(["4-01", "4-02", "4-03", "4-04", "4-05", "6-03", "6-05", "8-01", "8-02"]);
    // V úrovních s pilíři jde mostovka jedním tahem všude, kde má vzor pole dlouhá jako největší
    // díl. Jediná výjimka je most pro mistrovskou 8-01: uprostřed má kolejiště po třech metrech
    // (ztužující příhrada) a to hráč kreslí po dílech podle obrysu.
    expect(mostovkaPoDilech).toEqual(["8-01 mistrovska"]);
  });
});

describe("4-03: most pro mistrovskou nakreslený přirozenými tahy dostane mistrovskou medaili", () => {
  const uroven = kampan.find((u) => u.id === "4-03")!;
  const vzor = RESENI["4-03"]!.mistrovska;
  const pilire = (navrh: NavrhMostu): string[] => {
    const st = new Map(navrh.stycniky.map((s) => [s.id, s]));
    return navrh.pruty.filter((p) => p.prvek === "pilir").map((p) => `${st.get(p.a)!.y}→${st.get(p.b)!.y}`);
  };

  /** Mostovka jedním tahem, pylon jedním tahem od základu do hlavy (v daném pořadí), lana z hlavy a druhé kotevní lano z 11 m. */
  function nakresliMost(pylonPrvni: boolean): Editor {
    const e = new Editor(uroven, prazdnyNavrh("4-03"));
    const mostovka = (): void => expect(tahni(e, "mostovka-ocelobeton", B(0, 0), B(60, 0))).toEqual({ zmeneno: true, duvod: null, zkraceno: false });
    const pylon = (): void => expect(tahni(e, "pilir", B(24, -10), B(24, 13))).toEqual({ zmeneno: true, duvod: null, zkraceno: false });
    for (const krok of pylonPrvni ? [pylon, mostovka] : [mostovka, pylon]) krok();
    for (const x of [0, 6, 12, 18, 30, 36, 42, 48, 54]) expect(tahni(e, "lano", B(24, 13), B(x, 0)).zmeneno, `lano do ${x} m`).toBe(true);
    // Ve výšce 11 m styčník není: lano se tam na pylon napojí a pylon se v tom místě rozdělí.
    expect(e.navrh.stycniky.some((s) => s.x === 24 && s.y === 11)).toBe(false);
    expect(tahni(e, "lano", B(24, 11), B(0, 0))).toEqual({ zmeneno: true, duvod: null, zkraceno: false });
    return e;
  }

  for (const pylonPrvni of [false, true]) {
    it(pylonPrvni ? "pylon dřív než mostovka" : "mostovka dřív než pylon", () => {
      const e = nakresliMost(pylonPrvni);
      // Pylon je s mostovkou spojený ve styčníku (24, 0) a má styčník v 11 m.
      const st = e.navrh.stycniky.find((s) => s.x === 24 && s.y === 0)!;
      const uStycniku = e.navrh.pruty.filter((p) => p.a === st.id || p.b === st.id).map((p) => KATALOG[p.prvek].druh);
      expect(uStycniku.sort()).toEqual(["mostovka", "mostovka", "pilir", "pilir"]);
      expect(pilire(e.navrh)).toEqual(pylonPrvni ? ["-10→0", "0→2", "2→11", "11→13"] : ["-10→0", "0→7", "7→11", "11→13"]);
      expect(stejnyTvar(e.navrh, vzor)).toBe(true);
      expect(cenaNavrhu(e.navrh)).toBe(cenaNavrhu(vzor));
      // Dopnutí lan (tlačítko Dopnout lana) a zkouška: medaile jako u vzoru.
      const dopnuti = dopniLana(uroven, e.navrh)!;
      expect(dopnuti.po).toBeLessThan(0.002);
      expect(e.nastavPredpetiLan(dopnuti.predpeti)).toBe(true);
      const vysledek = zkousej(uroven, e.navrh);
      expect(vysledek.medaile).toEqual({ pruchod: true, rozpocet: true, mistrovska: true });
      expect(vysledek.nejvetsiVyuziti).toBeLessThan(uroven.mistrovska!.limit);
      expect(vysledek.nejvetsiVyuziti).toBeCloseTo(0.538, 2);
    }, 120_000);
  }

  it("kde je pylon rozdělený, tady zkoušku skoro nemění: stejné medaile, stejná cena, využití do 0,001 (jinde víc, viz 8-01)", () => {
    const puvodni = zkousej(uroven, vzor);
    expect(puvodni.medaile).toEqual({ pruchod: true, rozpocet: true, mistrovska: true });
    // Tentýž most s pylonem rozděleným jinde: pod mostovkou, nad ní, a po metru celý dřík.
    // Naměřeno 0,5375 až 0,5384 proti 0,5383 (největší rozdíl 0,0008).
    for (const vysky of [[-5], [7], [3, 7], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]]) {
      let deleny = vzor;
      for (const y of vysky) deleny = napojNaPilir(deleny, B(24, y));
      expect(deleny.pruty.length, `dělení v ${vysky.join(", ")} m`).toBe(vzor.pruty.length + vysky.length);
      expect(cenaNavrhu(deleny)).toBe(cenaNavrhu(vzor));
      const vysledek = zkousej(uroven, deleny);
      expect(vysledek.medaile, `dělení v ${vysky.join(", ")} m`).toEqual(puvodni.medaile);
      expect(vysledek.neporuseny).toBe(true);
      expect(Math.abs(vysledek.nejvetsiVyuziti - puvodni.nejvetsiVyuziti), `dělení v ${vysky.join(", ")} m`).toBeLessThan(0.002);
    }
  }, 240_000);
});

/**
 * Nakreslený most s nastavením vzoru: svary, závaží a tlumiče podle místa styčníku, napínáky
 * a tlumení podle konců prutu. Tvar zůstává, jak ho nakreslil editor (pořadí, dělení pilířů).
 */
function sNastavenim(navrh: NavrhMostu, vzor: NavrhMostu): NavrhMostu {
  const misto = (n: NavrhMostu): Map<number, string> => new Map(n.stycniky.map((s) => [s.id, `${s.x};${s.y}`]));
  const klic = (m: Map<number, string>, p: PrutNavrhu): string => `${[m.get(p.a)!, m.get(p.b)!].sort().join("|")}|${p.prvek}`;
  const mistaVzoru = misto(vzor);
  const stycnikyVzoru = new Map(vzor.stycniky.map((s) => [`${s.x};${s.y}`, s]));
  const prutyVzoru = new Map(vzor.pruty.map((p) => [klic(mistaVzoru, p), p]));
  const mista = misto(navrh);
  return {
    ...navrh,
    stycniky: navrh.stycniky.map((s) => ({ ...(stycnikyVzoru.get(`${s.x};${s.y}`) ?? s), id: s.id })),
    pruty: navrh.pruty.map((p) => {
      const v = prutyVzoru.get(klic(mista, p));
      return v ? { ...v, id: p.id, a: p.a, b: p.b } : p;
    }),
  };
}

/** Rozdělí všechny svislé pilíře po `krok` metrech (jako když na ně hráč napojuje pruty). */
function rozdelPilire(navrh: NavrhMostu, krok: number): NavrhMostu {
  const st = new Map(navrh.stycniky.map((s) => [s.id, s]));
  let deleny = navrh;
  for (const p of navrh.pruty) {
    const a = st.get(p.a)!;
    const b = st.get(p.b)!;
    if (KATALOG[p.prvek].druh !== "pilir" || a.x !== b.x) continue;
    for (let y = Math.min(a.y, b.y) + krok; y < Math.max(a.y, b.y); y += krok) deleny = napojNaPilir(deleny, B(a.x, y));
  }
  return deleny;
}

describe("8-01 a 6-05: mosty autora nakreslené přirozenými tahy dopadnou jako vzor", () => {
  // Pilíř je monolit (díly v přímce jsou do sebe vetknuté a vzpěrná délka se bere za celý řetěz),
  // ale každý díl je ve výpočtu vlastní prvek: jinak rozdělený pilíř je jiná síť a výsledek se
  // o něco pohne. Recenze M20 změřila největší využití mostů autora po rozdělení pilířů navíc:
  // 4-01 až 4-05 a 6-03 do 0,003; 6-05 mistrovská 0,9227 → 0,9358 (po metru); 8-01 rozpočtová
  // 0,7609 → 0,7656 (jedno dělení levého pylonu v 6 m) a 0,7841 (oba pylony po 3 m), mistrovská
  // 0,5678 → 0,5854 (po metru; limit bonusu 0,62). Medaile se nezměnily nikde.
  //
  // V 8-01 (vlak na lanech) hýbe výsledkem už samo pořadí, v jakém hráč kreslil: tentýž tvar se
  // stejně rozdělenými pylony má jako most pro průchod 0,7636 (vzor), 0,7669 (mostovka dřív)
  // a 0,8146 (pilíře dřív); vzor s pruty nebo styčníky zapsanými v jiném pořadí 0,79 až 0,84.
  // Mez tu proto není „na tisíciny“, ale naměřený rozdíl s malou rezervou.
  const MEZ: Readonly<Record<string, number>> = { "6-05": 0.002, "8-01": 0.06 };
  const zkouskyVzoru = new Map<string, VysledekZkousky>();
  const vysledekVzoru = (uroven: Uroven, ktery: (typeof MOSTY)[number]): VysledekZkousky => {
    const klic = `${uroven.id} ${ktery}`;
    if (!zkouskyVzoru.has(klic)) zkouskyVzoru.set(klic, zkousej(uroven, RESENI[uroven.id]![ktery]));
    return zkouskyVzoru.get(klic)!;
  };

  for (const id of ["6-05", "8-01"]) {
    it(`${id}: mostovka dřív i pilíře dřív, stejné medaile jako vzor a využití nejvýš o ${MEZ[id]} jinde`, () => {
      const uroven = kampan.find((u) => u.id === id)!;
      for (const ktery of MOSTY) {
        const vzor = RESENI[id]![ktery];
        const ocekavany = vysledekVzoru(uroven, ktery);
        for (const pilireDriv of [false, true]) {
          const popis = `${id} ${ktery}, ${pilireDriv ? "pilíře dřív" : "mostovka dřív"}`;
          const { navrh, nejde } = nakresli(uroven, vzor, true, pilireDriv);
          expect(nejde, popis).toEqual([]);
          expect(stejnyTvar(navrh, vzor), popis).toBe(true);
          const most = sNastavenim(navrh, vzor);
          expect(cenaNavrhu(most), popis).toBe(cenaNavrhu(vzor));
          const vysledek = zkousej(uroven, most);
          expect(vysledek.medaile, popis).toEqual(ocekavany.medaile);
          expect(vysledek.neporuseny, popis).toBe(ocekavany.neporuseny);
          expect(Math.abs(vysledek.nejvetsiVyuziti - ocekavany.nejvetsiVyuziti), popis).toBeLessThan(MEZ[id]!);
        }
      }
    }, 480_000);
  }

  it("pilíře rozdělené navíc medaile mostů autora nevezmou; největší využití se pohne nejvýš o 0,03", () => {
    for (const [id, ktery, krok] of [
      ["6-05", "mistrovska", 1],
      ["8-01", "rozpocet", 3],
      ["8-01", "mistrovska", 1],
    ] as const) {
      const uroven = kampan.find((u) => u.id === id)!;
      const vzor = RESENI[id]![ktery];
      const ocekavany = vysledekVzoru(uroven, ktery);
      const deleny = rozdelPilire(vzor, krok);
      expect(deleny.pruty.length, `${id} ${ktery}`).toBeGreaterThan(vzor.pruty.length);
      expect(cenaNavrhu(deleny)).toBe(cenaNavrhu(vzor));
      const vysledek = zkousej(uroven, deleny);
      expect(vysledek.medaile, `${id} ${ktery} po ${krok} m`).toEqual(ocekavany.medaile);
      expect(vysledek.neporuseny, `${id} ${ktery} po ${krok} m`).toBe(true);
      expect(Math.abs(vysledek.nejvetsiVyuziti - ocekavany.nejvetsiVyuziti), `${id} ${ktery} po ${krok} m`).toBeLessThan(0.03);
    }
  }, 240_000);
});
