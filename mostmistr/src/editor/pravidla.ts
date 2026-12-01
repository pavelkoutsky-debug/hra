// Pravidla kreslení: co editor hráči dovolí nakreslit. Opírají se o tutéž kontrolu návrhu,
// kterou před zkouškou dělá simulace, takže editor nikdy nenabídne most, který by zkouška odmítla
// (překročený rozpočet odmítá jen zkouška do zlomu; editor na něj jen upozorňuje).

import type { Bod } from "../data/geometrie";
import type { IdPrvku } from "../data/katalog";
import { zkontrolujNavrh, type DruhProblemu, type NavrhMostu, type ProblemNavrhu } from "../data/navrh";
import type { Uroven } from "../data/uroven";
import { pilirV, posunNapojeneStycniky, posunNapojenyStycnik, pridejNapojenyPrut, pridejPrut, stycnikV } from "./upravy";

/** Problémy, které kreslení neblokují: hráč je vyřeší později a zkouška na ně počká. */
const NEBLOKUJE: ReadonlySet<DruhProblemu> = new Set(["nad-rozpocet"]);

function klic(p: ProblemNavrhu): string {
  return `${p.druh}:${p.stycnik ?? ""}:${p.prut ?? ""}`;
}

/** První problém, který v `novy` přibyl proti `stary`; null, když žádný blokující nepřibyl. */
function novyProblem(stary: NavrhMostu, novy: NavrhMostu, uroven: Uroven): DruhProblemu | null {
  const puvodni = new Set(zkontrolujNavrh(stary, uroven).map(klic));
  for (const p of zkontrolujNavrh(novy, uroven)) {
    if (!NEBLOKUJE.has(p.druh) && !puvodni.has(klic(p))) return p.druh;
  }
  return null;
}

/**
 * Smí kreslení prutu začít v daném bodě rastru? Jen ze styčníku mostu, z kotvy, ze základu
 * nebo z pilíře (v libovolné výšce na rastru; pilíř se tam rozdělí, `napojNaPilir`): most tak
 * vždy roste z podpor a nevznikají volně visící kusy.
 */
export function lzeZacit(navrh: NavrhMostu, uroven: Uroven, bod: Bod): boolean {
  if (stycnikV(navrh, bod)) return true;
  const stejny = (b: Bod): boolean => b.x === bod.x && b.y === bod.y;
  return uroven.kotvy.some(stejny) || uroven.zaklady.some(stejny) || pilirV(navrh, bod) !== undefined;
}

/** Proč nejde nakreslit prut z `a` do `b`; null, když jde. */
export function duvodProtiPrutu(navrh: NavrhMostu, uroven: Uroven, a: Bod, b: Bod, prvek: IdPrvku): DruhProblemu | null {
  if (a.x === b.x && a.y === b.y) return "prut-kratky";
  return novyProblem(navrh, pridejPrut(navrh, a, b, prvek), uroven);
}

/**
 * Proč nejde položit tah z `a` do `b`; null, když jde. Tah se od prutu liší tím, že konec, který
 * leží uvnitř dílu pilíře, se na pilíř napojí (`pridejNapojenyPrut`); kontrola platí pro návrh
 * i s rozděleným pilířem.
 */
export function duvodProtiTahu(navrh: NavrhMostu, uroven: Uroven, a: Bod, b: Bod, prvek: IdPrvku): DruhProblemu | null {
  if (a.x === b.x && a.y === b.y) return "prut-kratky";
  return novyProblem(navrh, pridejNapojenyPrut(navrh, a, b, prvek), uroven);
}

/**
 * Proč nejde styčník posunout do bodu `kam`; null, když jde. Styčník, který skončí uvnitř dílu
 * pilíře, se na něj napojí (`posunNapojenyStycnik`); kontrola platí i pro rozdělený pilíř.
 */
export function duvodProtiPosunu(navrh: NavrhMostu, uroven: Uroven, stycnik: number, kam: Bod): DruhProblemu | null {
  const posunuty = posunNapojenyStycnik(navrh, stycnik, kam);
  if (!posunuty) return "stycniky-na-stejnem-miste";
  return novyProblem(navrh, posunuty, uroven);
}

/** Proč nejde dané styčníky posunout všechny o (`dx`, `dy`); null, když jde. */
export function duvodProtiPosunuSkupiny(
  navrh: NavrhMostu,
  uroven: Uroven,
  stycniky: ReadonlySet<number>,
  dx: number,
  dy: number,
): DruhProblemu | null {
  const posunuty = posunNapojeneStycniky(navrh, stycniky, dx, dy);
  if (!posunuty) return "stycniky-na-stejnem-miste";
  return novyProblem(navrh, posunuty, uroven);
}

/**
 * Leží bod v podpoře úrovně (kotva, základ)? Takový styčník při posunu skupiny zůstává stát:
 * kotvy a základy jsou dané úrovní a most bez nich by visel ve vzduchu.
 */
export function jeVPodpore(uroven: Uroven, bod: Bod): boolean {
  const stejny = (b: Bod): boolean => b.x === bod.x && b.y === bod.y;
  return uroven.kotvy.some(stejny) || uroven.zaklady.some(stejny);
}

/**
 * Problémy, kvůli kterým zkoušku nelze spustit. Most dražší než rozpočet se zkoušet smí (běžná
 * zkouška je pak nanečisto a pokus nic nehodnotí); rozpočet zavírá jen zkoušku do zlomu
 * (`sRozpoctem`), která se počítá do výzvy o únosnost na korunu.
 */
export function prekazkyZkousky(navrh: NavrhMostu, uroven: Uroven, sRozpoctem = false): ProblemNavrhu[] {
  return zkontrolujNavrh(navrh, uroven).filter((p) => sRozpoctem || !NEBLOKUJE.has(p.druh));
}
