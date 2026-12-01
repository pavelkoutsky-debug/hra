// Kde ušetřit: odhad, které pruty mostu nad rozpočtem jdou vyměnit za levnější prvek, a které
// pruty stojí nejvíc. Bez prohlížeče.
//
// Po zkoušce zná hra obálku namáhání každého prutu. Prut, který má velkou rezervu, unese totéž
// i ze slabšího a levnějšího prvku: těžký trám jako lehký, těžký profil jako lehký. Tady se
// počítá jen odhad z naměřených sil a z poměru únosností starého a nového prvku. Výměna síly
// v mostě přerozdělí (měkčí prut nese míň, sousedé víc) a lehčí most se pod provozem chová
// jinak, takže o mostě rozhodne až další zkouška: hra nesmí tvrdit, že most po výměně projde.
//
// Podpěry z mostovky mimo cestu sem nepatří: ty hra nabízí vyměnit i bez zkoušky
// (`vymenaMostovky` v `src/data/mezery.ts`). Mostovka je proti trámu tak těžká a silná, že by
// odhad z jejích sil výměnu skoro nikdy nedovolil, ačkoli mostu většinou uleví.

import { cenaNavrhu, cenaPrutu } from "../data/cena";
import { KATALOG, vlastnostiPrutu, type IdPrvku, type VlastnostiPrutu } from "../data/katalog";
import { mostovkaMimoCestu } from "../data/mezery";
import type { NavrhMostu } from "../data/navrh";
import type { Uroven } from "../data/uroven";
import { ZPUSOB_OHYB, ZPUSOB_SMYK, ZPUSOB_TAH, ZPUSOB_TLAK, ZPUSOB_VZPER } from "../jadro/namahani";
import type { ObalkaPrutu } from "./protokol";
import { sestavMost } from "./stavba";

/**
 * Největší odhad využití po výměně, se kterým se prut ještě vymění. Rezerva pětiny kryje to, co
 * odhad neumí: přerozdělení sil v mostě a namáhání ve chvílích, které obálka nezaznamenala.
 */
export const REZERVA_ZLEVNENI = 0.8;

/**
 * Přísnější mez pro prut s tuhým koncem (svar, vetknutí). Ve svařeném rámu je ohyb hlavní cesta
 * sil a moment ve styčníku si pruty dělí podle tuhosti: lehčí prut rám změkčí, most se pod
 * provozem prohne a rozhoupe víc a ohyb pak vyjde větší, než kolik odhad ze sil jednoho prutu
 * čeká (na zkoušených rámech až o třetinu). S mezí 0,8 skončil vyměněný prut na 99 %, s 0,6
 * nejvýš na 71 %.
 */
export const REZERVA_VE_SVARU = 0.6;

/** Co odhad z obálky prutu čte. */
export type NamahaniPrutu = Pick<ObalkaPrutu, "vyuziti" | "zpusob" | "osova" | "moment" | "tlak">;

/** Únosnost v tlaku podle Rankina: rozdrcení a vybočení dohromady, jako v posudku jádra. */
function unosnostVTlaku(v: VlastnostiPrutu, vzperna: number): number {
  const kriticka = vzperna > 0 ? (Math.PI * Math.PI * v.EI) / (vzperna * vzperna) : Infinity;
  return 1 / (1 / v.unosnost.tlak + 1 / kriticka);
}

/**
 * Odhad největšího využití prutu, kdyby byl z prvku `novy` místo `stary`, ze sil, které na něm
 * zkouška naměřila. Bere se nejhorší ze čtyř pohledů:
 * - naměřené využití krát poměr únosností v tom, co rozhodovalo (tah, tlak se vzpěrem, ohyb, smyk),
 * - osová síla a moment z chvíle největšího využití posouzené na novém prvku stejně jako
 *   v jádře (tlak se vzpěrem podle Rankina, ohyb zvětšený tlakem),
 * - největší tlak za celou zkoušku na vzpěr nového prvku (prut, kterému rozhodoval tah, mohl
 *   být jindy tlačený),
 * - smyk: posouvající síla nebyla větší než využití krát únosnost starého prvku.
 * `vzperna` je vzpěrná délka prutu v metrech (výměna prvku ji nemění). `kloubovy`: prut má na
 * obou koncích kloub (není ve svaru), takže ho ohýbá jen jeho vlastní váha a setrvačnost; lehčí
 * prvek se pak ohýbá úměrně míň a moment se přepočte poměrem hmotností.
 */
export function odhadVyuzitiPoVymene(stary: VlastnostiPrutu, novy: VlastnostiPrutu, vzperna: number, o: NamahaniPrutu, kloubovy = false): number {
  const tlakStary = unosnostVTlaku(stary, vzperna);
  const tlakNovy = unosnostVTlaku(novy, vzperna);
  let pomer = 1;
  if (o.zpusob === ZPUSOB_TAH) pomer = stary.unosnost.tah / novy.unosnost.tah;
  else if (o.zpusob === ZPUSOB_TLAK || o.zpusob === ZPUSOB_VZPER) pomer = tlakStary / tlakNovy;
  else if (o.zpusob === ZPUSOB_OHYB) pomer = stary.unosnost.moment / novy.unosnost.moment;
  else if (o.zpusob === ZPUSOB_SMYK) pomer = stary.unosnost.smyk / novy.unosnost.smyk;
  let odhad = o.vyuziti * pomer;

  // Síly z chvíle největšího využití na novém prvku.
  let osovy: number;
  let zvetseni = 1;
  if (o.osova >= 0) osovy = o.osova / novy.unosnost.tah;
  else {
    const kriticka = vzperna > 0 ? (Math.PI * Math.PI * novy.EI) / (vzperna * vzperna) : Infinity;
    const podilVzperu = -o.osova / kriticka;
    osovy = -o.osova / novy.unosnost.tlak + podilVzperu;
    // Těsně u kritické síly by zvětšení momentu rostlo do nekonečna; takový prut se nevymění tak jako tak.
    zvetseni = podilVzperu < 0.9 ? 1 / (1 - podilVzperu) : 10;
  }
  const lehci = kloubovy && stary.hmotnostNaMetr > 0 ? Math.min(1, novy.hmotnostNaMetr / stary.hmotnostNaMetr) : 1;
  odhad = Math.max(odhad, osovy + (Math.abs(o.moment) * lehci * zvetseni) / novy.unosnost.moment);
  odhad = Math.max(odhad, o.tlak / tlakNovy);
  odhad = Math.max(odhad, (o.vyuziti * stary.unosnost.smyk) / novy.unosnost.smyk);
  return odhad;
}

/** Jedna výměna: prut návrhu (id), nový prvek, kolik korun ušetří a odhad využití po ní. */
export interface VymenaPrutu {
  prut: number;
  prvek: IdPrvku;
  usetri: number;
  odhad: number;
}

/** Co zlevnění udělá. */
export interface Zlevneni {
  /** Výměny v pořadí od nejjistější; žádná není prázdná nabídka (pak je výsledek null). */
  vymeny: VymenaPrutu[];
  /** O kolik korun most zlevní, když se provedou všechny, a kolik pak bude stát. */
  usetri: number;
  cena: number;
  /** Vejde se pak most do rozpočtu úrovně? */
  vRozpoctu: boolean;
}

/** Cena prvku za metr; prvek s cenou za kus se nevyměňuje. */
function cenaZaMetr(id: IdPrvku): number {
  const c = KATALOG[id].cena;
  return "zaMetr" in c ? c.zaMetr : Number.POSITIVE_INFINITY;
}

/** Délky prutů návrhu v metrech, v pořadí návrhu. */
function delkyPrutu(navrh: NavrhMostu): number[] {
  const podleId = new Map(navrh.stycniky.map((s) => [s.id, s]));
  return navrh.pruty.map((p) => {
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    return a && b ? Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)) : 0;
  });
}

/**
 * Zlevnění mostu nad rozpočtem podle obálky zkoušky téhož návrhu (`obalka` v pořadí prutů
 * návrhu): obyčejné pruty (dřevo, ocel) se vymění za nejlevnější obyčejný prut úrovně, se
 * kterým odhad využití vyjde nejvýš `REZERVA_ZLEVNENI` (prut s tuhým koncem nejvýš
 * `REZERVA_VE_SVARU`). Vyměňuje se od prutů s největší rezervou a jen tolik, aby se most do
 * rozpočtu vešel: každá výměna je odhad a čím míň jich je, tím spíš další zkouška dopadne
 * stejně. Když nestačí ani všechny, provedou se všechny (`vRozpoctu` je pak false). Mostovka,
 * lana, pilíře, písty a tlumiče se nemění.
 *
 * V jednom tuhém styčníku (svar, vetknutí) se najednou změní nejvýš jeden prut. Odhad počítá
 * každý prut zvlášť, jako by ostatní zůstaly; ve svařeném rámu to neplatí, protože pruty jednoho
 * styčníku si ohyb dělí. Vyměnit je všechny naráz rám změkčí tak, že se při další zkoušce
 * poláme (svařené vzpínadlo z těžkého trámu, čtyři pruty naráz: osm porušení). Zbytek počká na
 * další kolo: nová zkouška dá nová čísla a tlačítko se nabídne znovu.
 *
 * Null, když most nad rozpočtem není, nic vyměnit nejde, obálka k návrhu nepatří, nebo se most
 * zvedá (stejně jako u výměny mostovky: rameno za opěrou a jeho váha tam bývají záměr). Jestli
 * výměnu dovolí pravidla úrovně, tady se neřeší: to zkouší editor prut po prutu.
 */
export function navrhniZlevneni(navrh: NavrhMostu, uroven: Uroven, obalka: readonly NamahaniPrutu[]): Zlevneni | null {
  if (uroven.pohyb || uroven.rozpocet === null || obalka.length !== navrh.pruty.length) return null;
  const pred = cenaNavrhu(navrh);
  if (pred <= uroven.rozpocet) return null;
  const vzperne = new Map<number, number>();
  /**
   * Tuhé styčníky každého prutu (id styčníku návrhu), tedy konce ve svaru nebo vetknutí: tam do
   * prutu vnášejí ohyb i sousedé. Prut bez záznamu má na obou koncích kloub.
   */
  const tuheKonce = new Map<number, number[]>();
  try {
    const prvky = sestavMost(uroven, navrh).popis.prvky;
    prvky.forEach((p, e) => {
      if (p.prut === undefined) return;
      if (p.vzpernaDelka !== undefined) vzperne.set(p.prut, p.vzpernaDelka);
      const prut = navrh.pruty[p.prut];
      if (!prut) return;
      // Díly téhož prutu jdou za sebou a jsou spojené tuze: konce prutu jsou první a poslední díl.
      const tuhyA = prvky[e - 1]?.prut !== p.prut && p.kloubA !== true;
      const tuhyB = prvky[e + 1]?.prut !== p.prut && p.kloubB !== true;
      if (!tuhyA && !tuhyB) return;
      const konce = tuheKonce.get(p.prut) ?? [];
      if (tuhyA) konce.push(prut.a);
      if (tuhyB) konce.push(prut.b);
      tuheKonce.set(p.prut, konce);
    });
  } catch {
    return null;
  }
  const delky = delkyPrutu(navrh);
  const levne = uroven.povolenePrvky
    .filter((id) => KATALOG[id].druh === "prut" && KATALOG[id].hotovo && Number.isFinite(cenaZaMetr(id)))
    .sort((a, b) => cenaZaMetr(a) - cenaZaMetr(b));

  const mozne: (VymenaPrutu & { poradi: number; tuhe: readonly number[] })[] = [];
  navrh.pruty.forEach((prut, poradi) => {
    if (KATALOG[prut.prvek].druh !== "prut") return;
    const o = obalka[poradi]!;
    const delka = delky[poradi]!;
    const stary = vlastnostiPrutu(prut.prvek, uroven.sirkaMostovky);
    if (!stary || !(delka > 0) || !(o.vyuziti < 1)) return;
    const vzperna = vzperne.get(poradi) ?? delka;
    // Od nejlevnějšího: první prvek, se kterým odhad vyjde s rezervou.
    for (const prvek of levne) {
      if (!(cenaZaMetr(prvek) < cenaZaMetr(prut.prvek))) break;
      if (KATALOG[prvek].nejvetsiDelka < delka - 1e-9) continue;
      const novy = vlastnostiPrutu(prvek, uroven.sirkaMostovky);
      if (!novy) continue;
      const tuhe = tuheKonce.get(poradi) ?? [];
      const odhad = odhadVyuzitiPoVymene(stary, novy, vzperna, o, tuhe.length === 0);
      if (!(odhad <= (tuhe.length === 0 ? REZERVA_ZLEVNENI : REZERVA_VE_SVARU))) continue;
      mozne.push({ prut: prut.id, prvek, usetri: cenaPrutu(prut.prvek, delka) - cenaPrutu(prvek, delka), odhad, poradi, tuhe });
      break;
    }
  });
  if (mozne.length === 0) return null;
  // Nejdřív pruty s největší rezervou; při shodě ten, který ušetří víc.
  mozne.sort((a, b) => a.odhad - b.odhad || b.usetri - a.usetri || a.poradi - b.poradi);

  const vymeny: VymenaPrutu[] = [];
  /** Tuhé styčníky, ve kterých se už v tomhle kole jeden prut mění. */
  const zmeneneStycniky = new Set<number>();
  let po = navrh;
  let cena = pred;
  for (const { poradi: _poradi, tuhe, ...vymena } of mozne) {
    if (cena <= uroven.rozpocet) break;
    if (tuhe.some((st) => zmeneneStycniky.has(st))) continue;
    for (const st of tuhe) zmeneneStycniky.add(st);
    vymeny.push(vymena);
    po = { ...po, pruty: po.pruty.map((p) => (p.id === vymena.prut ? { id: p.id, a: p.a, b: p.b, prvek: vymena.prvek } : p)) };
    cena = cenaNavrhu(po);
  }
  return { vymeny, usetri: pred - cena, cena, vRozpoctu: cena <= uroven.rozpocet };
}

/** Prut, u kterého výkres ukáže cenovku: id, pořadí v návrhu a cena v korunách. */
export interface DrahyPrut {
  prut: number;
  poradi: number;
  cena: number;
}

/**
 * Nejdražší pruty mostu, u kterých jde ušetřit, od nejdražšího, nejvýš `nejvic`: obyčejné pruty
 * (dřevo, ocel: jdou vyměnit za levnější, nebo ubrat) a mostovka mimo cestu (tu hra nabízí
 * vyměnit). Mostovku na cestě most mít musí a pilíř, lano, píst ani tlumič levnější obdobu
 * nemají: cenovka na dílech pylonu vedle rady „uber pruty“ ukazovala na to, co ubrat nejde.
 * Při shodě ceny dřív nakreslený prut; když takový prut most nemá, nevrací nic.
 */
export function nejdrazsiPruty(navrh: NavrhMostu, uroven: Uroven, nejvic = 3): DrahyPrut[] {
  const delky = delkyPrutu(navrh);
  const mimoCestu = mostovkaMimoCestu(navrh, uroven);
  const lzeUsetrit = (p: NavrhMostu["pruty"][number]): boolean => {
    const druh = KATALOG[p.prvek].druh;
    return druh === "prut" || (druh === "mostovka" && mimoCestu.has(p.id));
  };
  return navrh.pruty
    .map((p, poradi) => ({ prut: p.id, poradi, cena: Math.round(cenaPrutu(p.prvek, delky[poradi]!)), lze: lzeUsetrit(p) }))
    .filter((p) => p.lze && p.cena > 0)
    .sort((a, b) => b.cena - a.cena || a.poradi - b.poradi)
    .slice(0, nejvic)
    .map(({ prut, poradi, cena }) => ({ prut, poradi, cena }));
}
