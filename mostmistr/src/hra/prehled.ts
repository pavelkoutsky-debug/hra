// Přehled kampaně: kapitoly, karty úrovní s náhledem výkresu, medailemi a zámky.

import { PRIPADY } from "../../urovne/havarie/index";
import { zakladVyzev } from "../../urovne/vyzvy";
import { cisloPripadu, otevrenePripady, stavOpravy, type PripadHavarie } from "../data/havarie";
import { kapitolaUrovne, zamkyKampane, type Zamek } from "../data/kampan";
import { BEZ_MEDAILI } from "../data/ulozeni";
import { prahyVyzev } from "../data/vyzvy";
import type { Denik } from "../denik/denik";
import { predOdchodem, stopkyViditelnosti } from "../denik/prohlizec";
import type { Uroven } from "../data/uroven";
import { prvek, udaj } from "../ui/dom";
import { koruny } from "../ui/formaty";
import { jeKlicTextu, nazevUrovne, t } from "../ui/slovnik";
import { celyVyrez } from "../vykres/kamera";
import { nakresliNahledMostu } from "../vykres/list";
import { nakresliNavrh } from "../vykres/navrh";
import { nakresliVykres } from "../vykres/vykres";
import { znackyMedaili } from "./medaile";
import { OZNAMENI_M12, type Uloziste } from "./uloziste";
import { pripojVazbu } from "./vazba";
import { popisVyzev, stupneVyzev } from "./vyzvy";
import { pripojZaznam } from "./zaznam";

const SIRKA_NAHLEDU = 280;
/** Kolik kliknutí mimo odkazy si deník z jedné návštěvy přehledu zapíše. */
const NEJVIC_KLIKU_V_DENIKU = 6;
const VYSKA_NAHLEDU = 170;

/** Nakreslí na kartu zmenšený výkres úrovně s rozpracovaným mostem. */
function nakresliNahled(canvas: HTMLCanvasElement, uroven: Uroven, uloziste: Uloziste): void {
  const hustota = window.devicePixelRatio || 1;
  canvas.width = Math.round(SIRKA_NAHLEDU * hustota);
  canvas.height = Math.round(VYSKA_NAHLEDU * hustota);
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  ctx.setTransform(hustota, 0, 0, hustota, 0, 0);
  const rozmer = { sirka: SIRKA_NAHLEDU, vyska: VYSKA_NAHLEDU };
  const kamera = celyVyrez(uroven.vyrez, rozmer, 4);
  nakresliVykres(ctx, { uroven, kamera, rozmer, kurzor: null, nahled: true });
  const navrh = uloziste.navrh(uroven.id);
  if (navrh) {
    nakresliNavrh(ctx, kamera, rozmer, {
      navrh,
      vybranePruty: new Set(),
      vybraneStycniky: new Set(),
      tah: null,
      zacatek: null,
      problemy: [],
      obalka: null,
    });
  }
}

function kartaUrovne(uroven: Uroven, zamek: Zamek | null, uloziste: Uloziste): HTMLElement {
  const rekord = uloziste.rekord(uroven.id);
  const odemceno = uloziste.odemcenoVse || zamek === null;

  const polozka = document.createElement("li");
  polozka.className = "karta";
  polozka.dataset.uroven = uroven.id;
  polozka.dataset.zamceno = String(!odemceno);
  if (uroven.zkouskova) polozka.dataset.zkouskova = "true";

  const obal = document.createElement(odemceno ? "a" : "div");
  obal.className = "karta__obal";
  if (obal instanceof HTMLAnchorElement) obal.href = `?uroven=${uroven.id}`;

  const nahled = document.createElement("canvas");
  nahled.className = "karta__nahled";
  nahled.setAttribute("aria-hidden", "true");
  nakresliNahled(nahled, uroven, uloziste);

  const hlavicka = document.createElement("span");
  hlavicka.className = "karta__hlavicka";
  const id = document.createElement("span");
  id.className = "karta__id";
  id.textContent = uroven.id;
  const nazev = document.createElement("span");
  nazev.className = "karta__nazev";
  nazev.textContent = nazevUrovne(uroven);
  hlavicka.append(id, nazev);
  if (uroven.zkouskova) {
    // Zkouška kapitoly: bez ukázky a bez nápovědy. Štítek to řekne dřív, než ji hráč otevře.
    const stitek = document.createElement("span");
    stitek.className = "karta__stitek";
    stitek.textContent = t("prehled.zkouska");
    stitek.title = t("prehled.zkouska.popis");
    hlavicka.append(stitek);
  }

  const stav = document.createElement("span");
  stav.className = "karta__stav";
  if (!odemceno && zamek) {
    stav.textContent =
      zamek.druh === "uroven"
        ? t("prehled.zamceno", { uroven: zamek.uroven })
        : t(zamek.zbyva === 1 ? "prehled.zamceno.kapitola.jedna" : "prehled.zamceno.kapitola", { kapitola: zamek.kapitola, zbyva: zamek.zbyva });
  } else {
    const { znaky, popis } = znackyMedaili(uroven, rekord?.medaile ?? BEZ_MEDAILI);
    const medaile = document.createElement("span");
    medaile.className = "karta__medaile";
    medaile.textContent = znaky;
    medaile.title = popis;
    medaile.setAttribute("aria-label", popis);
    const cena = document.createElement("span");
    const nejlepsi = rekord?.nejlepsiCena ?? null;
    cena.textContent =
      nejlepsi !== null
        ? t("prehled.nejlepsiCena", { cena: koruny(nejlepsi) })
        : t(uloziste.navrh(uroven.id)?.pruty.length ? "prehled.rozpracovano" : "prehled.nezkouseno");
    stav.append(medaile, cena);
    // Výzvy o efektivitu: součet stupňů, jakmile je úroveň projitá.
    const zaklad = rekord?.medaile.pruchod ? zakladVyzev(uroven) : null;
    if (zaklad) {
      const prahy = prahyVyzev(zaklad);
      const vyzvy = document.createElement("span");
      vyzvy.className = "karta__vyzvy";
      const { soucet } = stupneVyzev(prahy, rekord);
      vyzvy.textContent = t("vyzvy.prehled", { soucet });
      vyzvy.title = popisVyzev(prahy, rekord);
      vyzvy.dataset.vyzvy = String(soucet);
      stav.append(vyzvy);
    }
  }

  obal.append(nahled, hlavicka, stav);
  polozka.append(obal);
  return polozka;
}

/** Karta případu Havarijní komise: náhled spadlého mostu (nebo rozdělané opravy), název a stav. */
function kartaPripadu(pripad: PripadHavarie, otevreny: boolean, uloziste: Uloziste): HTMLElement {
  const { uroven } = pripad;
  const uzavreno = uloziste.havarie[uroven.id];
  const polozka = document.createElement("li");
  // Vlastní třída, ne „karta“: karty jsou úrovně kampaně a tak je počítají přehled i testy.
  polozka.className = "pripad";
  polozka.dataset.pripad = uroven.id;
  polozka.dataset.zamceno = String(!otevreny);
  polozka.dataset.uzavreno = String(uzavreno ?? 0);

  const obal = document.createElement(otevreny ? "a" : "div");
  obal.className = "karta__obal";
  if (obal instanceof HTMLAnchorElement) obal.href = `?uroven=${uroven.id}`;

  const nahled = document.createElement("canvas");
  nahled.className = "karta__nahled";
  nahled.setAttribute("aria-hidden", "true");
  const hustota = window.devicePixelRatio || 1;
  nahled.width = Math.round(SIRKA_NAHLEDU * hustota);
  nahled.height = Math.round(VYSKA_NAHLEDU * hustota);
  const ctx = nahled.getContext("2d", { alpha: false });
  const rozdelany = uloziste.navrh(uroven.id);
  if (ctx) {
    ctx.setTransform(hustota, 0, 0, hustota, 0, 0);
    nakresliNahledMostu(ctx, uroven, rozdelany ?? pripad.most, SIRKA_NAHLEDU, VYSKA_NAHLEDU);
  }

  const hlavicka = document.createElement("span");
  hlavicka.className = "karta__hlavicka";
  const cislo = document.createElement("span");
  cislo.className = "karta__id";
  cislo.textContent = t("komise.pripad", { cislo: cisloPripadu(uroven.id) });
  const nazev = document.createElement("span");
  nazev.className = "karta__nazev";
  nazev.textContent = nazevUrovne(uroven);
  hlavicka.append(cislo, nazev);

  const stav = document.createElement("span");
  stav.className = "karta__stav";
  if (!otevreny) stav.textContent = t("komise.zamceno", { kapitola: pripad.kapitola });
  else if (uzavreno !== undefined) stav.textContent = t(uzavreno === 1 ? "komise.uzavreno.jedna" : "komise.uzavreno", { zmen: uzavreno });
  else stav.textContent = t(rozdelany && stavOpravy(pripad, rozdelany).zmeny.length > 0 ? "komise.rozpracovano" : "komise.ceka");

  obal.append(nahled, hlavicka, stav);
  polozka.append(obal);
  return polozka;
}

/** Oddíl Havarijní komise pod kapitolami kampaně; bez případů zůstane schovaný. */
function vykresliKomisi(kampan: readonly Uroven[], uloziste: Uloziste): void {
  const oddil = udaj("prehled-komise");
  oddil.hidden = PRIPADY.length === 0;
  if (PRIPADY.length === 0) return;
  const projite = new Set(kampan.filter((u) => uloziste.rekord(u.id)?.medaile.pruchod === true).map((u) => u.id));
  const postup = uloziste.havarie;
  const otevrene = otevrenePripady(PRIPADY, projite, postup);
  const nadpis = document.createElement("h1");
  nadpis.textContent = t("komise.nadpis");
  const tema = document.createElement("p");
  tema.className = "kapitola__tema";
  const uzavreno = PRIPADY.filter((p) => postup[p.uroven.id] !== undefined).length;
  tema.textContent = `${t("komise.tema")} ${t("komise.postup", { uzavreno, pripadu: PRIPADY.length })}`;
  const seznam = document.createElement("ol");
  seznam.className = "kapitola__urovne";
  seznam.append(...PRIPADY.map((pripad) => kartaPripadu(pripad, uloziste.odemcenoVse || otevrene.has(pripad.uroven.id), uloziste)));
  oddil.dataset.uzavreno = String(uzavreno);
  oddil.replaceChildren(nadpis, tema, seznam);
}

/** Kolik toho hráč v kampani dokázal: projité úrovně, medaile a stupně výzev o efektivitu. */
export function postupKampani(
  kampan: readonly Uroven[],
  uloziste: Uloziste,
): { projito: number; medaili: number; medailiCelkem: number; vyzev: number; vyzevCelkem: number } {
  const postup = { projito: 0, medaili: 0, medailiCelkem: 0, vyzev: 0, vyzevCelkem: 0 };
  for (const uroven of kampan) {
    const rekord = uloziste.rekord(uroven.id);
    const medaile = rekord?.medaile ?? BEZ_MEDAILI;
    if (medaile.pruchod) postup.projito += 1;
    // Medaili za rozpočet a mistrovskou má jen úroveň, která je uděluje.
    postup.medailiCelkem += 1 + Number(uroven.inzenyrskyRozpocet !== null) + Number(uroven.mistrovska !== null);
    postup.medaili +=
      Number(medaile.pruchod) +
      Number(medaile.rozpocet && uroven.inzenyrskyRozpocet !== null) +
      Number(medaile.mistrovska && uroven.mistrovska !== null);
    const zaklad = zakladVyzev(uroven);
    if (zaklad) {
      postup.vyzevCelkem += 9;
      // Stupně výzev se počítají jen na projité úrovni, stejně jako je ukazuje její karta.
      if (medaile.pruchod) postup.vyzev += stupneVyzev(prahyVyzev(zaklad), rekord).soucet;
    }
  }
  return postup;
}

/** Krok nahoře v přehledu: kam hráče pustit a jestli je nový (nic neprošel a nic nerozestavěl). */
export interface StartPrehledu {
  uroven: Uroven;
  novy: boolean;
}

/**
 * Kam vede výrazný krok nahoře v přehledu. Nový hráč (žádná projitá ani rozestavěná úroveň
 * kampaně) jde rovnou do první úrovně. Kdo už hrál, pokračuje rozestavěnou úrovní, kterou ještě
 * neprošel, jinak první odemčenou neprojitou. Po projití celé kampaně null.
 */
export function startPrehledu(
  kampan: readonly Uroven[],
  stav: (id: string) => { projita: boolean; rozestavena: boolean },
  odemcenoVse = false,
): StartPrehledu | null {
  const stavy = kampan.map((u) => stav(u.id));
  const prvni = kampan[0];
  if (!prvni) return null;
  if (stavy.every((s) => !s.projita && !s.rozestavena)) return { uroven: prvni, novy: true };
  const zamky = zamkyKampane(
    kampan.map((u) => u.id),
    (id) => stavy[kampan.findIndex((u) => u.id === id)]!,
  );
  const rozestavena = kampan.findIndex((_, i) => !stavy[i]!.projita && stavy[i]!.rozestavena);
  const odemcena = kampan.findIndex((_, i) => !stavy[i]!.projita && (odemcenoVse || zamky[i] === null));
  const kam = rozestavena >= 0 ? rozestavena : odemcena;
  return kam >= 0 ? { uroven: kampan[kam]!, novy: false } : null;
}

/** Klíč v paměti panelu: nový hráč si v téhle záložce rozbalil celou kampaň. */
const KLIC_CELE_KAMPANE = "mostmistr.celaKampan";

function celaKampanRozbalena(): boolean {
  try {
    return window.sessionStorage.getItem(KLIC_CELE_KAMPANE) === "1";
  } catch {
    return false;
  }
}

function zapamatujCelouKampan(): void {
  try {
    window.sessionStorage.setItem(KLIC_CELE_KAMPANE, "1");
  } catch {
    // Bez paměti panelu se přehled po návratu zase zúží; nic se tím neztratí.
  }
}

/** Kam vede odkaz v přehledu, krátkým kódem pro deník; null u odkazů, které se nesledují. */
function kamVedeOdkaz(odkaz: Element): string | null {
  if (odkaz.matches('[data-akce="prehled-start"]')) return (odkaz as HTMLElement).dataset.stav ?? null;
  if (odkaz.closest(".karta")) return "karta";
  if (odkaz.closest(".pripad")) return "komise";
  if (odkaz.matches('[data-akce="otevrit-sandbox"]')) return "sandbox";
  if (odkaz.matches('[data-akce="otevrit-list"]')) return "list";
  if ((odkaz.getAttribute("href") ?? "").endsWith("zkusebna.html")) return "zkusebna";
  return null;
}

/** Spustí přehled kampaně. `hlaseni` je zpráva, kterou má přehled ukázat nahoře (neznámá úroveň). */
export function spustPrehled(kampan: readonly Uroven[], uloziste: Uloziste, denik: Denik, hlaseni = ""): void {
  prvek("#obrazovka-prehled", HTMLElement).hidden = false;
  const kapitoly = prvek(".prehled__kapitoly", HTMLElement);
  const volba = prvek("#odemknout-vse", HTMLInputElement);

  const vykresli = (): void => {
    const cisla = [...new Set(kampan.map((u) => kapitolaUrovne(u.id)))];
    const zamky = zamkyKampane(
      kampan.map((u) => u.id),
      (id) => ({
        projita: uloziste.rekord(id)?.medaile.pruchod === true,
        rozestavena: (uloziste.navrh(id)?.pruty.length ?? 0) > 0,
      }),
    );
    kapitoly.replaceChildren(
      ...cisla.map((cislo) => {
        const oddil = document.createElement("section");
        oddil.className = "kapitola";
        const klicNazvu = `kapitola.${cislo}.nazev`;
        const klicTematu = `kapitola.${cislo}.tema`;
        const nadpis = document.createElement("h1");
        nadpis.textContent = t("prehled.kapitola", { cislo, nazev: jeKlicTextu(klicNazvu) ? t(klicNazvu) : "" });
        const tema = document.createElement("p");
        tema.className = "kapitola__tema";
        tema.textContent = jeKlicTextu(klicTematu) ? t(klicTematu) : "";
        const seznam = document.createElement("ol");
        seznam.className = "kapitola__urovne";
        seznam.append(
          ...kampan
            .map((uroven, poradi) => ({ uroven, zamek: zamky[poradi] ?? null }))
            .filter(({ uroven }) => kapitolaUrovne(uroven.id) === cislo)
            .map(({ uroven, zamek }) => kartaUrovne(uroven, zamek, uloziste)),
        );
        oddil.append(nadpis, tema, seznam);
        return oddil;
      }),
    );
    vykresliKomisi(kampan, uloziste);
  };

  // Odemknutí všech úrovní je pomůcka pro zkoušení hry: nabízí se jen s ?vyvoj=1 v adrese.
  // Kdo ji už má zapnutou, vidí ji taky, ať ji může zase vypnout.
  const proVyvoj = new URLSearchParams(window.location.search).get("vyvoj") === "1" || uloziste.odemcenoVse;
  for (const uzel of document.querySelectorAll<HTMLElement>("[data-jen-vyvoj]")) uzel.hidden = !proVyvoj;
  volba.checked = uloziste.odemcenoVse;
  volba.addEventListener("change", () => {
    uloziste.odemcenoVse = volba.checked;
    vykresli();
  });

  const zpravy = [hlaseni];
  if (!uloziste.trvale) zpravy.push(t("prehled.bezPameti"));
  if (uloziste.poskozeno) zpravy.push(t("prehled.poskozeno"));
  // Hráč se starším postupem se jednou dozví, proč má jiné medaile a prázdné rekordy výzev.
  if (uloziste.oznameni === OZNAMENI_M12) {
    zpravy.push(t("prehled.novaPravidla"));
    uloziste.odlozOznameni();
  }
  const text = zpravy.filter((z) => z !== "").join(" ");
  const poleHlaseni = udaj("prehled-hlaseni");
  poleHlaseni.textContent = text;
  poleHlaseni.hidden = text === "";

  // Otisk sestavení je údaj pro hlášení chyb: v patičce je jen v bublině.
  udaj("prehled-verze").textContent = `${t("hra.nazev")} ${__VERZE_HRY__}`;
  udaj("prehled-verze").title = `${__VERZE_HRY__} · ${__OTISK_SESTAVENI__}`;
  vykresli();

  // Postup kampaní: kolik úrovní je projitých, kolik medailí a stupňů výzev hráč má.
  const postup = postupKampani(kampan, uloziste);
  const polePostupu = udaj("prehled-postup");
  const dokonceno = postup.projito === kampan.length && kampan.length > 0;
  polePostupu.textContent = t("prehled.postup", {
    projito: postup.projito,
    urovni: kampan.length,
    medaili: postup.medaili,
    medailiCelkem: postup.medailiCelkem,
    vyzev: postup.vyzev,
    vyzevCelkem: postup.vyzevCelkem,
  });
  polePostupu.title = t("prehled.postup.popis");
  polePostupu.dataset.projito = String(postup.projito);
  polePostupu.dataset.dokonceno = String(dokonceno);
  // Dokončená kampaň má vlastní oznámení: věta přilepená za čísla by zanikla.
  const poleDokonceno = udaj("prehled-dokonceno");
  poleDokonceno.hidden = !dokonceno;
  poleDokonceno.replaceChildren();
  if (dokonceno) {
    const nadpis = document.createElement("strong");
    nadpis.textContent = t("prehled.dokonceno.nadpis");
    poleDokonceno.append(nadpis, document.createTextNode(` ${t("prehled.dokonceno")}`));
  }
  // Odkaz na mosty hráče: průběžně „Moje mosty“, po projití celé kampaně závěrečný list.
  const odkazNaList = udaj("prehled-list");
  odkazNaList.textContent = t(dokonceno ? "prehled.list.dokonceno" : "prehled.list");
  odkazNaList.parentElement!.hidden = postup.projito === 0;
  document.body.dataset.rezim = "prehled";

  // Začátek: nový hráč jde jedním krokem rovnou do první úrovně, kdo už hrál, pokračuje tam,
  // kde skončil. Zbytek přehledu zůstává, jak je.
  const start = startPrehledu(
    kampan,
    (id) => ({ projita: uloziste.rekord(id)?.medaile.pruchod === true, rozestavena: (uloziste.navrh(id)?.pruty.length ?? 0) > 0 }),
    uloziste.odemcenoVse,
  );
  const poleStartu = udaj("prehled-start");
  poleStartu.hidden = start === null;
  if (start) {
    const odkaz = prvek('[data-akce="prehled-start"]', HTMLAnchorElement);
    odkaz.href = `?uroven=${start.uroven.id}`;
    odkaz.dataset.stav = start.novy ? "zacit" : "pokracovat";
    odkaz.dataset.cil = start.uroven.id;
    odkaz.textContent = start.novy ? t("prehled.start.novy") : t("prehled.start.pokracovat", { uroven: start.uroven.id, nazev: nazevUrovne(start.uroven) });
  }
  // Nový hráč vidí jen tlačítko, upozornění na záznam a první kapitolu; zbytek odkryje odkaz
  // „Celá kampaň“ (`body[data-prehled-rozsah]`: uvod, cely). Kdo už hrál, vidí přehled celý,
  // stejně jako kdo zkouší hru s ?vyvoj=1 nebo s odemčenými úrovněmi.
  const novy = start?.novy === true && !proVyvoj;
  document.body.dataset.prehledRozsah = novy && !celaKampanRozbalena() ? "uvod" : "cely";
  const tlacitkoCele = prvek('[data-akce="prehled-cela"]', HTMLButtonElement);
  tlacitkoCele.addEventListener("click", () => {
    document.body.dataset.prehledRozsah = "cely";
    zapamatujCelouKampan();
    denik.zapis("prehled.odkaz", { kam: "cela-kampan" });
    // Druhá kapitola se objeví tam, kde byl odkaz; fokus na ni, ať se klávesnice neztratí.
    const druha = kapitoly.querySelector<HTMLElement>(".kapitola + .kapitola h1");
    if (druha) {
      druha.tabIndex = -1;
      druha.focus({ preventScroll: true });
    }
  });
  // Kam hráč z přehledu odešel (i do zkušebny, která deník nevede): jen kód cíle.
  prvek("#obrazovka-prehled", HTMLElement).addEventListener("click", (udalost) => {
    const odkaz = udalost.target instanceof Element ? udalost.target.closest("a[href]") : null;
    const kam = odkaz ? kamVedeOdkaz(odkaz) : null;
    if (kam !== null) denik.zapis("prehled.odkaz", { kam });
  });

  // Co hráč na přehledu zkusil, když neklikl na odkaz ani tlačítko: zamčenou úroveň, nebo místo,
  // kde nic není (čtvrtina hráčů z přehledu do žádné úrovně nevejde a nevíme proč). Jen pár
  // prvních kliknutí a jen jejich druh; k tomu čas, po který byl přehled vidět.
  let kliku = 0;
  prvek("#obrazovka-prehled", HTMLElement).addEventListener("click", (udalost) => {
    if (kliku >= NEJVIC_KLIKU_V_DENIKU || !(udalost.target instanceof Element)) return;
    const co = udalost.target.closest('[data-zamceno="true"]') ? "zamcena" : udalost.target.closest("a, button, input, select, summary, label") ? null : "jinde";
    if (co === null) return;
    kliku += 1;
    denik.zapis("prehled.klik", { co });
  });
  const dobaNaPrehledu = stopkyViditelnosti();
  predOdchodem(() => denik.zapis("prehled.opusten", { sekund: Math.round(dobaNaPrehledu() / 1000) }));

  // Zpětná vazba a deník hraní: v přehledu není most, který by šel přiložit.
  pripojVazbu(denik, { uroven: () => undefined, navrh: () => undefined });
  pripojZaznam(denik);
  const rekordy = kampan.map((u) => uloziste.rekord(u.id)?.medaile);
  denik.zapis("prehled.otevren", {
    proslych: rekordy.filter((m) => m?.pruchod).length,
    medaili: rekordy.reduce((soucet, m) => soucet + (m ? Number(m.pruchod) + Number(m.rozpocet) + Number(m.mistrovska) : 0), 0),
    vyzev: postup.vyzev,
    odemcenoVse: uloziste.odemcenoVse,
  });
}
