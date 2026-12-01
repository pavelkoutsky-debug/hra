// Rozbor mezery v mostovce pro značku při stavbě (hlášení hráče z 1-02: „lidé padají skrze
// položenou mostovku na zemi“).
import { describe, expect, it } from "vitest";
import { Kreslic } from "../src/data/kreslic";
import { KATALOG } from "../src/data/katalog";
import { cenaNavrhu } from "../src/data/cena";
import { dotazeniKBrehu, konecTahuMostovky, levnejsiPrut, mezeraUBrehuStojiZaRec, mostovkaMimoTrasy, mostovkaVypadaHotove, mostovkaZaBrehem, prutyMostovkyMimoTrasy, rozborMezery, vymenaMostovky } from "../src/data/mezery";
import { mezeryTras, zkontrolujNavrh } from "../src/data/navrh";
import { Editor } from "../src/editor/editor";
import type { Uroven } from "../src/data/uroven";
import { nactiKampan } from "../urovne/index";
import { RESENI } from "../urovne/reseni";

const kampan = nactiKampan();
const uroven = (id: string) => kampan.find((u) => u.id === id)!;
const cyklostezka = uroven("1-02");

type Prut = [string, [number, number], [number, number]];
function most(pruty: Prut[], id = "1-02") {
  const k = new Kreslic(id);
  for (const [prvek, a, b] of pruty) k.prut(prvek as Parameters<Kreslic["prut"]>[0], a, b);
  return k.navrh();
}
const D = "mostovka-drevo";
const L = "drevo-lehke";

describe("mostovka mimo cestu a levnější prut (hlášení o rozpočtu, první úroveň)", () => {
  it("počítá pruty z mostovky, které neleží na trase", () => {
    expect(mostovkaMimoTrasy(most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]], [D, [8, 0], [12, 0]]]), cyklostezka)).toBe(0);
    expect(mostovkaMimoTrasy(most([[D, [0, 0], [4, 0]], [D, [2, -3], [4, 0]], [D, [12, 0], [13, 0]], [L, [10, -3], [8, 0]]]), cyklostezka)).toBe(2);
    // Mosty autora mostovku mimo cestu nemají nikde.
    for (const u of kampan) for (const jmeno of ["pruchod", "rozpocet", "mistrovska"] as const) expect(mostovkaMimoTrasy(RESENI[u.id]![jmeno], u), `${u.id} ${jmeno}`).toBe(0);
  });

  it("levnější prut je nejlevnější obyčejný prut úrovně, když je levnější než mostovka", () => {
    expect(levnejsiPrut(uroven("1-01"), "mostovka-drevo")).toBe("drevo-lehke");
    expect(levnejsiPrut(uroven("1-03"), "mostovka-drevo")).toBe("drevo-lehke");
    expect(levnejsiPrut(uroven("1-01"), "drevo-lehke")).toBeNull();
  });
});

describe("výměna mostovky mimo cestu za levnější prut jedním klikem", () => {
  it("vybere pruty z mostovky mimo trasy, nejlevnější prut úrovně a spočítá úsporu", () => {
    const navrh = most([[D, [0, 0], [4, 0]], [D, [2, -3], [4, 0]], [D, [4, 0], [8, 0]], [L, [10, -3], [8, 0]], [D, [12, 0], [13, 0]]]);
    expect(prutyMostovkyMimoTrasy(navrh, cyklostezka)).toEqual([1, 4]);
    const vymena = vymenaMostovky(navrh, cyklostezka)!;
    expect(vymena.pruty).toEqual([1, 4]);
    expect(vymena.prvek).toBe("drevo-lehke");
    // Mostovka 2 500 Kč/m, Lehký trám 1 200 Kč/m: √13 m a 1 m.
    expect(Math.abs(vymena.usetri - 1300 * (Math.sqrt(13) + 1))).toBeLessThanOrEqual(1);
    const po = { ...navrh, pruty: navrh.pruty.map((p) => (vymena.pruty.includes(p.id) ? { ...p, prvek: vymena.prvek } : p)) };
    expect(cenaNavrhu(navrh) - cenaNavrhu(po)).toBe(vymena.usetri);
  });

  it("nic nenabídne: mostovka jen na cestě, úroveň bez levnějšího prutu, most, který se zvedá", () => {
    expect(vymenaMostovky(most([[D, [0, 0], [4, 0]], [L, [2, -3], [4, 0]]]), cyklostezka)).toBeNull();
    // Kapitola 2 má jen dřevěnou mostovku a ocel: levnější prut než mostovka tam není.
    expect(vymenaMostovky(most([[D, [0, 0], [4, 0]], [D, [0, 0], [2, -2]]], "2-01"), uroven("2-01"))).toBeNull();
    // Zvedací most: mostovka za opěrou bývá rameno křídla.
    const zvedaci = uroven("7-01");
    const z = zvedaci.trasy[0]!.zacatek;
    expect(vymenaMostovky(most([["mostovka-ocel", [z.x, z.y], [z.x - 3, z.y]]], "7-01"), zvedaci)).toBeNull();
    // Mosty autora nic k výměně nemají.
    for (const u of kampan) for (const jmeno of ["pruchod", "rozpocet", "mistrovska"] as const) expect(vymenaMostovky(RESENI[u.id]![jmeno], u), `${u.id} ${jmeno}`).toBeNull();
  });

  it("kolejiště a silniční mostovka mimo cestu se vymění za nejlevnější ocel", () => {
    const patra = uroven("6-04");
    const k = patra.trasy.find((t) => t.druh === "kolej")!.zacatek;
    const navrh = most([["kolejiste", [k.x, k.y], [k.x + 4, k.y]], ["kolejiste", [k.x + 4, k.y], [k.x + 4, k.y - 3]]], "6-04");
    expect(vymenaMostovky(navrh, patra)).toMatchObject({ pruty: [1], prvek: "ocel-lehka" });
    // Silniční mostovka položená na kolej leží na cestě, jen jiného druhu: nepatří tam obyčejný
    // prut, ale kolejiště, a výměna se proto nenabízí (nález recenze M19).
    const silnicni = patra.povolenePrvky.find((id) => KATALOG[id].druh === "mostovka" && id !== "kolejiste")!;
    const naKoleji = most([[silnicni, [k.x, k.y], [k.x + 4, k.y]]], "6-04");
    expect(mostovkaMimoTrasy(naKoleji, patra)).toBe(1);
    expect(vymenaMostovky(naKoleji, patra)).toBeNull();
  });
});

describe("kde končí tah mostovky, který vyjede za konec trasy", () => {
  it("lávka 1-02 (trasa 0 až 12 m): tah z trasy za její konec končí na kraji břehu", () => {
    const lavka: Uroven = cyklostezka;
    expect(konecTahuMostovky("mostovka-drevo", { x: 0, y: 0 }, { x: 13, y: 0 }, lavka)).toEqual({ x: 12, y: 0 });
    expect(konecTahuMostovky("mostovka-drevo", { x: 8, y: 0 }, { x: 17, y: 0 }, lavka)).toEqual({ x: 12, y: 0 });
    expect(konecTahuMostovky("mostovka-drevo", { x: 12, y: 0 }, { x: -2, y: 0 }, lavka)).toEqual({ x: 0, y: 0 });
    // Tah, který na trase zůstane, který na jejím konci začíná, který vede šikmo, a jiný prvek.
    expect(konecTahuMostovky("mostovka-drevo", { x: 0, y: 0 }, { x: 12, y: 0 }, lavka)).toBeNull();
    expect(konecTahuMostovky("mostovka-drevo", { x: 12, y: 0 }, { x: 13, y: 0 }, lavka)).toBeNull();
    expect(konecTahuMostovky("mostovka-drevo", { x: 0, y: 0 }, { x: -1, y: 0 }, lavka)).toBeNull();
    expect(konecTahuMostovky("mostovka-drevo", { x: 8, y: 0 }, { x: 13, y: -3 }, lavka)).toBeNull();
    expect(konecTahuMostovky("drevo-lehke", { x: 8, y: 0 }, { x: 13, y: 0 }, lavka)).toBeNull();
  });

  it("u mostu, který se zvedá, se nekrátí (rameno za opěrou), a kolejiště se řídí kolejí", () => {
    const zvedaci = kampan.find((x) => x.pohyb)!;
    const trasa = zvedaci.trasy[0]!;
    const zleva = Math.min(trasa.zacatek.x, trasa.konec.x);
    const zprava = Math.max(trasa.zacatek.x, trasa.konec.x);
    const mostovka = zvedaci.povolenePrvky.find((id) => KATALOG[id].druh === "mostovka")!;
    expect(konecTahuMostovky(mostovka, { x: zleva + 1, y: trasa.zacatek.y }, { x: zprava + 3, y: trasa.zacatek.y }, zvedaci)).toBeNull();
    const trat = kampan.find((x) => !x.pohyb && x.trasy.some((t) => t.druh === "kolej"))!;
    const kolej = trat.trasy.find((t) => t.druh === "kolej")!;
    const kz = Math.min(kolej.zacatek.x, kolej.konec.x);
    const kk = Math.max(kolej.zacatek.x, kolej.konec.x);
    expect(konecTahuMostovky("kolejiste", { x: kz + 1, y: kolej.zacatek.y }, { x: kk + 2, y: kolej.zacatek.y }, trat)).toEqual({ x: kk, y: kolej.konec.y });
  });

  it("konce tras všech úrovní kampaně leží na rastru (jinak by tah neměl kde skončit)", () => {
    for (const u of kampan) for (const t of u.trasy) for (const b of [t.zacatek, t.konec]) expect(Number.isInteger(b.x) && Number.isInteger(b.y), u.id).toBe(true);
  });
});

describe("rozbor mezery v mostovce", () => {
  it("mostovka přes kraj břehu bez styčníku: značka na kraji břehu, i když most vypadá hotově", () => {
    // Tah 0 → 13 m, jak ho editor dělil před opravou: 4 + 3 + 3 + 3 m.
    const n = most([
      [D, [0, 0], [4, 0]],
      [D, [4, 0], [7, 0]],
      [D, [7, 0], [10, 0]],
      [D, [10, 0], [13, 0]],
      [L, [2, -3], [4, 0]],
      [L, [10, -3], [7, 0]],
      [L, [10, -3], [10, 0]],
    ]);
    const nalez = rozborMezery(n, cyklostezka);
    expect(nalez).toMatchObject({ druh: "presah", misto: { x: 12, y: 0 }, prut: 3, mezera: { od: 10, do: 12 } });
    expect(mostovkaVypadaHotove(n, cyklostezka)).toBe(true);
  });

  it("mostovka po svazích a dně údolí: lidé jdou po trase nahoře, mostovka leží mimo ni", () => {
    const n = most([
      [D, [0, 0], [2, -3]],
      [D, [2, -3], [6, -3]],
      [D, [6, -3], [10, -3]],
      [D, [10, -3], [12, 0]],
    ]);
    const nalez = rozborMezery(n, cyklostezka);
    expect(nalez?.druh).toBe("mimo-trasu");
    expect(nalez?.mezera).toMatchObject({ od: 0, do: 12 });
    // Ze dvou čtyřmetrových dílů na dně (stejný překryv) bere první.
    expect(nalez?.prut).toBe(1);
    expect(mostovkaVypadaHotove(n, cyklostezka)).toBe(true);
  });

  it("mostovka, která na břeh nedosáhne, a díra uprostřed; rozestavěný most nevypadá hotově", () => {
    const kratka = most([
      [D, [0, 0], [4, 0]],
      [D, [4, 0], [8, 0]],
      [D, [8, 0], [11, 0]],
    ]);
    expect(rozborMezery(kratka, cyklostezka)).toMatchObject({ druh: "breh", misto: { x: 11, y: 0 }, prut: null });
    expect(mostovkaVypadaHotove(kratka, cyklostezka)).toBe(false);
    const zprava = most([[D, [12, 0], [8, 0]]]);
    expect(rozborMezery(zprava, cyklostezka)).toMatchObject({ druh: "breh", misto: { x: 8, y: 0 } });
    expect(rozborMezery(most([]), cyklostezka)).toMatchObject({ druh: "breh", misto: { x: 0, y: 0 } });
    const dira = most([
      [D, [0, 0], [4, 0]],
      [D, [8, 0], [12, 0]],
    ]);
    expect(rozborMezery(dira, cyklostezka)).toMatchObject({ druh: "uprostred", misto: { x: 6, y: 0 }, mezera: { od: 4, do: 8 } });
    expect(mostovkaVypadaHotove(dira, cyklostezka)).toBe(false);
  });

  it("mostovka od břehu k břehu žádnou mezeru nemá", () => {
    for (const r of [RESENI["1-02"]!.pruchod, RESENI["1-02"]!.mistrovska]) {
      expect(rozborMezery(r, cyklostezka)).toBeNull();
      expect(mostovkaVypadaHotove(r, cyklostezka)).toBe(false);
    }
  });

  it("mostovka jen na břehu za koncem trasy se hlásí; mosty autorů ji nemají", () => {
    const n = most([
      [D, [0, 0], [4, 0]],
      [D, [4, 0], [8, 0]],
      [D, [8, 0], [12, 0]],
      [D, [12, 0], [16, 0]],
      [L, [2, -3], [4, 0]],
      [L, [10, -3], [8, 0]],
    ]);
    expect(mezeryTras(n, cyklostezka)).toEqual([]);
    expect(mostovkaZaBrehem(n, cyklostezka)).toEqual({ prut: 3, misto: { x: 14, y: 0 } });
    for (const u of kampan) {
      const r = RESENI[u.id];
      if (!r) continue;
      for (const navrh of [r.pruchod, r.rozpocet, r.mistrovska, ...(r.vyzvy ?? []).map((v) => v.navrh)]) {
        expect(mostovkaZaBrehem(navrh, u), u.id).toBeNull();
        expect(rozborMezery(navrh, u), u.id).toBeNull();
      }
    }
  });
});

describe("dotažení mostovky k břehu jedním tlačítkem (110 zkoušek za týden skončilo mezerou u břehu)", () => {
  it("nabídne úsek od volného konce mostovky ke kraji břehu, prvkem sousedního dílu; u obou břehů oba", () => {
    // 1-02 (trasa 0 až 12 m): mostovka 0 → 8 m, k pravému břehu chybí 4 m.
    const vpravo = most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]]]);
    expect(rozborMezery(vpravo, cyklostezka)).toMatchObject({ druh: "breh" });
    expect(dotazeniKBrehu(vpravo, cyklostezka)).toEqual([{ od: { x: 8, y: 0 }, k: { x: 12, y: 0 }, prvek: D, metru: 4 }]);
    // Mostovka jen uprostřed (z podpěr z kotev by ji hráč takhle nenakreslil, Import ano): oba břehy.
    const uprostred = most([[D, [3, 0], [7, 0]], [D, [7, 0], [9, 0]]]);
    expect(dotazeniKBrehu(uprostred, cyklostezka)).toEqual([
      { od: { x: 3, y: 0 }, k: { x: 0, y: 0 }, prvek: D, metru: 3 },
      { od: { x: 9, y: 0 }, k: { x: 12, y: 0 }, prvek: D, metru: 3 },
    ]);
    // Kolejiště se dotahuje kolejištěm: prvek se bere ze sousedního dílu.
    const trat = uroven("6-01");
    const t = trat.trasy[0]!;
    const kolej = most([["kolejiste", [t.zacatek.x, t.zacatek.y], [t.zacatek.x + 6, t.zacatek.y]]], "6-01");
    expect(dotazeniKBrehu(kolej, trat)).toEqual([{ od: { x: t.zacatek.x + 6, y: t.zacatek.y }, k: { x: t.konec.x, y: t.konec.y }, prvek: "kolejiste", metru: t.konec.x - t.zacatek.x - 6 }]);
  });

  it("nic nenabídne: mostovka od břehu k břehu, žádná mostovka, díra uprostřed, přesah a mostovka mimo trasu", () => {
    expect(dotazeniKBrehu(most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]], [D, [8, 0], [12, 0]]]), cyklostezka)).toEqual([]);
    expect(dotazeniKBrehu(most([[L, [0, 0], [3, 2]]]), cyklostezka)).toEqual([]);
    // Díra uprostřed není u břehu: chybí kus mezi dvěma díly, ten si hráč dokreslí sám.
    expect(dotazeniKBrehu(most([[D, [0, 0], [4, 0]], [D, [8, 0], [12, 0]]]), cyklostezka)).toEqual([]);
    // Přesah (díl přes kraj břehu bez styčníku) a mostovka po svahu mimo trasu: nechybí díl, ale
    // styčník nebo trasa; dotažení by přes ně položilo druhou mostovku.
    const presah = most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]], [D, [8, 0], [13, 0]]]);
    expect(rozborMezery(presah, cyklostezka)).toMatchObject({ druh: "presah" });
    expect(dotazeniKBrehu(presah, cyklostezka)).toEqual([]);
    const poSvahu = most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]], [D, [8, 0], [12, -2]]]);
    expect(rozborMezery(poSvahu, cyklostezka)).toMatchObject({ druh: "mimo-trasu" });
    expect(dotazeniKBrehu(poSvahu, cyklostezka)).toEqual([]);
    // Mosty autora nic k dotažení nemají.
    for (const u of kampan) for (const jmeno of ["pruchod", "rozpocet", "mistrovska"] as const) expect(dotazeniKBrehu(RESENI[u.id]![jmeno], u), `${u.id} ${jmeno}`).toEqual([]);
  });

  it("editor díly položí jako tah: dělení podle největší délky, jeden krok Zpět, prvek v ruce i výběr zůstávají", () => {
    // 1-03 (16 m, mostovka nejvýš 4 m): mostovka 0 → 4 m, k pravému břehu chybí 12 m: tři díly.
    const silnice = uroven("1-03");
    const navrh = most([[D, [0, 0], [4, 0]], [L, [0, 0], [4, 3]]], "1-03");
    const e = new Editor(silnice, navrh);
    e.zvolPrvek(L);
    e.vyberJenPrut(1);
    const useky = dotazeniKBrehu(e.navrh, silnice);
    expect(useky).toEqual([{ od: { x: 4, y: 0 }, k: { x: 16, y: 0 }, prvek: D, metru: 12 }]);
    // Nanečisto se nic nezmění; hra podle toho tlačítko nabídne.
    expect(e.dotahniMostovku(useky, true)).toEqual({ useku: 1, dilu: 3, metru: 12 });
    expect(e.navrh).toBe(navrh);
    expect(e.lzeZpet).toBe(false);
    expect(e.dotahniMostovku(useky)).toEqual({ useku: 1, dilu: 3, metru: 12 });
    expect(e.navrh.pruty.map((p) => p.prvek)).toEqual([D, L, D, D, D]);
    expect(e.navrh.stycniky.filter((st) => st.y === 0).map((st) => st.x).sort((p, q) => p - q)).toEqual([0, 4, 8, 12, 16]);
    expect(mezeryTras(e.navrh, silnice)).toEqual([]);
    expect(zkontrolujNavrh(e.navrh, silnice).filter((p) => p.druh !== "nad-rozpocet")).toEqual([]);
    expect(e.posledniAkce).toBe("dotazeni");
    expect(e.prvek).toBe(L);
    expect([...e.vybranePruty]).toEqual([1]);
    // Dotaženo: podruhé už není co.
    expect(dotazeniKBrehu(e.navrh, silnice)).toEqual([]);
    e.zpet();
    expect(e.navrh).toBe(navrh);
    expect(e.lzeZpet).toBe(false);
  });

  it("úsek, který pravidla úrovně nedovolí, vynechá: tlačítko se pak nenabízí", () => {
    // Údolí 1-02 se zakázanou zónou přes pravý konec cesty: mostovka tam vést nesmí.
    const seZonou: Uroven = { ...cyklostezka, zakazaneZony: [{ xMin: 9, xMax: 11, yMin: -1, yMax: 1 }] };
    const navrh = most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]]]);
    const e = new Editor(seZonou, navrh);
    const useky = dotazeniKBrehu(navrh, seZonou);
    expect(useky).toHaveLength(1);
    expect(e.dotahniMostovku(useky, true)).toEqual({ useku: 0, dilu: 0, metru: 0 });
    expect(e.dotahniMostovku(useky)).toEqual({ useku: 0, dilu: 0, metru: 0 });
    expect(e.navrh).toBe(navrh);
    expect(e.lzeZpet).toBe(false);
    // Na druhé straně (mostovka 4 → 12 m) zóna nevadí: dotáhne se jen levý břeh.
    const vlevo = most([[D, [4, 0], [8, 0]], [D, [8, 0], [12, 0]]]);
    const l = new Editor(cyklostezka, vlevo);
    expect(l.dotahniMostovku(dotazeniKBrehu(vlevo, cyklostezka))).toEqual({ useku: 1, dilu: 1, metru: 4 });
    expect(mezeryTras(l.navrh, cyklostezka)).toEqual([]);
  });
});

describe("mezera u břehu při stavbě: značka dřív, než ji ukáže zkouška (hraní 1-02 a 1-03)", () => {
  const D4: Prut[] = [[D, [0, 0], [4, 0]]];
  const D8: Prut[] = [...D4, [D, [4, 0], [8, 0]]];
  const vzpera1: Prut = [L, [2, -3], [4, 0]];
  const vzpera2: Prut = [L, [10, -3], [8, 0]];

  it("chybí nejvýš jeden díl: ozve se po prvním jiném prutu, nebo když výkres chvíli stojí", () => {
    // 1-02, mostovka 0–8 m z 12 (chybí čtyřmetrový díl): uprostřed kreslení mostovky mlčí.
    expect(mezeraUBrehuStojiZaRec(most(D8), cyklostezka, false)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(most(D8), cyklostezka, true)).toBe(true);
    // Se vzpěrami (hráč staví něco jiného) hned.
    expect(mezeraUBrehuStojiZaRec(most([...D8, vzpera1]), cyklostezka, false)).toBe(true);
    expect(mezeraUBrehuStojiZaRec(most([...D8, vzpera1, vzpera2]), cyklostezka, false)).toBe(true);
    // Vzpěry napřed a mostovka po nich: poslední prut je mostovka, čeká se na klid.
    expect(mezeraUBrehuStojiZaRec(most([vzpera1, vzpera2, ...D8]), cyklostezka, false)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(most([vzpera1, vzpera2, ...D8]), cyklostezka, true)).toBe(true);
    // Mostovka 0–11 m (chybí metr) a 1-03 s mostovkou 0–12 m z 16.
    expect(mezeraUBrehuStojiZaRec(most([...D8, [D, [8, 0], [11, 0]]]), cyklostezka, true)).toBe(true);
    const auto = most([...D8, [D, [8, 0], [12, 0]]], "1-03");
    expect(mezeraUBrehuStojiZaRec(auto, uroven("1-03"), false)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(auto, uroven("1-03"), true)).toBe(true);
    // Mezera u levého břehu (díly 12→8→4) stejně.
    const zprava = most([[D, [12, 0], [8, 0]], [D, [8, 0], [4, 0]], vzpera1]);
    expect(rozborMezery(zprava, cyklostezka)).toMatchObject({ druh: "breh", mezera: { od: 0, do: 4 } });
    expect(mezeraUBrehuStojiZaRec(zprava, cyklostezka, false)).toBe(true);
  });

  it("chybí víc dílů: mlčí, dokud hráč nepoloží dvakrát tolik jiných prutů (mostovku zjevně opustil)", () => {
    // 1-02, mostovka 0–4 m: chybí 8 m, dva díly. Klid ani tři vzpěry nestačí, čtyři ano.
    expect(mezeraUBrehuStojiZaRec(most(D4), cyklostezka, true)).toBe(false);
    const jine: Prut[] = [vzpera1, [L, [2, -3], [0, 0]], [L, [4, 0], [4, 3]], [L, [0, 0], [4, 3]]];
    expect(mezeraUBrehuStojiZaRec(most([...D4, ...jine.slice(0, 3)]), cyklostezka, true)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(most([...D4, ...jine]), cyklostezka, false)).toBe(true);
    // Jakmile hráč v mostovce pokračuje, značka zase mizí (poslední prut je mostovka, chybí díl).
    expect(mezeraUBrehuStojiZaRec(most([...D4, ...jine, [D, [4, 0], [8, 0]]]), cyklostezka, false)).toBe(false);
  });

  it("neozve se: žádná mostovka, díra uprostřed, přesah, mostovka mimo trasu a most od břehu k břehu", () => {
    expect(mezeraUBrehuStojiZaRec(most([vzpera1, vzpera2]), cyklostezka, true)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(most([[D, [0, 0], [4, 0]], [D, [8, 0], [12, 0]], vzpera1, vzpera2]), cyklostezka, true)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]], [D, [8, 0], [13, 0]], vzpera1]), cyklostezka, true)).toBe(false);
    expect(mezeraUBrehuStojiZaRec(most([[D, [0, 0], [4, 0]], [D, [4, 0], [8, 0]], [D, [8, 0], [12, 0]], vzpera1]), cyklostezka, true)).toBe(false);
  });

  it("žádný most autora značku nedostane, hotový ani stavěný prut po prutu v pořadí návrhu", () => {
    const sKrokem: string[] = [];
    for (const u of kampan) {
      for (const jmeno of ["pruchod", "rozpocet", "mistrovska"] as const) {
        const navrh = RESENI[u.id]![jmeno];
        expect(mezeraUBrehuStojiZaRec(navrh, u, true), `${u.id} ${jmeno}`).toBe(false);
        for (let n = 1; n < navrh.pruty.length; n++) {
          const pruty = navrh.pruty.slice(0, n);
          const cast = { ...navrh, pruty, stycniky: navrh.stycniky.filter((s) => pruty.some((p) => p.a === s.id || p.b === s.id)) };
          if (mezeraUBrehuStojiZaRec(cast, u, false)) sKrokem.push(`${u.id} ${jmeno} ${n}`);
        }
      }
    }
    // Jen dvoukřídlý most 7-02: po mostovce prvního křídla (chybí dva díly) má autor píst a čtyři
    // pruty příhrady, než začne druhé křídlo. Kdo staví křídlo po křídle, značku na chvíli uvidí.
    expect(sKrokem).toEqual(["7-02 pruchod 7", "7-02 pruchod 8"]);
  });
});
