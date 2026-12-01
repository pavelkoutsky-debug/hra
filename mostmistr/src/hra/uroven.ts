// Obrazovka úrovně: stavba mostu na výkresu, zkouška v pracovním vlákně, přehrávání
// záznamu na časové ose a vyhodnocení s medailemi.

import { cenaNavrhu, cenaPrutu, hmotnostNavrhu } from "../data/cena";
import { kodMostuVTextu, odkazNaMost, PARAMETR_MOSTU, rozkodujMost, stavVyzvyOdkazu, vejdeSeDoOdkazu, zakodujMost } from "../data/sdileni";
import type { Bod } from "../data/geometrie";
import { jeUvnitr } from "../data/geometrie";
import { KROK_ZAVAZI,
  CENA_SVARU,
  CENA_ZAVAZI,
  jeKolejove,
  KATALOG,
  LADENY_TLUMIC,
  NEJVETSI_KLIDOVY_TAH,
  PIST,
  vlastnostiPrutu,
  ZAMEK,
  type IdPrvku,
  zdvihPistu,
} from "../data/katalog";
import { PISMO } from "../vykres/barvy";
import { ChybaDat } from "../data/kontrola";
import {
  COS_NEJVETSIHO_OTOCENI,
  mezeryTras,
  navrhNaText,
  navrhZTextu,
  type DruhProblemu,
  type NavrhMostu,
} from "../data/navrh";
import { BEZ_MEDAILI, type Rekord } from "../data/ulozeni";
import { kdoCestuje, vyskaTerenu, type Uroven } from "../data/uroven";
import type { Denik } from "../denik/denik";
import { predOdchodem, stopkyViditelnosti } from "../denik/prohlizec";
import type { HodnotaDeniku } from "../denik/udalosti";
import { Editor, type OdlozenyVykres } from "../editor/editor";
import { prekazkyZkousky } from "../editor/pravidla";
import { prazdnyNavrh } from "../editor/upravy";
import { MEZ_POHODLI_VE_VOZE, MEZE_KOMFORTU } from "../jadro/komfort";
import { ZPUSOB_OHYB, ZPUSOB_SMYK, ZPUSOB_TAH, ZPUSOB_TLAK, ZPUSOB_VZPER, ZPUSOB_ZADNY } from "../jadro/namahani";
import { NASLEDEK_KLOUB, NASLEDEK_ODPOJENI } from "../jadro/poruseni";
import { VERZE_FYZIKY } from "../jadro/verze";
import { VULE_ZAMKU } from "../jadro/zamky";
import { nadpisSJednotkou, prvek, udaj } from "../ui/dom";
import { celeCislo, cislo, datum, hmotnost, koruny, meritkoVykresu, procenta, velkymPismenem, zobrazenyRozdil } from "../ui/formaty";
import { posunPrehravani, zapisCasu, type StavPrehravani } from "../ui/prehravani";
import { aktualniJazyk, jeKlicTextu, nazevUrovne, t, type KlicTextu } from "../ui/slovnik";
import { celyVyrez, obrazNaSvet, omezNaVyrez, posunO, svetNaObraz, zoomKolem, type Kamera } from "../vykres/kamera";
import { nakresliKonstrukci } from "../vykres/konstrukce";
import { hezkeZvetseni, nejvetsiPohybZavazi, nejvetsiVychylka, stredniPolohy, zvetsiPohyb } from "../vykres/zvetseni";
import { nakresliNavrh, tloustkaPrutu, znackaZatezeU } from "../vykres/navrh";
import { nakresliZamkyZaznamu, stavPohybu, valecPrutu } from "./pohyb";
import { nakresliObrazekMostu, SIRKA_OBRAZKU, VYSKA_OBRAZKU } from "../vykres/obrazek";
import { pripojOvladani } from "../vykres/ovladani";
import { Platno } from "../vykres/platno";
import { nakresliProvoz } from "../vykres/provoz";
import { nakresliCenovky, nakresliVymenene } from "../vykres/cenovky";
import { nakresliCislaVyuziti, type CisloVyuziti, type MistoPopisku } from "../vykres/cisla";
import { nakresliKrivku, nakresliPrubeh, stropGrafu, vrcholyKrivky, type BodKrivky } from "../vykres/grafy";
import { nakresliSpodekVykresu, nakresliVrsekVykresu, nakresliVykres } from "../vykres/vykres";
import { UlozenaVrstva } from "../vykres/vrstva";
import { frekvenceBudice, jeStaly } from "../zkouska/budic";
import { navrhniZlevneni, nejdrazsiPruty, type DrahyPrut, type Zlevneni } from "../zkouska/zlevneni";
import { KlientZkousky } from "../zkouska/klient";
import { jeClovek, lideNaMosteVeSnimku, type PopisUcastnika } from "../zkouska/provoz";
import type {
  BudicZkousky,
  DopnutiLan,
  RozborMostu,
  Udalost,
  VysledekZkousky,
  ZpravaZeZkousky,
} from "../zkouska/protokol";
import { KADENCE_BEHU, lidiVRade, rytmusLidi, umiBrzdit } from "../zkouska/vozidla";
import { CARA_SKRYTA, mistoPrutu, prazdnySnimek, Zaznam, type Snimek, type Topologie } from "../zkouska/zaznam";
import { DRUHY_ZVUKU, Poslech, type Zvuk } from "../zvuk/deje";
import { Ozvuceni } from "../zvuk/ozvuceni";
import { nasadaUrovne } from "../../urovne/index";
import { zakladVyzev } from "../../urovne/vyzvy";
import { DRUHY_VYZEV, prahyVyzev, unosnostNaKorunu } from "../data/vyzvy";
import { TIHOVE_ZRYCHLENI } from "../jadro/integrator";
import { zatizeniZlomu, ZKOUSKA_DO_ZLOMU } from "../zkouska/zlom";
import { BARVY } from "../vykres/barvy";
import { nakresliOznaceneMisto, nakresliSlozeni as nakresliZnackuStavby, nakresliZaber } from "../vykres/zaber";
import { nakresliSplouchnuti, nakresliTrosky } from "../vykres/efekty";
import { casyPadu, najdiSplouchnuti, najdiZlomy, type Splouchnuti, type Zlom } from "../zkouska/efekty";
import { pricinyPohybu, type PricinaPohybu } from "../zkouska/pricinaPohybu";
import { najdiOpreni, type Opreni } from "../zkouska/opreni";
import { kodPriciny } from "../zkouska/pricinaVysledku";
import { BEZ_NALEZU, kdeSeHoupe, posudStabilitu, type PosudekStability, type Slozeni } from "../zkouska/slozeni";
import { dalsiDilMostovky, type KrokVedeni } from "../data/vedeni";
import { dotazeniKBrehu, levnejsiPrut, mostovkaMimoTrasy, mezeraUBrehuStojiZaRec, mostovkaVypadaHotove, mostovkaZaBrehem, rozborMezery, vymenaMostovky, type NalezMezery, type UsekDotazeni, type VymenaMostovky } from "../data/mezery";
import { nakresliVedeni } from "../vykres/vedeni";
import { POJMY, textSPojmy, UDALOST_SLOVNICKU, ukazBublinu } from "../ui/pojmy";
import {
  mostProHrace,
  nejblizsiTvar,
  nejvyssiSlozka,
  pricinaKmitani,
  ROZSAH_FREKVENCI,
  SILNA_SLOZKA,
  slozkyKroku,
  type PricinaKmitani,
} from "../zkouska/kmitani";
import { ODHAD_U_MEZE, type OdhadKmitani, type OdhadSkupiny, type SlozkaOdhadu } from "../zkouska/odhad";
import {
  jenKloub,
  konecZaberu,
  miraObrazu,
  miraPohledu,
  miraZpomaleni,
  pohledZaberu,
  prvniPorucha,
  rychlostVZaberu,
  sledovaneMisto,
  smichejPohledy,
  tempoZaberu,
  ZABER,
  zaberNaPoruchu,
  zacatekZaberu,
  type UdalostZaberu,
  type Zaber,
  HLUCHO,
  klidneUsekyZkousky,
  klidnyUsek,
  type KlidnyUsek,
} from "./rezie";
import { jeStejnaPrace, NEJVIC_PRACI, odkazNaScenar, ulozPraci, volnyNazevPrace } from "../data/dilna";
import { cisloPripadu, NEJVIC_ZMEN_OPRAVY, otevrenePripady, stavOpravy, type PripadHavarie } from "../data/havarie";
import type { ZmenaMostu } from "../data/zmeny";
import { PRIPADY } from "../../urovne/havarie/index";
import { rysyMostu } from "../data/rysy";
import { sandboxNaText, type NastaveniSandboxu } from "../data/sandbox";
import { RESENI } from "../../urovne/reseni";
import { pripojNapovedu, type Napoveda } from "./napoveda";
import { druhPoruseni, maSilnejsiPrvek, novaPametRady, rozhodniRadu, samHledal, urovenRadi, vratRadu, type Nezdar } from "./radaPoNezdaru";
import { pripojDilnu } from "./dilna";
import { pripojZebricek, type DuvodBezZapisu } from "./zebricek";
import { pripojSandbox } from "./sandbox";
import { stupneVyzev, vypisVyzvy, zapisVyzvy } from "./vyzvy";
import { ukazkaUrovne } from "../../urovne/ukazky";
import { pripojVazbu } from "./vazba";
import { pripojZaznam } from "./zaznam";
import { Ukazka } from "./ukazka";
import { podminkaMistrovske, procNeziskal, vypisMedaile, vypisMedailePruhu, zapisVyuzitiUMeze, zrychleniUMeze, znackyMedaili } from "./medaile";
import { HLASITOSTI, type Uloziste } from "./uloziste";

/** Klíč hlášení, které má hra ukázat až po novém načtení stránky (jednou). */
const KLIC_ODLOZENEHO_HLASENI = "mostmistr.hlaseni";

/** Uloží hlášení pro příští načtení stránky; bez paměti sezení se nestane nic. */
function odlozHlaseni(text: string): void {
  try {
    window.sessionStorage.setItem(KLIC_ODLOZENEHO_HLASENI, text);
  } catch {
    // Paměť sezení není: hlášení se neukáže, nic dalšího se nestane.
  }
}

/** Vrátí a smaže hlášení odložené před načtením stránky; null, když žádné není. */
function vyzvedniHlaseni(): string | null {
  try {
    const text = window.sessionStorage.getItem(KLIC_ODLOZENEHO_HLASENI);
    if (text !== null) window.sessionStorage.removeItem(KLIC_ODLOZENEHO_HLASENI);
    return text;
  } catch {
    return null;
  }
}

/** Volný okraj kolem výřezu při zobrazení celého výkresu, v pixelech. */
const OKRAJ_VYKRESU = 28;
const KROK_ZOOMU_TLACITKEM = 1.25;
/** Poloměr, ze kterého prst nástrojem výběru chytí vybraný styčník: polovina cíle pro prst (44 px). */
const DOSAH_PRSTU = 22;
/**
 * Z jaké vzdálenosti kurzoru (px) konec kresleného prutu chytí styčník, kotvu nebo dřík pilíře
 * (`Editor.tahni`). V pixelech, ne v metrech: při malém přiblížení je metr rastru jen pár
 * pixelů a minout styčník o osm z nich znamenalo skončit uprostřed dílu mostovky. Celý dosah
 * platí jen tam, kde by tah jinak skončil na těle prutu; z volného bodu rastru styčník konec
 * přetáhne nejvýš z tří čtvrtin metru (`PRITAH_KONCE` v editoru), aby každý bod rastru zůstal
 * dosažitelný. Kde je metr širší než dvojnásobek dosahu, se nemění nic. Prst má `DOSAH_PRSTU`.
 */
const DOSAH_KONCE_TAHU = 10;
/** Jak daleko od prutu se při zkoušce ještě počítá kliknutí na něj, v pixelech. */
const DOSAH_KLIKNUTI = 9;
/** Jak blízko značce na časové ose musí ukazatel být, aby se ukázal její popis (pixely). */
const DOSAH_ZNACKY_OSY = 7;
/** Totéž pro prst, px. */
const DOSAH_ZNACKY_DOTYKEM = 18;
/** Jak dlouho po zvednutí prstu zůstane popis značky nad osou, ms. */
const DOBA_BUBLINY_PO_DOTYKU = 3000;
/** Kolik porušení výsledek vypíše jmenovitě; zbytek shrne počtem. */
const NEJVIC_VYPSANYCH_PORUSENI = 5;
/** Po jaké době zmizí hlášení, které na nic nečeká, v milisekundách. */
const DOBA_HLASENI = 6000;
/** Jak dlouho výkres zvýrazňuje pruty, které vyměnilo tlačítko úspory, ms. */
const DOBA_ZVYRAZNENI_VYMENY = 5000;
/**
 * Jak dlouho musí výkres zůstat beze změny, aby hra řekla, že mostovce chybí k břehu poslední
 * díl (ms). Kdo kreslí mostovku díl po dílu, mezi tahy takhle dlouho nečeká.
 */
const KLID_PRED_ZNACKOU = 3500;
/** Jak dlouho svítí tlačítko prvku, který hra sama vybrala po dokončení mostovky, ms. */
const DOBA_PREPNUTI = 2400;
/** O kolik sekund děje posune záznam jeden krok krokování. */
const KROK_ZAZNAMU = 0.02;
/** Brnknutí: kolik newtonů přidá metr tažení myší a největší síla. */
const SILA_NA_METR = 4000;
const NEJVETSI_BRNKNUTI = 8000;
const NEJMENSI_BRNKNUTI = 200;
/** Kolik marných pokusů o kreslení si deník z jedné návštěvy úrovně zapíše. */
const NEJVIC_POKUSU_V_DENIKU = 12;
/** Držené tlačítko kroku: po kolika ms začne opakovat a jak často (ms). */
const PRODLEVA_DRZENI = 400;
const OPAKOVANI_DRZENI = 80;
/** Od jakého průvěsu mostovky pod vlastní tíhou (m) na něj hra při stavbě upozorní. */
const PRUVES_K_HLASENI = 0.1;
/** O kolik musí tužší nebo těžší most odhad zmenšit (podíl), aby ho hra poradila. */
const RADA_OD = 0.8;
/** Jak dlouho trvá jeden oběh tečky po duchovi prutu ve vedeném prvním kroku, ms. */
const DOBA_VEDENI = 2200;
/** Od jakého poměru k dnešnímu odhadu se za pomoc počítá úprava tlumiče, který na mostě už je. */
const UPRAVA_TLUMICE_OD = 0.9;
/**
 * Od jakého poměru hra poradí první laděný tlumič: tlumič je nástroj úrovně, která ho dovoluje,
 * a i menší zlepšení než u ostatních rad (`RADA_OD`) může most dostat pod mez (lávka 8-02 bez
 * tlumiče: jeden tlumič stáhne odhad na 83 %, a to stačí).
 */
const NOVY_TLUMIC_OD = 0.95;
/** Jak blízko (podíl frekvence) musí být číslo z pokusu vlastní frekvenci, aby šlo o ni. */
const SHODA_POKUSU = 0.06;
/** Za jak dlouho (s) kreslené zvětšení pohybu doběhne k cíli. */
const DOBA_NABEHU_ZVETSENI = 0.35;
/** Nejkratší osa frekvencí, Hz; delší je jen tam, kde lidé most budí i výš. */
const NEJMENSI_ROZSAH_OSY = 6;
/** Kolik hertzů musí zbýt mezi nejvyšší složkou kroku a koncem osy. */
const OKRAJ_OSY = 0.2;
/** Prodleva mezi úpravou návrhu a žádostí o rozbor, v milisekundách. */
const PRODLEVA_ROZBORU = 200;
/** Budič: amplituda síly v newtonech, rozsah a doba přelaďování, doba stálého rytmu a krok nastavení. */
const SILA_BUDICE = 2000;
const ROZSAH_BUDICE = { od: 0.5, do: 6, trvani: 80 };
const TRVANI_STALEHO_RYTMU = 14;
const KROK_BUDICE = 0.05;
/** Animace tvaru kmitání při stavbě: kolikrát za sekundu se most zhoupne a jak daleko (podíl rozpětí). */
const FREKVENCE_ANIMACE = 0.8;
const VYCHYLKA_ANIMACE = 0.035;
/** Jak daleko do stran zvuk zní, když je jeho zdroj na kraji plátna (1 je úplně v jednom uchu). */
const SIRKA_ZVUKU = 0.85;

/** Jedna zkouška mostu: záznam, který plní pracovní vlákno, a nakonec výsledek. */
/**
 * Přídavek, který se nekreslí tahem, ale kliknutím přidává k tomu, co už stojí: napínák
 * k lanu, svar, dělicí zámek, závaží a laděný tlumič ke styčníku.
 */
type Pridavek = "napinak" | "svar" | "zamek" | "zavazi" | "ladeny";
const PRIDAVKY: readonly Pridavek[] = ["napinak", "svar", "zamek", "zavazi", "ladeny"];

function jePridavek(nastroj: string): nastroj is Pridavek {
  return (PRIDAVKY as readonly string[]).includes(nastroj);
}

/**
 * Zkouška nanečisto, kterou most obstál: je dražší než rozpočet úrovně, takže neprošel
 * (`pruchod` je false), ale nic se na něm nestalo. Není to nezdar stavby: hra neradí, jak most
 * zpevnit, ale nabídne zlevnění.
 */
const drziNanecisto = (v: VysledekZkousky | null | undefined): boolean => v?.nadRozpoctem?.obstal === true;

/** Tlačítko v hlášení nad výkresem: háček `data-akce`, popisek, bublina a co udělá. */
interface AkceHlaseni {
  id: string;
  text: string;
  popis?: string;
  proved: () => void;
}

/**
 * Zpomalený záběr na první poruchu zkoušky (viz `src/hra/rezie.ts`): nejdřív se hledá (záznam
 * ještě nemusí sahat dost daleko), pak je připravený a přehrávání ho vede, nakonec je hotovo.
 */
type StavZaberu =
  | { stav: "hleda"; vynuceno: boolean }
  | {
      stav: "pripraven";
      zaber: Zaber;
      /** Krátký popisek u značky na výkresu. */
      popis: string;
      /** Celá věta do hlášení nad výkresem. */
      veta: string;
      /** Prut, který povolil (pořadí v návrhu); null u sjetí z podpory a u mostu, který se složil. */
      prut: number | null;
      /** Pohled, ze kterého záběr vyjel a do kterého se vrátí; null, dokud nezačal. */
      domov: Kamera | null;
      /** Čas děje, kdy záběr začal, a míra, kterou v tu chvíli už měl mít (viz `miraObrazu`). */
      od: number;
      nabeh: number;
      /** Míra záběru v obrazu při posledním posunu času. */
      mira: number;
      /** Vede záběr i pohled? Ne při omezených animacích a poté, co hráč pohled sám změnil. */
      pohled: boolean;
      /** Vypnutý záběr: nezpomaluje ani nepřibližuje, jen ve chvíli porušení řekne, co povolilo. */
      tichy: boolean;
      /** Kolikrát jsou časy záběru kratší (pomalé přehrávání, stejné porušení podruhé); viz `tempoZaberu`. */
      tempo: number;
      /** Nejnižší rychlost přehrávání v záběru. */
      nejpomaleji: number;
      /** Kde je teď to, co záběr sleduje (padající styčník nebo prut). */
      misto: Bod;
      /** Čím se pozná stejné porušení při další zkoušce: podruhé je záběr kratší. */
      klic: string;
    }
  | { stav: "hotovo" };

/** Co most při zkoušce rozhoupalo, ve dvou chvílích, o kterých výsledek mluví. */
interface KmitaniBehu {
  /** Když kmital nejvíc: k té chvíli patří číslo v protokolu. */
  nejvic: PricinaKmitani;
  /**
   * Když kmitání poprvé přesáhlo mez úrovně: to hráč viděl a hned po tom přišel výsledek.
   * U mostu, který mez nepřesáhl, totéž co `nejvic`.
   */
  rozhodla: PricinaKmitani;
}

/** Jak velkou část mezery mezi mostovkou a závažím laděného tlumiče smí zvětšený pohyb závaží zabrat. */
const MEZERA_ZAVAZI = 0.8;
/** Kolik sekund po prvním překročení meze se čte, co most rozhoupalo: kmitání ještě roste. */
const PO_PREKROCENI = 2;

/**
 * Značka při stavbě po zkoušce, která neprošla: kde to povolilo první (`poruseni`), kde most
 * ležel na zemi (`opreni`), ze které podpory sjel (`sjeti`), nebo kde se most bez klidové polohy
 * houpal přes mez kmitání (`houpani`). Zůstává, dokud se most nezmění.
 */
interface ZnackaPoruchy {
  navrh: NavrhMostu;
  druh: "poruseni" | "opreni" | "sjeti" | "houpani";
  misto: Bod;
  nadpis: string;
  popis: string;
}

interface Beh {
  /** Návrh, který se zkoušel. Dokud ho hráč nezmění, platí pro něj obálka namáhání. */
  navrh: NavrhMostu;
  zaznam: Zaznam;
  ucastnici: PopisUcastnika[];
  udalosti: Udalost[];
  /** Délka děje v sekundách: nejdřív očekávaná, po doběhnutí skutečná. */
  trvani: number;
  spocitanoVse: boolean;
  vysledek: VysledekZkousky | null;
  vysledekUkazan: boolean;
  /** Hráč chtěl skočit na konec dřív, než byl spočítaný. */
  naKonecPoVypoctu: boolean;
  /** Prut, na který hráč při přehrávání klikl (pořadí v návrhu). */
  oznaceny: number | null;
  /** Klidné úseky děje, které se přehrávají zrychleně; spočítají se, až je záznam celý. */
  klidne?: KlidnyUsek[];
  /**
   * O kolik metrů visela mostovka mostu s lany pod výkresem už před zkouškou (značka stavby
   * „dopni lana“); null, když nevisela. Rada k první poruše pak míří na napínáky.
   */
  nedopnuto: number | null;
  /**
   * Lana tohohle mostu už dopnutá jsou a mostovka visela dál: napínáky to nespraví. Klíč rady,
   * co pomůže místo nich; null, když lana dopnutá nejsou nebo dopnutí stačilo.
   */
  dopnutoMarne: string | null;
  /** Tahle zkouška prošla poslední chybějící úrovní kampaně: výsledek vede na závěrečný list. */
  kampanDokoncena?: boolean;
  /** Tahle zkouška uzavřela případ Havarijní komise: kolika změnami a jestli je to lepší než dřív. */
  pripadUzavren?: { zmen: number; lepsi: boolean };
  /** Pokus (brnknutí nebo budič), ne zkouška: nepočítá se do medailí ani do obálky. */
  pokus: boolean;
  /** Budič, kterým se most při pokusu rozkmitával; null u zkoušky a u brnknutí. */
  budic: BudicZkousky | null;
  /** Zkouška do zlomu: bez provozu a bez medailí, ale počítá se do výzvy o únosnost na korunu. */
  zlom: boolean;
  /** Počítá se tahle zkouška do zlomu do výzvy? Jen když most před tím prošel běžnou zkouškou. */
  zlomSePocita: boolean;
  /** Zkoušel se most z odkazu, ve kterém je hráč hostem: do jeho postupu se nepočítá. */
  host: boolean;
  /** Most neměl pod vlastní tíhou klidovou polohu a skládá se od začátku děje. */
  bezRovnovahy: boolean;
  /** Posudek takového mostu (složí se, kde a proč; volný prut); undefined, dokud záznam nesahá dost daleko. */
  posudek?: PosudekStability;
  zaber: StavZaberu;
  /** Klidové polohy brnknutého mostu (střed jeho kmitání); počítají se jednou, až je záznam celý. */
  klid?: Float32Array;
  /** Co most rozhoupalo (null, když se to ze záznamu nepozná); undefined, dokud se to nepočítalo. */
  kmitani?: KmitaniBehu | null;
  /** Hlášení, že kmitání přesáhlo mez úrovně, už při tomhle přehrání zaznělo. */
  kmitaniOhlaseno: boolean;
  /**
   * Nezdar, ke kterému se u výsledku ukáže rada (podruhé po sobě stejně); null, když se rada
   * neukáže, undefined, dokud zkouška nedoběhla.
   */
  rada?: Nezdar | null;
  /** Deník už ví, že se rada u tohohle výsledku ukázala (přehrání znovu ji nezapíše podruhé). */
  radaZapsana?: boolean;
  /** Kolikátý stejný nezdar za sebou to byl (nadpis rady: podruhé, nebo znovu). */
  radaVRade?: number;
  /**
   * U výsledku se ukáže první krok nápovědy (třetí nezdar v návštěvě, viz `nahledNapovedy`);
   * `nahledZapsan`: deník už ho zná.
   */
  nahled?: boolean;
  nahledZapsan?: boolean;
  /** Deník už ví, že pruh výsledku nabídl zlevnění mostu nad rozpočtem. */
  nabidkaZapsana?: boolean;
  /**
   * Styčník návrhu (pořadí), o kterém mluví pruh výsledku, když to není prut: kde most ležel
   * na zemi, ze které podpory sjel, který styčník mostovky nic nedrží. Na výkresu má kroužek.
   */
  oznacenyStycnik?: number | null;
  /** Kde si most lehl na zem; undefined, dokud se nehledalo (`opreniBehu`). */
  opreni?: Opreni | null;
  /** Most bez klidové polohy, který neprošel na kmitání: kde se houpal nejvíc (z výsledku). */
  houpani?: Slozeni | null;
  /**
   * Kolikrát se smí svislý pohyb mostu na výkresu zvětšit, aby byl vidět; 1, dokud zkouška
   * není spočítaná, a u mostu, který se při ní porušil (tam se kreslí skutečné polohy).
   */
  zvetseni: number;
  /** Zvětšení, se kterým se právě kreslí: k cíli se blíží plynule. */
  zvetseniTed: number;
  /** Polohy styčníků se zvětšeným pohybem pro právě kreslený snímek. */
  zvetsene: Float32Array;
  /** Efekty pádu, které se hledají v záznamu, jak přibývá: dopady na hladinu, zlomy a časy pádu lidí. */
  efekty: { splouchnuti: Splouchnuti[]; snimku: number; zlomy: Zlom[]; udalosti: number; pady: (number | undefined)[] };
}

/** Průběhy veličin v čase, jak je sbírá analytický panel ze záznamu zkoušky. */
interface Rady {
  beh: Beh;
  /** Kolik snímků záznamu je už zpracováno. */
  zpracovano: number;
  casy: number[];
  /** Svislý posun styčníku mostovky nejblíž středu rozpětí proti začátku zkoušky, mm. */
  pruhyb: number[];
  stycnik: number;
  vychozi: number;
  /** Okamžité zrychlení mostovky, m/s². */
  kmitani: number[];
  /** Prut, jehož využití se sleduje (pořadí v návrhu), a jeho využití v procentech. */
  prut: number | null;
  vyuziti: number[];
}

function nazevZpusobu(zpusob: number): KlicTextu {
  if (zpusob === ZPUSOB_TAH) return "zkusebna.zpusob.tah";
  if (zpusob === ZPUSOB_TLAK) return "zkusebna.zpusob.tlak";
  if (zpusob === ZPUSOB_OHYB) return "zkusebna.zpusob.ohyb";
  if (zpusob === ZPUSOB_SMYK) return "zkusebna.zpusob.smyk";
  return "zkusebna.zpusob.vzper";
}

function nazevNasledku(nasledek: number): KlicTextu {
  if (nasledek === NASLEDEK_KLOUB) return "zkusebna.nasledek.kloub";
  if (nasledek === NASLEDEK_ODPOJENI) return "zkusebna.nasledek.odpojeni";
  return "zkusebna.nasledek.rozlomeni";
}

function nazevPrvku(id: IdPrvku): string {
  return t(`prvek.${id}`);
}

function vzdalenostOdUsecky(p: Bod, a: Bod, b: Bod): number {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const delka2 = ux * ux + uy * uy;
  let podil = delka2 > 0 ? ((p.x - a.x) * ux + (p.y - a.y) * uy) / delka2 : 0;
  podil = Math.max(0, Math.min(1, podil));
  return Math.hypot(p.x - (a.x + podil * ux), p.y - (a.y + podil * uy));
}

/** Je cílem události pole, do kterého se píše? Klávesové zkratky ho nechávají být. */
function jePsaciPole(cil: EventTarget | null): boolean {
  return cil instanceof Element && cil.closest("textarea, select, input:not([type=range]):not([type=checkbox])") !== null;
}

/**
 * Spustí obrazovku úrovně. `kampan` je pořadí úrovní pro odkaz na další; úroveň mimo
 * kampaň (zkušební výkres) další nemá.
 */
/**
 * Spustí obrazovku úrovně. `sandbox` je nastavení sandboxu, ze kterého úroveň vznikla; s ním
 * má paleta tlačítko pro nastavení údolí a provozu.
 */
/** Most z odkazu, se kterým se úroveň otevírá: přečtený most, nebo důvod, proč přečíst nešel. */
export type MostZOdkazu = { kod: string; navrh: NavrhMostu } | { chyba: "poskozeny" | "novejsi" };

export function spustUroven(
  uroven: Uroven,
  kampan: readonly Uroven[],
  uloziste: Uloziste,
  denik: Denik,
  sandbox: NastaveniSandboxu | null = null,
  odkaz: MostZOdkazu | null = null,
  havarie: PripadHavarie | null = null,
): void {
  prvek("#obrazovka-uroven", HTMLElement).hidden = false;
  /** Pískoviště a Havarijní komise stojí mimo kampaň: bez medailí, rekordů, výzev a galerie. */
  const mimoSoutez = sandbox !== null || havarie !== null;

  // ---- Deník hraní: co hráč v úrovni dělá (viz src/denik/) ----
  // Čas v úrovni běží jen, když je stránka vidět; panel na pozadí se do něj nepočítá.
  const stopky = stopkyViditelnosti();
  const sekundVUrovni = (): number => Math.round(stopky() / 1000);
  const zapis = (druh: string, data?: { [klic: string]: HodnotaDeniku }): void => denik.zapis(druh, data, uroven.id);
  /** Kolik úprav mostu hráč udělal od poslední zkoušky a kolik zkoušek s provozem už pustil. */
  let upravOdZkousky = 0;
  let zkousekVUrovni = 0;
  /** Kdy začal výpočet běžící zkoušky a kdy se otevřelo okno se zadáním, ms. */
  let vypocetOd = 0;
  let zadaniOtevrenoV = Date.now();
  /** Nástroj a prvek, které byly zvolené naposledy; do deníku jde jen změna. */
  let zapsanyNastroj = "";
  const canvas = prvek("#obrazovka-uroven .vykres__platno", HTMLCanvasElement);
  const poleSouradnic = udaj("souradnice");
  const poleMeritka = udaj("meritko");
  const poleHlaseni = udaj("hlaseni");
  const tlacitkoZkousky = prvek('[data-akce="zkouska"]', HTMLButtonElement);
  const tlacitkoPrehrat = prvek('[data-akce="prehrat"]', HTMLButtonElement);
  const tlacitkaRychlosti = [...document.querySelectorAll<HTMLButtonElement>("#obrazovka-uroven [data-rychlost]")];
  const tahlo = prvek("#cas", HTMLInputElement);
  const pruhSpocitano = prvek("#obrazovka-uroven .osa__spocitano", HTMLElement);
  const znackyOsy = prvek("#obrazovka-uroven .osa__znacky", HTMLElement);
  const bublinaOsy = prvek("#obrazovka-uroven .osa__bublina", HTMLElement);
  const panelVysledku = prvek(".vysledek", HTMLElement);
  const tlacitkoSbaleni = prvek('[data-akce="vysledek-sbalit"]', HTMLButtonElement);
  const pruhVysledku = prvek(".vysledek__pruh", HTMLElement);
  const paletaPrvku = prvek(".paleta__prvky", HTMLElement);
  const rozpocet = prvek(".rozpocet", HTMLElement);
  const okno = prvek("#okno", HTMLDialogElement);
  const obsahOkna = prvek("#okno-obsah", HTMLTextAreaElement);
  const oknoZadani = prvek("#okno-zadani", HTMLDialogElement);
  const prepinacCisel = prvek('[data-akce="cisla"]', HTMLButtonElement);
  const tlacitkoZvuku = prvek('[data-akce="zvuk"]', HTMLButtonElement);
  const tlacitkoZvetseni = prvek('[data-akce="zvetseni"]', HTMLButtonElement);
  const tlacitkoCekani = prvek('[data-akce="hlucho"]', HTMLButtonElement);
  /** Zrychlovat při přehrávání čekání, kdy se na mostě nic neděje? */
  let cekaniZapnuto = uloziste.zrychleniCekani;
  const panelAnalyzy = udaj("analyza");
  const tlacitkoAnalyzy = prvek('[data-akce="analyza"]', HTMLButtonElement);
  const platnoKrivky = prvek('[data-udaj="krivka"]', HTMLCanvasElement);

  // ---- Stav ----

  // Skutečný výchozí pohled nastaví až `ukazCelyVykres` na konci, kdy je známá velikost plátna.
  let kamera: Kamera = { x: 0, y: 0, meritko: 20 };
  /** Dokud hráč pohled nezměnil, drží se při změně velikosti okna celý výkres. */
  let pohledJeVychozi = true;
  /** Poslední místo kurzoru na plátně v pixelech; null, když je mimo plátno. */
  let mistoKurzoru: Bod | null = null;
  /** Bod rastru pod kurzorem; null mimo výřez úrovně. */
  let kurzor: Bod | null = null;

  let rezim: "stavba" | "zkouska" = "stavba";
  let nastroj: "kresleni" | "vyber" | "brnknuti" | "budic" | Pridavek = "kresleni";
  /** Hmotnost, kterou dostane nové závaží: ta, kterou hráč nastavil naposledy. */
  let posledniZavazi = Math.min(KROK_ZAVAZI, uroven.nejvetsiZavazi);
  /** Přídavky styčníků, které úroveň dovoluje; v paletě stojí za nosnými prvky. */
  const pridavky: Pridavek[] = [];
  /** Úroveň dovoluje lana: v paletě je napínák a mezi nástroji automatické dopnutí. */
  const smiLana = uroven.povolenePrvky.some((id) => KATALOG[id].druh === "lano");
  const smiPruty = uroven.povolenePrvky.some((id) => KATALOG[id].druh === "prut");
  if (smiLana) pridavky.push("napinak");
  if (uroven.povoleneSvary) pridavky.push("svar");
  // Zámek patří k mostu, který se zvedá.
  if (uroven.pohyb) pridavky.push("zamek");
  if (uroven.nejvetsiZavazi > 0) pridavky.push("zavazi");
  if (uroven.nejvetsiTlumic >= LADENY_TLUMIC.nejmensiHmota) pridavky.push("ladeny");
  /** Rytmus, ve kterém budič bije, v Hz; null znamená přeladit celý rozsah. */
  let rytmusBudice: number | null = null;
  /** Co budič na mostě naměřil: křivka z přelaďování a body ze stálých rytmů. Platí pro `navrh`. */
  let zmereno: { navrh: NavrhMostu; cara: BodKrivky[]; body: BodKrivky[] } | null = null;
  /** Rozdělané brnknutí: styčník (pořadí v návrhu), místo stisku a kurzoru v pixelech plátna. */
  let brnk: { stycnik: number; od: Bod; k: Bod } | null = null;
  /** Rozdělaný tah na výkresu vede prst, ne myš: konec prutu pak chytá styčník z větší dálky. */
  let tahPrstem = false;
  /** Výkres je chvíli beze změny (`hlidejKlid`). */
  let klidStavby = false;
  let casovacKlidu: number | undefined;
  /** Poslední rozbor mostu; undefined, dokud se počítá, null, když most rozebrat nejde. */
  let rozbor: RozborMostu | null | undefined;
  /** Poslední rozbor mostu, který měl klidovou polohu; slouží jako odhad, dokud se počítá nový. */
  let posledniZnamyRozbor: RozborMostu | null = null;
  let idRozboru = 0;
  let casovacRozboru: number | undefined;
  const maLidi = uroven.jizdniRad.some((p) => jeClovek(p.druh));
  /** Ukázka v okně se zadáním; běží, jen dokud je okno otevřené. */
  let ukazka: Ukazka | null = null;
  /** Poslední zkouška; její obálka platí, dokud je `beh.navrh` právě upravovaný návrh. */
  let beh: Beh | null = null;
  let klient: KlientZkousky | null = null;
  /** Výsledky poslední a předposlední dokončené zkoušky, pro porovnání pokusů. */
  let posledniVysledek: VysledekZkousky | null = null;
  let predchoziVysledek: VysledekZkousky | null = null;
  let prehravani: StavPrehravani = { cas: 0, bezi: false, rychlost: 1 };
  const snimek: Snimek = prazdnySnimek();
  let rekord: Rekord | undefined = uloziste.rekord(uroven.id);
  /** Most, který úrovní projde: z něj je nápověda. Sandbox a zkušební výkres žádný nemají. */
  // Zkoušková úroveň nápovědu nemá: referenční mosty jí slouží jen testům a výzvám.
  const reseniUrovne = sandbox || uroven.zkouskova ? undefined : RESENI[uroven.id]?.pruchod;
  /** Nápověda úrovně (soupis a obrys mostu, který projde); null, kde úroveň referenční most nemá. */
  let napoveda: Napoveda | null = null;
  /** Kolik zkoušek s provozem v téhle návštěvě neprošlo; po třetí hra nápovědu nabídne. */
  let nezdaru = 0;
  let napovedaNabidnuta = false;
  /** Hráč už nápovědu otevřel sám: připomínat mu ji nemá smysl. */
  let napovedaPouzita = false;
  /**
   * Běžné zkoušky hráče, které v téhle návštěvě neprošly (pokusy a cizí most z odkazu se
   * nepočítají). Od druhé se v paletě zvýrazní Nápověda, od `NAHLED_PO_NEZDARU` se u výsledku
   * ukáže její první krok (náhled), dokud ji hráč neotevře.
   */
  let nezdaruVNavsteve = 0;
  const NAHLED_PO_NEZDARU = 3;
  /** Odkud hráč nápovědu otevřel naposledy; nese ho událost deníku `napoveda`. */
  let odkudNapovedy: "paleta" | "rada" | "nahled" = "paleta";
  /**
   * Rada po druhém stejném nezdaru (`src/hra/radaPoNezdaru.ts`): co si návštěva pamatuje.
   * Komise a zkouška kapitoly neradí.
   */
  let pametRady = novaPametRady();
  const radiUroven = urovenRadi(uroven, havarie !== null);
  /** Zápisy mostů, které v téhle návštěvě prošly běžnou zkouškou (kvůli výzvě o únosnost). */
  const prosleMosty = new Set<string>();
  /**
   * Krátký otisk návrhu pro paměť prošlých mostů (FNV-1a přes text návrhu) i s verzí fyziky:
   * most, který prošel ve starší fyzice, v nové projít nemusí.
   */
  const fnv = (text: string): string => {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16);
  };
  /**
   * Otisk úrovně: po přeladění úrovně (jiný provoz, rozpočet, prvky) dřívější průchod neplatí.
   * Je to otisk zadání, ne formátu souboru: číslo verze formátu a pole, která zkoušku neovlivní
   * (`zkouskova`), se do něj nepočítají, jinak by každá změna formátu zahodila hráčům paměť
   * prošlých mostů. Verze se píše sedmička, protože do formátu 7 včetně se do otisku počítala.
   */
  const otiskUrovne = fnv(JSON.stringify({ ...uroven, verze: 7, zkouskova: undefined, nejvetsiPruhyb: uroven.nejvetsiPruhyb ?? undefined }));
  const otiskNavrhu = (navrh: NavrhMostu): string => {
    const text = navrhNaText(navrh);
    return `${VERZE_FYZIKY}:${otiskUrovne}:${fnv(text)}:${text.length}`;
  };
  /** Výzvy o efektivitu: co dokázaly referenční mosty a prahy z toho; null, kde úroveň referenční mosty nemá. */
  const zakladVyzevUrovne = zakladVyzev(uroven);
  const prahy = zakladVyzevUrovne ? prahyVyzev(zakladVyzevUrovne) : null;
  let casovacHlaseni: number | undefined;
  /** Ukazovat u prutů čísla využití? */
  let cisla = uloziste.cislaVyuziti;
  const ozvuceni = new Ozvuceni(uloziste.hlasitost);
  ozvuceni.priZmeneStavu = () => obnovZvuk();
  /** Poslech právě přehrávané zkoušky: říká, co má v kterém okamžiku záznamu zaznít. */
  let poslech: Poslech | null = null;
  /** Telefon na výšku: výkres je úzký a panely přes něj zabírají skoro všechno. */
  const jeUzkeOkno = (): boolean => window.matchMedia?.("(max-width: 700px)").matches ?? false;
  /** Je analytický panel rozbalený? V úrovni s rezonanční křivkou začíná otevřený. */
  // V pískovišti je analýza zavřená: zakrývala by kótu rozpětí na prázdném výkresu. Na telefonu
  // také: panel tam zabere celou šířku okna a z výkresu by nezbylo nic.
  let analyzaOtevrena = uroven.rezonancniKrivka && sandbox === null && !jeUzkeOkno();
  /** První porušení poslední zkoušky, která neprošla: značka na výkresu při stavbě, dokud se most nezmění. */
  let posledniPorucha: ZnackaPoruchy | null = null;
  /**
   * Rada, kterou hra ukázala u výsledku (podruhé stejný nezdar): značka prvního porušení nebo
   * složení ji při stavbě opakuje, dokud hráč most nezmění. Háček `body[data-rada-u-prutu]`.
   */
  let radaNaVykresu: { navrh: NavrhMostu; druh: string; rada: string } | null = null;
  /** Druhy rady, které patří ke značce prvního porušení na výkresu. */
  const RADY_U_PRUTU: ReadonlySet<string> = new Set(["vzper", "tlak", "tah", "ohyb", "smyk", "nedopnuto"]);
  /** Horní okraj svislé osy rezonanční křivky; drží se, aby bylo vidět, že úprava špičku snížila. */
  let stropKrivky = 0;
  /** Který tvar kmitání se právě na výkresu předvádí (pořadí v rozboru); null žádný. */
  let tvarKmitani: number | null = null;
  /** Průběhy veličin právě zkoušeného mostu pro grafy analytického panelu. */
  let rady: Rady | null = null;
  /** Co grafy naposledy ukazovaly; nové kreslení je potřeba, jen když se to změní. */
  let nakreslenePrubehy = "";
  /** Zpomalené přehrání porušení: kdy skončí a na jakou rychlost se pak přehrávání vrátí. */
  /** Zpomalit a přiblížit první porušení při zkoušce? Volba hráče, pamatuje se. */
  let zaberZapnuty = uloziste.zpomaleniPadu;
  /** Kreslit pohyb celého mostu při zkoušce zvětšeně (aby bylo kmitání vidět)? Volba hráče. */
  let zvetseniZapnuto = uloziste.zvetseniPohybu;
  /** Rychlost, jakou přehrávání právě běží: zvolená, v záběru na porušení nižší. */
  let rychlostTed = 1;

  // Pomocné vlákno pro rozbory mostu a dopínání lan při stavbě; zkoušky mají každá vlastní.
  const pomocny = new KlientZkousky();
  /** Dopínání lan, na jehož výsledek se čeká: číslo žádosti a návrh, pro který platí. */
  let dopinani: { id: number; navrh: NavrhMostu } | null = null;
  /**
   * Poslední dopnutí lan: návrh, který z něj vyšel, a o kolik se mostovka od výkresu liší i potom
   * (m). Dokud hráč most nezmění, hra mu neradí dopnout lana znovu: napínáky už víc nespraví.
   */
  let dopnuto: { navrh: NavrhMostu; po: number; rada: string } | null = null;
  /**
   * Dopnutí proběhlo právě pro tenhle návrh a mostovku do výkresu nedotáhlo: klíč rady, co s tím
   * (proč to napínáky nespraví); null, když dopnutí neproběhlo nebo stačilo.
   */
  const dopnutoMarne = (navrh: NavrhMostu): string | null => (dopnuto !== null && dopnuto.navrh === navrh && dopnuto.po > 0.02 ? dopnuto.rada : null);
  let idDopnuti = 0;
  pomocny.poslouchej((zprava) => {
    if (zprava.typ === "dopnuti") {
      prijmiDopnuti(zprava.id, zprava.dopnuti);
      return;
    }
    // Pád pomocného vlákna: rozpočítané dopnutí už nedorazí, tak ať tlačítko nezůstane zamčené.
    if (zprava.typ === "chyba" && dopinani) {
      prijmiDopnuti(dopinani.id, null);
      return;
    }
    if (zprava.typ !== "rozbor" || zprava.id !== idRozboru) return;
    rozbor = zprava.rozbor;
    if (rozbor?.stabilni) posledniZnamyRozbor = rozbor;
    obnovOsuFrekvenci();
    obnovAnalyzu();
    obnovNapinak();
    obnovLadeniTlumice();
    oznacSlozeni();
    platno.prekresli();
  });

  const ulozeny = uloziste.navrh(uroven.id);
  let naposledUlozeny: NavrhMostu | null = ulozeny ?? null;
  /** Stránka se právě načítá znovu s jinou prací z dílny: výkres už se nesmí uložit přes ni. */
  let neukladat = false;
  // Most z odkazu (sdílení): hráč se na něj dívá jako host. Jeho vlastní most zůstává uložený
  // a nic se nepřepisuje, dokud se sám nerozhodne; odkaz na most, který už má, je obyčejné otevření.
  // V pískovišti je to scénář z odkazu: údolí i most přišly adresou a pískoviště hráče zůstává.
  const zOdkazu = odkaz !== null && "navrh" in odkaz && odkaz.navrh.uroven === uroven.id ? odkaz : null;
  /**
   * Most z odkazu, na který se hráč právě dívá; null, když staví svůj. `odlozeno` je výkres
   * hráče i s historií kroků, když na cizí most nahlíží z vlastní stavby (výzva z odkazu).
   */
  let host: { kod: string; navrh: NavrhMostu; odlozeno?: OdlozenyVykres } | null =
    zOdkazu &&
    !(
      ulozeny &&
      navrhNaText(ulozeny) === navrhNaText(zOdkazu.navrh) &&
      // Scénář, který hráč už má na stole (stejný most ve stejném údolí), je obyčejné otevření.
      (sandbox === null || sandboxNaText(uloziste.sandbox) === sandboxNaText(sandbox))
    )
      ? zOdkazu
      : null;
  /** Jak dopadly běžné zkoušky téhle návštěvy: zápis mostu → prošel bez porušení? */
  const zkouseneMosty = new Map<string, boolean>();
  /**
   * Co jde poslat do žebříčku: otisk běžné zkoušky a zkoušky do zlomu pro most (podle jeho
   * zápisu), se kterým hráč v téhle návštěvě prošel bez porušení. Server si most přepočítá
   * a otisk musí sedět, takže se pamatuje jen to, co zkouška opravdu vrátila.
   */
  const otiskyProZebricek = new Map<string, { bezna?: string; zlom?: string }>();
  /** Proč most po běžné zkoušce téhle návštěvy do žebříčku nesmí: neprošel, něco se na něm porušilo, nebo je nad rozpočtem. */
  const nezdaryProZebricek = new Map<string, "neprosel" | "poruseny" | "drahy">();
  /** Výzva z odkazu: soupeřův most, který má hráč v téhle úrovni překonat cenou. */
  let vyzvaOdkazu: { kod: string; cena: number } | null = sandbox === null ? vyzvaZKodu(uloziste.vyzvaOdkazu(uroven.id)) : null;
  // Případ Havarijní komise začíná mostem, který spadl; rozdělaná oprava má přednost.
  const editor = new Editor(uroven, host?.navrh ?? ulozeny ?? havarie?.most ?? prazdnyNavrh(uroven.id), poZmeneNavrhu);
  // Výchozí stav výkresu není úprava: bez toho by první klik mimo kreslení (výběr, nástroj)
  // zapsal do deníku změnu stavby, která se nestala.
  naposledUlozeny = editor.navrh;
  {
    const medaile = uloziste.rekord(uroven.id)?.medaile;
    zapis("uroven.otevrena", {
      odkaz: host !== null,
      navrh: ulozeny !== undefined && ulozeny.pruty.length > 0,
      prutu: ulozeny?.pruty.length ?? 0,
      medaili: medaile ? Number(medaile.pruchod) + Number(medaile.rozpocet) + Number(medaile.mistrovska) : 0,
    });
    predOdchodem(() => {
      const ted = uloziste.rekord(uroven.id)?.medaile;
      zapis("uroven.opustena", {
        sekund: sekundVUrovni(),
        zkousek: zkousekVUrovni,
        prutu: editor.navrh.pruty.length,
        medaili: ted ? Number(ted.pruchod) + Number(ted.rozpocet) + Number(ted.mistrovska) : 0,
      });
    });
  }

  /** Složky síly kroku lidí úrovně (krok a jeho násobky): zadání se nemění, počítají se jednou. */
  const slozkyLidi = slozkyKroku(uroven);
  /**
   * Kam sahá osa frekvencí a rezonanční křivka: na celý hertz za nejvyšší složku kroku lidí
   * úrovně (s malým okrajem, ať značka neleží na konci osy), nejmíň do 6 Hz. Vlastní
   * frekvence nad tím žádný rytmus lidí nebudí.
   */
  const ROZSAH_OSY = Math.min(ROZSAH_FREKVENCI, Math.max(NEJMENSI_ROZSAH_OSY, Math.ceil(nejvyssiSlozka(slozkyLidi) + OKRAJ_OSY)));

  // ---- Výkres ----

  const platno = new Platno(canvas, kresli, () => {
    // Běžící záběr by se vrátil do pohledu spočítaného pro staré plátno: končí hned. Záběr,
    // který se teprve hledá nebo čeká, zůstává (na telefonu se plátno zvětší hned po spuštění
    // zkoušky, když se schová paleta).
    if (beh?.zaber.stav === "pripraven" && beh.zaber.domov) zrusZaber();
    if (pohledJeVychozi) kamera = pohledNaCelyVykres();
    obnovPohled();
    uhniAnalyzou();
  });

  function pohledNaCelyVykres(): Kamera {
    return celyVyrez(uroven.vyrez, platno.rozmer, OKRAJ_VYKRESU);
  }

  /** Platí obálka namáhání z poslední zkoušky pro návrh, který je právě na výkresu? */
  function platnaObalka(): VysledekZkousky | null {
    return beh !== null && !beh.pokus && beh.vysledek !== null && beh.navrh === editor.navrh ? beh.vysledek : null;
  }

  /**
   * Obálka namáhání, kterou má vidět stavba: co most nesl, dokud byl celý. Po prvním porušení
   * se pruty namáhají pádem; s těmi čísly by po návratu ke stavbě svítila červeně půlka mostu
   * a nebylo by poznat, co povolilo první.
   */
  function obalkaStavby(): VysledekZkousky["obalka"] | null {
    const vysledek = platnaObalka();
    return vysledek ? (vysledek.obalkaDoPoruseni ?? vysledek.obalka) : null;
  }

  /** Cenovky se počítají jednou pro každý návrh, ne při každém překreslení. */
  let cenovky: { navrh: NavrhMostu; drahe: DrahyPrut[] } | null = null;

  /**
   * Pruty, které právě vyměnilo tlačítko úspory (pořadí v návrhu na výkresu): výkres je na pár
   * sekund podloží září, ať je vidět, co se změnilo (samotná tloušťka čáry to neřekne). Platí
   * jen pro návrh, ve kterém vznikly: s další úpravou zmizí. Háček `body[data-vymenene]`
   * (čísla prutů oddělená středníkem).
   */
  let vymenenePruty: { navrh: NavrhMostu; poradi: number[]; od: number } | null = null;

  /**
   * Pruty, u kterých výkres při stavbě ukáže cenovku: nejvýš tři nejdražší mimo mostovku na
   * cestě, dokud je most nad rozpočtem. Komise rozpočet nemá a neradí.
   */
  function cenovkyStavby(): DrahyPrut[] {
    if (havarie !== null || uroven.rozpocet === null) return [];
    if (cenovky?.navrh !== editor.navrh) {
      cenovky = { navrh: editor.navrh, drahe: cenaNavrhu(editor.navrh) > uroven.rozpocet ? nejdrazsiPruty(editor.navrh, uroven) : [] };
    }
    return cenovky.drahe;
  }

  /**
   * Místa, která na plátně zabraly značky stavby nakreslené v právě kresleném snímku (popisek
   * a kroužek): cenovky se kreslí až po nich a vyhnou se jim.
   */
  let mistaZnacek: MistoPopisku[] = [];
  function nakresliSlozeni(...parametry: Parameters<typeof nakresliZnackuStavby>): void {
    mistaZnacek.push(...nakresliZnackuStavby(...parametry));
  }

  /** Spodní vrstva výkresu uložená pro přehrávání zkoušky. */
  const spodekVykresu = new UlozenaVrstva();

  function kresli(ctx: CanvasRenderingContext2D, rozmer: { sirka: number; vyska: number }): void {
    if (rezim === "zkouska" && beh) {
      const cas = prehravani.cas;
      // Loď, která do mostu narazila, se od té chvíle kreslí barvou varování.
      const { odemceno, narazene } = stavPohybu(beh.udalosti, cas);
      // Rastr, voda a terén se při přehrávání nemění: kreslí se jednou a pak se přenášejí.
      const stav = { uroven, kamera, rozmer, kurzor: null, cas, narazeneLode: narazene };
      spodekVykresu.nakresli(ctx, rozmer, `${kamera.x};${kamera.y};${kamera.meritko}`, (kam) => nakresliSpodekVykresu(kam, stav));
      nakresliVrsekVykresu(ctx, stav);
      const stavba = beh.zaznam.stavV(prehravani.cas, snimek);
      if (stavba) {
        // Celý most se kreslí se zvětšeným svislým pohybem: skutečné kmitání je zlomek pixelu.
        // Na konci přehrávání s výsledkem na obrazovce ukazují barvy i čísla obálku celé
        // zkoušky (jako řádek Největší využití a slovníček), během děje okamžité využití.
        const zaZkousku = obalkaNaKonci(beh);
        const kresleny = zaZkousku ? { ...zvetsenySnimek(beh, stavba), vyuziti: vyuzitiZObalky(stavba, zaZkousku) } : zvetsenySnimek(beh, stavba);
        if (beh.oznaceny !== null) zvyrazniPrut(ctx, stavba, beh.oznaceny);
        const oznacenyStycnik = beh.navrh.stycniky[beh.oznacenyStycnik ?? -1];
        if (oznacenyStycnik && !panelVysledku.hidden) nakresliOznaceneMisto(ctx, kamera, rozmer, oznacenyStycnik);
        // Pruty mají při zkoušce stejnou tloušťku jako při stavbě.
        const pruty = beh.navrh.pruty;
        nakresliKonstrukci(
          ctx,
          kamera,
          rozmer,
          stavba,
          kresleny,
          0,
          (e) => {
            const prut = pruty[stavba.prut[e]!];
            return prut ? tloustkaPrutu(prut.prvek, kamera.meritko) : undefined;
          },
          (e) => pruty[stavba.prut[e]!]?.prvek === "kolejiste",
          (e) => valecPrutu(beh!.navrh, stavba.prut[e]!),
          // Šipky zkoušky do zlomu jsou zatížení na metr mostovky, ne síla.
          beh.zlom ? "kN/m" : "kN",
        );
        nakresliZamkyZaznamu(ctx, kamera, rozmer, beh.navrh, kresleny, odemceno);
        nakresliProvoz(ctx, kamera, rozmer, beh.ucastnici, kresleny, beh.efekty.pady);
        // Efekty pádu: trosky v místě zlomu a šplouchnutí toho, co dopadlo do vody.
        const efekty = beh.efekty;
        if (efekty.udalosti < beh.udalosti.length) {
          efekty.udalosti = najdiZlomy(beh.zaznam, beh.udalosti, efekty.udalosti, efekty.zlomy);
          efekty.pady = casyPadu(beh.udalosti, beh.ucastnici);
        }
        nakresliTrosky(ctx, kamera, rozmer, efekty.zlomy, cas);
        if (uroven.hladina !== null) {
          efekty.snimku = najdiSplouchnuti(beh.zaznam, uroven.hladina, efekty.snimku, efekty.splouchnuti);
          nakresliSplouchnuti(ctx, kamera, rozmer, uroven.hladina, efekty.splouchnuti, cas);
        }
        // Čísla využití se kreslí přes vozidla: vlak je delší než most a zakrýval by je celou jízdu.
        if (cisla) nakresliCislaVyuziti(ctx, cislaZeSnimku(stavba, pruty, kresleny.vyuziti));
        // Zpomalený záběr na první porušení: ztmavené okolí, značka a popisek.
        const zab = beh.zaber;
        if (zab.stav === "pripraven" && zab.domov && zab.mira > 0) {
          // Vozidla jsou neprůhledná a prut, o který jde, by zakryla: jeho osa se kreslí znovu navrch.
          if (zab.prut !== null) zvyrazniOsuPrutu(ctx, stavba, zab.prut, zab.mira);
          const dotyk = window.matchMedia?.("(pointer: coarse)").matches ?? false;
          // Hlášení nad výkresem (věta záběru) zabírá horní kus plátna: popisek značky se mu vyhne.
          const vrch = poleHlaseni.textContent ? Math.max(0, poleHlaseni.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top) : 0;
          nakresliZaber(ctx, kamera, rozmer, {
            misto: zab.misto,
            rozsah: zab.zaber.rozsah,
            mira: zab.mira,
            popis: zab.popis,
            rada: t(dotyk ? "zaber.preskocit.dotyk" : "zaber.preskocit"),
            vrch,
          });
        }
        return;
      }
    } else {
      nakresliVykres(ctx, { uroven, kamera, rozmer, kurzor });
    }
    // Stavba, nebo zkouška, ze které ještě nedorazil první snímek.
    mistaZnacek = [];
    const stavi = rezim === "stavba";
    const svet = stavi && mistoKurzoru ? obrazNaSvet(kamera, rozmer, mistoKurzoru) : null;
    const obalka = obalkaStavby();
    // Pruty, které právě vyměnilo tlačítko úspory: zář pod nimi, pár sekund.
    if (stavi && vymenenePruty?.navrh === editor.navrh) {
      const podleId = new Map(editor.navrh.stycniky.map((st) => [st.id, st]));
      const stari = performance.now() - vymenenePruty.od;
      nakresliVymenene(
        ctx,
        vymenenePruty.poradi.flatMap((i) => {
          const prut = editor.navrh.pruty[i];
          const a = prut && podleId.get(prut.a);
          const b = prut && podleId.get(prut.b);
          return a && b ? [{ a: bodNavrhu(a), b: bodNavrhu(b), tloustka: tloustkaPrutu(prut.prvek, kamera.meritko) }] : [];
        }),
        (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false) ? null : stari / DOBA_ZVYRAZNENI_VYMENY,
      );
    }
    nakresliNavrh(ctx, kamera, rozmer, {
      navrh: stavi ? navrhVPohybu() : editor.navrh,
      vybranePruty: editor.vybranePruty,
      vybraneStycniky: editor.vybraneStycniky,
      tah: stavi ? editor.tah : null,
      zacatek: svet && nastroj === "kresleni" ? editor.mistoZacatku(svet) : null,
      problemy: prekazkyZkousky(editor.navrh, uroven),
      obalka: obalka?.map((o) => ({ vyuziti: o.vyuziti, tah: o.zpusob === ZPUSOB_TAH })) ?? null,
    });
    const popisky = cisla && obalka && !editor.tah ? nakresliCislaVyuziti(ctx, cislaZObalky(obalka.map((o) => o.vyuziti))) : [];
    if (brnk) nakresliBrnknuti(ctx, brnk);
    const obrysNapovedy = stavi ? (napoveda?.obrys ?? null) : null;
    if (obrysNapovedy) nakresliObrys(ctx, obrysNapovedy);
    // Vedený první krok: duch dalšího dílu mostovky. Obrys z nápovědy má přednost.
    const krok = obrysNapovedy ? null : krokVedeni();
    const stavVedeni = krok ? `${krok.od.x};${krok.od.y};${krok.po.x};${krok.po.y}` : undefined;
    if (document.body.dataset.vedeni !== stavVedeni) {
      if (stavVedeni === undefined) delete document.body.dataset.vedeni;
      else document.body.dataset.vedeni = stavVedeni;
    }
    if (krok) {
      const omezeno = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      // Tečka doběhne na konec, chvíli počká a začne znovu; při tažení prutu se nekreslí.
      const faze = Math.min(1, ((performance.now() % DOBA_VEDENI) / DOBA_VEDENI) * 1.4);
      const jinyNastroj = nastroj !== "kresleni" || editor.prvek !== krok.prvek;
      nakresliVedeni(ctx, kamera, rozmer, {
        od: krok.od,
        po: krok.po,
        popis: t(jinyNastroj ? "vedeni.vyber" : krok.prvni ? "vedeni.prvni" : "vedeni.dalsi", { prvek: t(`prvek.${krok.prvek}`) }),
        podpory: uroven.kotvy.map((kotva) => {
          const klic = kotva.typ === "posuvna" ? "vedeni.posuvna" : "vedeni.pevna";
          return { misto: kotva, text: t(klic), kratce: t(`${klic}.kratce`), vlevo: kotva.x <= (krok.od.x + krok.po.x) / 2 };
        }),
        faze: omezeno || editor.tah ? null : faze,
      });
    }
    if (stavi && !editor.tah) {
      // Most, který by se složil vlastní vahou: značka, kde a proč. Při tažení prutu nepřekáží.
      const nalez = nalezStavby();
      // Mostovka, která na trase chybí nebo leží mimo ni: lidé by tam propadli.
      const mezera = mezeraStavby();
      const zaBrehem = mezera ? null : zaBrehemStavby();
      // Most, který si při zkoušce lehl na zem nebo sjel z podpory: kde a co s tím. Pata podpěry
      // na zemi je i volný konec prutu, ale věta o něm by hráči neřekla, proč most neprošel.
      const poruchaMista = posledniPorucha && posledniPorucha.navrh === editor.navrh && posledniPorucha.druh !== "poruseni" ? posledniPorucha : null;
      // Hlášení s tlačítkem Dotáhnout říká totéž co popisek značky: dokud svítí, značka je jen
      // kroužek v místě mezery (na telefonu ležely oba texty přes půlku výkresu).
      if (mezera && poleHlaseni.dataset.mezera === "dotahnout") nakresliOznaceneMisto(ctx, kamera, rozmer, mezera.misto);
      else if (mezera) nakresliSlozeni(ctx, kamera, rozmer, mezera.misto, ...textyMezery(mezera));
      else if (poruchaMista) nakresliSlozeni(ctx, kamera, rozmer, poruchaMista.misto, poruchaMista.nadpis, poruchaMista.popis);
      else if (nalez.slozeni) {
        // Po radě u výsledku (podruhé stejné složení) ji značka opakuje, dokud se most nezmění.
        const rada = radaNaVykresu && radaNaVykresu.navrh === editor.navrh && radaNaVykresu.druh.startsWith("slozeni-") ? ` ${radaNaVykresu.rada}` : "";
        // Kde se mostovka nedá podepřít zespodu, opravuje se stavbou nad ní: popisek patří pod most.
        nakresliSlozeni(ctx, kamera, rozmer, nalez.slozeni.misto, t("slozeni.nadpis"), `${kratceOSlozeni(nalez.slozeni)}${rada ? "." : ""}${rada}`, !lzePodepritZespodu());
      }
      else if (nalez.volny) {
        // Volný konec, který leží na zemi (podpěra svedená do údolí mimo kotvu), „nevisí“: hráč
        // vidí prut, který stojí na dně. Řekne se, proč tam nic nenese (recenze hraním M19).
        const naZemi = nalez.volny.misto.y <= vyskaTerenu(uroven, nalez.volny.misto.x) + 0.5;
        nakresliSlozeni(ctx, kamera, rozmer, nalez.volny.misto, t(naZemi ? "volny.nadpis.naZemi" : "volny.nadpis"), t(naZemi ? "volny.kratce.naZemi" : "volny.kratce", { prut: nalez.volny.prut + 1 }));
      }
      // Po zkoušce, která neprošla: kde to povolilo první. Zůstává do první úpravy mostu.
      else if (posledniPorucha && posledniPorucha.navrh === editor.navrh) {
        // Po radě u výsledku ji značka u prutu opakuje: hráč ji má před očima, když most mění.
        const rada = radaNaVykresu && radaNaVykresu.navrh === editor.navrh && RADY_U_PRUTU.has(radaNaVykresu.druh) ? ` ${radaNaVykresu.rada}` : "";
        nakresliSlozeni(ctx, kamera, rozmer, posledniPorucha.misto, posledniPorucha.nadpis, `${posledniPorucha.popis}${rada ? "." : ""}${rada}`);
      } else if (zaBrehem) {
        nakresliSlozeni(ctx, kamera, rozmer, zaBrehem.misto, t("zaBrehem.nadpis"), t("zaBrehem.kratce"));
      } else {
        // Most, který stojí, ale už vlastní vahou visí hluboko pod výkresem (nedopnutá lana).
        const pruves = pruvesStavby();
        if (pruves) {
          const nadpis = t(pruves.nad ? "pruves.nadpis.nad" : "pruves.nadpis", { mm: celeCislo(Math.round(1000 * pruves.metru)) });
          const rada = dopnutoMarne(editor.navrh) !== null ? "pruves.rada.marne" : pruves.nad ? "pruves.rada.nad" : "pruves.rada";
          // Kde úroveň průhyb hlídá, most s takovou odchylkou zkouškou neprojde: řekni kolik smí.
          const mez = uroven.nejvetsiPruhyb;
          const smi = mez !== null && pruves.metru > mez ? ` ${t("pruves.mez", { mez: celeCislo(Math.round(1000 * mez)) })}` : "";
          nakresliSlozeni(ctx, kamera, rozmer, pruves.misto, nadpis, `${t(rada)}${smi}`);
        }
      }
    }
    // Most nad rozpočtem: cenovky u nejdražších prutů, ať je vidět, kde peníze jsou. Kreslí se
    // nakonec: číslům využití (po zkoušce nanečisto svítí obojí) i značkám stavby se vyhnou.
    const drahe = stavi && !editor.tah ? cenovkyStavby() : [];
    const stavCenovek = drahe.map((d) => `${d.poradi + 1}:${d.cena}`).join(";");
    if ((document.body.dataset.cenovky ?? "") !== stavCenovek) {
      if (stavCenovek === "") delete document.body.dataset.cenovky;
      else document.body.dataset.cenovky = stavCenovek;
    }
    if (drahe.length > 0) {
      const podleId = new Map(editor.navrh.stycniky.map((st) => [st.id, st]));
      nakresliCenovky(
        ctx,
        drahe.flatMap((d) => {
          const prut = editor.navrh.pruty[d.poradi];
          const a = prut && podleId.get(prut.a);
          const b = prut && podleId.get(prut.b);
          return a && b ? [{ a: bodNavrhu(a), b: bodNavrhu(b), text: koruny(d.cena).replace(/[\u00a0\u202f]/g, " ") }] : [];
        }),
        [...popisky, ...mistaZnacek],
      );
    }
  }

  /**
   * Vedený první krok: v první úrovni kampaně, dokud ji hráč neprošel, ukazuje výkres ducha
   * dalšího chybějícího dílu mostovky. Jakmile mostovka vede od břehu k břehu, vedení končí.
   */
  function krokVedeni(): KrokVedeni | null {
    if (!jePrvniUrovenKampane() || rezim !== "stavba" || rekord?.medaile.pruchod) return null;
    return dalsiDilMostovky(editor.navrh, uroven);
  }

  function jePrvniUrovenKampane(): boolean {
    return sandbox === null && havarie === null && uroven.id === kampan[0]?.id;
  }

  // ---- Paleta první kapitoly: základ a „Více“ ----
  // Nováček z 24 tlačítek a odkazů první úrovně potřebuje tři. V první kapitole kampaně proto
  // paleta ukazuje jen Zadání, Nápovědu, základní nástroje a prvky; zbytek (v šabloně označený
  // `data-vedlejsi`) je pod tlačítkem „Více“, jehož stav si hra pamatuje (`Uloziste.paletaVice`).
  // Pískoviště, komise, cizí most z odkazu, výzva z odkazu a další kapitoly mají paletu celou.
  const paleta = prvek("#obrazovka-uroven .paleta", HTMLElement);
  const tlacitkoVice = prvek('[data-akce="paleta-vice"]', HTMLButtonElement);
  const vedlejsiNastroje = udaj("vedlejsi-nastroje");
  const urovenZakladu = sandbox === null && havarie === null && uroven.id.startsWith("1-") && kampan.some((u) => u.id === uroven.id);
  /** Má hráč „Více“ rozbalené? Hráčova volba se pamatuje; rozbalení, které udělala hra sama, ne. */
  let viceOtevreno = uloziste.paletaVice;
  let paletaZkracena: boolean | null = null;

  /**
   * Je paleta zkrácená na základ? Jen v první kapitole a jen u vlastního mostu: host z odkazu
   * a hráč s výzvou z odkazu dostávají věty o Sdílení a vidí paletu celou.
   */
  function jePaletaZkracena(): boolean {
    return urovenZakladu && host === null && vyzvaOdkazu === null;
  }

  /**
   * Zkrácená paleta má Zrcadlit a Vše pryč pod „Více“ ve vlastní dvojici; celá je má mezi
   * nástroji jako dřív (za Výběrem a za Smazat).
   */
  function obnovPaletuVice(): void {
    const zkracena = jePaletaZkracena();
    if (zkracena !== paletaZkracena) {
      paletaZkracena = zkracena;
      const zrcadlit = prvek('[data-akce="zrcadlit"]', HTMLElement);
      const smazatVse = prvek('[data-akce="smazat-vse"]', HTMLElement);
      if (zkracena) vedlejsiNastroje.append(zrcadlit, smazatVse);
      else {
        prvek('[data-akce="vyber"]', HTMLElement).after(zrcadlit);
        prvek('[data-akce="smazat"]', HTMLElement).after(smazatVse);
      }
      vedlejsiNastroje.hidden = !zkracena;
      tlacitkoVice.hidden = !zkracena;
    }
    if (!zkracena) {
      delete paleta.dataset.vice;
      return;
    }
    paleta.dataset.vice = viceOtevreno ? "otevreno" : "zavreno";
    tlacitkoVice.setAttribute("aria-expanded", String(viceOtevreno));
  }

  /** Hráč „Více“ rozbalil nebo sbalil: volba platí i v dalších úrovních první kapitoly. */
  function prepniVice(): void {
    if (!jePaletaZkracena()) return;
    viceOtevreno = !viceOtevreno;
    uloziste.paletaVice = viceOtevreno;
    zapis("paleta.vice", { otevreno: viceOtevreno });
    obnovPaletuVice();
    // Nízká paleta (telefon): rozbalené nástroje by zůstaly pod jejím okrajem a ťuknutí by
    // vypadalo, že nic neudělalo. Tlačítko se posune nahoru a rozbalené je vidět pod ním.
    if (viceOtevreno && vedlejsiNastroje.getBoundingClientRect().bottom > paleta.getBoundingClientRect().bottom) {
      const omezeno = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      tlacitkoVice.scrollIntoView({ block: "start", behavior: omezeno ? "auto" : "smooth" });
    }
  }

  /**
   * Hra hráče posílá na nástroj, který je pod „Více“ (Do zlomu z okna žebříčku, Export z okna
   * sdílení): „Více“ se rozbalí samo, aby hráč tlačítko viděl. Volba hráče se tím nemění.
   */
  function rozbalViceSamo(): void {
    if (!jePaletaZkracena() || viceOtevreno) return;
    viceOtevreno = true;
    zapis("paleta.vice", { otevreno: true, samo: true });
    obnovPaletuVice();
  }

  /**
   * Marný pokus o kreslení (deník `stavba.pokus`): klepnutí na výkres bez tažení, tah, ze kterého
   * nic nevzniklo, nebo gesto dvěma prsty. Zapisuje se jen na začátku stavby (most má nejvýš dva
   * pruty) a nejvýš `NEJVIC_POKUSU_V_DENIKU` za návštěvu úrovně: souhrn podle toho pozná, co na
   * výkresu zkoušel hráč, který nenakreslil ani prut (na dotyku jich z 1-01 odchází 40 %).
   */
  let pokusuZapsano = 0;
  function zapisPokus(jak: "tuknuti" | "tah" | "gesto", duvod?: string): void {
    if (rezim !== "stavba" || pokusuZapsano >= NEJVIC_POKUSU_V_DENIKU || editor.navrh.pruty.length >= 3) return;
    pokusuZapsano += 1;
    const prutu = editor.navrh.pruty.length;
    zapis("stavba.pokus", duvod === undefined ? { jak, prutu } : { jak, duvod, prutu });
  }

  /**
   * Poslední krok vedení: mostovka v první úrovni vede od břehu k břehu a hráč tu ještě nepustil
   * zkoušku. Tlačítko Zkouška se zvýrazní (bez animace při omezeném pohybu, to řeší styl) a krátká
   * bublina pod ním řekne, že teď má most vyzkoušet. Po první zkoušce se to už nevrátí.
   */
  function obnovVyzvuZkousky(): void {
    const tlacitko = prvek('[data-akce="zkouska"]', HTMLButtonElement);
    const bublina = udaj("vyzva-zkousky");
    const ukazat =
      jePrvniUrovenKampane() &&
      rezim === "stavba" &&
      host === null &&
      !rekord?.medaile.pruchod &&
      !uloziste.zkouselPrvniUroven &&
      editor.navrh.pruty.length > 0 &&
      mezeryTras(editor.navrh, uroven).length === 0 &&
      // Most proti pravidlům úrovně a most dražší než rozpočet ke zkoušce nevybízejí. Ten drahý
      // by hra sice pustila nanečisto, ale slovo má hlášení o rozpočtu s tlačítkem výměny:
      // bublina by ho zakryla a hráč by měl na obrazovce dvě výzvy naráz.
      prekazkyZkousky(editor.navrh, uroven, true).length === 0;
    tlacitko.classList.toggle("tlacitko--vyzva", ukazat);
    if (ukazat) document.body.dataset.vyzvaZkousky = "ano";
    else delete document.body.dataset.vyzvaZkousky;
    // Text patří chvíli, kdy je hotová jen mostovka. Kdo staví dál, výzvu už četl: tlačítko
    // zůstává zvýrazněné, ale bublina mu nepřekáží.
    const jenMostovka = editor.navrh.pruty.every((p) => KATALOG[p.prvek].druh === "mostovka");
    bublina.hidden = !ukazat || !jenMostovka || tlacitko.offsetParent === null;
    if (bublina.hidden) return;
    // Bublina visí pod tlačítkem; lišta má skrytý přesah, proto je položená nad stránkou.
    // Na telefonu má lišta pod Zkouškou druhý řádek (Zpět, Smazat): bublina leží až pod ním.
    const misto = tlacitko.getBoundingClientRect();
    const lista = tlacitko.closest(".lista")?.getBoundingClientRect() ?? misto;
    const sirka = bublina.offsetWidth;
    const vlevo = Math.max(8, Math.min(window.innerWidth - sirka - 8, misto.left + misto.width / 2 - sirka / 2));
    bublina.style.left = `${Math.round(vlevo)}px`;
    const dvaRadky = lista.height > 1.8 * misto.height;
    bublina.style.top = `${Math.round((dvaRadky ? lista.bottom : misto.bottom) + 10)}px`;
    bublina.style.setProperty("--sipka", `${Math.round(misto.left + misto.width / 2 - vlevo)}px`);
  }

  /** Obrys mostu z nápovědy: tečkované čáry, kudy vedou jeho pruty, a kroužky ve styčnících. */
  function nakresliObrys(ctx: CanvasRenderingContext2D, most: NavrhMostu): void {
    const podleId = new Map(most.stycniky.map((s) => [s.id, s]));
    ctx.save();
    ctx.lineCap = "butt";
    // Tmavý podklad pod čárkami: obrys je pak vidět i na hranici zakázané zóny a přes šrafy.
    const cary = (): void => {
      ctx.beginPath();
      for (const p of most.pruty) {
        const a = podleId.get(p.a);
        const b = podleId.get(p.b);
        if (!a || !b) continue;
        const od = bodNavrhu(a);
        const po = bodNavrhu(b);
        ctx.moveTo(od.x, od.y);
        ctx.lineTo(po.x, po.y);
      }
      ctx.stroke();
    };
    ctx.strokeStyle = "rgb(8 32 68 / 0.75)";
    ctx.lineWidth = 6;
    cary();
    ctx.strokeStyle = "rgb(255 255 255 / 0.8)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    cary();
    ctx.setLineDash([]);
    ctx.lineWidth = 1.5;
    for (const st of most.stycniky) {
      const misto = bodNavrhu(st);
      ctx.beginPath();
      ctx.arc(misto.x, misto.y, 5, 0, 2 * Math.PI);
      ctx.stroke();
    }
    // Co se z čar vyčíst nedá: přídavky ve styčnících a zdvih pístů.
    // Popisky sousedních styčníků (závaží po čtyřech metrech) by se překryly: ten, který by
    // zasáhl do už položeného, se posune o řádek výš.
    const polozene: { x: number; y: number; sirka: number }[] = [];
    const popisek = (text: string, x: number, pozadovane: number): void => {
      const sirka = ctx.measureText(text).width + 6;
      let y = pozadovane;
      const prekryva = (): boolean => polozene.some((p) => Math.abs(p.y - y) < 15 && x - 3 < p.x + p.sirka + 2 && p.x < x - 3 + sirka + 2);
      for (let pokus = 0; pokus < 4 && prekryva(); pokus++) y -= 15;
      polozene.push({ x: x - 3, y, sirka });
      ctx.fillStyle = "rgb(8 32 68 / 0.85)";
      ctx.fillRect(x - 3, y - 7, sirka, 14);
      ctx.fillStyle = "rgb(255 255 255 / 0.9)";
      ctx.fillText(text, x, y);
    };
    ctx.font = `10px ${PISMO}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (const st of [...most.stycniky].sort((a, b) => a.x - b.x || a.y - b.y)) {
      const casti: string[] = [];
      if (st.svar) casti.push(t("napoveda.obrys.svar"));
      if (st.zamek) casti.push(t("napoveda.obrys.zamek"));
      if (st.zavazi) casti.push(t("napoveda.obrys.zavazi", { kg: celeCislo(st.zavazi) }));
      if (st.tlumic) casti.push(t("napoveda.obrys.tlumic", { kg: celeCislo(st.tlumic.hmota) }));
      if (casti.length === 0) continue;
      const misto = bodNavrhu(st);
      popisek(casti.join(" · "), misto.x + 9, misto.y - 12);
    }
    for (const p of most.pruty) {
      if (KATALOG[p.prvek].druh !== "pist") continue;
      const a = podleId.get(p.a);
      const b = podleId.get(p.b);
      if (!a || !b) continue;
      const od = bodNavrhu(a);
      const po = bodNavrhu(b);
      const zdvih = zdvihPistu(p.zdvih, Math.hypot(b.x - a.x, b.y - a.y));
      popisek(
        t("napoveda.obrys.pist", { zdvih: `${zdvih > 0 ? "+" : zdvih < 0 ? "−" : ""}${cislo(Math.abs(zdvih), 1)}` }),
        (od.x + po.x) / 2 + 9,
        (od.y + po.y) / 2,
      );
    }
    ctx.restore();
  }

  /** Síla brnknutí v newtonech podle toho, jak daleko hráč styčník stáhl. */
  /**
   * Návrh tak, jak se má právě nakreslit: když se předvádí tvar kmitání, jsou jeho styčníky
   * vychýlené podle tvaru a houpají se. Rozbor patří právě tomuto návrhu; po každé úpravě
   * se zahodí a spočítá znovu.
   */
  function navrhVPohybu(): NavrhMostu {
    const navrh = editor.navrh;
    const tvar = tvarKmitani !== null ? rozbor?.tvary[tvarKmitani] : undefined;
    if (!tvar || tvar.length !== 2 * navrh.stycniky.length || editor.tah) return navrh;
    const trasa = uroven.trasy[0];
    const rozpeti = trasa ? trasa.konec.x - trasa.zacatek.x : 20;
    const amplituda = Math.max(0.35, Math.min(1.5, VYCHYLKA_ANIMACE * rozpeti));
    const vychylka = amplituda * Math.sin((2 * Math.PI * FREKVENCE_ANIMACE * performance.now()) / 1000);
    return {
      ...navrh,
      stycniky: navrh.stycniky.map((st, i) => ({ ...st, x: st.x + vychylka * tvar[2 * i]!, y: st.y + vychylka * tvar[2 * i + 1]! })),
    };
  }

  function silaBrnknuti(b: { od: Bod; k: Bod }): number {
    const metru = Math.max(0, b.k.y - b.od.y) / kamera.meritko;
    return Math.min(NEJVETSI_BRNKNUTI, metru * SILA_NA_METR);
  }

  /** Šipka tahu od styčníku dolů s velikostí síly. */
  function nakresliBrnknuti(ctx: CanvasRenderingContext2D, b: { stycnik: number; od: Bod; k: Bod }): void {
    const st = editor.navrh.stycniky[b.stycnik];
    if (!st) return;
    const pata = bodNavrhu(st);
    const delka = Math.max(0, b.k.y - b.od.y);
    if (delka < 4) return;
    const hrot = { x: pata.x, y: pata.y + delka };
    ctx.save();
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(pata.x, pata.y);
    ctx.lineTo(hrot.x, hrot.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hrot.x, hrot.y + 2);
    ctx.lineTo(hrot.x - 6, hrot.y - 9);
    ctx.lineTo(hrot.x + 6, hrot.y - 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Poloha styčníku návrhu na plátně. */
  function bodNavrhu(stycnik: { x: number; y: number }): Bod {
    return svetNaObraz(kamera, platno.rozmer, stycnik);
  }

  /** Čísla využití pro stavbu: největší využití každého prutu z poslední zkoušky. */
  function cislaZObalky(vyuziti: readonly number[]): CisloVyuziti[] {
    const navrh = editor.navrh;
    const podleId = new Map(navrh.stycniky.map((st) => [st.id, st]));
    const polozky: CisloVyuziti[] = [];
    navrh.pruty.forEach((prut, poradi) => {
      const a = podleId.get(prut.a);
      const b = podleId.get(prut.b);
      if (a && b) polozky.push({ a: bodNavrhu(a), b: bodNavrhu(b), vyuziti: vyuziti[poradi] ?? 0 });
    });
    return polozky;
  }

  /**
   * Čísla využití pro přehrávání: u každého prutu návrhu největší okamžité využití jeho
   * prvků. Číslo sedí mezi koncovými styčníky prutu, takže po prutu neposkakuje, i když je
   * uvnitř rozdělený na víc dílů.
   */
  function cislaZeSnimku(stavba: Topologie, pruty: readonly { a: number; b: number }[], vyuzitiPrvku: ArrayLike<number>): CisloVyuziti[] {
    const nejvetsi = new Float32Array(pruty.length);
    for (let e = 0; e < stavba.prvekA.length; e++) {
      const prut = stavba.prut[e]!;
      if (prut < 0 || prut >= pruty.length || stavba.cara[e] === CARA_SKRYTA) continue;
      const vyuziti = Math.abs(vyuzitiPrvku[e] ?? 0);
      if (vyuziti > nejvetsi[prut]!) nejvetsi[prut] = vyuziti;
    }
    // Styčníky návrhu jsou v soustavě první a ve stejném pořadí.
    const poradiStycniku = new Map(beh?.navrh.stycniky.map((st, i) => [st.id, i]) ?? []);
    // Které pruty číslo dostanou, určuje obálka celé zkoušky (jakmile je spočítaná), ne okamžik:
    // jinak popisky během jízdy přeskakují z prutu na prut.
    const obalka = beh?.vysledek?.obalka;
    const polozky: CisloVyuziti[] = [];
    pruty.forEach((prut, poradi) => {
      const a = poradiStycniku.get(prut.a);
      const b = poradiStycniku.get(prut.b);
      if (a === undefined || b === undefined) return;
      const polozka: CisloVyuziti = { a: bodSnimku(a), b: bodSnimku(b), vyuziti: nejvetsi[poradi]! };
      const zaZkousku = obalka?.[poradi]?.vyuziti;
      if (zaZkousku !== undefined) polozka.vaha = zaZkousku;
      polozky.push(polozka);
    });
    return polozky;
  }

  /**
   * Obálka zkoušky, kterou výkres ukazuje místo okamžitého využití: jen když přehrávání doběhlo
   * na konec a výsledek je na obrazovce. Po porušení obálka z doby, kdy byl most celý (stejná
   * jako v řádku Největší využití). Jinak null.
   */
  function obalkaNaKonci(b: Beh): VysledekZkousky["obalka"] | null {
    const v = b.vysledek;
    if (!v || !b.spocitanoVse || panelVysledku.hidden || prehravani.cas < delkaDeje(b) - 1e-6) return null;
    return v.obalkaDoPoruseni ?? v.obalka;
  }

  /** Využití prvků stavby podle obálky jejich prutů; znaménko (tah, tlak) podle toho, čím prut nejvíc trpěl. */
  function vyuzitiZObalky(stavba: Topologie, obalka: VysledekZkousky["obalka"]): Float32Array {
    const vysledek = new Float32Array(stavba.prvekA.length);
    for (let e = 0; e < vysledek.length; e++) {
      const o = obalka[stavba.prut[e]!];
      if (!o) continue;
      const okamzite = snimek.vyuziti[e] ?? 0;
      const znamenko = o.zpusob === ZPUSOB_TAH ? 1 : o.zpusob === ZPUSOB_TLAK || o.zpusob === ZPUSOB_VZPER ? -1 : okamzite < 0 ? -1 : 1;
      vysledek[e] = znamenko * o.vyuziti;
    }
    return vysledek;
  }

  /** Podloží prut světlou září, aby šel při přehrávání najít. */
  function zvyrazniPrut(ctx: CanvasRenderingContext2D, stavba: Topologie, prut: number): void {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(143, 208, 255, 0.6)";
    ctx.lineWidth = tloustkaPrutu(editor.navrh.pruty[prut]?.prvek ?? "drevo-lehke", kamera.meritko) + 10;
    ctx.beginPath();
    for (let e = 0; e < stavba.prvekA.length; e++) {
      if (stavba.prut[e] !== prut || stavba.cara[e] === CARA_SKRYTA) continue;
      const a = bodSnimku(stavba.prvekA[e]!);
      const b = bodSnimku(stavba.prvekB[e]!);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Osa prutu žlutou čárkovanou čarou přes všechno ostatní: v záběru je tak vidět i prut, přes
   * který zrovna jede auto. `mira` je průhlednost od 0 do 1.
   */
  function zvyrazniOsuPrutu(ctx: CanvasRenderingContext2D, stavba: Topologie, prut: number, mira: number): void {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, mira));
    ctx.lineCap = "butt";
    ctx.strokeStyle = BARVY.varovani;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    for (let e = 0; e < stavba.prvekA.length; e++) {
      if (stavba.prut[e] !== prut || stavba.cara[e] === CARA_SKRYTA) continue;
      const a = bodSnimku(stavba.prvekA[e]!);
      const b = bodSnimku(stavba.prvekB[e]!);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Polohy styčníků, jak jsou právě nakreslené: skutečné, nebo se zvětšeným pohybem. */
  let kreslenePolohy: Float32Array | null = null;

  /** Poloha styčníku z právě zobrazeného snímku záznamu (jak je nakreslený), v pixelech plátna. */
  function bodSnimku(stycnik: number): Bod {
    const polohy = kreslenePolohy ?? snimek.polohy;
    return svetNaObraz(kamera, platno.rozmer, { x: polohy[2 * stycnik]!, y: polohy[2 * stycnik + 1]! });
  }

  /** Jak velký průhyb (m) má po zvětšení na výkresu vypadat: pár procent rozpětí. */
  function viditelnyPruhyb(): number {
    const trasa = uroven.trasy[0];
    const rozpeti = trasa ? Math.abs(trasa.konec.x - trasa.zacatek.x) : 20;
    return Math.max(0.3, Math.min(0.8, 0.02 * rozpeti));
  }

  /**
   * Kolikrát se u zkoušky `b` smí pohyb zvětšit: jen tam, kde jde o kmitání (úrovně s osou
   * frekvencí a pokusy), most zůstal celý a nezvedá se. Počítá se z celého záznamu, takže až
   * po doběhnutí výpočtu.
   */
  function spocitejZvetseni(b: Beh): number {
    if (!uroven.osaFrekvenci || b.zlom || uroven.pohyb || b.bezRovnovahy) return 1;
    const stavba = b.zaznam.topologie[0];
    const vychozi = klidovePolohy(b);
    if (!stavba || !vychozi || b.zaznam.topologie.length !== 1) return 1;
    let vychylka = 0;
    let zavazi = 0;
    for (const s of b.zaznam.snimky) {
      vychylka = Math.max(vychylka, nejvetsiVychylka(stavba, vychozi, s.polohy));
      zavazi = Math.max(zavazi, nejvetsiPohybZavazi(stavba, vychozi, s.polohy));
    }
    // Zvětšení určuje most; závaží laděného tlumiče ho jen omezí, aby nakreslené nevjelo do mostovky.
    const podleMostu = hezkeZvetseni(vychylka, viditelnyPruhyb());
    return zavazi > 0 ? Math.min(podleMostu, hezkeZvetseni(zavazi, MEZERA_ZAVAZI * LADENY_TLUMIC.zaves)) : podleMostu;
  }

  /**
   * Polohy, proti kterým se pohyb mostu zvětšuje: klidové. Zkouška v klidu začíná, takže je to
   * první snímek. Brnknutý most začíná vychýlený a klid je střed jeho kmitání: průměr poloh
   * přes celý záznam.
   */
  function klidovePolohy(b: Beh): Float32Array | undefined {
    const prvni = b.zaznam.snimky[0]?.polohy;
    if (!prvni || !b.pokus || b.zlom || b.budic) return prvni;
    b.klid ??= stredniPolohy(b.zaznam.snimky.filter((x) => x.topologie === 0).map((x) => x.polohy));
    return b.klid;
  }

  /**
   * Snímek ke kreslení: právě přehrávaný stav, u celého mostu se zvětšeným svislým pohybem
   * proti začátku zkoušky. Lidé a vozidla jdou s mostovkou, síly s místem, kde působí.
   */
  function zvetsenySnimek(b: Beh, stavba: Topologie): Snimek {
    kreslenePolohy = null;
    const nasobek = b.zvetseniTed;
    const vychozi = klidovePolohy(b);
    if (!(nasobek > 1) || !vychozi || snimek.topologie !== 0 || vychozi.length !== snimek.polohy.length) return snimek;
    b.zvetsene = zvetsiPohyb(stavba, vychozi, snimek.polohy, nasobek, b.zvetsene);
    kreslenePolohy = b.zvetsene;
    // Šipky sil (budič) míří do styčníku: posunou se s ním.
    let sily = snimek.sily;
    if (sily.length >= 4) {
      sily = sily.slice();
      for (let k = 0; k + 3 < sily.length; k += 4) {
        for (let i = 0; i < stavba.stycniku; i++) {
          if (Math.abs(snimek.polohy[2 * i]! - sily[k]!) < 1e-4 && Math.abs(snimek.polohy[2 * i + 1]! - sily[k + 1]!) < 1e-4) {
            sily[k + 1] = b.zvetsene[2 * i + 1]!;
            break;
          }
        }
      }
    }
    return { ...snimek, polohy: b.zvetsene, sily };
  }

  /** Tlačítko zvětšení pohybu v legendě: je vidět jen u zkoušky, kde je co zvětšovat. */
  function obnovZvetseni(): void {
    const b = rezim === "zkouska" ? beh : null;
    const nasobek = b?.zvetseni ?? 1;
    tlacitkoZvetseni.hidden = !(nasobek > 1);
    tlacitkoZvetseni.setAttribute("aria-pressed", String(zvetseniZapnuto));
    udaj("zvetseni").textContent = t("legenda.zvetseni", { nasobek: celeCislo(zvetseniZapnuto ? nasobek : 1) });
    // Bublina říká, co je vidět teď a co udělá kliknutí.
    const popis = zvetseniZapnuto ? t("legenda.zvetseni.popis") : t("legenda.zvetseni.popis.skutecne", { nasobek: celeCislo(nasobek) });
    tlacitkoZvetseni.title = popis;
    tlacitkoZvetseni.setAttribute("aria-label", popis);
    document.body.dataset.zvetseni = String(zvetseniZapnuto ? nasobek : 1);
  }

  /**
   * Klidné úseky zkoušky `b`, které se přehrávají zrychleně (viz `klidneUseky`). Známé jsou, až
   * je záznam celý. Brnknutí a zkouška do zlomu je nemají: tam se celou dobu čeká na most sám.
   */
  function klidneUsekyBehu(b: Beh): readonly KlidnyUsek[] {
    if ((b.pokus && !b.budic) || b.zlom || !b.spocitanoVse) return [];
    if (!b.klidne) {
      b.klidne = klidneUsekyZkousky(b.zaznam, {
        mez: MEZ_KMITANI,
        budic: b.budic !== null,
        lode: uroven.lode,
        ucastnici: b.ucastnici,
        udalosti: b.udalosti,
        pocitaSe: (snimek) => lideNaMosteVeSnimku(uroven, b.ucastnici, snimek.provoz, snimek.polohy),
      });
    }
    return b.klidne;
  }

  /** Vypínač zrychlování klidných úseků v legendě: je vidět jen u zkoušky, která nějaký má. */
  function obnovCekani(): void {
    const b = rezim === "zkouska" ? beh : null;
    const useky = b ? klidneUsekyBehu(b) : [];
    tlacitkoCekani.hidden = useky.length === 0;
    tlacitkoCekani.setAttribute("aria-pressed", String(cekaniZapnuto));
    const nasobek = useky.reduce((nejvic, usek) => Math.max(nejvic, usek.rychlost), 1);
    udaj("hlucho").textContent = t("legenda.hlucho", { nasobek: celeCislo(cekaniZapnuto ? nasobek : 1) });
    const popis = cekaniZapnuto ? t("legenda.hlucho.popis") : t("legenda.hlucho.popis.vypnuto", { nasobek: celeCislo(nasobek) });
    tlacitkoCekani.title = popis;
    tlacitkoCekani.setAttribute("aria-label", popis);
  }

  /** Posune kreslené zvětšení o kus k cíli; vrací true, dokud se mění (je třeba překreslovat). */
  function posunZvetseni(b: Beh, uplynulo: number): boolean {
    const cil = zvetseniZapnuto ? b.zvetseni : 1;
    if (b.zvetseniTed === cil) return false;
    // Při omezeném pohybu skokem; jinak plynule, ať most neposkočí.
    const omezeno = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const krok = omezeno ? 1 : Math.min(1, uplynulo / DOBA_NABEHU_ZVETSENI);
    b.zvetseniTed += (cil - b.zvetseniTed) * krok;
    if (Math.abs(cil - b.zvetseniTed) < 0.01 * Math.max(cil, 1)) b.zvetseniTed = cil;
    return true;
  }

  /** Přepočítá vše, co závisí na kameře a kurzoru, a požádá o překreslení. */
  function obnovPohled(): void {
    kurzor = null;
    if (mistoKurzoru && rezim === "stavba") {
      const svet = obrazNaSvet(kamera, platno.rozmer, mistoKurzoru);
      const bod = { x: Math.round(svet.x), y: Math.round(svet.y) };
      if (jeUvnitr(uroven.vyrez, bod)) kurzor = bod;
    }
    poleMeritka.textContent = meritkoVykresu(kamera.meritko);
    poleSouradnic.textContent = kurzor
      ? t("souradnice.bod", { x: cislo(kurzor.x, 0), y: cislo(kurzor.y, 0) })
      : "";
    // Pro testy v prohlížeči: kde na plátně leží který bod světa.
    canvas.dataset.kamera = `${kamera.x};${kamera.y};${kamera.meritko}`;
    obnovRazitko();
    platno.prekresli();
  }

  /**
   * Popisové pole (razítko) v rohu výkresu zprůhlední, když v právě zvoleném pohledu zakrývá
   * kotvu, základ, konec trasy, plavební profil nebo styčník mostu: hráč má vidět, kam staví.
   */
  function obnovRazitko(): void {
    const razitko = prvek("#obrazovka-uroven .pole", HTMLElement);
    const r = razitko.getBoundingClientRect();
    const o = canvas.getBoundingClientRect();
    const okraj = 8;
    const podRazitkem = (b: Bod): boolean => {
      const x = o.left + o.width / 2 + (b.x - kamera.x) * kamera.meritko;
      const y = o.top + o.height / 2 - (b.y - kamera.y) * kamera.meritko;
      return x > r.left - okraj && x < r.right + okraj && y > r.top - okraj && y < r.bottom + okraj;
    };
    const body: Bod[] = [...uroven.kotvy, ...uroven.zaklady, ...editor.navrh.stycniky];
    for (const trasa of uroven.trasy) body.push(trasa.zacatek, trasa.konec);
    if (uroven.hladina !== null) {
      for (const lod of uroven.lode) body.push({ x: lod.xMax, y: uroven.hladina }, { x: lod.xMax, y: uroven.hladina + lod.vyska });
    }
    // Při zkoušce do zlomu je razítko průhledné vždy: šipky zátěže sahají nad most a pod ním
    // leží i údaj o zátěži v legendě.
    const zlom = rezim === "zkouska" && beh?.zlom === true;
    razitko.classList.toggle("pole--pruhledne", r.width > 0 && (zlom || body.some(podRazitkem)));
    // Razítko verdiktu sedí nad popisovým polem; kde by zakrylo konec mostu nebo podporu, zprůhlední.
    const verdikt = udaj("verdikt");
    const v = verdikt.getBoundingClientRect();
    const podVerdiktem = (b: Bod): boolean => {
      const x = o.left + o.width / 2 + (b.x - kamera.x) * kamera.meritko;
      const y = o.top + o.height / 2 - (b.y - kamera.y) * kamera.meritko;
      return x > v.left - okraj && x < v.right + okraj && y > v.top - okraj && y < v.bottom + okraj;
    };
    verdikt.classList.toggle("verdikt--pruhledny", v.width > 0 && body.some(podVerdiktem));
  }

  function zmenPohled(nova: Kamera): void {
    // Hráč si pohled během záběru vzal sám: záběr ho dál nevede ani nevrací. Pohled změněný
    // před záběrem je prostě nový výchozí.
    if (beh?.zaber.stav === "pripraven" && beh.zaber.domov) beh.zaber.pohled = false;
    kamera = omezNaVyrez(nova, uroven.vyrez, platno.rozmer);
    pohledJeVychozi = false;
    obnovPohled();
  }

  function zoomuj(kotva: Bod, faktor: number): void {
    // Oddálit lze nejvýš na celý výkres; na té mezi se pohled rovnou vystředí.
    const nejmensi = pohledNaCelyVykres().meritko;
    const nova = zoomKolem(kamera, platno.rozmer, kotva, faktor, nejmensi);
    if (nova.meritko <= nejmensi) ukazCelyVykres();
    else zmenPohled(nova);
  }

  function zoomujNaStred(faktor: number): void {
    zoomuj({ x: platno.rozmer.sirka / 2, y: platno.rozmer.vyska / 2 }, faktor);
  }

  function ukazCelyVykres(): void {
    if (beh?.zaber.stav === "pripraven" && beh.zaber.domov) beh.zaber.pohled = false;
    kamera = pohledNaCelyVykres();
    pohledJeVychozi = true;
    obnovPohled();
  }

  // ---- Hlášení ----

  /**
   * Hlášení nad výkresem; `akce` přidá za text tlačítko (jde stisknout myší, prstem i klávesnicí:
   * hlášení samo kliknutí propouští na výkres, tlačítko ne). Hlášení s tlačítkem nemá být
   * dočasné: tlačítko nesmí zmizet hráči pod rukou.
   */
  function ukazHlaseni(text: string, druh: "varovani" | "info", docasne: boolean, akce?: AkceHlaseni): void {
    window.clearTimeout(casovacHlaseni);
    poleHlaseni.textContent = text;
    poleHlaseni.dataset.druh = druh;
    delete poleHlaseni.dataset.odmitnuti;
    delete poleHlaseni.dataset.rozpocet;
    if (poleHlaseni.dataset.mezera !== undefined) {
      delete poleHlaseni.dataset.mezera;
      platno.prekresli();
    }
    if (akce) {
      const tlacitko = document.createElement("button");
      tlacitko.type = "button";
      tlacitko.className = "tlacitko vykres__akce";
      tlacitko.dataset.akce = akce.id;
      tlacitko.textContent = akce.text;
      if (akce.popis) tlacitko.title = akce.popis;
      tlacitko.addEventListener("click", akce.proved, { once: true });
      poleHlaseni.append(" ", tlacitko);
    }
    if (docasne) casovacHlaseni = window.setTimeout(skryjHlaseni, DOBA_HLASENI);
  }

  function skryjHlaseni(): void {
    window.clearTimeout(casovacHlaseni);
    poleHlaseni.textContent = "";
    delete poleHlaseni.dataset.odmitnuti;
    delete poleHlaseni.dataset.rozpocet;
    // S nabídkou dotažení mizí i důvod, proč značka mezery na výkresu neměla popisek.
    const mezera = poleHlaseni.dataset.mezera !== undefined;
    delete poleHlaseni.dataset.mezera;
    if (mezera) platno.prekresli();
  }

  // ---- Rozpočet: upozornění při stavbě, výměna mostovky mimo cestu a zlevnění po zkoušce ----

  const jeNadRozpoctem = (navrh: NavrhMostu): boolean => uroven.rozpocet !== null && cenaNavrhu(navrh) > uroven.rozpocet;
  /** O kolik korun je most na výkresu dražší než rozpočet úrovně (0, když se vejde). */
  const oKolikNadRozpoctem = (navrh: NavrhMostu): number => (uroven.rozpocet === null ? 0 : Math.max(0, cenaNavrhu(navrh) - uroven.rozpocet));
  /** Byl most při poslední změně nad rozpočtem? Upozorní se jen na přechod z „vejde se“. */
  let bylNadRozpoctem = jeNadRozpoctem(editor.navrh);

  /**
   * Kde hráč nabídku (výměna mostovky, zlevnění) uviděl a odkud ji pustil: z upozornění při
   * stavbě, po nepuštěné zkoušce do zlomu, po Importu, z pruhu výsledku.
   */
  type MistoVymeny = "stavba" | "zkouska" | "import" | "vysledek";

  /**
   * Vymění editor z těchhle výměn aspoň jeden prut? Zkouší to nanečisto proti pravidlům úrovně
   * (pilíř nesmí končit pahýlem, prvek má největší délku…): výměnu, kterou editor celou odmítne,
   * nemá cenu nabízet. Návrh, který na výkresu není, se ověřit nedá a bere se jako vyměnitelný.
   */
  const pujdeVymenit = (navrh: NavrhMostu, zmeny: readonly { prut: number; prvek: IdPrvku }[]): boolean =>
    navrh !== editor.navrh || editor.vymenPrvky(zmeny, new Set(), true).vymeneno > 0;

  /**
   * Co by šlo vyměnit za levnější prut (pruty z mostovky mimo cestu); null, když nic, když se
   * most zvedá (rameno za opěrou bývá záměr), v Havarijní komisi, kde se počítají změny, a když
   * by editor nevyměnil ani jeden prut (`pujdeVymenit`).
   */
  function moznaVymena(navrh: NavrhMostu): VymenaMostovky | null {
    const vymena = havarie !== null ? null : vymenaMostovky(navrh, uroven);
    return vymena && pujdeVymenit(navrh, vymena.pruty.map((prut) => ({ prut, prvek: vymena.prvek }))) ? vymena : null;
  }

  function nabidkaVymeny(): VymenaMostovky | null {
    return rezim === "stavba" ? moznaVymena(editor.navrh) : null;
  }

  /**
   * Výsledek zkoušky nanečisto, podle kterého jde most na výkresu zlevnit: zkouška téhož návrhu,
   * kterou hráč viděl do konce, most při ní obstál a je nad rozpočtem. Komise neradí.
   */
  function vysledekProZlevneni(): VysledekZkousky | null {
    const v = platnaObalka();
    return havarie === null && v !== null && beh?.vysledekUkazan === true && drziNanecisto(v) ? v : null;
  }

  /**
   * Co hra mostu nad rozpočtem nabídne jedním tlačítkem. Nejdřív výměnu mostovky mimo cestu
   * za nejlevnější prut (mostovka tam nemá co dělat a nabízí se i bez zkoušky); když žádná
   * není (nebo by ji editor celou odmítl) a most při zkoušce nanečisto `poZkousce` obstál bez
   * porušení, zlevnění podle jejích čísel (pruty s rezervou za levnější prvek). Null, když
   * není co nabídnout.
   */
  type NabidkaUspory = { druh: "mostovka"; vymena: VymenaMostovky } | { druh: "zlevneni"; zlevneni: Zlevneni };
  function nabidkaUspory(navrh: NavrhMostu, poZkousce: VysledekZkousky | null): NabidkaUspory | null {
    const vymena = moznaVymena(navrh);
    if (vymena) return { druh: "mostovka", vymena };
    const zlevneni = havarie === null && poZkousce?.neporuseny ? navrhniZlevneni(navrh, uroven, poZkousce.obalka) : null;
    return zlevneni && pujdeVymenit(navrh, zlevneni.vymeny) ? { druh: "zlevneni", zlevneni } : null;
  }

  /** Tlačítko nabídky do hlášení nad výkresem. */
  function akceUspory(nabidka: NabidkaUspory, kde: MistoVymeny): AkceHlaseni {
    return nabidka.druh === "mostovka" ? akceVymeny(nabidka.vymena, kde) : akceZlevneni(nabidka.zlevneni, kde);
  }

  /** Zapíše do deníku, že hra nabídku ukázala: bez toho se neví, kolika hráčům se nabídla. */
  function zapisNabidku(nabidka: NabidkaUspory, kde: MistoVymeny): void {
    const [prutu, usetri] = nabidka.druh === "mostovka" ? [nabidka.vymena.pruty.length, nabidka.vymena.usetri] : [nabidka.zlevneni.vymeny.length, nabidka.zlevneni.usetri];
    zapis("rozpocet.nabidka", { druh: nabidka.druh, kde, prutu, usetri, o: oKolikNadRozpoctem(editor.navrh) });
  }

  /**
   * Popisek tlačítka říká i úsporu („Zlevnit o 50 102 Kč“): bublinu s vysvětlením má jen myš.
   * Částka v něm platí, když editor vymění všechny nabízené pruty; jinak zůstává krátký popisek.
   */
  const vymeniVsechny = (zmeny: readonly { prut: number; prvek: IdPrvku }[]): boolean => editor.vymenPrvky(zmeny, new Set(), true).zustalo === 0;

  function akceVymeny(vymena: VymenaMostovky, kde: MistoVymeny): AkceHlaseni {
    const prvekVymeny = nazevPrvku(vymena.prvek);
    const vsechny = vymeniVsechny(vymena.pruty.map((prut) => ({ prut, prvek: vymena.prvek })));
    return {
      id: "vymenit-mostovku",
      text: vsechny ? t("rozpocet.vymenit.o", { prvek: prvekVymeny, castka: koruny(vymena.usetri) }) : t("rozpocet.vymenit", { prvek: prvekVymeny }),
      popis: t("rozpocet.vymenit.popis", { pocet: celeCislo(vymena.pruty.length), prvek: prvekVymeny, castka: koruny(vymena.usetri) }),
      proved: () => vymenMostovku(kde),
    };
  }

  /** Bublina tlačítka zlevnění: kolik prutů a korun, a že je to odhad. */
  const popisZlevneni = (zlevneni: Zlevneni): string => t("rozpocet.zlevnit.popis", { pocet: celeCislo(zlevneni.vymeny.length), castka: koruny(zlevneni.usetri) });

  function akceZlevneni(zlevneni: Zlevneni, kde: MistoVymeny): AkceHlaseni {
    const text = vymeniVsechny(zlevneni.vymeny) ? t("rozpocet.zlevnit.o", { castka: koruny(zlevneni.usetri) }) : t("rozpocet.zlevnit");
    return { id: "zlevnit", text, popis: popisZlevneni(zlevneni), proved: () => zlevniMost(kde) };
  }

  /** Označí pruty, kterými se návrh na výkresu liší od `pred` (jiný prvek, nebo díly spojené v jeden). */
  function oznacVymenene(pred: NavrhMostu): void {
    const stare = new Set(pred.pruty.map((p) => `${p.id};${p.a};${p.b};${p.prvek}`));
    const poradi = editor.navrh.pruty.flatMap((p, i) => (stare.has(`${p.id};${p.a};${p.b};${p.prvek}`) ? [] : [i]));
    vymenenePruty = poradi.length > 0 ? { navrh: editor.navrh, poradi, od: performance.now() } : null;
    if (vymenenePruty) document.body.dataset.vymenene = poradi.map((i) => i + 1).join(";");
    else delete document.body.dataset.vymenene;
    platno.prekresli();
  }

  /** Zvýraznění vyměněných prutů skončilo (čas, další úprava, zkouška): výkres se překreslí bez něj. */
  function zrusVymenene(): void {
    if (vymenenePruty === null) return;
    vymenenePruty = null;
    delete document.body.dataset.vymenene;
    platno.prekresli();
  }

  /**
   * Krátké hlášení, o kolik je most nad rozpočtem, s jedním tlačítkem, když je co nabídnout
   * (`nabidkaUspory`). Nabídka se do deníku zapíše, jen když se objeví (ne při každé další
   * úpravě, dokud hlášení svítí).
   */
  function hlasNadRozpoctem(kde: MistoVymeny = "stavba"): void {
    if (uroven.rozpocet === null) return;
    const nabidka = rezim === "stavba" ? nabidkaUspory(editor.navrh, vysledekProZlevneni()) : null;
    const akce = nabidka ? akceUspory(nabidka, kde) : undefined;
    const svitila = akce !== undefined && poleHlaseni.querySelector(`[data-akce="${akce.id}"]`) !== null;
    ukazHlaseni(t("rozpocet.prekrocen", { castka: koruny(oKolikNadRozpoctem(editor.navrh)) }), "varovani", false, akce);
    poleHlaseni.dataset.rozpocet = "nad";
    if (nabidka && !svitila) zapisNabidku(nabidka, kde);
  }

  /**
   * Po každé změně návrhu: když cena právě přelezla rozpočet úpravou při stavbě (ne krokem
   * Zpět, Znovu ani Importem), řekne o kolik; jednou na každé překročení. Když se most do
   * rozpočtu vrátí, hlášení o rozpočtu zmizí, ať je odkudkoli (upozornění při stavbě, zkouška
   * do zlomu, Import): poznají se podle `data-rozpocet` na poli hlášení.
   */
  function hlidejRozpocet(): void {
    const nad = jeNadRozpoctem(editor.navrh);
    const byl = bylNadRozpoctem;
    bylNadRozpoctem = nad;
    // Věta o výměně nese cenu mostu po ní: s další změnou (i krokem Zpět) už neplatí.
    if (poleHlaseni.dataset.rozpocet === "vymena") skryjHlaseni();
    if (!nad) {
      if (poleHlaseni.dataset.rozpocet) skryjHlaseni();
      return;
    }
    // Na výkresu je zase návrh, který hráč zkoušel nanečisto (krok Zpět po zlevnění): výsledek
    // zkoušky pro něj pořád platí, tak se hlášení s nabídkou vrátí.
    if (rezim === "stavba" && vysledekProZlevneni() !== null) {
      hlasNadRozpoctem();
      return;
    }
    if (byl) {
      // Hlášení ještě svítí: částka a nabídka platí pro most, jak je teď.
      if (poleHlaseni.dataset.rozpocet) hlasNadRozpoctem();
      return;
    }
    const akce = editor.posledniAkce;
    if (rezim !== "stavba" || akce === "zpet" || akce === "znovu" || akce === "import") return;
    hlasNadRozpoctem();
    zapis("rozpocet.prekrocen", { o: cenaNavrhu(editor.navrh) - uroven.rozpocet!, mimoTrasu: mostovkaMimoTrasy(editor.navrh, uroven) });
  }

  /**
   * Výměna jedním klikem: pruty z mostovky mimo cestu za nejlevnější prut úrovně, jeden krok
   * Zpět. Prut, kterému by výměna porušila pravidlo úrovně, zůstane; hlášení řekne kolik,
   * a novou cenu, nebo o kolik je most pořád nad rozpočtem.
   */
  function vymenMostovku(kde: MistoVymeny): void {
    const vymena = nabidkaVymeny();
    if (!vymena) {
      skryjHlaseni();
      return;
    }
    editor.zrusTah();
    const navrhPred = editor.navrh;
    const pred = cenaNavrhu(editor.navrh);
    const { vymeneno, zustalo, duvod } = editor.vymenPrvek(vymena.pruty, vymena.prvek);
    const po = cenaNavrhu(editor.navrh);
    zapis("rozpocet.vymena", { prutu: vymeneno, usetreno: pred - po, zustalo, kde });
    canvas.focus({ preventScroll: true });
    if (vymeneno === 0) {
      ukazHlaseni(t("rozpocet.vymena.nejde", { duvod: duvod ? textDuvodu(duvod, vymena.prvek) : "" }).trim(), "varovani", true);
      return;
    }
    oznacVymenene(navrhPred);
    const nad = uroven.rozpocet !== null && po > uroven.rozpocet;
    const vety = [
      nad
        ? t("rozpocet.vymeneno.nad", { pocet: celeCislo(vymeneno), castka: koruny(po - uroven.rozpocet!) })
        : t("rozpocet.vymeneno", { pocet: celeCislo(vymeneno), cena: koruny(po) }),
    ];
    if (zustalo > 0) vety.push(t("rozpocet.vymeneno.zustalo", { pocet: celeCislo(zustalo) }));
    // Most pořád nad rozpočtem: hlášení říká další krok (zkoušku) a nemizí samo, jen s další úpravou.
    ukazHlaseni(vety.join(" "), nad || zustalo > 0 ? "varovani" : "info", !nad);
    poleHlaseni.dataset.rozpocet = "vymena";
  }

  /**
   * Zlevnění jedním klikem po zkoušce nanečisto: pruty, kterým zkouška naměřila rezervu, se
   * vymění za levnější prvek (těžký trám za lehký, těžký profil za lehký), jeden krok Zpět.
   * Je to odhad: hlášení řekne kolik prutů, kolik korun a jestli se most do rozpočtu vešel,
   * ne že projde; o tom rozhodne další zkouška.
   */
  function zlevniMost(kde: MistoVymeny): void {
    const nabidka = rezim === "stavba" ? nabidkaUspory(editor.navrh, vysledekProZlevneni()) : null;
    if (nabidka?.druh !== "zlevneni") {
      skryjHlaseni();
      return;
    }
    const { zlevneni } = nabidka;
    editor.zrusTah();
    const navrhPred = editor.navrh;
    const pred = cenaNavrhu(editor.navrh);
    const { vymeneno, zustalo, duvod } = editor.vymenPrvky(zlevneni.vymeny);
    const po = cenaNavrhu(editor.navrh);
    const nad = uroven.rozpocet !== null && po > uroven.rozpocet;
    zapis("rozpocet.zlevneni", { prutu: vymeneno, usetreno: pred - po, zustalo, vRozpoctu: !nad, kde });
    canvas.focus({ preventScroll: true });
    if (vymeneno === 0) {
      ukazHlaseni(t("rozpocet.vymena.nejde", { duvod: duvod ? textDuvodu(duvod, zlevneni.vymeny[0]?.prvek ?? null) : "" }).trim(), "varovani", true);
      return;
    }
    oznacVymenene(navrhPred);
    const data = { pocet: celeCislo(vymeneno), usetreno: koruny(pred - po) };
    const vety = [nad ? t("rozpocet.zlevneno.nad", { ...data, castka: koruny(po - uroven.rozpocet!) }) : t("rozpocet.zlevneno", data)];
    if (zustalo > 0) vety.push(t("rozpocet.vymeneno.zustalo", { pocet: celeCislo(zustalo) }));
    // Hlášení nemizí samo: říká, co se s mostem stalo, a zmizí s další úpravou (`hlidejRozpocet`).
    ukazHlaseni(vety.join(" "), nad || zustalo > 0 ? "varovani" : "info", false);
    poleHlaseni.dataset.rozpocet = "vymena";
  }

  /**
   * Proč zkoušku (nebo most z Importu) nejde pustit. Rozpočet zavírá jen zkoušku do zlomu
   * (běžná zkouška mostu nad rozpočtem proběhne nanečisto): hlášení řekne o kolik, s tlačítkem
   * úspory, když je co nabídnout (`nabidkaUspory`: výměna mostovky, nebo zlevnění podle zkoušky
   * nanečisto, která pro most na výkresu platí), a označí se, aby zmizelo, jakmile se most do
   * rozpočtu vrátí (`hlidejRozpocet`): s tlačítkem samo nemizí a svítilo by dál i nad mostem,
   * který už zkoušku pustí.
   */
  function hlasPrekazku(druh: DruhProblemu, kde: "zkouska" | "import"): void {
    if (druh !== "nad-rozpocet") {
      ukazHlaseni(textDuvodu(druh, null), "varovani", true);
      return;
    }
    const nabidka = rezim === "stavba" ? nabidkaUspory(editor.navrh, vysledekProZlevneni()) : null;
    const akce = nabidka ? akceUspory(nabidka, kde) : undefined;
    const svitila = akce !== undefined && poleHlaseni.querySelector(`[data-akce="${akce.id}"]`) !== null;
    ukazHlaseni(t("zlom.nadRozpocet", { castka: koruny(oKolikNadRozpoctem(editor.navrh)) }), "varovani", akce === undefined, akce);
    poleHlaseni.dataset.rozpocet = "nad";
    if (nabidka && !svitila) zapisNabidku(nabidka, kde);
  }

  /**
   * Řekne, proč editor poslední krok odmítl. Hlášení zmizí samo po chvíli, a hned, jakmile
   * se další krok povede: věta o příliš dlouhém prutu nemá svítit nad mostem, který už je jinak.
   */
  function hlasOdmitnuti(duvod: DruhProblemu, prvekPrutu: IdPrvku | null, dovetek = ""): void {
    ukazHlaseni(`${textDuvodu(duvod, prvekPrutu)}${dovetek}`, "varovani", true);
    poleHlaseni.dataset.odmitnuti = "true";
  }

  function textDuvodu(duvod: DruhProblemu, prvekPrutu: IdPrvku | null): string {
    if (duvod === "nad-rozpocet" && uroven.rozpocet !== null) return t("rozpocet.prekrocen", { castka: koruny(oKolikNadRozpoctem(editor.navrh)) });
    if (duvod === "prut-dlouhy") {
      return prvekPrutu
        ? t("duvod.prut-dlouhy", { prvek: nazevPrvku(prvekPrutu), delka: cislo(KATALOG[prvekPrutu].nejvetsiDelka, 0) })
        : t("duvod.prut-dlouhy.obecne");
    }
    return t(`duvod.${duvod}`);
  }

  /** Háček pro testy: kde se rozdělaný tah chytil pilíře (`body[data-napojeni]`: x;y, víc míst odděluje „|“). */
  function oznacNapojeni(): void {
    const tah = editor.tah;
    const mista = tah?.druh === "prut" || tah?.druh === "posun" ? (tah.napojeni ?? []) : [];
    if (mista.length > 0) document.body.dataset.napojeni = mista.map((b) => `${b.x};${b.y}`).join("|");
    else delete document.body.dataset.napojeni;
  }

  /** Řekne, proč rozdělaný tah nepůjde dokončit; jinak hlášení o tahu skryje. */
  function hlasTah(): void {
    const tah = editor.tah;
    if (!tah || tah.druh === "obdelnik") return;
    const vMiste = tah.k.x === tah.od.x && tah.k.y === tah.od.y;
    if (zkracenyNadbytecne(tah)) ukazHlaseni(t("stavba.mostovkaZkracena"), "info", false);
    else if (tah.duvod && !vMiste) ukazHlaseni(`${textDuvodu(tah.duvod, tah.druh === "prut" ? editor.prvek : null)}${dovetekPosunu(tah, tah.duvod)}`, "varovani", false);
    else if (tah.druh === "prut" && tah.zkraceno && !vMiste) ukazHlaseni(t("stavba.mostovkaZkracena"), "info", false);
    else skryjHlaseni();
  }

  /**
   * Tah mostovky zkrácený na kraj břehu, ze kterého nic nezbylo (mostovka tam už leží): důvod
   * „takový prut už je“ by mátl, hráč táhl jinam. Platí věta o konci mostovky na břehu.
   */
  function zkracenyNadbytecne(tah: Editor["tah"]): boolean {
    return tah !== null && tah.druh === "prut" && tah.zkraceno === true && (tah.duvod === "prut-dvakrat" || tah.duvod === "prut-kratky");
  }

  /**
   * Posun výběru, ve kterém jsou i styčníky v podporách, pravidla často odmítnou proto, že
   * podpory stojí a pruty k nim by se natáhly. Důvod „prut je moc dlouhý“ to sám neřekne;
   * u jiných důvodů (zakázaná zóna, styčník na styčníku) dovětek nepatří.
   */
  function dovetekPosunu(tah: Editor["tah"], duvod: DruhProblemu | null): string {
    const skupina = tah === null || (tah.druh === "posun" && tah.skupina !== undefined);
    return skupina && duvod === "prut-dlouhy" && (editor.posunVyberu?.vPodporach ?? 0) > 0 ? ` ${t("posun.podporyStoji")}` : "";
  }

  /**
   * Věta o největším namáhání prutu. Při stavbě z obálky do prvního porušení (co most nesl,
   * dokud byl celý), při zkoušce z celé: kliknutí na prut tam skáče do okamžiku, o kterém věta mluví.
   */
  function zapisObalky(vysledek: VysledekZkousky, prut: number, cela = false): string {
    const obalka = (cela ? vysledek.obalka : (vysledek.obalkaDoPoruseni ?? vysledek.obalka))[prut];
    // Píst nemá využití, ale sílu: říká se u něj, kolik nejvíc tlačil nebo táhl.
    const jePist = KATALOG[(beh?.navrh ?? editor.navrh).pruty[prut]?.prvek ?? "pruzina"].druh === "pist";
    if (obalka && jePist && obalka.zpusob !== ZPUSOB_ZADNY) {
      return t("obalka.pist", {
        prut: prut + 1,
        sila: `${cislo(Math.abs(obalka.velicina) / 1000, 0)} kN`,
        nejvic: `${cislo(PIST.nejvetsiSila / 1000, 0)} kN`,
        smer: t(obalka.velicina < 0 ? "obalka.pist.tlak" : "obalka.pist.tah"),
        cas: zapisCasu(obalka.cas),
      });
    }
    if (!obalka || obalka.zpusob === ZPUSOB_ZADNY || !(obalka.vyuziti > 0)) {
      return t("obalka.bezNamahani", { prut: prut + 1 });
    }
    return t("obalka.prut", {
      prut: prut + 1,
      vyuziti: procenta(obalka.vyuziti),
      zpusob: t(nazevZpusobu(obalka.zpusob)),
      cas: zapisCasu(obalka.cas),
    });
  }

  /**
   * Řádek s cenou a největší délkou („4 500 Kč/m · do 12 m“) se v úzké paletě zalamuje: číslo
   * se přitom nesmí odtrhnout od jednotky za ním ani od „do“ nebo „≤“ před ním.
   */
  function bezZlomuVCastech(text: string): string {
    return text.replace(/(\d) (?=[^\d\s·+])/g, "$1\u00a0").replace(/(≤|\bdo) (?=\d)/g, "$1\u00a0");
  }

  /** Cena prvku slovy: za metr nebo za kus, s největší délkou. */
  function zapisCenyPrvku(id: IdPrvku): string {
    const polozka = KATALOG[id];
    return "zaMetr" in polozka.cena
      ? t("paleta.cenaZaMetr", { cena: koruny(polozka.cena.zaMetr), delka: cislo(polozka.nejvetsiDelka, 0) })
      : t("paleta.cenaZaKus", { cena: koruny(polozka.cena.zaKus), delka: cislo(polozka.nejvetsiDelka, 0) });
  }

  /**
   * Položka jízdního řádu slovy: krátce pro lištu („0 s → 2× chodec“), nebo celou větou
   * pro okno se zadáním („2× chodec zleva, vyráží v čase 0 s“).
   */
  /** Kdo jede nebo jde: druh provozu s počtem, u vlaku se složením („dav, 120 lidí“). */
  function kdoJede(polozka: Uroven["jizdniRad"][number]): string {
    const klic = `provoz.${polozka.druh}`;
    const nazev = jeKlicTextu(klic) ? t(klic) : t("provoz.jiny");
    const pocet = polozka.pocet ?? 1;
    const skupina = lidiVRade(polozka.druh, uroven.sirkaMostovky) > 1 || polozka.druh === "bezecky-zavod";
    let kdo =
      polozka.druh === "utvar"
        ? t((polozka.kadence ?? 0) >= KADENCE_BEHU ? "provoz.utvar.beh.popis" : "provoz.utvar.popis", { pocet })
        : skupina
          ? t("provoz.skupina.popis", { kdo: nazev, pocet })
          : pocet > 1
            ? t("rad.vice", { pocet, kdo: nazev })
            : nazev;
    if (polozka.druh === "lokomotiva") {
      // Vlak: lokomotiva (nebo víc) a za ní skupiny vozů.
      const casti = [kdo];
      for (const skupina of polozka.vozy ?? []) {
        const vuz = t(`provoz.${skupina.druh}`);
        casti.push(skupina.pocet > 1 ? t("rad.vice", { pocet: skupina.pocet, kdo: vuz }) : vuz);
      }
      kdo = t("provoz.vlak", { slozeni: casti.join(", ") });
    }
    return kdo;
  }

  function zapisJizdy(polozka: Uroven["jizdniRad"][number], vetou = false): string {
    let kdo = kdoJede(polozka);
    // Kde se hraje o rezonanci, patří ke každému člověku i frekvence jeho kroku.
    const rytmus = jeClovek(polozka.druh) ? rytmusLidi(polozka.druh, polozka.kadence) : null;
    if (uroven.osaFrekvenci && rytmus) {
      const klicRytmu =
        polozka.druh === "skakajici-dav" ? "provoz.skoky" : rytmus.rozptyl > 0 ? "provoz.krokKolem" : "provoz.krok";
      kdo = t(klicRytmu, { kdo, f: cislo(rytmus.f, 1) });
    }
    // U vozidel patří k zadání i to, co není obvyklé: jiná rychlost a brzdění na mostě.
    if (polozka.rychlost !== undefined && !jeClovek(polozka.druh)) {
      kdo = t("provoz.rychlost", { kdo, rychlost: cislo(3.6 * polozka.rychlost, 0) });
    }
    const brzdi = polozka.brzdeni !== undefined && umiBrzdit(polozka.druh);
    const stani = polozka.brzdeni ? cislo(polozka.brzdeni.stani, Number.isInteger(polozka.brzdeni.stani) ? 0 : 1) : "";
    const cas = cislo(polozka.cas, Number.isInteger(polozka.cas) ? 0 : 1);
    if (vetou) {
      const odkud = t(polozka.smer === 1 ? "zadani.provoz.zleva" : "zadani.provoz.zprava");
      const veta = t("zadani.provoz.polozka", { kdo, odkud, cas });
      return brzdi ? t("zadani.provoz.brzdi", { veta, stani }) : veta;
    }
    const kratce = t("rad.polozka", { cas, smer: polozka.smer === 1 ? "→" : "←", kdo });
    return brzdi ? t("rad.brzdi", { polozka: kratce }) : kratce;
  }

  // ---- Stavba ----

  function vytvorPaletu(): void {
    paletaPrvku.replaceChildren(
      ...uroven.povolenePrvky.map((id, poradi) => {
        const polozka = KATALOG[id];
        const tlacitko = document.createElement("button");
        tlacitko.type = "button";
        tlacitko.className = "paleta__tlacitko paleta__tlacitko--prvek";
        tlacitko.dataset.prvek = id;
        tlacitko.disabled = !polozka.hotovo;
        const klavesa = document.createElement("kbd");
        klavesa.textContent = String(poradi + 1);
        const nazev = document.createElement("span");
        nazev.className = "paleta__nazev";
        nazev.textContent = nazevPrvku(id);
        const cena = document.createElement("span");
        cena.className = "paleta__cena";
        cena.textContent = bezZlomuVCastech(zapisCenyPrvku(id));
        const ukazka = document.createElement("span");
        ukazka.className = "paleta__ukazka";
        ukazka.style.height = `${Math.round(tloustkaPrutu(id, 30))}px`;
        tlacitko.append(klavesa, nazev, ukazka, cena);
        tlacitko.addEventListener("click", () => zvolPrvek(id));
        return tlacitko;
      }),
      // Přídavky se nekreslí tahem: klik na položku, pak na styčník nebo lano, kam patří.
      ...pridavky.map((ktery, poradi) => {
        const tlacitko = document.createElement("button");
        tlacitko.type = "button";
        tlacitko.className = "paleta__tlacitko paleta__tlacitko--prvek";
        tlacitko.dataset.pridavek = ktery;
        tlacitko.title = t(`paleta.${ktery}.prvek.popis`);
        const klavesa = document.createElement("kbd");
        klavesa.textContent = String(uroven.povolenePrvky.length + poradi + 1);
        const nazev = document.createElement("span");
        nazev.className = "paleta__nazev";
        nazev.textContent = t(`paleta.${ktery}.nazev`);
        const cena = document.createElement("span");
        cena.className = "paleta__cena";
        cena.textContent = bezZlomuVCastech(
          ktery === "ladeny"
            ? t("paleta.ladeny.cena", {
                zaKus: koruny(LADENY_TLUMIC.cenaZaKus),
                zaKg: koruny(LADENY_TLUMIC.cenaZaKg),
                kg: cislo(uroven.nejvetsiTlumic, 0),
              })
            : ktery === "zavazi"
              ? t("paleta.zavazi.cena", { zaKg: koruny(CENA_ZAVAZI), kg: cislo(uroven.nejvetsiZavazi, 0) })
              : ktery === "svar"
                ? t("paleta.svar.cena", { zaPrut: koruny(CENA_SVARU) })
                : ktery === "zamek"
                  ? t("paleta.zamek.cena", { zaKus: koruny(ZAMEK.cena) })
                  : t("paleta.napinak.cena"),
        );
        tlacitko.append(klavesa, nazev, cena);
        tlacitko.addEventListener("click", () => prepniPridavek(ktery));
        return tlacitko;
      }),
    );
  }

  /**
   * Zapne nebo vypne přidávání přídavku kliknutím. Svar a zámek se se styčníky, které hráč
   * vybral nástrojem Výběr, rovnou provedou na nich (tak se dá svařit celý most najednou) a
   * nástroj se nemění. Výběr, který po sobě nechal jiný přídavek (naposledy svařený styčník),
   * se k tomu nepoužije: zámek by jinak skončil tam, kam hráč před chvílí klikl svarem.
   */
  function prepniPridavek(ktery: Pridavek): void {
    if (rezim !== "stavba" || !pridavky.includes(ktery)) return;
    const vlastniVyber = !jePridavek(nastroj) && editor.vybraneStycniky.size > 0;
    if (ktery === "svar" && vlastniVyber) {
      prepniSvar();
      return;
    }
    if (ktery === "zamek" && vlastniVyber) {
      prepniZamek();
      return;
    }
    if (ktery === "napinak" && nastroj !== "napinak" && editor.pocetLan === 0) {
      ukazHlaseni(t("paleta.napinak.bezLan"), "info", true);
      return;
    }
    nastroj = nastroj === ktery ? "kresleni" : ktery;
    editor.zrusTah();
    // Napínák nechá vybraná lana vybraná: jejich nastavení je hned po ruce.
    if (!(nastroj === "napinak" && editor.predpetiVyberu !== null)) editor.zrusVyber();
    if (nastroj === ktery) ukazHlaseni(t(`paleta.${ktery}.navod`), "info", false);
    else skryjHlaseni();
    obnovStavbu();
  }

  /** Kliknutí při přidávání přídavku: vybere styčník nebo lano a přidá mu, co ještě nemá. */
  function povesPridavek(ktery: Pridavek, bod: Bod, misto: Bod): void {
    editor.posledniDuvod = null;
    if (ktery === "napinak") {
      const prut = editor.prutU(bod);
      const lano = prut === null ? undefined : editor.navrh.pruty.find((p) => p.id === prut);
      if (lano && KATALOG[lano.prvek].druh === "lano") {
        skryjHlaseni();
        editor.vyberJenPrut(lano.id);
      } else {
        editor.zrusVyber();
        ukazHlaseni(t("paleta.napinak.navod"), "info", false);
      }
      obnovStavbu();
      return;
    }
    // Kliknutí na bednu, pružinu nebo popisek závaží (tlumiče) jeho nástrojem vybere ten styčník.
    const znacka = ktery === "zavazi" || ktery === "ladeny" ? znackaZatezeU(editor.navrh, kamera, platno.rozmer, misto) : null;
    const id = editor.stycnikU(bod) ?? (znacka?.co === ktery ? znacka.stycnik : null);
    if (id === null) {
      editor.zrusVyber();
      // Svar a zámek patří do styčníku mostu; na prázdném místě (i na prázdné opěře) není kam.
      if (ktery === "svar" || ktery === "zamek") ukazHlaseni(t("paleta.pridavek.bezStycniku"), "info", true);
      obnovStavbu();
      return;
    }
    skryjHlaseni();
    editor.vyberJenStycnik(id);
    if (ktery === "svar") editor.prepniSvar();
    else if (ktery === "zamek") editor.prepniZamek();
    else if (ktery === "ladeny") {
      if (editor.ladenyTlumicVyberu === undefined) zavesLadenyTlumic();
    } else if (editor.zavaziVyberu === 0) {
      // Nové závaží začíná na hmotnosti, kterou hráč nastavil naposledy: stejná závaží v řadě
      // styčníků jsou pak po jednom kliknutí.
      editor.nastavZavaziVyberu(posledniZavazi);
    }
    obnovStavbu();
    if (ktery === "zavazi") varujPredZavazimNaPodpore();
  }

  /** Klávesa S a tlačítko v nastavení: svaří vybrané styčníky, nebo jim svar zruší. */
  function prepniSvar(): void {
    if (rezim !== "stavba" || !uroven.povoleneSvary) return;
    if (editor.svarVyberu === null) prepniPridavek("svar");
    else if (editor.prepniSvar()) skryjHlaseni();
  }

  /** Tlačítko v nastavení: dá vybraným styčníkům dělicí zámek, nebo jim ho odebere. */
  function prepniZamek(): void {
    if (rezim !== "stavba" || !uroven.pohyb) return;
    if (editor.zamekVyberu === null) prepniPridavek("zamek");
    else if (editor.prepniZamek()) skryjHlaseni();
  }

  /**
   * Požádá pomocné vlákno o automatické dopnutí lan. Bez lan nebo s mostem, který porušuje
   * pravidla, poradí, co chybí.
   */
  function dopniLana(): void {
    // Dokud se jedno dopnutí počítá, další žádost by jen čekala za ním ve stejném vlákně.
    if (rezim !== "stavba" || !smiLana || dopinani) return;
    if (editor.pocetLan === 0) {
      ukazHlaseni(t("dopnuti.bezLan"), "info", true);
      return;
    }
    const prekazka = prekazkyZkousky(editor.navrh, uroven)[0];
    if (prekazka) {
      ukazHlaseni(textDuvodu(prekazka.druh, null), "varovani", true);
      return;
    }
    editor.zrusTah();
    idDopnuti += 1;
    dopinani = { id: idDopnuti, navrh: editor.navrh };
    document.body.dataset.dopnuti = "pocita";
    ukazHlaseni(t("dopnuti.pocitaSe"), "info", false);
    pomocny.posli({ typ: "dopnuti", id: idDopnuti, uroven, navrh: editor.navrh });
    obnovStavbu();
  }

  /** Výsledek dopnutí z pomocného vlákna. Platí jen pro návrh, který se od žádosti nezměnil. */
  function prijmiDopnuti(id: number, vysledek: DopnutiLan | null): void {
    if (!dopinani || dopinani.id !== id) return;
    const puvodni = dopinani.navrh;
    dopinani = null;
    if (rezim !== "stavba" || editor.navrh !== puvodni) {
      zapis("dopnuti", { vysledek: "zahozeno" });
      document.body.dataset.dopnuti = "zahozeno";
      // Hlášení „Dopínám lana…“ zmizí; během zkoušky už na liště může být něco jiného.
      if (rezim === "stavba") skryjHlaseni();
      obnovStavbu();
      return;
    }
    if (!vysledek) {
      zapis("dopnuti", { vysledek: "nejde" });
      document.body.dataset.dopnuti = "nejde";
      ukazHlaseni(t("dopnuti.nejde"), "varovani", true);
      obnovStavbu();
      return;
    }
    editor.nastavPredpetiLan(new Map(vysledek.predpeti));
    zapis("dopnuti", {
      vysledek: vysledek.po > 0.02 ? "zbylo" : "hotovo",
      predMm: Number.isFinite(vysledek.pred) ? Math.round(1000 * vysledek.pred) : null,
      poMm: Math.round(10000 * vysledek.po) / 10,
      lan: vysledek.predpeti.length,
    });
    document.body.dataset.dopnuti = "hotovo";
    document.body.dataset.dopnutiOdchylka = (1000 * vysledek.po).toFixed(1);
    const mm = (metry: number): string => cislo(1000 * metry, metry < 0.01 ? 1 : 0);
    // Odchylka přes dva centimetry znamená, že lana nakreslený tvar splnit neumějí: buď by
    // musela nést víc, než bezpečně unesou (nosné lano je moc rovné), nebo jim tvar nesedí.
    // Rada o tvaru nosného lana patří jen visutému mostu (nosné lano přes pylony); most, který
    // lano-nosné používá jako rovné kotevní lano, visutý není. Pylonu, který kotevní lano má,
    // hra neradí „dej mu kotevní lano“: řekne, že je slabé, nebo že mostovka potřebuje ztužit.
    // Stejnou radu dostane i výsledek zkoušky téhož mostu: „dopni lana“ by hráče po marném
    // dopnutí vodilo v kruhu.
    const visuty = rysyMostu(editor.navrh, uroven).soustava === "visuty";
    const pretizeno = vysledek.tah >= NEJVETSI_KLIDOVY_TAH - 0.02;
    const rada = pretizeno
      ? t(visuty ? "dopnuti.rada.pretizeno" : "dopnuti.rada.pretizeno.bezNosneho")
      : visuty
        ? t("dopnuti.rada.zbylo")
        : pylonyMajiKotevniLana(editor.navrh)
          ? t("dopnuti.rada.zbylo.kotveny", radyKLanum())
          : t("dopnuti.rada.zbylo.bezNosneho");
    dopnuto = { navrh: editor.navrh, po: vysledek.po, rada };
    if (vysledek.po > 0.02 && pretizeno) {
      ukazHlaseni(`${t("dopnuti.pretizeno", { po: mm(vysledek.po), podil: procenta(vysledek.tah) })} ${rada} ${t("dopnuti.znovu")}`, "varovani", false);
    } else if (vysledek.po > 0.02) ukazHlaseni(`${t("dopnuti.zbylo", { po: mm(vysledek.po) })} ${rada}`, "varovani", false);
    else {
      ukazHlaseni(
        Number.isFinite(vysledek.pred)
          ? t("dopnuti.hotovo", { pred: mm(vysledek.pred), po: mm(vysledek.po) })
          : t("dopnuti.hotovo.bezPred", { po: mm(vysledek.po) }),
        "info",
        false,
      );
    }
    obnovStavbu();
  }

  /**
   * Nastavení napínáku vybraných lan: o kolik je lano dotažené nebo povolené a jaký tah
   * v něm je pod vlastní tíhou mostu (z rozboru; dokud se počítá, tah se neuvádí).
   */
  function obnovNapinak(): void {
    const predpeti = rezim === "stavba" ? editor.predpetiVyberu : null;
    prvek('[data-nastaveni="predpeti"]', HTMLElement).hidden = predpeti === null;
    if (predpeti === null) {
      delete document.body.dataset.predpeti;
      return;
    }
    const zapisZkraceni = (metry: number): string => {
      const mm = Math.round(1000 * metry);
      if (mm > 0) return t("paleta.napinak.dotazeno", { mm: cislo(mm, 0) });
      return mm < 0 ? t("paleta.napinak.povoleno", { mm: cislo(-mm, 0) }) : t("paleta.napinak.nula");
    };
    const zapis = zapisZkraceni(predpeti.zkraceni);
    const zapisOd = zapisZkraceni(predpeti.nejmensiZkraceni);
    udaj("predpeti").textContent =
      predpeti.ruzne && zapisOd !== zapis ? t("paleta.napinak.ruzne", { od: zapisOd, do: zapis }) : zapis;
    document.body.dataset.predpeti = predpeti.predpeti.toFixed(3);

    // Tah v klidu: největší z vybraných lan a kolik je to z pevnosti.
    let text = t("paleta.napinak.tah.pocitaSe");
    if (rozbor === null || (rozbor && !rozbor.stabilni)) text = t("paleta.napinak.tah.bezKlidu");
    else if (rozbor) {
      let nejvetsi = -1;
      let podil = 0;
      editor.navrh.pruty.forEach((p, poradi) => {
        const tah = rozbor?.tahyLan[poradi];
        if (!editor.vybranePruty.has(p.id) || tah === null || tah === undefined || tah <= nejvetsi) return;
        nejvetsi = tah;
        podil = tah / (vlastnostiPrutu(p.prvek, uroven.sirkaMostovky)?.unosnost.tah ?? Infinity);
      });
      if (nejvetsi >= 0) {
        text =
          nejvetsi > 0
            ? t(podil > 1 ? "paleta.napinak.tah.pretizeno" : "paleta.napinak.tah", { kN: cislo(nejvetsi / 1000, 0), podil: procenta(podil) })
            : t("paleta.napinak.tah.visi");
        document.body.dataset.tahLana = (nejvetsi / 1000).toFixed(1);
      }
    }
    udaj("predpeti-tah").textContent = text;
  }

  function zvolPrvek(id: IdPrvku): void {
    if (rezim !== "stavba" || !KATALOG[id].hotovo) return;
    // Z nástroje přídavku (napínák, svar…) se jde kreslit; jeho výběr se na nový prvek nemění
    // a jeho návod už neplatí.
    if (jePridavek(nastroj)) {
      editor.zrusVyber();
      skryjHlaseni();
    }
    nastroj = "kresleni";
    editor.zvolPrvek(id);
    if (editor.posledniDuvod) hlasOdmitnuti(editor.posledniDuvod, id);
    obnovStavbu();
  }

  /** Volá editor po každé změně návrhu, výběru nebo rozdělaného tahu. */
  function poZmeneNavrhu(): void {
    obnovRazitko();
    oznacPoruchu();
    if (editor.navrh !== naposledUlozeny) hlidejRozpocet();
    prepniNaPrutPoMostovce();
    if (editor.navrh !== naposledUlozeny) {
      // Krok se povedl: důvod, proč editor odmítl ten předchozí, už neplatí.
      if (poleHlaseni.dataset.odmitnuti) skryjHlaseni();
      naposledUlozeny = editor.navrh;
      hlidejKlid();
      // Most z odkazu se neukládá: hráč je v něm host a jeho vlastní most zůstává, jak byl.
      if (!host && !neukladat) uloziste.ulozNavrh(editor.navrh);
      naplanujRozbor();
      zapisUpravu();
    }
    obnovStavbu();
  }

  /**
   * Jakmile mostovka vede po všech trasách od břehu k břehu, vybere se místo ní nejlevnější prut
   * úrovně. Mostovka je v paletě první a nováček z ní jinak postaví i podpěry: most pak stojí
   * víc než rozpočet (26. 11. 2026 hra kvůli tomu v 1-01 až 1-05 nepustila zkoušku třetině hráčů).
   * Platí v úrovních kampaně, dokud je hráč neprošel (kdo úroveň prošel, přestavuje most
   * a mostovku v ruce má schválně), ne v pískovišti, v komisi, u hosta z odkazu a u mostu,
   * který se zvedá (mostovka za opěrou tam bývá rameno křídla). Jen jednou za návštěvu a jen
   * když má hráč mostovku pořád v ruce. Přepíná se ve chvíli, kdy mostovku dokončil nakreslený
   * prut, nebo při otevření úrovně s mostovkou už hotovou (`priOtevreni`); nikdy po kliknutí
   * v paletě, výběru, Importu nebo kroku Zpět (kdo si mostovku vybere sám, tomu ji hra z ruky
   * nebere). Tlačítko nově vybraného prvku v paletě se krátce zvýrazní; mimo 1-01 to řekne
   * i krátké hlášení (v 1-01 ho nováček čte po krocích vedení a další text by tam překážel).
   */
  let mostovkaBylaHotova = false;
  let prvekPrepnut: IdPrvku | null = null;
  let radaOPodepreni = false;
  let casovacPrepnuti: number | undefined;
  const urovenKampane = sandbox === null && havarie === null && kampan.some((u) => u.id === uroven.id);
  function prepniNaPrutPoMostovce(priOtevreni = false): void {
    const prepina = urovenKampane && host === null && !uroven.pohyb && !rekord?.medaile.pruchod;
    const hotova = prepina && editor.navrh.pruty.length > 0 && mezeryTras(editor.navrh, uroven).length === 0;
    // Mostovku dokončil nakreslený prut, nebo tlačítko Dotáhnout k břehu.
    const nakreslena = !mostovkaBylaHotova && editor.navrh !== naposledUlozeny && (editor.posledniAkce === "prut" || editor.posledniAkce === "dotazeni");
    const prave = hotova && (priOtevreni || nakreslena);
    mostovkaBylaHotova = hotova;
    if (!prave || prvekPrepnut !== null || rezim !== "stavba" || nastroj !== "kresleni" || KATALOG[editor.prvek].druh !== "mostovka") return;
    // Volba prvku přepisuje vybrané pruty: s výběrem (po kroku Zpět nebo Znovu) se nepřepíná.
    if (editor.vybranePruty.size > 0) return;
    const prut = levnejsiPrut(uroven, editor.prvek);
    if (!prut) return;
    prvekPrepnut = prut;
    editor.zvolPrvek(prut);
    document.body.dataset.prvekPrepnut = prut;
    zvyrazniPrepnuti(prut);
    // Díl, který mostovku dokončil, mohl most dostat nad rozpočet: upozornění s částkou a výměnou
    // (`hlidejRozpocet` běží těsně předtím) má přednost, přepnutí pak ukáže jen tlačítko v paletě.
    if (!jePrvniUrovenKampane() && !poleHlaseni.dataset.rozpocet) ukazHlaseni(t("vedeni.prepnuto", { prvek: nazevPrvku(prut) }), "info", true);
    zapis("vedeni.prvek", { prvek: prut, kdy: priOtevreni ? "otevreni" : "mostovka" });
  }

  /** Krátce zvýrazní tlačítko prvku v paletě (`data-prepnuto`), ať je přepnutí vidět. */
  function zvyrazniPrepnuti(prut: IdPrvku): void {
    const tlacitko = paletaPrvku.querySelector<HTMLElement>(`[data-prvek="${prut}"]`);
    if (!tlacitko) return;
    window.clearTimeout(casovacPrepnuti);
    tlacitko.dataset.prepnuto = "ano";
    casovacPrepnuti = window.setTimeout(() => delete tlacitko.dataset.prepnuto, DOBA_PREPNUTI);
  }

  /** Zapíše do deníku, čím se most právě změnil a jak teď vypadá. */
  function zapisUpravu(): void {
    upravOdZkousky += 1;
    const navrh = editor.navrh;
    const data: { [klic: string]: HodnotaDeniku } = {
      co: editor.posledniAkce || "jine",
      prutu: navrh.pruty.length,
      stycniku: navrh.stycniky.length,
      cena: cenaNavrhu(navrh),
    };
    const prut = editor.posledniPrut;
    if (prut && editor.posledniAkce === "prut") {
      data.prvek = prut.prvek;
      data.od = [prut.od.x, prut.od.y];
      data.k = [prut.k.x, prut.k.y];
      // Dlouhý tah rozdělený na díly: kolik prutů z něj vzniklo.
      if (prut.dilu) data.dilu = prut.dilu;
      // Tah napojený na pilíř mimo jeho styčníky: v kolika místech se pilíř rozdělil.
      if (prut.napojeno) data.napojeno = prut.napojeno;
    }
    // Posun styčníků: kolik se jich pohnulo, o kolik metrů a jestli tažením, nebo šipkou.
    const posun = editor.posledniPosun;
    if (posun && editor.posledniAkce === "posun") {
      data.posunuto = posun.stycniku;
      data.dx = posun.dx;
      data.dy = posun.dy;
      data.jak = posun.jak;
    }
    zapis("stavba.zmena", data);
  }

  /** Po úpravě návrhu požádá s malou prodlevou o nový rozbor mostu (osa frekvencí, tahy lan). */
  function naplanujRozbor(): void {
    // Rozbor běží v každé úrovni: i bez osy frekvencí a lan hlídá, jestli se most nesloží.
    window.clearTimeout(casovacRozboru);
    rozbor = undefined;
    oznacSlozeni();
    idRozboru += 1;
    const id = idRozboru;
    const navrh = editor.navrh;
    casovacRozboru = window.setTimeout(() => pomocny.posli({ typ: "rozbor", id, uroven, navrh, nasada: nasadaUrovne(uroven) }), PRODLEVA_ROZBORU);
    obnovOsuFrekvenci();
  }

  /** Kdo tak jde, slovy z jízdního řádu. */
  function kdoJde(druh: string): string {
    const klic = `provoz.${druh}`;
    return jeKlicTextu(klic) ? t(klic) : t("provoz.jiny");
  }

  /** Kdo jde daným rytmem: útvar s kadencí běhu jsou běžci, jak o nich mluví zadání. */
  function kdoJdeRytmem(druh: string, rytmus: number): string {
    return druh === "utvar" && rytmus >= KADENCE_BEHU ? t("provoz.utvar.beh") : kdoJde(druh);
  }

  /**
   * Složka kroku slovy: „krok 2,3 Hz“, „dvojnásobek kroku 2,3 Hz“; u lidí bez jednoho rytmu
   * „krok kolem 1,7 Hz“, u skákajícího davu „skákání 2,2 Hz“.
   */
  function slozkaSlovy(slozka: { druh?: string; rytmus: number; nasobek: 1 | 2 | 3 | 4; vTaktu?: boolean; pasmo?: number }): string {
    const kolem = slozka.vTaktu === false ? slozka.druh !== "chodec" && slozka.druh !== "bezec" : (slozka.pasmo ?? 0) > 0;
    const zaklad = slozka.druh === "skakajici-dav" && !kolem ? "frekvence.skoky" : kolem ? "frekvence.slozka.kolem" : "frekvence.slozka";
    return t(`${zaklad}.${slozka.nasobek}`, { krok: cislo(slozka.rytmus, 1) });
  }

  /** Odhad zrychlení slovy: pod 1 m/s² na setiny (meze tam leží blízko sebe), jinak na desetiny. */
  function zrychleniSlovy(zrychleni: number): string {
    return cislo(zrychleni, zrychleni < 1 ? 2 : 1);
  }

  /** Mez kmitání úrovně, m/s². */
  const MEZ_KMITANI = MEZE_KOMFORTU[uroven.nejhorsiKomfort - 1]!;

  /**
   * Změřené kmitání na setiny. Hodnota těsně nad mezí by se zaokrouhlila na mez samu a hráč by
   * četl „2,50, mez 2,5“ u mostu, který neprošel: taková se píše o setinu výš.
   */
  function zmereneKmitani(zrychleni: number): string {
    const text = cislo(zrychleni, 2);
    return zrychleni > MEZ_KMITANI && text === cislo(MEZ_KMITANI, 2) ? cislo(MEZ_KMITANI + 0.01, 2) : text;
  }

  /**
   * Zrychlení ve výsledku u meze mistrovské medaile: „0,50 m/s²“ u medaile „nejvýš 0,50“, kterou
   * most nedostal (má 0,504), by vypadalo jako chyba hry. Hodnota, která se na setiny
   * zaokrouhlí na mez a není na ní, se píše na tisíciny.
   */
  function zrychleniUBonusu(hodnota: number, druh: "komfort-chodcu" | "komfort-cestujicich"): string {
    const bonus = uroven.mistrovska;
    return zrychleniUMeze(hodnota, bonus?.druh === druh ? bonus.limit : null);
  }

  /** Jak odhad kmitání stojí proti mezi úrovně. */
  function stavOdhadu(zrychleni: number): "klid" | "u-meze" | "nad-mezi" {
    if (zrychleni < ODHAD_U_MEZE[0] * MEZ_KMITANI) return "klid";
    return zrychleni > ODHAD_U_MEZE[1] * MEZ_KMITANI ? "nad-mezi" : "u-meze";
  }

  /** Skupina lidí, která most podle odhadu rozkmitá nejvíc. */
  function nejhorsiSkupina(odhad: OdhadKmitani): OdhadSkupiny {
    return odhad.skupiny.reduce((a, b) => (b.zrychleni > a.zrychleni ? b : a));
  }

  /**
   * Zbývá nad mostovkou nebo pod ní aspoň na polovině rozpětí dva metry, kam zakázaná zóna
   * nesahá? Kde ne, rada „vyšší příhrada“ nejde splnit.
   */
  const MISTO_NA_PRIHRADU = ((): boolean => {
    const trasa = uroven.trasy[0];
    if (!trasa || uroven.zakazaneZony.length === 0) return true;
    const y0 = Math.max(trasa.zacatek.y, trasa.konec.y);
    const od = Math.min(trasa.zacatek.x, trasa.konec.x);
    const delka = Math.abs(trasa.konec.x - trasa.zacatek.x);
    const VZORKU = 8;
    let volnych = 0;
    for (let i = 1; i < VZORKU; i++) {
      const x = od + (delka * i) / VZORKU;
      let nad = Infinity;
      let pod = Infinity;
      for (const z of uroven.zakazaneZony) {
        if (x < z.xMin || x > z.xMax) continue;
        if (z.yMax > y0) nad = Math.min(nad, Math.max(0, z.yMin - y0));
        if (z.yMin < y0) pod = Math.min(pod, Math.max(0, y0 - z.yMax));
      }
      if (Math.max(nad, pod) >= 2) volnych += 1;
    }
    return 2 * volnych >= VZORKU - 1;
  })();

  /**
   * Co by kmitání zmenšilo, podle rozboru mostu `r`. Radí jen to, co rozbor spočítal (odhad
   * s mostem tužším a těžším, s tlumičem novým, přeladěným, těžším nebo jinde) a co úroveň
   * dovoluje postavit, v pořadí od nástroje, který úroveň učí. `kratce` vrátí jen první radu
   * (do řádku pod osou), jinak všechny. Prázdný text, když rozbor odhad nemá.
   */
  function radaKeKmitani(r: RozborMostu, kratce = false): string {
    // Havarijní komise učí diagnózu: hra tam říká, co se stalo, ne co s tím. (Rada „tužší most“
    // by navíc vedla k opravě, která se do dovolených změn nevejde.)
    if (havarie) return "";
    if (!r.odhad) return "";
    const odhad = r.odhad.zrychleni;
    const po = (pomer: number): string => zrychleniSlovy(pomer * odhad);
    const vety: string[] = [];
    const rady: string[] = [];
    const tl = r.tlumic;
    if (r.odhadBezTlumicu) {
      // Most má laděný tlumič: co dělá a která jeho úprava by pomohla nejvíc.
      if (r.odhad.zrychleni < r.odhadBezTlumicu.zrychleni) {
        vety.push(t("kmitani.rada.tlumicPomaha", { bez: zrychleniSlovy(r.odhadBezTlumicu.zrychleni), s: zrychleniSlovy(odhad) }));
      }
      if (tl) {
        const upravy: { pomer: number; veta: string }[] = [];
        if (tl.preladeny !== null) upravy.push({ pomer: tl.preladeny, veta: t("kmitani.rada.preladit", { f: cislo(tl.cil, 2), a: po(tl.preladeny) }) });
        if (tl.jinde !== null && tl.jindeX !== null) upravy.push({ pomer: tl.jinde, veta: t("kmitani.rada.jinde", { x: cislo(tl.jindeX, 0), a: po(tl.jinde) }) });
        if (tl.tezsi !== null) upravy.push({ pomer: tl.tezsi, veta: t("kmitani.rada.tezsiTlumic", { kg: celeCislo(uroven.nejvetsiTlumic), a: po(tl.tezsi) }) });
        // Most se dvěma rytmy: jeden tlumič na každý. Přeladit jeden z těch, které most má,
        // nebo přidat další na rytmus, který zbyl.
        if (tl.jeden !== null) {
          upravy.push({ pomer: tl.jeden.pomer, veta: t("kmitani.rada.preladitJeden", { x: cislo(tl.jeden.x, 0), f: cislo(tl.jeden.cil, 2), a: po(tl.jeden.pomer) }) });
        }
        if (tl.dalsi !== null && tl.dalsiX !== null && tl.zbyly !== null && uroven.nejvetsiTlumic >= LADENY_TLUMIC.nejmensiHmota) {
          upravy.push({ pomer: tl.dalsi, veta: t("kmitani.rada.dalsiTlumic", { f: cislo(tl.zbyly.cil, 2), x: cislo(tl.dalsiX, 0), a: po(tl.dalsi) }) });
        }
        upravy.sort((x, y) => x.pomer - y.pomer);
        for (const uprava of upravy) if (uprava.pomer <= UPRAVA_TLUMICE_OD) rady.push(uprava.veta);
        if (rady.length === 0 && r.smer) rady.push(t("kmitani.rada.tlumicVic"));
      }
    } else if (tl && tl.novy !== null && tl.novy <= NOVY_TLUMIC_OD && uroven.nejvetsiTlumic >= LADENY_TLUMIC.nejmensiHmota) {
      // Jeden tlumič nemusí stačit (most se dvěma rytmy, těžká lávka): rada to řekne rovnou,
      // další tlumič pak hra poradí u mostu, který první už má.
      const staci = tl.novy * odhad <= MEZ_KMITANI;
      rady.push(t(staci ? "kmitani.rada.novyTlumic" : "kmitani.rada.novyTlumic.malo", { f: cislo(tl.cil, 2), a: po(tl.novy) }));
    }
    // Tlumič do kotvy: nástroj úrovně, která ho má, a rozbor ho zkusil.
    if (r.viskozni !== null && r.viskozni <= RADA_OD) rady.push(t("kmitani.rada.viskozni", { a: po(r.viskozni) }));
    if (r.smer) {
      const pomuze = (pomery: [number, number]): "" | ".vyrazne" | null => (pomery[0] <= RADA_OD ? "" : pomery[1] <= RADA_OD ? ".vyrazne" : null);
      const tezsi = pomuze(r.smer.tezsi);
      const tuzsi = pomuze(r.smer.tuzsi);
      // Těžší most se dá postavit závažím; kde závaží není, hra ho neradí.
      if (tezsi !== null && uroven.nejvetsiZavazi > 0) rady.push(t(`kmitani.rada.zavazi${tezsi}`));
      // Vyšší příhradu hra neradí tam, kde na ni zakázaná zóna nenechala místo.
      // Lanový most neztuží vyšší příhrada, ale vyšší pylony a víc lan.
      const lanovy = editor.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "lano");
      if (tuzsi !== null) rady.push(lanovy ? t(`kmitani.rada.tuzsi${tuzsi}.lana`) : t(`kmitani.rada.tuzsi${tuzsi}${MISTO_NA_PRIHRADU ? "" : ".tesno"}`));
      if (tezsi === null && tuzsi === null) {
        const prvni = rady.length === 0;
        rady.push(t("kmitani.rada.nic"));
        // Co rozbor nespočítal, se jen nabízí k vyzkoušení.
        if (prvni) rady.push(t("kmitani.rada.jinak"));
      }
    }
    if (kratce) return rady[0] ?? "";
    return [...vety, ...rady].join(" ");
  }

  /**
   * Má návrh viskózní tlumič, jehož konec nic nedrží (není na kotvě a nevede do něj nic dalšího)?
   * Takový most nemá klidovou polohu, takže rozbor nic nespočítá, a tlumič nic nebrzdí.
   */
  function maVolnyTlumic(): boolean {
    const navrh = editor.navrh;
    const naKotve = (id: number): boolean => {
      const st = navrh.stycniky.find((x) => x.id === id);
      return st !== undefined && uroven.kotvy.some((k) => k.x === st.x && k.y === st.y);
    };
    return navrh.pruty.some(
      (prut) =>
        KATALOG[prut.prvek].druh === "tlumic" &&
        [prut.a, prut.b].some((konec) => !naKotve(konec) && !navrh.pruty.some((jiny) => jiny !== prut && (jiny.a === konec || jiny.b === konec))),
    );
  }

  /**
   * Překreslí osu frekvencí: stupnici, kroky lidí i s jejich násobky (síla kroku není čistý
   * sinus) a vlastní frekvence mostu, prázdného i obsazeného.
   */
  function obnovOsuFrekvenci(): void {
    const osa = udaj("osa-frekvenci");
    osa.hidden = !uroven.osaFrekvenci;
    if (!uroven.osaFrekvenci) return;
    const znacky = prvek(".frekvence__znacky", HTMLElement);
    const misto = (f: number): string => `${(100 * Math.min(1, f / ROZSAH_OSY)).toFixed(1)}%`;
    const znacka = (trida: string, f: number, popis: string): HTMLElement => {
      const uzel = document.createElement("span");
      uzel.className = trida;
      uzel.style.left = misto(f);
      uzel.title = popis;
      return uzel;
    };
    const uzly: HTMLElement[] = [];
    for (let hz = 0; hz <= ROZSAH_OSY; hz++) {
      const dilek = znacka("frekvence__dilek", hz, "");
      const cislice = document.createElement("span");
      cislice.textContent = String(hz);
      dilek.append(cislice);
      uzly.push(dilek);
    }
    for (const slozka of slozkyLidi) {
      if (slozka.frekvence > ROZSAH_OSY) continue;
      const popis = t("frekvence.znacka.slozka", {
        kdo: kdoJdeRytmem(slozka.druh, slozka.rytmus),
        slozka: slozkaSlovy(slozka),
        f: cislo(slozka.frekvence, 1),
        sila: procenta(slozka.sila),
      });
      const tridy = ["frekvence__krok"];
      if (slozka.nasobek === 2) tridy.push("frekvence__krok--dvojnasobek");
      if (slozka.nasobek === 3) tridy.push("frekvence__krok--trojnasobek");
      if (slozka.sila >= SILNA_SLOZKA) tridy.push("frekvence__krok--silna");
      const uzel = znacka(tridy.join(" "), slozka.frekvence, popis);
      uzel.dataset.nasobek = String(slozka.nasobek);
      uzel.dataset.slozka = `${slozka.druh};${slozka.rytmus};${slozka.nasobek}`;
      uzly.push(uzel);
      if (slozka.pasmo > 0) {
        // Skupina, která nejde jedním rytmem, zabírá na ose pásmo.
        const pasmo = znacka("frekvence__pasmo", slozka.frekvence - slozka.pasmo, popis);
        const konec = Math.min(ROZSAH_OSY, slozka.frekvence + slozka.pasmo);
        pasmo.style.width = `${((100 * (konec - (slozka.frekvence - slozka.pasmo))) / ROZSAH_OSY).toFixed(1)}%`;
        uzly.push(pasmo);
      }
    }

    let text = "";
    let titulek = "";
    let stav = "";
    if (rozbor === undefined) text = t("frekvence.pocitaSe");
    else if (nalezStavby().slozeni) text = t("frekvence.slozeni");
    else if (nalezStavby().volny) text = t("frekvence.volny");
    else if ((rozbor === null || !rozbor.stabilni) && maVolnyTlumic()) text = t("frekvence.volnyTlumic");
    else if (rozbor === null || !rozbor.stabilni || rozbor.frekvence.length === 0) text = t("frekvence.bezMostu");
    else {
      // Most s laděnými tlumiči se ukazuje bez nich a tlumiče zvlášť: hráč je ladí na most.
      const most = mostProHrace(rozbor);
      const prazdny = most.frekvence[0];
      const obsazeny = most.frekvenceObsazeneho[0];
      most.frekvence.forEach((f, j) => {
        if (f > ROZSAH_OSY) {
          // První vlastní frekvence za koncem osy: šipka u pravého okraje, ať most z osy nezmizí.
          if (j === 0) uzly.push(znacka("frekvence__mimo", ROZSAH_OSY, t("frekvence.znacka.mimo", { f: cislo(f, 2), konec: cislo(ROZSAH_OSY, 0) })));
          return;
        }
        const uzel = znacka(j === 0 ? "frekvence__most" : "frekvence__most frekvence__most--dalsi", f, t("frekvence.znacka.most", { poradi: j + 1, f: cislo(f, 2) }));
        uzel.dataset.poradi = String(j + 1);
        uzly.push(uzel);
      });
      most.frekvenceObsazeneho.forEach((f, j) => {
        if (f > ROZSAH_OSY) return;
        const trida = `frekvence__most frekvence__most--obsazeny${j === 0 ? "" : " frekvence__most--dalsi"}`;
        uzly.push(znacka(trida, f, t("frekvence.znacka.obsazeny", { poradi: j + 1, f: cislo(f, 2) })));
      });
      const tlumice = [...new Set(editor.navrh.stycniky.flatMap((st) => (st.tlumic ? [st.tlumic.frekvence] : [])))].sort((a, b) => a - b);
      for (const f of tlumice) {
        if (f <= ROZSAH_OSY) uzly.push(znacka("frekvence__tlumic", f, t("frekvence.znacka.tlumic", { f: cislo(f, 2) })));
      }
      if (prazdny === undefined) text = t("frekvence.bezMostu");
      else {
        const popisMostu =
          obsazeny !== undefined && cislo(obsazeny, 2) !== cislo(prazdny, 2)
            ? t("frekvence.mostSLidmi", { prazdny: cislo(prazdny, 2), obsazeny: cislo(obsazeny, 2) })
            : t("frekvence.most", { prazdny: cislo(prazdny, 2) });
        text = popisMostu;
        if (tlumice.length > 0) {
          const rozsah = tlumice.length === 1 ? cislo(tlumice[0]!, 2) : `${cislo(tlumice[0]!, 2)}–${cislo(tlumice[tlumice.length - 1]!, 2)}`;
          text = t("frekvence.sTlumicem", { most: text, f: rozsah });
        }
        const titulky = [
          obsazeny !== undefined && cislo(obsazeny, 2) !== cislo(prazdny, 2)
            ? t("frekvence.popis.most", { prazdny: cislo(prazdny, 2), obsazeny: cislo(obsazeny, 2) })
            : t("frekvence.popis.mostBezLidi", { prazdny: cislo(prazdny, 2) }),
        ];
        // Odhad kmitání pod lidmi: kolik, kdo ho působí a co by pomohlo. Po zkoušce téhož mostu
        // má přednost naměřená hodnota.
        const odhad = rozbor.odhad;
        if (odhad) {
          const nejhorsi = nejhorsiSkupina(odhad);
          const hlavni = nejhorsi.slozky[0];
          // Kmitání naměřené zkouškou platí jen u mostu, který ji vydržel celý: most, který se
          // zřítil, kmitání změřené nemá (nebo jen z chvíle před pádem) a osa u něj zůstává u odhadu.
          const zmereno = platnaObalka();
          const cely = zmereno !== null && zmereno.poruseni === 0 && zmereno.spadlo === 0 && !zmereno.rozpad && !zmereno.bezRovnovahy;
          const komfort = zmereno && cely && !beh?.zlom ? zmereno.komfort : null;
          const hodnoty = { a: zrychleniSlovy(odhad.zrychleni), mez: cislo(MEZ_KMITANI, 1) };
          if (hlavni) {
            const kdo = kdoJdeRytmem(hlavni.druh, hlavni.rytmus);
            const slozka = slozkaSlovy(hlavni);
            if (komfort) {
              stav = komfort.zrychleni > MEZ_KMITANI ? "nad-mezi" : "klid";
              text = t("frekvence.zkouska", { a: zmereneKmitani(komfort.zrychleni), mez: hodnoty.mez });
              titulky.push(t("frekvence.popis.zkouska", { a: zmereneKmitani(komfort.zrychleni), odhad: hodnoty.a }));
              // Číslo je největší naměřené kmitání, takže i příčina se čte ve chvíli, kdy nastalo.
              const zmerene = beh ? kmitaniBehu(beh) : null;
              const pricina = zmerene ? kdoASlozka(zmerene.nejvic) : null;
              if (pricina) text = t("frekvence.zkouska.kdo", { veta: text, ...pricina });
              osa.dataset.zkouska = komfort.zrychleni.toFixed(2);
            } else {
              const podleOdhadu = stavOdhadu(odhad.zrychleni);
              stav = podleOdhadu;
              text = t(`frekvence.odhad.${podleOdhadu}`, { ...hodnoty, kdo, slozka });
              delete osa.dataset.zkouska;
            }
            const rada = stav === "klid" ? "" : radaKeKmitani(rozbor, true);
            if (rada) text = `${velkymPismenem(text)}. ${rada}`;
            osa.dataset.odhad = odhad.zrychleni.toFixed(2);
            osa.dataset.hlavni = `${hlavni.druh};${hlavni.nasobek};${hlavni.rytmus}`;
            // Na ose se zvýrazní složka kroku, o které je řeč.
            for (const uzel of uzly) {
              if (uzel.dataset.slozka === `${hlavni.druh};${hlavni.rytmus};${hlavni.nasobek}`) uzel.classList.add("frekvence__krok--hlavni");
            }
          }
          for (const skupina of odhad.skupiny) {
            titulky.push(
              t("frekvence.popis.skupina", {
                kdo: velkymPismenem(zapisJizdy(uroven.jizdniRad[skupina.polozka]!).replace(/^[^→←]*[→←]\s*/u, "")),
                a: zrychleniSlovy(skupina.zrychleni),
                slozky: skupina.slozky
                  .slice(0, 3)
                  // Když je s tou skupinou na mostě někdo další, patří část kmitání jemu: složka řekne komu.
                  .map((x) =>
                    t("frekvence.popis.slozka", {
                      slozka: x.polozka === skupina.polozka ? slozkaSlovy(x) : `${kdoJdeRytmem(x.druh, x.rytmus)}, ${slozkaSlovy(x)}`,
                      a: zrychleniSlovy(x.zrychleni),
                    }),
                  )
                  .join("; "),
              }),
            );
          }
          const rada = radaKeKmitani(rozbor);
          if (rada) titulky.push(rada);
          const mistrovska = uroven.mistrovska?.druh === "komfort-chodcu" ? podminkaMistrovske(uroven) : null;
          if (mistrovska) titulky.push(t("frekvence.popis.mistrovska", { podminka: mistrovska }));
          titulky.push(t("frekvence.popis.odhad"));
        }
        titulek = titulky.join(" ");
      }
    }
    if (stav === "") {
      delete osa.dataset.odhad;
      delete osa.dataset.zkouska;
      delete osa.dataset.hlavni;
    }
    znacky.replaceChildren(...uzly);
    const popis = udaj("frekvence-popis");
    popis.textContent = text;
    popis.title = titulek || text;
    osa.dataset.stav = stav;
    if (rozbor && rozbor.frekvence.length > 0) osa.dataset.frekvence = rozbor.frekvence[0]!.toFixed(3);
    else delete osa.dataset.frekvence;
  }

  /**
   * Na co ladit laděný tlumič: na rytmus, který most bez tlumičů rozkmitá nejvíc, a když je
   * takových víc, na ten, se kterým naladěný tlumič odhad sníží nejvíc (počítá rozbor,
   * `RozborMostu.tlumic`). Budicí rytmus je daný lidmi a tlumič pomáhá nejvíc na frekvenci, na
   * kterou je naladěný; zkoušky to potvrzují. Kde lidé nejsou, je cílem první vlastní frekvence
   * mostu bez tlumičů. Null, dokud rozbor není.
   */
  function cilLadeniSPopisem(proNovy = false): { f: number; slozka: SlozkaOdhadu | null; zbyly: boolean } | null {
    // Dokud se po úpravě počítá nový rozbor, platí ten minulý: ladění tlumiče most bez tlumičů nemění.
    const znamy = rozbor === undefined ? posledniZnamyRozbor : rozbor;
    if (!znamy || !znamy.stabilni) return null;
    const odhad = znamy.odhadBezTlumicu ?? znamy.odhad;
    const cil = znamy.tlumic;
    if (odhad && cil) {
      // Most, který už tlumiče má: další se ladí na rytmus, který most rozkmitá i s nimi,
      // a vybraný na rytmus, který zbývá vedle ostatních. Dva rytmy tak dostanou každý svůj tlumič.
      let volba: { cil: number; polozka: number; nasobek: number } = cil;
      if (proNovy) volba = cil.zbyly ?? cil;
      else {
        const vybrany = editor.navrh.stycniky.findIndex((st) => editor.vybraneStycniky.has(st.id) && st.tlumic);
        volba = cil.cile.find((c) => c.stycnik === vybrany) ?? cil;
      }
      const slozky = [odhad, znamy.odhad].flatMap((o) => (o ? o.skupiny.flatMap((sk) => sk.slozky) : []));
      const slozka = slozky.find((sl) => sl.polozka === volba.polozka && sl.nasobek === volba.nasobek);
      return { f: volba.cil, slozka: slozka ?? null, zbyly: volba !== cil && (volba.cil !== cil.cil || volba.polozka !== cil.polozka) };
    }
    const f = znamy.bezTlumicu?.prazdny[0] ?? znamy.frekvence[0];
    return f === undefined ? null : { f, slozka: null, zbyly: false };
  }

  function cilLadeni(proNovy = false): number | null {
    return cilLadeniSPopisem(proNovy)?.f ?? null;
  }

  /** V nastavení laděného tlumiče ukáže, na jakou frekvenci ho ladit, a nabídne to jedním tlačítkem. */
  function obnovLadeniTlumice(): void {
    const ladeny = rezim === "stavba" ? editor.ladenyTlumicVyberu : null;
    const cil = ladeny ? cilLadeniSPopisem() : null;
    const poznamka = udaj("ladeny-cil");
    const naladit = prvek('[data-akce="ladeny-naladit"]', HTMLButtonElement);
    poznamka.hidden = cil === null;
    naladit.hidden = cil === null;
    if (!ladeny || cil === null) {
      delete document.body.dataset.cilLadeni;
      return;
    }
    poznamka.textContent = cil.slozka
      ? t(cil.zbyly ? "paleta.ladeny.cil.zbyly" : "paleta.ladeny.cil", { kdo: kdoJdeRytmem(cil.slozka.druh, cil.slozka.rytmus), slozka: slozkaSlovy(cil.slozka), f: cislo(cil.f, 2) })
      : t("paleta.ladeny.cil.most", { f: cislo(cil.f, 2) });
    // Tlumič jde ladit po krocích a jen ve svém rozsahu: tlačítko řekne, proč zrovna nejde.
    const mimoRozsah = cil.f < LADENY_TLUMIC.nejmensiFrekvence || cil.f > LADENY_TLUMIC.nejvetsiFrekvence;
    const naladeno = Math.abs(ladeny.frekvence - cil.f) <= LADENY_TLUMIC.krokFrekvence / 2 + 1e-9;
    naladit.disabled = mimoRozsah || naladeno;
    const proc = mimoRozsah
      ? t("paleta.ladeny.mimoRozsah", { od: cislo(LADENY_TLUMIC.nejmensiFrekvence, 1), do: cislo(LADENY_TLUMIC.nejvetsiFrekvence, 0) })
      : naladeno
        ? t("paleta.ladeny.naladeno")
        : t("paleta.ladeny.naladit.popis");
    naladit.title = proc;
    naladit.setAttribute("aria-label", proc);
    document.body.dataset.cilLadeni = cil.f.toFixed(3);
  }

  /** Promítne návrh do lišty, palety a popisového pole a překreslí výkres. */
  function obnovStavbu(): void {
    const navrh = editor.navrh;
    const cena = cenaNavrhu(navrh);
    const stavi = rezim === "stavba";
    obnovVyzvuZkousky();
    // Deník: jaký nástroj a prvek má hráč v ruce (jen když se to změní).
    const vRuce = nastroj === "kresleni" ? `kresleni:${editor.prvek}` : nastroj;
    if (stavi && vRuce !== zapsanyNastroj) {
      if (zapsanyNastroj !== "") zapis("nastroj", nastroj === "kresleni" ? { ktery: nastroj, prvek: editor.prvek } : { ktery: nastroj });
      zapsanyNastroj = vRuce;
    }

    // Rozpočet.
    const plneni = prvek(".rozpocet__plneni", HTMLElement);
    const ryska = prvek(".rozpocet__ryska", HTMLElement);
    const pruh = prvek(".rozpocet__pruh", HTMLElement);
    if (uroven.rozpocet !== null) {
      udaj("rozpocet-popis").textContent = t("rozpocet.nadpis");
      udaj("rozpocet").textContent = t("rozpocet.zRozpoctu", { cena: koruny(cena), rozpocet: koruny(uroven.rozpocet) });
      plneni.style.width = `${(100 * Math.min(1, cena / uroven.rozpocet)).toFixed(1)}%`;
      const inz = uroven.inzenyrskyRozpocet;
      ryska.hidden = inz === null;
      if (inz !== null) ryska.style.left = `${(100 * Math.min(1, inz / uroven.rozpocet)).toFixed(1)}%`;
      rozpocet.dataset.stav = cena > uroven.rozpocet ? "nad" : inz !== null && cena <= inz ? "inz" : "ok";
    } else {
      udaj("rozpocet-popis").textContent = t("rozpocet.cena");
      udaj("rozpocet").textContent = koruny(cena);
      pruh.hidden = true;
      rozpocet.dataset.stav = "ok";
    }

    // Popisové pole.
    udaj("cena").textContent = koruny(cena);
    udaj("hmotnost").textContent = hmotnost(hmotnostNavrhu(navrh, uroven));
    udaj("prutu").textContent = celeCislo(navrh.pruty.length);

    // Paleta a nástroje.
    for (const tlacitko of paletaPrvku.querySelectorAll<HTMLButtonElement>("[data-prvek]")) {
      tlacitko.setAttribute("aria-pressed", String(nastroj === "kresleni" && tlacitko.dataset.prvek === editor.prvek));
      tlacitko.disabled = !stavi || !KATALOG[tlacitko.dataset.prvek as IdPrvku].hotovo;
    }
    for (const tlacitko of paletaPrvku.querySelectorAll<HTMLButtonElement>("[data-pridavek]")) {
      tlacitko.setAttribute("aria-pressed", String(nastroj === tlacitko.dataset.pridavek));
      tlacitko.disabled = !stavi;
    }
    const nastav = (akce: string, povoleno: boolean): void => {
      prvek(`[data-akce="${akce}"]`, HTMLButtonElement).disabled = !(stavi && povoleno);
    };
    nastav("vyber", true);
    prvek('[data-akce="vyber"]', HTMLButtonElement).setAttribute("aria-pressed", String(nastroj === "vyber"));
    // Pokusy jsou vidět a dají se zmáčknout i bez mostu; pak poradí, co jim chybí. Zkouška
    // do zlomu je na každé úrovni.
    prvek('[data-cast="pokusy"]', HTMLElement).hidden = false;
    prvek('[data-akce="zlom"]', HTMLButtonElement).disabled = !stavi;
    const tlacitkoBrnknuti = prvek('[data-akce="brnknout"]', HTMLButtonElement);
    tlacitkoBrnknuti.hidden = !uroven.osaFrekvenci;
    tlacitkoBrnknuti.disabled = !stavi;
    tlacitkoBrnknuti.setAttribute("aria-pressed", String(nastroj === "brnknuti"));
    const tlacitkoBudice = prvek('[data-akce="budic"]', HTMLButtonElement);
    tlacitkoBudice.hidden = !uroven.budic;
    tlacitkoBudice.disabled = !stavi;
    tlacitkoBudice.setAttribute("aria-pressed", String(nastroj === "budic"));
    const nastavujeBudic = stavi && uroven.budic && nastroj === "budic";
    prvek('[data-nastaveni="budic"]', HTMLElement).hidden = !nastavujeBudic;
    if (nastavujeBudic) {
      udaj("budic-rytmus").textContent =
        rytmusBudice === null
          ? t("paleta.budic.celyRozsah", { od: cislo(ROZSAH_BUDICE.od, 1), do: cislo(ROZSAH_BUDICE.do, 0) })
          : t("paleta.budic.staly", { f: cislo(rytmusBudice, 2) });
      const rozsah = prvek('[data-akce="budic-rozsah"]', HTMLButtonElement);
      rozsah.setAttribute("aria-pressed", String(rytmusBudice === null));
      rozsah.title = t("paleta.budic.rozsah.popis", { od: cislo(ROZSAH_BUDICE.od, 1), do: cislo(ROZSAH_BUDICE.do, 0) });
    }
    document.body.dataset.rytmusBudice = rytmusBudice === null ? "rozsah" : rytmusBudice.toFixed(2);

    // Nastavení toho, co je vybrané: závaží styčníků a síla tlumičů.
    const zavazi = stavi && uroven.nejvetsiZavazi > 0 ? editor.zavaziVyberu : null;
    prvek('[data-nastaveni="zavazi"]', HTMLElement).hidden = zavazi === null;
    if (zavazi !== null) {
      udaj("zavazi").textContent = t("paleta.zavazi.hodnota", { kg: cislo(zavazi, 0) });
      prvek('[data-akce="zavazi-min"]', HTMLButtonElement).disabled = zavazi <= 0;
      prvek('[data-akce="zavazi-plus"]', HTMLButtonElement).disabled = zavazi >= uroven.nejvetsiZavazi;
    }
    const ladeny = stavi && uroven.nejvetsiTlumic >= LADENY_TLUMIC.nejmensiHmota ? editor.ladenyTlumicVyberu : null;
    prvek('[data-nastaveni="ladeny"]', HTMLElement).hidden = ladeny === null;
    if (ladeny !== null) {
      const prepinac = prvek('[data-akce="ladeny-prepnout"]', HTMLButtonElement);
      prepinac.setAttribute("aria-pressed", String(ladeny !== undefined));
      udaj("ladeny-prepnout").textContent = t(ladeny ? "paleta.ladeny.odebrat" : "paleta.ladeny.pridat");
      for (const cast of ["ladeny-hmota", "ladeny-frekvence"]) prvek(`[data-cast="${cast}"]`, HTMLElement).hidden = !ladeny;
      if (ladeny) {
        udaj("ladeny-hmota").textContent = t("paleta.ladeny.hmota", { kg: cislo(ladeny.hmota, 0) });
        udaj("ladeny-frekvence").textContent = t("paleta.ladeny.frekvence", { f: cislo(ladeny.frekvence, 2) });
        prvek('[data-akce="ladeny-hmota-min"]', HTMLButtonElement).disabled = ladeny.hmota <= LADENY_TLUMIC.nejmensiHmota;
        prvek('[data-akce="ladeny-hmota-plus"]', HTMLButtonElement).disabled =
          ladeny.hmota + LADENY_TLUMIC.krokHmoty > uroven.nejvetsiTlumic;
        prvek('[data-akce="ladeny-frekvence-min"]', HTMLButtonElement).disabled =
          ladeny.frekvence <= LADENY_TLUMIC.nejmensiFrekvence;
        prvek('[data-akce="ladeny-frekvence-plus"]', HTMLButtonElement).disabled =
          ladeny.frekvence >= LADENY_TLUMIC.nejvetsiFrekvence;
      }
    }
    obnovLadeniTlumice();
    obnovNapinak();
    const svar = stavi && uroven.povoleneSvary ? editor.svarVyberu : null;
    prvek('[data-nastaveni="svar"]', HTMLElement).hidden = svar === null;
    if (svar !== null) {
      prvek('[data-akce="svar-prepnout"]', HTMLButtonElement).setAttribute("aria-pressed", String(svar));
      udaj("svar-prepnout").textContent = t(svar ? "paleta.svar.zrusit" : "paleta.svar.svarit");
    }
    const zamek = stavi ? editor.zamekVyberu : null;
    prvek('[data-nastaveni="zamek"]', HTMLElement).hidden = zamek === null;
    if (zamek !== null) {
      prvek('[data-akce="zamek-prepnout"]', HTMLButtonElement).setAttribute("aria-pressed", String(zamek));
      udaj("zamek-prepnout").textContent = t(zamek ? "paleta.zamek.odebrat" : "paleta.zamek.pridat");
    }
    const zdvih = stavi ? editor.zdvihVyberu : null;
    prvek('[data-nastaveni="zdvih"]', HTMLElement).hidden = zdvih === null;
    if (zdvih === null) delete document.body.dataset.zdvih;
    else {
      const zapisZdvihu = (metry: number): string =>
        metry > 0
          ? t("paleta.zdvih.vysune", { m: cislo(metry, 2) })
          : metry < 0
            ? t("paleta.zdvih.zasune", { m: cislo(-metry, 2) })
            : t("paleta.zdvih.nula");
      udaj("zdvih").textContent = zdvih.ruzne ? t("paleta.zdvih.ruzne") : zapisZdvihu(zdvih.zdvih);
      // Poznámka: rozsah a doba zdvihu, o kolik se křídlo zvedne a kolik píst unese.
      const poznamky = [
        zdvih.zdvih === 0
          ? t("paleta.zdvih.poznamkaNula", { nejvic: cislo(zdvih.nejvetsi, 2) })
          : t("paleta.zdvih.poznamka", {
              nejvic: cislo(zdvih.nejvetsi, 2),
              sekund: cislo(Math.abs(zdvih.zdvih) / PIST.rychlost + PIST.rychlost / PIST.zrychleni, 1),
            }),
      ];
      if (zdvih.dolu) poznamky.push(t("paleta.zdvih.dolu"));
      else if (zdvih.otoceni !== null && zdvih.zdvih !== 0) {
        poznamky.push(
          zdvih.otoceni < COS_NEJVETSIHO_OTOCENI
            ? t("paleta.zdvih.uhelMoc")
            : t("paleta.zdvih.uhel", { uhel: cislo((Math.acos(Math.min(1, zdvih.otoceni)) * 180) / Math.PI, 0) }),
        );
      }
      poznamky.push(t("paleta.zdvih.sila", { sila: `${cislo(PIST.nejvetsiSila / 1000, 0)} kN` }));
      const poleZdvihu = udaj("zdvih-poznamka");
      poleZdvihu.textContent = poznamky.join(" ");
      poleZdvihu.dataset.varovani = String(zdvih.dolu || (zdvih.otoceni !== null && zdvih.otoceni < COS_NEJVETSIHO_OTOCENI));
      if (zdvih.otoceni === null || zdvih.zdvih === 0 || zdvih.dolu) delete document.body.dataset.otoceni;
      else document.body.dataset.otoceni = ((Math.acos(Math.max(-1, Math.min(1, zdvih.otoceni))) * 180) / Math.PI).toFixed(0);
      prvek('[data-akce="zdvih-min"]', HTMLButtonElement).disabled = zdvih.zdvih <= -zdvih.nejvetsi + 1e-9;
      prvek('[data-akce="zdvih-plus"]', HTMLButtonElement).disabled = zdvih.zdvih >= zdvih.nejvetsi - 1e-9;
      document.body.dataset.zdvih = zdvih.zdvih.toFixed(2);
    }
    // Dopnutí lan je vidět, kdykoli úroveň lana dovoluje; bez lan po kliknutí poradí.
    const tlacitkoDopnuti = prvek('[data-akce="dopnout"]', HTMLButtonElement);
    tlacitkoDopnuti.hidden = !smiLana;
    tlacitkoDopnuti.disabled = !stavi || dopinani !== null;
    const tlumeni = stavi ? editor.tlumeniVyberu : null;
    prvek('[data-nastaveni="tlumeni"]', HTMLElement).hidden = tlumeni === null;
    if (tlumeni !== null) {
      udaj("tlumeni").textContent = t("paleta.tlumeni.hodnota", { hodnota: cislo(tlumeni / 1000, 0) });
      const rozsah = KATALOG.tlumic.tlumeni!;
      prvek('[data-akce="tlumeni-min"]', HTMLButtonElement).disabled = tlumeni <= rozsah.nejmensi;
      prvek('[data-akce="tlumeni-plus"]', HTMLButtonElement).disabled = tlumeni >= rozsah.nejvetsi;
    }
    obnovAnalyzu();
    nastav("smazat", lzeSmazat());
    nastav("zrcadlit", navrh.pruty.length > 0);
    nastav("zpet", editor.lzeZpet);
    nastav("znovu", editor.lzeZnovu);
    nastav("zpet-rychle", editor.lzeZpet);
    nastav("smazat-rychle", lzeSmazat());
    nastav("smazat-vse", navrh.pruty.length > 0);
    nastav("export", navrh.pruty.length > 0);
    nastav("import", true);
    obnovSdileni();
    obnovPaletuVice();

    obnovRaduStavby();
    obnovUdajeVyberu();

    // Obálka vybraného prutu z poslední zkoušky.
    const obalka = platnaObalka();
    if (stavi && obalka && !editor.tah && editor.vybranePruty.size === 1 && editor.vybraneStycniky.size === 0) {
      const [id] = editor.vybranePruty;
      const poradi = navrh.pruty.findIndex((p) => p.id === id);
      if (poradi >= 0) ukazHlaseni(zapisObalky(obalka, poradi), "info", false);
    }

    document.body.dataset.pruty = String(navrh.pruty.length);
    // Legenda využití je vidět, jen když jsou pruty obarvené: při zkoušce a s platnou obálkou.
    document.body.dataset.vyuziti = String(!stavi || obalka !== null);
    obnovPohled();
  }

  /**
   * Řádek rad pod výkresem podle toho, co má hráč v ruce: kreslení, výběr, pokus nebo přídavek.
   * S vybranými pruty radí, co se s nimi dá dělat (číslice mění prvek, Shift+klik přidává).
   */
  function obnovRaduStavby(): void {
    const pole = udaj("rada-stavby");
    let klic: KlicTextu = "rada.kresleni";
    if (nastroj === "brnknuti") klic = "rada.brnknuti";
    else if (nastroj === "budic") klic = "rada.budic";
    else if (nastroj === "napinak") klic = "rada.napinak";
    else if (nastroj === "zavazi") klic = "rada.zavazi";
    else if (nastroj === "ladeny") klic = "rada.ladeny";
    else if (jePridavek(nastroj)) klic = "rada.pridavek";
    // Jediný vybraný styčník se závažím nebo tlumičem: Delete napřed odebere je, pak teprve styčník.
    else if (editor.zatezVyberu.length > 0) klic = "rada.vybranaZatez";
    // Výběr, který jde posunout (hráč ho udělal sám): řádek říká, že šipky ho posunou.
    else if (editor.posunVyberu !== null && (nastroj === "vyber" || editor.posunVyberu.pohyblivych > 0)) klic = nastroj === "vyber" ? "rada.vyberPosun" : "rada.vybranoPosun";
    else if (editor.vybranePruty.size > 0) klic = "rada.vybranePruty";
    else if (nastroj === "vyber") klic = "rada.vyber";
    pole.textContent = t(klic);
    pole.dataset.rada = klic.slice("rada.".length);
    // V první úrovni, dokud hráče vede duch dalšího dílu mostovky a bublina u tlačítka Zkouška,
    // se řádek klávesových rad neukazuje: nováček má číst jen to, co mu říká průvodce.
    const vede = (napoveda?.obrys ?? null) === null && krokVedeni() !== null;
    pole.hidden = vede || document.body.dataset.vyzvaZkousky === "ano";
    // Háček pro testy: kolik styčníků výběru by šipka posunula a kolik jich stojí v podporách.
    const posun = rezim === "stavba" ? editor.posunVyberu : null;
    if (posun) document.body.dataset.posunVyberu = `${posun.pohyblivych};${posun.vPodporach}`;
    else delete document.body.dataset.posunVyberu;
  }

  /**
   * Údaje o vybraných prutech dole v paletě: z čeho jsou, jak jsou dlouhé a kolik stojí; u
   * jediného prutu i jeho největší využití z poslední zkoušky.
   */
  function obnovUdajeVyberu(): void {
    const panel = prvek('[data-nastaveni="vyber"]', HTMLElement);
    const navrh = editor.navrh;
    const vybrane = rezim === "stavba" ? navrh.pruty.filter((p) => editor.vybranePruty.has(p.id)) : [];
    panel.hidden = vybrane.length === 0;
    if (vybrane.length === 0) {
      delete document.body.dataset.vyberMetru;
      return;
    }
    const podleId = new Map(navrh.stycniky.map((st) => [st.id, st]));
    let metru = 0;
    let cena = 0;
    for (const p of vybrane) {
      const a = podleId.get(p.a);
      const b = podleId.get(p.b);
      const delka = a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
      metru += delka;
      cena += cenaPrutu(p.prvek, delka);
    }
    const radky: string[] = [];
    const jediny = vybrane.length === 1 ? vybrane[0]! : null;
    if (jediny) {
      const poradi = navrh.pruty.indexOf(jediny);
      udaj("vyber-nadpis").textContent = t("vyber.prut", { prut: poradi + 1 });
      radky.push(nazevPrvku(jediny.prvek));
      radky.push(t("vyber.rozmer", { metru: cislo(metru, 2), cena: koruny(cena) }));
      const o = obalkaStavby()?.[poradi];
      if (o && o.vyuziti > 0) radky.push(t("vyber.vyuziti", { vyuziti: procenta(o.vyuziti), zpusob: t(nazevZpusobu(o.zpusob)) }));
    } else {
      udaj("vyber-nadpis").textContent = t("vyber.pruty", { pocet: vybrane.length });
      const prvky = [...new Set(vybrane.map((p) => p.prvek))];
      radky.push(prvky.length === 1 ? nazevPrvku(prvky[0]!) : t("vyber.ruzne", { pocet: prvky.length }));
      radky.push(t("vyber.rozmer", { metru: cislo(metru, 1), cena: koruny(cena) }));
    }
    udaj("vyber-udaje").textContent = radky.join("\n");
    document.body.dataset.vyberMetru = metru.toFixed(2);
  }

  function prepniCisla(): void {
    cisla = !cisla;
    zapis("ovladani", { co: "cisla", stav: cisla });
    uloziste.cislaVyuziti = cisla;
    prepinacCisel.setAttribute("aria-pressed", String(cisla));
    platno.prekresli();
  }

  // ---- Analytický panel ----

  function prepniAnalyzu(): void {
    analyzaOtevrena = !analyzaOtevrena;
    zapis("ovladani", { co: "analyza", stav: analyzaOtevrena });
    obnovAnalyzu();
    // Kde výsledek leží přes analytický panel, sbalí se: kdo otevírá analýzu, chce ji vidět.
    if (analyzaOtevrena && !panelVysledku.hidden && !panelAnalyzy.hidden) {
      const v = panelVysledku.getBoundingClientRect();
      const a = panelAnalyzy.getBoundingClientRect();
      if (v.left < a.right && a.left < v.right && v.top < a.bottom && a.top < v.bottom) sbalVysledek(true);
    }
  }

  /** Přizpůsobí plátno grafu jeho velikosti na stránce a hustotě obrazovky; null, když není vidět. */
  function pripravGraf(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; sirka: number; vyska: number } | null {
    const hustota = window.devicePixelRatio || 1;
    const obrys = canvas.getBoundingClientRect();
    if (obrys.width < 2 || obrys.height < 2) return null;
    const sirka = Math.round(obrys.width * hustota);
    const vyska = Math.round(obrys.height * hustota);
    if (canvas.width !== sirka) canvas.width = sirka;
    if (canvas.height !== vyska) canvas.height = vyska;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(hustota, 0, 0, hustota, 0, 0);
    return { ctx, sirka: obrys.width, vyska: obrys.height };
  }

  /** Styčník mostovky hlavní trasy nejblíž středu rozpětí (pořadí v návrhu); −1, když mostovka není. */
  function stycnikUprostred(navrh: NavrhMostu): number {
    const trasa = uroven.trasy[0];
    if (!trasa) return -1;
    const stred = (trasa.zacatek.x + trasa.konec.x) / 2;
    const naMostovce = new Set<number>();
    for (const p of navrh.pruty) {
      if (KATALOG[p.prvek].druh !== "mostovka") continue;
      naMostovce.add(p.a);
      naMostovce.add(p.b);
    }
    let nejblizsi = -1;
    navrh.stycniky.forEach((st, i) => {
      if (!naMostovce.has(st.id)) return;
      if (nejblizsi < 0 || Math.abs(st.x - stred) < Math.abs(navrh.stycniky[nejblizsi]!.x - stred)) nejblizsi = i;
    });
    return nejblizsi;
  }

  /** Největší využití prutu návrhu v jednom snímku záznamu, v procentech. */
  function vyuzitiVeSnimku(b: Beh, s: Snimek, prut: number): number {
    const stavba = b.zaznam.topologie[s.topologie];
    if (!stavba) return 0;
    let nejvic = 0;
    for (let e = 0; e < stavba.prut.length; e++) {
      if (stavba.prut[e] !== prut) continue;
      const v = Math.abs(s.vyuziti[e] ?? 0);
      if (v > nejvic) nejvic = v;
    }
    return 100 * nejvic;
  }

  /** Doplní průběhy o snímky, které do záznamu přibyly; po změně vybraného prutu přepočítá jeho řadu. */
  function doplnRady(b: Beh): Rady {
    if (!rady || rady.beh !== b) {
      rady = { beh: b, zpracovano: 0, casy: [], pruhyb: [], stycnik: stycnikUprostred(b.navrh), vychozi: 0, kmitani: [], prut: b.oznaceny, vyuziti: [] };
    }
    const r = rady;
    const snimky = b.zaznam.snimky;
    if (r.prut !== b.oznaceny) {
      r.prut = b.oznaceny;
      r.vyuziti = [];
      const prut = r.prut;
      if (prut !== null) for (let i = 0; i < r.zpracovano; i++) r.vyuziti.push(vyuzitiVeSnimku(b, snimky[i]!, prut));
    }
    for (; r.zpracovano < snimky.length; r.zpracovano++) {
      const s = snimky[r.zpracovano]!;
      const y = r.stycnik >= 0 ? (s.polohy[2 * r.stycnik + 1] ?? 0) : 0;
      if (r.zpracovano === 0) r.vychozi = y;
      r.casy.push(s.cas);
      r.pruhyb.push(1000 * (y - r.vychozi));
      r.kmitani.push(s.kmitani);
      if (r.prut !== null) r.vyuziti.push(vyuzitiVeSnimku(b, s, r.prut));
    }
    return r;
  }

  /** Překreslí grafy průběhů, když přibyla data, posunul se čas nebo se změnil vybraný prut. */
  function nakresliPrubehy(b: Beh): void {
    const r = doplnRady(b);
    const podpis = `${r.zpracovano}|${prehravani.cas.toFixed(3)}|${r.prut}`;
    if (podpis === nakreslenePrubehy) return;
    nakreslenePrubehy = podpis;
    const trvani = delkaDeje(b);
    const rozsah = (hodnoty: readonly number[]): [number, number] => {
      let nejmin = 0;
      let nejvic = 0;
      for (const h of hodnoty) {
        if (h < nejmin) nejmin = h;
        if (h > nejvic) nejvic = h;
      }
      return [nejmin, nejvic];
    };
    const kresli = (jmeno: string, hodnoty: readonly number[], dno: number, strop: number, mez?: number): void => {
      const graf = pripravGraf(prvek(`[data-udaj="${jmeno}"]`, HTMLCanvasElement));
      if (!graf) return;
      nakresliPrubeh(graf.ctx, graf.sirka, graf.vyska, {
        casy: r.casy,
        hodnoty,
        trvani,
        dno,
        strop,
        cas: prehravani.cas,
        ...(mez === undefined ? {} : { mez }),
      });
    };
    const [dolu, nahoru] = rozsah(r.pruhyb);
    kresli("graf-pruhyb", r.pruhyb, dolu < 0 ? -stropGrafu(-dolu) : 0, nahoru > 0 ? stropGrafu(nahoru) : dolu < 0 ? 0 : 1);
    // U lidí se v grafu kmitání vyznačí mez, nad kterou most neobstojí.
    const mezKmitani = b.budic ? undefined : MEZE_KOMFORTU[uroven.nejhorsiKomfort - 1]!;
    kresli("graf-kmitani", r.kmitani, 0, stropGrafu(Math.max(rozsah(r.kmitani)[1], mezKmitani ?? 0.5)), mezKmitani);
    kresli("graf-prut", r.vyuziti, 0, stropGrafu(Math.max(100, rozsah(r.vyuziti)[1])), 100);
    document.body.dataset.prubehu = String(r.zpracovano);
  }

  /** Zapíše, co prut nesl a kolik unese; když samotná veličina mez nepřekročila, přidá celkové využití. */
  function zapisNamahani(zpusob: number, velicina: number, unosnost: number, mira: number): string {
    const klic: KlicTextu =
      zpusob === ZPUSOB_OHYB ? "namahani.ohyb" : zpusob === ZPUSOB_SMYK ? "namahani.smyk" : zpusob === ZPUSOB_TAH ? "namahani.tah" : "namahani.tlak";
    const co = t(klic, { velicina: cislo(velicina / 1000, 1), unosnost: cislo(unosnost / 1000, 1) });
    if (velicina < 0.97 * unosnost * Math.min(1, mira)) return t("namahani.soubeh", { co, mira: procenta(mira) });
    // Moment těsně pod únosností: prut na mezi držel a trvale se ohýbal (plastický kloub), až povolil.
    return zpusob === ZPUSOB_OHYB && velicina < unosnost ? t("namahani.vycerpano", { co }) : co;
  }

  /** Je prut návrhu s tímto pořadím lano? */
  const jeLano = (b: Beh, prut: number): boolean => {
    const prvekPrutu = b.navrh.pruty[prut]?.prvek;
    return prvekPrutu !== undefined && KATALOG[prvekPrutu].druh === "lano";
  };

  /** Údaje o prutu, na který hráč při zkoušce klikl, a reakce v podporách. */
  function obnovUdajePrutu(): void {
    const radek = (nazev: string, hodnota: string): HTMLElement[] => {
      const dt = document.createElement("dt");
      dt.textContent = nazev;
      const dd = document.createElement("dd");
      dd.textContent = hodnota;
      return [dt, dd];
    };
    const b = beh;
    const prut = b?.oznaceny ?? null;
    const udaje = udaj("prut-udaje");
    const napoveda = udaj("prut-napoveda");
    nadpisSJednotkou(udaj("graf-prut-nadpis"), prut === null ? t("analyza.vyuzitiBezPrutu") : t("analyza.vyuzitiPrutu", { prut: prut + 1 }));
    document.body.dataset.vybranyPrut = prut === null ? "" : String(prut);
    if (!b || prut === null) {
      udaje.replaceChildren();
      napoveda.textContent = t("analyza.prut.zadny");
    } else {
      const prvekPrutu = b.navrh.pruty[prut]?.prvek;
      const jmeno = prvekPrutu ? nazevPrvku(prvekPrutu).toLocaleLowerCase("cs") : "";
      const radky = radek(t("analyza.prut.kdo"), t("analyza.prut.kdoHodnota", { prut: prut + 1, prvek: jmeno }));
      const o = b.vysledek?.obalka[prut];
      if (!o) napoveda.textContent = t("analyza.prut.pocitaSe");
      else if (o.zpusob === ZPUSOB_ZADNY || !(o.vyuziti > 0)) napoveda.textContent = t("analyza.prut.bezNamahani");
      else {
        napoveda.textContent = "";
        radky.push(
          ...radek(t("analyza.prut.vyuziti"), t("analyza.prut.vyuzitiHodnota", { vyuziti: procenta(o.vyuziti), cas: zapisCasu(o.cas) })),
          ...radek(t("analyza.prut.rozhoduje"), t(nazevZpusobu(o.zpusob))),
          ...radek(
            t(
              o.zpusob === ZPUSOB_OHYB
                ? "analyza.prut.velicina.ohyb"
                : o.zpusob === ZPUSOB_SMYK
                  ? "analyza.prut.velicina.smyk"
                  : o.zpusob === ZPUSOB_TAH
                    ? "analyza.prut.velicina.tah"
                    : "analyza.prut.velicina.tlak",
            ),
            t("analyza.prut.zCeho", {
              velicina: cislo(o.velicina / 1000, 1),
              unosnost: cislo(o.unosnost / 1000, 1),
              jednotka: o.zpusob === ZPUSOB_OHYB ? "kNm" : "kN",
            }),
          ),
          ...radek(t("analyza.prut.osova"), t(o.osova >= 0 ? "analyza.prut.tah" : "analyza.prut.tlak", { sila: cislo(Math.abs(o.osova) / 1000, 1) })),
          ...radek(t("analyza.prut.moment"), t("analyza.prut.momentHodnota", { moment: cislo(o.moment / 1000, 2) })),
        );
      }
      udaje.replaceChildren(...radky);
    }

    // Reakce v podporách jsou známé až po dopočítání zkoušky.
    const reakce = b?.vysledek?.reakce ?? [];
    prvek('[data-cast="reakce"]', HTMLElement).hidden = reakce.length === 0;
    udaj("reakce").replaceChildren(
      ...reakce.flatMap((r) => {
        const st = b!.navrh.stycniky[r.stycnik];
        const casti = [t("analyza.reakce.svisla", { sila: cislo(r.svisla / 1000, 1) })];
        if (r.vodorovna > 50) casti.push(t("analyza.reakce.vodorovna", { sila: cislo(r.vodorovna / 1000, 1) }));
        if (r.nadzvednuti < -50) casti.push(t("analyza.reakce.nadzvednuti", { sila: cislo(-r.nadzvednuti / 1000, 1) }));
        return radek(t("analyza.reakce.kde", { x: cislo(st?.x ?? 0, 0) }), casti.join("\n"));
      }),
    );
  }

  /** Naplní analytický panel tím, co se v právě zobrazeném režimu dá říct. */
  function obnovAnalyzu(): void {
    const stavi = rezim === "stavba";
    // Při stavbě má panel co ukázat jen tam, kde se hraje o kmitání; při zkoušce vždy.
    const kDispozici = stavi ? uroven.osaFrekvenci : true;
    tlacitkoAnalyzy.hidden = !kDispozici;
    const otevrena = analyzaOtevrena && kDispozici;
    tlacitkoAnalyzy.setAttribute("aria-pressed", String(otevrena));
    panelAnalyzy.hidden = !otevrena;
    document.body.dataset.analyza = otevrena ? "otevrena" : "zavrena";
    if ((!otevrena || !stavi) && tvarKmitani !== null) {
      tvarKmitani = null;
      platno.prekresli();
    }
    if (!otevrena) return;

    // Části panelu podle režimu: při stavbě rozbor mostu, při zkoušce průběhy a síly.
    for (const cast of ["krivka", "krivka-popis", "tvary"]) {
      if (!stavi) prvek(`[data-cast="${cast}"]`, HTMLElement).hidden = true;
    }
    for (const cast of ["graf-pruhyb", "graf-kmitani", "graf-prut", "prut", "reakce"]) {
      prvek(`[data-cast="${cast}"]`, HTMLElement).hidden = stavi;
    }
    if (!stavi) {
      udaj("analyza-prazdna").hidden = true;
      prvek('[data-cast="graf-kmitani"]', HTMLElement).hidden = !(beh && (beh.budic !== null || (maLidi && !beh.pokus)));
      obnovUdajePrutu();
      nakreslenePrubehy = "";
      return;
    }

    // Dokud se po úpravě mostu počítá nový rozbor, zůstává v panelu ten minulý.
    if (rozbor === undefined) return;
    const krivka = rozbor?.krivka ?? null;
    prvek('[data-cast="krivka"]', HTMLElement).hidden = krivka === null;
    prvek('[data-cast="krivka-popis"]', HTMLElement).hidden = krivka === null;
    if (krivka) {
      const hlavni = krivka.obsazeny ?? krivka.prazdny;
      // Křivka se počítá do 8 Hz, ale kreslí a hodnotí jen tam, kam sahá osa: špička výš, kde
      // lidé most nebudí, by stáhla měřítko a o výsledku nic neříká.
      const bodu = Math.min(hlavni.length, Math.round((ROZSAH_OSY - krivka.od) / krivka.krok) + 1);
      const vrcholy = vrcholyKrivky(hlavni.slice(0, bodu), krivka.od, krivka.krok);
      const nejvyssi = vrcholy.reduce((a, b) => (b.hodnota > a.hodnota ? b : a), { f: 0, hodnota: 0 });
      // Svislé měřítko podle špiček v rozsahu osy: náběh ke špičce, která leží až za osou, by
      // ho stáhl a špičky, o které jde, by nebyly vidět (křivka se nahoře ořízne).
      let nejvic = 0;
      for (const cara of [krivka.prazdny, krivka.obsazeny ?? []]) {
        const usek = cara.slice(0, bodu);
        const spicky = vrcholyKrivky(usek, krivka.od, krivka.krok);
        for (const spicka of spicky) nejvic = Math.max(nejvic, spicka.hodnota);
        // Křivka bez špičky v rozsahu: měřítko podle největší hodnoty.
        if (spicky.length === 0) for (const hodnota of usek) nejvic = Math.max(nejvic, hodnota);
      }
      // Měření budičem platí jen pro most, na kterém vzniklo.
      const mereni = zmereno?.navrh === editor.navrh ? zmereno : null;
      for (const bod of [...(mereni?.cara ?? []), ...(mereni?.body ?? [])]) {
        if (bod.f <= ROZSAH_OSY) nejvic = Math.max(nejvic, bod.a);
      }
      stropKrivky = Math.max(stropKrivky, stropGrafu(nejvic));
      platnoKrivky.dataset.zmereno = String((mereni?.cara.length ?? 0) + (mereni?.body.length ?? 0));
      const graf = pripravGraf(platnoKrivky);
      if (graf) {
        nakresliKrivku(graf.ctx, graf.sirka, graf.vyska, {
          ...krivka,
          slozky: slozkyLidi,
          rozsah: ROZSAH_OSY,
          strop: stropKrivky,
          ...(mereni ? { zmereno: mereni } : {}),
        });
      }
      platnoKrivky.dataset.vrcholu = String(vrcholy.length);
      platnoKrivky.dataset.nejvyssi = nejvyssi.hodnota.toFixed(4);
      // Totéž pro prázdný most (přerušovaná čára): na něm je vidět, co s mostem dělá sám tlumič.
      const vrcholyPrazdneho = vrcholyKrivky(krivka.prazdny.slice(0, bodu), krivka.od, krivka.krok);
      platnoKrivky.dataset.vrcholuPrazdny = String(vrcholyPrazdneho.length);
      platnoKrivky.dataset.nejvyssiPrazdny = vrcholyPrazdneho.reduce((a, b) => Math.max(a, b.hodnota), 0).toFixed(4);
      platnoKrivky.dataset.strop = String(stropKrivky);
      const klic = krivka.obsazeny ? "analyza.krivka.spickaSLidmi" : "analyza.krivka.spicka";
      // Křivka bez vrcholu v rozsahu osy (tuhý most, lidé ho utlumí) žádnou „nejvyšší špičku“ nemá.
      udaj("krivka-popis").textContent =
        (nejvyssi.hodnota > 0 ? t(klic, { hodnota: cislo(nejvyssi.hodnota, 2), f: cislo(nejvyssi.f, 2) }) : t("analyza.krivka.bezSpicky")) +
        (mereni ? ` ${t("analyza.krivka.zmereno")}` : "");
    }

    const frekvence = rozbor?.stabilni ? rozbor.frekvence : [];
    prvek('[data-cast="tvary"]', HTMLElement).hidden = frekvence.length === 0;
    if (tvarKmitani !== null && tvarKmitani >= frekvence.length) tvarKmitani = null;
    udaj("tvary").replaceChildren(
      ...frekvence.map((f, poradi) => {
        const tlacitko = document.createElement("button");
        tlacitko.type = "button";
        tlacitko.className = "tlacitko";
        tlacitko.dataset.tvar = String(poradi);
        tlacitko.textContent = t("analyza.tvar", { poradi: poradi + 1, f: cislo(f, 2) });
        tlacitko.title = t("analyza.tvar.popis", { f: cislo(f, 2) });
        tlacitko.setAttribute("aria-pressed", String(tvarKmitani === poradi));
        tlacitko.addEventListener("click", () => {
          tvarKmitani = tvarKmitani === poradi ? null : poradi;
          obnovAnalyzu();
          platno.prekresli();
        });
        return tlacitko;
      }),
    );
    // Most s laděným tlumičem kmitá se závažím jako jedna soustava: frekvence tvarů jsou pak
    // jiné než na ose, která ukazuje most bez tlumiče.
    const poznamkaTvaru = udaj("tvary-poznamka");
    const holy = rozbor?.stabilni ? rozbor.bezTlumicu?.prazdny[0] : undefined;
    poznamkaTvaru.hidden = holy === undefined;
    if (holy !== undefined) poznamkaTvaru.textContent = t("analyza.tvary.tlumic", { f: cislo(holy, 2) });
    udaj("analyza-prazdna").hidden = krivka !== null || frekvence.length > 0;
    document.body.dataset.tvar = tvarKmitani === null ? "" : String(tvarKmitani);
  }

  /** Promítne hlasitost do tlačítka v liště a do háčků pro testy. */
  function obnovZvuk(): void {
    const hlasitost = ozvuceni.hlasitost;
    // Tlačítko je ikona (stav ukazuje i ona, podle `body[data-zvuk]`); slovy ho říká přístupný
    // název a bublina, ve které je i to, jak se hlasitost přepíná.
    const stav = t(Ozvuceni.dostupne ? `zvuk.${hlasitost}` : "zvuk.nedostupny");
    tlacitkoZvuku.setAttribute("aria-label", stav);
    tlacitkoZvuku.title = `${stav}. ${t("zvuk.popis")}`;
    tlacitkoZvuku.disabled = !Ozvuceni.dostupne;
    tlacitkoZvuku.setAttribute("aria-pressed", String(hlasitost !== "vypnuto"));
    document.body.dataset.zvuk = hlasitost;
    document.body.dataset.zvukKontext = ozvuceni.stav;
    obnovPoctyZvuku();
  }

  /** Kolik zvuků kterého druhu hra zahrála; háček pro testy. Zapisuje jen to, co se změnilo. */
  const zapsanePocty = new Map<string, number>();
  function obnovPoctyZvuku(): void {
    for (const druh of DRUHY_ZVUKU) {
      const pocet = ozvuceni.zaznelo.get(druh) ?? 0;
      if (zapsanePocty.get(druh) === pocet) continue;
      zapsanePocty.set(druh, pocet);
      document.body.setAttribute(`data-zvuku-${druh}`, String(pocet));
    }
  }

  /** Další hlasitost v řadě nahlas, potichu, vypnuto. Novou hlasitost předvede vrznutím. */
  function prepniZvuk(): void {
    if (!Ozvuceni.dostupne) return;
    const dalsi = HLASITOSTI[(HLASITOSTI.indexOf(ozvuceni.hlasitost) + 1) % HLASITOSTI.length]!;
    ozvuceni.nastavHlasitost(dalsi);
    uloziste.hlasitost = dalsi;
    ozvuceni.probud();
    obnovZvuk();
    if (dalsi === "vypnuto") return;
    const ukazka: Zvuk = { druh: "vrzani", cas: 0, x: 0, y: 0, sila: 0.8, velikost: 0.4, material: "drevo", odstin: 0.31, puvod: -1 };
    // Čerstvě vzniklý zvukový kontext se rozbíhá okamžik po gestu.
    window.setTimeout(() => {
      ozvuceni.zahraj([ukazka], () => 0);
      obnovZvuk();
    }, 150);
  }

  /** Odkud zní zvuk z daného místa světa: −1 vlevo až 1 vpravo podle polohy na plátně. */
  function panorama(x: number, y: number): number {
    const misto = svetNaObraz(kamera, platno.rozmer, { x, y });
    const podil = (2 * misto.x) / platno.rozmer.sirka - 1;
    return SIRKA_ZVUKU * Math.max(-1, Math.min(1, podil));
  }

  /**
   * Zavěsí pod vybrané styčníky laděný tlumič, nebo ho odebere. Nový tlumič se naladí na
   * rytmus, kterým lidé most rozkmitají nejvíc (viz `cilLadeni`); u mostu, který už tlumič má,
   * na rytmus, který ho rozkmitá i s ním. Závaží má stejné jako ten, který most už má. Když se rozbor po poslední úpravě teprve
   * počítá, poslouží ten předchozí.
   */
  function zavesLadenyTlumic(): void {
    const vzor = editor.navrh.stycniky.find((st) => st.tlumic)?.tlumic;
    const frekvence = cilLadeni(true) ?? vzor?.frekvence ?? 2;
    editor.prepniLadenyTlumic(vzor?.hmota ?? Math.min(300, uroven.nejvetsiTlumic), frekvence);
  }

  /**
   * Klávesa L a tlačítko v nastavení: s vybraným styčníkem tlumič zavěsí nebo odebere,
   * bez výběru zapne věšení tlumičů kliknutím (totéž co položka v paletě).
   */
  function prepniLadenyTlumic(): void {
    if (rezim !== "stavba") return;
    if (editor.ladenyTlumicVyberu === null) prepniPridavek("ladeny");
    else zavesLadenyTlumic();
  }

  /**
   * Přídavek, který by Delete odebral místo styčníku: styčník vybral nástroj přídavku (svar,
   * zámek, závaží, laděný tlumič). Přídavek je vlastnost styčníku; smazat styčník by vzalo
   * i pruty kolem (zpráva hráče: „nejde označit tlumič a smazat deletem“). Lano vybrané
   * Napínákem je prut a maže se samo, bez okolí.
   */
  function pridavekKeSmazani(): Exclude<Pridavek, "napinak"> | null {
    return jePridavek(nastroj) && nastroj !== "napinak" && editor.vybraneStycniky.size > 0 ? nastroj : null;
  }

  /** Má Delete co udělat? U styčníku vybraného přídavkem jen tehdy, když ten přídavek má. */
  function lzeSmazat(): boolean {
    const pridavek = pridavekKeSmazani();
    return pridavek ? editor.maPridavek(pridavek) : editor.neconiJeVybrano;
  }

  /**
   * Delete, Backspace a tlačítka Smazat. Styčník, který vybral nástroj přídavku, přijde jen
   * o ten přídavek. Jinak jediný vybraný styčník se závažím nebo laděným tlumičem přijde napřed
   * o ně (ať je v ruce kreslení, nebo Výběr) a hra řekne, že další smazání vezme i styčník:
   * svítí u něj panel „Závaží ve styčníku“ a Delete dřív tiše smazal styčník i s díly mostovky.
   * Svar a zámek jsou vlastnost spoje, ne věc na něm: s nimi se styčník maže rovnou.
   */
  function smazVybrane(): void {
    if (rezim !== "stavba") return;
    const pridavek = pridavekKeSmazani();
    if (pridavek) {
      if (editor.odeberPridavek(pridavek)) skryjHlaseni();
      return;
    }
    const zatez = editor.odeberZatez();
    if (zatez.length > 0) ukazHlaseni(t(zatez.length > 1 ? "smazani.zatez" : zatez[0] === "zavazi" ? "smazani.zavazi" : "smazani.ladeny"), "info", false);
    else if (editor.smazVybrane()) skryjHlaseni();
  }

  function zrcadli(): void {
    if (rezim !== "stavba") return;
    const jenVyber = editor.zrcadliJenVyber;
    editor.zrcadli();
    if (editor.posledniDuvod) hlasOdmitnuti(editor.posledniDuvod, null);
    else if (jenVyber) ukazHlaseni(t("zrcadleni.jenVyber"), "info", true);
  }

  /**
   * Závaží ve styčníku, který leží v podpoře, stojí peníze a nic nedělá: jeho tíhu nese
   * podpora a most se s ním nehýbe. Hra to řekne, jakmile ho tam hráč přidá.
   */
  function varujPredZavazimNaPodpore(): void {
    const vPodpore = (st: { x: number; y: number }): boolean =>
      uroven.kotvy.some((k) => k.x === st.x && k.y === st.y) || uroven.zaklady.some((z) => z.x === st.x && z.y === st.y);
    const marne = editor.navrh.stycniky.some((st) => editor.vybraneStycniky.has(st.id) && (st.zavazi ?? 0) > 0 && vPodpore(st));
    if (marne) ukazHlaseni(t("zavazi.naPodpore"), "varovani", true);
  }

  function prepniVyber(): void {
    if (rezim !== "stavba") return;
    // Styčník (nebo lano), který vybral nástroj přídavku, není výběr k úpravám: s nástrojem Výběr
    // a posun by ho Delete smazal i s pruty. Při odchodu z přídavku se výběr ruší jako jinde.
    if (jePridavek(nastroj)) {
      editor.zrusVyber();
      skryjHlaseni();
    }
    nastroj = nastroj === "vyber" ? "kresleni" : "vyber";
    // Hráč nástroj našel: zvýraznění z tipu po první prošlé zkoušce už není potřeba.
    delete prvek('[data-akce="vyber"]', HTMLElement).dataset.tip;
    obnovStavbu();
  }

  /**
   * Šipka při stavbě posune vybrané styčníky (i konce vybraných prutů) o metr; styčníky
   * v kotvách a na základech zůstanou stát. Bez výběru vrací false a šipka posune pohled.
   */
  function posunVyberSipkou(dx: number, dy: number): boolean {
    if (rezim !== "stavba" || otevreneOkno() || editor.tah !== null || brnk !== null) return false;
    // Styčník, který vybral přídavek (závaží, svar, zámek, tlumič), není výběr k posunu: šipky
    // posouvají výběr jen v nástrojích, které výběr dělají a ukazují (kreslení, Výběr a posun).
    if (nastroj !== "kresleni" && nastroj !== "vyber") return false;
    const vyber = editor.posunVyberu;
    if (vyber === null) return false;
    if (vyber.pohyblivych === 0) {
      // Jen styčníky v podporách: s nástrojem Výběr a posun hra řekne, proč se nic nehne; při
      // kreslení (výběr zbyl po kliknutí) šipky dál posouvají pohled.
      if (nastroj !== "vyber") return false;
      ukazHlaseni(t("posun.vPodporach"), "info", true);
      return true;
    }
    if (editor.posunVybrane(dx, dy)) skryjHlaseni();
    else if (editor.posledniDuvod) hlasOdmitnuti(editor.posledniDuvod, null, dovetekPosunu(null, editor.posledniDuvod));
    obnovStavbu();
    return true;
  }

  function prepniBrnknuti(): void {
    if (rezim !== "stavba" || !uroven.osaFrekvenci) return;
    if (editor.navrh.pruty.length === 0) {
      ukazHlaseni(t("brnknuti.bezMostu"), "info", true);
      return;
    }
    nastroj = nastroj === "brnknuti" ? "kresleni" : "brnknuti";
    editor.zrusVyber();
    if (nastroj === "brnknuti") ukazHlaseni(t("brnknuti.navod"), "info", false);
    else skryjHlaseni();
    obnovStavbu();
  }

  function prepniBudic(): void {
    if (rezim !== "stavba" || !uroven.budic) return;
    if (editor.navrh.pruty.length === 0) {
      ukazHlaseni(t("budic.bezMostu"), "info", true);
      return;
    }
    nastroj = nastroj === "budic" ? "kresleni" : "budic";
    editor.zrusVyber();
    if (nastroj === "budic") ukazHlaseni(t("budic.navod"), "info", false);
    else skryjHlaseni();
    obnovStavbu();
  }

  /** Posune stálý rytmus budiče o `kroku` kroků; z přelaďování začíná na vlastní frekvenci mostu. */
  function zmenRytmusBudice(kroku: number): void {
    const vychozi = rytmusBudice ?? rozbor?.frekvenceObsazeneho[0] ?? rozbor?.frekvence[0] ?? 2;
    const novy = Math.round((vychozi + (rytmusBudice === null ? 0 : kroku * KROK_BUDICE)) / KROK_BUDICE) * KROK_BUDICE;
    // Stálý rytmus jde nastavit po celé ose frekvencí, i nad rozsah přelaďování.
    rytmusBudice = Math.round(100 * Math.max(ROZSAH_BUDICE.od, Math.min(ROZSAH_OSY, novy))) / 100;
    obnovStavbu();
  }

  /** Pustí budič do styčníku návrhu (pořadí v návrhu) v nastaveném rytmu. */
  function spustBudic(stycnik: number): void {
    const staly = rytmusBudice !== null;
    spustZkousku(undefined, {
      stycnik,
      sila: SILA_BUDICE,
      od: rytmusBudice ?? ROZSAH_BUDICE.od,
      do: rytmusBudice ?? ROZSAH_BUDICE.do,
      trvani: staly ? TRVANI_STALEHO_RYTMU : ROZSAH_BUDICE.trvani,
    });
  }

  // ---- Zkouška ----

  function delkaDeje(b: Beh): number {
    return b.spocitanoVse ? b.trvani : Math.max(b.trvani, b.zaznam.konec);
  }

  function spustZkousku(brnknuti?: { stycnik: number; sila: number }, budic?: BudicZkousky, zlom = false): void {
    if (rezim !== "stavba") return;
    editor.zrusTah();
    // Most dražší, než je rozpočet, se zkoušet smí: běžná zkouška je pak nanečisto (výsledek ho
    // za prošlý nepočítá) a brnknutí ani budič nic nehodnotí. Rozpočet zavírá jen zkoušku do
    // zlomu (únosnost na korunu se měří jen u mostu, který se do rozpočtu vejde).
    const pokus = brnknuti !== undefined || budic !== undefined;
    const druhPokusu = brnknuti ? "brnknuti" : budic ? "budic" : zlom ? "zlom" : null;
    const prekazka = prekazkyZkousky(editor.navrh, uroven, zlom)[0];
    if (prekazka) {
      hlasPrekazku(prekazka.druh, "zkouska");
      zapis("zkouska.odmitnuta", { duvod: prekazka.druh, pokus: druhPokusu, cena: cenaNavrhu(editor.navrh) });
      return;
    }
    // Havarijní komise: oprava smí mít jen pár změn. Pokusy (brnknutí, budič, do zlomu) jsou
    // diagnostika a smějí běžet na čemkoli.
    if (havarie && !pokus && !zlom) {
      const zmen = stavOpravy(havarie, editor.navrh).zmeny.length;
      if (zmen > NEJVIC_ZMEN_OPRAVY) {
        ukazHlaseni(t("komise.mocZmen", { zmen, nejvic: NEJVIC_ZMEN_OPRAVY }), "varovani", true);
        zapis("zkouska.odmitnuta", { duvod: "moc-zmen", pokus: druhPokusu, cena: cenaNavrhu(editor.navrh) });
        return;
      }
    }
    // Zkouška do zlomu zatěžuje mostovku: bez mostu od břehu k břehu není co měřit.
    const mezera = zlom ? mezeryTras(editor.navrh, uroven)[0] : undefined;
    if (mezera) {
      ukazHlaseni(t("zlom.chybiMostovka", { od: cislo(mezera.od, 0), do: cislo(mezera.do, 0) }), "varovani", true);
      zapis("zkouska.odmitnuta", { duvod: "zlom-bez-mostovky", pokus: druhPokusu, cena: cenaNavrhu(editor.navrh) });
      return;
    }
    skryjHlaseni();
    editor.zrusVyber();

    // Háček s výsledkem zkoušky do zlomu patří jen té poslední.
    delete document.body.dataset.zlom;
    // Každá zkouška má vlastní vlákno, takže zprávy z opuštěné zkoušky nemůžou dorazit do nové.
    klient?.ukonci();
    const pruvesPredZkouskou = pruvesStavby();
    const novy: Beh = {
      navrh: editor.navrh,
      nedopnuto: pruvesPredZkouskou && !pruvesPredZkouskou.nad ? pruvesPredZkouskou.metru : null,
      dopnutoMarne: dopnutoMarne(editor.navrh),
      zaznam: new Zaznam(),
      ucastnici: [],
      udalosti: [],
      trvani: 0,
      spocitanoVse: false,
      vysledek: null,
      vysledekUkazan: false,
      naKonecPoVypoctu: false,
      oznaceny: null,
      pokus: pokus || zlom,
      budic: budic ?? null,
      zlom,
      zlomSePocita: false,
      host: host !== null,
      bezRovnovahy: false,
      zaber: { stav: "hleda", vynuceno: false },
      kmitaniOhlaseno: false,
      zvetseni: 1,
      zvetseniTed: 1,
      zvetsene: new Float32Array(0),
      efekty: { splouchnuti: [], snimku: 0, zlomy: [], udalosti: 0, pady: [] },
    };
    beh = novy;
    delete document.body.dataset.zaber;
    delete document.body.dataset.kmitaniNadMez;
    // Zkouška nanečisto: most je dražší než rozpočet úrovně a výsledek se nikam nepočítá.
    const nanecisto = !pokus && !zlom ? oKolikNadRozpoctem(editor.navrh) : 0;
    if (nanecisto > 0) document.body.dataset.nanecisto = String(nanecisto);
    else delete document.body.dataset.nanecisto;
    // Zkoušku pouští gesto hráče, takže smí vzniknout zvuk.
    ozvuceni.probud();
    poslech = new Poslech(uroven, editor.navrh, brnknuti?.stycnik ?? -1);
    try {
      klient = new KlientZkousky();
    } catch (chyba) {
      beh = null;
      poslech = null;
      ukazHlaseni(t("zkouska.chyba", { duvod: chyba instanceof Error ? chyba.message : String(chyba) }), "varovani", false);
      return;
    }
    if (!pokus && !zlom) {
      zkousekVUrovni += 1;
      // Vedený první krok: po první zkoušce v první úrovni už se tlačítko Zkouška nezvýrazňuje.
      if (jePrvniUrovenKampane() && !host) uloziste.zapisZkouskuPrvniUrovne();
    }
    vypocetOd = Date.now();
    zapis("zkouska.start", {
      navrh: navrhNaText(editor.navrh),
      cena: cenaNavrhu(editor.navrh),
      prutu: editor.navrh.pruty.length,
      pokus: druhPokusu,
      host: host !== null,
      uprav: upravOdZkousky,
      sekund: sekundVUrovni(),
    });
    upravOdZkousky = 0;
    klient.poslouchej((zprava) => prijmi(novy, zprava));
    klient.posli({
      typ: "start",
      vstup: {
        uroven,
        navrh: editor.navrh,
        nasada: nasadaUrovne(uroven),
        verzeFyziky: VERZE_FYZIKY,
        ...(brnknuti ? { brnknuti } : {}),
        ...(budic ? { budic } : {}),
        ...(zlom ? { zlom: ZKOUSKA_DO_ZLOMU } : {}),
      },
    });

    rezim = "zkouska";
    obnovZvetseni();
    obnovCekani();
    oznacSlozeni();
    oznacPoruchu();
    rady = null;
    prehravani = { cas: 0, bezi: true, rychlost: prehravani.rychlost };
    ukazPanelVysledku(false);
    document.body.dataset.rezim = rezim;
    obnovRazitko();
    document.body.dataset.zkouska = "pocita";
    delete document.body.dataset.otisk;
    delete document.body.dataset.pricina;
    delete document.body.dataset.kodPriciny;
    delete document.body.dataset.pricinaPohybu;
    obnovStavbu();
    obnovOsu();
    // Kde na trase chybí mostovka, tam provoz spadne: hráč se to má dozvědět hned, ne až z výsledku.
    if (!pokus && !zlom) {
      const nalez = rozborMezery(editor.navrh, uroven);
      if (nalez) {
        const { mezera } = nalez;
        // Proč tam mostovka nenese, když na výkresu nějaká je (přes kraj břehu, mimo trasu).
        const klic =
          nalez.druh === "presah" ? "zkouska.mezera.presah" : nalez.druh === "mimo-trasu" ? "zkouska.mezera.mimo" : mezera.trasa.druh === "kolej" ? "zkouska.mezera.kolej" : "zkouska.mezera";
        // U mezery u břehu s tlačítkem, které mostovku dotáhne (vrátí ke stavbě).
        const dotahnout = nalez.druh === "breh" ? akceDotazeni("zkouska") : null;
        ukazHlaseni(t(klic, { od: cislo(mezera.od, 0), do: cislo(mezera.do, 0), x: cislo(nalez.misto.x, 0) }), "varovani", false, dotahnout ?? undefined);
      }
      // Jinak střídmá poznámka, že tahle zkouška je jen nanečisto (zmizí s výsledkem nebo s větou záběru).
      else if (nanecisto > 0) ukazHlaseni(t("zkouska.nanecisto", { castka: koruny(nanecisto) }), "info", false);
    }
  }

  /**
   * Zpátky ke stavbě. `nabidnout`: po zkoušce nanečisto, kterou most obstál, smí hlášení o rozpočtu
   * nabídnout zlevnění (ne, když se právě provádí z pruhu výsledku).
   */
  function zpetKeStavbe(nabidnout = true): void {
    if (rezim !== "zkouska") return;
    zapis("zkouska.zavrena", { hotova: beh?.vysledek != null, prehrano: Math.round(prehravani.cas * 10) / 10 });
    klient?.ukonci();
    klient = null;
    // Záběr se ruší dřív, než se zkouška zahodí: jinak by pohled zůstal přiblížený.
    zrusZaber();
    delete document.body.dataset.zaber;
    // Pohled posunutý kvůli podrobnostem výsledku se vrací: při stavbě už není před čím uhýbat.
    vratPosunKvuliPodrobnostem();
    // Co zkouška řekla o kmitání, patří k výsledku: při stavbě háčky nezůstávají.
    for (const hacek of ["kmitaniNadMez", "kmitaniFrekvence", "kmitaniRytmus", "pokusTvar", "nanecisto"]) delete document.body.dataset[hacek];
    // Kde to povolilo první, zůstane na výkresu vidět i při stavbě, dokud hráč most nezmění.
    posledniPorucha = beh ? mistoPrvniPoruchy(beh) : null;
    // Rada u výsledku zůstane i u značky na výkresu (první porušení, složení), dokud se most nezmění.
    radaNaVykresu = null;
    // U značky prvního porušení jen rada k tomu porušení: rada ke kmitání mostu, na kterém mezitím
    // něco povolilo, by tam stála vedle věty o prutu, se kterou nesouvisí (říká ji osa frekvencí).
    const kPrutu = beh?.rada ? RADY_U_PRUTU.has(beh.rada.druh) : false;
    if (beh?.rada && beh.vysledekUkazan && ((posledniPorucha && kPrutu) || beh.rada.druh.startsWith("slozeni-"))) {
      radaNaVykresu = { navrh: beh.navrh, druh: beh.rada.druh, rada: radaKNezdaru(beh, beh.rada) };
    }
    // Rada, kterou hráč neviděl (zkoušku zastavil před výsledkem), smí zaznít příště.
    if (beh?.rada && !beh.vysledekUkazan) {
      pametRady = vratRadu(pametRady, beh.rada);
      beh.rada = null;
    }
    // Nedopočítaná zkouška nemá výsledek ani obálku; zahodí se.
    if (beh && !beh.vysledek) beh = null;
    if (beh) {
      beh.oznaceny = null;
      beh.oznacenyStycnik = null;
    }
    poslech = null;
    ozvuceni.ztis();
    rezim = "stavba";
    kreslenePolohy = null;
    delete document.body.dataset.cekani;
    obnovZvetseni();
    obnovCekani();
    oznacSlozeni();
    oznacPoruchu();
    spodekVykresu.zahod();
    prehravani = { ...prehravani, bezi: false };
    ukazPanelVysledku(false);
    document.body.dataset.rezim = rezim;
    obnovRazitko();
    skryjHlaseni();
    // Osa frekvencí teď má co říct navíc: co zkouška téhož mostu naměřila.
    obnovOsuFrekvenci();
    // Po první zkoušce, kterou hráč prošel, hra jednou (za prohlížeč) řekne, že most jde upravit
    // posunem styčníků: hráči most po průchodu přestavují, aby ho zlevnili, a posun nenacházeli.
    // Hlášení zmizí s další akcí na výkresu; nástroj v paletě zůstane zvýrazněný, dokud ho nezkusí.
    // Jen po výsledku, který hráč viděl: kdo se vrátí ke stavbě uprostřed přehrávání, ještě neví,
    // že most prošel, a hra mu to nemá prozradit dřív než pruh výsledku.
    const prosla = beh?.vysledek?.pruchod === true && beh.vysledekUkazan && !beh.pokus && !beh.host;
    // Bez paměti prohlížeče aspoň jednou za návštěvu stránky.
    if (prosla && !havarie && !uloziste.tipPosunu && document.body.dataset.tipPosunu !== "ukazan") {
      uloziste.tipPosunu = true;
      ukazHlaseni(t("posun.tip"), "info", false);
      prvek('[data-akce="vyber"]', HTMLElement).dataset.tip = "posun";
      document.body.dataset.tipPosunu = "ukazan";
      zapis("posun.tip", { zkousek: zkousekVUrovni });
    }
    // První úroveň po zkoušce, která neprošla: mostovka chce podepřít a v ruce je levnější prut.
    // Řekne se jednou, dokud hráč žádný prut mimo mostovku nenakreslil.
    const jenMostovka = editor.navrh.pruty.length > 0 && editor.navrh.pruty.every((p) => KATALOG[p.prvek].druh === "mostovka");
    // U značky mezery u břehu bude svítit nabídka dotažení (níž): hlášení, která by hned přepsala,
    // se neukážou a jejich „už zaznělo“ se nenastaví, aby přišla příště.
    const dotazeni = nabidneDotazeniUZnacky();
    if (!dotazeni && prvekPrepnut !== null && jePrvniUrovenKampane() && !radaOPodepreni && beh?.vysledek?.pruchod === false && !beh.vysledek.nadRozpoctem?.obstal && beh.vysledekUkazan && !beh.pokus && nastroj === "kresleni" && editor.prvek === prvekPrepnut && jenMostovka) {
      radaOPodepreni = true;
      ukazHlaseni(t("vedeni.podepri", { prvek: nazevPrvku(prvekPrepnut) }), "info", false);
    }
    // Po třetí zkoušce, která neprošla, hra jednou připomene nápovědu (když ji už nenabídla rada u výsledku).
    // (Náhled nápovědy u výsledku po třetím nezdaru ji nabídl už sám; hlášení přijde jen tomu, kdo
    // výsledek neviděl.)
    if (!dotazeni && napoveda && !napovedaNabidnuta && !napovedaPouzita && nezdaru >= 3 && rekord?.medaile.pruchod !== true) {
      napovedaNabidnuta = true;
      ukazHlaseni(t("napoveda.nabidka"), "info", false);
      zapis("napoveda.nabidnuta", { zkousek: zkousekVUrovni, sekund: sekundVUrovni() });
    }
    // Po druhém nezdaru v návštěvě se tlačítko Nápověda v paletě zvýrazní (obrys jako u tipu na
    // posun); zmizí, jakmile nápovědu hráč otevře.
    if (napoveda && !napovedaPouzita && nezdaruVNavsteve >= 2 && beh?.vysledek?.pruchod === false && !beh.vysledek.nadRozpoctem?.obstal && beh.vysledekUkazan && !beh.host && rekord?.medaile.pruchod !== true) {
      prvek('[data-akce="napoveda"]', HTMLElement).dataset.tip = "napoveda";
    }
    // Kdo mezitím prošel, nápovědu k průchodu nepotřebuje: obrys zmizí stejně jako náhled u výsledku.
    if (rekord?.medaile.pruchod === true) delete prvek('[data-akce="napoveda"]', HTMLElement).dataset.tip;
    // Značka mezery u břehu po zkoušce, která kvůli ní neprošla: hlášení s tlačítkem Dotáhnout k břehu.
    if (dotazeni) nabidniDotazeniUZnacky();
    // Po zkoušce nanečisto, jejíž výsledek hráč viděl: o kolik je most nad rozpočtem a tlačítko
    // úspory (když je co nabídnout), pokud zrovna nesvítí jiné hlášení (pruh výsledku už vidět
    // není). I u mostu, který spadl: pruh o rozpočtu mlčel a u poruchy má slovo značka na výkresu.
    const nanecisto = beh !== null && !beh.pokus && beh.vysledekUkazan && beh.navrh === editor.navrh && beh.vysledek?.nadRozpoctem != null;
    if (nabidnout && nanecisto && poleHlaseni.textContent === "") hlasNadRozpoctem();
    obnovMedaile();
    obnovStavbu();
    obnovOsu();
  }

  function prijmi(b: Beh, zprava: ZpravaZeZkousky): void {
    if (b !== beh) return;
    switch (zprava.typ) {
      case "zacatek":
        b.trvani = zprava.trvani;
        b.ucastnici = zprava.ucastnici;
        b.bezRovnovahy = zprava.bezRovnovahy;
        obnovZnacky();
        obnovOsu();
        break;
      case "zaznam":
        for (const stavba of zprava.topologie) b.zaznam.pridejTopologii(stavba);
        for (const s of zprava.snimky) b.zaznam.pridej(s);
        if (zprava.udalosti.length > 0) {
          b.udalosti.push(...zprava.udalosti);
          obnovZnacky();
        }
        obnovOsu();
        break;
      case "konec": {
        const vysledek = zprava.vysledek;
        b.vysledek = vysledek;
        b.trvani = vysledek.trvani;
        b.spocitanoVse = true;
        klient?.ukonci();
        klient = null;
        if (!b.pokus) {
          // Zkouška nanečisto, kterou most obstál, není průchod ani nezdar stavby: řadu nezdarů nechává.
          const drzi = drziNanecisto(vysledek);
          if (!drzi) nezdaru = vysledek.pruchod ? 0 : nezdaru + 1;
          predchoziVysledek = posledniVysledek;
          posledniVysledek = vysledek;
          // Do výzev se počítá jen most, na kterém se nic neporušilo: žádný prut nepovolil,
          // žádný konec nesjel z podpory a nic se trvale neohnulo (`VysledekZkousky.neporuseny`).
          // Platí pro cenu a hmotnost i pro zkoušku do zlomu.
          const neporuseny = vysledek.neporuseny;
          zkouseneMosty.set(navrhNaText(b.navrh), vysledek.pruchod && !vysledek.rozpad && neporuseny);
          if (vysledek.pruchod && !vysledek.rozpad && neporuseny) nezdaryProZebricek.delete(navrhNaText(b.navrh));
          else nezdaryProZebricek.set(navrhNaText(b.navrh), drzi ? "drahy" : vysledek.pruchod && !vysledek.rozpad ? "poruseny" : "neprosel");
          if (vysledek.pruchod && !vysledek.rozpad && neporuseny) {
            prosleMosty.add(navrhNaText(b.navrh));
            // Do žebříčku jen vlastní most v kampani (cizí most z odkazu až po rozhodnutí hráče).
            if (!mimoSoutez && !b.host) otiskyProZebricek.set(navrhNaText(b.navrh), { ...otiskyProZebricek.get(navrhNaText(b.navrh)), bezna: vysledek.otisk });
            // Pamatuje se i přes zavření hry (jen v kampani: pískoviště výzvy nemá; cizí most
            // z odkazu také ne, dokud si ho hráč nenechá).
            if (!mimoSoutez && !b.host) uloziste.zapisProsly(uroven.id, otiskNavrhu(b.navrh));
          }
          // V pískovišti se nesoutěží: rekordy ani medaile se tam nevedou. Cizí most z odkazu
          // hráči také nic nezapíše: pruh hosta slibuje, že se nic neukládá, dokud se nerozhodne.
          if (!vysledek.rozpad && !mimoSoutez && !b.host) {
            const projitaCela = (): boolean => kampan.every((u) => uloziste.rekord(u.id)?.medaile.pruchod === true);
            const predtim = projitaCela();
            // Hmotnost mostu patří k výzvě o nejlehčí most; počítá se jen u mostu, který prošel.
            rekord = uloziste.zapocitej(uroven.id, vysledek.medaile, vysledek.cena, VERZE_FYZIKY, hmotnostNavrhu(b.navrh, uroven), neporuseny);
            // Kampaň se dá dokončit kteroukoli úrovní (kapitoly se otevírají po dvou úrovních):
            // na závěrečný list hra pošle po té, která byla poslední chybějící.
            b.kampanDokoncena = !predtim && projitaCela();
          }
          // Galerie pro závěrečný list: nejlepší most, který úrovní prošel (víc medailí,
          // neporušený, levnější). Jen v kampani a jen vlastní most: cizí most z odkazu do
          // galerie hráče nepatří, dokud si ho nenechá a nezkusí jako svůj.
          if (vysledek.pruchod && !vysledek.rozpad && !mimoSoutez && !b.host) {
            const m = vysledek.medaile;
            uloziste.zapisDoGalerie(uroven.id, {
              kod: zakodujMost(b.navrh),
              cena: vysledek.cena,
              medaili: Number(m.pruchod) + Number(m.rozpocet) + Number(m.mistrovska),
              neporuseny,
              verzeFyziky: VERZE_FYZIKY,
            });
          }
          // Havarijní komise: případ je uzavřený, když opravený most projde a liší se od spadlého
          // nejvýš dovoleným počtem změn (aspoň jednou: spadlý most sám neprojde).
          // Oprava, při které se pod provozem něco poruší, opravou není (i když auta přejedou):
          // případ uzavírá jen most, který prošel bez porušení, stejně jako oprava komise.
          if (havarie && vysledek.pruchod && !vysledek.rozpad && !b.host) {
            const zmen = stavOpravy(havarie, b.navrh).zmeny.length;
            if (zmen >= 1 && zmen <= NEJVIC_ZMEN_OPRAVY && neporuseny) {
              const drive = uloziste.havarie[uroven.id];
              b.pripadUzavren = { zmen, lepsi: drive === undefined || zmen < drive };
              uloziste.zapisHavarii(uroven.id, zmen);
              zapis("havarie", { co: "uzavrena", zmen, drive: drive ?? 0 });
            }
          }
          // Podruhé po sobě stejný nezdar: u výsledku se ukáže rada (viz `radaPoNezdaru.ts`).
          const rada = rozhodniRadu(pametRady, { pokus: false, host: b.host, nezdar: nezdarBehu(b) }, radiUroven);
          pametRady = rada.pamet;
          b.rada = rada.ukazat;
          b.radaVRade = rada.vRade;
          // Potřetí v návštěvě neprošlo: u výsledku se ukáže první krok nápovědy (skica a princip),
          // jen v úrovni s nápovědou, jen hráči, který ji sám neotevřel, a dokud úroveň neprošel.
          if (!b.host && !vysledek.pruchod && !drzi && !vysledek.rozpad) nezdaruVNavsteve += 1;
          b.nahled =
            napoveda !== null &&
            !havarie &&
            !b.host &&
            !vysledek.pruchod &&
            !drzi &&
            !vysledek.rozpad &&
            !napovedaPouzita &&
            nezdaruVNavsteve >= NAHLED_PO_NEZDARU &&
            rekord?.medaile.pruchod !== true;
        } else if (b.zlom && vysledek.zlom && !vysledek.rozpad && !mimoSoutez && !b.host) {
          // Únosnost na korunu se počítá jen mostu, který úrovní prošel: jinak by výzvu vyhrál
          // most bez toho, co úroveň učí (bez závaží, bez pístu), protože je levnější.
          b.zlomSePocita = prosleMosty.has(navrhNaText(b.navrh)) || uloziste.prosel(uroven.id, otiskNavrhu(b.navrh));
          if (b.zlomSePocita) {
            rekord = uloziste.zapocitejZlom(uroven.id, unosnostNaKorunu(vysledek.zlom.celkem, vysledek.cena), VERZE_FYZIKY);
            otiskyProZebricek.set(navrhNaText(b.navrh), { ...otiskyProZebricek.get(navrhNaText(b.navrh)), zlom: vysledek.otisk });
          }
        }
        if (prehravani.cas > b.trvani || b.naKonecPoVypoctu) prehravani = { ...prehravani, cas: b.trvani, bezi: false };
        b.zvetseni = spocitejZvetseni(b);
        obnovZvetseni();
        obnovCekani();
        zapisVysledek(b, vysledek);
        document.body.dataset.zkouska = "hotovo";
        document.body.dataset.otisk = vysledek.otisk;
        obnovZnacky();
        obnovOsu();
        // Síly ve vybraném prutu a reakce v podporách jsou známé až teď.
        obnovAnalyzu();
        break;
      }
      case "chyba": {
        const duvod = t(`zkouska.chyba.${zprava.kod}`) + (zprava.podrobnosti ? ` (${zprava.podrobnosti})` : "");
        zapis("zkouska.chyba", { kod: zprava.kod, podrobnosti: (zprava.podrobnosti ?? "").slice(0, 300) });
        document.body.dataset.zkouska = "chyba";
        zpetKeStavbe();
        ukazHlaseni(zprava.kod === "skript-nenacten" ? t("zkouska.chyba.skript-nenacten") : t("zkouska.chyba", { duvod }), "varovani", false);
        // Soubor vlákna už na webu není (hra se mezitím nasadila znovu): pomůže načíst stránku.
        if (zprava.kod === "skript-nenacten") poleHlaseni.append(" ", Object.assign(document.createElement("a"), { href: window.location.href, textContent: t("zkouska.chyba.nacistZnovu") }));
        break;
      }
      case "pripraveno":
      case "rozbor":
        break;
    }
  }

  /** Zapíše do deníku, jak zkouška dopadla, a deník hned odešle: výsledek je to nejcennější, co v něm je. */
  function zapisVysledek(b: Beh, vysledek: VysledekZkousky): void {
    const prvni = b.udalosti.find((u) => u.druh === "poruseni");
    const zpusoby: Record<number, string> = {
      [ZPUSOB_TAH]: "tah",
      [ZPUSOB_TLAK]: "tlak",
      [ZPUSOB_OHYB]: "ohyb",
      [ZPUSOB_SMYK]: "smyk",
    };
    const posudekDoDeniku = posudekBehu(b);
    const kmitaniDoDeniku = kmitaniBehu(b);
    const odhadDoDeniku = rozborBehu(b)?.odhad?.zrychleni ?? null;
    // Proč most neprošel, krátkým kódem (totéž, co pruh výsledku říká větou).
    const porucha = prvniPoruseni(b);
    const kod = kodPriciny({
      vysledek,
      pokus: b.pokus || b.zlom,
      slozeni: posudekDoDeniku?.slozeni != null,
      pricinyPohybu: vysledek.pohyb && !vysledek.pruchod && !drziNanecisto(vysledek) ? pricinyPohybu(b.navrh, uroven, vysledek.pohyb, vysledek.lode.narazilo).map((p) => p.kod) : [],
      kmitaniNadMezi: vysledek.komfort !== null && vysledek.komfort.trida > uroven.nejhorsiKomfort,
      prvni: porucha ? { druh: porucha.druh, cas: porucha.cas } : null,
    });
    document.body.dataset.kodPriciny = kod ?? "";
    zapis("zkouska.konec", {
      pruchod: vysledek.pruchod,
      pricina: kod,
      // Zkouška nanečisto: o kolik korun byl most dražší než rozpočet úrovně; null, když se vešel.
      nadRozpoctem: vysledek.nadRozpoctem?.oKolik ?? null,
      // Most bez klidové polohy: složil se (a proč), nebo na něm jen visel volný prut.
      slozeni: posudekDoDeniku?.slozeni?.duvod ?? (posudekDoDeniku?.volny ? "volny-konec" : null),
      zaber: zaberZapnuty,
      pokus: b.zlom ? "zlom" : b.budic ? "budic" : b.pokus ? "brnknuti" : null,
      // Zkouška cizího mostu z odkazu: není to hráčova stavba a do jeho postupu se nepočítá.
      host: b.host,
      // Zkouška do zlomu: kolik most unesl (kN) a kolik je to na korunu (N/Kč).
      zlom: vysledek.zlom ? Math.round(vysledek.zlom.celkem / 1000) : null,
      zlomNaKorunu: vysledek.zlom ? Math.round(unosnostNaKorunu(vysledek.zlom.celkem, vysledek.cena) * 1000) / 1000 : null,
      // Stupně výzev úrovně po téhle zkoušce (0 až 3 za cenu, hmotnost a únosnost na korunu).
      vyzvy: prahy ? { ...stupneVyzev(prahy, rekord).stupne } : null,
      hmotnost: Math.round(hmotnostNavrhu(b.navrh, uroven)),
      sekund: sekundVUrovni(),
      zkouska: zkousekVUrovni,
      ucastniku: vysledek.ucastniku,
      prejelo: vysledek.prejelo,
      spadlo: vysledek.spadlo,
      poruseni: vysledek.poruseni,
      vyuziti: Math.round(vysledek.nejvetsiVyuziti * 1000) / 1000,
      cena: vysledek.cena,
      medaile: { ...vysledek.medaile },
      kmitani: vysledek.komfort ? Math.round(vysledek.komfort.zrychleni * 100) / 100 : null,
      // Na jaké frekvenci most kmital a kolikátý násobek kroku lidí to byl (1 až 3; null, když žádný).
      kmitaniHz: kmitaniDoDeniku ? Math.round(kmitaniDoDeniku.nejvic.frekvence * 10) / 10 : null,
      kmitaniNasobek: kmitaniDoDeniku?.nejvic.rytmus?.nasobek ?? null,
      // Odhad kmitání, který hra ukazovala při stavbě (m/s²; null, když ho pro ten most neměla).
      kmitaniOdhad: odhadDoDeniku !== null ? Math.round(odhadDoDeniku * 100) / 100 : null,
      // Kdy kmitání přesáhlo mez úrovně (s); null, když ji nepřesáhlo.
      kmitaniNadMez: vysledek.komfort?.prekroceno != null ? Math.round(vysledek.komfort.prekroceno * 10) / 10 : null,
      autobus: vysledek.komfortCestujicich ? Math.round(vysledek.komfortCestujicich.zrychleni * 100) / 100 : null,
      // Největší průhyb mostovky proti výkresu (mm) a jestli přesáhl mez úrovně; null, kde ho úroveň nehlídá.
      pruhyb: vysledek.pruhyb ? Math.round(1000 * vysledek.pruhyb.nejvetsi) : null,
      pruhybNadMez: vysledek.pruhyb ? vysledek.pruhyb.prekroceno !== null : null,
      bezRovnovahy: vysledek.bezRovnovahy,
      rozpad: vysledek.rozpad,
      zvednuto: vysledek.pohyb ? vysledek.pohyb.zvednuto : null,
      zamceno: vysledek.pohyb ? vysledek.pohyb.zamceno : null,
      preklopeno: vysledek.pohyb ? vysledek.pohyb.preklopeno : null,
      mezera: vysledek.mezera,
      dosednuti: vysledek.pohyb ? Math.round(vysledek.pohyb.razDosednuti / 1000) : null,
      narazyLodi: vysledek.lode.narazilo,
      trvani: Math.round(vysledek.trvani * 10) / 10,
      vypocetMs: Date.now() - vypocetOd,
      prvni:
        prvni && prvni.druh === "poruseni"
          ? {
              prvek: b.navrh.pruty[prvni.prut]?.prvek ?? "?",
              zpusob: zpusoby[prvni.zpusob] ?? "vzper",
              cas: Math.round(prvni.cas * 10) / 10,
            }
          : null,
    });
    void denik.odesli();
  }

  /** Promítne stav zkoušky a přehrávání do lišty a časové osy a překreslí výkres. */
  function obnovOsu(): void {
    const zkousi = rezim === "zkouska";
    tlacitkoZkousky.textContent = t(zkousi ? "zkouska.zastavit" : "zkouska.spustit");
    tlacitkoZkousky.setAttribute("aria-pressed", String(zkousi));
    for (const tlacitko of tlacitkaRychlosti) {
      tlacitko.setAttribute("aria-pressed", String(Number(tlacitko.dataset.rychlost) === prehravani.rychlost));
    }
    if (zkousi && beh) {
      const delka = delkaDeje(beh);
      tlacitkoPrehrat.textContent = t(prehravani.bezi ? "zkouska.pozastavit" : "zkouska.prehrat");
      tahlo.max = String(delka > 0 ? delka : 1);
      tahlo.value = String(prehravani.cas);
      const spocitano = beh.spocitanoVse ? 1 : delka > 0 ? Math.min(1, beh.zaznam.konec / delka) : 0;
      pruhSpocitano.style.setProperty("--spocitano", String(spocitano));
      udaj("cas").textContent = beh.spocitanoVse
        ? `${zapisCasu(prehravani.cas)} / ${zapisCasu(delka)}`
        : `${zapisCasu(prehravani.cas)} · ${t("zkouska.pocitaSe")}`;
    }
    platno.prekresli();
  }

  /** Co značky na časové ose znamenají: čas a popis pro bublinu nad osou. */
  let popisyZnacek: { cas: number; popis: string; lidi?: number }[] = [];
  /** Časovač, který po dotyku bublinu nad osou za chvíli schová. */
  let casovacBubliny = 0;

  /** Účastník provozu jedním slovem („chodec“, „nákladní vůz“). */
  function nazevProvozu(druh: string): string {
    const klic = `provoz.${druh}`;
    return jeKlicTextu(klic) ? t(klic) : t("provoz.jiny");
  }

  /** Značky na časové ose: výjezdy účastníků, porušení prutů a pády. */
  function obnovZnacky(): void {
    popisyZnacek = [];
    if (!beh) {
      bublinaOsy.hidden = true;
      znackyOsy.replaceChildren();
      return;
    }
    const b = beh;
    const delka = delkaDeje(b);
    const znacka = (cas: number, druh: string, popis: string, lidi?: number): HTMLElement => {
      const uzel = document.createElement("span");
      uzel.className = `osa__znacka osa__znacka--${druh}`;
      uzel.style.left = `${(100 * Math.min(1, Math.max(0, cas / delka))).toFixed(2)}%`;
      popisyZnacek.push(lidi === undefined ? { cas, popis } : { cas, popis, lidi });
      return uzel;
    };
    // Most bez pístu se nezvedne a most bez zámku nemá co odemykat: značky říkají, co se stalo.
    const maPist = b.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pist");
    const maZamek = b.navrh.stycniky.some((st) => st.zamek);
    /** Kolik lidí je v řadě davu nebo útvaru, která spadla; u jednotlivce a vozidla 1. */
    const lidiVPadu = (u: Udalost): number =>
      u.druh === "pad" ? (b.ucastnici.find((ucastnik) => ucastnik.polozka === u.polozka && ucastnik.clen === u.clen)?.lidi ?? 1) : 1;
    if (!(delka > 0)) return;
    // Výjezdy podle položek jízdního řádu: řady davu nebo útvaru, které vyrážejí ve stejný
    // okamžik, mají jednu značku a popis celé položky („dav, 120 lidí“), ne počet řad.
    const vyjezdy = new Map<string, { cas: number; polozka: number; druh: string }>();
    for (const u of b.ucastnici) {
      const klic = `${u.start}|${u.polozka}`;
      if (!vyjezdy.has(klic)) vyjezdy.set(klic, { cas: u.start, polozka: u.polozka, druh: u.druh });
    }
    const kdoVyrazi = (v: { polozka: number; druh: string }): string => {
      const polozka = uroven.jizdniRad[v.polozka];
      return polozka ? kdoJede(polozka) : nazevProvozu(v.druh);
    };
    const popisUdalosti = (u: Udalost): string => {
      switch (u.druh) {
        case "poruseni":
          return t("osa.znacka.poruseni", { prut: u.prut + 1 });
        case "sjeti":
          return t("osa.znacka.sjeti");
        case "pad": {
          // Řada davu nebo útvaru je víc lidí: píše se počet, ne název celé skupiny.
          const kdo = b.ucastnici.find((ucastnik) => ucastnik.polozka === u.polozka && ucastnik.clen === u.clen);
          const lidi = lidiVPadu(u);
          return lidi > 1 ? t("osa.znacka.padLidi", { pocet: lidi }) : t("osa.znacka.pad", { kdo: nazevProvozu(kdo?.druh ?? "") });
        }
        case "pohyb":
          // Bez pístu se most nezvedl: jediná značka to řekne v okamžiku, kdy se zvednout měl.
          if (!maPist) return u.faze === "odemceno" ? t("osa.znacka.pohyb.bezPistu") : "";
          if (!maZamek && u.faze === "odemceno") return t("osa.znacka.pohyb.zvedani");
          if (!maZamek && u.faze === "zamceno") return t("osa.znacka.pohyb.dosedl");
          return t(`osa.znacka.pohyb.${u.faze}`);
        case "lod":
          return t(u.stav === "narazila" ? "osa.znacka.lodNarazila" : "osa.znacka.lodProplula");
        default:
          return "";
      }
    };
    znackyOsy.replaceChildren(
      ...[...vyjezdy.values()].map((v) => znacka(v.cas, "vyjezd", t("osa.znacka.vyjezd", { kdo: kdoVyrazi(v) }))),
      ...b.udalosti
        .filter((u) => u.druh !== "prujezd")
        .map((u) => ({ u, popis: popisUdalosti(u) }))
        // Událost bez popisu se nestala tak, jak by značka tvrdila (zvedání mostu bez pístu).
        .filter(({ popis }) => popis !== "")
        // Zvedání mostu a proplutí lodi jsou běžný děj; červená patří jen nárazu lodi.
        .map(({ u, popis }) => {
          const lidi = lidiVPadu(u);
          return znacka(u.cas, u.druh === "lod" ? (u.stav === "narazila" ? "naraz" : "lod") : u.druh, popis, lidi > 1 ? lidi : undefined);
        }),
    );
  }

  /**
   * Bublina nad časovou osou: ukazatel poblíž značky řekne, co značka znamená. Značky samy
   * kliknutí nechytají (ležely by na táhle), proto se hledá nejbližší podle místa ukazatele.
   */
  function ukazBublinuOsy(udalost: PointerEvent): void {
    const draha = tahlo.getBoundingClientRect();
    const delka = beh ? delkaDeje(beh) : 0;
    if (!beh || !(delka > 0) || draha.width <= 0) {
      bublinaOsy.hidden = true;
      return;
    }
    window.clearTimeout(casovacBubliny);
    let nejblizsi: { cas: number; popis: string } | null = null;
    // Prst je méně přesný než myš: značku najde z větší dálky.
    let nejmensi = udalost.pointerType === "mouse" ? DOSAH_ZNACKY_OSY : DOSAH_ZNACKY_DOTYKEM;
    for (const z of popisyZnacek) {
      const vzdalenost = Math.abs(draha.left + (draha.width * Math.min(1, Math.max(0, z.cas / delka))) - udalost.clientX);
      if (vzdalenost <= nejmensi) {
        nejmensi = vzdalenost;
        nejblizsi = z;
      }
    }
    if (!nejblizsi) {
      bublinaOsy.hidden = true;
      return;
    }
    // Víc značek ve stejném okamžiku (řetěz porušení) se vypíše pod sebe, nejvýš čtyři;
    // stejné řádky (řady davu, které vyrážejí naráz) jen jednou.
    const cil = nejblizsi;
    const blizko = popisyZnacek.filter((z) => Math.abs(z.cas - cil.cas) < 0.05);
    const stejne = [...new Set(blizko.filter((z) => z.lidi === undefined).map((z) => `${zapisCasu(z.cas)} · ${z.popis}`))];
    // Řady davu, které padají naráz, se sečtou do jednoho řádku.
    let padlych = 0;
    for (const z of blizko) padlych += z.lidi ?? 0;
    if (padlych > 0) stejne.push(`${zapisCasu(cil.cas)} · ${t("osa.znacka.padLidi", { pocet: padlych })}`);
    const radky = stejne.slice(0, 4);
    if (stejne.length > 4) radky.push(t("vysledek.poruseni.dalsi", { pocet: stejne.length - 4 }));
    bublinaOsy.textContent = radky.join("\n");
    bublinaOsy.hidden = false;
    // Bublina stojí nad značkou, ale nikdy nevyčnívá z okna: u krajů osy se k němu přimkne.
    const rodic = (bublinaOsy.offsetParent ?? bublinaOsy.parentElement)?.getBoundingClientRect();
    const sirka = bublinaOsy.offsetWidth;
    const stred = draha.left + draha.width * Math.min(1, Math.max(0, cil.cas / delka));
    const okraj = 6;
    const vlevo = Math.max(okraj, Math.min(window.innerWidth - okraj - sirka, stred - sirka / 2));
    bublinaOsy.style.left = `${(vlevo - (rodic?.left ?? 0)).toFixed(1)}px`;
  }

  function prepniPrehravani(): void {
    if (rezim !== "zkouska" || !beh) return;
    const naKonci = beh.spocitanoVse && prehravani.cas >= beh.trvani;
    prehravani = naKonci ? { ...prehravani, cas: 0, bezi: true } : { ...prehravani, bezi: !prehravani.bezi };
    if (naKonci) hledejZaber(beh, false);
    // Přehrávání od začátku: na telefonu se rozbalené podrobnosti zavřou, ať je vidět děj.
    if (naKonci && !panelVysledku.hidden && jeUzkeOkno()) sbalVysledek(true);
    obnovOsu();
  }

  function skocNa(cas: number): void {
    if (rezim !== "zkouska" || !beh) return;
    // Kdo si čas posouvá sám, záběr nechce.
    zrusZaber();
    const konec = delkaDeje(beh);
    prehravani = { ...prehravani, cas: Math.max(0, Math.min(cas, konec)), bezi: false };
    // Na telefonu zakrývají rozbalené podrobnosti skoro celý výkres: kdo se vrací v čase, chce
    // vidět most, a tak se zavřou. V širokém okně zůstávají (seznam porušení se dá proklikat).
    if (!panelVysledku.hidden && prehravani.cas < konec - 1e-6 && jeUzkeOkno()) sbalVysledek(true);
    obnovOsu();
  }

  /**
   * Pohled, který hra posunula sama, aby rozbalené podrobnosti nezakryly označené místo
   * (`odkryjOznacenyPrut`): jaký byl předtím a jaký je po posunu. Se zavřením podrobností a
   * s návratem ke stavbě se vrátí, pokud ho hráč mezitím sám nezměnil: jinak by výkres zůstal
   * posunutý i při stavbě a značka poruchy by ležela pod popisovým polem.
   */
  let posunKvuliPodrobnostem: { pred: Kamera; po: Kamera; vychozi: boolean } | null = null;
  const stejnyPohled = (a: Kamera, b: Kamera): boolean => a.x === b.x && a.y === b.y && a.meritko === b.meritko;

  function vratPosunKvuliPodrobnostem(): void {
    const posun = posunKvuliPodrobnostem;
    posunKvuliPodrobnostem = null;
    if (!posun || !stejnyPohled(kamera, posun.po)) return;
    zmenPohled(posun.pred);
    pohledJeVychozi = posun.vychozi;
  }

  /** Sbalí výsledek zkoušky do pruhu s verdiktem, nebo rozbalí podrobnosti (čísla, podmínky medailí). */
  function sbalVysledek(sbalit: boolean): void {
    panelVysledku.dataset.sbaleno = sbalit ? "ano" : "ne";
    tlacitkoSbaleni.setAttribute("aria-expanded", String(!sbalit));
    tlacitkoSbaleni.textContent = t(sbalit ? "vysledek.rozbalit" : "vysledek.sbalit");
    uhniAnalyzou();
    if (sbalit) {
      vratPosunKvuliPodrobnostem();
      return;
    }
    const pred = kamera;
    const vychozi = pohledJeVychozi;
    odkryjOznacenyPrut();
    // Podruhé rozbalené podrobnosti nad pohledem, který je pořád ten posunutý: vrací se k původnímu.
    if (!stejnyPohled(kamera, pred)) posunKvuliPodrobnostem = posunKvuliPodrobnostem && stejnyPohled(pred, posunKvuliPodrobnostem.po) ? { ...posunKvuliPodrobnostem, po: kamera } : { pred, po: kamera, vychozi };
  }

  /**
   * Rozbalené podrobnosti zabírají v širokém okně horní půlku výkresu. Prut, o kterém pruh mluví
   * („označený na výkresu“), pod nimi nesmí zmizet: když by byl pod panelem, pohled se posune
   * tak, aby ležel uprostřed volné části výkresu. Na telefonu podrobnosti výkres zakrývají a
   * zavírají se samy, tam se pohled nehýbe. Háček `body[data-oznaceny-misto]` (x;y ve světě).
   */
  function odkryjOznacenyPrut(iNaTelefonu = false): void {
    delete document.body.dataset.oznacenyMisto;
    if (rezim !== "zkouska" || !beh || panelVysledku.hidden || (jeUzkeOkno() && !iNaTelefonu)) return;
    const prut = beh.oznaceny;
    // Styčník, o kterém pruh mluví (podpora, místo na zemi), je označený na svém místě ve výkresu.
    const stycnik = prut === null ? beh.navrh.stycniky[beh.oznacenyStycnik ?? -1] : undefined;
    if (prut === null && !stycnik) return;
    const stavba = prut === null ? null : beh.zaznam.stavV(prehravani.cas, snimek);
    let misto: Bod | null = stycnik ? { x: stycnik.x, y: stycnik.y } : stavba && prut !== null ? (mistoPrutu(stavba, snimek, prut)?.misto ?? null) : null;
    if (!misto && prut !== null) {
      const p = beh.navrh.pruty[prut];
      const a = beh.navrh.stycniky.find((st) => st.id === p?.a);
      const k = beh.navrh.stycniky.find((st) => st.id === p?.b);
      if (!a || !k) return;
      misto = { x: (a.x + k.x) / 2, y: (a.y + k.y) / 2 };
    }
    if (!misto) return;
    document.body.dataset.oznacenyMisto = `${misto.x.toFixed(2)};${misto.y.toFixed(2)}`;
    const vrchPlatna = canvas.getBoundingClientRect().top;
    const spodekPanelu = panelVysledku.getBoundingClientRect().bottom - vrchPlatna;
    // Dole leží přes výkres legenda využití: prut pod ní by vidět nebyl.
    const legenda = document.querySelector<HTMLElement>("#obrazovka-uroven .legenda");
    const vrchLegendy = legenda && legenda.offsetParent !== null ? legenda.getBoundingClientRect().top - vrchPlatna : Infinity;
    const vyska = Math.min(platno.rozmer.vyska, vrchLegendy);
    const naObraze = svetNaObraz(kamera, platno.rozmer, misto);
    const okraj = 24;
    if (naObraze.y > spodekPanelu + okraj && naObraze.y < vyska - okraj) return;
    const cil = spodekPanelu + (vyska - spodekPanelu) / 2;
    zmenPohled(posunO(kamera, 0, cil - naObraze.y));
  }

  /** Ukáže nebo schová výsledek zkoušky i s razítkem verdiktu v rohu výkresu. */
  function ukazPanelVysledku(ukazat: boolean): void {
    panelVysledku.hidden = !ukazat;
    const razitko = udaj("verdikt");
    razitko.hidden = !ukazat || razitko.dataset.ukazat !== "true";
    uhniAnalyzou();
    obnovRazitko();
    // Na konci přehrávání s výsledkem ukazuje výkres obálku zkoušky (`obalkaNaKonci`).
    platno.prekresli();
  }

  /**
   * Analytický panel i hlášení leží nahoře stejně jako pruh výsledku: když je výsledek vidět,
   * posunou se pod něj. Volá se i při změně velikosti (pruh se v užším okně zalomí).
   */
  function uhniAnalyzou(): void {
    // Věta v pruhu má vedle tlačítek nejvýš tři řádky: když se tam nevejde, dostane celou šířku
    // pruhu (tlačítka se zalomí pod ni) místo useknutí třemi tečkami.
    pruhVysledku.classList.remove("vysledek__pruh--dlouha");
    if (!panelVysledku.hidden) {
      const veta = udaj("vysledek-veta");
      if (veta.scrollHeight > veta.clientHeight + 1) pruhVysledku.classList.add("vysledek__pruh--dlouha");
    }
    const pruh = panelVysledku.hidden ? null : pruhVysledku;
    const vyska = pruh ? Math.round(pruh.getBoundingClientRect().height) : 0;
    if (vyska > 0) {
      panelAnalyzy.style.setProperty("--vrch-analyzy", `${vyska + 18}px`);
      poleHlaseni.style.setProperty("--vrch-hlaseni", `${vyska + 18}px`);
    } else {
      panelAnalyzy.style.removeProperty("--vrch-analyzy");
      poleHlaseni.style.removeProperty("--vrch-hlaseni");
    }
  }

  /** Posune záznam o jeden krok vpřed nebo zpět a přehrávání zastaví. */
  function krokuj(smer: 1 | -1): void {
    skocNa(prehravani.cas + smer * KROK_ZAZNAMU);
  }

  function skocNaKonec(): void {
    if (rezim !== "zkouska" || !beh) return;
    if (beh.spocitanoVse) skocNa(beh.trvani);
    else {
      beh.naKonecPoVypoctu = true;
      // Kdo chce rovnou výsledek, záběr nechce ani po dobu, než se zkouška dopočítá.
      zrusZaber();
    }
  }

  /** Prut pod daným místem plátna v právě zobrazeném snímku; null, když tam žádný není. */
  function prutPodMistem(misto: Bod): number | null {
    if (!beh) return null;
    const stavba = beh.zaznam.stavV(prehravani.cas, snimek);
    if (!stavba) return null;
    // Kliká se na to, co je nakreslené: se zvětšeným pohybem jsou pruty jinde než ve skutečnosti.
    zvetsenySnimek(beh, stavba);
    let nejblizsi: number | null = null;
    let nejmensi = DOSAH_KLIKNUTI;
    for (let e = 0; e < stavba.prvekA.length; e++) {
      const prut = stavba.prut[e]!;
      if (prut < 0 || stavba.cara[e] === CARA_SKRYTA) continue;
      const d = vzdalenostOdUsecky(misto, bodSnimku(stavba.prvekA[e]!), bodSnimku(stavba.prvekB[e]!));
      if (d <= nejmensi) {
        nejmensi = d;
        nejblizsi = prut;
      }
    }
    return nejblizsi;
  }

  /** Kliknutí na prut při přehrávání: skok do okamžiku jeho největšího namáhání. */
  function klikniVeZkousce(misto: Bod): void {
    if (!beh) return;
    // Kliknutí během zpomaleného záběru ho přeskočí; prut se vybírá až dalším.
    if (preskocZaber()) return;
    const prut = prutPodMistem(misto);
    beh.oznaceny = prut;
    obnovAnalyzu();
    if (prut === null) {
      skryjHlaseni();
      platno.prekresli();
      return;
    }
    if (beh.vysledek) {
      ukazHlaseni(zapisObalky(beh.vysledek, prut, true), "info", false);
      const obalka = beh.vysledek.obalka[prut];
      if (obalka && obalka.vyuziti > 0) skocNa(obalka.cas);
    }
    platno.prekresli();
  }

  // ---- Výsledek ----

  function obnovMedaile(): void {
    const medaile = rekord?.medaile ?? BEZ_MEDAILI;
    vypisMedaile(udaj("podminky"), uroven, medaile);
    const { znaky, popis } = znackyMedaili(uroven, medaile);
    const pole = udaj("medaile");
    pole.textContent = znaky;
    pole.title = popis;
    pole.setAttribute("aria-label", popis);
  }

  /** Porovnání s minulým pokusem na vlastním řádku; null, když není s čím srovnávat. */
  function rozdil(nove: number, stare: number | undefined, zapis: (hodnota: number) => string, nasobek: number): HTMLElement | null {
    if (stare === undefined) return null;
    // Rozdíl se píše tak, aby seděl s tím, co hráč vidí: 43 % → 44 % je +1 %.
    const zmena = zobrazenyRozdil(nove, stare, zapis, nasobek) ?? t("vysledek.stejne");
    const radek = document.createElement("span");
    radek.className = "vysledek__rozdil";
    radek.textContent = t("vysledek.protiMinule", { hodnota: zapis(stare), rozdil: zmena });
    return radek;
  }

  const bezNull = <T,>(polozky: (T | null)[]): T[] => polozky.filter((p): p is T => p !== null);

  /** První věta textu (po první tečku, za kterou je mezera nebo konec). */
  const prvniVeta = (text: string): string => {
    const konec = text.search(/[.!?](\s|$)/);
    return konec < 0 ? text : text.slice(0, konec + 1);
  };

  /** První porušení prutu nebo sjetí z podpory při zkoušce; null, když most vydržel celý. */
  function prvniPoruseni(b: Beh): Extract<Udalost, { druh: "poruseni" | "sjeti" }> | null {
    let prvni: Extract<Udalost, { druh: "poruseni" | "sjeti" }> | null = null;
    for (const u of b.udalosti) {
      if ((u.druh === "poruseni" || u.druh === "sjeti") && (prvni === null || u.cas < prvni.cas)) prvni = u;
    }
    return prvni;
  }

  /** Porucha do tohoto času děje (s) nastala „hned, ještě pod vlastní tíhou“: provoz na most nedojel. */
  const BRZKA_PORUCHA = 0.5;

  /** Lano, které napínák přetáhl daleko za pevnost, se přetrhlo už před zkouškou. */
  function pretrzenoNapinakem(b: Beh, u: Extract<Udalost, { druh: "poruseni" }>): boolean {
    return jeLano(b, u.prut) && u.cas === 0 && u.velicina > 2 * u.unosnost;
  }

  /**
   * Visela mostovka mostu s lany už před zkouškou víc než 10 cm pod výkresem a hráč lana ještě
   * nezkusil dopnout (nebo dopnul jiný most)? Pak je příčina pádu dopnutí a rady o pylonu a
   * kotevních lanech mlčí.
   */
  function chybiDopnuti(b: Beh): boolean {
    if (b.dopnutoMarne !== null || !b.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "lano")) return false;
    return (b.vysledek?.pruvesVKlidu ?? 0) > 0.1 || b.nedopnuto !== null;
  }

  /**
   * Mají pylony mostu lana na obě strany (vějíř do pole i kotevní lano)? Hlava pylonu je
   * styčník, kde se sbíhají aspoň dvě lana; stačí jediná hlava s lany jen na jednu stranu
   * a odpověď je ne.
   */
  function pylonyMajiKotevniLana(navrh: NavrhMostu): boolean {
    const stycniky = new Map(navrh.stycniky.map((s) => [s.id, s]));
    const strany = new Map<number, { vlevo: number; vpravo: number }>();
    for (const p of navrh.pruty) {
      if (KATALOG[p.prvek].druh !== "lano") continue;
      const a = stycniky.get(p.a);
      const b = stycniky.get(p.b);
      if (!a || !b) continue;
      for (const [hlava, druhy] of [[a, b], [b, a]] as const) {
        const s = strany.get(hlava.id) ?? { vlevo: 0, vpravo: 0 };
        if (druhy.x < hlava.x) s.vlevo += 1;
        else if (druhy.x > hlava.x) s.vpravo += 1;
        strany.set(hlava.id, s);
      }
    }
    const hlavy = [...strany.values()].filter((s) => s.vlevo + s.vpravo >= 2);
    return hlavy.length > 0 && hlavy.every((s) => s.vlevo > 0 && s.vpravo > 0);
  }

  /** Co hra poradí k slabému kotevnímu lanu a k mostovce mezi lany: jen to, co úroveň dovoluje. */
  function radyKLanum(): { lano: string; mostovka: string } {
    const smiPruty = uroven.povolenePrvky.some((id) => KATALOG[id].druh === "prut");
    return {
      lano: t(uroven.povolenePrvky.includes("lano-nosne") ? "rada.lano.silnejsi" : "rada.lano.druhe"),
      mostovka: t(smiPruty ? "rada.mostovka.prihrada" : "rada.mostovka.lana"),
    };
  }

  /** Rada, co s prutem, který povolil daným způsobem. */
  function radaKPoruseni(zpusob: number, navrh?: NavrhMostu, prut?: number): string {
    // V Havarijní komisi hra neradí (viz `radaKeKmitani`): věta o porušení říká jen, co povolilo.
    if (havarie) return "";
    const prvekPrutu = navrh && prut !== undefined ? navrh.pruty[prut]?.prvek : undefined;
    // „Dej silnější prvek“ jen tam, kde úroveň nějaký dovoluje (1-02 má jen lehké dřevo).
    const bez = prvekPrutu && !maSilnejsiPrvek(prvekPrutu, zpusob, uroven.povolenePrvky) ? ".bezSilnejsiho" : "";
    if (zpusob === ZPUSOB_TAH) return t(`rada.tah${bez}`);
    if (zpusob === ZPUSOB_TLAK) return t(`rada.tlak${bez}`);
    // Pylon s lany neohne tíha, ale lana, která ho táhnou víc na jednu stranu: podepřít
    // uprostřed nejde, vyvážit ano.
    if (zpusob === ZPUSOB_OHYB && prvekPrutu && KATALOG[prvekPrutu].druh === "pilir" && navrh!.pruty.some((p) => KATALOG[p.prvek].druh === "lano")) {
      // Pylon, který kotevní lano má, ho nepotřebuje „dát“: potřebuje silnější nebo druhé.
      return pylonyMajiKotevniLana(navrh!) ? t("rada.ohyb.pylon.kotveny", radyKLanum()) : t("rada.ohyb.pylon");
    }
    // Pilíř se ohýbá pod vodorovnou silou na hlavě (brzdění, vítr z mostovky): „podepři ho
    // uprostřed dalším styčníkem“ hráč neumí a silnější pilíř katalog nemusí mít. Radí se jen
    // to, co úroveň dovoluje: vzpěra z půlky pilíře, svar hlavy s mostovkou, silnější pilíř.
    if (zpusob === ZPUSOB_OHYB && prvekPrutu && KATALOG[prvekPrutu].druh === "pilir") {
      const vety: string[] = [];
      if (uroven.povolenePrvky.some((id) => KATALOG[id].druh === "prut")) vety.push(t("rada.ohyb.pilir.vzpera"));
      if (uroven.povoleneSvary) vety.push(t(vety.length > 0 ? "rada.ohyb.pilir.svar.nebo" : "rada.ohyb.pilir.svar"));
      const pilire = uroven.povolenePrvky.filter((id) => KATALOG[id].druh === "pilir");
      if (pilire.length > 1 && pilire.some((id) => id !== prvekPrutu)) vety.push(t("rada.ohyb.pilir.silnejsi"));
      if (vety.length > 0) return vety.join(" ");
    }
    if (zpusob === ZPUSOB_OHYB) return t(`rada.ohyb${bez}`);
    if (zpusob === ZPUSOB_SMYK) return t(`rada.smyk${bez}`);
    return t(`rada.vzper${bez}`);
  }

  /**
   * Rada k prvnímu porušení do pruhu výsledku: jedna krátká věta, co s prutem udělat. Stejná
   * pravidla jako `radaKPoruseni` (jen to, co úroveň dovoluje; komise neradí); pilíř a pylon
   * krátkou radu nemají, jejich vysvětlení se do věty nevejde a je v podrobnostech.
   */
  function kratkaRadaKPoruseni(zpusob: number, navrh: NavrhMostu, prut: number): string {
    if (havarie) return "";
    const prvekPrutu = navrh.pruty[prut]?.prvek;
    if (!prvekPrutu || KATALOG[prvekPrutu].druh === "pilir") return "";
    const bez = !maSilnejsiPrvek(prvekPrutu, zpusob, uroven.povolenePrvky) ? ".bezSilnejsiho" : "";
    const druh = zpusob === ZPUSOB_TAH ? "tah" : zpusob === ZPUSOB_TLAK ? "tlak" : zpusob === ZPUSOB_OHYB ? "ohyb" : zpusob === ZPUSOB_SMYK ? "smyk" : "vzper";
    return t(`rada.kratce.${druh}${bez}`);
  }

  /** Věta o porušení s čísly: který prut, čím selhal, co nesl a kolik unese. */
  function vetaOPoruseni(b: Beh, u: Extract<Udalost, { druh: "poruseni" | "sjeti" }>): string {
    if (u.druh === "sjeti") return t("vysledek.prvni.sjeti");
    const prvekPrutu = b.navrh.pruty[u.prut]?.prvek;
    const prvekText = prvekPrutu ? nazevPrvku(prvekPrutu).toLocaleLowerCase("cs") : "";
    if (pretrzenoNapinakem(b, u)) {
      return t("vysledek.prvni.napinani", { prut: u.prut + 1, prvek: prvekText, nasobek: cislo(u.velicina / u.unosnost, 0) });
    }
    const zpusob = t(nazevZpusobu(u.zpusob));
    const namahani = zapisNamahani(u.zpusob, u.velicina, u.unosnost, u.mira);
    // „tah, tah 6 215 kN“ by říkalo totéž dvakrát; způsob se uvádí jen tam, kde říká víc (vzpěr).
    const co = namahani.startsWith(zpusob) ? namahani : `${zpusob}, ${namahani}`;
    // „Ještě pod vlastní vahou“ platí jen o porušení hned na začátku: most bez klidové polohy
    // může stát a povolit až pod provozem.
    const klic: KlicTextu = b.vysledek?.pruchod
      ? "vysledek.prvni.obstal"
      : b.bezRovnovahy && u.cas <= BRZKA_PORUCHA
        ? "vysledek.prvni.bezRovnovahy"
        : "vysledek.prvni";
    return t(klic, { prut: u.prut + 1, prvek: prvekText, co });
  }

  // ---- Most bez klidové polohy: složí se, kde a proč ----

  /** Posudek mostu z běhu `b`; null, dokud záznam nesahá dost daleko. Most s klidovou polohou je bez nálezu. */
  function posudekBehu(b: Beh): PosudekStability | null {
    if (!b.bezRovnovahy) return BEZ_NALEZU;
    if (b.posudek === undefined) {
      const posudek = posudStabilitu(uroven, b.navrh, b.zaznam, b.spocitanoVse);
      if (posudek) b.posudek = posudek;
    }
    return b.posudek ?? null;
  }

  /** Místo a důvod složení mostu z běhu `b`; null u mostu, který se neskládá, a dokud se to neví. */
  function slozeniBehu(b: Beh): Slozeni | null {
    return posudekBehu(b)?.slozeni ?? null;
  }

  /** Důvod složení několika slovy, do popisku značky na výkresu. */
  function kratceOSlozeni(s: Slozeni): string {
    return t(`slozeni.kratce.${s.duvod}`);
  }

  /** Důvod složení celou větou s radou, do výsledku zkoušky. Radí jen to, co úroveň dovoluje. */
  function vetaOSlozeni(s: Slozeni): string {
    return [t(`slozeni.veta.${s.duvod}`), radaKSlozeni(s)].filter((v) => v !== "").join(" ");
  }

  /** Rada ke složení bez věty o důvodu: jen to, co úroveň dovoluje. Prázdná u mostu bez ukotvení. */
  function radaKSlozeni(s: Slozeni, navrh: NavrhMostu = editor.navrh): string {
    const vety: string[] = [];
    if (s.duvod !== "podpory") {
      // Kde pod mostem není kotva ani základ, „podepři ho“ vede k podpěře na zem: v 1-01 tak
      // nováčci stavěli podpěry do údolí a most se pak opřel o terén (deník 26. 11. 2026).
      const nad = !lzePodepritZespodu() && smiPruty;
      vety.push(t(nad && s.duvod === "mostovka" && stojiNecoNad(s, navrh) ? "slozeni.rada.mostovka.spoj" : nad ? `slozeni.rada.${s.duvod}.nad` : `slozeni.rada.${s.duvod}`));
      if (uroven.povoleneSvary) vety.push(t("slozeni.rada.svar"));
      if (smiLana) vety.push(t("slozeni.rada.lano"));
      // Pilíř jen tam, kde je ho kam postavit: na základ, na kterém ještě žádný nestojí.
      const volnyZaklad = uroven.zaklady.some(
        (z) => !navrh.stycniky.some((st) => st.x === z.x && st.y === z.y && navrh.pruty.some((p) => (p.a === st.id || p.b === st.id) && KATALOG[p.prvek].druh === "pilir")),
      );
      if (volnyZaklad && uroven.povolenePrvky.some((id) => KATALOG[id].druh === "pilir")) vety.push(t("slozeni.rada.pilir"));
    }
    return vety.join(" ");
  }

  /**
   * Rada ke složení do pruhu výsledku: pár slov, jen to, co úroveň dovoluje. Celá věta s radou
   * je v podrobnostech (`vetaOSlozeni`). Komise neradí.
   */
  function kratkaRadaKSlozeni(s: Slozeni, navrh: NavrhMostu = editor.navrh): string {
    if (havarie) return "";
    if (s.duvod === "podpory") return t("slozeni.rada.kratce.podpory");
    if (!smiPruty) return "";
    if (s.duvod === "ztuzeni") return t("slozeni.rada.kratce.ztuzeni");
    if (lzePodepritZespodu()) return t("slozeni.rada.kratce.mostovka");
    return t(stojiNecoNad(s, navrh) ? "slozeni.rada.kratce.spoj" : "slozeni.rada.kratce.nad");
  }

  /**
   * Stojí už nad styčníkem, který nic nedrží, nějaký styčník? Hráč pak nad mostovkou stavěl
   * (typicky „střechu“ z břehu na břeh bez svislice) a rada „zavěs ho do trojúhelníku“ by mu
   * zněla, jako by ho už měl: řekne se rovnou, že ho má s tím nahoře spojit (recenze hraním M19).
   */
  function stojiNecoNad(s: Slozeni, navrh: NavrhMostu): boolean {
    return navrh.stycniky.some((st) => st.y >= s.misto.y + 1 && Math.abs(st.x - s.misto.x) <= 6);
  }

  /**
   * Dá se mostovka podepřít zespodu, aniž by se most opřel o terén? Jen z kotvy pod mostem
   * (ne z kotvy vyhrazené lanu nebo tlumiči) nebo pilířem ze základu.
   */
  function lzePodepritZespodu(): boolean {
    const yMostovky = Math.min(...uroven.trasy.map((tr) => Math.min(tr.zacatek.y, tr.konec.y)));
    const kotva = uroven.kotvy.some((k) => k.y < yMostovky - 0.5 && k.jen === undefined);
    return kotva || pilirNaZaklad();
  }

  function pilirNaZaklad(): boolean {
    return uroven.zaklady.length > 0 && uroven.povolenePrvky.some((id) => KATALOG[id].druh === "pilir");
  }

  /** Kde si most z běhu `b` lehl na zem; null, když se o terén neopřel. */
  function opreniBehu(b: Beh): Opreni | null {
    if (!b.vysledek?.opreno) return null;
    if (b.opreni === undefined) b.opreni = najdiOpreni(uroven, b.navrh, b.zaznam);
    return b.opreni;
  }

  /**
   * Co s mostem, který si lehl na zem: jen to, co úroveň dovoluje postavit (kotva pod mostem,
   * pilíř na základ, trojúhelník z prutů nad mostovkou). Komise neradí.
   */
  function radaKOpreni(): string {
    if (havarie) return "";
    const nad = smiPruty && MISTO_NA_PRIHRADU;
    const yMostovky = Math.min(...uroven.trasy.map((tr) => Math.min(tr.zacatek.y, tr.konec.y)));
    if (uroven.kotvy.some((k) => k.y < yMostovky - 0.5 && k.jen === undefined)) return t(nad ? "opreni.rada.kotva" : "opreni.rada.kotva.jen");
    if (pilirNaZaklad()) return t(nad ? "opreni.rada.pilir" : "opreni.rada.pilir.jen");
    return t(nad ? "opreni.rada.nad" : "opreni.rada");
  }

  /** Co s mostem, jehož konec sjel z posuvné podpory. Komise neradí. */
  function radaKSjeti(): string {
    if (havarie) return "";
    return t(smiPruty ? "sjeti.rada.prihrada" : "sjeti.rada");
  }

  /**
   * Co kontrola stability říká o právě stavěném mostě. Ukazuje se, až když mostovka vede od břehu
   * k břehu: do té doby hráč teprve staví a upozornění by jen překáželo.
   */
  function nalezStavby(): PosudekStability {
    if (!rozbor || rozbor.stabilni || (!rozbor.slozeni && !rozbor.volny)) return BEZ_NALEZU;
    return mezeryTras(editor.navrh, uroven).length === 0 ? { slozeni: rozbor.slozeni, volny: rozbor.volny } : BEZ_NALEZU;
  }

  /**
   * Mezera v mostovce, o které má výkres při stavbě říct, kde a proč tam nikdo nepůjde. Ukáže
   * se, když hráč most nejspíš považuje za hotový: mostovka přejíždí kraj břehu bez styčníku,
   * mostovka (třeba mimo trasu) pokrývá celé rozpětí, nebo tenhle most už zkouškou kvůli
   * mezeře neprošel. Dokud hráč teprve staví, mezery jsou samozřejmé a značka by překážela;
   * v první úrovni ukazuje chybějící díl vedení.
   */
  function mezeraStavby(): NalezMezery | null {
    if (rezim !== "stavba" || krokVedeni()) return null;
    const nalez = rozborMezery(editor.navrh, uroven);
    if (!nalez) return null;
    const poZkousce = beh !== null && beh.navrh === editor.navrh && beh.vysledek?.mezera === true;
    if (nalez.druh === "presah" || poZkousce || mostovkaVypadaHotove(editor.navrh, uroven)) return nalez;
    // Mostovka o kus kratší, kterou hráč zjevně nedokresluje (komise neradí).
    return havarie === null && mezeraUBrehuStojiZaRec(editor.navrh, uroven, klidStavby) ? nalez : null;
  }

  /**
   * Výkres je chvíli beze změny (`KLID_PRED_ZNACKOU`): mostovka, které k břehu chybí poslední
   * díl, pak dostane značku a nabídku dotažení, i když hráč nic jiného nestaví. Každá změna
   * návrhu čekání pouští znovu; rozdělaný tah a otevřené okno ho prodlužují.
   */
  function hlidejKlid(): void {
    klidStavby = false;
    window.clearTimeout(casovacKlidu);
    casovacKlidu = window.setTimeout(() => {
      if (editor.tah !== null || brnk !== null || otevreneOkno()) {
        hlidejKlid();
        return;
      }
      klidStavby = true;
      if (rezim !== "stavba") return;
      oznacSlozeni();
      platno.prekresli();
    }, KLID_PRED_ZNACKOU);
  }

  /** Nadpis a krátká věta značky o mezeře. */
  function textyMezery(m: NalezMezery): [string, string] {
    const cisla = { od: cislo(m.mezera.od, 0), do: cislo(m.mezera.do, 0), x: cislo(m.misto.x, 0) };
    if (m.druh === "presah") return [t("mezera.nadpis.presah"), t("mezera.kratce.presah", cisla)];
    if (m.druh === "mimo-trasu") return [t("mezera.nadpis.mimo"), t("mezera.kratce.mimo", cisla)];
    return [t(m.druh === "breh" ? "mezera.nadpis.breh" : "mezera.nadpis.uprostred"), t("mezera.kratce", cisla)];
  }

  /** Mostovka celá za koncem trasy, na břehu: značka, když žádná jiná značka stavby není. */
  function zaBrehemStavby(): { prut: number; misto: Bod } | null {
    if (rezim !== "stavba") return null;
    const nalez = nalezStavby();
    if (nalez.slozeni || nalez.volny || (posledniPorucha !== null && posledniPorucha.navrh === editor.navrh)) return null;
    return mostovkaZaBrehem(editor.navrh, uroven);
  }

  /** Která značka o mostovce mimo trasu naposledy šla do deníku (aby se nezapisovala znovu). */
  let ohlasenaZnacka: string | null = null;

  /**
   * Háčky pro testy (`body[data-mezera]`: druh;x;y, `body[data-za-brehem]`: x;y) a událost
   * deníku, když se značka objeví nebo změní.
   */
  function oznacMezeru(): void {
    const mezera = mezeraStavby();
    const zaBrehem = mezera ? null : zaBrehemStavby();
    if (mezera) document.body.dataset.mezera = `${mezera.druh};${mezera.misto.x};${mezera.misto.y}`;
    else delete document.body.dataset.mezera;
    if (zaBrehem) document.body.dataset.zaBrehem = `${zaBrehem.misto.x};${zaBrehem.misto.y}`;
    else delete document.body.dataset.zaBrehem;
    const klic = mezera ? `mezera;${mezera.druh};${mezera.mezera.od};${mezera.mezera.do}` : zaBrehem ? "za-brehem" : null;
    if (klic !== null && klic !== ohlasenaZnacka) {
      zapis(
        "stavba.znacka",
        mezera
          ? { co: "mezera", druh: mezera.druh, od: mezera.mezera.od, do: mezera.mezera.do, cena: cenaNavrhu(editor.navrh) }
          : { co: "za-brehem", cena: cenaNavrhu(editor.navrh) },
      );
    }
    if (rezim === "stavba") {
      // Značka mezery u břehu se právě objevila: nabídka dotažení. Když zmizí, zmizí i nabídka.
      // Upozornění na rozpočet ani jinou nabídku s tlačítkem nepřepisuje; značka svítí i tak.
      const jineHlaseni = poleHlaseni.dataset.rozpocet !== undefined || (poleHlaseni.querySelector("button") !== null && !poleHlaseni.dataset.mezera);
      if (mezera?.druh === "breh" && klic !== ohlasenaZnacka) {
        if (!jineHlaseni) nabidniDotazeniUZnacky();
      } else if (mezera?.druh !== "breh" && poleHlaseni.dataset.mezera) skryjHlaseni();
      ohlasenaZnacka = klic;
    }
  }

  // ---- Mezera u břehu: dotažení mostovky tlačítkem ----

  /** Odkud hráč dotažení pustil: z hlášení u značky při stavbě, z hlášení při spuštění zkoušky, z pruhu výsledku. */
  type MistoDotazeni = "stavba" | "zkouska" | "vysledek";

  /**
   * Co by tlačítko „Dotáhnout k břehu“ udělalo s mostem na výkresu: úseky od volného konce
   * mostovky ke kraji břehu, které pravidla úrovně dovolí položit (`dotazeniKBrehu`,
   * `Editor.dotahniMostovku` nanečisto), kolik dílů a metrů. Null, když není co nebo to nejde;
   * v Havarijní komisi se nenabízí (počítají se změny a komise neradí).
   */
  function nabidkaDotazeni(): { useky: UsekDotazeni[]; dilu: number; metru: number } | null {
    if (havarie !== null) return null;
    const useky = dotazeniKBrehu(editor.navrh, uroven);
    if (useky.length === 0) return null;
    const { useku, dilu, metru } = editor.dotahniMostovku(useky, true);
    return useku > 0 ? { useky, dilu, metru } : null;
  }

  /** Která nabídka dotažení naposledy šla do deníku (táž se nezapisuje dvakrát). */
  let zapsanaNabidkaDotazeni: { navrh: NavrhMostu; kde: MistoDotazeni } | null = null;

  /** Tlačítko „Dotáhnout k břehu“ do hlášení; null, když dotáhnout nejde. Zobrazení zapíše do deníku. */
  function akceDotazeni(kde: MistoDotazeni): AkceHlaseni | null {
    const nabidka = nabidkaDotazeni();
    if (!nabidka) return null;
    if (zapsanaNabidkaDotazeni?.navrh !== editor.navrh || zapsanaNabidkaDotazeni.kde !== kde) {
      zapsanaNabidkaDotazeni = { navrh: editor.navrh, kde };
      zapis("mezera.nabidka", { kde, dilu: nabidka.dilu, metru: nabidka.metru });
    }
    return {
      id: "dotahnout-mostovku",
      text: t("mezera.dotahnout"),
      popis: t("mezera.dotahnout.popis", { metru: metryDotazeni(nabidka.metru), pocet: celeCislo(nabidka.dilu) }),
      proved: () => dotahniKBrehu(kde),
    };
  }

  /** Délka dotažení slovy: celé metry bez desetin (trasa ve svahu má i necelé). */
  const metryDotazeni = (metru: number): string => cislo(metru, Number.isInteger(metru) ? 0 : 1);
  /** Právě běží dotažení z tlačítka: návrat ke stavbě při něm nabídku u značky neukazuje znovu. */
  let dotahujeSe = false;

  /** Ukázalo by se teď hlášení s tlačítkem u značky mezery u břehu? Značka svítí a dotáhnout jde. */
  function nabidneDotazeniUZnacky(): boolean {
    return !dotahujeSe && rezim === "stavba" && mezeraStavby()?.druh === "breh" && nabidkaDotazeni() !== null;
  }

  /** Hlášení s tlačítkem u značky mezery u břehu při stavbě; nic, když značka nesvítí nebo dotáhnout nejde. */
  function nabidniDotazeniUZnacky(): void {
    if (!nabidneDotazeniUZnacky()) return;
    const nabidka = nabidkaDotazeni();
    const akce = akceDotazeni("stavba");
    if (!nabidka || !akce) return;
    ukazHlaseni(t("mezera.dotahnout.veta", { metru: metryDotazeni(nabidka.metru) }), "varovani", false, akce);
    poleHlaseni.dataset.mezera = "dotahnout";
    // Značka na výkresu teď ztrácí popisek (říkal by totéž).
    platno.prekresli();
  }

  /**
   * Tlačítko „Dotáhnout k břehu“: přidá díly mostovky od jejího konce ke konci trasy (stejný
   * prvek jako sousední díl, dělení jako u tahu, kontrola pravidel), jeden krok Zpět. Ze zkoušky
   * a z pruhu výsledku nejdřív vrátí ke stavbě.
   */
  function dotahniKBrehu(kde: MistoDotazeni): void {
    dotahujeSe = true;
    try {
      if (rezim === "zkouska") zpetKeStavbe();
    } finally {
      dotahujeSe = false;
    }
    const nabidka = rezim === "stavba" ? nabidkaDotazeni() : null;
    if (!nabidka) {
      skryjHlaseni();
      return;
    }
    editor.zrusTah();
    const prvni = nabidka.useky[0]!;
    const { useku, dilu, metru } = editor.dotahniMostovku(nabidka.useky);
    zapis("mezera.dotazeni", { kde, dilu, metru, useku, od: [prvni.od.x, prvni.od.y], k: [prvni.k.x, prvni.k.y] });
    canvas.focus({ preventScroll: true });
    // Díly navíc mohly most dostat nad rozpočet: hlášení o něm (běží těsně předtím) má přednost.
    if (!poleHlaseni.dataset.rozpocet) ukazHlaseni(t("mezera.dotazeno", { pocet: celeCislo(dilu) }), "info", true);
  }

  /** Dotažení, které pruh výsledku nabídne: zkouška neprošla a most má mezeru u břehu, kterou dotáhnout jde. */
  function dotazeniPoZkousce(b: Beh): ReturnType<typeof nabidkaDotazeni> {
    const v = b.vysledek;
    return v !== null && !v.pruchod && v.mezera && !b.pokus && b.navrh === editor.navrh ? nabidkaDotazeni() : null;
  }

  /**
   * Tlačítko „Dotáhnout k břehu“ v pruhu výsledku zkoušky, která neprošla a má mezeru u břehu,
   * kterou dotáhnout jde. Je hlavním tlačítkem místo „Upravit most“ a věta pruhu radí totéž:
   * most s mezerou projít nemůže, ať se na něm stalo cokoli dalšího (v 1-02 pruh mostu, který
   * se bez posledního dílu složil, radil šikmý prut, a po samotném dotažení most prošel).
   */
  function obnovDotazeniVPruhu(b: Beh): void {
    const tlacitko = prvek('[data-akce="vysledek-dotahnout"]', HTMLElement);
    const nabidka = dotazeniPoZkousce(b);
    const hlavni = nabidka !== null;
    tlacitko.hidden = nabidka === null;
    tlacitko.classList.toggle("tlacitko--hlavni", hlavni);
    if (!nabidka) return;
    tlacitko.title = t("mezera.dotahnout.popis", { metru: metryDotazeni(nabidka.metru), pocet: celeCislo(nabidka.dilu) });
    if (hlavni) prvek('[data-akce="upravit"]', HTMLElement).classList.remove("tlacitko--hlavni");
    if (zapsanaNabidkaDotazeni?.navrh !== editor.navrh || zapsanaNabidkaDotazeni.kde !== "vysledek") {
      zapsanaNabidkaDotazeni = { navrh: editor.navrh, kde: "vysledek" };
      zapis("mezera.nabidka", { kde: "vysledek", dilu: nabidka.dilu, metru: nabidka.metru });
    }
  }

  /**
   * Průvěs mostovky pod vlastní tíhou, když stojí za řeč: most má klidovou polohu, mostovka vede
   * od břehu k břehu a některý její styčník leží víc než `PRUVES_K_HLASENI` od výkresu. Vrací
   * místo toho styčníku na výkresu a průvěs.
   */
  function pruvesStavby(): { misto: Bod; metru: number; nad: boolean } | null {
    const pruves = rozbor?.stabilni ? rozbor.pruves : null;
    if (!pruves || !(pruves.metru > PRUVES_K_HLASENI) || uroven.pohyb) return null;
    // Jen u mostu s lany: tam je průvěs věc napínáků. Lávka se závažím se o pár centimetrů
    // prohne vždycky a značka by na ní jen překážela.
    if (!editor.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "lano")) return null;
    const st = editor.navrh.stycniky[pruves.stycnik];
    if (!st || mezeryTras(editor.navrh, uroven).length > 0) return null;
    return { misto: { x: st.x, y: st.y }, metru: pruves.metru, nad: pruves.nad };
  }

  /** Háček pro testy: je při stavbě na výkresu značka, kde to minule povolilo první? */
  function oznacPoruchu(): void {
    if (rezim === "stavba" && posledniPorucha && posledniPorucha.navrh === editor.navrh) {
      document.body.dataset.prvniPorucha = posledniPorucha.popis;
      document.body.dataset.poruchaMisto = `${posledniPorucha.druh};${posledniPorucha.misto.x};${posledniPorucha.misto.y}`;
    } else {
      delete document.body.dataset.prvniPorucha;
      delete document.body.dataset.poruchaMisto;
    }
    if (rezim === "stavba" && radaNaVykresu && radaNaVykresu.navrh === editor.navrh) document.body.dataset.radaUPrutu = radaNaVykresu.druh;
    else delete document.body.dataset.radaUPrutu;
  }

  /** Stav kontroly stability pro testy: důvod na `body`, dokud je na výkresu značka. */
  function oznacSlozeni(): void {
    const nalez = rezim === "stavba" ? nalezStavby() : BEZ_NALEZU;
    const misto = nalez.slozeni?.misto ?? nalez.volny?.misto;
    if (nalez.slozeni) document.body.dataset.slozeni = nalez.slozeni.duvod;
    else if (nalez.volny) document.body.dataset.slozeni = "volny-konec";
    else delete document.body.dataset.slozeni;
    if (misto) document.body.dataset.slozeniMisto = `${misto.x};${misto.y}`;
    else delete document.body.dataset.slozeniMisto;
    oznacMezeru();
    const jinaZnacka =
      nalez.slozeni !== null ||
      nalez.volny !== null ||
      (posledniPorucha !== null && posledniPorucha.navrh === editor.navrh) ||
      document.body.dataset.zaBrehem !== undefined;
    const pruves = rezim === "stavba" && !jinaZnacka ? pruvesStavby() : null;
    if (pruves) document.body.dataset.pruves = String(Math.round(1000 * pruves.metru));
    else delete document.body.dataset.pruves;
  }

  // ---- Zpomalený záběr na první poruchu ----

  /** Snímek, do kterého si záběr čte polohu toho, co sleduje. */
  const snimekZaberu = prazdnySnimek();
  /** Které porušení ukázal poslední záběr: stejné porušení při další zkoušce dostane jen krátký. */
  let minulyZaber: string | null = null;

  /**
   * Kde na výkresu povolil první prut zkoušky, která neprošla: střed prutu v návrhu a krátký
   * popis. Most, který si lehl na zem, má značku tam, kde ležel, a most, jehož konec sjel
   * z posuvné podpory, u té podpory; obojí s radou, co s tím. Null, když most prošel, nic se
   * nezlomilo nebo se most složil (to značí kontrola stability).
   */
  function mistoPrvniPoruchy(b: Beh): ZnackaPoruchy | null {
    if (!b.vysledek || b.vysledek.pruchod || drziNanecisto(b.vysledek) || (b.pokus && !b.zlom) || slozeniBehu(b)) return null;
    const opreni = b.vysledek.mezera ? null : opreniBehu(b);
    if (opreni && mostovkaZaBrehem(b.navrh, uroven) === null) {
      return { navrh: b.navrh, druh: "opreni", misto: opreni.misto, nadpis: t("opreni.nadpis"), popis: radaKOpreni() };
    }
    const u = prvniPorucha(b.udalosti);
    if (b.houpani && u?.druh !== "poruseni") {
      return { navrh: b.navrh, druh: "houpani", misto: b.houpani.misto, nadpis: t("houpani.nadpis"), popis: kratkaRadaKSlozeni(b.houpani, b.navrh) || kratceOSlozeni(b.houpani) };
    }
    if (u?.druh === "sjeti") {
      const st = b.navrh.stycniky[u.stycnik];
      return st ? { navrh: b.navrh, druh: "sjeti", misto: { x: st.x, y: st.y }, nadpis: t("sjeti.nadpis"), popis: radaKSjeti() } : null;
    }
    if (!u || u.druh !== "poruseni") return null;
    const prut = b.navrh.pruty[u.prut];
    const od = b.navrh.stycniky.find((st) => st.id === prut?.a);
    const k = b.navrh.stycniky.find((st) => st.id === prut?.b);
    if (!od || !k) return null;
    return {
      navrh: b.navrh,
      druh: "poruseni",
      misto: { x: (od.x + k.x) / 2, y: (od.y + k.y) / 2 },
      nadpis: t("stavba.porucha.nadpis"),
      popis: t("stavba.porucha.kratce", { prut: u.prut + 1, zpusob: t(nazevZpusobu(u.zpusob)) }),
    };
  }

  // ---- Rada po druhém stejném nezdaru ----

  /**
   * Jak zkouška neprošla, v pořadí, v jakém o příčině mluví pruh výsledku: složení, mezera
   * v mostovce, pohyblivý most, průhyb, kmitání, první porušení (a nedopnutá lana), sjetí.
   * Null u mostu, který prošel, a u nedoběhnuté zkoušky. Rada (`maRada`) je jen u příčin,
   * ke kterým hra v téhle úrovni umí poradit.
   */
  function nezdarBehu(b: Beh): Nezdar | null {
    const v = b.vysledek;
    if (!v || v.pruchod) return null;
    // Most, který nanečisto obstál a je jen dražší než rozpočet: rada k němu není, ale řadu
    // stejných nezdarů přeruší (stavba, která před tím padala, už drží).
    if (drziNanecisto(v)) return { druh: "nad-rozpoctem", prvek: null, maRada: false };
    const nezdar = (druh: string, prvek: IdPrvku | null = null): Nezdar => {
      const n: Nezdar = { druh, prvek, maRada: false };
      n.maRada = radaKNezdaru(b, n) !== "";
      return n;
    };
    if (v.rozpad) return nezdar("rozpad");
    const slozeni = v.bezRovnovahy ? slozeniBehu(b) : null;
    if (slozeni) return nezdar(`slozeni-${slozeni.duvod}`);
    if (v.mezera && v.spadlo === 0 && mezeryTras(b.navrh, uroven).length > 0) return nezdar("mezera");
    if (v.pohyb) {
      const pricina = pricinyPohybu(b.navrh, uroven, v.pohyb, v.lode.narazilo)[0];
      if (pricina && pricina.kod !== "poruseno") return nezdar("pohyb");
    }
    const prvni = prvniPoruseni(b);
    const prekrocenPruhyb = v.pruhyb?.prekroceno ?? null;
    if (prekrocenPruhyb !== null && (prvni === null || prvni.cas >= prekrocenPruhyb)) return nezdar("pruhyb");
    if (v.opreno && !v.mezera) return nezdar("opreno");
    const komfort = v.komfort;
    const nadMezi = komfort !== null && komfort.trida > uroven.nejhorsiKomfort && v.spadlo === 0 && kmitaniBehu(b) !== null;
    if (nadMezi && v.prejelo === v.ucastniku && komfort.prekroceno !== null) return nezdar("kmitani");
    if (prvni?.druh === "poruseni") {
      if (chybiDopnuti(b)) return nezdar("nedopnuto");
      if (pretrzenoNapinakem(b, prvni)) return nezdar("napinani");
      return nezdar(druhPoruseni(prvni.zpusob), b.navrh.pruty[prvni.prut]?.prvek ?? null);
    }
    if (prvni?.druh === "sjeti") return nezdar("sjeti");
    if (nadMezi) return nezdar("kmitani");
    return nezdar("jine");
  }

  /**
   * Rada k nezdaru `n` zkoušky `b`: jen to, co hra pro ten případ radí už jinde (rada k prvnímu
   * porušení, ke složení, první rada ke kmitání z rozboru, dopnutí lan). Prázdná tam, kde rada
   * není (komise neradí nikdy).
   */
  function radaKNezdaru(b: Beh, n: Nezdar): string {
    if (havarie) return "";
    // Most s mezerou u břehu, kterou jde dotáhnout: pruh radí dotažení a jiná rada by mu odporovala.
    if (dotazeniPoZkousce(b)) return "";
    if (n.druh === "kmitani") {
      const r = rozborBehu(b);
      return r ? radaKeKmitani(r, true) : "";
    }
    if (n.druh === "nedopnuto") return t("rada.prvni.nedopnuto");
    if (n.druh.startsWith("slozeni-")) {
      const s = slozeniBehu(b);
      return s ? radaKSlozeni(s, b.navrh) : "";
    }
    const prvni = prvniPoruseni(b);
    if (prvni?.druh === "poruseni" && n.prvek !== null) return radaKPoruseni(prvni.zpusob, b.navrh, prvni.prut);
    return "";
  }

  /** Co se podruhé stalo, pár slovy za nadpisem rady („lehké dřevo, vzpěr.“). */
  function coSeStalo(b: Beh, n: Nezdar): string {
    if (n.druh === "kmitani") return t("vysledek.rada.kmitani");
    if (n.druh === "nedopnuto") return t("vysledek.rada.nedopnuto");
    // Složení: pruh nad radou říká důvod stejnými slovy, rada jde rovnou k věci.
    if (n.druh.startsWith("slozeni-")) return "";
    const prvni = prvniPoruseni(b);
    if (prvni?.druh !== "poruseni" || n.prvek === null) return "";
    return `${nazevPrvku(n.prvek).toLocaleLowerCase(aktualniJazyk())}, ${t(nazevZpusobu(prvni.zpusob))}.`;
  }

  /**
   * Rada u výsledku: řádek v pruhu s tím, co se podruhé stalo, co s tím a tlačítkem do nápovědy
   * (kde ji úroveň má). Text se skládá při každém ukázání výsledku, deník ji zapíše jen poprvé.
   */
  function ukazRadu(b: Beh): string {
    const pole = udaj("vysledek-rada");
    const n = b.rada ?? null;
    const rada = n ? radaKNezdaru(b, n) : "";
    pole.hidden = !n || rada === "";
    if (pole.hidden || !n) {
      delete pole.dataset.druh;
      return "";
    }
    pole.dataset.druh = n.druh;
    const text = udaj("vysledek-rada-text");
    const nadpis = document.createElement("strong");
    nadpis.textContent = t((b.radaVRade ?? 2) > 2 ? "vysledek.rada.nadpis.znovu" : "vysledek.rada.nadpis");
    const zbytek = document.createElement("span");
    textSPojmy(zbytek, ` ${coSeStalo(b, n)} ${rada}`.replace(/\s+/g, " ").trimEnd());
    text.replaceChildren(nadpis, zbytek);
    // Kde je u výsledku i náhled nápovědy, vede do ní jeho tlačítko: dvě tlačítka k téže věci ne.
    prvek('[data-akce="rada-napoveda"]', HTMLElement).hidden = napoveda === null || nahledViditelny(b);
    if (napoveda !== null) napovedaNabidnuta = true;
    if (!b.radaZapsana) {
      b.radaZapsana = true;
      zapis("rada.ukazana", { druh: n.druh, prvek: n.prvek, zkousek: zkousekVUrovni, napoveda: napoveda !== null });
    }
    return rada;
  }

  /** Má výsledek zkoušky `b` ukázat náhled nápovědy? Kdo ji mezitím otevřel, ten ho už nevidí. */
  function nahledViditelny(b: Beh): boolean {
    return b.nahled === true && napoveda !== null && !napovedaPouzita;
  }

  /**
   * Náhled nápovědy v pruhu výsledku (třetí nezdar v návštěvě): věta o principu mostu, který
   * projde, a skica (kreslí se, až je pruh vidět), s tlačítkem na další krok nápovědy. Hlášení
   * „Nedaří se?“ po návratu ke stavbě pak už nepřijde. Deník ho zapíše jen poprvé.
   */
  function ukazNahled(b: Beh): boolean {
    const pole = udaj("vysledek-nahled");
    pole.hidden = !nahledViditelny(b);
    if (pole.hidden || !napoveda) return false;
    const nadpis = document.createElement("strong");
    nadpis.textContent = t("vysledek.nahled.nadpis");
    const veta = document.createElement("span");
    textSPojmy(veta, ` ${napoveda.nahled(null)}`);
    udaj("vysledek-nahled-text").replaceChildren(nadpis, veta);
    napovedaNabidnuta = true;
    if (!b.nahledZapsan) {
      b.nahledZapsan = true;
      zapis("napoveda.nahled", { zkousek: zkousekVUrovni });
    }
    return true;
  }

  /** Popisek záběru u značky na výkresu: co se v tom místě stalo. */
  function popisPoruchy(u: UdalostZaberu): string {
    if (u.druh === "sjeti") return t("zaber.sjeti");
    if (u.druh === "pad") return t("zaber.pad");
    if (u.druh === "lod") return t("zaber.lod", { prut: (u.prut ?? 0) + 1 });
    return t(jenKloub(u) ? "zaber.kloub" : "zaber.prut", { prut: u.prut + 1, zpusob: t(nazevZpusobu(u.zpusob)), mira: procenta(u.mira) });
  }

  /**
   * Věta záběru do hlášení nad výkresem: co povolilo a co s tím, bez čísel (ta jsou v podrobnostech
   * výsledku). Neříká, jak zkouška dopadne: při prvním přehrání se to ještě neví.
   */
  function vetaZaberu(b: Beh, u: UdalostZaberu): string {
    if (u.druh === "sjeti") return t("vysledek.prvni.sjeti");
    if (u.druh === "pad") {
      // O mezeře na trase hra ví: neříká „nebo je moc prověšená“, ale že mostovka chybí.
      const mezera = mezeryTras(b.navrh, uroven)[0];
      return t(!mezera ? "vysledek.prvni.pad" : mezera.trasa.druh === "kolej" ? "vysledek.prvni.pad.kolej" : "vysledek.prvni.pad.mezera");
    }
    if (u.druh === "lod") return popisPoruchy(u);
    if (pretrzenoNapinakem(b, u)) return vetaOPoruseni(b, u);
    const prvekPrutu = b.navrh.pruty[u.prut]?.prvek;
    const veta = t("zaber.veta.prut", {
      prut: u.prut + 1,
      prvek: prvekPrutu ? nazevPrvku(prvekPrutu).toLocaleLowerCase("cs") : "",
      zpusob: t(nazevZpusobu(u.zpusob)),
    });
    // Most s nedopnutými lany visel pod výkresem už před zkouškou: silnější prvek ani další
    // styčník to nespraví, napínáky ano.
    if (b.nedopnuto !== null && b.dopnutoMarne === null) return `${veta} ${t("rada.nedopnuto", { mm: celeCislo(Math.round(1000 * b.nedopnuto)) })}`;
    return `${veta} ${radaKPoruseni(u.zpusob, b.navrh, u.prut)}`.trim();
  }

  /**
   * Tlačítko „Dotáhnout k břehu“ k větám během zkoušky mostu s mezerou u břehu: hlášení při
   * spuštění ho má a věta záběru, která ho za pár vteřin vystřídá, ho nesmí vzít (hráč po něm
   * sahal a zmizelo mu pod rukou). Drží se až do výsledku; pruh výsledku má vlastní.
   */
  function dotazeniVeZkousce(b: Beh): AkceHlaseni | undefined {
    if (b.pokus || b.zlom || b.navrh !== editor.navrh || rozborMezery(b.navrh, uroven)?.druh !== "breh") return undefined;
    return akceDotazeni("zkouska") ?? undefined;
  }

  /**
   * Najde první poruchu zkoušky a připraví na ni záběr. Záznam se plní postupně, takže dokud
   * nesahá dost daleko, zkusí to při dalším snímku. Pokusy (brnknutí, budič) záběr nemají.
   * S vypnutým záběrem se připraví jen „tichý“: ve chvíli porušení řekne, co povolilo.
   */
  function pripravZaber(b: Beh): void {
    const hledani = b.zaber;
    if (hledani.stav !== "hleda") return;
    const hotovo = (): void => {
      b.zaber = { stav: "hotovo" };
    };
    if (b.pokus && !b.zlom) return hotovo();
    const tichy = !zaberZapnuty && !hledani.vynuceno;
    const priprav = (zaber: Zaber, popis: string, veta: string, prut: number | null, klic: string): void => {
      const omezeno = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      // Stejné porušení podruhé za sebou hráč už zná: stačí krátké připomenutí.
      const kratky = !hledani.vynuceno && klic === minulyZaber;
      b.zaber = {
        stav: "pripraven",
        zaber,
        popis,
        veta,
        prut,
        klic,
        domov: null,
        od: 0,
        nabeh: 0,
        mira: 0,
        pohled: !omezeno && !tichy,
        tichy,
        tempo: tempoZaberu(prehravani.rychlost, kratky),
        nejpomaleji: kratky ? ZABER.rychlostKratkeho : ZABER.rychlost,
        misto: zaber.misto,
      };
      if (!tichy) document.body.dataset.zaber = "ceka";
    };
    // Most bez klidové polohy, který se skládá, nic neutrhne: záběr patří styčníku, který se propadá.
    if (b.bezRovnovahy) {
      const posudek = posudekBehu(b);
      if (posudek === null) return;
      const slozeni = posudek.slozeni;
      if (slozeni) {
        if (prehravani.cas > ZABER.okamzikSlozeni + ZABER.drzeni) return hotovo();
        const popis = `${t("slozeni.nadpis.pad")}: ${kratceOSlozeni(slozeni)}`;
        const zaber: Zaber = { okamzik: ZABER.okamzikSlozeni, misto: slozeni.misto, rozsah: 5, cil: { druh: "stycnik", stycnik: slozeni.stycnik } };
        // Věta ve chvíli pádu říká jen, co se děje; co s tím, řekne pruh výsledku (a celé znění
        // podrobnosti). S radou měla na telefonu sedm řádků přes most, který se právě skládal.
        return priprav(zaber, popis, t(`slozeni.veta.${slozeni.duvod}`), null, `slozeni:${slozeni.stycnik}`);
      }
    }
    const u = prvniPorucha(b.udalosti);
    if (!u) {
      if (b.spocitanoVse) hotovo();
      return;
    }
    const zaber = zaberNaPoruchu(b.zaznam, u, b.ucastnici);
    if (!zaber) {
      if (b.zaznam.konec >= u.cas) hotovo();
      return;
    }
    // Okamžik už přehrávání minulo (skok po ose): záběr by přišel pozdě.
    if (prehravani.cas > u.cas + ZABER.drzeni) return hotovo();
    const prut = u.druh === "poruseni" || u.druh === "lod" ? (u.prut ?? null) : null;
    priprav(zaber, popisPoruchy(u), vetaZaberu(b, u), prut, `${u.druh}:${prut ?? ""}`);
  }

  /** Vede připravený záběr po každém posunu času: ohlásí ho, najíždí a vrací pohled a nakonec ho ukončí. */
  function vedZaber(b: Beh): void {
    const z = b.zaber;
    if (z.stav !== "pripraven") return;
    const cas = prehravani.cas;
    const okamzik = z.zaber.okamzik;
    if (z.tichy) {
      // Vypnutý záběr: nic nezpomaluje ani nepřibližuje, ale co povolilo, se hráč dozví hned.
      if (cas < okamzik) return;
      if (z.prut !== null) b.oznaceny = z.prut;
      ukazHlaseni(z.veta, "varovani", false, dotazeniVeZkousce(b));
      b.zaber = { stav: "hotovo" };
      obnovAnalyzu();
      return;
    }
    if (cas >= konecZaberu(okamzik, z.tempo)) {
      zrusZaber();
      return;
    }
    const plna = miraPohledu(cas, okamzik, z.tempo);
    if (plna <= 0 && miraZpomaleni(cas, okamzik, z.tempo) <= 0) return;
    if (!z.domov) {
      z.domov = kamera;
      z.od = cas;
      z.nabeh = plna;
      minulyZaber = z.klic;
      if (z.prut !== null) b.oznaceny = z.prut;
      ukazHlaseni(z.veta, "varovani", false, dotazeniVeZkousce(b));
      document.body.dataset.zaber = "bezi";
      obnovAnalyzu();
    }
    z.mira = miraObrazu(cas, okamzik, z.od, z.nabeh, z.tempo);
    // Co padá, to záběr sleduje: značka i pohled jdou s ním.
    z.misto = sledovaneMisto(b.zaznam, z.zaber, cas, snimekZaberu);
    if (z.pohled) {
      const cil = omezNaVyrez(pohledZaberu(z.domov, z.zaber, platno.rozmer, z.misto), uroven.vyrez, platno.rozmer);
      kamera = smichejPohledy(z.domov, cil, z.mira);
      canvas.dataset.kamera = `${kamera.x};${kamera.y};${kamera.meritko}`;
    }
  }

  /** Ukončí záběr, ať už doběhl, nebo ho něco přerušilo; pohled vrátí tam, odkud vyjel. */
  function zrusZaber(): void {
    const b = beh;
    if (!b || b.zaber.stav !== "pripraven") {
      if (b && b.zaber.stav === "hleda") b.zaber = { stav: "hotovo" };
      return;
    }
    const z = b.zaber;
    b.zaber = { stav: "hotovo" };
    if (z.tichy) return;
    document.body.dataset.zaber = "hotovo";
    if (z.domov && z.pohled) {
      kamera = z.domov;
      obnovPohled();
    } else platno.prekresli();
  }

  /** Znovu nachystá hledání záběru (přehrání od začátku); stav pro testy začíná nanovo. */
  function hledejZaber(b: Beh, vynuceno: boolean): void {
    zrusZaber();
    b.zaber = { stav: "hleda", vynuceno };
    b.kmitaniOhlaseno = false;
    delete document.body.dataset.zaber;
  }

  /** Jak dlouho po první poruše (v sekundách děje) se ukáže výsledek zkoušky, která neprošla. */
  const VYSLEDEK_PO_PORUSE = 2;
  /** Jak dlouho po překročení meze kmitání: hráč má stihnout uvidět, jak se most houpe. */
  const VYSLEDEK_PO_KMITANI = 3;

  /**
   * Je o zkoušce rozhodnuto dřív, než přehrávání doběhne? Ano, když je výsledek spočítaný, most
   * neprošel a příčina už na obrazovce proběhla: první porucha (nebo složení) a záběr na ni,
   * nebo kmitání nad mezí úrovně. Pokusy (brnknutí, budič) počkají na konec.
   */
  function jeRozhodnuto(b: Beh): boolean {
    const vysledek = b.vysledek;
    if (!vysledek || vysledek.pruchod || drziNanecisto(vysledek) || vysledek.rozpad || (b.pokus && !b.zlom)) return false;
    if (b.zaber.stav === "pripraven" && b.zaber.domov) return false;
    const kdy = slozeniBehu(b) ? ZABER.okamzikSlozeni : (prvniPorucha(b.udalosti)?.cas ?? null);
    // Průhyb mostovky nad mezí úrovně rozhodl ve chvíli, kdy ji mostovka překročila (měkká lávka
    // ji překročí hned, už vlastní vahou), pokud se most neporušil ještě dřív.
    const prohnuto = vysledek.pruhyb?.prekroceno ?? null;
    if (prohnuto !== null && (kdy === null || prohnuto <= kdy)) return prehravani.cas >= prohnuto + VYSLEDEK_PO_PORUSE;
    const prekroceno = vysledek.komfort?.prekroceno ?? null;
    // Most, na kterém něco povolilo, ale stál dál a neprošel až na kmitání pod lidmi: rozhodlo
    // kmitání, ne porucha. Výsledek dvě sekundy po poruše by přišel dřív, než se most rozkmital.
    if (kdy !== null && !(vysledek.spadlo === 0 && prekroceno !== null && prekroceno > kdy)) return prehravani.cas >= kdy + VYSLEDEK_PO_PORUSE;
    // Kmitání nad mezí úrovně: rozhodnuto je ve chvíli, kdy ji most překročil.
    return prekroceno !== null && vysledek.spadlo === 0 && prehravani.cas >= prekroceno + VYSLEDEK_PO_KMITANI;
  }

  /**
   * Co most při zkoušce rozhoupalo: frekvence, na které kmital ve chvíli největšího zrychlení,
   * rytmus lidí, který na ní leží, a nejbližší vlastní frekvence mostu. Null u pokusů, bez
   * výsledku a u mostu, který kmital sotva znatelně.
   */
  function kmitaniBehu(b: Beh): KmitaniBehu | null {
    const komfort = b.vysledek?.komfort;
    if (!komfort || b.pokus || !(komfort.zrychleni > MEZE_KOMFORTU[0])) return null;
    if (b.kmitani === undefined) {
      const nejvic = pricinaKmitani(b.zaznam, komfort.stycnik, komfort.cas, slozkyLidi);
      // Most, který na kmitání neprošel, má dvě chvíle, o kterých je řeč: kdy mez překročil
      // (to hráč viděl a výsledek přišel hned po tom) a kdy kmital nejvíc (to je číslo v protokolu).
      const prvni =
        komfort.prekroceno !== null ? pricinaKmitani(b.zaznam, komfort.stycnik, komfort.prekroceno + PO_PREKROCENI, slozkyLidi) : null;
      b.kmitani = nejvic ? { nejvic, rozhodla: prvni ?? nejvic } : null;
    }
    return b.kmitani;
  }

  /**
   * Věta, která frekvenci změřenou pokusem (brnknutí, budič) vztáhne k vlastním frekvencím
   * z rozboru: hráč má vidět, že pokus, osa i tvary kmitání mluví o tomtéž. Prázdný text, když
   * rozbor k mostu není nebo změřené číslo žádné vlastní frekvenci neodpovídá.
   */
  function odkazPokusuNaOsu(f: number, navrh: NavrhMostu): string {
    const r = rozbor && rozbor.stabilni && editor.navrh === navrh ? rozbor : null;
    if (!r) return "";
    // Pokus běží na prázdném mostě se vším, co na něm visí (i s tlumiči).
    const tvar = nejblizsiTvar(f, { frekvence: r.frekvence, frekvenceObsazeneho: [] }, SHODA_POKUSU);
    if (!tvar) return "";
    document.body.dataset.pokusTvar = String(tvar.poradi);
    const holy = r.bezTlumicu?.prazdny[0];
    if (holy !== undefined) return t("pokus.osa.sTlumicem", { poradi: tvar.poradi, f: cislo(tvar.prazdny, 2), most: cislo(holy, 2) });
    // Na ose je trojúhelník jen do jejího konce; první vlastní frekvenci za ním zastupuje šipka u okraje.
    const klic = !uroven.osaFrekvenci ? "pokus.tvar" : tvar.prazdny > ROZSAH_OSY ? (tvar.poradi === 1 ? "pokus.osa.mimo" : "pokus.tvar") : "pokus.osa";
    return t(klic, { poradi: tvar.poradi, f: cislo(tvar.prazdny, 2) });
  }

  /** Kdo most budí a kterou složkou kroku, slovy: „pochodující útvar, krok 2,3 Hz“. */
  function kdoASlozka(p: PricinaKmitani): { kdo: string; slozka: string } | null {
    const r = p.rytmus;
    if (!r) return null;
    const pasmo = slozkyLidi.find((s) => s.druh === r.druh && s.rytmus === r.rytmus)?.pasmo ?? 0;
    return { kdo: kdoJdeRytmem(r.druh, r.rytmus), slozka: slozkaSlovy({ ...r, pasmo }) };
  }

  /** Vlastní frekvence mostu slovy: prázdného, a když se liší, i s lidmi. */
  function vlastniSlovy(tvar: { prazdny: number; obsazeny: number | null }): string {
    const prazdny = cislo(tvar.prazdny, 2);
    const obsazeny = tvar.obsazeny === null ? prazdny : cislo(tvar.obsazeny, 2);
    return obsazeny === prazdny ? t("kmitani.vlastni", { prazdny }) : t("kmitani.vlastni.sLidmi", { prazdny, obsazeny });
  }

  /**
   * Frekvence kmitání, jak se píše hráči: když most rozhoupali lidé, je to násobek jejich
   * rytmu (změřená hodnota se od něj liší o chybu měření a dvě skoro stejná čísla by mátla).
   */
  function frekvenceSlovy(p: PricinaKmitani): string {
    return cislo(p.rytmus?.frekvence ?? p.frekvence, 1);
  }

  /** Rozbor mostu, který zkouškou prošel: platí jen pro tentýž návrh a jen když už doběhl. */
  function rozborBehu(b: Beh): RozborMostu | null {
    return rozbor && rozbor.stabilni && editor.navrh === b.navrh ? rozbor : null;
  }

  /** Celé věty o tom, co most rozhoupalo, s radou; nabízí jen to, co úroveň dovoluje. */
  function vetaOKmitani(k: KmitaniBehu, b: Beh): string {
    const vety: string[] = [];
    const r = rozborBehu(b);
    const p = k.rozhodla;
    const slovy = kdoASlozka(p);
    const f = frekvenceSlovy(p);
    const tvar = r ? nejblizsiTvar(p.rytmus?.frekvence ?? p.frekvence, mostProHrace(r)) : null;
    if (slovy) {
      vety.push(t(p.rytmus && p.rytmus.nasobek > 1 ? "kmitani.veta.rytmus.nasobek" : "kmitani.veta.rytmus", { ...slovy, f }));
      if (tvar) vety.push(t("kmitani.veta.tvar", { poradi: tvar.poradi, vlastni: vlastniSlovy(tvar) }));
      else if (r) vety.push(t("kmitani.veta.vynucene"));
    } else {
      vety.push(t("kmitani.veta.bezRytmu", { f }));
      if (tvar) vety.push(t("kmitani.veta.jenTvar", { poradi: tvar.poradi, vlastni: vlastniSlovy(tvar) }));
    }
    // Kmital nejvíc pod někým jiným, než kdo mez překročil první? Řekne se obojí.
    const pozdeji = kdoASlozka(k.nejvic);
    const jiny = k.nejvic !== k.rozhodla && k.nejvic.rytmus && (k.nejvic.rytmus.druh !== p.rytmus?.druh || k.nejvic.rytmus.rytmus !== p.rytmus?.rytmus);
    if (jiny && pozdeji) vety.push(t("kmitani.veta.pozdeji", pozdeji));
    const rada = r ? radaKeKmitani(r) : "";
    if (rada) vety.push(rada);
    return vety.join(" ");
  }

  /** Totéž jednou krátkou větou do pruhu výsledku; `poradit` k ní přidá, co pomůže (viz níž). */
  function kratceOKmitani(k: KmitaniBehu, zrychleni: number, b: Beh, poradit = true): string {
    const hodnoty = { a: cislo(zrychleni, 2), mez: cislo(MEZ_KMITANI, 1) };
    const slovy = kdoASlozka(k.rozhodla);
    // Číslo je největší kmitání celé zkoušky; když ho způsobil někdo jiný než ten, kdo mez
    // překročil první, pruh číslo neuvádí (je v podrobnostech), ať nepřipisuje jedno druhému.
    const stejny = k.nejvic === k.rozhodla || (k.nejvic.rytmus?.druh === k.rozhodla.rytmus?.druh && k.nejvic.rytmus?.rytmus === k.rozhodla.rytmus?.rytmus);
    const veta = !slovy ? t("kmitani.kratce", hodnoty) : t(stejny ? "kmitani.kratce.rytmus" : "kmitani.kratce.prvni", { ...hodnoty, ...slovy });
    // Úroveň bez tlumiče a závaží (první kapitola): hráč nemá čím kmitání tlumit, pruh mu řekne,
    // co pomůže s tím, co má. Jen to, co spočítal rozbor (`radaKeKmitani`); kde tužší ani těžší
    // most nepomůže, nabídne se vyzkoušet jiný tvar (to rozbor nespočítal a věta to tak říká).
    const bezNastroju = uroven.nejvetsiTlumic === 0 && uroven.nejvetsiZavazi === 0 && !uroven.povolenePrvky.some((id) => KATALOG[id].druh === "tlumic");
    const r = bezNastroju && poradit ? rozborBehu(b) : null;
    let rada = r ? radaKeKmitani(r, true) : "";
    if (rada === t("kmitani.rada.nic")) rada = `${rada} ${t("kmitani.rada.jinak")}`;
    return rada ? `${veta} ${rada}` : veta;
  }

  /** Ve chvíli, kdy kmitání při přehrávání přesáhne mez úrovně, to hráči řekne (jednou na přehrání). */
  function ohlasKmitani(b: Beh): void {
    const prekroceno = b.vysledek?.komfort?.prekroceno ?? null;
    if (b.kmitaniOhlaseno || prekroceno === null || b.pokus || b.vysledekUkazan) return;
    const cas = prehravani.cas;
    // Kdo čas přeskočil daleko za ten okamžik, hlášení už nepotřebuje.
    if (cas < prekroceno || cas > prekroceno + VYSLEDEK_PO_KMITANI) return;
    b.kmitaniOhlaseno = true;
    ukazHlaseni(t("kmitani.prekroceno", { mez: cislo(MEZE_KOMFORTU[uroven.nejhorsiKomfort - 1]!, 1) }), "varovani", false);
    document.body.dataset.kmitaniNadMez = prekroceno.toFixed(2);
  }

  /** Přeskočí právě běžící záběr; vrací, jestli nějaký běžel. */
  function preskocZaber(): boolean {
    const z = beh?.zaber;
    if (!z || z.stav !== "pripraven" || !z.domov) return false;
    zapis("ovladani", { co: "zaber-preskocen" });
    zrusZaber();
    return true;
  }

  /** Skočí kousek před první porušení, označí prut, který selhal, a přehraje zlom zpomaleně. */
  function prehrajPrvniPoruseni(): void {
    const b = beh;
    if (!b || rezim !== "zkouska") return;
    const puvodni = prehravani;
    hledejZaber(b, true);
    // Hledá se od začátku děje; čas se nastaví až podle nalezeného záběru.
    prehravani = { ...prehravani, cas: 0, bezi: false };
    pripravZaber(b);
    // Přes volání funkce překladač stav nesleduje; čte se proto znovu jako obecný.
    const z = b.zaber as StavZaberu;
    if (z.stav !== "pripraven") {
      // Není co přehrát: čas zůstane, kde byl.
      prehravani = puvodni;
      obnovOsu();
      return;
    }
    ukazPanelVysledku(false);
    b.vysledekUkazan = false;
    b.oznaceny = z.prut;
    prehravani = { ...prehravani, cas: Math.max(0, zacatekZaberu(z.zaber.okamzik, z.tempo) - 0.3), bezi: true };
    ukazHlaseni(z.veta, "varovani", false, dotazeniVeZkousce(b));
    document.body.dataset.zaznamPoruseni = z.zaber.okamzik.toFixed(3);
    obnovOsu();
    obnovAnalyzu();
  }

  /** Řádky výsledku pohyblivého mostu: průběh zvedání a lodě, síla pístu a ráz při dosednutí. */
  function vypisPohyb(b: Beh, vysledek: VysledekZkousky, minule: VysledekZkousky | null): void {
    const pohyb = vysledek.pohyb;
    const maPisty = b.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pist");
    const radek = (jmeno: string, videt: boolean): void => {
      for (const uzel of panelVysledku.querySelectorAll<HTMLElement>(`[data-radek="${jmeno}"]`)) uzel.hidden = !videt;
    };
    const skokNa = (text: string, cas: number): HTMLButtonElement => {
      const skok = document.createElement("button");
      skok.type = "button";
      skok.className = "vysledek__skok";
      skok.textContent = text;
      skok.addEventListener("click", () => skocNa(cas));
      return skok;
    };
    const kN = (newtony: number): string => `${cislo(newtony / 1000, 0)} kN`;

    // Části řádku jdou v pořadí, v jakém se staly; co čas nemá, drží místo své fáze.
    const polozky: { cas: number; uzel: HTMLElement | Text }[] = [];
    const pridej = (uzel: HTMLElement | Text, cas: number): void => {
      polozky.push({ cas, uzel });
    };
    const casFaze = (faze: string): number | null =>
      b.udalosti.find((u) => u.druh === "pohyb" && u.faze === faze)?.cas ?? null;
    // Píst s nulovým zdvihem nic nezvedá a most bez zámku se nezamyká: o tom se nepíše.
    const zveda = b.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pist" && (p.zdvih ?? PIST.vychoziZdvih) !== 0);
    const maZamky = b.navrh.stycniky.some((s) => s.zamek);
    if (pohyb) {
      const zvednuto = casFaze("zvednuto");
      if (zveda) {
        if (pohyb.zvednuto && zvednuto !== null) pridej(skokNa(t("vysledek.pohyb.zvednuto", { cas: zapisCasu(zvednuto) }), zvednuto), zvednuto);
        else pridej(document.createTextNode(t("vysledek.pohyb.nezvednuto")), uroven.pohyb?.zvednout ?? 0);
      }
      const preklopeno = casFaze("preklopeno");
      if (preklopeno !== null) pridej(skokNa(t("vysledek.pohyb.preklopeno", { cas: zapisCasu(preklopeno) }), preklopeno), preklopeno);
    }
    for (const u of b.udalosti) {
      if (u.druh !== "lod") continue;
      if (u.stav === "proplula") {
        pridej(skokNa(t("vysledek.pohyb.lodProplula", { cas: zapisCasu(u.cas) }), u.cas), u.cas);
        continue;
      }
      // Náraz: řádek skočí do toho okamžiku a označí prut, do kterého loď narazila.
      const prut = u.prut ?? -1;
      const skok = skokNa(t("vysledek.pohyb.lodNarazila", { cas: zapisCasu(u.cas), prut: prut + 1 }), u.cas);
      skok.addEventListener("click", () => {
        b.oznaceny = prut >= 0 ? prut : null;
        skocNa(u.cas);
      });
      pridej(skok, u.cas);
    }
    if (pohyb && maZamky) {
      if (pohyb.zamceno && pohyb.casZamceni !== null) pridej(skokNa(t("vysledek.pohyb.zamceno", { cas: zapisCasu(pohyb.casZamceni) }), pohyb.casZamceni), pohyb.casZamceni);
      else pridej(document.createTextNode(t("vysledek.pohyb.nezamceno")), Infinity);
    }
    const casti: (HTMLElement | Text)[] = [];
    // Řazení je stálé: co se stalo ve stejné chvíli, zůstává v pořadí, v jakém to řádek skládal.
    for (const { uzel } of polozky.map((p, i) => ({ ...p, i })).sort((x, y) => x.cas - y.cas || x.i - y.i)) {
      if (casti.length > 0) casti.push(document.createTextNode(" · "));
      casti.push(uzel);
    }
    radek("pohyb", casti.length > 0);
    const polePohybu = udaj("vysledek-pohyb");
    polePohybu.replaceChildren(...casti);
    polePohybu.dataset.zamceno = String(pohyb?.zamceno ?? "");
    polePohybu.dataset.narazilo = String(vysledek.lode.narazilo);

    radek("pist", pohyb !== null && maPisty);
    if (pohyb && maPisty) {
      const text = t(pohyb.pretizenychPistu > 0 ? "vysledek.pist.pretizen" : "vysledek.pist.hodnota", {
        sila: kN(pohyb.nejvetsiSilaPistu),
        nejvic: kN(PIST.nejvetsiSila),
      });
      udaj("vysledek-pist").replaceChildren(
        // Píst nad mezí netlačí; co simulace na okamžik naměří nad ni, je ráz, ne síla pístu.
        ...bezNull([
          document.createTextNode(text),
          rozdil(
            Math.min(pohyb.nejvetsiSilaPistu, PIST.nejvetsiSila),
            minule?.pohyb ? Math.min(minule.pohyb.nejvetsiSilaPistu, PIST.nejvetsiSila) : undefined,
            kN,
            0.001,
          ),
        ]),
      );
      udaj("vysledek-pist").dataset.sila = (pohyb.nejvetsiSilaPistu / 1000).toFixed(0);
    }

    // Ráz trosek do opěry po zřícení o dosednutí mostu nic neříká.
    const dosedl = pohyb !== null && pohyb.razDosednuti > 0 && vysledek.poruseni === 0;
    radek("dosednuti", dosedl);
    if (pohyb && dosedl) {
      const nasobek = pohyb.klidoveDosednuti > 0 ? pohyb.razDosednuti / pohyb.klidoveDosednuti : 0;
      let text =
        nasobek >= 1.05
          ? t("vysledek.dosednuti.raz", { sila: kN(pohyb.razDosednuti), nasobek: cislo(nasobek, 1) })
          : t("vysledek.dosednuti.mekke", { sila: kN(pohyb.razDosednuti) });
      // Kde o dosednutí jde medaile, řekne řádek i její mez: „měkké“ a „tvrdé“ se měří jí.
      const bonus = uroven.mistrovska;
      if (bonus?.druh === "dosednuti") {
        // Ráz, který se na celé kilonewtony zaokrouhlí na mez a není na ní, se píše na desetinu.
        if (pohyb.razDosednuti !== bonus.limit && kN(pohyb.razDosednuti) === kN(bonus.limit)) {
          text = text.replace(kN(pohyb.razDosednuti), `${cislo(pohyb.razDosednuti / 1000, 1)} kN`);
        }
        text = t(pohyb.razDosednuti <= bonus.limit ? "vysledek.dosednuti.splneno" : "vysledek.dosednuti.nesplneno", {
          text,
          limit: kN(bonus.limit),
        });
      }
      udaj("vysledek-dosednuti").replaceChildren(
        ...bezNull([document.createTextNode(text), rozdil(pohyb.razDosednuti, minule?.pohyb?.razDosednuti, kN, 0.001)]),
      );
      udaj("vysledek-dosednuti").dataset.sila = (pohyb.razDosednuti / 1000).toFixed(0);
    }
  }

  /** Věta k příčině, proč pohyblivý most neprošel (`pricinyPohybu`). */
  function vetaPricinyPohybu(pricina: PricinaPohybu): string {
    switch (pricina.kod) {
      case "kridlo-bez-pistu":
        return t(pricina.strana === null ? "vysledek.pohyb.pricina.kridloBezPistu" : `vysledek.pohyb.pricina.kridloBezPistu.${pricina.strana}`);
      case "preklopeno":
        return t("vysledek.shrnuti.preklopeno");
      case "bez-pistu":
        return t("vysledek.pohyb.pricina.bezPistu");
      case "bez-zamku":
        return t("vysledek.pohyb.pricina.bezZamku");
      case "zalomeno":
        return t("vysledek.pohyb.pricina.zalomeno");
      case "tahne-dolu":
        return t("vysledek.pohyb.pricina.tahneDolu");
      case "maly-zdvih": {
        // Zkouška nese kosinus (počítá bez goniometrie); stupně jsou jen pro větu.
        const uhel = Math.round((Math.acos(Math.min(1, Math.max(-1, pricina.kosinus))) * 180) / Math.PI);
        return t(pricina.strana === null ? "vysledek.pohyb.pricina.malyZdvih" : `vysledek.pohyb.pricina.malyZdvih.${pricina.strana}`, { uhel });
      }
      case "nehnulo-se":
        return t("vysledek.pohyb.pricina.nehnuloSe");
      case "poruseno":
        return t("vysledek.pohyb.pricina.poruseno");
      case "neudrzel":
        return t("vysledek.pohyb.pricina.neudrzel", { sila: `${cislo(PIST.nejvetsiSila / 1000, 0)} kN` });
      case "nezvedl":
        return t("vysledek.shrnuti.pistNestaci");
      case "pomaly":
        return t("vysledek.shrnuti.nezvednuto");
      case "minuly-se": {
        const naVysku = Math.abs(pricina.svisle) >= pricina.vodorovne;
        const cm = Math.max(1, Math.round((naVysku ? Math.abs(pricina.svisle) : pricina.vodorovne) * 100));
        return t(naVysku ? "vysledek.pohyb.pricina.minulySe.vyska" : "vysledek.pohyb.pricina.minulySe.strana", { cm, vule: Math.round(VULE_ZAMKU * 100) });
      }
      case "houpe-se":
        return t("vysledek.pohyb.pricina.houpeSe");
      case "pisty-zpet":
        return t("vysledek.pohyb.pricina.pistyZpet");
      case "nezamceno":
        return t("vysledek.shrnuti.nezamceno");
    }
  }

  function ukazVysledek(b: Beh, vysledek: VysledekZkousky): void {
    b.vysledekUkazan = true;
    zapis("vysledek.zobrazen", { pruchod: vysledek.pruchod, sekund: sekundVUrovni() });
    // Medaile se v popisovém poli objeví až s výsledkem, ne už během přehrávání.
    obnovMedaile();
    // Zkouška nanečisto (most nad rozpočtem): `drzi`, když by jinak prošel. Věty o tom, co se na
    // mostě stalo, se řídí tím, jestli obstál, ne tím, jestli se počítá.
    const drzi = drziNanecisto(vysledek);
    const obstal = vysledek.pruchod || drzi;
    const nadpis = vysledek.rozpad
      ? "vysledek.rozpad"
      : vysledek.brnknuti
        ? "vysledek.brnknuti"
        : vysledek.budic
          ? "vysledek.budic"
          : vysledek.zlom
            ? "vysledek.zlom"
            : vysledek.pruchod
              ? "vysledek.obstal"
              : drzi
                ? "vysledek.nanecisto"
                : "vysledek.neobstal";
    udaj("vysledek-nadpis").textContent = t(nadpis);
    const jePokus = vysledek.brnknuti !== null || vysledek.budic !== null || vysledek.zlom !== null;
    panelVysledku.dataset.stav = vysledek.rozpad ? "rozpad" : jePokus ? "brnknuti" : vysledek.pruchod ? "obstal" : drzi ? "nanecisto" : "neobstal";
    udaj("vysledek-medaile").hidden = jePokus;
    // Pokus se s minulou zkouškou neporovnává: neměří totéž.
    const minule = jePokus ? null : predchoziVysledek;

    const vety: string[] = [];
    /** Věta o tom, proč pohyblivý most neprošel (píst, zámek, překlopení); do pruhu výsledku. */
    let pricinaPohybu: string | null = null;
    /** Věta shrnutí o nárazu lodi: odkazuje na řádek v podrobnostech, do pruhu jde její krátká podoba. */
    let vetaNarazuLodi: string | null = null;
    if (vysledek.rozpad) vety.push(t("vysledek.shrnuti.rozpad"));
    else if (vysledek.brnknuti) {
      const f = vysledek.brnknuti.frekvence;
      vety.push(f === null ? t("vysledek.brnknuti.nic") : t("vysledek.brnknuti.frekvence", { f: cislo(f, 2) }));
      delete document.body.dataset.pokusTvar;
      if (f !== null) vety.push(odkazPokusuNaOsu(f, b.navrh));
    } else if (vysledek.budic) {
      const { frekvence, zrychleni, krivka } = vysledek.budic;
      const staly = b.budic !== null && jeStaly(b.budic);
      if (frekvence === null) vety.push(t("vysledek.budic.nic"));
      else if (staly) vety.push(t("vysledek.budic.staly", { f: cislo(frekvence, 2), a: cislo(zrychleni, 2) }));
      else {
        // Po přeladění se budič sám nastaví na rytmus, kde most odpovídal nejvíc.
        rytmusBudice = Math.round(100 * Math.round(frekvence / KROK_BUDICE) * KROK_BUDICE) / 100;
        vety.push(t("vysledek.budic.rozmitani", { f: cislo(rytmusBudice, 2), a: cislo(zrychleni, 2) }));
        delete document.body.dataset.pokusTvar;
        vety.push(odkazPokusuNaOsu(frekvence, b.navrh));
      }
      // Měření se ukládá k návrhu, na kterém vzniklo, a kreslí se přes spočítanou křivku.
      if (zmereno?.navrh !== b.navrh) zmereno = { navrh: b.navrh, cara: [], body: [] };
      if (staly) zmereno.body.push(...krivka);
      else zmereno.cara = krivka;
      document.body.dataset.budic = frekvence?.toFixed(3) ?? "";
      document.body.dataset.budicZrychleni = zrychleni.toFixed(3);
    }
    else if (vysledek.zlom) {
      // Zkouška do zlomu: kolik most unesl a kolik je to na korunu. Který prut povolil první,
      // říká záznam porušení pod čísly; píst a most, který vydržel, porušení nemají.
      const zlom = vysledek.zlom;
      const tun = `${cislo(zlom.celkem / TIHOVE_ZRYCHLENI / 1000, 1)}\u00a0t`;
      const naMetr = `${cislo(zlom.zatizeni / 1000, 1)}\u00a0kN`;
      if (vysledek.bezRovnovahy) vety.push(t("vysledek.zlom.nic"));
      else if (zlom.nedolozeno) vety.push(t("vysledek.zlom.nedolozeno", { tun, naMetr }));
      else if (zlom.cas === null) vety.push(t("vysledek.zlom.vydrzel", { tun, naMetr }));
      else {
        vety.push(t("vysledek.zlom.unesl", { tun, sila: `${cislo(zlom.celkem / 1000, 0)}\u00a0kN`, naMetr }));
        const prvekPrutu = b.navrh.pruty[zlom.prut]?.prvek;
        if (prvekPrutu && KATALOG[prvekPrutu].druh === "pist") {
          vety.push(t("vysledek.zlom.pist", { prut: zlom.prut + 1, cas: zapisCasu(zlom.cas) }));
        }
      }
      if (zlom.celkem > 0) {
        vety.push(
          t("vysledek.zlom.naKorunu", {
            cena: koruny(vysledek.cena),
            hodnota: zapisVyzvy("zlom", unosnostNaKorunu(zlom.celkem, vysledek.cena)),
          }),
        );
        // Do výzvy se počítá jen most, který úrovní prošel; hráč se to má dozvědět hned.
        if (sandbox === null && prahy !== null && !b.zlomSePocita) vety.push(t("vysledek.zlom.nepocitaSe"));
      }
      document.body.dataset.zlom = (zlom.celkem / 1000).toFixed(0);
    }
    else if (vysledek.ucastniku === 0) vety.push(t("vysledek.shrnuti.bezProvozu"));
    else if (vysledek.prejelo === vysledek.ucastniku && vysledek.spadlo === 0) {
      const lide = b.ucastnici.some((u) => jeClovek(u.druh));
      const vozidla = b.ucastnici.some((u) => !jeClovek(u.druh));
      const klicVsech = lide && !vozidla ? "vysledek.shrnuti.vsichni.lide" : vozidla && !lide ? "vysledek.shrnuti.vsichni.vozidla" : "vysledek.shrnuti.vsichni";
      vety.push(t(klicVsech, { pocet: vysledek.ucastniku }));
    } else {
      vety.push(
        t("vysledek.shrnuti.cast", { prejelo: vysledek.prejelo, pocet: vysledek.ucastniku, spadlo: vysledek.spadlo }),
      );
    }
    // Most, který nevede až na předmostí, neprojde, i když kola mezeru přejela. Je to vidět
    // už na výkresu, takže to zazní dřív než píst a zámek.
    let vetaMezery: string | null = null;
    let rekloMezeru = false;
    if (!jePokus && !vysledek.rozpad && vysledek.mezera && vysledek.spadlo === 0) {
      const mezera = mezeryTras(b.navrh, uroven)[0];
      if (mezera) {
        vetaMezery = t("vysledek.shrnuti.mezera", { od: cislo(mezera.od, 0), do: cislo(mezera.do, 0) });
        vety.push(vetaMezery);
        rekloMezeru = true;
      }
    }
    // Pohyblivý most: proč neprošel, i když auta přejela.
    if (!jePokus && !vysledek.rozpad) {
      const naraz = b.udalosti.find((u) => u.druh === "lod" && u.stav === "narazila");
      if (naraz && naraz.druh === "lod") {
        const prut = naraz.prut ?? -1;
        const prvekPrutu = b.navrh.pruty[prut]?.prvek;
        vetaNarazuLodi = t("vysledek.shrnuti.lodNarazila", { prut: prut + 1, prvek: prvekPrutu ? nazevPrvku(prvekPrutu).toLowerCase() : "?" });
        vety.push(vetaNarazuLodi);
      }
      const pohyb = vysledek.pohyb;
      const maPisty = b.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pist");
      const predPohybem = vety.length;
      let pohybPoPoruseni = false;
      if (pohyb && !obstal) {
        // Příčina o krok před tím, co zkouška viděla: křídlo bez pístu, most bez zámku, malý
        // zdvih, píst, který křídlo neudržel, konce zámku, které se minuly.
        const priciny = pricinyPohybu(b.navrh, uroven, pohyb, vysledek.lode.narazilo);
        for (const p of priciny) vety.push(vetaPricinyPohybu(p));
        document.body.dataset.pricinaPohybu = priciny.map((p) => p.kod).join(";");
        // Most, který se při zvedání porušil, má v pruhu první porušení, ne větu o pohybu.
        pohybPoPoruseni = priciny[0]?.kod === "poruseno";
      } else if (pohyb && maPisty && pohyb.pretizenychPistu > 0) {
        // Píst na mezi síly u mostu, který prošel, je jen poznámka.
        vety.push(t("vysledek.shrnuti.pistNaMezi"));
      }
      // Proč se most nezvedl nebo nezamkl, je příčina; náraz lodi bývá až její následek.
      if (!obstal && vety.length > predPohybem && !pohybPoPoruseni) pricinaPohybu = vety[predPohybem]!;
    }
    // Kdo spadl proto, že na trase kus mostovky chybí, se to má dozvědět: jinak výsledek
    // hlásí pád a žádné porušení.
    if (!jePokus && !vysledek.rozpad && vysledek.spadlo > 0) {
      const nalez = rozborMezery(b.navrh, uroven);
      if (nalez) {
        const { mezera } = nalez;
        const klicMezery =
          nalez.druh === "presah"
            ? "vysledek.shrnuti.presah"
            : nalez.druh === "mimo-trasu"
              ? "vysledek.shrnuti.mimoTrasu"
              : ({ kolej: "vysledek.shrnuti.chybiKolejiste", silnice: "vysledek.shrnuti.chybiMostovka", lavka: "vysledek.shrnuti.chybiLavka" } as const)[mezera.trasa.druh];
        vety.push(t(klicMezery, { od: cislo(mezera.od, 0), do: cislo(mezera.do, 0), x: cislo(nalez.misto.x, 0) }));
        rekloMezeru = true;
      }
    }
    // Most, který zkouškou prošel, klidovou polohu našel (jen ne hned napoprvé); věta by mátla.
    if (vysledek.bezRovnovahy && !vysledek.zlom) {
      const posudek = posudekBehu(b) ?? BEZ_NALEZU;
      const brzy = prvniPoruseni(b);
      if (posudek.slozeni && !obstal) vety.push(vetaOSlozeni(posudek.slozeni));
      // Most, který se propadl jen kousek a zůstal ležet na terénu: lidé přešli, ale o zem se
      // most opírat nesmí.
      else if (vysledek.opreno) {
        // Mostovka na břehu za koncem trasy nemá na čem ležet a sklopí se na zem: výsledek má
        // říct, který kus za to může, ne že se „most propadl“ (nic takového hráč neviděl).
        const zaBrehem = mostovkaZaBrehem(b.navrh, uroven);
        const prutZaBrehem = zaBrehem ? b.navrh.pruty.findIndex((p) => p.id === zaBrehem.prut) : -1;
        if (prutZaBrehem >= 0) {
          vety.push(t("vysledek.opreno.zaBrehem", { prut: prutZaBrehem + 1 }));
          if (b.oznaceny === null && !obstal) b.oznaceny = prutZaBrehem;
        }
        // Mostovka položená po zemi mimo trasu: mezeru na trase už výsledek řekl a věta o mostě,
        // který se „propadl“, by k ní neseděla.
        else if (!rekloMezeru) {
          const opreni = opreniBehu(b);
          const veta = t(opreni === null ? "vysledek.opreno" : opreni.noha ? "vysledek.opreno.noha" : "vysledek.opreno.misto");
          vety.push([veta, radaKOpreni()].filter((v) => v !== "").join(" "));
        }
      }
      // Volný prut je poznámka i u mostu, který prošel: rozkýval se a zbytečně stojí peníze.
      else if (posudek.volny) vety.push(t("volny.veta", { prut: posudek.volny.prut + 1 }));
      // „Neunesl ani vlastní váhu“ platí jen o mostě, kterému něco povolilo hned na začátku.
      else if (!obstal && brzy && brzy.cas <= BRZKA_PORUCHA) vety.push(t("vysledek.bezRovnovahy"));
    }
    // Most, který prošel, ale některý prut na něm překročil únosnost a trvale se přetvořil
    // (plastický kloub, protažený prut): rozpočtovou medaili ani výzvy nedostane a má vědět proč.
    // Most, který takhle obstál jen nanečisto, „neprošel“: věta říká, co by ho čekalo v rozpočtu.
    if (obstal && !jePokus && !vysledek.neporuseny && vysledek.poruseni === 0 && vysledek.nejvetsiVyuziti > 1) {
      let nejvic = 0;
      vysledek.obalka.forEach((o, i) => {
        if (o.vyuziti > (vysledek.obalka[nejvic]?.vyuziti ?? 0)) nejvic = i;
      });
      vety.push(t(drzi ? "vysledek.trvaleOhnuty.nanecisto" : "vysledek.trvaleOhnuty", { prut: nejvic + 1, vyuziti: procenta(vysledek.nejvetsiVyuziti) }));
    }
    // Úroveň, která hlídá průhyb mostovky: most, jehož mostovka se od výkresu odchýlila víc, než
    // úroveň dovoluje, neobstál, i kdyby všichni přešli. Když se liší už v klidu, říká se to tak.
    const pruhyb = jePokus ? null : vysledek.pruhyb;
    const prohnuto = pruhyb !== null && pruhyb.prekroceno !== null ? pruhyb : null;
    if (prohnuto && !vysledek.rozpad) {
      const hned = (vysledek.pruvesVKlidu ?? 0) > prohnuto.mez;
      vety.push(
        t(hned ? "vysledek.pruhyb.klid" : "vysledek.pruhyb", {
          mm: celeCislo(Math.round(1000 * (hned ? (vysledek.pruvesVKlidu ?? 0) : prohnuto.nejvetsi))),
          mez: celeCislo(Math.round(1000 * prohnuto.mez)),
        }),
      );
    }
    // Most s lany, který už před zkouškou visel hluboko pod výkresem, má nedopnuté napínáky.
    const maLana = b.navrh.pruty.some((p) => KATALOG[p.prvek].druh === "lano");
    if (!obstal && !jePokus && maLana && (vysledek.pruvesVKlidu ?? 0) > 0.1) {
      const visela = cislo(1000 * (vysledek.pruvesVKlidu ?? 0), 0);
      vety.push(b.dopnutoMarne === null ? t("vysledek.nedopnuto", { mm: visela }) : `${t("vysledek.dopnutoMarne", { mm: visela })} ${b.dopnutoMarne}`);
    }
    const komfort = vysledek.komfort;
    // Co most rozhoupalo: frekvence ze záznamu, rytmus lidí a nejbližší vlastní frekvence mostu.
    const kmitani = kmitaniBehu(b);
    /**
     * Pod pruhem bude rada po opakovaném nezdaru: věta pruhu pak řekne jen, co se stalo, a radu
     * nechá jí (stejná rada dvakrát pod sebou zabrala na telefonu půl obrazovky).
     */
    const radaPodPruhem = !jePokus && (b.rada ?? null) !== null && radaKNezdaru(b, b.rada!) !== "";
    /** Krátká věta o kmitání do pruhu výsledku; jen když na něm most neprošel. */
    let pricinaKmitanim: string | null = null;
    /**
     * Most bez klidové polohy, který se nesložil, ale houpal se přes mez kmitání: styčník mostovky,
     * který se houpal nejvíc, a proč ho nic nedrží. Pruh pak mluví o něm, ne o rytmu kroku.
     */
    let houpani: Slozeni | null = null;
    if (komfort && komfort.trida > uroven.nejhorsiKomfort && vysledek.spadlo === 0 && !vysledek.rozpad) {
      vety.push(
        komfort.trida === 4
          ? t("vysledek.shrnuti.kmitani")
          : t("vysledek.shrnuti.kmitaniNadMez", { limit: cislo(MEZE_KOMFORTU[uroven.nejhorsiKomfort - 1]!, 1) }),
      );
      if (kmitani) {
        houpani = b.bezRovnovahy && !vysledek.opreno ? kdeSeHoupe(uroven, b.navrh, b.zaznam) : null;
        b.houpani = houpani;
        if (houpani) vety.push([t("vysledek.houpe"), radaKSlozeni(houpani)].filter((v) => v !== "").join(" "));
        vety.push(vetaOKmitani(kmitani, b));
        pricinaKmitanim = houpani
          ? [t(`vysledek.kratce.houpe.${houpani.duvod}`), radaPodPruhem ? "" : kratkaRadaKSlozeni(houpani, b.navrh)].filter((v) => v !== "").join(" ")
          : kratceOKmitani(kmitani, komfort.zrychleni, b, !radaPodPruhem);
      }
    }
    // Háčky pro automat: frekvence největšího kmitání a kdo most rozhoupal (druh;násobek;rytmus).
    const rozhodl = kmitani?.rozhodla.rytmus;
    document.body.dataset.kmitaniFrekvence = kmitani ? kmitani.nejvic.frekvence.toFixed(2) : "";
    document.body.dataset.kmitaniRytmus = rozhodl ? `${rozhodl.druh};${rozhodl.nasobek};${rozhodl.rytmus}` : "";
    // Zkouška nanečisto: most je dražší než rozpočet úrovně a nepočítá se, ať dopadl jakkoli.
    const vetaNanecisto =
      vysledek.nadRozpoctem && uroven.rozpocet !== null && !jePokus ? t("vysledek.shrnuti.nanecisto", { cena: koruny(vysledek.cena), rozpocet: koruny(uroven.rozpocet) }) : null;
    if (vetaNanecisto) vety.push(vetaNanecisto);
    // Cizí most z odkazu: výsledek je pro informaci, hráči se nic nezapsalo.
    if (b.host && !jePokus) vety.push(t("sdileni.vysledek.host.dlouze"));
    textSPojmy(udaj("vysledek-shrnuti"), vety.filter((v) => v !== "").join(" "));
    if (vysledek.brnknuti) document.body.dataset.brnknuti = vysledek.brnknuti.frekvence?.toFixed(3) ?? "";

    // Kmitání mostovky pod lidmi; řádek je jen v úrovních, kde se měří.
    for (const uzel of panelVysledku.querySelectorAll<HTMLElement>('[data-radek="kmitani"]')) uzel.hidden = komfort === null;
    if (komfort) {
      const poleKmitani = udaj("vysledek-kmitani");
      if (komfort.zrychleni > 0) {
        const skok = document.createElement("button");
        skok.type = "button";
        skok.className = "vysledek__skok";
        skok.textContent = t("vysledek.kmitaniHodnota", {
          zrychleni: zrychleniUBonusu(komfort.zrychleni, "komfort-chodcu"),
          // Most, který na kmitání neprošel, nesmí slyšet „nízký komfort“: slovní stupnice je
          // mírnější než mez úrovně. Nad 2,5 m/s² zůstává „nepřijatelné“.
          trida:
            komfort.trida > uroven.nejhorsiKomfort && komfort.trida < 4
              ? t("vysledek.kmitani.nadMezi", { limit: cislo(MEZE_KOMFORTU[uroven.nejhorsiKomfort - 1]!, 1) })
              : t(`komfort.${komfort.trida}`),
          cas: zapisCasu(komfort.cas),
        });
        skok.addEventListener("click", () => skocNa(komfort.cas));
        const zapisZrychleni = (hodnota: number): string => `${cislo(hodnota, 2)} m/s²`;
        // Pod číslem i frekvence, na které most kmital, a čí je to rytmus.
        let poznamka: HTMLElement | null = null;
        if (kmitani) {
          poznamka = document.createElement("small");
          poznamka.className = "vysledek__poznamka";
          const f = frekvenceSlovy(kmitani.nejvic);
          const slovy = kdoASlozka(kmitani.nejvic);
          poznamka.textContent = slovy ? t("kmitani.poznamka.rytmus", { f, ...slovy }) : t("kmitani.poznamka", { f });
        }
        poleKmitani.replaceChildren(
          ...bezNull([skok, rozdil(komfort.zrychleni, minule?.komfort?.zrychleni, zapisZrychleni, 100), poznamka]),
        );
      } else {
        poleKmitani.textContent = t("vysledek.kmitaniZadne");
      }
      poleKmitani.dataset.trida = String(komfort.trida);
    }

    // Pohodlí cestujících; řádek je jen tam, kde jel autobus nebo osobní vůz.
    const cestujici = vysledek.komfortCestujicich;
    // Řádek se jmenuje podle toho, kdo v úrovni cestuje; kde jede autobus i osobní vůz, obecně.
    const kdo = kdoCestuje(uroven) ?? "autobus";
    const nazevRadku = ({ autobus: "vysledek.autobus", vlak: "vysledek.vlak", oboji: "vysledek.cestujici" } as const)[kdo];
    for (const uzel of panelVysledku.querySelectorAll<HTMLElement>('[data-radek="autobus"]')) {
      uzel.hidden = cestujici === null;
      if (uzel.tagName === "DT") uzel.textContent = t(nazevRadku);
    }
    if (cestujici) {
      const poleAutobusu = udaj("vysledek-autobus");
      const skok = document.createElement("button");
      skok.type = "button";
      skok.className = "vysledek__skok";
      // Kde o pohodlí v úrovni nejde, je to údaj pro zajímavost a řádek to říká: „nepřijatelné“
      // vedle medailí by jinak vypadalo jako důvod neúspěchu.
      const hodnotiSe = uroven.mistrovska?.druh === "komfort-cestujicich";
      // Ve vlaku se pohodlí neřadí do tříd pro lávky: norma pro železniční mosty bere jako velmi
      // dobré pohodlí zrychlení ve voze do 1 m/s² a tím se tu měří.
      const trida =
        kdo === "vlak"
          ? t(cestujici.zrychleni <= MEZ_POHODLI_VE_VOZE ? "komfort.vlak.dobre" : "komfort.vlak.horsi")
          : t(`komfort.${cestujici.trida}`);
      skok.textContent = t(hodnotiSe ? "vysledek.kmitaniHodnota" : "vysledek.autobus.bezHodnoceni", {
        zrychleni: zrychleniUBonusu(cestujici.zrychleni, "komfort-cestujicich"),
        trida,
        cas: zapisCasu(cestujici.cas),
      });
      skok.addEventListener("click", () => skocNa(cestujici.cas));
      const zapisZrychleni = (hodnota: number): string => `${cislo(hodnota, 2)} m/s²`;
      // Autobus, který na most nedojel nebo jel po mostě už porušeném, se neměří.
      if (cestujici.zrychleni === 0 && cestujici.cas === 0) poleAutobusu.replaceChildren(t(`${nazevRadku}.nemereno`));
      else {
        // Kde o pohodlí jde medaile, řekne řádek i její mez: slovní stupnice je mírnější než ona.
        const mez = hodnotiSe && uroven.mistrovska ? document.createTextNode(` · ${t("vysledek.cestujici.mez", { limit: cislo(uroven.mistrovska.limit, 2) })}`) : null;
        poleAutobusu.replaceChildren(
          ...bezNull([skok, mez, rozdil(cestujici.zrychleni, minule?.komfortCestujicich?.zrychleni, zapisZrychleni, 100)]),
        );
      }
      poleAutobusu.dataset.zrychleni = cestujici.zrychleni.toFixed(3);
    }

    vypisPohyb(b, vysledek, minule);

    vypisMedaile(udaj("vysledek-medaile"), uroven, vysledek.medaile, rekord?.medaile, jePokus ? undefined : procNeziskal(uroven, vysledek));
    // Výzvy o efektivitu: ukážou se, jakmile je úroveň projitá nebo hráč zkusil zkoušku do zlomu.
    const castVyzev = prvek('[data-cast="vyzvy"]', HTMLElement);
    const ukazVyzvy =
      prahy !== null &&
      zakladVyzevUrovne !== null &&
      !vysledek.rozpad &&
      !vysledek.brnknuti &&
      !vysledek.budic &&
      (rekord?.medaile.pruchod === true || vysledek.zlom !== null);
    castVyzev.hidden = !ukazVyzvy;
    if (ukazVyzvy) {
      // Co v každé výzvě dokázal právě zkoušený most: řádek pak pozná rekord od tohohle pokusu.
      // Most, který prošel, ale něco se na něm porušilo, se do ceny ani hmotnosti nepočítá.
      const poruseny = !vysledek.zlom && vysledek.pruchod && !vysledek.neporuseny;
      const tento = vysledek.zlom
        ? { zlom: b.zlomSePocita ? unosnostNaKorunu(vysledek.zlom.celkem, vysledek.cena) : null }
        : vysledek.pruchod && !poruseny
          ? { cena: vysledek.cena, hmotnost: hmotnostNavrhu(b.navrh, uroven) }
          : {};
      vypisVyzvy(udaj("vysledek-vyzvy"), prahy, zakladVyzevUrovne, rekord, tento, poruseny, jePaletaZkracena());
    }
    const vetaVyzvyOdkazu = vypisVyzvuOdkazu(b, vysledek);
    udaj("vysledek-cena").replaceChildren(
      ...bezNull([document.createTextNode(koruny(vysledek.cena)), rozdil(vysledek.cena, minule?.cena, koruny, 1)]),
    );

    // Největší využití s odkazem na prut a okamžik, kdy nastalo.
    const poleVyuziti = udaj("vysledek-vyuziti");
    let nejvic = -1;
    // Po porušení se bere obálka z doby, kdy byl most celý: co se dělo při pádu, o návrhu nic neříká.
    const obalkaVysledku = vysledek.obalkaDoPoruseni ?? vysledek.obalka;
    obalkaVysledku.forEach((o, i) => {
      if (o.vyuziti > 0 && (nejvic < 0 || o.vyuziti > obalkaVysledku[nejvic]!.vyuziti)) nejvic = i;
    });
    // S minulou zkouškou se dá porovnat jen využití celého mostu, ne číslo z doby před porušením.
    const poPoruseni = vysledek.obalkaDoPoruseni !== null;
    const zmena = poPoruseni || (minule?.obalkaDoPoruseni ?? null) !== null ? null : rozdil(vysledek.nejvetsiVyuziti, minule?.nejvetsiVyuziti, procenta, 100);
    let poznamkaVyuziti: HTMLElement | null = null;
    if (poPoruseni) {
      poznamkaVyuziti = document.createElement("small");
      poznamkaVyuziti.className = "vysledek__poznamka";
      poznamkaVyuziti.textContent = t("vysledek.vyuziti.doPoruseni");
    }
    // Těsně u meze mistrovské medaile se využití píše na desetinu procenta: „25 %“ u medaile
    // „do 25 %“, kterou most nedostal (má 25,09 %), by vypadalo jako chyba hry.
    const mezRezervy = uroven.mistrovska?.druh === "rezerva" ? uroven.mistrovska.limit : null;
    const zapisVyuziti = (podil: number): string => zapisVyuzitiUMeze(podil, mezRezervy);
    if (nejvic >= 0) {
      const o = obalkaVysledku[nejvic]!;
      const skok = document.createElement("button");
      skok.type = "button";
      skok.className = "vysledek__skok";
      skok.textContent = t("vysledek.vyuzitiPrutu", {
        vyuziti: zapisVyuziti(o.vyuziti),
        prut: nejvic + 1,
        zpusob: t(nazevZpusobu(o.zpusob)),
        cas: zapisCasu(o.cas),
      });
      const prut = nejvic;
      skok.addEventListener("click", () => {
        b.oznaceny = prut;
        skocNa(o.cas);
      });
      poleVyuziti.replaceChildren(...bezNull([skok, zmena, poznamkaVyuziti]));
    } else {
      const hodnota = poPoruseni ? 0 : vysledek.nejvetsiVyuziti;
      poleVyuziti.replaceChildren(...bezNull([document.createTextNode(zapisVyuziti(hodnota)), zmena, poznamkaVyuziti]));
    }
    poleVyuziti.dataset.doPoruseni = String(poPoruseni);

    // Porušení prutů a sjetí z podpor: každé jde rozkliknout na časové ose.
    // Lano se dělí na díly a prut se může utrhnout na obou koncích: tentýž prut ve stejném
    // okamžiku se vypíše jen jednou.
    const vypsane = new Set<string>();
    const poruseni = b.udalosti.filter((u) => {
      if (u.druh === "sjeti") return true;
      if (u.druh !== "poruseni") return false;
      const klic = `${zapisCasu(u.cas)}|${u.prut}`;
      if (vypsane.has(klic)) return false;
      vypsane.add(klic);
      return true;
    }) as Extract<Udalost, { druh: "poruseni" | "sjeti" }>[];
    const radky: HTMLElement[] = poruseni.slice(0, NEJVIC_VYPSANYCH_PORUSENI).map((u) => {
      const polozka = document.createElement("li");
      const skok = document.createElement("button");
      skok.type = "button";
      skok.className = "vysledek__skok";
      skok.textContent =
        u.druh === "poruseni"
          ? t("vysledek.poruseni.radek", {
              cas: zapisCasu(u.cas),
              prut: u.prut + 1,
              zpusob: t(nazevZpusobu(u.zpusob)),
              nasledek: t(jeLano(b, u.prut) ? "vysledek.nasledek.lano" : nazevNasledku(u.nasledek)),
            })
          : t("vysledek.sjeti.radek", { cas: zapisCasu(u.cas) });
      skok.addEventListener("click", () => {
        b.oznaceny = u.druh === "poruseni" ? u.prut : null;
        // Kousek před zlomem, aby byl vidět celý.
        skocNa(u.cas - 0.05);
      });
      polozka.append(skok);
      return polozka;
    });
    // Prut, kterému se utrhly oba konce naráz, by měl dva stejné řádky.
    for (let i = radky.length - 1; i > 0; i--) {
      if (radky[i]!.textContent === radky[i - 1]!.textContent) radky.splice(i, 1);
    }
    const zbytek = document.createElement("li");
    const povolilPist =
      vysledek.zlom !== null && vysledek.zlom.cas !== null && KATALOG[b.navrh.pruty[vysledek.zlom.prut]?.prvek ?? "drevo-lehke"].druh === "pist";
    if (poruseni.length === 0 && povolilPist && vysledek.zlom?.cas != null) {
      zbytek.textContent = t("vysledek.poruseni.pist", { cas: zapisCasu(vysledek.zlom.cas), prut: vysledek.zlom.prut + 1 });
    } else if (poruseni.length === 0) zbytek.textContent = t("vysledek.poruseni.zadne");
    else if (poruseni.length > NEJVIC_VYPSANYCH_PORUSENI) {
      zbytek.textContent = t("vysledek.poruseni.dalsi", { pocet: poruseni.length - NEJVIC_VYPSANYCH_PORUSENI });
    }
    if (zbytek.textContent) radky.push(zbytek);
    udaj("vysledek-poruseni").replaceChildren(...radky);

    // Záznam porušení: co selhalo jako první a proč, s možností přehrát si to zpomaleně.
    const prvni = prvniPoruseni(b);
    // U mostu, který se složil vlastní vahou, je první porušení až následek: věta by vedla jinam.
    const slozilSe = vysledek.bezRovnovahy && !obstal && slozeniBehu(b) !== null;
    // Totéž u mostu, který si lehl na zem: že potom sjel z podpory, je následek, a věta „jako
    // první sjel konec mostu“ by pod verdiktem o opření tvrdila jinou příčinu (nález recenze M19).
    const sjelPoOpreni = vysledek.opreno && !obstal && prvni?.druh === "sjeti";
    const ukazatPrvni = prvni !== null && !slozilSe && !sjelPoOpreni;
    const polePrvniho = udaj("vysledek-prvni");
    polePrvniho.hidden = !ukazatPrvni;
    // K větě s čísly patří rada, co s tím (ne u mostu, který přesto obstál, a u lana přetrženého napínákem).
    const sRadou = prvni?.druh === "poruseni" && !obstal && !pretrzenoNapinakem(b, prvni);
    // Most s nedopnutými lany visel pod výkresem už před zkouškou: příčina je dopnutí, ne slabý
    // pylon nebo chybějící kotevní lano. Rada o kotevním laně by hráče poslala stavět zbytečnosti;
    // vrátí se, až dopnutí nepomůže (`dopnutoMarne`). Komise neradí ani tady.
    const radaPrvnimu = !sRadou || !prvni || prvni.druh !== "poruseni" ? "" : chybiDopnuti(b) ? (havarie ? "" : t("rada.prvni.nedopnuto")) : radaKPoruseni(prvni.zpusob, b.navrh, prvni.prut);
    const radaKPrvnimu = prvni?.druh === "sjeti" && !obstal && !vysledek.opreno ? [t("vysledek.sjeti.proc"), radaKSjeti()].join(" ").trim() : radaPrvnimu;
    textSPojmy(polePrvniho, prvni && ukazatPrvni ? `${vetaOPoruseni(b, prvni)} ${radaKPrvnimu}`.trim() : "");
    // Zpomaleně jde přehrát všechno, na co záběr umí zamířit (i náraz lodi a pád); pokusy záběr nemají.
    const jeCoPrehrat = slozilSe || prvniPorucha(b.udalosti) !== null;
    prvek('[data-akce="prehrat-poruseni"]', HTMLElement).hidden = !jeCoPrehrat || (b.pokus && !b.zlom);

    // Další úroveň se nabídne, jakmile je tahle jednou projitá.
    const odkaz = prvek('[data-akce="dalsi"]', HTMLAnchorElement);
    const vKampani = kampan.some((u) => u.id === uroven.id);
    const dalsi = kampan[kampan.findIndex((u) => u.id === uroven.id) + 1];
    const projita = rekord?.medaile.pruchod === true;
    // Za poslední úrovní kampaně už další není: odkaz vede zpátky na přehled. Dokončená je
    // kampaň, až když je projitá každá úroveň (poslední jde otevřít i adresou nebo odemknutím).
    const posledni = vKampani && dalsi === undefined;
    // Kampaň jde dokončit i jinou úrovní než poslední v pořadí (kapitoly se otevírají po dvou
    // úrovních): na závěrečný list vede i výsledek, kterým hráč právě prošel poslední chybějící.
    const dokoncena =
      vKampani && !jePokus && (b.kampanDokoncena === true || (posledni && kampan.every((u) => uloziste.rekord(u.id)?.medaile.pruchod === true)));
    odkaz.hidden = !(projita && !jePokus && vKampani);
    odkaz.classList.toggle("tlacitko--hlavni", vysledek.pruchod);
    odkaz.textContent = t(dokoncena ? "vysledek.kampanDokoncena" : posledni ? "vysledek.naPrehled" : "vysledek.dalsi");
    // Po dokončení kampaně vede odkaz na závěrečný list se souhrnem a mosty hráče.
    odkaz.href = dokoncena ? `${window.location.pathname}?list` : dalsi ? `?uroven=${dalsi.id}` : window.location.pathname;
    odkaz.dataset.posledni = String(posledni);
    odkaz.dataset.dokoncena = String(dokoncena);
    if (havarie) {
      // Po uzavření případu vede odkaz na další otevřený případ, jinak zpátky na přehled.
      const uzavreny = uloziste.havarie[uroven.id] !== undefined;
      const dalsiPripad = PRIPADY[PRIPADY.findIndex((p) => p.uroven.id === uroven.id) + 1];
      const otevrene = otevrenePripady(PRIPADY, new Set(kampan.filter((u) => uloziste.rekord(u.id)?.medaile.pruchod).map((u) => u.id)), uloziste.havarie);
      const kam = dalsiPripad && (otevrene.has(dalsiPripad.uroven.id) || uloziste.odemcenoVse) ? dalsiPripad : undefined;
      odkaz.hidden = !(uzavreny && !jePokus);
      odkaz.textContent = t(kam ? "komise.dalsi" : "komise.naPrehled");
      odkaz.href = kam ? `?uroven=${kam.uroven.id}` : window.location.pathname;
    }
    odkaz.onclick = () => zapis("ovladani", { co: dokoncena ? "kampan-dokoncena" : posledni ? "na-prehled" : "dalsi-uroven" });

    udaj("otisk").textContent = t("vysledek.otisk", { otisk: vysledek.otisk });

    // Pruh výsledku: jedna věta k verdiktu, medaile a razítko do rohu výkresu.
    // Příčina neúspěchu jednou krátkou větou, od nejpodstatnější: složení, pohyblivý most,
    // první povolený prut, cokoli dalšího ze shrnutí, náraz lodi. Celé znění je v podrobnostech.
    let pricina: string | null = null;
    const slozeniPruhu = vysledek.bezRovnovahy ? slozeniBehu(b) : null;
    b.oznacenyStycnik = null;
    /** Co pruh nabídne mostu, který nanečisto obstál: výměnu mostovky mimo cestu, nebo zlevnění podle zkoušky. */
    const uspora = drzi && !jePokus ? nabidkaUspory(b.navrh, vysledek) : null;
    if (drzi && !jePokus && vysledek.nadRozpoctem) {
      // Most drží, jen je drahý: jedna věta s částkou. Když zkouška žádnému prutu nenaměřila dost
      // rezervy na levnější prvek, řekne, co zbývá. Ne u mostu, který se zvedá (tam se výměna
      // nenabízí vůbec), a ne u mostu, na kterém se něco porušilo (rezervu nemá kde brát; proč
      // nemá medaili, říkají podrobnosti).
      const nejde = uspora === null && havarie === null && !uroven.pohyb && vysledek.neporuseny;
      const castka = koruny(vysledek.nadRozpoctem.oKolik);
      // Most, na kterém něco povolilo a provoz přesto přešel, „nedrží“: pruh řekne obojí. Kde se
      // nic neporušilo a ocel se jen trvale přetvořila (využití přes 100 %), říká to tak.
      const pretvoreny = vysledek.poruseni === 0 && vysledek.nejvetsiVyuziti > 1;
      pricina = vysledek.neporuseny
        ? [t("vysledek.kratce.nanecisto", { castka }), nejde ? t("vysledek.kratce.nanecisto.nejde") : ""].filter((v) => v !== "").join(" ")
        : t(pretvoreny ? "vysledek.kratce.nanecisto.pretvoreny" : "vysledek.kratce.nanecisto.poruseny", { castka });
    } else if (!obstal && !jePokus && dotazeniPoZkousce(b)) {
      // Mezera u břehu, kterou jde dotáhnout, má přednost před vším, co se stalo potom.
      pricina = t("vysledek.kratce.dotahnout", { metru: metryDotazeni(dotazeniPoZkousce(b)!.metru) });
    } else if (slozeniPruhu && !obstal) {
      // Co se stalo a co s tím; styčník, o kterém je řeč, má na výkresu kroužek.
      pricina = [t("vysledek.kratce.slozeni", { duvod: kratceOSlozeni(slozeniPruhu) }), radaPodPruhem ? "" : kratkaRadaKSlozeni(slozeniPruhu, b.navrh)].filter((v) => v !== "").join(" ");
      b.oznacenyStycnik = slozeniPruhu.stycnik;
    } else if (!obstal && !jePokus && !vysledek.rozpad) {
      const narazLodi = b.udalosti.find((u) => u.druh === "lod" && u.stav === "narazila");
      const vetaLodi = narazLodi && narazLodi.druh === "lod" ? t("zaber.lod", { prut: (narazLodi.prut ?? 0) + 1 }) : null;
      const dalsi = vety.slice(1).find((v) => v !== vetaNarazuLodi && v !== vetaNanecisto);
      // Most, který se porušil, ale stál dál a všichni přešli, neprošel až na kmitání pod lidmi.
      const rozhodloKmitani = pricinaKmitanim !== null && vysledek.spadlo === 0 && vysledek.prejelo === vysledek.ucastniku && (vysledek.komfort?.prekroceno ?? null) !== null;
      // Průhyb mostovky nad mezí úrovně, pokud se most neporušil ještě dřív.
      const rozhodlPruhyb = prohnuto !== null && (prvni === null || prvni.cas >= (prohnuto.prekroceno ?? 0));
      // Most, který si lehl na zem (nejčastěji podpěrou bez kotvy svedenou do údolí): to je
      // příčina, kmitání na terénu a sjetí z podpory jsou až její následek. Mostovku za koncem
      // trasy jmenuje věta ze shrnutí (`vysledek.opreno.zaBrehem`).
      const opreniPruhu = vysledek.opreno && !rekloMezeru && mostovkaZaBrehem(b.navrh, uroven) === null;
      if (vetaMezery) pricina = prvniVeta(vetaMezery);
      else if (pricinaPohybu) pricina = prvniVeta(pricinaPohybu);
      else if (rozhodlPruhyb && prohnuto) {
        pricina = t("vysledek.kratce.pruhyb", { mm: celeCislo(Math.round(1000 * prohnuto.nejvetsi)), mez: celeCislo(Math.round(1000 * prohnuto.mez)) });
        if (maLana && (vysledek.pruvesVKlidu ?? 0) > prohnuto.mez && b.dopnutoMarne === null) pricina = `${pricina} ${t("vysledek.kratce.nedopnuto")}`;
      } else if (opreniPruhu) {
        const opreni = opreniBehu(b);
        const veta = t(opreni === null ? "vysledek.kratce.opreno" : opreni.noha ? "vysledek.kratce.opreno.noha" : "vysledek.kratce.opreno.misto");
        pricina = [veta, radaKOpreni()].filter((v) => v !== "").join(" ");
        if (opreni) b.oznacenyStycnik = opreni.stycnik;
      } else if (rozhodloKmitani) {
        pricina = pricinaKmitanim;
        if (houpani) b.oznacenyStycnik = houpani.stycnik;
      } else if (prvni?.druh === "poruseni") {
        pricina = t("vysledek.kratce.prvni", { prut: prvni.prut + 1, zpusob: t(nazevZpusobu(prvni.zpusob)) });
        // Nedopnutá lana jsou příčina, o které má hráč vědět hned, ne až v podrobnostech.
        // Po dopnutí, které nepomohlo, by ta rada hráče vodila v kruhu.
        if (maLana && (vysledek.pruvesVKlidu ?? 0) > 0.1 && b.dopnutoMarne === null) pricina = `${pricina} ${t("vysledek.kratce.nedopnuto")}`;
        // Jinak co s prutem udělat, pokud to hned pod pruhem neříká rada po opakovaném nezdaru
        // (lano přetržené napínákem má vlastní větu v podrobnostech).
        else if (!radaPodPruhem && !pretrzenoNapinakem(b, prvni)) {
          const kratce = kratkaRadaKPoruseni(prvni.zpusob, b.navrh, prvni.prut);
          if (kratce !== "") pricina = `${pricina} ${kratce}`;
        }
        // Prut, o kterém pruh mluví, je na výkresu označený.
        if (b.oznaceny === null) {
          b.oznaceny = prvni.prut;
          obnovAnalyzu();
        }
      } else if (pricinaKmitanim) {
        pricina = pricinaKmitanim;
        if (houpani) b.oznacenyStycnik = houpani.stycnik;
      } else if (prvni?.druh === "sjeti") {
        // Konec mostu sjel z posuvné podpory: která to byla (kroužek) a co s tím.
        pricina = [t("vysledek.kratce.sjeti"), radaKSjeti()].filter((v) => v !== "").join(" ");
        b.oznacenyStycnik = prvni.stycnik;
      } else if (dalsi) pricina = prvniVeta(dalsi);
      else if (vetaLodi) pricina = vetaLodi;
    }
    // Za větu o provozu a příčinu patří to, co hráč čeká nejvíc: jak dopadla výzva z odkazu,
    // a u cizího mostu, že se mu nezapočítal.
    // V pískovišti s vlastním cílem (rozpočet, klidnější most) patří k výhře i to, že ho most splnil.
    const castiCile: string[] = [];
    if (sandbox && vysledek.pruchod && !jePokus) {
      if (sandbox.rozpocet !== null) castiCile.push(t("sandbox.cil.rozpocet", { castka: koruny(sandbox.rozpocet) }));
      if (sandbox.komfort < 3 && vysledek.komfort) castiCile.push(t("sandbox.cil.komfort", { mez: cislo(MEZE_KOMFORTU[sandbox.komfort - 1]!, 1) }));
    }
    // Mez kmitání se měří jen pod lidmi: na mostě, po kterém nikdo nešel, se cíl nevyhodnotí
    // (není ani splněný, ani nesplněný) a výsledek to řekne.
    const bezLidi = sandbox !== null && sandbox.komfort < 3 && !vysledek.komfort && vysledek.pruchod && !jePokus;
    const vetaCile =
      castiCile.length > 0
        ? t("sandbox.cil.splnen", { cil: castiCile.join(t("sandbox.cil.a")) }) + (bezLidi ? ` ${t("sandbox.cil.bezLidi")}` : "")
        : bezLidi
          ? t("sandbox.cil.bezLidi")
          : null;
    const maCil = sandbox !== null && (sandbox.rozpocet !== null || sandbox.komfort < 3) && !jePokus;
    document.body.dataset.cilSandboxu = !maCil ? "" : castiCile.length > 0 ? "splnen" : bezLidi ? "nemereno" : "nesplnen";
    // Havarijní komise: uzavřený případ, nebo připomenutí, že tohle byl ještě spadlý most.
    let vetaKomise: string | null = null;
    if (havarie && !jePokus) {
      if (b.pripadUzavren) vetaKomise = vetaUzavreni(b.pripadUzavren.zmen);
      else if (!vysledek.pruchod && stavOpravy(havarie, b.navrh).zmeny.length === 0) vetaKomise = t("komise.vysledek.puvodni", { nejvic: NEJVIC_ZMEN_OPRAVY });
      // Most přejeli, ale něco na něm povolilo: komise takovou opravu neuzná a řekne proč.
      else if (vysledek.pruchod && !vysledek.neporuseny) vetaKomise = t("komise.vysledek.poruseno");
    }
    document.body.dataset.pripadUzavren = b.pripadUzavren ? String(b.pripadUzavren.zmen) : "";
    const poleNalezu = udaj("vysledek-nalez");
    const klicNalezu = `havarie.${uroven.id}.nalez`;
    poleNalezu.hidden = !(b.pripadUzavren && jeKlicTextu(klicNalezu));
    if (!poleNalezu.hidden && jeKlicTextu(klicNalezu)) textSPojmy(poleNalezu, t("komise.nalez", { nalez: t(klicNalezu) }));
    // Kampaň dokončená touhle zkouškou: řekne to i věta, ne jen popisek tlačítka.
    const vetaDokonceni = b.kampanDokoncena && !jePokus ? t("vysledek.kampanDokoncena.veta") : null;
    const dovetekPruhu = b.host && !jePokus ? t("sdileni.vysledek.host") : (vetaKomise ?? vetaCile ?? vetaDokonceni ?? vetaVyzvyOdkazu);
    // Úvod pruhu o provozu kratší než ve shrnutí („Z 36 lidí nepřešel nikdo.“): celé znění je
    // v podrobnostech. Neříká „spadli všichni“: výsledek přichází pár sekund po pádu mostu a lidé,
    // kteří na most ještě nevešli, stojí na obrázku na břehu.
    const jenLide = b.ucastnici.length > 0 && b.ucastnici.every((u) => jeClovek(u.druh));
    const uvodPruhu =
      !jePokus && !vysledek.rozpad && jenLide && vysledek.spadlo > 0
        ? vysledek.spadlo === vysledek.ucastniku
          ? t("vysledek.kratce.spadli", { pocet: vysledek.ucastniku })
          : t("vysledek.kratce.cast", { prejelo: vysledek.prejelo, pocet: vysledek.ucastniku, spadlo: vysledek.spadlo })
        : // Most, který nanečisto obstál bez porušení: že všichni přešli, říká věta „Most drží…“ sama.
          drzi && !jePokus && vysledek.neporuseny
          ? ""
          : (vety[0] ?? "");
    // Most, který neobstál a je i nad rozpočtem: jen běžná věta o příčině. O rozpočtu pruh mlčí
    // (má už tak co říct): ukazatel ceny v liště svítí dál a celé to říkají podrobnosti.
    const vetaVPruhu = [uvodPruhu, pricina, dovetekPruhu].filter((cast) => cast !== null && cast !== "").join(" ");
    udaj("vysledek-veta").textContent = vetaVPruhu;
    // Pruh má na větu dva řádky; co se nevejde, je celé v bublině i v podrobnostech.
    udaj("vysledek-veta").title = vetaVPruhu;
    const pruhMedaili = udaj("vysledek-medaile-pruh");
    pruhMedaili.hidden = jePokus || mimoSoutez;
    // Most prošel, ale je dražší než inženýrský rozpočet: u rozpočtové medaile je vidět, pod kolik musí.
    const cilRozpoctu =
      vysledek.pruchod && !vysledek.medaile.rozpocet && uroven.inzenyrskyRozpocet !== null && vysledek.cena > uroven.inzenyrskyRozpocet
        ? t("medaile.rozpocet.cil", { castka: koruny(uroven.inzenyrskyRozpocet) })
        : null;
    if (!pruhMedaili.hidden) vypisMedailePruhu(pruhMedaili, uroven, vysledek.medaile, rekord?.medaile, cilRozpoctu);
    // Hlavní tlačítko: po výhře Další úroveň, po prohře Upravit most (i v úrovni, která už je projitá),
    // po zkoušce nanečisto, kterou most obstál, Zlevnit (když je co).
    const hlavniJeDalsi = !odkaz.hidden && (vysledek.pruchod || jePokus);
    odkaz.classList.toggle("tlacitko--hlavni", hlavniJeDalsi);
    const tlacitkoUspory = prvek('[data-akce="zlevnit"]', HTMLElement);
    tlacitkoUspory.hidden = uspora === null;
    if (uspora) {
      // Stejné tlačítko jako v hlášení při stavbě: výměna mostovky jmenuje prvek, zlevnění ne.
      const akce = akceUspory(uspora, "vysledek");
      tlacitkoUspory.textContent = akce.text;
      tlacitkoUspory.title = akce.popis ?? "";
      tlacitkoUspory.dataset.druh = uspora.druh;
      if (!b.nabidkaZapsana) {
        b.nabidkaZapsana = true;
        zapisNabidku(uspora, "vysledek");
      }
    }
    tlacitkoUspory.classList.toggle("tlacitko--hlavni", uspora !== null && !hlavniJeDalsi);
    prvek('[data-akce="upravit"]', HTMLElement).classList.toggle("tlacitko--hlavni", !hlavniJeDalsi && !jePokus && uspora === null);
    const razitko = udaj("verdikt");
    // Zkouška nanečisto, kterou most obstál, razítko nemá: schválený není a zamítnout není co.
    const sVerdiktem = !jePokus && !vysledek.rozpad && !drzi;
    razitko.dataset.stav = vysledek.pruchod ? "obstal" : "neobstal";
    razitko.replaceChildren(t(vysledek.pruchod ? "verdikt.schvaleno" : "verdikt.zamitnuto"));
    const podpis = document.createElement("small");
    podpis.textContent = t("verdikt.podpis", { list: uroven.id, datum: datum(new Date()) });
    razitko.append(podpis);
    razitko.dataset.ukazat = String(sVerdiktem);
    document.body.dataset.pricina = pricina ?? "";
    // Podruhé po sobě stejný nezdar: rada přímo v pruhu, ne až v podrobnostech. Potřetí v návštěvě
    // k ní (nebo místo ní) první krok nápovědy. Pokus nemá ani jedno.
    const rada = jePokus ? "" : ukazRadu(b);
    const nahled = !jePokus && ukazNahled(b);
    // Na telefonu je u náhledu rada navíc (její celé znění je v podrobnostech): pruh nesmí zakrýt most.
    panelVysledku.dataset.nahled = nahled ? "ano" : "ne";
    if (jePokus) {
      udaj("vysledek-rada").hidden = true;
      udaj("vysledek-nahled").hidden = true;
    }
    // Věta ze záběru nad výkresem říká totéž co výsledek; pod pruhem by jen překážela.
    skryjHlaseni();
    sbalVysledek(true);
    ukazPanelVysledku(true);
    // Skica náhledu se kreslí podle velikosti plátna v pruhu: až je pruh vidět.
    if (nahled) napoveda?.nahled(prvek('[data-udaj="vysledek-nahled-skica"]', HTMLCanvasElement));
    // Pruh s radou je vyšší: prut, o kterém mluví, pod ním nesmí zmizet (ani na telefonu,
    // kde jinak pohled po výsledku stojí: rada se nezavírá jako podrobnosti). Totéž místo,
    // o kterém pruh mluví (podpora, místo na zemi, styčník).
    if (rada !== "" || nahled || (b.oznacenyStycnik ?? null) !== null) odkryjOznacenyPrut(true);
    obnovDotazeniVPruhu(b);
  }

  // ---- Okno se zadáním úrovně ----

  function naplnZadani(): void {
    udaj("zadani-list").textContent = havarie
      ? t("komise.pripad", { cislo: cisloPripadu(uroven.id) })
      : t(uroven.zkouskova ? "zadani.zkouska" : "zadani.uroven", { id: uroven.id });
    udaj("zadani-zkouska").hidden = !uroven.zkouskova;
    udaj("zadani-nazev").textContent = nazevUrovne(uroven);
    const klic = `zadani.${uroven.id}`;
    if (havarie) {
      // Spis případu: co se stalo, a pravidla opravy. Nález komise je vidět až po uzavření.
      const spis = `havarie.${uroven.id}.spis`;
      const nalez = `havarie.${uroven.id}.nalez`;
      // Pravidla jmenují jen změny, které paleta případu dovoluje udělat.
      const druhyZmen = [t("komise.zadani.zmeny")];
      if (uroven.povolenePrvky.includes("pist")) druhyZmen.push(t("komise.zadani.zmeny.nastaveni.pist"));
      if (uroven.povolenePrvky.includes("tlumic")) druhyZmen.push(t("komise.zadani.zmeny.nastaveni.tlumic"));
      if (uroven.povoleneSvary) druhyZmen.push(t("komise.zmena.svar"));
      if (uroven.pohyb) druhyZmen.push(t("komise.zmena.zamek"));
      if (uroven.nejvetsiZavazi > 0) druhyZmen.push(t("komise.zmena.zavazi"));
      if (uroven.nejvetsiTlumic > 0) druhyZmen.push(t("komise.zmena.tlumic"));
      const maLana = uroven.povolenePrvky.some((id) => KATALOG[id].druh === "lano");
      const presun = uroven.nejvetsiTlumic > 0 ? t("komise.zadani.presun.tlumic") : uroven.nejvetsiZavazi > 0 ? t("komise.zadani.presun") : "";
      const pravidla = t("komise.zadani.pravidla", { nejvic: NEJVIC_ZMEN_OPRAVY, zmeny: druhyZmen.join(", "), napinaky: maLana ? t("komise.zadani.napinaky") : "", presun });
      textSPojmy(udaj("zadani-text"), `${jeKlicTextu(spis) ? t(spis) : ""} ${pravidla}`);
      const uzavreny = uloziste.havarie[uroven.id] !== undefined && jeKlicTextu(nalez);
      udaj("zadani-vice").hidden = !uzavreny;
      textSPojmy(udaj("zadani-vice"), uzavreny && jeKlicTextu(nalez) ? t("komise.nalez", { nalez: t(nalez) }) : "");
    } else {
      textSPojmy(udaj("zadani-text"), jeKlicTextu(klic) ? t(klic) : "");
      // Zadání jsou dvě věty; vysvětlení a souvislosti jsou pod „Více“ (sbalené).
      const vice = `${klic}.vice`;
      udaj("zadani-vice").hidden = !jeKlicTextu(vice);
      textSPojmy(udaj("zadani-vice"), jeKlicTextu(vice) ? t(vice) : "");
    }

    const polozka = (text: string): HTMLLIElement => {
      const uzel = document.createElement("li");
      uzel.textContent = text;
      return uzel;
    };
    const provoz = uroven.jizdniRad.map((p) => polozka(zapisJizdy(p, true)));
    // Nerovná vozovka a kolej se styky patří k provozu: říkají, o kolik víc vozidla most zatíží.
    if (uroven.nerovnost !== "zadna") {
      if (uroven.jizdniRad.some((p) => !jeClovek(p.druh) && !jeKolejove(p.druh))) provoz.push(polozka(t(`zadani.vozovka.${uroven.nerovnost}`)));
      if (uroven.jizdniRad.some((p) => jeKolejove(p.druh))) provoz.push(polozka(t(`zadani.kolej.${uroven.nerovnost}`)));
    }
    // Zvedání mostu a lodě patří do děje zkoušky stejně jako auta.
    if (uroven.pohyb) {
      provoz.push(polozka(t("zadani.pohyb", { zvednout: cislo(uroven.pohyb.zvednout, 0), sklopit: cislo(uroven.pohyb.sklopit, 0) })));
    }
    for (const lod of uroven.lode) {
      provoz.push(
        polozka(
          t("zadani.lod", {
            cas: cislo(lod.cas, 0),
            trvani: cislo(lod.trvani, 0),
            vyska: cislo(lod.vyska, 0),
            sirka: cislo(lod.xMax - lod.xMin, 0),
          }),
        ),
      );
    }
    udaj("zadani-provoz").replaceChildren(...(provoz.length > 0 ? provoz : [polozka(t("zadani.provoz.zadny"))]));

    const stavba = uroven.povolenePrvky
      .filter((id) => KATALOG[id].hotovo)
      .map((id) => polozka(t("zadani.stavba.prvek", { prvek: nazevPrvku(id), cena: zapisCenyPrvku(id) })));
    if (uroven.nejvetsiZavazi > 0) {
      stavba.push(
        polozka(t("zadani.stavba.zavazi", { zaKg: koruny(CENA_ZAVAZI), kg: cislo(uroven.nejvetsiZavazi, 0) })),
      );
    }
    if (uroven.nejvetsiTlumic >= LADENY_TLUMIC.nejmensiHmota) {
      stavba.push(
        polozka(
          t("zadani.stavba.ladeny", {
            zaKus: koruny(LADENY_TLUMIC.cenaZaKus),
            zaKg: koruny(LADENY_TLUMIC.cenaZaKg),
            kg: cislo(uroven.nejvetsiTlumic, 0),
          }),
        ),
      );
    }
    if (smiLana) stavba.push(polozka(t("zadani.stavba.napinak")));
    if (uroven.povoleneSvary) stavba.push(polozka(t("zadani.stavba.svar", { zaPrut: koruny(CENA_SVARU) })));
    if (uroven.pohyb) stavba.push(polozka(t("zadani.stavba.zamek", { zaKus: koruny(ZAMEK.cena) })));
    if (uroven.budic) stavba.push(polozka(t("zadani.stavba.budic")));
    // Souhrn počítá všechno, z čeho se staví: nosné prvky i přídavky (svar, závaží, tlumič, zámek).
    const polozekStavby = stavba.length;
    if (uroven.rozpocet !== null) {
      stavba.push(polozka(t("zadani.stavba.rozpocet", { castka: koruny(uroven.rozpocet) })));
    }
    udaj("zadani-stavba").replaceChildren(...stavba);
    udaj("zadani-stavba-souhrn").textContent =
      uroven.rozpocet !== null ? t("zadani.stavba.souhrn", { prvku: polozekStavby, castka: koruny(uroven.rozpocet) }) : "";

    // Souvislost se skutečnými mosty a ukázka toho, co úroveň učí.
    const skutecnost = `skutecnost.${uroven.id}`;
    const poleSkutecnosti = udaj("zadani-skutecnost");
    poleSkutecnosti.hidden = !jeKlicTextu(skutecnost);
    if (jeKlicTextu(skutecnost)) poleSkutecnosti.textContent = t("zadani.skutecnost", { text: t(skutecnost) });
    // „Více o úloze“ má smysl, jen když pod ním něco je (u případu komise nález po uzavření).
    udaj("zadani-vice-obal").hidden = udaj("zadani-vice").hidden && !jeKlicTextu(skutecnost);
    // Návod k ovládání patří jen k úplně první úrovni (sbalený jako ostatní části).
    udaj("zadani-ovladani-obal").hidden = uroven.id !== kampan[0]?.id;
    // Na dotykové obrazovce se nekreslí myší a mezerník tam není.
    if (window.matchMedia?.("(pointer: coarse)").matches) udaj("zadani-ovladani").textContent = t("zadani.ovladani.dotyk");

    const zadaniUkazky = ukazkaUrovne(uroven);
    const oddil = udaj("ukazka");
    oddil.hidden = zadaniUkazky === null;
    // Okno bez ukázky je užší: krátký text by se jinak roztáhl přes šířku dvou výkresů.
    oknoZadani.dataset.ukazka = zadaniUkazky === null ? "ne" : "ano";
    if (zadaniUkazky) {
      for (const cast of ["a", "b", "popis"] as const) {
        const klicUkazky = `ukazka.${uroven.id}.${cast}`;
        const textUkazky = jeKlicTextu(klicUkazky) ? t(klicUkazky) : "";
        // Popisky panelů jsou krátké; pojmy se vysvětlují v popisu pod nimi.
        if (cast === "popis") textSPojmy(udaj("ukazka-popis"), textUkazky);
        else udaj(`ukazka-${cast}`).textContent = textUkazky;
      }
      ukazka = new Ukazka(oddil, zadaniUkazky);
    }
  }

  function otevriZadani(): void {
    if (oknoZadani.open) return;
    zadaniOtevrenoV = Date.now();
    vypisMedaile(udaj("zadani-medaile"), uroven, rekord?.medaile ?? BEZ_MEDAILI);
    // Sbalené medaile ukazují aspoň znaky (◇ chybí, ◆ získaná); podmínky jsou po rozbalení.
    const znackyZadani = znackyMedaili(uroven, rekord?.medaile ?? BEZ_MEDAILI);
    udaj("zadani-medaile-souhrn").textContent = znackyZadani.znaky;
    udaj("zadani-medaile-souhrn").setAttribute("aria-label", znackyZadani.popis);
    // Výzvy o efektivitu, jen kde je úroveň má. Zadání říká, oč se hraje (zlato); stupně
    // bronz a stříbro ukáže až výsledek zkoušky. Devět čísel najednou by tu jen mátlo.
    for (const uzel of oknoZadani.querySelectorAll<HTMLElement>('[data-cast="zadani-vyzvy"]')) uzel.hidden = prahy === null;
    if (prahy) {
      udaj("zadani-vyzvy").replaceChildren(
        ...DRUHY_VYZEV.map((druh) => {
          const uzel = document.createElement("li");
          uzel.textContent = t(`vyzvy.zadani.${druh}`, { zlato: zapisVyzvy(druh, prahy[druh][2]) });
          uzel.dataset.vyzva = druh;
          return uzel;
        }),
      );
    }
    // Sbalené části zadání se při každém otevření zavřou: okno má ukázat jen úkol.
    for (const cast of oknoZadani.querySelectorAll<HTMLDetailsElement>("details.okno__vice")) cast.open = false;
    oknoZadani.showModal();
    // Okno se otevírá odshora, i když je vyšší než obrazovka; mezerník a Enter ho zavřou.
    prvek('#okno-zadani button[value="zavrit"]', HTMLButtonElement).focus({ preventScroll: true });
    oknoZadani.scrollTop = 0;
    ukazka?.spust();
  }

  // ---- Sdílení mostu odkazem: odkaz, zpráva, obrázek, most z odkazu a výzva o cenu ----

  const oknoSdileni = prvek("#okno-sdileni", HTMLDialogElement);
  const poleOdkazu = prvek("#sdileni-odkaz", HTMLInputElement);
  const poleZpravy = prvek("#sdileni-zprava", HTMLTextAreaElement);
  const platnoObrazku = udaj("sdileni-obrazek") as HTMLCanvasElement;

  /** Výzva z uloženého kódu mostu; null, když kód chybí, nejde přečíst nebo patří jiné úrovni. */
  function vyzvaZKodu(kod: string | null): { kod: string; cena: number } | null {
    if (kod === null) return null;
    try {
      const navrh = rozkodujMost(kod);
      return navrh.uroven === uroven.id ? { kod, cena: cenaNavrhu(navrh) } : null;
    } catch {
      return null;
    }
  }

  /**
   * Prošel tenhle most běžnou zkouškou bez porušení? Podle zkoušky v téhle návštěvě (i po
   * brnknutí nebo zkoušce do zlomu, které výsledek nepřepisují), jinak podle paměti prošlých
   * mostů; null, když se neví. Zkouška, jejíž přehrávání ještě běží, se nepočítá: okno sdílení
   * ani pruh hosta nesmějí výsledek prozradit dřív než hra.
   */
  function overeni(navrh: NavrhMostu): boolean | null {
    if (beh && !beh.pokus && beh.navrh === navrh && !beh.vysledekUkazan) return null;
    const tady = zkouseneMosty.get(navrhNaText(navrh));
    if (tady !== undefined) return tady;
    return sandbox === null && uloziste.prosel(uroven.id, otiskNavrhu(navrh)) ? true : null;
  }

  /** Pruh nad výkresem pro most z odkazu a rámeček výzvy v paletě. */
  /** Věta o uzavření případu podle počtu změn (jedna změna má vlastní tvar). */
  function vetaUzavreni(zmen: number): string {
    return t(zmen === 1 ? "komise.vysledek.uzavreno.jedna" : "komise.vysledek.uzavreno", { zmen });
  }

  /** Jak se změna jmenuje v pruhu: nastavení prutu podle toho, čemu patří (zdvih pístu, tlumič). */
  function jmenoZmeny(zmena: ZmenaMostu): string {
    if (zmena.druh === "nastaveni") {
      const prvekPrutu = editor.navrh.pruty.find((p) => p.id === zmena.prut)?.prvek;
      if (prvekPrutu === "pist") return t("komise.zmena.nastaveni.pist");
      if (prvekPrutu === "tlumic") return t("komise.zmena.nastaveni.tlumic");
    }
    return t(`komise.zmena.${zmena.druh}`);
  }

  /** Pruh Havarijní komise nad výkresem: kolik změn oprava má a které to jsou. */
  function obnovKomisi(): void {
    if (!havarie) return;
    const { zmeny } = stavOpravy(havarie, editor.navrh);
    const pruh = udaj("komise");
    pruh.hidden = false;
    pruh.dataset.stav = zmeny.length === 0 ? "puvodni" : zmeny.length > NEJVIC_ZMEN_OPRAVY ? "moc" : "v-mezich";
    document.body.dataset.zmen = String(zmeny.length);
    // Stejné změny se vypíšou jednou s počtem („2× přidaný prut“).
    const pocty = new Map<string, number>();
    for (const zmena of zmeny) {
      const jmeno = jmenoZmeny(zmena);
      pocty.set(jmeno, (pocty.get(jmeno) ?? 0) + 1);
    }
    const seznam = [...pocty].map(([jmeno, kolik]) => (kolik > 1 ? `${kolik}× ` : "") + jmeno).join(", ");
    const uzavreno = uloziste.havarie[uroven.id];
    udaj("komise-text").textContent = [
      t("komise.pruh", { cislo: cisloPripadu(uroven.id), nazev: nazevUrovne(uroven) }),
      zmeny.length === 0 ? t("komise.pruh.puvodni", { nejvic: NEJVIC_ZMEN_OPRAVY }) : t("komise.pruh.zmeny", { zmen: zmeny.length, nejvic: NEJVIC_ZMEN_OPRAVY, seznam }),
      uzavreno !== undefined ? vetaUzavreni(uzavreno) : "",
    ]
      .filter((cast) => cast !== "")
      .join(" ");
    const vratit = prvek('[data-akce="komise-puvodni"]', HTMLButtonElement);
    vratit.setAttribute("aria-disabled", String(zmeny.length === 0));
    // Při zkoušce pruh zůstává (plátno nesmí změnit výšku), jen se z něj nedá nic spustit.
    for (const tlacitko of pruh.querySelectorAll("button")) tlacitko.disabled = rezim !== "stavba";
  }

  function obnovSdileni(): void {
    obnovKomisi();
    const pruh = udaj("host");
    pruh.hidden = host === null;
    document.body.dataset.host = host ? "ano" : "ne";
    prvek('[data-akce="host-ulozit"]', HTMLButtonElement).hidden = sandbox === null;
    if (host && sandbox) {
      // Scénář z odkazu: nic se nepřekonává, jde jen o to, kam s ním.
      const maVlastni = (ulozenyMost()?.pruty.length ?? 0) > 0;
      udaj("host-text").textContent = t(editor.navrh !== host.navrh ? "dilna.host.text.upraveny" : "dilna.host.text", {
        cena: koruny(cenaNavrhu(editor.navrh)),
        dovetek: t(maVlastni ? "dilna.host.dovetek.vlastni" : "dilna.host.dovetek.zadny"),
      });
      pruh.dataset.stav = editor.navrh !== host.navrh ? "upraveny" : "nezkouseny";
      prvek('[data-akce="host-nechat"]', HTMLButtonElement).textContent = t("dilna.host.otevrit");
      prvek('[data-akce="host-zpet"]', HTMLButtonElement).textContent = t("dilna.host.zpet");
      prvek('[data-akce="host-prekonat"]', HTMLButtonElement).hidden = true;
      for (const tlacitko of pruh.querySelectorAll("button")) tlacitko.disabled = rezim !== "stavba";
    } else if (host) {
      const cena = koruny(cenaNavrhu(editor.navrh));
      const prosel = overeni(host.navrh);
      const klic =
        editor.navrh !== host.navrh
          ? "sdileni.host.text.upraveny"
          : prosel === null
            ? "sdileni.host.text"
            : prosel
              ? "sdileni.host.text.prosel"
              : "sdileni.host.text.neprosel";
      // Kdo vlastní most nemá, nemá co ztratit: věta i tlačítka to říkají rovnou.
      const maVlastni = (ulozenyMost()?.pruty.length ?? 0) > 0;
      udaj("host-text").textContent = t(klic, { cena, dovetek: t(maVlastni ? "sdileni.host.dovetek.vlastni" : "sdileni.host.dovetek.zadny") });
      pruh.dataset.stav = klic.split(".").at(-1) === "text" ? "nezkouseny" : klic.split(".").at(-1)!;
      prvek('[data-akce="host-nechat"]', HTMLButtonElement).textContent = t(maVlastni ? "sdileni.host.nahradit" : "sdileni.host.nechat");
      prvek('[data-akce="host-zpet"]', HTMLButtonElement).textContent = t(maVlastni ? "sdileni.host.zpet" : "sdileni.host.prazdny");
      // Výzva, kterou už hráč přijal, se nepřijímá podruhé (nahlédnutí na soupeřův most).
      prvek('[data-akce="host-prekonat"]', HTMLButtonElement).hidden = vyzvaOdkazu?.kod === host.kod;
      // Při zkoušce pruh zůstává (plátno nesmí změnit výšku), jen se z něj nedá nic spustit.
      for (const tlacitko of pruh.querySelectorAll("button")) tlacitko.disabled = rezim !== "stavba";
    }
    const ramecek = udaj("vyzva-odkazu");
    ramecek.hidden = vyzvaOdkazu === null || host !== null;
    if (vyzvaOdkazu) {
      const cena = cenaNavrhu(editor.navrh);
      const { stav, rozdil } = stavVyzvyOdkazu(cena, vyzvaOdkazu.cena, editor.navrh.pruty.length > 0);
      ramecek.dataset.cil = String(Math.round(vyzvaOdkazu.cena));
      // Levnější most vyhrává, až když projde zkouškou bez porušení; do té doby jen „vede“.
      const vyhral = stav === "vyhra" && overeni(editor.navrh) === true;
      ramecek.dataset.stav = vyhral ? "vyhra" : stav === "vyhra" ? "vede" : "ceka";
      udaj("vyzva-odkazu-text").textContent = vyhral
        ? t("sdileni.vyzva.text.vyhra", { cena: koruny(vyzvaOdkazu.cena), rozdil: koruny(rozdil) })
        : stav === "vyhra"
          ? t("sdileni.vyzva.text.vede", { cena: koruny(vyzvaOdkazu.cena), rozdil: koruny(rozdil) })
          : t("sdileni.vyzva.text", { cena: koruny(vyzvaOdkazu.cena) });
    }
  }

  /** Vlastní most hráče v téhle úrovni, jak je uložený (most z odkazu se neukládá). */
  function ulozenyMost(): NavrhMostu | undefined {
    return uloziste.navrh(uroven.id);
  }

  /** Adresa bez kódu mostu: po rozhodnutí o mostě z odkazu by ho nové načtení otevřelo znovu. */
  function uklidAdresu(): void {
    try {
      const adresa = new URL(window.location.href);
      if (!adresa.searchParams.has(PARAMETR_MOSTU)) return;
      adresa.searchParams.delete(PARAMETR_MOSTU);
      adresa.searchParams.set("uroven", uroven.id);
      window.history.replaceState(null, "", adresa);
    } catch {
      // Adresu nejde přepsat (soubor z disku, vložený rámec): hra běží dál.
    }
  }

  /**
   * Hráč se rozhodl, co s mostem z odkazu: postavit levnější (vrátí se jeho most a cena
   * soupeřova se stane výzvou), nechat si ho (začne se ukládat jako jeho), nebo ho zavřít.
   */
  function ukonciHosta(jak: "prekonat" | "nechat" | "zpet"): void {
    if (!host || rezim !== "stavba") return;
    const byl = host;
    // Překonávat jde jen most, který u hráče prošel zkouškou bez porušení: stejné pravidlo
    // platí pro jeho vlastní most. Výzva proti mostu, který neprojde (nebo proti pravidlům
    // úrovně), by nešla vyhrát, nebo by se vyhrála zadarmo.
    const prosel = overeni(byl.navrh);
    if (jak === "prekonat" && prosel !== true) {
      ukazHlaseni(t(prosel === false ? "sdileni.vyzva.neprosel" : "sdileni.vyzva.nezkouseny"), "info", true);
      zapis("ovladani", { co: "sdileny-most", jak: "prekonat-odmitnuto", zkouseny: prosel !== null });
      return;
    }
    const upraveny = editor.navrh !== byl.navrh;
    const cizi = editor.navrh;
    const vlastni = ulozenyMost();
    const melVlastni = (vlastni?.pruty.length ?? 0) > 0;
    const drivejsiVyzva = vyzvaOdkazu;
    host = null;
    zapis("ovladani", { co: "sdileny-most", jak, upraveny });
    // Výkres se vrátí hráči: s historií kroků, pokud na cizí most jen nahlížel ze své stavby.
    if (byl.odlozeno) editor.vrat(byl.odlozeno);
    else editor.vymen(vlastni ?? prazdnyNavrh(uroven.id));
    // Kdo si most nechá, nebo ho chce překonat, přijímá jeho cenu jako výzvu (jen když prošel):
    // i zlevnění kamarádova mostu je způsob, jak ho překonat.
    const prijmout = prosel === true && jak !== "zpet";
    if (prijmout && vyzvaOdkazu?.kod !== byl.kod) {
      vyzvaOdkazu = { kod: byl.kod, cena: cenaNavrhu(byl.navrh) };
      uloziste.nastavVyzvuOdkazu(uroven.id, byl.kod);
    }
    // Nahrazení je krok jako každý jiný: Zpět vrátí most, který hráč měl.
    if (jak === "nechat") editor.nahrad(cizi);
    uklidAdresu();
    obnovStavbu();
    platno.prekresli();
    canvas.focus();
    if (jak === "prekonat") {
      const nahradila = drivejsiVyzva !== null && drivejsiVyzva.kod !== byl.kod;
      ukazHlaseni(t(nahradila ? "sdileni.vyzva.prijata.nahradila" : "sdileni.vyzva.prijata", { cena: koruny(cenaNavrhu(byl.navrh)) }), "info", true);
    } else if (jak === "nechat") {
      const klic = prijmout ? (melVlastni ? "sdileni.nechano.vyzva.zpet" : "sdileni.nechano.vyzva") : melVlastni ? "sdileni.nechano.zpet" : "sdileni.nechano";
      ukazHlaseni(t(klic, { cena: koruny(cenaNavrhu(byl.navrh)) }), "info", true);
    }
  }

  /**
   * Na návštěvě ve scénáři má hráč vlastní pískoviště uložené stranou. Než ho něco přepíše
   * (otevření scénáře ve svém pískovišti, otevření práce z dílny), jeho rozestavěný most se
   * uloží do dílny. Vrací false, když to nejde (plná dílna, plná paměť prohlížeče): volající
   * pak nic nepřepisuje. Že se zápis povedl, se čte zpátky z paměti: úložiště chybu zápisu
   * spolkne, a most by zmizel bez stopy.
   */
  function schovejVlastniDoDilny(): boolean {
    const vlastni = ulozenyMost();
    if (!vlastni || vlastni.pruty.length === 0) return true;
    let kod: string | null = null;
    try {
      kod = zakodujMost(vlastni);
    } catch {
      kod = null;
    }
    if (kod === null) return false;
    const mojeUdoli = uloziste.sandbox;
    const jeVDilne = (): boolean => uloziste.dilna.prace.some((p) => jeStejnaPrace(p, mojeUdoli, kod));
    if (jeVDilne()) return true;
    const dilna = uloziste.dilna;
    const ulozeni = ulozPraci(dilna, volnyNazevPrace(dilna, t("dilna.nazev.rozestaveny")), mojeUdoli, vlastni, Date.now());
    if (ulozeni.stav !== "ulozeno") return false;
    uloziste.dilna = ulozeni.dilna;
    if (!jeVDilne()) return false;
    // Stránka se teď načte znovu s jiným mostem na stole: kam se poděl ten jeho, řekne hra po načtení.
    odlozHlaseni(t("dilna.host.schovano", { nazev: ulozeni.dilna.prace[0]!.nazev }));
    return true;
  }

  /**
   * Hráč se rozhodl, co se scénářem z odkazu (pískoviště): uložit ho do dílny, otevřít ho ve
   * svém pískovišti (jeho rozestavěný most se nejdřív sám uloží do dílny), nebo se vrátit.
   */
  function ukonciScenar(jak: "ulozit" | "nechat" | "zpet"): void {
    if (!host || !sandbox || rezim !== "stavba") return;
    const dilna = uloziste.dilna;
    if (jak === "ulozit") {
      // Tentýž scénář podruhé druhou práci nezakládá.
      let kodScenare: string | null = null;
      try {
        kodScenare = zakodujMost(editor.navrh);
      } catch {
        kodScenare = null;
      }
      const stejna = kodScenare === null ? undefined : dilna.prace.find((p) => jeStejnaPrace(p, sandbox, kodScenare));
      if (stejna) {
        ukazHlaseni(t("dilna.host.uzJe", { nazev: stejna.nazev }), "info", true);
        return;
      }
      const vysledek = ulozPraci(dilna, volnyNazevPrace(dilna, t("dilna.nazev.zOdkazu")), sandbox, editor.navrh, Date.now());
      zapis("dilna", { co: "scenar-ulozit", stav: vysledek.stav, praci: vysledek.dilna.prace.length });
      if (vysledek.stav !== "ulozeno" && vysledek.stav !== "prepsano") {
        ukazHlaseni(t(vysledek.stav === "plno" ? "dilna.ulozit.plno" : "dilna.ulozit.velky", { nejvic: celeCislo(NEJVIC_PRACI) }), "varovani", true);
        return;
      }
      uloziste.dilna = vysledek.dilna;
      // Zápis se čte zpátky: plná paměť prohlížeče by jinak dala „uloženo“ bez uložení.
      const ulozena = vysledek.dilna.prace[0]!;
      if (!uloziste.dilna.prace.some((p) => p.nazev === ulozena.nazev && p.kod === ulozena.kod)) {
        ukazHlaseni(t("dilna.ulozit.nejde"), "varovani", true);
        return;
      }
      ukazHlaseni(t("dilna.host.ulozeno", { nazev: ulozena.nazev }), "info", true);
      return;
    }
    if (jak === "nechat") {
      // Rozestavěný most hráče nesmí zmizet bez stopy: co není v dílně, tam se uloží samo.
      if (!schovejVlastniDoDilny()) {
        ukazHlaseni(t("dilna.host.neniKam"), "varovani", true);
        zapis("dilna", { co: "scenar-otevrit", stav: "neni-kam" });
        return;
      }
      zapis("dilna", { co: "scenar-otevrit", stav: "ok", upraveny: editor.navrh !== host.navrh });
      const scenar = editor.navrh;
      host = null;
      uloziste.sandbox = sandbox;
      uloziste.ulozNavrh(scenar);
    } else {
      zapis("dilna", { co: "scenar-zpet" });
    }
    // Pískoviště hráče se načte znovu ze své paměti; bez paměti prohlížeče by se scénář ztratil,
    // takže tam zůstane na adrese.
    if (uloziste.trvale || jak === "zpet") window.location.search = "?sandbox";
    else obnovStavbu();
  }

  /** Ukáže znovu soupeřův most z přijaté výzvy; vlastní most zůstává uložený. */
  function ukazSouperuvMost(): void {
    if (!vyzvaOdkazu || host || rezim !== "stavba") return;
    try {
      const navrh = rozkodujMost(vyzvaOdkazu.kod);
      // Host se nastaví dřív, než se most vymění: výměna by jinak cizí most uložila jako hráčův.
      // Výkres hráče se odloží i s historií kroků: nahlédnutí na soupeře mu nesmí vzít Zpět.
      host = { kod: vyzvaOdkazu.kod, navrh, odlozeno: editor.odloz() };
      zapis("ovladani", { co: "vyzva-odkazu", jak: "ukazat" });
      editor.vymen(navrh);
      obnovStavbu();
      platno.prekresli();
    } catch {
      zrusVyzvuOdkazu();
    }
  }

  function zrusVyzvuOdkazu(): void {
    if (!vyzvaOdkazu) return;
    vyzvaOdkazu = null;
    uloziste.nastavVyzvuOdkazu(uroven.id, null);
    zapis("ovladani", { co: "vyzva-odkazu", jak: "zrusena" });
    obnovSdileni();
  }

  /** Je `navrh` tentýž most jako ten v kódu? Most, který kód zapsat neumí, jím není. */
  function jeMostZKodu(navrh: NavrhMostu, kod: string): boolean {
    try {
      return zakodujMost(navrh) === kod;
    } catch {
      return false;
    }
  }

  /**
   * Věta výsledku o výzvě z odkazu: jen u běžné zkoušky vlastního mostu v kampani, když nějaká
   * výzva je. Vrací krátkou větu do pruhu výsledku (výhru a prohru má hráč vidět hned, ne až
   * v podrobnostech), nebo null.
   */
  function vypisVyzvuOdkazu(b: Beh, vysledek: VysledekZkousky): string | null {
    const pole = udaj("vysledek-vyzva-odkazu");
    // Soupeřův vlastní most se sám se sebou neměří a host zkouší cizí most, ne svůj.
    const meri = vyzvaOdkazu !== null && !b.pokus && !b.host && sandbox === null && !vysledek.rozpad && !jeMostZKodu(b.navrh, vyzvaOdkazu.kod);
    pole.hidden = !meri;
    if (!meri || !vyzvaOdkazu) {
      delete pole.dataset.stav;
      return null;
    }
    const { stav, rozdil } = stavVyzvyOdkazu(vysledek.cena, vyzvaOdkazu.cena, vysledek.pruchod && vysledek.neporuseny);
    const data = { cena: koruny(vysledek.cena), cil: koruny(vyzvaOdkazu.cena), rozdil: koruny(rozdil) };
    pole.dataset.stav = stav;
    pole.textContent = t(`sdileni.vysledek.${stav}`, data);
    return stav === "nepocita" ? null : t(`sdileni.vysledek.kratce.${stav}`, data);
  }

  /** Text zprávy k odkazu: podle toho, jestli most prošel a jestli jím hráč překonal výzvu. */
  function zpravaKeSdileni(navrh: NavrhMostu, adresa: string): string {
    const cena = cenaNavrhu(navrh);
    const data = { uroven: nazevUrovne(uroven), cena: koruny(cena), odkaz: adresa };
    // Cizí most se neposílá jako „můj“.
    if (host) return t("sdileni.zprava.cizi", data);
    const prosel = overeni(navrh);
    if (prosel === true && vyzvaOdkazu) {
      const { stav, rozdil } = stavVyzvyOdkazu(cena, vyzvaOdkazu.cena, true);
      if (stav === "vyhra") return t("sdileni.zprava.odveta", { ...data, rozdil: koruny(rozdil) });
    }
    return t(prosel === true ? "sdileni.zprava.prosel" : prosel === false ? "sdileni.zprava.neprosel" : "sdileni.zprava.jiny", data);
  }

  /** Nakreslí obrázek mostu ke stažení do plátna v okně sdílení. */
  function nakresliObrazekKeSdileni(navrh: NavrhMostu): void {
    platnoObrazku.width = SIRKA_OBRAZKU;
    platnoObrazku.height = VYSKA_OBRAZKU;
    const ctx = platnoObrazku.getContext("2d", { alpha: false });
    if (!ctx) return;
    // Výsledek až po konci přehrávání: obrázek nesmí prozradit medaile dřív než hra.
    const vysledek = beh?.vysledekUkazan ? platnaObalka() : null;
    const udaje = [t("sdileni.obrazek.cena", { cena: koruny(cenaNavrhu(navrh)) }), t("sdileni.obrazek.hmotnost", { hmotnost: hmotnost(hmotnostNavrhu(navrh, uroven)) })];
    // Medaile jen u mostu, který zkouškou právě prošel: jinak by obrázek sliboval, co nikdo neověřil.
    if (vysledek?.pruchod) udaje.push(t("sdileni.obrazek.medaile", { znaky: znackyMedaili(uroven, vysledek.medaile).znaky }));
    else if (overeni(navrh) === false) udaje.push(t("sdileni.obrazek.neprosel"));
    nakresliObrazekMostu(
      ctx,
      uroven,
      navrh,
      { hra: t("sdileni.obrazek.hra"), uroven: `${uroven.id} · ${nazevUrovne(uroven)}`, udaje, adresa: window.location.host },
      obalkaStavby()?.map((o) => ({ vyuziti: o.vyuziti, tah: o.zpusob === ZPUSOB_TAH })) ?? null,
    );
  }

  function otevriSdileni(): void {
    if (sandbox !== null) return;
    const navrh = beh && rezim === "zkouska" ? beh.navrh : editor.navrh;
    if (navrh.pruty.length === 0) {
      ukazHlaseni(t("sdileni.prazdny"), "info", true);
      return;
    }
    // Most, který se do odkazu nevejde (stovky prutů), dostane jen obrázek: hra nesmí dát
    // odkaz, který sama odmítne jako poškozený.
    const sOdkazem = vejdeSeDoOdkazu(navrh);
    const adresa = sOdkazem ? odkazNaMost(window.location.origin + window.location.pathname, navrh) : "";
    const prosel = overeni(navrh);
    // Velký most okno posílá na Export, který je v první kapitole pod „Více“.
    if (!sOdkazem) rozbalViceSamo();
    udaj("sdileni-popis").textContent = t(
      !sOdkazem ? "sdileni.popis.velky" : host ? "sdileni.popis.cizi" : prosel === null ? "sdileni.popis.nezkouseny" : prosel ? "sdileni.popis.prosel" : "sdileni.popis.neprosel",
    );
    poleOdkazu.value = adresa;
    poleZpravy.value = sOdkazem ? zpravaKeSdileni(navrh, adresa) : "";
    for (const pole of oknoSdileni.querySelectorAll<HTMLElement>(".sdileni__pole")) pole.hidden = !sOdkazem;
    for (const akce of ["sdileni-odkaz", "sdileni-zprava"]) prvek(`[data-akce="${akce}"]`, HTMLButtonElement).hidden = !sOdkazem;
    udaj("sdileni-hlaseni").textContent = "";
    prvek('[data-akce="sdileni-system"]', HTMLButtonElement).hidden = !sOdkazem || typeof navigator.share !== "function";
    nakresliObrazekKeSdileni(navrh);
    oknoSdileni.dataset.delka = String(adresa.length);
    // Co zbylo z minulého otevření, neplatí.
    delete oknoSdileni.dataset.zkopirovano;
    delete oknoSdileni.dataset.stazeno;
    zapis("ovladani", { co: "sdileni", jak: "okno", prutu: navrh.pruty.length, zkouseny: prosel !== null, prosel: prosel === true, host: host !== null });
    oknoSdileni.showModal();
    if (sOdkazem) {
      // Označený celý, ale vidět má být začátek (adresa hry), ne změť znaků na konci.
      poleOdkazu.focus();
      poleOdkazu.setSelectionRange(0, adresa.length, "backward");
      poleOdkazu.scrollLeft = 0;
    }
  }

  async function zkopirujKeSdileni(pole: HTMLInputElement | HTMLTextAreaElement, jak: "odkaz" | "zprava"): Promise<void> {
    let zkopirovano = false;
    try {
      await navigator.clipboard.writeText(pole.value);
      zkopirovano = true;
    } catch {
      pole.focus();
      pole.select();
    }
    udaj("sdileni-hlaseni").textContent = t(zkopirovano ? `sdileni.zkopirovano.${jak}` : "okno.nezkopirovano");
    oknoSdileni.dataset.zkopirovano = zkopirovano ? jak : "ne";
    zapis("ovladani", { co: "sdileni", jak, zkopirovano });
  }

  async function sdilejSystemem(): Promise<void> {
    const data: ShareData = { title: t("sdileni.obrazek.hra"), text: poleZpravy.value.replace(poleOdkazu.value, "").trim(), url: poleOdkazu.value };
    try {
      // Kde to systém umí, jde s odkazem i obrázek výkresu.
      const blob = await new Promise<Blob | null>((hotovo) => platnoObrazku.toBlob(hotovo, "image/png"));
      const soubor = blob ? new File([blob], `mostmistr-${uroven.id}.png`, { type: "image/png" }) : null;
      const sObrazkem = soubor !== null && typeof navigator.canShare === "function" && navigator.canShare({ ...data, files: [soubor] });
      await navigator.share(sObrazkem ? { ...data, files: [soubor] } : data);
      zapis("ovladani", { co: "sdileni", jak: "system", obrazek: sObrazkem });
    } catch {
      // Hráč sdílení zavřel, nebo ho prohlížeč nedovolil: odkaz i zpráva zůstávají v okně.
    }
  }

  function stahniObrazek(): void {
    platnoObrazku.toBlob((blob) => {
      if (!blob) {
        udaj("sdileni-hlaseni").textContent = t("sdileni.obrazek.nejde");
        oknoSdileni.dataset.stazeno = "ne";
        return;
      }
      const adresa = URL.createObjectURL(blob);
      const odkazKeStazeni = document.createElement("a");
      odkazKeStazeni.href = adresa;
      odkazKeStazeni.download = `mostmistr-${uroven.id}.png`;
      odkazKeStazeni.click();
      window.setTimeout(() => URL.revokeObjectURL(adresa), 10_000);
      udaj("sdileni-hlaseni").textContent = t("sdileni.stazeno");
      oknoSdileni.dataset.stazeno = String(blob.size);
      zapis("ovladani", { co: "sdileni", jak: "obrazek" });
    }, "image/png");
  }

  // ---- Okno s textem: export, import a diagnostika ----

  function otevriOkno(druh: "export" | "import" | "diagnostika", text: string): void {
    udaj("okno-nadpis").textContent = t(`okno.${druh}.nadpis`);
    udaj("okno-popis").textContent = t(`okno.${druh}.popis`);
    udaj("okno-hlaseni").textContent = "";
    obsahOkna.value = text;
    obsahOkna.readOnly = druh !== "import";
    prvek('[data-akce="okno-kopirovat"]', HTMLButtonElement).hidden = druh === "import";
    prvek('[data-akce="okno-nacist"]', HTMLButtonElement).hidden = druh !== "import";
    okno.dataset.druh = druh;
    okno.showModal();
    if (druh === "import") obsahOkna.focus();
    else obsahOkna.select();
  }

  async function zkopirujObsahOkna(): Promise<void> {
    let zkopirovano = false;
    try {
      await navigator.clipboard.writeText(obsahOkna.value);
      zkopirovano = true;
    } catch {
      obsahOkna.select();
    }
    udaj("okno-hlaseni").textContent = t(zkopirovano ? "okno.zkopirovano" : "okno.nezkopirovano");
  }

  function nactiMostZOkna(): void {
    let navrh: NavrhMostu;
    try {
      // Import přečte i odkaz na most (celý, jeho konec, nebo jen kód): kdo dostal odkaz
      // zprávou, nemusí ho otevírat v prohlížeči.
      const kod = kodMostuVTextu(obsahOkna.value);
      navrh = kod !== null ? rozkodujMost(kod) : navrhZTextu(obsahOkna.value.trim());
    } catch (chyba) {
      // Most z novější verze hry má vlastní větu. Věty kontroly dat jsou jen česky: v jiném
      // jazyce hra řekne jen to, že text není most.
      udaj("okno-hlaseni").textContent =
        chyba instanceof ChybaDat && chyba.kod === "novejsi-verze"
          ? t("okno.import.novejsi")
          : chyba instanceof ChybaDat && chyba.kod === "odkaz-poskozeny"
            ? t("sdileni.chyba.poskozeny")
          : aktualniJazyk() !== "cs"
            ? t("okno.import.neniMost")
            : t("okno.import.chyba", { duvod: (chyba instanceof Error ? chyba.message : String(chyba)).replace(/^navrh[:.]\s?/, "") });
      return;
    }
    if (navrh.uroven !== uroven.id) {
      udaj("okno-hlaseni").textContent = t("okno.import.jinaUroven", { uroven: navrh.uroven });
      return;
    }
    okno.close();
    editor.nahrad(navrh);
    // Pozornost patří výkresu: mezerník má spustit zkoušku, ne znovu otevřít Import.
    canvas.focus();
    const prekazka = prekazkyZkousky(editor.navrh, uroven)[0];
    if (prekazka) hlasPrekazku(prekazka.druh, "import");
    // Most dražší než rozpočet zkoušet jde (nanečisto); hlášení řekne o kolik a co nabízí.
    else if (jeNadRozpoctem(editor.navrh)) hlasNadRozpoctem("import");
  }

  function textDiagnostiky(): string {
    const radky = [
      `Mostmistr ${__VERZE_HRY__} · ${__OTISK_SESTAVENI__} · fyzika v${VERZE_FYZIKY}`,
      `Úroveň: ${uroven.id} ${uroven.nazev}`,
      `Prohlížeč: ${navigator.userAgent}`,
      `Most: ${navrhNaText(beh?.navrh ?? editor.navrh)}`,
    ];
    if (beh?.vysledek) {
      radky.push(`Výsledek: ${JSON.stringify(beh.vysledek)}`);
      radky.push(`Události: ${JSON.stringify(beh.udalosti)}`);
    }
    return radky.join("\n");
  }

  // ---- Propojení s ovládáním ----

  pripojOvladani(canvas, {
    posun: (dx, dy) => zmenPohled(posunO(kamera, dx, dy)),
    sipka: (dx, dy) => posunVyberSipkou(dx, dy),
    zoom: zoomuj,
    zoomNaStred: zoomujNaStred,
    celyVykres: ukazCelyVykres,
    kurzor: (misto) => {
      mistoKurzoru = misto;
      obnovPohled();
    },
    gesto: () => zapisPokus("gesto"),
    leve: {
      stisk: (misto, klavesy) => {
        if (rezim === "zkouska") {
          klikniVeZkousce(misto);
          return;
        }
        if (nastroj === "brnknuti" || nastroj === "budic") {
          const id = editor.stycnikU(obrazNaSvet(kamera, platno.rozmer, misto));
          const poradi = id === null ? -1 : editor.navrh.stycniky.findIndex((st) => st.id === id);
          if (nastroj === "budic") {
            if (poradi >= 0) {
              skryjHlaseni();
              spustBudic(poradi);
            }
            return;
          }
          brnk = poradi >= 0 ? { stycnik: poradi, od: misto, k: misto } : null;
          return;
        }
        if (jePridavek(nastroj)) {
          povesPridavek(nastroj, obrazNaSvet(kamera, platno.rozmer, misto), misto);
          obnovPohled();
          return;
        }
        skryjHlaseni();
        tahPrstem = klavesy.dotyk;
        editor.stiskni(obrazNaSvet(kamera, platno.rozmer, misto), {
          pridat: klavesy.shift,
          posouvat: klavesy.alt || nastroj === "vyber",
          bezKresleni: nastroj === "vyber",
          // Prstem se vybraný styčník nástrojem výběru chytá z dosahu cíle pro prst (44 px), ne jen pod hrotem.
          ...(klavesy.dotyk && nastroj === "vyber" ? { dosah: DOSAH_PRSTU / kamera.meritko } : {}),
          // Kliknutí na značku závaží nebo tlumiče (visí pod styčníkem) vybere jeho styčník.
          znacka: znackaZatezeU(editor.navrh, kamera, platno.rozmer, misto)?.stycnik ?? null,
        });
        obnovPohled();
      },
      tah: (misto) => {
        if (brnk) {
          brnk.k = misto;
          // Brnká se jen dolů: tah nahoru by jinak ukazoval „silou 0,0 kN“ a nic neudělal.
          const nahoru = brnk.k.y < brnk.od.y - 8;
          ukazHlaseni(nahoru ? t("brnknuti.nahoru") : t("brnknuti.tah", { sila: cislo(silaBrnknuti(brnk) / 1000, 1) }), "info", false);
          platno.prekresli();
          return;
        }
        if (rezim !== "stavba" || !editor.tah) return;
        editor.tahni(obrazNaSvet(kamera, platno.rozmer, misto), (tahPrstem ? DOSAH_PRSTU : DOSAH_KONCE_TAHU) / kamera.meritko);
        oznacNapojeni();
        hlasTah();
        obnovPohled();
      },
      pusteni: () => {
        if (brnk) {
          const pokus = { stycnik: brnk.stycnik, sila: silaBrnknuti(brnk) };
          brnk = null;
          if (pokus.sila >= NEJMENSI_BRNKNUTI) {
            skryjHlaseni();
            spustZkousku(pokus);
          } else {
            // Kliknutí bez tahu nebo tah nahoru: hra řekne, co udělat jinak.
            ukazHlaseni(t("brnknuti.slabe"), "info", true);
            platno.prekresli();
          }
          return;
        }
        if (rezim !== "stavba") return;
        // Bez rozdělaného tahu (kliknutí nástrojem přídavku) není co hlásit; důvod, proč
        // editor odmítl dřívější tah, by se jinak ukázal znovu.
        const tahl = editor.tah !== null;
        const kreslil = editor.tah?.druh === "prut";
        const ram = editor.tah?.druh === "obdelnik" ? editor.tah : null;
        const dovetek = editor.tah?.druh === "posun" ? dovetekPosunu(editor.tah, editor.tah.duvod) : "";
        // Mostovka přetažená za konec trasy skončila na kraji břehu: hráč má vědět proč, i když
        // z tahu nic nezbylo (mostovka tam už leží).
        const zkraceno = editor.tah?.druh === "prut" && editor.tah.zkraceno === true;
        const nadbytecny = zkracenyNadbytecne(editor.tah);
        const pokus = editor.tah;
        const zmeneno = editor.pust();
        // Tah, ze kterého nic nevzniklo: do deníku jen na začátku stavby (`zapisPokus`).
        if (!zmeneno && pokus && nastroj === "kresleni" && pokus.druh !== "posun") {
          const posunuto = Math.hypot(pokus.k.x - pokus.od.x, pokus.k.y - pokus.od.y);
          if (pokus.druh === "prut") zapisPokus(posunuto === 0 ? "tuknuti" : "tah", posunuto === 0 ? undefined : (editor.posledniDuvod ?? "jiny"));
          else if (editor.vybranePruty.size === 0 && editor.vybraneStycniky.size === 0) zapisPokus(posunuto >= 1 ? "tah" : "tuknuti", posunuto >= 1 ? "vyber" : undefined);
        }
        oznacNapojeni();
        if (zkraceno && (zmeneno || nadbytecny || !editor.posledniDuvod)) {
          ukazHlaseni(t("stavba.mostovkaZkracena"), "info", false);
        } else if (tahl && editor.posledniDuvod) {
          hlasOdmitnuti(editor.posledniDuvod, kreslil ? editor.prvek : null, dovetek);
        } else if (zmeneno && editor.posledniPosun?.zPodpory) {
          // Styčník odtažený z podpory: most se o ni přestal opírat a na výkresu to není vidět.
          ukazHlaseni(t("posun.zPodpory"), "varovani", false);
        } else if (ram && nastroj === "kresleni" && editor.posledniMimo === "na-prutu") {
          // Tah z těla prutu (ne ze styčníku) prut nezačne, jen vybírá: hráč se chtěl napojit
          // uprostřed prutu. Řekni proč; kde úroveň má pilíře, i to, že pilíř napojit jde.
          ukazHlaseni(t(uroven.povolenePrvky.some((id) => KATALOG[id].druh === "pilir") ? "stavba.zPrutu.pilir" : "stavba.zPrutu"), "info", true);
        } else if (
          ram &&
          nastroj === "kresleni" &&
          Math.hypot(ram.k.x - ram.od.x, ram.k.y - ram.od.y) >= 1 &&
          editor.vybranePruty.size === 0 &&
          editor.vybraneStycniky.size === 0
        ) {
          // Tah z volného místa je výběr rámečkem. Kdo má v ruce prvek a nic nevybral, chtěl
          // nejspíš kreslit: řekni mu, odkud se kreslí, místo aby se nestalo nic.
          ukazHlaseni(t("stavba.zPrazdna"), "info", true);
        }
        obnovStavbu();
      },
      zruseni: () => {
        brnk = null;
        editor.zrusTah();
        oznacNapojeni();
      },
      // Přídavky, budič a výběr prutu při zkoušce jednají hned stiskem: u dotyku až ťuknutím.
      okamzity: () => rezim === "zkouska" || nastroj === "budic" || jePridavek(nastroj),
    },
  });

  const priKliknuti = (akce: string, obsluha: () => void): void => {
    prvek(`[data-akce="${akce}"]`, HTMLElement).addEventListener("click", obsluha);
  };
  /**
   * Tlačítko, které při držení krok opakuje: po `PRODLEVA_DRZENI` ms každých `OPAKOVANI_DRZENI` ms.
   * Kliknutí (i klávesnicí) je jeden krok.
   */
  const priDrzeni = (akce: string, obsluha: (shift: boolean) => void): void => {
    const tlacitko = prvek(`[data-akce="${akce}"]`, HTMLElement);
    let cekani = 0;
    let opakovani = 0;
    let opakovano = false;
    const pust = (): void => {
      window.clearTimeout(cekani);
      window.clearInterval(opakovani);
      cekani = 0;
      opakovani = 0;
    };
    tlacitko.addEventListener("pointerdown", (udalost) => {
      if (udalost.button !== 0) return;
      pust();
      opakovano = false;
      const shift = udalost.shiftKey;
      cekani = window.setTimeout(() => {
        opakovani = window.setInterval(() => {
          opakovano = true;
          obsluha(shift);
        }, OPAKOVANI_DRZENI);
      }, PRODLEVA_DRZENI);
    });
    for (const konec of ["pointerup", "pointerleave", "pointercancel", "blur"] as const) tlacitko.addEventListener(konec, pust);
    tlacitko.addEventListener("click", (udalost) => {
      // Kliknutí po držení už krok neudělá: ten poslední udělalo opakování.
      if (opakovano) opakovano = false;
      else obsluha(udalost.shiftKey);
    });
  };
  priKliknuti("oddalit", () => zoomujNaStred(1 / KROK_ZOOMU_TLACITKEM));
  priKliknuti("priblizit", () => zoomujNaStred(KROK_ZOOMU_TLACITKEM));
  priKliknuti("cely-vykres", ukazCelyVykres);
  priKliknuti("zkouska", () => (rezim === "stavba" ? spustZkousku() : zpetKeStavbe()));
  priKliknuti("vyber", prepniVyber);
  // Nápověda: jen na úrovních, které mají referenční most.
  const tlacitkoNapovedy = prvek('[data-akce="napoveda"]', HTMLButtonElement);
  tlacitkoNapovedy.hidden = reseniUrovne === undefined;
  const reseniMedaili = sandbox ? undefined : RESENI[uroven.id];
  if (reseniUrovne && reseniMedaili) {
    napoveda = pripojNapovedu(reseniMedaili, uroven, {
      zmenaObrysu: () => platno.prekresli(),
      pouzita: (stupen, most) => {
        napovedaPouzita = true;
        delete tlacitkoNapovedy.dataset.tip;
        // Kdo nápovědu otevřel sám, tomu rada u výsledku v téže řadě nezdarů nic nevnucuje.
        pametRady = samHledal(pametRady);
        // `krok` drží význam, který zná souhrn pro správce (1 nápověda otevřená, 2 obrys);
        // `stupen` je krok nápovědy (1 princip, 2 materiál, 3 obrys) a `most`, ke kterému patří.
        zapis("napoveda", {
          krok: stupen === 3 ? 2 : 1,
          stupen,
          most,
          zkousek: zkousekVUrovni,
          sekund: sekundVUrovni(),
          projito: rekord?.medaile.pruchod === true,
          // Odkud hráč přišel: z palety, z rady po druhém stejném nezdaru, nebo z náhledu u výsledku.
          odkud: odkudNapovedy,
        });
      },
      projito: () => rekord?.medaile.pruchod === true,
    });
    tlacitkoNapovedy.addEventListener("click", () => {
      if (rezim !== "stavba") return;
      odkudNapovedy = "paleta";
      napoveda?.otevri();
    });
  }
  // Tlačítko u rady po druhém stejném nezdaru: zpátky ke stavbě a rovnou do nápovědy.
  priKliknuti("rada-napoveda", () => {
    const druh = beh?.rada?.druh ?? null;
    if (!napoveda || druh === null) return;
    zapis("rada.napoveda", { druh, zkousek: zkousekVUrovni });
    odkudNapovedy = "rada";
    zpetKeStavbe();
    napoveda.otevri();
  });
  // Tlačítko u náhledu nápovědy (třetí nezdar): první krok už hráč viděl, nápověda se otevře na dalším.
  priKliknuti("nahled-napoveda", () => {
    if (!napoveda) return;
    odkudNapovedy = "nahled";
    zpetKeStavbe();
    napoveda.otevri(2);
  });

  // Sandbox: okno s nastavením údolí a provozu. Nové nastavení se uloží a stránka se načte
  // znovu, protože se změnila celá úroveň; most zůstane, pokud se nezměnilo údolí.
  const tlacitkoSandboxu = prvek('[data-akce="sandbox"]', HTMLButtonElement);
  tlacitkoSandboxu.hidden = sandbox === null;
  // Háček pro styly a testy: v pískovišti se nesoutěží, medaile tam nejsou vidět.
  if (sandbox) document.body.dataset.sandbox = "ano";
  if (sandbox) {
    const oknoSandboxu = pripojSandbox(sandbox, {
      maMost: () => editor.navrh.pruty.length > 0,
      pouzij: (nove, smazatMost) => {
        zapis("sandbox.nastaveni", {
          rozpeti: nove.rozpeti,
          hloubka: nove.hloubka,
          druh: nove.druh,
          voda: nove.voda,
          zaklady: nove.zaklady,
          provoz: nove.provoz.map((p) => `${p.pocet}x${p.druh}`).join(","),
          zvedani: nove.zvedani ? nove.zvedani.kridla : 0,
          lod: nove.zvedani?.lod ?? 0,
          rozpocet: nove.rozpocet ?? 0,
          komfort: nove.komfort,
          smazanMost: smazatMost,
        });
        uloziste.sandbox = nove;
        if (smazatMost) {
          // Editor by při odchodu ze stránky starý most zase uložil: nejdřív ho vyprázdnit.
          editor.smazVse();
          uloziste.smazNavrh(uroven.id);
        }
        // Bez paměti prohlížeče by se po načtení vrátilo výchozí údolí: nastavení ponese adresa.
        if (uloziste.trvale) window.location.reload();
        else window.location.search = `?sandbox=${encodeURIComponent(sandboxNaText(nove))}`;
      },
    });
    tlacitkoSandboxu.addEventListener("click", () => {
      if (rezim !== "stavba") return;
      // Scénář z odkazu není pískoviště hráče: měnit ho jde, až si ho otevře ve svém.
      if (host) ukazHlaseni(t("dilna.host.nastaveni"), "info", true);
      else oknoSandboxu.otevri();
    });
    // Dílna: pojmenované práce (údolí s provozem a most), náhledy a odkaz na scénář.
    const stul = sandbox;
    const oknoDilny = pripojDilnu({
      uloziste,
      nastaveni: () => stul,
      navrh: () => editor.navrh,
      naNavsteve: () => host !== null,
      otevri: (prace) => {
        if (!uloziste.trvale) {
          // Bez paměti prohlížeče nese práci adresa: otevře se jako scénář z odkazu.
          window.location.href = odkazNaScenar(window.location.origin + window.location.pathname, prace.nastaveni, prace.kod);
          return true;
        }
        // Na návštěvě je vlastní pískoviště hráče uložené stranou a otevření práce ho přepíše:
        // jeho rozestavěný most se nejdřív uloží do dílny, jinak se nic neotevře.
        if (host !== null && !schovejVlastniDoDilny()) return false;
        // Od téhle chvíle se výkres neukládá: stůl patří otevírané práci.
        host = null;
        neukladat = true;
        uloziste.sandbox = prace.nastaveni;
        uloziste.ulozNavrh(rozkodujMost(prace.kod));
        window.location.search = "?sandbox";
        return true;
      },
      zapis: (data) => zapis("dilna", data),
    });
    // Hlášení odložené před načtením stránky (kam se uložil rozestavěný most).
    const odlozene = vyzvedniHlaseni();
    if (odlozene !== null && host === null) ukazHlaseni(odlozene, "info", false);
    const tlacitkoDilny = prvek('[data-akce="dilna"]', HTMLButtonElement);
    tlacitkoDilny.hidden = false;
    tlacitkoDilny.addEventListener("click", () => {
      if (rezim === "stavba") oknoDilny.otevri();
    });
  }
  priKliknuti("brnknout", prepniBrnknuti);
  priKliknuti("zlom", () => spustZkousku(undefined, undefined, true));
  priKliknuti("budic", prepniBudic);
  priKliknuti("budic-rozsah", () => {
    rytmusBudice = null;
    obnovStavbu();
  });
  for (const [akce, smer] of [["budic-min", -1], ["budic-plus", 1]] as const) {
    prvek(`[data-akce="${akce}"]`, HTMLElement).addEventListener("click", (udalost) => {
      // Se Shiftem po pěti krocích, tedy o 0,25 Hz.
      if (rezim === "stavba") zmenRytmusBudice(smer * (udalost.shiftKey ? 5 : 1));
    });
  }
  for (const [akce, smer] of [["zavazi-min", -1], ["zavazi-plus", 1]] as const) {
    priDrzeni(akce, (shift) => {
      // Se Shiftem po pěti krocích. Podržené tlačítko krok opakuje.
      if (rezim !== "stavba" || !editor.zmenZavazi(smer, shift ? 5 : 1)) return;
      const zavazi = editor.zavaziVyberu;
      if (zavazi !== null && zavazi > 0) posledniZavazi = zavazi;
      obnovStavbu();
      if (smer > 0) varujPredZavazimNaPodpore();
    });
  }
  priKliknuti("ladeny-prepnout", prepniLadenyTlumic);
  priKliknuti("ladeny-naladit", () => {
    const cil = cilLadeni();
    if (rezim === "stavba" && cil !== null) editor.naladTlumic(cil);
  });
  priKliknuti("ladeny-hmota-min", () => rezim === "stavba" && editor.zmenHmotuTlumice(-1));
  priKliknuti("ladeny-hmota-plus", () => rezim === "stavba" && editor.zmenHmotuTlumice(1));
  for (const [akce, smer] of [["ladeny-frekvence-min", -1], ["ladeny-frekvence-plus", 1]] as const) {
    prvek(`[data-akce="${akce}"]`, HTMLElement).addEventListener("click", (udalost) => {
      // Se Shiftem po čtyřech krocích, tedy o 0,2 Hz.
      if (rezim === "stavba") editor.zmenFrekvenciTlumice(smer * (udalost.shiftKey ? 4 : 1));
    });
  }
  for (const [akce, smer] of [["predpeti-min", -1], ["predpeti-plus", 1]] as const) {
    prvek(`[data-akce="${akce}"]`, HTMLElement).addEventListener("click", (udalost) => {
      // Se Shiftem po deseti krocích, tedy o centimetr.
      if (rezim === "stavba") editor.zmenPredpeti(smer * (udalost.shiftKey ? 10 : 1));
    });
  }
  priKliknuti("svar-prepnout", prepniSvar);
  priKliknuti("dopnout", dopniLana);
  priKliknuti("zamek-prepnout", prepniZamek);
  priKliknuti("zdvih-min", () => rezim === "stavba" && editor.zmenZdvih(-1));
  priKliknuti("zdvih-plus", () => rezim === "stavba" && editor.zmenZdvih(1));
  priKliknuti("tlumeni-min", () => rezim === "stavba" && editor.zmenTlumeni(-1));
  priKliknuti("tlumeni-plus", () => rezim === "stavba" && editor.zmenTlumeni(1));
  priKliknuti("vysledek-dotahnout", () => dotahniKBrehu("vysledek"));
  priKliknuti("smazat", smazVybrane);
  priKliknuti("zrcadlit", zrcadli);
  priKliknuti("paleta-vice", prepniVice);
  // Který nástroj schovaný pod „Více“ hráč použil (jen ve zkrácené paletě první kapitoly):
  // podle toho se pozná, jestli v základu palety něco chybí.
  paleta.addEventListener("click", (udalost) => {
    if (!jePaletaZkracena() || !(udalost.target instanceof Element)) return;
    const tlacitko = udalost.target.closest<HTMLElement>("button[data-akce]");
    if (!tlacitko || tlacitko === tlacitkoVice || tlacitko.closest("[data-vedlejsi]") === null) return;
    zapis("paleta.vedlejsi", { co: tlacitko.dataset.akce ?? "" });
  });
  priKliknuti("zpet", () => rezim === "stavba" && editor.zpet());
  priKliknuti("zpet-rychle", () => rezim === "stavba" && editor.zpet());
  priKliknuti("smazat-rychle", smazVybrane);
  priKliknuti("znovu", () => rezim === "stavba" && editor.znovu());
  priKliknuti("smazat-vse", () => {
    if (rezim !== "stavba" || editor.navrh.pruty.length === 0) return;
    editor.smazVse();
    // Jedním kliknutím zmizí celý most: hráč se má dozvědět, že ho vrátí Zpět (potvrzovací
    // okno by zdržovalo každého, kdo začíná znovu schválně).
    if (editor.navrh.pruty.length === 0) ukazHlaseni(t("hlaseni.smazanoVse"), "info", true);
  });
  priKliknuti("export", () => {
    zapis("ovladani", { co: "export" });
    otevriOkno("export", navrhNaText(editor.navrh));
  });
  priKliknuti("import", () => rezim === "stavba" && otevriOkno("import", ""));
  // Sdílet jde z palety i z podrobností výsledku.
  for (const tlacitko of document.querySelectorAll<HTMLElement>('[data-akce="sdilet"]')) tlacitko.addEventListener("click", otevriSdileni);
  // Žebříček úrovně: jen v kampani (pískoviště, komise ani zkušební úroveň mimo kampaň ho nemají).
  // Zapsat jde most na výkresu, pokud s ním hráč v téhle návštěvě prošel bez porušení.
  const tlacitkaZebricku = document.querySelectorAll<HTMLElement>('[data-akce="zebricek"]');
  if (!mimoSoutez && kampan.some((u) => u.id === uroven.id)) {
    const oknoZebricku = pripojZebricek({
      uroven: uroven.id,
      nazev: nazevUrovne(uroven),
      uloziste,
      kZapisu: () => {
        const nic = (duvod: DuvodBezZapisu): { bezna: null; zlom: null; duvod: DuvodBezZapisu } => ({ bezna: null, zlom: null, duvod });
        if (host) return nic("host");
        const navrh = editor.navrh;
        // Zkouška, jejíž přehrávání ještě běží, se nepočítá: okno nesmí výsledek prozradit dřív než hra.
        if (beh && !beh.pokus && beh.navrh === navrh && !beh.vysledekUkazan) return nic("nezkouseno");
        const klic = navrhNaText(navrh);
        const otisky = otiskyProZebricek.get(klic);
        // Zlom bez běžné zkoušky téže návštěvy se neposílá: server ho bez ověřené běžné nepřijme.
        if (otisky?.bezna === undefined) return nic(nezdaryProZebricek.get(klic) ?? "nezkouseno");
        // Most, který se nevejde do odkazu, se nevejde ani do zápisu (server čte stejný kód).
        if (!vejdeSeDoOdkazu(navrh)) return nic("velky");
        const kod = zakodujMost(navrh);
        return { bezna: { kod, otisk: otisky.bezna }, zlom: otisky.zlom === undefined ? null : { kod, otisk: otisky.zlom }, duvod: null };
      },
      zapis: (data) => zapis("zebricek", data),
    });
    for (const tlacitko of tlacitkaZebricku) {
      tlacitko.addEventListener("click", () => {
        // Okno žebříčku posílá na zkoušku Do zlomu: ta musí být v paletě vidět.
        rozbalViceSamo();
        oknoZebricku.otevri();
      });
    }
  } else {
    for (const tlacitko of tlacitkaZebricku) tlacitko.hidden = true;
  }
  priKliknuti("sdileni-odkaz", () => void zkopirujKeSdileni(poleOdkazu, "odkaz"));
  priKliknuti("sdileni-zprava", () => void zkopirujKeSdileni(poleZpravy, "zprava"));
  priKliknuti("sdileni-system", () => void sdilejSystemem());
  priKliknuti("sdileni-obrazek", stahniObrazek);
  priKliknuti("komise-spis", () => {
    if (rezim === "stavba") otevriZadani();
  });
  priKliknuti("komise-puvodni", () => {
    if (!havarie || rezim !== "stavba") return;
    if (stavOpravy(havarie, editor.navrh).zmeny.length === 0) {
      ukazHlaseni(t("komise.puvodni.uzJe"), "info", true);
      return;
    }
    // Krok jako každý jiný: Zpět vrátí rozdělanou opravu.
    editor.nahrad(havarie.most);
    zapis("havarie", { co: "puvodni" });
    obnovStavbu();
    platno.prekresli();
    ukazHlaseni(t("komise.puvodni.vraceno"), "info", true);
  });
  priKliknuti("host-prekonat", () => ukonciHosta("prekonat"));
  priKliknuti("host-nechat", () => (sandbox ? ukonciScenar("nechat") : ukonciHosta("nechat")));
  priKliknuti("host-zpet", () => (sandbox ? ukonciScenar("zpet") : ukonciHosta("zpet")));
  priKliknuti("host-ulozit", () => ukonciScenar("ulozit"));
  priKliknuti("vyzva-ukazat", ukazSouperuvMost);
  priKliknuti("vyzva-zrusit", zrusVyzvuOdkazu);
  priKliknuti("prehrat", prepniPrehravani);
  priKliknuti("na-konec", skocNaKonec);
  priKliknuti("krok-zpet", () => krokuj(-1));
  priKliknuti("krok-vpred", () => krokuj(1));
  priKliknuti("cisla", prepniCisla);
  priKliknuti("zvuk", prepniZvuk);
  priKliknuti("analyza", prepniAnalyzu);
  priKliknuti("analyza-zavrit", prepniAnalyzu);
  platnoKrivky.addEventListener("click", () => {
    // Svislé měřítko křivky se drží; kliknutí ho přizpůsobí tomu, co je vidět teď.
    stropKrivky = 0;
    obnovAnalyzu();
  });
  priKliknuti("zadani", otevriZadani);
  priKliknuti("zadani-cele", otevriZadani);
  // Legenda značek osy frekvencí: bubliny jednotlivých značek dotykem vyvolat nejdou.
  prvek('[data-akce="osa-legenda"]', HTMLElement).addEventListener("click", (udalost) => {
    const ukazano = ukazBublinu(udalost.currentTarget as HTMLElement, t("frekvence.legenda.nadpis"), t("frekvence.legenda"), "osa-legenda");
    // Prohlížeč bez popoveru: legenda aspoň do hlášení nad výkresem.
    if (!ukazano) ukazHlaseni(t("frekvence.legenda").replace(/\n/g, " "), "info", true);
    zapis("ovladani", { co: "osa-legenda" });
  });
  // Co si hráč rozklikl k přečtení: pojem v textu, celý slovníček, sbalené části zadání.
  document.addEventListener(UDALOST_SLOVNICKU, (udalost) => {
    const podrobnosti = (udalost as CustomEvent<{ co: "pojem" | "slovnicek"; pojem?: string }>).detail;
    const pojem = POJMY.find((p) => p === podrobnosti.pojem);
    zapis("ovladani", podrobnosti.co === "pojem" && pojem ? { co: "pojem", pojem } : { co: "slovnicek" });
  });
  for (const cast of oknoZadani.querySelectorAll<HTMLDetailsElement>("details.okno__vice")) {
    cast.addEventListener("toggle", () => {
      // Krátký kód části (zadani-medaile, zadani-provoz, zadani-stavba, zadani-vyzvy, zadani-vice, zadani-ovladani);
      // zavírání při otevření okna (`otevriZadani`) se nezapisuje, protože okno je v tu chvíli zavřené.
      if (cast.open && oknoZadani.open) zapis("ovladani", { co: "zadani-vice", cast: cast.dataset.cast ?? "" });
    });
  }
  oknoZadani.addEventListener("close", () => {
    zapis("zadani.zavreno", { sekund: Math.round((Date.now() - zadaniOtevrenoV) / 1000), ukazka: udaj("ukazka").dataset.stav ?? "zadna" });
  });
  priKliknuti("upravit", () => zpetKeStavbe());
  // Úspora z pruhu výsledku: zpátky ke stavbě a hned provést to, co tlačítko nabízelo.
  priKliknuti("zlevnit", () => {
    const nabidka = beh?.vysledek ? nabidkaUspory(beh.navrh, beh.vysledek) : null;
    zpetKeStavbe(false);
    if (nabidka?.druh === "mostovka") vymenMostovku("vysledek");
    else if (nabidka?.druh === "zlevneni") zlevniMost("vysledek");
  });
  const tlacitkoZaberu = prvek('[data-akce="zaber"]', HTMLButtonElement);
  /** Vypínač záběru říká svůj stav slovy: „Zpomalit pád“ znělo jako akce, ne jako volba. */
  tlacitkoZvetseni.addEventListener("click", () => {
    zvetseniZapnuto = !zvetseniZapnuto;
    uloziste.zvetseniPohybu = zvetseniZapnuto;
    zapis("ovladani", { co: "zvetseni", stav: zvetseniZapnuto });
    obnovZvetseni();
  });
  tlacitkoCekani.addEventListener("click", () => {
    cekaniZapnuto = !cekaniZapnuto;
    uloziste.zrychleniCekani = cekaniZapnuto;
    zapis("ovladani", { co: "cekani", stav: cekaniZapnuto });
    obnovCekani();
  });
  const obnovVypinacZaberu = (): void => {
    tlacitkoZaberu.setAttribute("aria-pressed", String(zaberZapnuty));
    tlacitkoZaberu.textContent = t(zaberZapnuty ? "zkouska.zaber.zap" : "zkouska.zaber.vyp");
  };
  obnovVypinacZaberu();
  tlacitkoZaberu.addEventListener("click", () => {
    zaberZapnuty = !zaberZapnuty;
    uloziste.zpomaleniPadu = zaberZapnuty;
    obnovVypinacZaberu();
    zapis("ovladani", { co: "zaber", stav: zaberZapnuty });
    // Vypnutí běžící záběr ukončí; záběr, který teprve čeká, se změní na tichý (jen věta).
    if (!zaberZapnuty && beh) {
      const cekal = beh.zaber.stav === "pripraven" && !beh.zaber.domov;
      zrusZaber();
      if (cekal) {
        beh.zaber = { stav: "hleda", vynuceno: false };
        delete document.body.dataset.zaber;
      }
    }
  });
  priKliknuti("vysledek-sbalit", () => {
    const sbalit = panelVysledku.dataset.sbaleno !== "ano";
    zapis("ovladani", { co: "vysledek", stav: !sbalit });
    // Kdo si podrobnosti (s celou větou o radě) přečetl sám, tomu se rada v pruhu nevnucuje.
    if (!sbalit) pametRady = samHledal(pametRady);
    sbalVysledek(sbalit);
  });
  priKliknuti("prehrat-poruseni", () => {
    zapis("ovladani", { co: "prehrat-poruseni" });
    prehrajPrvniPoruseni();
  });
  priKliknuti("prehrat-znovu", () => {
    if (!beh) return;
    ukazPanelVysledku(false);
    beh.vysledekUkazan = false;
    beh.oznaceny = null;
    skryjHlaseni();
    hledejZaber(beh, false);
    prehravani = { ...prehravani, cas: 0, bezi: true };
    obnovOsu();
  });
  priKliknuti("diagnostika", () => {
    zapis("ovladani", { co: "diagnostika" });
    otevriOkno("diagnostika", textDiagnostiky());
  });
  priKliknuti("okno-kopirovat", () => void zkopirujObsahOkna());
  priKliknuti("okno-nacist", nactiMostZOkna);

  for (const tlacitko of tlacitkaRychlosti) {
    tlacitko.addEventListener("click", () => {
      prehravani = { ...prehravani, rychlost: Number(tlacitko.dataset.rychlost) };
      obnovOsu();
    });
  }
  tahlo.addEventListener("input", () => skocNa(Number(tahlo.value)));
  // Popis značek: u myši pod ukazatelem, u prstu při ťuknutí na osu a při tažení táhla. Poslouchá
  // celá dráha osy (i s pruhem nad a pod táhlem), protože značky z táhla vyčnívají.
  const drahaOsy = prvek("#obrazovka-uroven .osa__drah", HTMLElement);
  drahaOsy.addEventListener("pointermove", ukazBublinuOsy);
  drahaOsy.addEventListener("pointerdown", ukazBublinuOsy);
  for (const konec of ["pointerleave", "pointerup", "pointercancel"] as const) {
    drahaOsy.addEventListener(konec, (udalost) => {
      window.clearTimeout(casovacBubliny);
      if (udalost.pointerType === "mouse") {
        // Myš nad osou zůstává a bublina s ní; zmizí, až ukazatel odjede.
        if (konec !== "pointerup") bublinaOsy.hidden = true;
        return;
      }
      // Prst po zvednutí nad osou nezůstává: bublina ještě chvíli počká, ať se dá přečíst.
      casovacBubliny = window.setTimeout(() => (bublinaOsy.hidden = true), DOBA_BUBLINY_PO_DOTYKU);
    });
  }

  // Po kliknutí myší na tlačítko se pozornost vrací na výkres, aby mezerník dál pouštěl
  // zkoušku a nemačkal znovu poslední tlačítko.
  // Jakékoli otevřené okno (text mostu, zadání, zpětná vazba) bere klávesy a kliknutí sobě.
  const otevreneOkno = (): boolean => document.querySelector("dialog[open]") !== null;
  prvek("#obrazovka-uroven", HTMLElement).addEventListener("click", (udalost) => {
    if (udalost.detail === 0 || otevreneOkno()) return;
    if (udalost.target instanceof Element && udalost.target.closest("button")) canvas.focus({ preventScroll: true });
  });

  window.addEventListener("keydown", (udalost) => {
    if (otevreneOkno() || jePsaciPole(udalost.target)) return;
    const stavi = rezim === "stavba";
    const klavesa = udalost.key.length === 1 ? udalost.key.toLowerCase() : udalost.key;

    if (udalost.ctrlKey || udalost.metaKey) {
      if (!stavi || udalost.altKey) return;
      if (klavesa === "z" && !udalost.shiftKey) editor.zpet();
      else if (klavesa === "y" || (klavesa === "z" && udalost.shiftKey)) editor.znovu();
      else if (klavesa === "a") editor.vyberVse();
      else return;
      udalost.preventDefault();
      return;
    }
    if (udalost.altKey) return;

    switch (klavesa) {
      case " ":
        // Na tlačítku a odkazu mezerník mačká je; zkoušku pouští jen jinde.
        if (udalost.target instanceof HTMLButtonElement || udalost.target instanceof HTMLAnchorElement) return;
        if (udalost.repeat) break;
        if (stavi) spustZkousku();
        else zpetKeStavbe();
        break;
      case "Escape":
        if (stavi) {
          editor.zrusVyber();
          editor.zrusTah();
          skryjHlaseni();
          // Věšení přídavků Escape ukončí; zůstane kreslení zvoleným prvkem.
          if (jePridavek(nastroj)) nastroj = "kresleni";
          obnovStavbu();
        } else if (!preskocZaber()) zpetKeStavbe();
        break;
      case "Delete":
      case "Backspace":
        smazVybrane();
        break;
      case "m":
        zrcadli();
        break;
      case "v":
        prepniVyber();
        break;
      case "b":
        prepniBrnknuti();
        break;
      case "p":
        prepniPrehravani();
        break;
      case "End":
        skocNaKonec();
        break;
      case ",":
        if (stavi) return;
        krokuj(-1);
        break;
      case ".":
        if (stavi) return;
        krokuj(1);
        break;
      case "c":
        prepniCisla();
        break;
      case "z":
        prepniZvuk();
        break;
      case "l":
        prepniLadenyTlumic();
        break;
      case "s":
        if (udalost.repeat) break;
        // Se zapnutým nástrojem Svar klávesa nástroj jen odloží; svar právě přidaný kliknutím nechá být.
        if (nastroj === "svar") prepniPridavek("svar");
        else prepniSvar();
        break;
      case "n":
        if (!udalost.repeat) dopniLana();
        break;
      case "a":
        prepniAnalyzu();
        break;
      case "u":
        prepniBudic();
        break;
      case "d":
        if (!udalost.repeat) spustZkousku(undefined, undefined, true);
        break;
      default: {
        const poradi = Number(klavesa) - 1;
        if (!Number.isInteger(poradi)) return;
        const id = uroven.povolenePrvky[poradi];
        const pridavek = pridavky[poradi - uroven.povolenePrvky.length];
        if (id) zvolPrvek(id);
        else if (pridavek) prepniPridavek(pridavek);
        else return;
      }
    }
    udalost.preventDefault();
  });

  // ---- Přehrávání ----

  const poleKmitani = udaj("kmitani");
  const legendaVyuziti = udaj("legenda-vyuziti");
  /**
   * Legenda říká, co barvy a čísla prutů při zkoušce ukazují: během děje okamžité využití,
   * na konci s výsledkem obálku celé zkoušky. Při stavbě jen „Využití“. Háček
   * `body[data-vyuziti-ukazuje]` (ted, obalka).
   */
  function oznacLegenduVyuziti(stav: "ted" | "obalka" | null): void {
    const text = t(stav === "ted" ? "legenda.vyuziti.ted" : stav === "obalka" ? "legenda.vyuziti.obalka" : "zkusebna.legenda.vyuziti");
    if (legendaVyuziti.textContent !== text) legendaVyuziti.textContent = text;
    if (stav === null) delete document.body.dataset.vyuzitiUkazuje;
    else if (document.body.dataset.vyuzitiUkazuje !== stav) document.body.dataset.vyuzitiUkazuje = stav;
  }
  const omezenyPohyb = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? { matches: false };
  let predchoziSnimekObrazu: number | null = null;
  function snimekObrazu(ted: number): void {
    const uplynulo = predchoziSnimekObrazu === null ? 0 : Math.min(0.1, (ted - predchoziSnimekObrazu) / 1000);
    predchoziSnimekObrazu = ted;
    // Zvýraznění vyměněných prutů doznívá (při omezeném pohybu svítí stejně a pak zmizí naráz);
    // končí časem, další úpravou mostu a zkouškou.
    if (vymenenePruty !== null) {
      if (rezim !== "stavba" || vymenenePruty.navrh !== editor.navrh || performance.now() - vymenenePruty.od >= DOBA_ZVYRAZNENI_VYMENY) zrusVymenene();
      else if (!omezenyPohyb.matches) platno.prekresli();
    }
    if (rezim === "zkouska" && beh) {
      const b = beh;
      if (prehravani.bezi) {
        // Dokud se počítá, lze přehrávat jen to, co už je v záznamu, a konec děje není znám.
        const spocitano = b.spocitanoVse ? b.trvani : b.zaznam.konec;
        // Kolem prvního porušení se čas zpomalí; zvolená rychlost zůstává, jaká je.
        pripravZaber(b);
        const zab = b.zaber.stav === "pripraven" && !b.zaber.tichy ? b.zaber : null;
        const mira = zab ? miraZpomaleni(prehravani.cas, zab.zaber.okamzik, zab.tempo) : 0;
        rychlostTed = zab && mira > 0 ? rychlostVZaberu(prehravani.rychlost, mira, zab.nejpomaleji) : prehravani.rychlost;
        // Klidné úseky se přehrají zrychleně (násobí zvolenou rychlost, nejvýš na strop); kolem záběru ne.
        // Kdo si přehrávání zpomalil, chce vidět každý krok: klidné úseky se zrychlují od 1× výš.
        const cekani = cekaniZapnuto && mira === 0 && prehravani.rychlost >= 1 ? klidnyUsek(klidneUsekyBehu(b), prehravani.cas) : null;
        if (cekani) rychlostTed = Math.max(rychlostTed, Math.min(HLUCHO.rychlost, rychlostTed * cekani.rychlost));
        const stavCekani = cekani ? String(cekani.rychlost) : "ne";
        if (document.body.dataset.cekani !== stavCekani) document.body.dataset.cekani = stavCekani;
        const posunuty = posunPrehravani({ ...prehravani, rychlost: rychlostTed }, uplynulo, spocitano, b.spocitanoVse ? b.trvani : Infinity);
        const novy = { ...posunuty, rychlost: prehravani.rychlost };
        // Zrychlený úsek nesmí přeskočit to, kvůli čemu končí. Konec zkoušky to není: úsek, který
        // sahá do konce záznamu, končí posledním snímkem, a ten bývá pár milisekund před koncem
        // děje. Kdyby se čas vracel i tam, přehrávání by se zastavilo těsně před výsledkem.
        if (cekani && novy.bezi && novy.cas > cekani.po) novy.cas = cekani.po;
        // Při rychlém přehrávání nebo trhaném obrazu by jeden snímek mohl začátek záběru
        // přeskočit a zlom by proběhl plnou rychlostí: přes začátek se nejde, jen na něj.
        if (zab && !zab.domov) {
          const zacatek = zacatekZaberu(zab.zaber.okamzik, zab.tempo);
          if (prehravani.cas < zacatek && novy.cas > zacatek + 1e-3) novy.cas = zacatek + 1e-3;
        }
        if (novy.cas !== prehravani.cas || novy.bezi !== prehravani.bezi) {
          prehravani = novy;
          vedZaber(b);
          ohlasKmitani(b);
          // Děj skončil dřív než záběr (porušení těsně před koncem): pohled se vrátí hned.
          if (!novy.bezi && b.spocitanoVse && novy.cas >= b.trvani - 1e-6) zrusZaber();
          obnovOsu();
        }
      } else if (document.body.dataset.cekani !== undefined && document.body.dataset.cekani !== "ne") {
        // Zastavené přehrávání nic nezrychluje.
        document.body.dataset.cekani = "ne";
      }
      if (posunZvetseni(b, uplynulo)) platno.prekresli();
      // Výsledek se ukazuje na konci přehrávání; když most neprošel a je jasné proč, už chvíli
      // po první poruše (pruh most nezakrývá a hráč nemusí čekat nad troskami do konce osy).
      if (b.vysledek && !b.vysledekUkazan && (prehravani.cas >= b.trvani - 1e-6 || jeRozhodnuto(b))) ukazVysledek(b, b.vysledek);
      if (!panelAnalyzy.hidden) nakresliPrubehy(b);
      // Zvuk: co v právě přehraném úseku záznamu zaznělo. Skok po ose je potichu.
      if (poslech) {
        const zvuky = poslech.posun(b, prehravani.cas);
        if (zvuky.length > 0) {
          // Zpomalené přehrávání zní hlouběji a pomaleji, zrychlené naopak.
          const tempo = Math.max(0.5, Math.min(1.5, Math.pow(prehravani.bezi ? rychlostTed : prehravani.rychlost, 0.3)));
          ozvuceni.zahraj(zvuky, (z) => panorama(z.x, z.y), tempo);
          obnovPoctyZvuku();
        }
        ozvuceni.valeni(prehravani.bezi ? poslech.valeni : 0, panorama(poslech.valeniX, 0));
      }
      // Okamžité kmitání mostovky v právě přehrávaném okamžiku.
      let text = "";
      if (b.budic && b.zaznam.stavV(prehravani.cas, snimek) !== null) {
        // Budič: v jakém rytmu právě bije a jak moc se pod ním mostovka houpe.
        text = t("legenda.budic", {
          f: cislo(frekvenceBudice(b.budic, prehravani.cas), 2),
          zrychleni: cislo(snimek.kmitani, 2),
        });
      } else if (b.zlom) {
        // Zkouška do zlomu: kolik zátěže na mostě právě leží. Čte se ze šipek záznamu (každá
        // nese zatížení na metr): zátěž neroste přesně s časem, při otevírání plastického
        // kloubu čeká a po prvním porušení zůstává ležet.
        let naMetr = 0;
        if (b.zaznam.stavV(prehravani.cas, snimek) !== null) {
          for (let i = 3; i < snimek.sily.length; i += 4) naMetr = Math.max(naMetr, Math.abs(snimek.sily[i]!));
        }
        let delka = 0;
        for (const trasa of uroven.trasy) delka += Math.abs(trasa.konec.x - trasa.zacatek.x);
        text = t("legenda.zlom", {
          naMetr: cislo(naMetr / 1000, 1),
          tun: cislo((naMetr * delka) / TIHOVE_ZRYCHLENI / 1000, 1),
        });
      } else if (maLidi && !b.pokus && b.zaznam.stavV(prehravani.cas, snimek) !== null) {
        // Do hodnocení se kmitání počítá, jen když po mostě jdou lidé: mostovka, kterou
        // rozhoupala dodávka, když už nikdo nejde, výsledek nezhorší, a legenda to řekne.
        // U klidné mostovky (a po porušení, kdy se už neměří) by poznámka jen rušila.
        const pocitaSe = snimek.kmitani < 0.05 || lideNaMosteVeSnimku(uroven, b.ucastnici, snimek.provoz, snimek.polohy);
        text = t(pocitaSe ? "legenda.kmitani" : "legenda.kmitani.prazdny", { zrychleni: cislo(snimek.kmitani, 2) });
      }
      if (poleKmitani.textContent !== text) poleKmitani.textContent = text;
      oznacLegenduVyuziti(obalkaNaKonci(b) ? "obalka" : "ted");
    } else {
      if (poleKmitani.textContent !== "") poleKmitani.textContent = "";
      oznacLegenduVyuziti(null);
      // Předváděný tvar kmitání se houpe, i když se na výkresu nic jiného neděje.
      if (tvarKmitani !== null && rezim === "stavba") platno.prekresli();
      // Tečka na duchovi prvního dílu běží, dokud vedení trvá; při omezeném pohybu stojí a není co překreslovat.
      else if (document.body.dataset.vedeni !== undefined && rezim === "stavba" && !omezenyPohyb.matches) platno.prekresli();
    }
    requestAnimationFrame(snimekObrazu);
  }
  requestAnimationFrame(snimekObrazu);

  // ---- Úvodní naplnění stránky ----

  vytvorPaletu();
  if (havarie) document.body.dataset.havarie = uroven.id;
  udaj("uroven").textContent = havarie ? `${t("komise.pripad", { cislo: cisloPripadu(uroven.id) })}  ${nazevUrovne(uroven)}` : `${uroven.id}  ${nazevUrovne(uroven)}`;
  // V úzkém okně se název zkrátí třemi tečkami: celý je v bublině.
  udaj("uroven").title = `${uroven.id}  ${nazevUrovne(uroven)}`;
  // V úzkém okně (tablet na výšku, telefon) zůstane v liště aspoň číslo úrovně nebo případu.
  udaj("uroven-id").textContent = havarie ? t("komise.pripad", { cislo: cisloPripadu(uroven.id) }) : uroven.id;
  udaj("uroven-id").title = `${uroven.id}  ${nazevUrovne(uroven)}`;
  udaj("nazev").textContent = nazevUrovne(uroven);
  udaj("list").textContent = uroven.id;
  // Otisk sestavení je údaj pro hlášení chyb: v popisovém poli je jen v bublině.
  udaj("verze").textContent = __VERZE_HRY__;
  udaj("verze").title = `${__VERZE_HRY__} · ${__OTISK_SESTAVENI__}`;
  udaj("datum").textContent = datum(new Date());
  const klicZadani = `zadani.${uroven.id}`;
  udaj("zadani").textContent = jeKlicTextu(klicZadani) ? t(klicZadani) : "";
  document.title = `${uroven.id} ${nazevUrovne(uroven)} – ${t("hra.nazev")}`;

  // Jízdní řád na liště: provoz, zvedání mostu a lodě v pořadí, v jakém přijdou.
  const dej: { cas: number; text: string }[] = uroven.jizdniRad.map((polozka) => ({ cas: polozka.cas, text: zapisJizdy(polozka) }));
  if (uroven.pohyb) {
    dej.push({ cas: uroven.pohyb.zvednout, text: t("rad.zvednout", { cas: cislo(uroven.pohyb.zvednout, 0) }) });
    dej.push({ cas: uroven.pohyb.sklopit, text: t("rad.sklopit", { cas: cislo(uroven.pohyb.sklopit, 0) }) });
  }
  for (const lod of uroven.lode) dej.push({ cas: lod.cas, text: t("rad.lod", { cas: cislo(lod.cas, 0), vyska: cislo(lod.vyska, 0) }) });
  dej.sort((a, b) => a.cas - b.cas);
  udaj("jizdni-rad").replaceChildren(
    ...dej.map((polozka) => {
      const uzel = document.createElement("span");
      uzel.className = "osa__polozka";
      uzel.textContent = polozka.text;
      // V úzkém okně se položka nemusí vejít celá: plný text je i v bublině.
      uzel.title = polozka.text;
      return uzel;
    }),
  );
  // Když se řád nevejde, pravý okraj se ztrácí do pozadí: je vidět, že pokračuje a dá se posunout.
  const radNaListe = udaj("jizdni-rad");
  const obnovPreteceniRadu = (): void => {
    const zbyva = radNaListe.scrollWidth - radNaListe.clientWidth - radNaListe.scrollLeft;
    radNaListe.dataset.pretika = String(zbyva > 1);
  };
  new ResizeObserver(obnovPreteceniRadu).observe(radNaListe);
  radNaListe.addEventListener("scroll", obnovPreteceniRadu, { passive: true });
  // Dlouhý jízdní řád se posouvá do strany; běžná myš má jen svislé kolečko, tak posouvá i to.
  udaj("jizdni-rad").addEventListener(
    "wheel",
    (udalost) => {
      const rad = udalost.currentTarget as HTMLElement;
      if (rad.scrollWidth <= rad.clientWidth || udalost.deltaY === 0 || udalost.deltaX !== 0) return;
      rad.scrollLeft += udalost.deltaY;
      udalost.preventDefault();
    },
    { passive: false },
  );

  naplnZadani();
  oknoZadani.addEventListener("close", () => ukazka?.zastav());
  prepinacCisel.setAttribute("aria-pressed", String(cisla));
  obnovZvuk();
  obnovAnalyzu();
  document.body.dataset.rezim = rezim;
  document.body.dataset.zkouska = "";
  obnovMedaile();
  // První úroveň otevřená s mostovkou už hotovou (hráč se vrací): v ruce je rovnou levnější prut.
  prepniNaPrutPoMostovce(true);
  obnovStavbu();
  // Bublina u zvýrazněného tlačítka Zkouška se drží pod ním i po změně okna.
  window.addEventListener("resize", obnovVyzvuZkousky);
  obnovOsu();
  ukazCelyVykres();
  // Odkaz na most, který nešel přečíst: úroveň se otevře normálně a hráč se dozví proč.
  const chybaOdkazu = odkaz !== null && odkaz !== undefined && "chyba" in odkaz;
  if (odkaz && "chyba" in odkaz) {
    ukazHlaseni(t(`sdileni.chyba.${odkaz.chyba}`), "varovani", false);
    zapis("ovladani", { co: "sdileny-most", jak: odkaz.chyba });
    uklidAdresu();
  } else if (host) {
    zapis("ovladani", { co: "sdileny-most", jak: "otevren", prutu: host.navrh.pruty.length, vlastni: (ulozeny?.pruty.length ?? 0) > 0 });
  } else if (zOdkazu) {
    // Odkaz na most, který hráč už má: obyčejné otevření. Kód z adresy pryč, jinak by ho po
    // úpravě a novém načtení udělal hostem ve starší verzi vlastního mostu.
    uklidAdresu();
    ukazHlaseni(t("sdileni.uzMas"), "info", true);
    zapis("ovladani", { co: "sdileny-most", jak: "vlastni" });
  }
  // Zpětná vazba hráče: ke zprávě jde přiložit rozestavěný most. Upozornění na deník hraní
  // je i v okně se zadáním, protože hráč může přijít rovnou do úrovně.
  pripojVazbu(denik, {
    uroven: () => uroven.id,
    navrh: () => (editor.navrh.pruty.length > 0 ? navrhNaText(editor.navrh) : undefined),
  });
  pripojZaznam(denik);

  // Před stavbou si má hráč přečíst, co ho čeká; k rozestavěnému mostu se zadání nevnucuje.
  // Zadání se otevře samo, dokud v úrovni nic nestojí. V sandboxu jen napoprvé: po každé
  // změně údolí je výkres prázdný a zadání by se otevíralo pořád dokola.
  // Hlášení o odkazu, který nešel přečíst, má být vidět: zadání by ho zakrylo.
  // Případ Havarijní komise začíná spisem: hráč má vědět, co se stalo, než most pustí znovu.
  if ((editor.navrh.pruty.length === 0 || (havarie !== null && ulozeny === undefined)) && !(sandbox && uloziste.sandboxNavstiven) && !chybaOdkazu) otevriZadani();
  if (sandbox) uloziste.sandboxNavstiven = true;

  // Dotaz na verzi fyziky zároveň ověří, že pracovní vlákno se simulací funguje.
  pomocny
    .zjistiVerziFyziky()
    .then((verze) => {
      udaj("fyzika").textContent = `v${verze}`;
    })
    .catch(() => {
      udaj("fyzika").textContent = t("pole.fyzikaNedostupna");
    });
  naplanujRozbor();
  hlidejKlid();
}
