// Čísla využití u prutů: co se kreslí, co se vynechá a jak se popisky vyhýbají jeden druhému.
import { describe, expect, it } from "vitest";
import { nakresliCenovky } from "../src/vykres/cenovky";
import { nakresliCislaVyuziti } from "../src/vykres/cisla";
import { barvaVyuziti } from "../src/vykres/skala";
import { nakresliSlozeni } from "../src/vykres/zaber";

/** Náhrada kreslicího kontextu, která si pamatuje napsané texty a jejich místa. */
function platno() {
  const texty: { text: string; x: number; y: number }[] = [];
  const ctx = {
    save() {},
    restore() {},
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    measureText: (text: string) => ({ width: 6 * text.length }),
    fillText: (text: string, x: number, y: number) => texty.push({ text, x, y }),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, texty };
}

const prut = (ax: number, ay: number, bx: number, by: number, vyuziti: number) => ({
  a: { x: ax, y: ay },
  b: { x: bx, y: by },
  vyuziti,
});

describe("čísla využití", () => {
  it("píše využití v celých procentech doprostřed prutu, bez ohledu na znaménko", () => {
    const { ctx, texty } = platno();
    nakresliCislaVyuziti(ctx, [prut(0, 0, 100, 0, -0.426), prut(0, 100, 100, 200, 1.35)]);
    expect(texty.map((t) => t.text).sort()).toEqual(["135 %", "43 %"]);
    const tlaceny = texty.find((t) => t.text === "43 %")!;
    expect(tlaceny.x).toBeCloseTo(50);
    expect(tlaceny.y).toBeCloseTo(0.5);
  });

  it("nenamáhaný prut a prut příliš krátký na obrazovce číslo nedostanou", () => {
    const { ctx, texty } = platno();
    nakresliCislaVyuziti(ctx, [prut(0, 0, 100, 0, 0.001), prut(0, 50, 20, 50, 0.8)]);
    expect(texty).toEqual([]);
  });

  it("zkřížené pruty: číslo méně namáhaného se posune podél prutu", () => {
    const { ctx, texty } = platno();
    nakresliCislaVyuziti(ctx, [prut(0, 0, 200, 200, 0.2), prut(0, 200, 200, 0, 0.7)]);
    const vic = texty.find((t) => t.text === "70 %")!;
    const min = texty.find((t) => t.text === "20 %")!;
    expect(vic.x).toBeCloseTo(100);
    expect(min.x).not.toBeCloseTo(100);
    // Posunuté číslo pořád leží na svém prutu (úhlopříčka x = y).
    expect(min.y - 0.5).toBeCloseTo(min.x);
  });

  it("když není kam, číslo méně namáhaného prutu vynechá", () => {
    const { ctx, texty } = platno();
    // Pět stejných prutů přes sebe: míst podél prutu je pět, ale sousední se překrývají.
    nakresliCislaVyuziti(
      ctx,
      [0.9, 0.8, 0.7, 0.6, 0.5, 0.4].map((u) => prut(0, 0, 40, 0, u)),
    );
    expect(texty.length).toBeLessThan(6);
    expect(texty[0]!.text).toBe("90 %");
  });
});

describe("škála využití", () => {
  it("jde od bílé přes žlutou a oranžovou k červené", () => {
    expect(barvaVyuziti(0)).toBe("rgb(255, 255, 255)");
    expect(barvaVyuziti(0.4)).toBe("rgb(255, 209, 102)");
    expect(barvaVyuziti(0.75)).toBe("rgb(255, 154, 77)");
    expect(barvaVyuziti(1)).toBe("rgb(255, 77, 61)");
  });

  it("tah a tlak mají stejnou barvu a přetížení zůstává červené", () => {
    expect(barvaVyuziti(-0.3)).toBe(barvaVyuziti(0.3));
    expect(barvaVyuziti(2.5)).toBe("rgb(255, 77, 61)");
  });

  it("už malé využití je od nenamáhaného prutu rozeznat", () => {
    expect(barvaVyuziti(0.1)).not.toBe(barvaVyuziti(0));
  });
});

describe("čísla využití u mostu z mnoha prutů", () => {
  it("popíše jen nejvíc namáhané pruty; prut u meze má číslo vždycky", async () => {
    const { NEJVIC_CISEL, VZDY_OD } = await import("../src/vykres/cisla");
    const texty: string[] = [];
    const ctx = {
      save() {},
      restore() {},
      fillRect() {},
      strokeRect() {},
      measureText: (text: string) => ({ width: 6 * text.length }),
      fillText: (text: string) => texty.push(text),
    } as unknown as CanvasRenderingContext2D;
    // Čtyřicet prutů pod sebou, daleko od sebe: nic se nepřekrývá. Využití 1 % až 40 %.
    const polozky = Array.from({ length: 40 }, (_, i) => ({ a: { x: 0, y: 40 * i }, b: { x: 200, y: 40 * i }, vyuziti: (i + 1) / 100 }));
    nakresliCislaVyuziti(ctx, polozky);
    expect(texty).toHaveLength(NEJVIC_CISEL);
    expect(texty[0]).toBe("40 %");
    expect(texty.at(-1)).toBe("25 %");
    // Pruty u meze se popíšou všechny, i když jich je víc než strop.
    texty.length = 0;
    nakresliCislaVyuziti(ctx, polozky.map((p) => ({ ...p, vyuziti: VZDY_OD + p.vyuziti })));
    expect(texty).toHaveLength(40);
    // Malý most se popíše celý.
    texty.length = 0;
    nakresliCislaVyuziti(ctx, polozky.slice(0, 9));
    expect(texty).toHaveLength(9);
  });
});

describe("cenovky nejdražších prutů vedle čísel využití", () => {
  /** Leží dva popisky (střed, šířka, výška) přes sebe, nebo blíž než `mezera` pixelů? */
  const pres = (a: { x: number; y: number; sirka: number; vyska: number }, b: { x: number; y: number; sirka: number; vyska: number }, mezera = 0): boolean =>
    Math.abs(a.x - b.x) * 2 < a.sirka + b.sirka + 2 * mezera && Math.abs(a.y - b.y) * 2 < a.vyska + b.vyska + 2 * mezera;

  it("kreslení čísel vrátí místa, která popisky zabraly", () => {
    const { ctx, texty } = platno();
    const mista = nakresliCislaVyuziti(ctx, [prut(0, 0, 100, 0, 0.5), prut(0, 100, 100, 200, 0.25)]);
    expect(mista).toHaveLength(2);
    expect(mista.map((m) => [m.x, m.y])).toEqual(texty.map((t) => [t.x, t.y - 0.5]));
    for (const m of mista) expect(m.sirka).toBeGreaterThan(0);
  });

  it("cenovka šikmého prutu se číslu využití vyhne (dřív ležela přes něj), i číslům sousedů", () => {
    // Příhrada jako v 1-03 po zkoušce nanečisto: krajní šikmina, svislice a pás, každý s číslem.
    const sikmina = prut(0, 120, 110, 0, 0.1);
    const svislice = prut(110, 0, 110, 120, 0.02);
    const pas = prut(110, 0, 220, 0, 0.06);
    const cisla = platno();
    const popisky = nakresliCislaVyuziti(cisla.ctx, [sikmina, svislice, pas]);
    expect(popisky).toHaveLength(3);
    const cena = "15 839 Kč";
    const rozmer = { sirka: 6 * cena.length + 10, vyska: 15 };
    // Bez ohledu na čísla cenovka sedí těsně na čísle své šikminy (na obrazovce přes sebe)…
    const naslepo = platno();
    nakresliCenovky(naslepo.ctx, [{ a: sikmina.a, b: sikmina.b, text: cena }]);
    expect(naslepo.texty).toHaveLength(1);
    expect(popisky.some((p) => pres(p, { x: naslepo.texty[0]!.x, y: naslepo.texty[0]!.y - 0.5, ...rozmer }, 2))).toBe(true);
    // …a když je zná, najde si místo s odstupem od všech.
    const sOhledem = platno();
    nakresliCenovky(sOhledem.ctx, [{ a: sikmina.a, b: sikmina.b, text: cena }], popisky);
    expect(sOhledem.texty).toHaveLength(1);
    const cenovka = { x: sOhledem.texty[0]!.x, y: sOhledem.texty[0]!.y - 0.5, ...rozmer };
    for (const p of popisky) expect(pres(p, cenovka, 2)).toBe(false);
  });

  it("vyhne se i značce stavby: jejímu popisku a kroužku", () => {
    // Značka uprostřed prutu („Tady se most složí“) s popiskem nahoře vpravo; plátno 800 × 600.
    const texty: { text: string; x: number; y: number }[] = [];
    const ctx = new Proxy(
      {},
      {
        get: (_cil, jmeno) =>
          jmeno === "measureText" ? (text: string) => ({ width: 6 * text.length }) : jmeno === "fillText" ? (text: string, x: number, y: number) => texty.push({ text, x, y }) : () => {},
        set: () => true,
      },
    ) as unknown as CanvasRenderingContext2D;
    const kamera = { x: 0, y: 0, meritko: 20 };
    const rozmer = { sirka: 800, vyska: 600 };
    const mista = nakresliSlozeni(ctx, kamera, rozmer, { x: 0, y: 0 }, "Tady se most složí", "styčník mostovky nic nedrží");
    // Popisek (s oběma řádky) a kroužek kolem místa (střed plátna, poloměr 22 px).
    expect(mista).toHaveLength(2);
    expect(mista[1]).toEqual({ x: 400, y: 300, sirka: 44, vyska: 44 });
    expect(mista[0]!.sirka).toBeGreaterThan(6 * "styčník mostovky nic nedrží".length);
    expect(mista[0]!.y).toBeLessThan(300);
    // Vodorovný prut přes značku: cenovka by bez ohledu na ni visela nad jeho středem, v kroužku.
    const pas = { a: { x: 300, y: 300 }, b: { x: 500, y: 300 }, text: "9 000 Kč" };
    const rozmerCenovky = { sirka: 6 * pas.text.length + 10, vyska: 15 };
    texty.length = 0;
    nakresliCenovky(ctx, [pas]);
    expect(mista.some((m) => pres(m, { x: texty[0]!.x, y: texty[0]!.y - 0.5, ...rozmerCenovky }))).toBe(true);
    texty.length = 0;
    nakresliCenovky(ctx, [pas], mista);
    expect(texty.map((t) => t.text)).toEqual(["9 000 Kč"]);
    for (const m of mista) expect(pres(m, { x: texty[0]!.x, y: texty[0]!.y - 0.5, ...rozmerCenovky }, 2)).toBe(false);
  });

  it("když není volno nikde, cenovka se nakreslí stejně: čísla ustoupí, ne ona", () => {
    const { ctx, texty } = platno();
    // Popisky po celé ploše kolem prutu.
    const vsude = [];
    for (let x = -200; x <= 300; x += 20) for (let y = -200; y <= 200; y += 10) vsude.push({ x, y, sirka: 30, vyska: 13 });
    nakresliCenovky(ctx, [{ a: { x: 0, y: 0 }, b: { x: 100, y: 0 }, text: "9 000 Kč" }], vsude);
    expect(texty.map((t) => t.text)).toEqual(["9 000 Kč"]);
  });
});
