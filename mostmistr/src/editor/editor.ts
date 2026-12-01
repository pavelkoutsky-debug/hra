// Stav stavebního režimu: návrh, výběr, zvolený prvek, historie úprav a rozdělaný tah myší.
// Neví nic o plátně ani o prohlížeči; dostává body ve světových souřadnicích a hlásí změny.

import type { Bod } from "../data/geometrie";
import {
  KATALOG,
  KROK_ZAVAZI,
  LADENY_TLUMIC,
  PIST,
  PREDPETI_LANA,
  STUPNE_TLUMENI,
  nejvetsiZdvih,
  predpetiZeZkraceni,
  zdvihPistu,
  zkraceniLana,
  type IdPrvku,
} from "../data/katalog";
import { otoceniKridla, zkontrolujNavrh, type DruhProblemu, type NavrhMostu, type PrutNavrhu, type TlumicStycniku } from "../data/navrh";
import { konecTahuMostovky } from "../data/mezery";
import type { Uroven } from "../data/uroven";
import { duvodProtiPosunu, duvodProtiPosunuSkupiny, duvodProtiPrutu, duvodProtiTahu, jeVPodpore, lzeZacit } from "./pravidla";
import {
  nastavLadenyTlumic,
  nastavPredpeti,
  nastavSvar,
  nastavTlumeni,
  nastavZamek,
  nastavZavazi,
  nastavZdvih,
  posunNapojeneStycniky,
  posunNapojenyStycnik,
  pilirV,
  pridejNapojenyPrut,
  spojNaOse,
  prutMezi,
  prutyPresBod,
  slucPrimeDily,
  smaz,
  stycnikV,
  zmenPrvekKdeSmi,
  zrcadli,
} from "./upravy";

/** Jak daleko od styčníku nebo prutu se ještě počítá kliknutí na něj, v metrech. */
const DOSAH_STYCNIKU = 0.38;
const DOSAH_PRUTU = 0.28;
/** Nejvíc kroků, o které se lze vrátit. */
const DELKA_HISTORIE = 200;
/**
 * Z jaké největší vzdálenosti kurzoru (metry) styčník, kotva nebo dřík pilíře přetáhne konec
 * tahu z bodu rastru, kde by skončit mohl (`#konecTahu`). Míň než metr: každý bod rastru musí
 * zůstat dosažitelný, i ten hned vedle styčníku a i tam, kde je metr na obrazovce jen pár pixelů.
 */
const PRITAH_KONCE = 0.75;

/** Rozdělaný tah myší. */
export type Tah =
  /**
   * Kreslení prutu z bodu `od`; `duvod` říká, proč by nešel položit. `dilu` je počet dílů,
   * na které se tah rozdělí, když je delší, než prvek dovoluje, a `deleni` místa nových
   * styčníků jako podíl délky tahu (u dvou stejných dílů [0,5]). `zkraceno`: tah mostovky vyjel
   * za konec trasy a končí na něm (`konecTahuMostovky`). `napojeni`: body tahu, ve kterých se
   * napojí na pilíř (leží uvnitř jeho dílu a ten se tam rozdělí); výkres je při tažení označí.
   */
  | { druh: "prut"; od: Bod; k: Bod; duvod: DruhProblemu | null; dilu?: number; deleni?: number[]; zkraceno?: boolean; napojeni?: Bod[] }
  /**
   * Posun styčníku tažením (`od` a `k` jsou body rastru). Se `skupinou` se posouvá celý výběr:
   * všechny styčníky ve `skupina` o stejný kus jako tažený styčník (ten v ní být nemusí, když
   * stojí v podpoře). `napojeni`: kde posunutý styčník skončí uvnitř dílu pilíře a napojí se na něj.
   */
  | { druh: "posun"; stycnik: number; od: Bod; k: Bod; duvod: DruhProblemu | null; skupina?: readonly number[]; napojeni?: Bod[] }
  /** Výběr obdélníkem; `od` a `k` jsou nezaokrouhlené body světa. */
  | { druh: "obdelnik"; od: Bod; k: Bod };

function naRastr(bod: Bod): Bod {
  return { x: Math.round(bod.x), y: Math.round(bod.y) };
}

function vzdalenostOdUsecky(p: Bod, a: Bod, b: Bod): number {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const delka2 = ux * ux + uy * uy;
  let t = delka2 > 0 ? ((p.x - a.x) * ux + (p.y - a.y) * uy) / delka2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * ux), p.y - (a.y + t * uy));
}

/** Frekvence laděného tlumiče zaokrouhlená na krok ladění a omezená na vyrobitelný rozsah. */
function frekvenceTlumice(frekvence: number): number {
  const krok = LADENY_TLUMIC.krokFrekvence;
  const zaokrouhlena = Math.round(frekvence / krok) * krok;
  const omezena = Math.max(LADENY_TLUMIC.nejmensiFrekvence, Math.min(LADENY_TLUMIC.nejvetsiFrekvence, zaokrouhlena));
  // Zápis na setiny, aby opakované krokování nehromadilo zaokrouhlovací chyby.
  return Math.round(omezena * 100) / 100;
}

/** Výkres odložený stranou: návrh a historie kroků (`Editor.odloz`, `Editor.vrat`). */
export interface OdlozenyVykres {
  readonly navrh: NavrhMostu;
  readonly zpet: readonly NavrhMostu[];
  readonly znovu: readonly NavrhMostu[];
}

export class Editor {
  readonly uroven: Uroven;
  /** Prvek, kterým se kreslí. */
  prvek: IdPrvku;
  readonly vybranePruty = new Set<number>();
  /**
   * Výběr vznikl sám (právě nakreslené lano, lano zvolené nástrojem Napínák) a slouží jen
   * k nastavení napínáku. Volba prvku ani zrcadlení se jím neřídí: hráč, který po nakreslení
   * nosného lana sáhne v paletě po závěsech, tím nosné lano nepřepisuje.
   */
  #vyberKNastaveni = false;
  readonly vybraneStycniky = new Set<number>();
  tah: Tah | null = null;
  /** Proč se poslední pokus o úpravu nepovedl; hra to ukáže hráči. */
  posledniDuvod: DruhProblemu | null = null;
  /**
   * Čím se návrh naposledy změnil („prut“, „smazani“, „zpet“…) a u nového prutu i čím a odkud
   * kam vede. Slouží deníku hraní; na chování editoru nemá vliv.
   */
  posledniAkce = "";
  posledniPrut: { prvek: IdPrvku; od: Bod; k: Bod; dilu?: number; zkraceno?: boolean; napojeno?: number } | null = null;
  /**
   * Proč poslední tah při kreslení nezačal prut a nic se nestalo: začal na prutu mimo styčník
   * (`na-prutu`: uprostřed prutu styčník není; jen pilíř jde napojit kdekoli), nebo v prázdnu.
   * Null, když tah prut začal, když se nekreslilo a když rámeček něco vybral (hráč vybíral).
   * Hra podle toho hráči řekne, odkud táhnout.
   */
  posledniMimo: "na-prutu" | "v-prazdnu" | null = null;
  /** U posunu: kolik styčníků se pohnulo, o kolik metrů a jak (tažením, klávesou). Pro deník. */
  posledniPosun: { stycniku: number; dx: number; dy: number; jak: "tah" | "klavesa"; zPodpory?: boolean } | null = null;

  #navrh: NavrhMostu;
  readonly #zpet: NavrhMostu[] = [];
  readonly #znovu: NavrhMostu[] = [];
  readonly #poZmene: () => void;
  /** Bod stisku a to, na co se kliklo; rozhodne se až podle toho, jestli se myš pohne. */
  #stisk: { bod: Bod; stycnik: number | null; prut: number | null; znacka: number | null; pridat: boolean; kreslil: boolean } | null = null;

  constructor(uroven: Uroven, navrh: NavrhMostu, poZmene: () => void = () => {}) {
    this.uroven = uroven;
    this.#navrh = navrh;
    this.#poZmene = poZmene;
    this.prvek = uroven.povolenePrvky[0] ?? "mostovka-drevo";
  }

  get navrh(): NavrhMostu {
    return this.#navrh;
  }

  get lzeZpet(): boolean {
    return this.#zpet.length > 0;
  }

  get lzeZnovu(): boolean {
    return this.#znovu.length > 0;
  }

  /** Nahradí návrh novým a zapíše krok do historie. Stejný návrh nic nezmění. `akce` říká čím. */
  #zmen(novy: NavrhMostu, akce: string): boolean {
    if (novy === this.#navrh) return false;
    this.posledniAkce = akce;
    if (akce !== "prut") this.posledniPrut = null;
    if (akce !== "posun") this.posledniPosun = null;
    this.#zpet.push(this.#navrh);
    if (this.#zpet.length > DELKA_HISTORIE) this.#zpet.shift();
    this.#znovu.length = 0;
    this.#navrh = novy;
    this.#ocistiVyber();
    this.#poZmene();
    return true;
  }

  /**
   * Tah delší, než prvek dovoluje, rozdělí na nejmenší počet dílů, jejichž konce padnou na
   * rastr, a to co nejstejnějších: dvanáct metrů mostovky jsou dva šestimetrové díly, pět metrů
   * čtyřmetrové mostovky díl tří a dvoumetrový (ne pět metrových). Jen u mostovky a pilíře, kde
   * řada dílů za sebou dává smysl; u vzpěry by nový kloub uprostřed překvapil.
   * Vrací návrh s díly; `duvod`, když některý díl porušuje pravidla; null, když dělení nejde.
   * Dělí se tah prvkem v ruce do návrhu na výkresu; zrcadlení si říká o jiný návrh a prvek.
   */
  #rozdelNaDily(
    od: Bod,
    k: Bod,
    doNavrhu: NavrhMostu = this.#navrh,
    prvek: IdPrvku = this.prvek,
  ): { navrh: NavrhMostu; dilu: number; deleni: number[]; styky: Bod[] } | { duvod: DruhProblemu } | null {
    const polozka = KATALOG[prvek];
    if (polozka.druh !== "mostovka" && polozka.druh !== "pilir") return null;
    const dx = k.x - od.x;
    const dy = k.y - od.y;
    const delka = Math.hypot(dx, dy);
    // Nejkratší díl, jehož konce leží na rastru: tah má takových kroků tolik, kolik je
    // největší společný dělitel jeho průmětů.
    let kroku = Math.abs(dx);
    for (let zbytek = Math.abs(dy); zbytek !== 0; ) [kroku, zbytek] = [zbytek, kroku % zbytek];
    if (!(kroku >= 1) || !Number.isInteger(kroku)) return null;
    const nejvicKroku = Math.floor(polozka.nejvetsiDelka / (delka / kroku) + 1e-9);
    if (nejvicKroku < 1) return null;
    // Kde tah vede přes styčník návrhu, kotvu nebo (mostovka) přes konec trasy, musí mít styčník:
    // díl přes kraj břehu by provoz nenesl (nese jen mostovka s oběma konci na trase) a styčníku,
    // kterým jen prochází, by se nedotkl, i když to na výkresu vypadá spojené. Tah se tam rozdělí
    // a každý úsek pak na co nejstejnější díly.
    const zlomy = [0, ...this.#povinneStycniky(od, k, kroku, doNavrhu, prvek), kroku];
    const useky: number[] = [];
    for (let i = 1; i < zlomy.length; i++) {
      const krokuUseku = zlomy[i]! - zlomy[i - 1]!;
      const dilu = Math.ceil(krokuUseku / nejvicKroku);
      // Delší díly napřed: 5 kroků na dva díly jsou 3 + 2.
      for (let j = 0; j < dilu; j++) useky.push(Math.floor(krokuUseku / dilu) + (j < krokuUseku % dilu ? 1 : 0));
    }
    const dilu = useky.length;
    if (dilu < 2 || dilu > 40) return null;
    let navrh = doNavrhu;
    const deleni: number[] = [];
    // Místa dělení v celých krocích rastru (podíl délky krát délka nevyjde vždy na celé číslo).
    const styky: Bod[] = [];
    let hotovo = 0;
    for (let i = 0; i < dilu; i++) {
      const a = { x: od.x + (dx / kroku) * hotovo, y: od.y + (dy / kroku) * hotovo };
      hotovo += useky[i]!;
      const b = { x: od.x + (dx / kroku) * hotovo, y: od.y + (dy / kroku) * hotovo };
      const duvod = duvodProtiTahu(navrh, this.uroven, a, b, prvek);
      if (duvod) return { duvod };
      navrh = pridejNapojenyPrut(navrh, a, b, prvek);
      if (i < dilu - 1) {
        deleni.push(hotovo / kroku);
        styky.push(b);
      }
    }
    return { navrh, dilu, deleni, styky };
  }

  /** Vede tah mostovky nebo pilíře přes místo, kde musí mít styčník (`#povinneStycniky`)? */
  #vedePresStycnik(od: Bod, k: Bod, navrh: NavrhMostu = this.#navrh, prvek: IdPrvku = this.prvek): boolean {
    let kroku = Math.abs(k.x - od.x);
    for (let zbytek = Math.abs(k.y - od.y); zbytek !== 0; ) [kroku, zbytek] = [zbytek, kroku % zbytek];
    return kroku >= 2 && Number.isInteger(kroku) && this.#povinneStycniky(od, k, kroku, navrh, prvek).length > 0;
  }

  /**
   * Kroky tahu mostovky nebo pilíře (0 až `kroku`, bez krajů), ve kterých musí být styčník:
   * - styčníky návrhu, které na tahu leží (pylon tažený jedním tahem přes hotovou mostovku se
   *   s ní spojí; hlášení hráče z 4-03),
   * - kotvy úrovně, u mostovky konce tras, u pilíře základy,
   * - místa, kde tah kříží díl pilíře uvnitř (mostovka tažená přes hotový pylon; pilíř se tam
   *   rozdělí, `napojNaPilir`).
   * Seřazené; u jiných prvků žádné. Vynechává místa, kde by pravidlo díl odmítlo, takže tah
   * přes ně vede dál vcelku: kotvy vyhrazené jinému druhu prutu (lano, tlumič) a u mostovky
   * paty pilířů na základech (do základu smí jen pilíř).
   */
  #povinneStycniky(od: Bod, k: Bod, kroku: number, navrh: NavrhMostu, prvek: IdPrvku): number[] {
    const druh = KATALOG[prvek].druh;
    if (druh !== "mostovka" && druh !== "pilir") return [];
    const dx = (k.x - od.x) / kroku;
    const dy = (k.y - od.y) / kroku;
    const vMiste = (seznam: readonly Bod[], b: Bod): boolean => seznam.some((x) => x.x === b.x && x.y === b.y);
    const vyhrazene = this.uroven.kotvy.filter((kotva) => kotva.jen !== undefined && kotva.jen !== null);
    const body: Bod[] = this.uroven.kotvy.filter((kotva) => kotva.jen === undefined || kotva.jen === null);
    if (druh === "mostovka") for (const t of this.uroven.trasy) body.push(t.zacatek, t.konec);
    else body.push(...this.uroven.zaklady);
    for (const s of navrh.stycniky) {
      if (vMiste(vyhrazene, s)) continue;
      if (druh === "mostovka" && vMiste(this.uroven.zaklady, s) && !vMiste(this.uroven.kotvy, s)) continue;
      body.push(s);
    }
    const kroky = new Set<number>();
    for (const b of body) {
      // Na tahu leží, jen když padne přesně na některý krok (styčníky jsou na rastru).
      const i = dx !== 0 ? (b.x - od.x) / dx : (b.y - od.y) / dy;
      if (!Number.isInteger(i) || i <= 0 || i >= kroku) continue;
      if (od.x + dx * i === b.x && od.y + dy * i === b.y) kroky.add(i);
    }
    // Díly pilířů, které tah kříží (ne ty, po kterých vede: ty se dělí jen ve svých styčnících).
    if (navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pilir")) {
      for (let i = 1; i < kroku; i++) {
        if (!kroky.has(i) && pilirV(navrh, { x: od.x + dx * i, y: od.y + dy * i }, { x: dx, y: dy })) kroky.add(i);
      }
    }
    return [...kroky].sort((p, q) => p - q);
  }

  /**
   * Body, ve kterých se úprava napojí na pilíř: dnes leží uvnitř jeho dílu a v návrhu `po` úpravě
   * je v nich pilíř rozdělený. Pro značky při tažení a pro deník.
   */
  #mistaNapojeni(body: readonly Bod[], po: NavrhMostu): Bod[] {
    if (po === this.#navrh || !this.#navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pilir")) return [];
    return body.filter((b) => pilirV(this.#navrh, b) !== undefined && pilirV(po, b) === undefined);
  }

  /** Z výběru vyřadí to, co v návrhu už není. */
  #ocistiVyber(): void {
    const pruty = new Set(this.#navrh.pruty.map((p) => p.id));
    const stycniky = new Set(this.#navrh.stycniky.map((s) => s.id));
    for (const id of this.vybranePruty) if (!pruty.has(id)) this.vybranePruty.delete(id);
    for (const id of this.vybraneStycniky) if (!stycniky.has(id)) this.vybraneStycniky.delete(id);
  }

  /** Nahradí celý návrh (načtení uloženého mostu, import); jde vzít zpět. */
  nahrad(navrh: NavrhMostu): void {
    this.zrusVyber();
    this.#zmen(navrh, "import");
  }

  /**
   * Vymění celý návrh za jiný most a zapomene historii kroků. Pro přechod mezi vlastním mostem
   * a mostem z odkazu: Zpět nesmí cizí most vrátit do výkresu hráče (uložil by se jako jeho)
   * ani hráčův most do výkresu, kde je hostem.
   */
  vymen(navrh: NavrhMostu): void {
    this.zrusVyber();
    this.tah = null;
    this.#zpet.length = 0;
    this.#znovu.length = 0;
    this.posledniAkce = "import";
    this.posledniPrut = null;
    this.posledniPosun = null;
    if (navrh === this.#navrh) return;
    this.#navrh = navrh;
    this.#ocistiVyber();
    this.#poZmene();
  }

  /**
   * Výkres, jak je teď, i s historií kroků: `vrat` ho obnoví. Pro nahlédnutí na cizí most
   * z vlastní stavby (výzva z odkazu): po návratu má Zpět fungovat jako před odchodem.
   */
  odloz(): OdlozenyVykres {
    return { navrh: this.#navrh, zpet: [...this.#zpet], znovu: [...this.#znovu] };
  }

  /** Obnoví odložený výkres místo toho, co je na něm teď; nic z dneška v historii nezůstane. */
  vrat(odlozeny: OdlozenyVykres): void {
    const zmena = odlozeny.navrh !== this.#navrh;
    this.vymen(odlozeny.navrh);
    this.#zpet.push(...odlozeny.zpet);
    this.#znovu.push(...odlozeny.znovu);
    // Výměna ohlásila změnu dřív, než se historie vrátila: tlačítka Zpět a Znovu se obnoví teď.
    if (!zmena || odlozeny.zpet.length + odlozeny.znovu.length > 0) this.#poZmene();
  }

  zpet(): void {
    const predchozi = this.#zpet.pop();
    if (!predchozi) return;
    this.#znovu.push(this.#navrh);
    this.#navrh = predchozi;
    this.posledniAkce = "zpet";
    this.posledniPrut = null;
    this.posledniPosun = null;
    this.tah = null;
    this.#ocistiVyber();
    this.#poZmene();
  }

  znovu(): void {
    const dalsi = this.#znovu.pop();
    if (!dalsi) return;
    this.#zpet.push(this.#navrh);
    this.#navrh = dalsi;
    this.posledniAkce = "znovu";
    this.posledniPrut = null;
    this.posledniPosun = null;
    this.tah = null;
    this.#ocistiVyber();
    this.#poZmene();
  }

  /**
   * Styčník návrhu nejblíž bodu, pokud je v dosahu (metry; výchozí je dosah myši). `jen`
   * omezí hledání na dané styčníky.
   */
  stycnikU(bod: Bod, dosah = DOSAH_STYCNIKU, jen?: ReadonlySet<number>): number | null {
    let nejblizsi: number | null = null;
    let nejmensi = Math.max(DOSAH_STYCNIKU, dosah);
    for (const s of this.#navrh.stycniky) {
      if (jen && !jen.has(s.id)) continue;
      const d = Math.hypot(s.x - bod.x, s.y - bod.y);
      if (d <= nejmensi) {
        nejmensi = d;
        nejblizsi = s.id;
      }
    }
    return nejblizsi;
  }

  /** Prut návrhu nejblíž bodu, pokud je v dosahu. */
  prutU(bod: Bod): number | null {
    const podleId = new Map(this.#navrh.stycniky.map((s) => [s.id, s]));
    let nejblizsi: number | null = null;
    let nejmensi = DOSAH_PRUTU;
    for (const p of this.#navrh.pruty) {
      const a = podleId.get(p.a);
      const b = podleId.get(p.b);
      if (!a || !b) continue;
      const d = vzdalenostOdUsecky(bod, a, b);
      if (d <= nejmensi) {
        nejmensi = d;
        nejblizsi = p.id;
      }
    }
    return nejblizsi;
  }

  /**
   * Stisk levého tlačítka v bodě světa. `pridat` (Shift) přidává k výběru,
   * `posouvat` (Alt nebo nástroj výběru) místo kreslení táhne styčníkem,
   * `bezKresleni` (nástroj výběru) nezačne kreslit ani z kotvy, `dosah` (metry) zvětší
   * vzdálenost, ze které se ještě chytí styčník výběru (prst je širší než kurzor); ostatní
   * styčníky se chytají z běžné vzdálenosti, aby šel rámeček začít i kousek vedle mostu.
   * `znacka` je styčník, na jehož značku závaží nebo tlumiče se kliklo (hra to pozná z obrazu):
   * kliknutí bez tažení ho vybere, když pod kurzorem není styčník ani prut. Táhnout za ni nejde.
   */
  stiskni(bod: Bod, volby: { pridat?: boolean; posouvat?: boolean; bezKresleni?: boolean; dosah?: number; znacka?: number | null } = {}): void {
    this.posledniDuvod = null;
    const mriz = naRastr(bod);
    const stycnik = this.stycnikU(bod) ?? (volby.dosah ? this.stycnikU(bod, volby.dosah, this.#stycnikyVyberu()) : null);
    this.posledniMimo = null;
    const kreslil = !volby.bezKresleni && !(volby.posouvat && stycnik !== null);
    this.#stisk = { bod, stycnik, prut: stycnik === null ? this.prutU(bod) : null, znacka: volby.znacka ?? null, pridat: volby.pridat === true, kreslil };
    if (volby.posouvat && stycnik !== null) {
      const s = this.#navrh.stycniky.find((x) => x.id === stycnik)!;
      this.tah = { druh: "posun", stycnik, od: { x: s.x, y: s.y }, k: { x: s.x, y: s.y }, duvod: null };
      // Tažený styčník patří do výběru víc styčníků: táhne se celý výběr.
      const vyber = this.#stycnikyVyberu();
      if (vyber.size > 1 && vyber.has(stycnik)) this.tah.skupina = [...this.#pohyblive(vyber)];
    } else if (!volby.bezKresleni && this.#zacatekTahu(bod, this.#stisk.prut)) {
      this.tah = { druh: "prut", od: mriz, k: mriz, duvod: "prut-kratky" };
    } else {
      this.tah = { druh: "obdelnik", od: bod, k: bod };
    }
  }

  /**
   * Pohyb myši se stisknutým tlačítkem. `dosah` (metry; hra ho počítá z pixelů) je vzdálenost
   * kurzoru, ze které konec kresleného prutu chytí styčník, kotvu nebo dřík pilíře (`#konecTahu`).
   */
  tahni(bod: Bod, dosah = 0): void {
    const tah = this.tah;
    if (!tah) return;
    if (tah.druh === "prut") {
      tah.k = naRastr(bod);
      // Mostovka tažená z trasy za její konec končí na kraji břehu: dál by ji nic neneslo.
      delete tah.zkraceno;
      const zkraceny = konecTahuMostovky(this.prvek, tah.od, tah.k, this.uroven);
      let naTele = false;
      if (zkraceny) {
        tah.k = zkraceny;
        tah.zkraceno = true;
      } else {
        const konec = this.#konecTahu(tah.od, tah.k, bod, dosah);
        tah.k = konec.k;
        naTele = konec.naTele;
      }
      // Konec na těle prutu, kde styčník není, by se s prutem nespojil: tah neplatí a hráč se dozví proč.
      tah.duvod = naTele ? "konec-na-prutu" : duvodProtiTahu(this.#navrh, this.uroven, tah.od, tah.k, this.prvek);
      delete tah.dilu;
      delete tah.deleni;
      // Návrh, jaký z tahu vznikne, a místa, kde se rozdělí na díly.
      let po: NavrhMostu | null = null;
      let styky: Bod[] = [];
      // Dlouhý tah mostovky nebo pilíře se rozdělí na díly; odmítne se, jen když to nejde.
      // Tah přes styčník návrhu, kotvu nebo konec trasy se tam rozdělí, i když je krátký.
      if (tah.duvod === "prut-dlouhy" || (tah.duvod === null && this.#vedePresStycnik(tah.od, tah.k))) {
        const dily = this.#rozdelNaDily(tah.od, tah.k);
        if (dily && "navrh" in dily) {
          tah.duvod = null;
          tah.dilu = dily.dilu;
          tah.deleni = dily.deleni;
          po = dily.navrh;
          styky = dily.styky;
        } else if (dily) {
          // Rozdělit jde, ale některý díl porušuje pravidlo: platí jeho důvod, ne „moc dlouhý“.
          tah.duvod = dily.duvod;
        }
      }
      if (tah.duvod === null && po === null) po = pridejNapojenyPrut(this.#navrh, tah.od, tah.k, this.prvek);
      // Tah z dříku nebo do dříku pilíře, ze kterého nic nevznikne (pilířem po pilíři, který tam
      // už stojí): pilíř se kvůli němu nedělí a hráč se dozví, že tam prut už vede.
      if (tah.duvod === null && po === this.#navrh && (pilirV(this.#navrh, tah.od) !== undefined || pilirV(this.#navrh, tah.k) !== undefined)) {
        tah.duvod = "prut-dvakrat";
        delete tah.dilu;
        delete tah.deleni;
      }
      // Kde se tah napojí na pilíř (konce a místa dělení): výkres je označí.
      const napojeni = tah.duvod === null && po !== null ? this.#mistaNapojeni([tah.od, tah.k, ...styky], po) : [];
      if (napojeni.length > 0) tah.napojeni = napojeni;
      else delete tah.napojeni;
    } else if (tah.druh === "posun") {
      // Styčník se posouvá o tolik celých metrů, o kolik se pohnul kurzor od místa stisku: kdo
      // chytil styčník kousek vedle (prstem), tomu neposkočí o metr hned při prvním pohybu.
      const chyceno = this.#stisk?.bod ?? tah.od;
      tah.k = { x: tah.od.x + Math.round(bod.x - chyceno.x), y: tah.od.y + Math.round(bod.y - chyceno.y) };
      const beze = tah.k.x === tah.od.x && tah.k.y === tah.od.y;
      delete tah.napojeni;
      if (beze) tah.duvod = null;
      else if (tah.skupina) {
        tah.duvod = duvodProtiPosunuSkupiny(this.#navrh, this.uroven, new Set(tah.skupina), tah.k.x - tah.od.x, tah.k.y - tah.od.y);
      } else {
        tah.duvod = duvodProtiPosunu(this.#navrh, this.uroven, tah.stycnik, tah.k);
        // Styčník přetažený na dřík pilíře se na něj napojí: výkres místo označí.
        const po = tah.duvod === null ? posunNapojenyStycnik(this.#navrh, tah.stycnik, tah.k) : null;
        if (po && this.#mistaNapojeni([tah.k], po).length > 0) tah.napojeni = [tah.k];
      }
    } else {
      tah.k = bod;
    }
  }

  /**
   * Kde skončí kreslený prut, když kurzor stojí v `kurzor` a rastr dal bod `k`. Při malém
   * přiblížení je metr rastru jen pár pixelů a minout styčník o pár z nich znamenalo skončit
   * uprostřed dílu mostovky nebo ve vzduchu vedle pylonu, aniž hra co řekla. Pořadí:
   * 1. styčník přímo v bodě rastru,
   * 2. nejbližší styčník, kotva nebo základ blízko kurzoru (ne začátek tahu),
   * 3. bod na dříku pilíře: přímo v bodě rastru, jinak nejbližší blízko kurzoru
   *    (pilíř jde napojit kdekoli, `napojNaPilir`),
   * 4. volný bod rastru. Leží-li na těle prutu, který není pilíř, tah tam skončit nesmí
   *    (`naTele`): uprostřed prutu styčník není a nic by se nespojilo.
   *
   * „Blízko“ je `dosah` (metry; hra ho počítá z pixelů), ale kde bod rastru sám je platný konec
   * (volné místo, dřík pilíře), nejvýš `PRITAH_KONCE`: jinak by při malém přiblížení a pod prstem
   * (dosah 22 px bývá přes dva metry) nešlo skončit ve volném bodě vedle styčníku, třeba ve
   * vrcholu příhrady dva metry nad mostovkou. Bod na těle prutu platný konec není a o nic se
   * tam nepřijde: tam se hledá v celém dosahu. Bez dosahu (0) platí jen bod rastru.
   */
  #konecTahu(od: Bod, k: Bod, kurzor: Bod, dosah: number): { k: Bod; naTele: boolean } {
    if (k.x === od.x && k.y === od.y) return { k, naTele: false };
    if (stycnikV(this.#navrh, k)) return { k, naTele: false };
    const naPiliri = pilirV(this.#navrh, k) !== undefined;
    const naTele = !naPiliri && prutyPresBod(this.#navrh, k).length > 0;
    const blizko = naTele ? dosah : Math.min(dosah, PRITAH_KONCE);
    const jeOd = (b: Bod): boolean => b.x === od.x && b.y === od.y;
    let nejblizsi: Bod | null = null;
    let nejmensi = blizko;
    const zkus = (b: Bod): void => {
      const vzdalenost = Math.hypot(b.x - kurzor.x, b.y - kurzor.y);
      if (jeOd(b) || !(vzdalenost <= nejmensi) || (nejblizsi !== null && vzdalenost === nejmensi)) return;
      nejmensi = vzdalenost;
      nejblizsi = { x: b.x, y: b.y };
    };
    if (blizko > 0) {
      for (const s of this.#navrh.stycniky) zkus(s);
      for (const kotva of this.uroven.kotvy) zkus(kotva);
      for (const zaklad of this.uroven.zaklady) zkus(zaklad);
      if (nejblizsi) return { k: nejblizsi, naTele: false };
    }
    if (naPiliri) return { k, naTele: false };
    if (blizko > 0) {
      // Body rastru uvnitř dílů pilířů: na každém dílu ten, který je kurzoru nejblíž.
      const podleId = new Map(this.#navrh.stycniky.map((s) => [s.id, s]));
      for (const p of this.#navrh.pruty) {
        if (KATALOG[p.prvek].druh !== "pilir") continue;
        const a = podleId.get(p.a);
        const b = podleId.get(p.b);
        if (!a || !b) continue;
        let kroku = Math.abs(b.x - a.x);
        for (let zbytek = Math.abs(b.y - a.y); zbytek !== 0; ) [kroku, zbytek] = [zbytek, kroku % zbytek];
        if (kroku < 2) continue;
        const dx = (b.x - a.x) / kroku;
        const dy = (b.y - a.y) / kroku;
        const i = Math.min(kroku - 1, Math.max(1, Math.round(((kurzor.x - a.x) * dx + (kurzor.y - a.y) * dy) / (dx * dx + dy * dy))));
        zkus({ x: a.x + dx * i, y: a.y + dy * i });
      }
      if (nejblizsi) return { k: nejblizsi, naTele: false };
    }
    return { k, naTele };
  }

  /** Uvolnění tlačítka: dokončí tah. Vrací true, když se návrh změnil. */
  pust(): boolean {
    const tah = this.tah;
    const stisk = this.#stisk;
    this.tah = null;
    this.#stisk = null;
    if (!tah || !stisk) return false;

    if (tah.druh === "prut") {
      if (tah.k.x === tah.od.x && tah.k.y === tah.od.y) {
        // Kliknutí bez tažení: výběr toho, na co se kliklo.
        this.#vyberKliknutim(stisk);
        return false;
      }
      if (tah.duvod) {
        this.posledniDuvod = tah.duvod;
        this.#poZmene();
        return false;
      }
      this.zrusVyber();
      this.posledniPrut = { prvek: this.prvek, od: tah.od, k: tah.k, ...(tah.zkraceno ? { zkraceno: true } : {}) };
      // Napojení na pilíř (pilíř se v bodě rozdělí) je součást téhož kroku: Zpět vrátí obojí.
      if (tah.napojeni) this.posledniPrut.napojeno = tah.napojeni.length;
      if (tah.dilu) {
        const dily = this.#rozdelNaDily(tah.od, tah.k);
        if (!dily || !("navrh" in dily)) return false;
        this.posledniPrut.dilu = dily.dilu;
        return this.#zmen(dily.navrh, "prut");
      }
      const zmeneno = this.#zmen(pridejNapojenyPrut(this.#navrh, tah.od, tah.k, this.prvek), "prut");
      // Nové lano zůstane vybrané, aby se mu dal hned nastavit napínák; nový píst kvůli zdvihu.
      if (zmeneno && (KATALOG[this.prvek].druh === "lano" || KATALOG[this.prvek].druh === "pist")) {
        const a = stycnikV(this.#navrh, tah.od);
        const b = stycnikV(this.#navrh, tah.k);
        const lano = a && b ? prutMezi(this.#navrh, a.id, b.id) : undefined;
        if (lano) {
          this.vybranePruty.add(lano.id);
          this.#vyberKNastaveni = true;
          this.#poZmene();
        }
      }
      return zmeneno;
    }

    if (tah.druh === "posun") {
      if (tah.k.x === tah.od.x && tah.k.y === tah.od.y) {
        // Kliknutí na styčník bez tažení ho vybere (kvůli závaží a mazání).
        this.#vyberKliknutim(stisk);
        return false;
      }
      if (tah.duvod) {
        this.posledniDuvod = tah.duvod;
        this.#poZmene();
        return false;
      }
      const dx = tah.k.x - tah.od.x;
      const dy = tah.k.y - tah.od.y;
      if (tah.skupina) {
        // Výběr zůstává: další tah nebo šipka posune tytéž styčníky.
        const posunute = posunNapojeneStycniky(this.#navrh, new Set(tah.skupina), dx, dy);
        if (!posunute || posunute === this.#navrh) return false;
        this.posledniPosun = { stycniku: tah.skupina.length, dx, dy, jak: "tah" };
        return this.#zmen(posunute, "posun");
      }
      const posunuty = posunNapojenyStycnik(this.#navrh, tah.stycnik, tah.k);
      if (!posunuty) return false;
      // Styčník odtažený z kotvy nebo základu: most se o ni tam přestal opírat (hra to řekne).
      const zPodpory = jeVPodpore(this.uroven, tah.od) && !jeVPodpore(this.uroven, tah.k);
      this.posledniPosun = { stycniku: 1, dx, dy, jak: "tah", ...(zPodpory ? { zPodpory: true } : {}) };
      return this.#zmen(posunuty, "posun");
    }

    // Obdélník: nepatrný pohyb je kliknutí.
    if (Math.hypot(tah.k.x - tah.od.x, tah.k.y - tah.od.y) < 0.15) {
      this.#vyberKliknutim(stisk);
      return false;
    }
    this.#vyberObdelnikem(tah.od, tah.k, stisk.pridat);
    // Kdo táhl s prvkem v ruce aspoň metr a nic nevybral, chtěl nejspíš kreslit: proč prut nezačal.
    // Rámeček, který něco vybral, je výběr a nic se k němu neříká.
    if (stisk.kreslil && !this.neconiJeVybrano && Math.hypot(tah.k.x - tah.od.x, tah.k.y - tah.od.y) >= 1) {
      this.posledniMimo = stisk.prut !== null ? "na-prutu" : "v-prazdnu";
    }
    return false;
  }

  /** Zruší rozdělaný tah (Escape). */
  zrusTah(): void {
    this.tah = null;
    this.#stisk = null;
    this.#poZmene();
  }

  #vyberKliknutim(stisk: { stycnik: number | null; prut: number | null; znacka: number | null; pridat: boolean }): void {
    this.#vyberKNastaveni = false;
    if (!stisk.pridat) {
      this.vybranePruty.clear();
      this.vybraneStycniky.clear();
    }
    const prepni = (mnozina: Set<number>, id: number): void => {
      if (stisk.pridat && mnozina.has(id)) mnozina.delete(id);
      else mnozina.add(id);
    };
    if (stisk.stycnik !== null) prepni(this.vybraneStycniky, stisk.stycnik);
    else if (stisk.prut !== null) prepni(this.vybranePruty, stisk.prut);
    else if (stisk.znacka !== null && this.#navrh.stycniky.some((s) => s.id === stisk.znacka)) prepni(this.vybraneStycniky, stisk.znacka);
    this.#poZmene();
  }

  #vyberObdelnikem(a: Bod, b: Bod, pridat: boolean): void {
    this.#vyberKNastaveni = false;
    if (!pridat) this.zrusVyber();
    const xMin = Math.min(a.x, b.x);
    const xMax = Math.max(a.x, b.x);
    const yMin = Math.min(a.y, b.y);
    const yMax = Math.max(a.y, b.y);
    const uvnitr = new Set<number>();
    for (const s of this.#navrh.stycniky) {
      if (s.x >= xMin && s.x <= xMax && s.y >= yMin && s.y <= yMax) {
        uvnitr.add(s.id);
        this.vybraneStycniky.add(s.id);
      }
    }
    // Prut se vybere, když má v obdélníku oba konce.
    for (const p of this.#navrh.pruty) if (uvnitr.has(p.a) && uvnitr.has(p.b)) this.vybranePruty.add(p.id);
    this.#poZmene();
  }

  zrusVyber(): void {
    this.vybranePruty.clear();
    this.vybraneStycniky.clear();
    this.#vyberKNastaveni = false;
  }

  /**
   * Vybere právě jeden prut (podle id) a nic jiného, aby se mu dalo změnit nastavení
   * (napínák). Takový výběr se nepřepíše volbou prvku v paletě a neomezuje zrcadlení.
   */
  vyberJenPrut(id: number): void {
    this.zrusVyber();
    if (this.#navrh.pruty.some((p) => p.id === id)) {
      this.vybranePruty.add(id);
      this.#vyberKNastaveni = true;
    }
    this.#poZmene();
  }

  /** Vybere právě jeden styčník (podle id) a nic jiného. */
  vyberJenStycnik(id: number): void {
    this.zrusVyber();
    if (this.#navrh.stycniky.some((s) => s.id === id)) this.vybraneStycniky.add(id);
    this.#poZmene();
  }

  vyberVse(): void {
    this.#vyberKNastaveni = false;
    for (const p of this.#navrh.pruty) this.vybranePruty.add(p.id);
    for (const s of this.#navrh.stycniky) this.vybraneStycniky.add(s.id);
    this.#poZmene();
  }

  /** Styčníky výběru: vybrané styčníky a konce vybraných prutů. Výběr kvůli nastavení se nepočítá. */
  #stycnikyVyberu(): Set<number> {
    const ids = new Set<number>();
    if (this.#vyberKNastaveni) return ids;
    for (const id of this.vybraneStycniky) ids.add(id);
    for (const p of this.#navrh.pruty) {
      if (!this.vybranePruty.has(p.id)) continue;
      ids.add(p.a);
      ids.add(p.b);
    }
    return ids;
  }

  /** Z daných styčníků ty, které se smějí hýbat: styčník v kotvě nebo na základu stojí. */
  #pohyblive(ids: ReadonlySet<number>): Set<number> {
    const pohyblive = new Set<number>();
    for (const s of this.#navrh.stycniky) if (ids.has(s.id) && !jeVPodpore(this.uroven, s)) pohyblive.add(s.id);
    return pohyblive;
  }

  /**
   * Co by posunul výběr (šipkami nebo tažením za vybraný styčník): kolik styčníků se pohne
   * a kolik jich zůstane stát v podporách. Null, když hráč nic k posunu nevybral (ani lano
   * vybrané samo kvůli napínáku se nepočítá: šipky pak posouvají pohled).
   */
  get posunVyberu(): { pohyblivych: number; vPodporach: number } | null {
    const vyber = this.#stycnikyVyberu();
    if (vyber.size === 0) return null;
    const pohyblivych = this.#pohyblive(vyber).size;
    return { pohyblivych, vPodporach: vyber.size - pohyblivych };
  }

  /**
   * Posune vybrané styčníky (i konce vybraných prutů) o `dx`, `dy` metrů; styčníky v podporách
   * zůstanou stát. Platí stejná pravidla jako pro tažení: když by výsledek některé porušil, nic
   * se nestane a `posledniDuvod` řekne proč. Jeden posun je jeden krok historie.
   */
  posunVybrane(dx: number, dy: number): boolean {
    this.posledniDuvod = null;
    const ids = this.#pohyblive(this.#stycnikyVyberu());
    if (ids.size === 0 || (dx === 0 && dy === 0)) return false;
    const duvod = duvodProtiPosunuSkupiny(this.#navrh, this.uroven, ids, dx, dy);
    if (duvod) {
      this.posledniDuvod = duvod;
      this.#poZmene();
      return false;
    }
    const posunute = posunNapojeneStycniky(this.#navrh, ids, dx, dy);
    if (!posunute) return false;
    this.posledniPosun = { stycniku: ids.size, dx, dy, jak: "klavesa" };
    return this.#zmen(posunute, "posun");
  }

  get neconiJeVybrano(): boolean {
    return this.vybranePruty.size > 0 || this.vybraneStycniky.size > 0;
  }

  /** Smaže vybrané pruty a styčníky. */
  smazVybrane(): boolean {
    if (!this.neconiJeVybrano) return false;
    return this.#zmen(smaz(this.#navrh, this.vybranePruty, this.vybraneStycniky), "smazani");
  }

  /** Má některý vybraný styčník daný přídavek (svar, zámek, závaží, laděný tlumič)? */
  maPridavek(ktery: "svar" | "zamek" | "zavazi" | "ladeny"): boolean {
    return this.#navrh.stycniky.some(
      (s) =>
        this.vybraneStycniky.has(s.id) &&
        (ktery === "svar" ? s.svar === true : ktery === "zamek" ? s.zamek === true : ktery === "zavazi" ? (s.zavazi ?? 0) > 0 : s.tlumic !== undefined),
    );
  }

  /**
   * Odebere vybraným styčníkům jeden přídavek (svar, zámek, závaží nebo laděný tlumič) a nic
   * jiného: styčníky, jejich pruty i ostatní přídavky zůstanou. Jeden krok historie. Tak maže
   * Delete u styčníku, který vybral nástroj přídavku (přídavek je vlastnost styčníku, a smazat
   * styčník by vzalo i pruty kolem). Vrací false, když žádný vybraný styčník přídavek nemá.
   */
  odeberPridavek(ktery: "svar" | "zamek" | "zavazi" | "ladeny"): boolean {
    if (!this.maPridavek(ktery)) return false;
    const stycniky = this.vybraneStycniky;
    const navrh = this.#navrh;
    if (ktery === "svar") return this.#zmen(nastavSvar(navrh, stycniky, false), "svar");
    if (ktery === "zamek") return this.#zmen(nastavZamek(navrh, stycniky, false), "zamek");
    if (ktery === "zavazi") return this.#zmen(nastavZavazi(navrh, stycniky, () => 0), "zavazi");
    return this.#zmen(nastavLadenyTlumic(navrh, stycniky, () => undefined), "ladeny");
  }

  /**
   * Co nese jediný vybraný styčník (žádný prut ani další styčník vybraný není): závaží, laděný
   * tlumič, obojí, nebo nic. Tohle Delete odebere dřív než styčník sám (`odeberZatez`).
   */
  get zatezVyberu(): ("zavazi" | "ladeny")[] {
    if (this.vybraneStycniky.size !== 1 || this.vybranePruty.size > 0) return [];
    const s = this.#navrh.stycniky.find((x) => this.vybraneStycniky.has(x.id));
    if (!s) return [];
    return [...((s.zavazi ?? 0) > 0 ? (["zavazi"] as const) : []), ...(s.tlumic ? (["ladeny"] as const) : [])];
  }

  /**
   * Odebere jedinému vybranému styčníku závaží i laděný tlumič (jeden krok historie); styčník,
   * jeho pruty, svar, zámek i výběr zůstanou. Kdo vybral styčník kvůli závaží a stiskl Delete,
   * nechtěl přijít o kus mostovky (hraní 2-03 a 5-02). Vrací, co odebral.
   */
  odeberZatez(): ("zavazi" | "ladeny")[] {
    const co = this.zatezVyberu;
    let navrh = this.#navrh;
    if (co.includes("zavazi")) navrh = nastavZavazi(navrh, this.vybraneStycniky, () => 0);
    if (co.includes("ladeny")) navrh = nastavLadenyTlumic(navrh, this.vybraneStycniky, () => undefined);
    return co.length > 0 && this.#zmen(navrh, co[0]!) ? co : [];
  }

  /** Smaže celý most. */
  smazVse(): boolean {
    if (this.#navrh.pruty.length === 0) return false;
    this.zrusVyber();
    return this.#zmen({ ...this.#navrh, stycniky: [], pruty: [] }, "vse-pryc");
  }

  /**
   * Zvolí prvek, kterým se kreslí. Když jsou vybrané pruty, změní je na něj; změna, která
   * by porušila pravidla (příliš dlouhý prut pro nový prvek), se neprovede. Výběr, který
   * vznikl sám kvůli napínáku, se nemění, jen zruší: hráč jde kreslit něco dalšího.
   */
  zvolPrvek(prvek: IdPrvku): boolean {
    this.prvek = prvek;
    this.posledniDuvod = null;
    if (this.#vyberKNastaveni) this.zrusVyber();
    if (this.vybranePruty.size === 0) {
      this.#poZmene();
      return false;
    }
    const zmena = zmenPrvekKdeSmi(this.#navrh, this.vybranePruty, prvek, (navrh, p, novy) => this.#duvodProtiZmene(navrh, p, novy));
    this.posledniDuvod = zmena.odmitnuto.at(-1) ?? null;
    if (!this.#zmen(zmena.navrh, "prvek")) {
      this.#poZmene();
      return false;
    }
    return true;
  }

  /** Proč prut nejde změnit na jiný prvek (délka prvku, kotva vyhrazená jinému prutu…); null, když jde. */
  #duvodProtiZmene(navrh: NavrhMostu, p: PrutNavrhu, prvek: IdPrvku): DruhProblemu | null {
    const podleId = new Map(navrh.stycniky.map((s) => [s.id, s]));
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    if (!a || !b) return null;
    return duvodProtiPrutu(smaz(navrh, new Set([p.id]), new Set()), this.uroven, a, b, prvek);
  }

  /**
   * Změní dané pruty na `prvek` jedním krokem (jde vzít zpět najednou), mimo výběr a bez změny
   * prvku v ruce: výměna mostovky mimo cestu za levnější prut. Každý prut projde stejnou
   * kontrolou jako změna prvku výběru; ten, kterému by změna porušila pravidlo úrovně, zůstane,
   * jak byl. Vyměněné díly, které na sebe navazují v přímce (dlouhý tah mostovky editor dělí),
   * se spojí zpátky v jeden prut, když to délka nového prvku dovolí a styčník mezi nimi není
   * kotva ani základ: kloub uprostřed šikminy by most složil. Vrací, kolik prutů se vyměnilo,
   * kolik zůstalo a proč (první důvod). S `nanecisto` jen spočítá, co by se stalo (hra podle
   * toho výměnu nabídne, nebo ne): výměnu, kterou pravidla celou odmítnou, nemá cenu nabízet.
   */
  vymenPrvek(pruty: Iterable<number>, prvek: IdPrvku, nanecisto = false): { vymeneno: number; zustalo: number; duvod: DruhProblemu | null } {
    const menene = [...pruty];
    return this.vymenPrvky(menene.map((prut) => ({ prut, prvek })), new Set(menene), nanecisto);
  }

  /**
   * Totéž co `vymenPrvek`, jen každý prut na svůj prvek (zlevnění mostu nad rozpočtem: těžký
   * trám za lehký, podpěra z mostovky za prut): jeden krok historie, každý prut projde stejnou
   * kontrolou jako změna prvku výběru a ten, kterému by změna porušila pravidlo úrovně, zůstane.
   * Díly v přímce se spojují jen mezi pruty ze `spojit` (mostovka mimo cestu, jejíž dlouhý tah
   * editor dělil); obyčejné pruty zůstávají, jak je hráč nakreslil. S `nanecisto` se nic
   * nezmění (návrh, historie ani rozdělaný tah) a vrátí se jen počty.
   */
  vymenPrvky(
    zmeny: readonly { prut: number; prvek: IdPrvku }[],
    spojit: ReadonlySet<number> = new Set(),
    nanecisto = false,
  ): { vymeneno: number; zustalo: number; duvod: DruhProblemu | null } {
    if (!nanecisto) this.tah = null;
    let navrh = this.#navrh;
    const odmitnuto: DruhProblemu[] = [];
    /** Pruty, které se opravdu změnily, a na co. */
    const vymenene = new Map<number, IdPrvku>();
    for (const { prut, prvek } of zmeny) {
      const zmena = zmenPrvekKdeSmi(navrh, [prut], prvek, (n, p, novy) => this.#duvodProtiZmene(n, p, novy));
      navrh = zmena.navrh;
      odmitnuto.push(...zmena.odmitnuto);
      if (zmena.zmeneno > 0) vymenene.set(prut, prvek);
    }
    if (vymenene.size > 0 && !nanecisto) {
      const pevny = (s: Bod): boolean => [...this.uroven.kotvy, ...this.uroven.zaklady].some((k) => k.x === s.x && k.y === s.y);
      let spojeny = navrh;
      for (const prvek of new Set(vymenene.values())) {
        const kandidati = new Set([...vymenene].filter(([id, novy]) => novy === prvek && spojit.has(id)).map(([id]) => id));
        if (kandidati.size > 1) spojeny = slucPrimeDily(spojeny, kandidati, (s, delka) => delka <= KATALOG[prvek].nejvetsiDelka && !pevny(s));
      }
      // Spojený prut vede stejnou úsečkou jako jeho díly; kdyby přesto přibyl problém, zůstanou díly.
      const pribyl = zkontrolujNavrh(spojeny, this.uroven).length > zkontrolujNavrh(navrh, this.uroven).length;
      this.#zmen(pribyl ? navrh : spojeny, "vymena");
    }
    return { vymeneno: vymenene.size, zustalo: odmitnuto.length, duvod: odmitnuto[0] ?? null };
  }

  /**
   * Položí tah z `od` do `k` do daného návrhu, jak by ho položila myš: dlouhý tah mostovky nebo
   * pilíře rozdělí na díly, v místech, přes která vede, mu dá styčník, konec uvnitř pilíře
   * napojí a všechno zkontroluje proti pravidlům. Vrací nový návrh a počet dílů, nebo důvod.
   */
  #polozTah(navrh: NavrhMostu, od: Bod, k: Bod, prvek: IdPrvku): { navrh: NavrhMostu; dilu: number } | { duvod: DruhProblemu } {
    const duvod = duvodProtiTahu(navrh, this.uroven, od, k, prvek);
    if (duvod === "prut-dlouhy" || (duvod === null && this.#vedePresStycnik(od, k, navrh, prvek))) {
      const dily = this.#rozdelNaDily(od, k, navrh, prvek);
      if (dily) return "navrh" in dily ? { navrh: dily.navrh, dilu: dily.dilu } : { duvod: dily.duvod };
    }
    return duvod ? { duvod } : { navrh: pridejNapojenyPrut(navrh, od, k, prvek), dilu: 1 };
  }

  /**
   * Dotáhne mostovku k břehu: každý úsek (od volného konce mostovky ke konci trasy, prvkem
   * sousedního dílu; `dotazeniKBrehu`) položí jako tah. Úsek, který pravidla úrovně nedovolí,
   * vynechá. Všechno je jeden krok historie; prvek v ruce ani výběr se nemění. S `nanecisto`
   * jen spočítá, co by se stalo (hra podle toho tlačítko nabídne, nebo ne). Vrací, kolik úseků
   * a dílů přibylo a kolik metrů měří.
   */
  dotahniMostovku(useky: readonly { od: Bod; k: Bod; prvek: IdPrvku }[], nanecisto = false): { useku: number; dilu: number; metru: number } {
    let navrh = this.#navrh;
    let useku = 0;
    let dilu = 0;
    let metru = 0;
    for (const usek of useky) {
      const polozeny = this.#polozTah(navrh, usek.od, usek.k, usek.prvek);
      if (!("navrh" in polozeny) || polozeny.navrh === navrh) continue;
      navrh = polozeny.navrh;
      useku += 1;
      dilu += polozeny.dilu;
      metru += Math.hypot(usek.k.x - usek.od.x, usek.k.y - usek.od.y);
    }
    if (!nanecisto && useku > 0) {
      this.tah = null;
      this.#zmen(navrh, "dotazeni");
    }
    return { useku, dilu, metru };
  }

  /** Závaží vybraných styčníků v kg: největší z nich; null, když není vybraný žádný styčník. */
  get zavaziVyberu(): number | null {
    if (this.vybraneStycniky.size === 0) return null;
    let nejvetsi = 0;
    for (const s of this.#navrh.stycniky) {
      if (this.vybraneStycniky.has(s.id)) nejvetsi = Math.max(nejvetsi, s.zavazi ?? 0);
    }
    return nejvetsi;
  }

  /**
   * Přidá nebo ubere vybraným styčníkům `kroku` kroků závaží (`smer` ±1); všechny dostanou
   * stejnou hodnotu. Nad největší závaží, které úroveň dovolí, nejde.
   */
  zmenZavazi(smer: 1 | -1, kroku = 1): boolean {
    const dosavadni = this.zavaziVyberu;
    if (dosavadni === null) return false;
    return this.nastavZavaziVyberu(dosavadni + smer * kroku * KROK_ZAVAZI);
  }

  /** Dá vybraným styčníkům závaží `kg` (v mezích úrovně, na celé kroky); 0 ho odebere. */
  nastavZavaziVyberu(kg: number): boolean {
    if (this.zavaziVyberu === null) return false;
    const nove = Math.max(0, Math.min(this.uroven.nejvetsiZavazi, Math.round(kg / KROK_ZAVAZI) * KROK_ZAVAZI));
    return this.#zmen(nastavZavazi(this.#navrh, this.vybraneStycniky, () => nove), "zavazi");
  }

  /**
   * Laděný tlumič vybraných styčníků: první, který nějaký má. Null, když není vybraný žádný
   * styčník; undefined, když vybrané styčníky tlumič nemají.
   */
  get ladenyTlumicVyberu(): TlumicStycniku | null | undefined {
    if (this.vybraneStycniky.size === 0) return null;
    return this.#navrh.stycniky.find((s) => this.vybraneStycniky.has(s.id) && s.tlumic)?.tlumic;
  }

  /**
   * Zavěsí pod vybrané styčníky laděný tlumič, nebo ho odebere, když ho už mají. Nový je
   * naladěný na `frekvence` Hz (typicky vlastní frekvence mostu) se závažím `hmota` kg.
   */
  prepniLadenyTlumic(hmota: number, frekvence: number): boolean {
    const dosavadni = this.ladenyTlumicVyberu;
    if (dosavadni === null || this.uroven.nejvetsiTlumic < LADENY_TLUMIC.nejmensiHmota) return false;
    const novy = dosavadni ? undefined : { hmota: this.#hmotaTlumice(hmota), frekvence: frekvenceTlumice(frekvence) };
    return this.#zmen(nastavLadenyTlumic(this.#navrh, this.vybraneStycniky, () => novy), "ladeny");
  }

  /** Přidá nebo ubere závaží laděných tlumičů ve vybraných styčnících o jeden krok. */
  zmenHmotuTlumice(smer: 1 | -1): boolean {
    const dosavadni = this.ladenyTlumicVyberu;
    if (!dosavadni) return false;
    const hmota = this.#hmotaTlumice(dosavadni.hmota + smer * LADENY_TLUMIC.krokHmoty);
    return this.#zmen(nastavLadenyTlumic(this.#navrh, this.vybraneStycniky, (t) => (t ? { ...t, hmota } : t)), "ladeny");
  }

  /** Přeladí laděné tlumiče ve vybraných styčnících o `kroku` kroků frekvence výš nebo níž. */
  zmenFrekvenciTlumice(kroku: number): boolean {
    const dosavadni = this.ladenyTlumicVyberu;
    if (!dosavadni) return false;
    const frekvence = frekvenceTlumice(dosavadni.frekvence + kroku * LADENY_TLUMIC.krokFrekvence);
    return this.#zmen(nastavLadenyTlumic(this.#navrh, this.vybraneStycniky, (t) => (t ? { ...t, frekvence } : t)), "ladeny");
  }

  /**
   * Naladí laděné tlumiče ve vybraných styčnících na frekvenci `frekvence` (Hz), zaokrouhlenou
   * na krok ladění a omezenou na vyrobitelný rozsah. Vrací false, když není co ladit nebo už
   * tak naladěné jsou.
   */
  naladTlumic(frekvence: number): boolean {
    if (!this.ladenyTlumicVyberu) return false;
    const nova = frekvenceTlumice(frekvence);
    return this.#zmen(nastavLadenyTlumic(this.#navrh, this.vybraneStycniky, (t) => (t ? { ...t, frekvence: nova } : t)), "ladeny");
  }

  #hmotaTlumice(hmota: number): number {
    const krok = LADENY_TLUMIC.krokHmoty;
    const nejvic = Math.floor(this.uroven.nejvetsiTlumic / krok) * krok;
    return Math.max(LADENY_TLUMIC.nejmensiHmota, Math.min(nejvic, Math.round(hmota / krok) * krok));
  }

  /** Vybrané tlumiče (id prutů). */
  #vybraneTlumice(): Set<number> {
    const tlumice = new Set<number>();
    for (const p of this.#navrh.pruty) {
      if (this.vybranePruty.has(p.id) && KATALOG[p.prvek].tlumeni) tlumice.add(p.id);
    }
    return tlumice;
  }

  /** Tlumení vybraných tlumičů v N·s/m: největší z nich; null, když není vybraný žádný tlumič. */
  get tlumeniVyberu(): number | null {
    let nejvetsi: number | null = null;
    for (const p of this.#navrh.pruty) {
      const rozsah = KATALOG[p.prvek].tlumeni;
      if (!this.vybranePruty.has(p.id) || !rozsah) continue;
      nejvetsi = Math.max(nejvetsi ?? 0, p.tlumeni ?? rozsah.vychozi);
    }
    return nejvetsi;
  }

  /** Přepne vybrané tlumiče o stupeň tlumení výš nebo níž; všechny dostanou stejnou hodnotu. */
  zmenTlumeni(smer: 1 | -1): boolean {
    const dosavadni = this.tlumeniVyberu;
    if (dosavadni === null) return false;
    // Nejbližší stupeň k dosavadní hodnotě a od něj o jeden dál.
    let nejblizsi = 0;
    STUPNE_TLUMENI.forEach((stupen, i) => {
      if (Math.abs(stupen - dosavadni) < Math.abs(STUPNE_TLUMENI[nejblizsi]! - dosavadni)) nejblizsi = i;
    });
    const novy = STUPNE_TLUMENI[Math.max(0, Math.min(STUPNE_TLUMENI.length - 1, nejblizsi + smer))]!;
    return this.#zmen(nastavTlumeni(this.#navrh, this.#vybraneTlumice(), () => novy), "tlumeni");
  }

  /** Vybraná lana (id prutů). */
  #vybranaLana(): Set<number> {
    const lana = new Set<number>();
    for (const p of this.#navrh.pruty) {
      if (this.vybranePruty.has(p.id) && KATALOG[p.prvek].druh === "lano") lana.add(p.id);
    }
    return lana;
  }

  /** Počet lan v návrhu. */
  get pocetLan(): number {
    let pocet = 0;
    for (const p of this.#navrh.pruty) if (KATALOG[p.prvek].druh === "lano") pocet += 1;
    return pocet;
  }

  /**
   * Napínák vybraných lan: o kolik metrů je lano zkrácené (záporné: povolené) a jakému
   * předpětí to odpovídá; z vybraných lan to nejvíc dotažené. Null, když není vybrané žádné
   * lano. `ruzne` říká, že vybraná lana nejsou nastavená stejně.
   */
  get predpetiVyberu(): { zkraceni: number; nejmensiZkraceni: number; predpeti: number; prvek: IdPrvku; ruzne: boolean } | null {
    const podleId = new Map(this.#navrh.stycniky.map((s) => [s.id, s]));
    let nejvetsi: { zkraceni: number; predpeti: number; prvek: IdPrvku } | null = null;
    let nejmensi = Infinity;
    // Krajní zkrácení se hledají zvlášť: u různě dlouhých lan nemusí patřit krajním předpětím.
    let zkraceniOd = Infinity;
    let zkraceniDo = -Infinity;
    for (const p of this.#navrh.pruty) {
      if (!this.vybranePruty.has(p.id) || KATALOG[p.prvek].druh !== "lano") continue;
      const predpeti = p.predpeti ?? 0;
      nejmensi = Math.min(nejmensi, predpeti);
      const a = podleId.get(p.a);
      const b = podleId.get(p.b);
      const delka = a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
      const zkraceni = zkraceniLana(p.prvek, delka, predpeti);
      zkraceniOd = Math.min(zkraceniOd, zkraceni);
      zkraceniDo = Math.max(zkraceniDo, zkraceni);
      if (nejvetsi && nejvetsi.predpeti >= predpeti) continue;
      nejvetsi = { zkraceni, predpeti, prvek: p.prvek };
    }
    if (nejvetsi === null) return null;
    return { ...nejvetsi, zkraceni: zkraceniDo, nejmensiZkraceni: zkraceniOd, ruzne: nejvetsi.predpeti - nejmensi > 1e-9 };
  }

  /** Zrcadlení se právě týká jen výběru (hráč ho udělal sám), ne celého mostu. */
  get zrcadliJenVyber(): boolean {
    return !this.#vyberKNastaveni && this.vybranePruty.size > 0;
  }

  /**
   * Dotáhne (`kroku` kladné) nebo povolí napínáky vybraných lan o daný počet kroků délky.
   * Každé lano si drží svou hodnotu: po automatickém dopnutí bývá každé nastavené jinak
   * a společný krok ten rozdíl zachová. Délka se přitom zarovná na celé kroky.
   */
  zmenPredpeti(kroku: number): boolean {
    const lana = this.#vybranaLana();
    if (lana.size === 0 || kroku === 0) return false;
    const krok = PREDPETI_LANA.krokDelky;
    const podleId = new Map(this.#navrh.stycniky.map((s) => [s.id, s]));
    const delky = new Map<number, { prvek: IdPrvku; delka: number }>();
    for (const p of this.#navrh.pruty) {
      const a = podleId.get(p.a);
      const b = podleId.get(p.b);
      if (lana.has(p.id) && a && b) delky.set(p.id, { prvek: p.prvek, delka: Math.hypot(b.x - a.x, b.y - a.y) });
    }
    return this.#zmen(
      nastavPredpeti(this.#navrh, lana, (id, dosavadni) => {
        const lano = delky.get(id);
        if (!lano) return dosavadni;
        const dilku = zkraceniLana(lano.prvek, lano.delka, dosavadni) / krok;
        // Z hodnoty mezi kroky se první krok jen zarovná na nejbližší celý krok daným směrem.
        const zarovnano = kroku > 0 ? Math.floor(dilku + 1e-6) : Math.ceil(dilku - 1e-6);
        return predpetiZeZkraceni(lano.prvek, lano.delka, (zarovnano + kroku) * krok);
      }),
      "napinak",
    );
  }

  /** Nastaví lanům předpětí podle `hodnoty` (id prutu → podíl pevnosti); jeden krok historie. */
  nastavPredpetiLan(hodnoty: ReadonlyMap<number, number>): boolean {
    return this.#zmen(
      nastavPredpeti(this.#navrh, new Set(hodnoty.keys()), (id, dosavadni) => hodnoty.get(id) ?? dosavadni),
      "dopnuti",
    );
  }

  /**
   * Jsou vybrané styčníky svařené? Null, když není vybraný žádný styčník; true, jen když
   * jsou svařené všechny.
   */
  get svarVyberu(): boolean | null {
    if (this.vybraneStycniky.size === 0) return null;
    return this.#navrh.stycniky.every((s) => !this.vybraneStycniky.has(s.id) || s.svar === true);
  }

  /** Svaří vybrané styčníky; když už svařené jsou všechny, svary odebere. */
  prepniSvar(): boolean {
    const dosavadni = this.svarVyberu;
    if (dosavadni === null || !this.uroven.povoleneSvary) return false;
    return this.#zmen(nastavSvar(this.#navrh, this.vybraneStycniky, !dosavadni), "svar");
  }

  /**
   * Mají vybrané styčníky dělicí zámek? Null, když není vybraný žádný styčník nebo úroveň
   * zámky nezná (most se v ní nezvedá); true, jen když ho mají všechny.
   */
  get zamekVyberu(): boolean | null {
    if (this.vybraneStycniky.size === 0 || !this.uroven.pohyb) return null;
    return this.#navrh.stycniky.every((s) => !this.vybraneStycniky.has(s.id) || s.zamek === true);
  }

  /** Dá vybraným styčníkům zámek; když už ho mají všechny, zámky odebere. */
  prepniZamek(): boolean {
    const dosavadni = this.zamekVyberu;
    if (dosavadni === null) return false;
    return this.#zmen(nastavZamek(this.#navrh, this.vybraneStycniky, !dosavadni), "zamek");
  }

  /** Vybrané písty: id prutu a nakreslená délka. */
  #vybranePisty(): Map<number, number> {
    const pisty = new Map<number, number>();
    const podleId = new Map(this.#navrh.stycniky.map((s) => [s.id, s]));
    for (const p of this.#navrh.pruty) {
      if (!this.vybranePruty.has(p.id) || KATALOG[p.prvek].druh !== "pist") continue;
      const a = podleId.get(p.a);
      const b = podleId.get(p.b);
      if (a && b) pisty.set(p.id, Math.hypot(b.x - a.x, b.y - a.y));
    }
    return pisty;
  }

  /**
   * Zdvih vybraných pístů v metrech: zdvih prvního z nich, největší zdvih, jaký všechny
   * vybrané dokážou, a zda se jejich zdvihy liší. `dolu` říká, že některý z nich tímhle zdvihem
   * konec křídla táhne dolů místo nahoru. Null, když není vybraný žádný píst.
   */
  get zdvihVyberu(): { zdvih: number; nejvetsi: number; ruzne: boolean; otoceni: number | null; dolu: boolean } | null {
    const pisty = this.#vybranePisty();
    if (pisty.size === 0) return null;
    let prvni: number | null = null;
    let nejvetsi = Infinity;
    let ruzne = false;
    // Kosinus největšího otočení křídla mezi vybranými písty; null, kde čep křídla nejde určit.
    let otoceni: number | null = null;
    let dolu = false;
    for (const p of this.#navrh.pruty) {
      const delka = pisty.get(p.id);
      if (delka === undefined) continue;
      const zdvih = zdvihPistu(p.zdvih, delka);
      if (prvni === null) prvni = zdvih;
      else if (Math.abs(zdvih - prvni) > 1e-9) ruzne = true;
      nejvetsi = Math.min(nejvetsi, nejvetsiZdvih(delka));
      const kridlo = this.uroven.pohyb ? otoceniKridla(this.#navrh, this.uroven, p) : null;
      if (kridlo !== null && (otoceni === null || kridlo.cos < otoceni)) otoceni = kridlo.cos;
      if (kridlo?.zveda === false) dolu = true;
    }
    return { zdvih: prvni ?? 0, nejvetsi, ruzne, otoceni, dolu };
  }

  /** Změní zdvih vybraných pístů o daný počet kroků; všechny dostanou stejnou hodnotu. */
  zmenZdvih(kroku: number): boolean {
    const dosavadni = this.zdvihVyberu;
    if (dosavadni === null) return false;
    const krok = PIST.krokZdvihu;
    const novy = Math.round(dosavadni.zdvih / krok + kroku) * krok;
    return this.#zmen(nastavZdvih(this.#navrh, new Set(this.#vybranePisty().keys()), () => novy), "zdvih");
  }

  /** Doplní zrcadlový obraz mostu (nebo výběru) podle osy hlavní trasy. */
  zrcadli(): boolean {
    const trasa = this.uroven.trasy[0];
    if (!trasa) return false;
    const osa = (trasa.zacatek.x + trasa.konec.x) / 2;
    // Lano vybrané jen kvůli napínáku zrcadlení neomezuje: zrcadlí se celý most.
    const vyber: ReadonlySet<number> = this.#vyberKNastaveni ? new Set<number>() : this.vybranePruty;
    const zrcadleny = zrcadli(this.#navrh, osa, vyber);
    // Obraz se přidá jen tehdy, když celý vyhovuje pravidlům.
    let duvod: DruhProblemu | null = null;
    const podleId = new Map(zrcadleny.stycniky.map((s) => [s.id, s]));
    const stare = new Set(this.#navrh.pruty.map((p) => p.id));
    let postupny = this.#navrh;
    for (const p of zrcadleny.pruty) {
      if (stare.has(p.id)) continue;
      const a = podleId.get(p.a)!;
      const b = podleId.get(p.b)!;
      // Obraz se pokládá jako tah: konec, který padne dovnitř dílu pilíře, se na něj napojí,
      // a obraz pilíře, který vede přes styčníky pilíře na druhé straně (ten je tam rozdělený
      // jinak), se v nich rozdělí, místo aby přes něj lehl druhý pilíř.
      if (KATALOG[p.prvek].druh === "pilir" && this.#vedePresStycnik(a, b, postupny, p.prvek)) {
        const dily = this.#rozdelNaDily(a, b, postupny, p.prvek);
        if (dily && "navrh" in dily) postupny = dily.navrh;
        else duvod = dily?.duvod ?? "prut-dlouhy";
        continue;
      }
      const d = duvodProtiTahu(postupny, this.uroven, a, b, p.prvek);
      if (d) {
        duvod = d;
        continue;
      }
      postupny = pridejNapojenyPrut(postupny, a, b, p.prvek);
      // Obraz dílu pilíře, který by pilíř na druhé straně jen rozdělil, nic nepřidal: styčník
      // tam nevznikl (vznikne, až se na něj napojí obraz prutu, který z něj vede).
      const obrazA = stycnikV(postupny, a);
      const obrazB = stycnikV(postupny, b);
      if (!obrazA || !obrazB) continue;
      // Obraz přebírá nastavení předlohy: tlumení prutu a závaží v jeho koncích.
      const idA = obrazA.id;
      const idB = obrazB.id;
      const obrazPrutu = prutMezi(postupny, idA, idB);
      if (p.tlumeni !== undefined && obrazPrutu) {
        const tlumeni = p.tlumeni;
        postupny = nastavTlumeni(postupny, new Set([obrazPrutu.id]), () => tlumeni);
      }
      if (p.predpeti !== undefined && obrazPrutu) {
        const predpeti = p.predpeti;
        postupny = nastavPredpeti(postupny, new Set([obrazPrutu.id]), () => predpeti);
      }
      if (p.zdvih !== undefined && obrazPrutu) {
        const zdvih = p.zdvih;
        postupny = nastavZdvih(postupny, new Set([obrazPrutu.id]), () => zdvih);
      }
      for (const [vzor, obraz] of [[a, idA], [b, idB]] as const) {
        const zavazi = vzor.zavazi;
        if (zavazi) postupny = nastavZavazi(postupny, new Set([obraz]), (dosavadni) => Math.max(dosavadni, zavazi));
      }
    }
    // Závaží a svary se zrcadlí i tam, kde obraz prutu už stál (typicky ve styčnících mostovky).
    const zrcadlene = new Set<number>();
    for (const p of this.#navrh.pruty) {
      if (vyber.size > 0 && !vyber.has(p.id)) continue;
      zrcadlene.add(p.a);
      zrcadlene.add(p.b);
    }
    for (const vzor of this.#navrh.stycniky) {
      const zavazi = vzor.zavazi;
      const tlumic = vzor.tlumic;
      if ((!zavazi && !tlumic && !vzor.svar && !vzor.zamek) || !zrcadlene.has(vzor.id)) continue;
      const obraz = stycnikV(postupny, { x: 2 * osa - vzor.x, y: vzor.y });
      if (!obraz) continue;
      if (vzor.svar && this.uroven.povoleneSvary) postupny = nastavSvar(postupny, new Set([obraz.id]), true);
      // Zámek se zrcadlí jen tam, kde být smí: ne na čep, do vetknutí ani na základ.
      const drzi =
        this.uroven.kotvy.some((k) => k.x === obraz.x && k.y === obraz.y && k.typ !== "posuvna") ||
        this.uroven.zaklady.some((z) => z.x === obraz.x && z.y === obraz.y);
      if (vzor.zamek && this.uroven.pohyb && !drzi) postupny = nastavZamek(postupny, new Set([obraz.id]), true);
      if (zavazi) postupny = nastavZavazi(postupny, new Set([obraz.id]), (dosavadni) => Math.max(dosavadni, zavazi));
      // Laděný tlumič v ose mostu má obraz sám v sobě; jinde ho obraz dostane, pokud žádný nemá.
      if (tlumic) postupny = nastavLadenyTlumic(postupny, new Set([obraz.id]), (dosavadni) => dosavadni ?? tlumic);
    }
    // Pás dotažený k ose a jeho obraz se spojí v jeden prut, pokud to pravidla úrovně dovolí.
    const pridane = new Set(postupny.pruty.filter((p) => !stare.has(p.id)).map((p) => p.id));
    const spojeny = spojNaOse(postupny, osa, pridane, [...this.uroven.kotvy, ...this.uroven.zaklady], this.uroven.pohyb !== null);
    if (spojeny !== postupny) {
      const drive = new Set(zkontrolujNavrh(postupny, this.uroven).map((p) => `${p.druh}:${p.stycnik ?? ""}:${p.prut ?? ""}`));
      const horsi = zkontrolujNavrh(spojeny, this.uroven).some(
        (p) => p.druh !== "nad-rozpocet" && !drive.has(`${p.druh}:${p.stycnik ?? ""}:${p.prut ?? ""}`),
      );
      if (!horsi) postupny = spojeny;
    }
    this.posledniDuvod = duvod;
    if (!this.#zmen(postupny, "zrcadleni")) {
      this.#poZmene();
      return false;
    }
    return true;
  }

  /** Bod, ve kterém by teď šlo začít kreslit, pokud je kurzor u něj; pro zvýraznění. */
  mistoZacatku(bod: Bod): Bod | null {
    return this.#zacatekTahu(bod, this.prutU(bod));
  }

  /**
   * Bod rastru, ze kterého začne tah stisknutý v `bod`: nejbližší bod rastru, když v něm začít
   * lze (`lzeZacit`) a stisk je do půl metru od něj. Na těle pilíře (`prut` je díl pod kurzorem)
   * se bod na jeho ose chytá i z rohu čtverce rastru, o kousek dál.
   */
  #zacatekTahu(bod: Bod, prut: number | null): Bod | null {
    const mriz = naRastr(bod);
    if (!lzeZacit(this.#navrh, this.uroven, mriz)) return null;
    if (Math.hypot(bod.x - mriz.x, bod.y - mriz.y) <= 0.5) return mriz;
    const pilir = prut === null ? undefined : pilirV(this.#navrh, mriz);
    return pilir !== undefined && pilir.id === prut ? mriz : null;
  }

  /** Je v daném bodě rastru styčník návrhu? */
  maStycnik(bod: Bod): boolean {
    return stycnikV(this.#navrh, bod) !== undefined;
  }
}
