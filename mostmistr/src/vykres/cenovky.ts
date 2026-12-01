// Cenovky u nejdražších prutů: dokud je most při stavbě nad rozpočtem, výkres u nejvýš tří
// nejdražších prutů (mimo mostovku na cestě) ukáže, kolik stojí, ať je vidět, kde peníze jsou.
// Cenovka visí na krátké čárce vedle středu prutu: střed patří číslu využití.

import type { Bod } from "../data/geometrie";
import { BARVY, PISMO } from "./barvy";

/** Prut s cenovkou: konce v pixelech plátna a hotový text ceny. */
export interface Cenovka {
  a: Bod;
  b: Bod;
  text: string;
}

const VYSKA = 15;
/** Jak daleko od osy prutu cenovka visí, px. */
const ODSTUP = 16;

interface Obdelnik {
  x: number;
  y: number;
  sirka: number;
}

const prekryva = (p: Obdelnik, q: Obdelnik): boolean => Math.abs(p.x - q.x) * 2 < p.sirka + q.sirka + 4 && Math.abs(p.y - q.y) < VYSKA + 3;

/**
 * Nakreslí cenovky. Kontext musí mít jako jednotku CSS pixel. Žlutá je barva varování: cenovky
 * jsou vidět jen u mostu nad rozpočtem. Cenovka, která by překryla jinou, zkusí druhou stranu
 * prutu a místa blíž jeho koncům.
 */
export function nakresliCenovky(ctx: CanvasRenderingContext2D, polozky: readonly Cenovka[]): void {
  ctx.save();
  ctx.font = `bold 11px ${PISMO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const obsazeno: Obdelnik[] = [];
  for (const p of polozky) {
    const dx = p.b.x - p.a.x;
    const dy = p.b.y - p.a.y;
    const delka = Math.hypot(dx, dy);
    if (!(delka > 0)) continue;
    // Kolmice k prutu, která míří spíš nahoru (u svislého prutu doprava).
    let nx = -dy / delka;
    let ny = dx / delka;
    if (ny > 0 || (ny === 0 && nx < 0)) {
      nx = -nx;
      ny = -ny;
    }
    const sirka = ctx.measureText(p.text).width + 10;
    let misto: (Obdelnik & { kotva: Bod }) | null = null;
    for (const [podil, strana] of [[0.5, 1], [0.5, -1], [0.3, 1], [0.7, 1], [0.3, -1], [0.7, -1]] as const) {
      const kotva = { x: p.a.x + dx * podil, y: p.a.y + dy * podil };
      // Vodorovně se cenovka odsune o půl své šířky navíc, ať neleží přes šikmý prut.
      const kandidat = { x: kotva.x + strana * nx * (ODSTUP + (Math.abs(nx) * sirka) / 2), y: kotva.y + strana * ny * (ODSTUP + (Math.abs(ny) * VYSKA) / 2), sirka, kotva };
      if (!obsazeno.some((o) => prekryva(o, kandidat))) {
        misto = kandidat;
        break;
      }
    }
    if (!misto) continue;
    obsazeno.push(misto);
    ctx.strokeStyle = BARVY.varovani;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(misto.kotva.x, misto.kotva.y);
    ctx.lineTo(misto.x, misto.y);
    ctx.stroke();
    ctx.fillStyle = BARVY.pozadi;
    ctx.fillRect(misto.x - sirka / 2, misto.y - VYSKA / 2, sirka, VYSKA);
    ctx.strokeRect(Math.round(misto.x - sirka / 2) + 0.5, Math.round(misto.y - VYSKA / 2) + 0.5, Math.round(sirka), VYSKA);
    ctx.fillStyle = BARVY.varovani;
    ctx.fillText(p.text, misto.x, misto.y + 0.5);
  }
  ctx.restore();
}
