// Dělení pilířů při porovnávání mostů (bez prohlížeče).
//
// Betonový pilíř je monolit: díly v přímce nad sebou jsou do sebe vetknuté a vzpěrná délka se
// bere za celý řetěz (`sestavMost`), ať je hráč rozdělil kdekoli. Editor pilíř dělí sám, když na
// něj hráč v nějaké výšce napojí prut nebo lano. Kdo dva mosty porovnává podle tvaru (počet změn
// opravy v Havarijní komisi, test „most z nápovědy jde nakreslit tahy“), nemá takové dělení
// počítat za rozdíl.
//
// **Stejný výsledek zkoušky to neznamená.** Každý díl je ve výpočtu vlastní prvek, takže jinak
// rozdělený pilíř je jiná síť a největší využití se o něco pohne (měřeno na mostech autora po
// rozdělení pilířů navíc, M20): 4-01 až 4-05 a 6-03 do 0,003; 6-05 mistrovská 0,923 → 0,936;
// 8-01 rozpočtová 0,761 → 0,766 (jedno dělení levého pylonu) a 0,784 (oba pylony po 3 m),
// mistrovská 0,568 → 0,585 (limit bonusu 0,62). Medaile se nezměnily; hlídá to `test/tahy.test.ts`.
// V 8-01 dělá ještě víc samo pořadí prutů a styčníků v návrhu (tentýž tvar 0,76 až 0,84).
// Žebříček (`kanonMostu`) proto dělení pilířů nesrovnává: jiné dělení je tam jiný most.

import { KATALOG } from "./katalog";
import type { NavrhMostu, PrutNavrhu, StycnikNavrhu } from "./navrh";

/**
 * Návrh, jehož díly pilířů jsou navíc rozdělené tam, kde má styčník týž pilíř v návrhu `podle`:
 * v bodech uvnitř dílu, ve kterých v `podle` končí díl pilíře ležící ve stejné přímce. Dva návrhy
 * zjemněné navzájem (`zjemniPilire(a, b)` a `zjemniPilire(b, a)`) mají společné pilíře rozdělené
 * stejně a liší se jen tím, čím se opravdu liší. První díl si nechá id, další dostanou nová.
 * Kde v návrhu v tom bodě už styčník je a díl jím jen prochází, nedělí se: spojit je by most změnilo.
 */
export function zjemniPilire(navrh: NavrhMostu, podle: NavrhMostu): NavrhMostu {
  const jePilir = (p: PrutNavrhu): boolean => KATALOG[p.prvek].druh === "pilir";
  if (!navrh.pruty.some(jePilir) || !podle.pruty.some(jePilir)) return navrh;
  const cizi = new Map(podle.stycniky.map((s) => [s.id, s]));
  // Konce dílů pilířů v `podle` a směr dílu, kterému patří.
  const konce: { x: number; y: number; ux: number; uy: number }[] = [];
  for (const p of podle.pruty) {
    if (!jePilir(p)) continue;
    const a = cizi.get(p.a);
    const b = cizi.get(p.b);
    if (!a || !b) continue;
    for (const s of [a, b]) konce.push({ x: s.x, y: s.y, ux: b.x - a.x, uy: b.y - a.y });
  }
  const stycniky: StycnikNavrhu[] = [...navrh.stycniky];
  const podleId = new Map(stycniky.map((s) => [s.id, s]));
  const obsazeno = new Set(stycniky.map((s) => `${s.x};${s.y}`));
  let dalsiStycnik = stycniky.reduce((nejvic, s) => Math.max(nejvic, s.id), -1) + 1;
  let dalsiPrut = navrh.pruty.reduce((nejvic, p) => Math.max(nejvic, p.id), -1) + 1;
  let zmena = false;
  const pruty = navrh.pruty.flatMap((p) => {
    const a = podleId.get(p.a);
    const b = podleId.get(p.b);
    if (!jePilir(p) || !a || !b) return [p];
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const delka2 = ux * ux + uy * uy;
    // Místa dělení jako vzdálenost od konce `a` (násobená délkou; stačí na pořadí).
    const mista = new Map<number, { x: number; y: number }>();
    for (const k of konce) {
      const vx = k.x - a.x;
      const vy = k.y - a.y;
      const podel = ux * vx + uy * vy;
      // Stejná přímka (díl i bod), ostře uvnitř, a žádný styčník návrhu v tom bodě.
      if (ux * k.uy - uy * k.ux !== 0 || ux * vy - uy * vx !== 0 || podel <= 0 || podel >= delka2) continue;
      if (!obsazeno.has(`${k.x};${k.y}`)) mista.set(podel, { x: k.x, y: k.y });
    }
    if (mista.size === 0) return [p];
    zmena = true;
    const dily: PrutNavrhu[] = [];
    let od = p.a;
    for (const [, bod] of [...mista.entries()].sort((x, y) => x[0] - y[0])) {
      const stred: StycnikNavrhu = { id: dalsiStycnik++, x: bod.x, y: bod.y };
      stycniky.push(stred);
      obsazeno.add(`${bod.x};${bod.y}`);
      dily.push({ ...p, id: dily.length === 0 ? p.id : dalsiPrut++, a: od, b: stred.id });
      od = stred.id;
    }
    dily.push({ ...p, id: dalsiPrut++, a: od });
    return dily;
  });
  return zmena ? { ...navrh, stycniky, pruty } : navrh;
}
