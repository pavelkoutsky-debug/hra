// Úpravy návrhu mostu: čisté funkce, které z návrhu udělají nový. Původní návrh se
// nemění, takže historie úprav (zpět a znovu) je jen řada návrhů.

import type { Bod } from "../data/geometrie";
import { KATALOG, nejvetsiZdvih, PREDPETI_LANA, predpetiZeZkraceni, zkraceniLana, type IdPrvku } from "../data/katalog";
import { VERZE_NAVRHU, type NavrhMostu, type PrutNavrhu, type StycnikNavrhu, type TlumicStycniku } from "../data/navrh";

export function prazdnyNavrh(idUrovne: string): NavrhMostu {
  return { verze: VERZE_NAVRHU, uroven: idUrovne, stycniky: [], pruty: [] };
}

export function stycnikV(navrh: NavrhMostu, bod: Bod): StycnikNavrhu | undefined {
  return navrh.stycniky.find((s) => s.x === bod.x && s.y === bod.y);
}

function volneId(polozky: readonly { id: number }[]): number {
  let nejvyssi = -1;
  for (const p of polozky) if (p.id > nejvyssi) nejvyssi = p.id;
  return nejvyssi + 1;
}

/** Existuje už prut mezi styčníky `a` a `b` (v libovolném směru)? */
export function prutMezi(navrh: NavrhMostu, a: number, b: number): PrutNavrhu | undefined {
  return navrh.pruty.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
}

/** Nový prut daného prvku s výchozím nastavením: lano je od začátku mírně napnuté. */
function novyPrut(id: number, a: number, b: number, prvek: IdPrvku): PrutNavrhu {
  const prut: PrutNavrhu = { id, a, b, prvek };
  if (KATALOG[prvek].druh === "lano") prut.predpeti = PREDPETI_LANA.vychozi;
  return prut;
}

/**
 * Přidá prut mezi dvěma body rastru; styčníky, které v nich ještě nejsou, založí.
 * Když tam prut už je, jen mu změní prvek.
 */
export function pridejPrut(navrh: NavrhMostu, a: Bod, b: Bod, prvek: IdPrvku): NavrhMostu {
  const stycniky = [...navrh.stycniky];
  const idV = (bod: Bod): number => {
    const existujici = stycniky.find((s) => s.x === bod.x && s.y === bod.y);
    if (existujici) return existujici.id;
    const id = volneId(stycniky);
    stycniky.push({ id, x: bod.x, y: bod.y });
    return id;
  };
  const idA = idV(a);
  const idB = idV(b);
  const stavajici = prutMezi(navrh, idA, idB);
  if (stavajici) return zmenPrvek(navrh, [stavajici.id], prvek);
  return { ...navrh, stycniky, pruty: [...navrh.pruty, novyPrut(volneId(navrh.pruty), idA, idB, prvek)] };
}

/**
 * Díl pilíře, uvnitř kterého bod rastru leží (na jeho ose, mimo oba konce) a se kterým tam
 * není spojený: v bodě buď žádný styčník není, nebo tam je, ale díl jím jen prochází.
 * `mimoSmer` vynechá díly rovnoběžné s daným směrem (tah vedený po pilíři ho nekříží).
 */
export function pilirV(navrh: NavrhMostu, bod: Bod, mimoSmer?: Bod): PrutNavrhu | undefined {
  const podleId = new Map(navrh.stycniky.map((s) => [s.id, s]));
  return navrh.pruty.find((p) => {
    if (KATALOG[p.prvek].druh !== "pilir") return false;
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    if (!a || !b) return false;
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    if (mimoSmer && ux * mimoSmer.y - uy * mimoSmer.x === 0) return false;
    const vx = bod.x - a.x;
    const vy = bod.y - a.y;
    // Na ose (nulový vektorový součin) a ostře mezi konci; souřadnice jsou celá čísla.
    const podel = ux * vx + uy * vy;
    return ux * vy - uy * vx === 0 && podel > 0 && podel < ux * ux + uy * uy;
  });
}

/**
 * Pruty jiné než pilíř, na jejichž těle bod rastru leží (na ose, mimo oba konce). Uprostřed
 * takového prutu styčník není a nic se tam s ním nespojí; jen pilíř jde napojit kdekoli.
 */
export function prutyPresBod(navrh: NavrhMostu, bod: Bod): PrutNavrhu[] {
  const podleId = new Map(navrh.stycniky.map((s) => [s.id, s]));
  return navrh.pruty.filter((p) => {
    if (KATALOG[p.prvek].druh === "pilir") return false;
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    if (!a || !b) return false;
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const podel = ux * (bod.x - a.x) + uy * (bod.y - a.y);
    return ux * (bod.y - a.y) - uy * (bod.x - a.x) === 0 && podel > 0 && podel < ux * ux + uy * uy;
  });
}

/**
 * Napojí bod rastru na pilíř, uvnitř jehož dílu leží: díl tam rozdělí na dva díly téhož prvku
 * se styčníkem v tom bodě (když tam styčník už je a díl jím jen procházel, použije ho). Betonový
 * pilíř je monolit, takže dva díly v přímce jsou pořád jeden sloup (zkouška vyjde skoro stejně;
 * o kolik se smí lišit, je u `src/data/pilire.ts`); u jiného prutu by vložený styčník byl nový
 * kloub, proto jen pilíře. Bod mimo pilíře návrh nemění.
 */
export function napojNaPilir(navrh: NavrhMostu, bod: Bod): NavrhMostu {
  let vysledek = navrh;
  // Pojistka proti návrhu s díly přes sebe: každý díl se v bodě dělí nejvýš jednou.
  for (let krok = 0; krok < navrh.pruty.length; krok++) {
    const dil = pilirV(vysledek, bod);
    if (!dil) break;
    const stycniky = [...vysledek.stycniky];
    let stred = stycniky.find((s) => s.x === bod.x && s.y === bod.y);
    if (!stred) {
      stred = { id: volneId(stycniky), x: bod.x, y: bod.y };
      stycniky.push(stred);
    }
    // První půlka si nechá id, druhá dostane nové a v pořadí prutů stojí hned za ní. Půlka,
    // která by ležela na díle pilíře, který tam už je, se nepřidá (díly přes sebe z cizího
    // zápisu). Leží-li tam jiný prut, zůstanou oba a kontrola návrhu to ohlásí (`prut-dvakrat`):
    // ocelový prut místo kusu pilíře by pilíř potichu přerušil.
    const jePilirMezi = (a: number, b: number): boolean => {
      const prut = prutMezi(vysledek, a, b);
      return prut !== undefined && KATALOG[prut.prvek].druh === "pilir";
    };
    const pulky: PrutNavrhu[] = [];
    if (!jePilirMezi(dil.a, stred.id)) pulky.push({ ...dil, b: stred.id });
    if (!jePilirMezi(stred.id, dil.b)) pulky.push({ ...dil, id: pulky.length === 0 ? dil.id : volneId(vysledek.pruty), a: stred.id });
    vysledek = { ...vysledek, stycniky, pruty: vysledek.pruty.flatMap((p) => (p.id === dil.id ? pulky : [p])) };
  }
  return vysledek;
}

/**
 * Přidá prut jako `pridejPrut` a jeho konce, které leží uvnitř dílu pilíře, na pilíř napojí
 * (`napojNaPilir`). Tak editor pokládá tahy: prut nebo lano jde na pilíř napojit v libovolné výšce.
 *
 * Tah, který by pilíř jen rozdělil (tah pilířem po pilíři, který tam už stojí: žádný prut
 * nepřibude, žádný se nezmění a nic se nespojí), návrh nemění vůbec: vrací tentýž návrh.
 * Spojení se styčníkem, kterým díl pilíře dosud jen procházel, změna je a provede se.
 */
export function pridejNapojenyPrut(navrh: NavrhMostu, a: Bod, b: Bod, prvek: IdPrvku): NavrhMostu {
  const napojeny = napojNaPilir(napojNaPilir(navrh, a), b);
  const vysledek = pridejPrut(napojeny, a, b, prvek);
  if (vysledek !== napojeny || napojeny === navrh) return vysledek;
  const spojil = [a, b].some((bod) => stycnikV(navrh, bod) !== undefined && pilirV(navrh, bod) !== undefined);
  return spojil ? vysledek : navrh;
}

/** Napojí dané styčníky na pilíře, uvnitř jejichž dílů leží (`napojNaPilir`); ostatních se nedotkne. */
function napojStycnikyNaPilire(navrh: NavrhMostu, ids: Iterable<number>): NavrhMostu {
  if (!navrh.pruty.some((p) => KATALOG[p.prvek].druh === "pilir")) return navrh;
  let vysledek = navrh;
  for (const id of ids) {
    const s = vysledek.stycniky.find((x) => x.id === id);
    if (s) vysledek = napojNaPilir(vysledek, { x: s.x, y: s.y });
  }
  return vysledek;
}

/** Odstraní styčníky, do kterých nevede žádný prut. */
export function bezOsamelychStycniku(navrh: NavrhMostu): NavrhMostu {
  const pouzite = new Set<number>();
  for (const p of navrh.pruty) {
    pouzite.add(p.a);
    pouzite.add(p.b);
  }
  if (navrh.stycniky.every((s) => pouzite.has(s.id))) return navrh;
  return { ...navrh, stycniky: navrh.stycniky.filter((s) => pouzite.has(s.id)) };
}

/** Smaže dané pruty a styčníky; se styčníkem zmizí i všechny pruty, které do něj vedou. */
export function smaz(navrh: NavrhMostu, pruty: ReadonlySet<number>, stycniky: ReadonlySet<number>): NavrhMostu {
  const zbyle = navrh.pruty.filter((p) => !pruty.has(p.id) && !stycniky.has(p.a) && !stycniky.has(p.b));
  return bezOsamelychStycniku({ ...navrh, pruty: zbyle });
}

/**
 * Změní prvek daných prutů; parametry, které k novému prvku nepatří, zahodí. Lano změněné
 * na jiné lano si nechá napínák dotažený o stejnou délku.
 */
export function zmenPrvek(navrh: NavrhMostu, pruty: Iterable<number>, prvek: IdPrvku): NavrhMostu {
  const menene = new Set(pruty);
  let zmena = false;
  const nove = navrh.pruty.map((p) => {
    if (!menene.has(p.id) || p.prvek === prvek) return p;
    zmena = true;
    const novy = novyPrut(p.id, p.a, p.b, prvek);
    if (p.predpeti !== undefined && KATALOG[p.prvek].druh === "lano" && KATALOG[prvek].druh === "lano") {
      const a = navrh.stycniky.find((s) => s.id === p.a);
      const b = navrh.stycniky.find((s) => s.id === p.b);
      if (a && b) {
        const delka = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
        const stejne = predpetiZeZkraceni(prvek, delka, zkraceniLana(p.prvek, delka, p.predpeti));
        const zaokrouhlene = Math.round(stejne / PREDPETI_LANA.presnost) * PREDPETI_LANA.presnost;
        novy.predpeti = Math.max(PREDPETI_LANA.nejmensi, Math.min(PREDPETI_LANA.nejvetsi, zaokrouhlene));
      }
    }
    return novy;
  });
  return zmena ? { ...navrh, pruty: nove } : navrh;
}

/**
 * Změní prvek daných prutů jeden po druhém, každý jen tehdy, když to `duvodProti` dovolí:
 * dostane návrh se změnami dosud provedenými, prut a nový prvek a vrátí, proč změna nejde
 * (nebo null). Vrací nový návrh, kolik prutů se změnilo a proč ty ostatní ne (v pořadí).
 */
export function zmenPrvekKdeSmi<D>(
  navrh: NavrhMostu,
  pruty: Iterable<number>,
  prvek: IdPrvku,
  duvodProti: (navrh: NavrhMostu, prut: PrutNavrhu, prvek: IdPrvku) => D | null,
): { navrh: NavrhMostu; zmeneno: number; odmitnuto: D[] } {
  let vysledek = navrh;
  let zmeneno = 0;
  const odmitnuto: D[] = [];
  for (const id of pruty) {
    const p = vysledek.pruty.find((x) => x.id === id);
    if (!p || p.prvek === prvek) continue;
    const duvod = duvodProti(vysledek, p, prvek);
    if (duvod !== null) {
      odmitnuto.push(duvod);
      continue;
    }
    vysledek = zmenPrvek(vysledek, [id], prvek);
    zmeneno += 1;
  }
  return { navrh: vysledek, zmeneno, odmitnuto };
}

/**
 * Spojí díly, které na sebe navazují v přímce, zpátky v jeden prut: dvojici prutů z `kandidati`
 * se stejným prvkem, která se potkává ve styčníku, do něhož nevede nic jiného a na kterém nic
 * není (svar, zámek, závaží, tlumič), nahradí jedním prutem mezi jejich vnějšími konci, když to
 * `smi` dovolí (dostane styčník a délku spojeného prutu). Opakuje, dokud je co spojovat.
 *
 * K čemu: dlouhý tah mostovky editor dělí na díly (mostovka má krátkou největší délku). Když
 * se takové díly mimo cestu vymění za obyčejný prut, zůstal by uprostřed šikminy kloub, ve
 * kterém se most složí, a hráč by nevěděl proč (nález recenze hraním M19).
 */
export function slucPrimeDily(
  navrh: NavrhMostu,
  kandidati: ReadonlySet<number>,
  smi: (stycnik: StycnikNavrhu, delka: number) => boolean,
): NavrhMostu {
  let vysledek = navrh;
  const bezNastaveni = (p: PrutNavrhu): boolean => Object.keys(p).every((k) => k === "id" || k === "a" || k === "b" || k === "prvek");
  for (;;) {
    const podleId = new Map(vysledek.stycniky.map((s) => [s.id, s]));
    let spojeno = false;
    for (const s of vysledek.stycniky) {
      if (s.svar || s.zamek || s.zavazi || s.tlumic) continue;
      const pripojene = vysledek.pruty.filter((p) => p.a === s.id || p.b === s.id);
      if (pripojene.length !== 2) continue;
      const [p, q] = pripojene as [PrutNavrhu, PrutNavrhu];
      if (!kandidati.has(p.id) || !kandidati.has(q.id) || p.prvek !== q.prvek || !bezNastaveni(p) || !bezNastaveni(q)) continue;
      const konecP = podleId.get(p.a === s.id ? p.b : p.a);
      const konecQ = podleId.get(q.a === s.id ? q.b : q.a);
      if (!konecP || !konecQ || konecP.id === konecQ.id || prutMezi(vysledek, konecP.id, konecQ.id)) continue;
      // V přímce a na opačné strany: vektorový součin nula, skalární záporný (souřadnice jsou na rastru).
      const ux = konecP.x - s.x;
      const uy = konecP.y - s.y;
      const vx = konecQ.x - s.x;
      const vy = konecQ.y - s.y;
      if (ux * vy - uy * vx !== 0 || ux * vx + uy * vy >= 0) continue;
      const dx = konecQ.x - konecP.x;
      const dy = konecQ.y - konecP.y;
      if (!smi(s, Math.sqrt(dx * dx + dy * dy))) continue;
      const spojeny = novyPrut(p.id, konecP.id, konecQ.id, p.prvek);
      vysledek = bezOsamelychStycniku({ ...vysledek, pruty: vysledek.pruty.filter((x) => x.id !== q.id).map((x) => (x.id === p.id ? spojeny : x)) });
      spojeno = true;
      break;
    }
    if (!spojeno) return vysledek;
  }
}

/** Nastaví závaží daným styčníkům; `kg` dostane dosavadní hodnotu a vrátí novou (0 závaží odebere). */
export function nastavZavazi(
  navrh: NavrhMostu,
  stycniky: ReadonlySet<number>,
  kg: (dosavadni: number) => number,
): NavrhMostu {
  let zmena = false;
  const nove = navrh.stycniky.map((s) => {
    if (!stycniky.has(s.id)) return s;
    const dosavadni = s.zavazi ?? 0;
    const hodnota = Math.max(0, kg(dosavadni));
    if (hodnota === dosavadni) return s;
    zmena = true;
    const { zavazi: _stare, ...bez } = s;
    return hodnota > 0 ? { ...bez, zavazi: hodnota } : bez;
  });
  return zmena ? { ...navrh, stycniky: nove } : navrh;
}

/**
 * Nastaví laděný tlumič daným styčníkům; `novy` dostane dosavadní (nebo undefined) a vrátí
 * nový, případně undefined, když má tlumič zmizet.
 */
export function nastavLadenyTlumic(
  navrh: NavrhMostu,
  stycniky: ReadonlySet<number>,
  novy: (dosavadni: TlumicStycniku | undefined) => TlumicStycniku | undefined,
): NavrhMostu {
  let zmena = false;
  const nove = navrh.stycniky.map((s) => {
    if (!stycniky.has(s.id)) return s;
    const tlumic = novy(s.tlumic);
    if (tlumic?.hmota === s.tlumic?.hmota && tlumic?.frekvence === s.tlumic?.frekvence) return s;
    zmena = true;
    const { tlumic: _stary, ...bez } = s;
    return tlumic ? { ...bez, tlumic: { hmota: tlumic.hmota, frekvence: tlumic.frekvence } } : bez;
  });
  return zmena ? { ...navrh, stycniky: nove } : navrh;
}

/** Nastaví součinitel tlumení daným prutům; `hodnota` dostane dosavadní (nebo undefined) a vrátí novou. */
export function nastavTlumeni(
  navrh: NavrhMostu,
  pruty: ReadonlySet<number>,
  hodnota: (dosavadni: number | undefined) => number,
): NavrhMostu {
  let zmena = false;
  const nove = navrh.pruty.map((p) => {
    if (!pruty.has(p.id)) return p;
    const nova = hodnota(p.tlumeni);
    if (nova === p.tlumeni) return p;
    zmena = true;
    return { ...p, tlumeni: nova };
  });
  return zmena ? { ...navrh, pruty: nove } : navrh;
}

/**
 * Nastaví napínáky daných lan (předpětí v rozsahu `PREDPETI_LANA`; záporné lano povoluje);
 * `hodnota` dostane id lana a dosavadní předpětí a vrátí nové. Jiných prutů než lan se nedotkne.
 */
export function nastavPredpeti(
  navrh: NavrhMostu,
  pruty: ReadonlySet<number>,
  hodnota: (id: number, dosavadni: number) => number,
): NavrhMostu {
  let zmena = false;
  const nove = navrh.pruty.map((p) => {
    if (!pruty.has(p.id) || KATALOG[p.prvek].druh !== "lano") return p;
    const dosavadni = p.predpeti ?? 0;
    const nova = Math.max(PREDPETI_LANA.nejmensi, Math.min(PREDPETI_LANA.nejvetsi, hodnota(p.id, dosavadni)));
    if (nova === dosavadni && p.predpeti !== undefined) return p;
    zmena = true;
    return { ...p, predpeti: nova };
  });
  return zmena ? { ...navrh, pruty: nove } : navrh;
}

/**
 * Nastaví zdvih daných pístů v metrech (záporný se při zvedání zkracuje); `hodnota` dostane
 * id pístu a jeho nakreslenou délku. Zdvih se omezí na to, co píst té délky dokáže.
 */
export function nastavZdvih(
  navrh: NavrhMostu,
  pruty: ReadonlySet<number>,
  hodnota: (id: number, delka: number) => number,
): NavrhMostu {
  const podleId = new Map(navrh.stycniky.map((s) => [s.id, s]));
  let zmena = false;
  const nove = navrh.pruty.map((p) => {
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    if (!pruty.has(p.id) || KATALOG[p.prvek].druh !== "pist" || !a || !b) return p;
    const delka = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    const nejvic = nejvetsiZdvih(delka);
    const novy = Math.max(-nejvic, Math.min(nejvic, hodnota(p.id, delka)));
    if (novy === p.zdvih) return p;
    zmena = true;
    return { ...p, zdvih: novy };
  });
  return zmena ? { ...navrh, pruty: nove } : navrh;
}

/** Dá daným styčníkům dělicí zámek (`zamek` true), nebo jim ho odebere. */
export function nastavZamek(navrh: NavrhMostu, stycniky: ReadonlySet<number>, zamek: boolean): NavrhMostu {
  let zmena = false;
  const nove = navrh.stycniky.map((s) => {
    if (!stycniky.has(s.id) || (s.zamek === true) === zamek) return s;
    zmena = true;
    // Zámek je čep: ohyb nepřenáší, takže svar v témže styčníku by nic nedržel a jen stál peníze.
    const { zamek: _stary, svar: _svar, ...bez } = s;
    return zamek ? { ...bez, zamek: true } : { ...bez, ...(s.svar ? { svar: true } : {}) };
  });
  return zmena ? { ...navrh, stycniky: nove } : navrh;
}

/** Svaří dané styčníky (`svar` true), nebo z nich svar odebere. */
export function nastavSvar(navrh: NavrhMostu, stycniky: ReadonlySet<number>, svar: boolean): NavrhMostu {
  let zmena = false;
  const nove = navrh.stycniky.map((s) => {
    // Styčník se zámkem svařit nejde: zámek je čep.
    if (!stycniky.has(s.id) || (s.svar === true) === svar || (svar && s.zamek)) return s;
    zmena = true;
    const { svar: _stary, ...bez } = s;
    return svar ? { ...bez, svar: true } : bez;
  });
  return zmena ? { ...navrh, stycniky: nove } : navrh;
}

/**
 * Posune styčník na jiný bod rastru. Vrací null, když tam už jiný styčník je:
 * slučování styčníků tažením by snadno vyrobilo nechtěné pruty nulové délky.
 */
export function posunStycnik(navrh: NavrhMostu, id: number, kam: Bod): NavrhMostu | null {
  const obsazeno = navrh.stycniky.some((s) => s.id !== id && s.x === kam.x && s.y === kam.y);
  if (obsazeno) return null;
  return { ...navrh, stycniky: navrh.stycniky.map((s) => (s.id === id ? { ...s, x: kam.x, y: kam.y } : s)) };
}

/**
 * Posun styčníku, jak ho dělá editor: jako `posunStycnik`, a když styčník skončí uvnitř dílu
 * pilíře, napojí se na něj (pilíř se tam rozdělí, `napojNaPilir`). Vzpěra přetažená koncem na
 * dřík pylonu by jinak na pilíři jen ležela bez spojení, i když to na výkresu vypadá spojené.
 */
export function posunNapojenyStycnik(navrh: NavrhMostu, id: number, kam: Bod): NavrhMostu | null {
  const posunuty = posunStycnik(navrh, id, kam);
  return posunuty && napojStycnikyNaPilire(posunuty, [id]);
}

/** Posun skupiny styčníků, jak ho dělá editor: `posunStycniky` a napojení na pilíře jako u jednoho. */
export function posunNapojeneStycniky(navrh: NavrhMostu, ids: ReadonlySet<number>, dx: number, dy: number): NavrhMostu | null {
  const posunute = posunStycniky(navrh, ids, dx, dy);
  return posunute && posunute !== navrh ? napojStycnikyNaPilire(posunute, ids) : posunute;
}

/**
 * Posune dané styčníky všechny o stejný kus (`dx`, `dy` v metrech rastru); ostatní zůstanou
 * stát a pruty k nim se natáhnou. Nastavení prutů (napínáky, zdvih, tlumení) i styčníků (svar,
 * závaží, tlumič) zůstává, jak bylo, stejně jako při posunu jednoho styčníku. Vrací null, když
 * by posunutý styčník padl na místo styčníku, který stojí: slít se nesmějí.
 */
export function posunStycniky(navrh: NavrhMostu, ids: ReadonlySet<number>, dx: number, dy: number): NavrhMostu | null {
  if ((dx === 0 && dy === 0) || ids.size === 0) return navrh;
  const stoji = new Set(navrh.stycniky.filter((s) => !ids.has(s.id)).map((s) => `${s.x};${s.y}`));
  const stycniky = navrh.stycniky.map((s) => (ids.has(s.id) ? { ...s, x: s.x + dx, y: s.y + dy } : s));
  if (stycniky.some((s) => ids.has(s.id) && stoji.has(`${s.x};${s.y}`))) return null;
  return { ...navrh, stycniky };
}

/**
 * Spojí prut s jeho zrcadlovým obrazem, když se potkají ve styčníku na ose a nic dalšího do
 * něj nevede: z pásu dotaženého k ose a jeho obrazu je jeden průběžný prut místo dvou
 * s kloubem uprostřed (kloub v tlačeném pásu by most složil). Spojuje jen pruty stejného
 * prvku ležící v přímce, jejichž společná délka se do jednoho prutu vejde, a jen ve
 * styčnících bez svaru, závaží, tlumiče a zámku, které neleží v bodech `pevne` (kotvy,
 * základy). `nove` jsou id prutů, které zrcadlení právě přidalo. S `bezMostovky` se mostovka
 * nespojuje (pohyblivý most má v ose styčník pro zámek mezi křídly).
 */
export function spojNaOse(
  navrh: NavrhMostu,
  osa: number,
  nove: ReadonlySet<number>,
  pevne: readonly Bod[],
  bezMostovky = false,
): NavrhMostu {
  let vysledek = navrh;
  for (const stred of navrh.stycniky) {
    if (stred.x !== osa || stred.svar || stred.zavazi || stred.tlumic || stred.zamek) continue;
    if (pevne.some((b) => b.x === stred.x && b.y === stred.y)) continue;
    const pruty = vysledek.pruty.filter((p) => p.a === stred.id || p.b === stred.id);
    if (pruty.length !== 2) continue;
    const [prvni, druhy] = pruty as [PrutNavrhu, PrutNavrhu];
    if (prvni.prvek !== druhy.prvek || nove.has(prvni.id) === nove.has(druhy.id)) continue;
    const druh = KATALOG[prvni.prvek].druh;
    if (druh !== "prut" && druh !== "mostovka") continue;
    // Na pohyblivém mostě se v ose potkávají křídla: styčník tam má zůstat, patří do něj zámek.
    if (bezMostovky && druh === "mostovka") continue;
    const podleId = new Map(vysledek.stycniky.map((s) => [s.id, s]));
    const a = podleId.get(prvni.a === stred.id ? prvni.b : prvni.a);
    const b = podleId.get(druhy.a === stred.id ? druhy.b : druhy.a);
    if (!a || !b || a.x + b.x !== 2 * osa || a.y !== b.y) continue;
    // V přímce: styčník na ose leží na spojnici vzdálených konců.
    if ((stred.y - a.y) * (b.x - stred.x) !== (b.y - stred.y) * (stred.x - a.x)) continue;
    const delka = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    if (delka > KATALOG[prvni.prvek].nejvetsiDelka + 1e-9 || prutMezi(vysledek, a.id, b.id)) continue;
    const puvodni = nove.has(prvni.id) ? druhy : prvni;
    const spojeny: PrutNavrhu = { ...puvodni, a: a.id, b: b.id };
    vysledek = {
      ...vysledek,
      stycniky: vysledek.stycniky.filter((s) => s.id !== stred.id),
      pruty: [...vysledek.pruty.filter((p) => p.id !== prvni.id && p.id !== druhy.id), spojeny],
    };
  }
  return vysledek;
}

/**
 * Doplní zrcadlové obrazy prutů podle svislé osy x = `osa`. Bez výběru zrcadlí celý most,
 * jinak jen vybrané pruty. Pruty, jejichž obraz v návrhu už je, nepřidává.
 */
export function zrcadli(navrh: NavrhMostu, osa: number, jen?: ReadonlySet<number>): NavrhMostu {
  const podleId = new Map(navrh.stycniky.map((s) => [s.id, s]));
  let vysledek = navrh;
  for (const p of navrh.pruty) {
    if (jen && jen.size > 0 && !jen.has(p.id)) continue;
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    if (!a || !b) continue;
    const obrazA = { x: 2 * osa - a.x, y: a.y };
    const obrazB = { x: 2 * osa - b.x, y: b.y };
    const stavajiciA = stycnikV(vysledek, obrazA);
    const stavajiciB = stycnikV(vysledek, obrazB);
    if (stavajiciA && stavajiciB && prutMezi(vysledek, stavajiciA.id, stavajiciB.id)) continue;
    vysledek = pridejPrut(vysledek, obrazA, obrazB, p.prvek);
    // Obraz má stejné nastavení jako předloha: tlumení, předpětí a zdvih prutu, svar, zámek a závaží v jeho koncích.
    const idA = stycnikV(vysledek, obrazA)!.id;
    const idB = stycnikV(vysledek, obrazB)!.id;
    if (p.tlumeni !== undefined) {
      const obraz = prutMezi(vysledek, idA, idB)!;
      const tlumeni = p.tlumeni;
      vysledek = nastavTlumeni(vysledek, new Set([obraz.id]), () => tlumeni);
    }
    if (p.predpeti !== undefined) {
      const obraz = prutMezi(vysledek, idA, idB)!;
      const predpeti = p.predpeti;
      vysledek = nastavPredpeti(vysledek, new Set([obraz.id]), () => predpeti);
    }
    if (p.zdvih !== undefined) {
      const obraz = prutMezi(vysledek, idA, idB)!;
      const zdvih = p.zdvih;
      vysledek = nastavZdvih(vysledek, new Set([obraz.id]), () => zdvih);
    }
    for (const [vzor, obraz] of [[a, idA], [b, idB]] as const) {
      if (vzor.svar) vysledek = nastavSvar(vysledek, new Set([obraz]), true);
      if (vzor.zamek) vysledek = nastavZamek(vysledek, new Set([obraz]), true);
      const zavazi = vzor.zavazi;
      if (zavazi) vysledek = nastavZavazi(vysledek, new Set([obraz]), (dosavadni) => Math.max(dosavadni, zavazi));
      const tlumic = vzor.tlumic;
      if (tlumic) vysledek = nastavLadenyTlumic(vysledek, new Set([obraz]), (dosavadni) => dosavadni ?? tlumic);
    }
  }
  return vysledek;
}
