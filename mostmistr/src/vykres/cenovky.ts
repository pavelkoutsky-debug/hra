// Cenovky u nejdražších prutů: dokud je most při stavbě nad rozpočtem, výkres u nejvýš tří
// nejdražších prutů (mimo mostovku na cestě) ukáže, kolik stojí, ať je vidět, kde peníze jsou.
// Cenovka visí na krátké čárce vedle středu prutu: střed patří číslu využití, a kde čísla
// využití svítí (po zkoušce nanečisto), cenovka se jim vyhne.

import type { Bod } from "../data/geometrie";
import { BARVY, PISMO } from "./barvy";
import type { MistoPopisku } from "./cisla";

/** Prut s cenovkou: konce v pixelech plátna a hotový text ceny. */
export interface Cenovka {
  a: Bod;
  b: Bod;
  text: string;
}

const VYSKA = 15;
/** Jak daleko od osy prutu cenovka visí, px; druhá hodnota pro místo, kde je blíž obsazeno. */
const ODSTUPY = [16, 30] as const;
/** Místa podél prutu a strany, které cenovka zkouší, od středu ke koncům. */
const MISTA = [[0.5, 1], [0.5, -1], [0.3, 1], [0.7, 1], [0.3, -1], [0.7, -1]] as const;

const prekryva = (p: MistoPopisku, q: MistoPopisku): boolean => Math.abs(p.x - q.x) * 2 < p.sirka + q.sirka + 4 && Math.abs(p.y - q.y) * 2 < p.vyska + q.vyska + 6;

/**
 * Nakreslí cenovky. Kontext musí mít jako jednotku CSS pixel. Žlutá je barva varování: cenovky
 * jsou vidět jen u mostu nad rozpočtem. Cenovka, která by překryla jinou nebo číslo využití
 * (`popisky`: místa, která zabrala čísla využití), zkusí druhou stranu prutu, místa blíž jeho
 * koncům a větší odstup. Když není volno nikde, čísla využití ustoupí: cenovka je říct musí.
 */
export function nakresliCenovky(ctx: CanvasRenderingContext2D, polozky: readonly Cenovka[], popisky: readonly MistoPopisku[] = []): void {
  ctx.save();
  ctx.font = `bold 11px ${PISMO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const obsazeno: MistoPopisku[] = [];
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
    let misto: (MistoPopisku & { kotva: Bod }) | null = null;
    // Nejdřív místo, kde cenovka nepřekryje nic; když takové není, aspoň žádnou jinou cenovku.
    for (const prekazky of [[...obsazeno, ...popisky], obsazeno]) {
      for (const odstup of ODSTUPY) {
        for (const [podil, strana] of MISTA) {
          const kotva = { x: p.a.x + dx * podil, y: p.a.y + dy * podil };
          // Vodorovně se cenovka odsune o půl své šířky navíc, ať neleží přes šikmý prut.
          const kandidat = { x: kotva.x + strana * nx * (odstup + (Math.abs(nx) * sirka) / 2), y: kotva.y + strana * ny * (odstup + (Math.abs(ny) * VYSKA) / 2), sirka, vyska: VYSKA, kotva };
          if (!prekazky.some((o) => prekryva(o, kandidat))) {
            misto = kandidat;
            break;
          }
        }
        if (misto) break;
      }
      if (misto) break;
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

/** Prut, který právě vyměnilo tlačítko úspory: konce v pixelech plátna a tloušťka jeho čáry. */
export interface VymenenyPrut {
  a: Bod;
  b: Bod;
  tloustka: number;
}

/**
 * Podloží vyměněné pruty světlou září, ať je po kliknutí na Zlevnit (nebo na výměnu mostovky)
 * vidět, které to byly. Volá se před kreslením návrhu: zář je pod pruty. `faze` jde od 0 do 1
 * a zář s ní slábne; null znamená omezený pohyb (zář svítí stejně a zmizí naráz).
 */
export function nakresliVymenene(ctx: CanvasRenderingContext2D, pruty: readonly VymenenyPrut[], faze: number | null): void {
  if (pruty.length === 0) return;
  // Prvních pár okamžiků zář svítí naplno, pak plynule slábne.
  const sila = faze === null ? 0.6 : 0.75 * Math.max(0, Math.min(1, (1 - faze) / 0.6));
  if (!(sila > 0)) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = `rgba(143, 208, 255, ${sila.toFixed(3)})`;
  for (const p of pruty) {
    ctx.lineWidth = p.tloustka + 12;
    ctx.beginPath();
    ctx.moveTo(p.a.x, p.a.y);
    ctx.lineTo(p.b.x, p.b.y);
    ctx.stroke();
  }
  ctx.restore();
}
