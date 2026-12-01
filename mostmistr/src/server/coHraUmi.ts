// Co hra už umí: krátký přehled pro denní rozbor (`co=podklady`, pole `hraUmi`).
//
// Rozbor píše jazykový model, který repozitář hry nevidí. První rozbor po zveřejnění (25. 11. 2026)
// proto navrhl dvě věci, které ve hře byly (vedení prvního kroku v 1-01 a posun styčníku). Tenhle
// seznam mu říká, co už existuje: takovou věc nemá navrhovat znovu, ale když čísla ukazují, že
// nezabírá, má navrhnout, jak ji udělat viditelnější nebo lepší.
//
// **Drž ho aktuální:** nová věc, kterou hráč ve hře vidí nebo používá, sem patří jednou větou
// (`test/rozbor.test.ts` hlídá délku). Je to text autorů, ne data od hráčů.

export const CO_HRA_UMI: readonly string[] = [
  "Kampaň: 38 úrovní v osmi kapitolách (lávky, kmitání, silnice, pilíře a lana, město, železnice, zvedací mosty, finále); pátá úroveň kapitol 1 až 7 je zkouška bez nápovědy. Úrovně se odemykají po jedné, další kapitola po dvou projitých úrovních té předchozí.",
  "Přehled: nový hráč má nahoře jedno tlačítko, které ho pustí do 1-01, a vidí jen první kapitolu (zbytek odkryje odkaz Celá kampaň); vracející se hráč má tlačítko Pokračovat do další neprošlé úrovně a celý přehled.",
  "Zadání úrovně: jedna až dvě věty a u úrovní s novým prvkem ukázka (dva mosty vedle sebe: bez prvku a s ním); medaile, provoz, prvky, výzvy, „Více o úloze“ s odstavcem o skutečném mostě a ovládání jsou sbalené na rozkliknutí; slovníček 22 pojmů s vysvětlením na kliknutí.",
  "První úroveň 1-01 vede hráče po krocích: výkres ukazuje, odkud kam táhnout další díl mostovky, po dokončení mostovky zvýrazní tlačítko Zkouška a po první neúspěšné zkoušce řekne, že mostovku musí něco držet.",
  "Rozpočet: v neprošlých úrovních kampaně (kromě zvedacích mostů) hra po dokončení mostovky sama vezme do ruky nejlevnější prut a jeho tlačítko v paletě blikne. Když cena při stavbě přeleze rozpočet, hlášení řekne o kolik, ukazatel v liště zežloutne a výkres ukáže cenovky u tří nejdražších prutů; pruty z mostovky mimo cestu nabídne vyměnit jedním tlačítkem za nejlevnější prut.",
  "Zkouška nanečisto: most dražší než rozpočet úrovně jde zkoušet (ne do zlomu), ale nepočítá se (průchod, medaile, rekord ani žebříček). Když drží, pruh řekne, o kolik je dražší, a tlačítkem s úsporou nabídne výměnu mostovky mimo cestu, nebo zlevnění: pruty s rezervou vymění za levnější prvek, jen co stačí do rozpočtu, ve svaru nejvýš jeden prut na zkoušku. Je to odhad, rozhodne další zkouška.",
  "Stavba: nástroj Výběr a posun (klik, rámeček; tažení za vybraný styčník posune celý výběr i s připojenými pruty, šipky ho posouvají po metru, styčníky v podporách zůstávají stát), zrcadlení, Zpět a Znovu, mazání, import a export mostu. Po první prošlé zkoušce hra na posun jednou upozorní.",
  "Pilíře a přídavky: prut i lano jdou napojit na pilíř v libovolné výšce (pilíř se tam sám rozdělí) a tah pilíře nebo mostovky se spojí se styčníky, přes které vede; Delete u styčníku vybraného nástrojem přídavku (laděný tlumič, závaží, svar, zámek) odebere jen ten přídavek, styčník a pruty zůstanou.",
  "Kreslení a mazání: konec kresleného prutu se při malém přiblížení chytá blízkého styčníku, kotvy nebo dříku pilíře; uprostřed jiného prutu skončit nesmí a hra řekne proč. Jediný vybraný styčník se závažím nebo laděným tlumičem přijde při mazání napřed o ně (hra to řekne), styčník sám až dalším smazáním; kliknutí na značku závaží nebo tlumiče vybere jeho styčník.",
  "Mezera u břehu: když mostovka končí před krajem břehu, hra nabízí tlačítko Dotáhnout k břehu, které chybějící díly mostovky přidá: v hlášení u značky při stavbě (i před první zkouškou, když mostovce chybí poslední díl a hráč ji nedokresluje), po celou zkoušku až do výsledku a v pruhu výsledku zkoušky, která neprošla; pruh pak radí dotažení jako první krok.",
  "Kontrola při stavbě: značka u místa, kde se most složí vlastní vahou, u volného prutu, u mostovky, po které nikdo nepůjde (přejíždí kraj břehu bez styčníku, leží mimo trasu nebo za jejím koncem), a u prutu, který se při poslední zkoušce porušil jako první; řádek rad pod výkresem podle zvoleného nástroje. Tah mostovky přetažený za kraj břehu editor sám ukončí na kraji a řekne proč.",
  "Zkouška: přehrávání s časovou osou, rychlostmi a krokováním, barvy a čísla využití prutů, zpomalený záběr na první porušení (jde vypnout), klidné úseky se přehrávají rychleji.",
  "Výsledek: pruh s verdiktem, medailemi a větou o příčině, která říká i co udělat a označí místo na výkresu (prut, podporu, místo na zemi); v podrobnostech čísla a důvody nezískaných medailí. Podruhé stejný nezdar: rada v pruhu s tlačítkem Ukázat skicu a u značky při stavbě, Nápověda v paletě zvýrazněná. Potřetí v návštěvě: první krok nápovědy (skica, princip) přímo v pruhu.",
  "Nápověda úrovně má tři kroky: princip se skicou, soupis materiálu a obrys mostu na výkresu; obrysy mostů pro medaile až po projití úrovně.",
  "Medaile: průchod, rozpočtová (levný most, na kterém se nic neporušilo) a mistrovská (rozpočtová a k ní bonus úrovně). Výzvy o nejlevnější a nejlehčí most a o únosnost na korunu (zkouška do zlomu), žebříčky všech hráčů ke každé úrovni.",
  "Kmitání: osa frekvencí s odhadem kmitání pod lidmi, rada, co ho sníží, pokusy Brnknutí a Budič, laděný tlumič s tlačítkem Naladit na rytmus.",
  "Lana: napínák u každého lana a tlačítko Dopnout lana; značka při stavbě, když mostovka pod vlastní tíhou visí mimo výkres.",
  "Další režimy: pískoviště s vlastním údolím, provozem a dílnou uložených prací, Havarijní komise (opravit cizí spadlý most nejvýš třemi změnami), závěrečný list s mosty hráče.",
  "Sdílení: odkaz na most, obrázek mostu ke stažení, výzva kamarádovi na levnější most, odkaz na scénář z pískoviště.",
  "Ovládání a jazyk: myš a klávesnice, dotyk (jeden prst kreslí, dva posouvají a zvětšují), rozložení pro telefon, čeština a angličtina, zvuk ze syntezátoru se třemi stupni hlasitosti.",
  "Paleta v první kapitole (1-01 až 1-05) ukazuje jen Zadání, Nápovědu, základní nástroje a prvky; ostatní (Zrcadlit, Vše pryč, Do zlomu, Export, Import, Sdílet, Žebříček, výňatek zadání, slovníček, medaile) je pod tlačítkem Více, jehož stav si hra pamatuje. Horní lišta má zvuk a zoom jako malé ikony.",
  "Zpětná vazba a soukromí: okno Napiš nám (druh, text, hodnocení, volitelně e-mail a přiložený most), okno Soukromí a kontakt s vypínačem záznamu hraní.",
];

/**
 * Co zadavatel rozhodl o návrzích z rozborů (`co=podklady`, pole `rozhodnuti`): co se dělat
 * nebude nebo se odkládá, a proč. Úloha repozitář nevidí a z `predchozi` zná jen názvy svých
 * návrhů, takže by tytéž věci navrhovala znovu každý den. **Drž ho aktuální:** když zadavatel
 * návrh z rozboru odmítne nebo odloží, patří sem jednou větou s datem; když se k němu vrátí,
 * věta zmizí (`test/rozbor.test.ts` hlídá délku).
 */
export const ROZHODNUTI_ZADAVATELE: readonly string[] = [
  "1. 12. 2026: Nový hráč nepůjde při první návštěvě rovnou do 1-01; přehled zůstává první obrazovkou (rozhodnuto už 27. 11.). Podíl hráčů bez úrovně se má dál měřit.",
  "1. 12. 2026: Úrovně 5-04 a 8-02 se nezmírňují. Mosty z nápovědy mají na kmitání rezervu 26 % a 18 % (změřeno), úrovně rozbité nejsou; dlouhá cesta v nich je námět na lepší zpětnou vazbu, ne na změnu zadání.",
  "1. 12. 2026: Odloženo bez termínu: srovnání kmitání s minulým pokusem a rada, která se při opakování mění; nabídka pokračovat do další kapitoly po nezdarech ve zkoušce kapitoly; rada pro zvedací mosty (náraz lodi, překlopené křídlo).",
  "1. 12. 2026: Do verze 0.27.0 je naplánováno: úpravy pro telefon podle čísel o marných pokusech o kreslení, věta s čísly o silách na pilíři ve 4-04 a 4-05 (bez šipek a bez nové ukázky), hodnocení hvězdičkami po průchodu 1-05.",
  "1. 12. 2026: Přání hráčů mimo nejbližší verze: větší mosty s volbou řešení a dvojité základy pilířů (námět na nový obsah), veřejný repozitář se zdrojovým kódem (rozhoduje zadavatel).",
];

/**
 * Co která čísla v podkladech znamenají (`co=podklady`, pole `vysvetlivky`). Zadání úlohy je
 * uložené mimo repozitář a mění se ručně; nové pole souhrnu proto dostane vysvětlivku tady
 * a úloha se o něm dozví sama. Klíč je cesta k poli, hodnota jedna až tři věty.
 */
export const VYSVETLIVKY_PODKLADU: Readonly<Record<string, string>> = {
  hraUmi:
    "Co hra už umí. Nic z toho nenavrhuj jako novinku; když čísla ukazují, že to nezabírá, navrhni, jak to udělat viditelnější nebo lepší.",
  rozhodnuti:
    "Co zadavatel rozhodl o dřívějších návrzích: co se dělat nebude, co se odkládá a co je naplánováno. Tyhle věci nenavrhuj znovu. Když čísla ukazují, že se situace od rozhodnutí výrazně změnila, řekni to jednou větou v textu i s čísly.",
  "souhrn.bezUrovne":
    "Hráči, kteří neotevřeli žádnou úroveň kampaně. jenPrehled: viděli jen přehled; piskoviste, komise, list, zkusebna, soukromi, vazba: kam šli místo toho (můžou se překrývat); celaKampan: rozbalili celou kampaň; bezObrazovky: stránka se nedonačetla. sAkci a bezAkce: jestli na stránce něco udělali (bezAkce bývá robot nebo okamžitý odchod; zbytek je neznámý). Od verze 0.26.0: klikZamcena klikli na zamčenou úroveň, klikJinde klikli mimo tlačítka a odkazy, sekundNaPrehledu je medián času na přehledu, vAplikaci přišli ve vestavěném prohlížeči jiné aplikace.",
  "souhrn.vypnuli":
    "Hráči, kteří si v tom období vypnuli záznam hraní (v upozornění nebo v okně Soukromí) a znovu ho nezapnuli. Od té chvíle o nich deník nic neví, takže skutečných hráčů je o něco víc, než čísla ukazují.",
  "souhrn.vAplikaci":
    "Hráči, kterým hra běžela ve vestavěném prohlížeči jiné aplikace (odkaz otevřený ze sociální sítě nebo chatu); zapisuje se od verze 0.26.0. chybSumu: chyby prohlížeče, které nejsou z kódu hry (hlášení vestavěného prohlížeče na Androidu, cizí skript bez podrobností); v chyb ani v seznamu chyby nejsou.",
  "souhrn.urovne":
    "Úrovně kampaně mají čísla 1-01 až 8-03 (kapitola a pořadí). 0-01 je pískoviště s vlastním údolím hráče, 9-01 až 9-06 jsou případy Havarijní komise a 0-00 zkušební úroveň mimo kampaň; medaile se v nich nedávají a do postupu kampaní nepatří.",
  "souhrn.urovne[].hracuBezZkousky":
    "Otevřeli úroveň a nepustili ani jednu zkoušku. hracuNaDotyku: hráči úrovně na dotykovém zařízení; hracuBezZkouskyNaDotyku: kolik z hráčů bez zkoušky bylo na dotyku; hracuBezPrutu: kolik hráčů úrovně v ní za to období nenakreslilo ani jeden prut (patří sem i ten, kdo jen zkoušel most uložený dřív nebo cizí most z odkazu).",
  "souhrn.urovne[].selhani":
    "Proč zkoušky neprošly a kolikrát. „prvek/způsob“ je prut, který povolil první (vzper je vybočení tlačeného prutu). Ostatní názvy jsou příčiny bez porušeného prutu: složil se vlastní vahou, mostovka nedosáhla na předmostí, kmitání nad mezí, průhyb nad mezí, opřel se o terén, sjel z podpory, někdo spadl, někdo nepřejel, loď narazila, křídlo se překlopilo, zámek nezapadl, pohyblivý most, povolil prut, výpočet se rozpadl. „bez porušení“ jsou zkoušky, u kterých příčina není známá: hlavně ze starší verze hry, která ji neposílala.",
  "souhrn.urovne[].hracuSNapovedou":
    "Hráči, kteří si otevřeli nápovědu úrovně; hracuSObrysem si nechali ukázat i obrys mostu na výkresu.",
  "souhrn.urovne[].rady":
    "Rada po druhém stejném nezdaru za sebou (hra ji ukáže sama v pruhu výsledku) a kolikrát která zazněla. hracuSRadou: kolik hráčů ji vidělo; hracuSRadouPrusli: kolik z nich potom zkouškou prošlo (počítá se první průchod po radě, i u hráče, který úroveň prošel už dřív a radu dostal při zlevňování); zkousekPoRade: medián zkoušek od rady do toho průchodu; hracuNapovedaZRady: kolik z nich z rady otevřelo nápovědu.",
  "souhrn.urovne[].hracuSNahledem":
    "Náhled nápovědy: po třetí zkoušce, která v jedné návštěvě úrovně neprošla, ukáže hra první krok nápovědy (skicu a princip mostu, který projde) přímo v pruhu výsledku; ne hráči, který si nápovědu otevřel sám. hracuSNahledem: kolik hráčů ho vidělo; hracuNapovedaZNahledu: kolik z nich z něj tlačítkem otevřelo nápovědu na dalším kroku.",
  "souhrn.urovne[].hracuSNahledemPrusli":
    "Kolik hráčů, kteří viděli náhled nápovědy, potom zkouškou prošlo (první průchod po náhledu); zkousekPoNahledu: medián zkoušek od náhledu do toho průchodu. Když jich projde hodně a rychle, náhled stačí sám, i když z něj skoro nikdo neklikne dál.",
  "souhrn.urovne[].posunu":
    "Posuny styčníků nástrojem Výběr a posun nebo šipkami. hracuSPosunem: kolik hráčů posun použilo; posunu: kolik posunů bylo; posunuVic: z toho víc styčníků naráz; posunuKlavesou: z toho šipkou.",
  "souhrn.urovne[].hracuSVice":
    "Kolik hráčů úrovně si v paletě rozbalilo „Více“. V první kapitole (1-01 až 1-05) paleta ukazuje jen Zadání, Nápovědu, nástroje Výběr a posun, Smazat, Zpět, Znovu a prvky; Zrcadlit, Vše pryč, Do zlomu, Export, Import, Sdílet, Žebříček, výňatek zadání, slovníček a medaile jsou pod tlačítkem Více. Rozbalení si hra pamatuje, takže hráč, který ho otevřel v 1-01, ho v dalších úrovních kapitoly má otevřené a znovu se nepočítá. Od druhé kapitoly je paleta celá a pole je tam 0.",
  "souhrn.urovne[].vedlejsi":
    "Nástroje schované v první kapitole pod tlačítkem Více a kolik hráčů úrovně který použil kliknutím: zrcadlit, smazat-vse (Vše pryč), brnknout, budic, zlom (Do zlomu), export, import, sdilet, zebricek, zadani-cele (celé zadání), pojmy (slovníček), vazba (Napiš nám). Když jeden převažuje, patří možná do základu palety. Od verze 0.26.0.",
  "souhrn.urovne[].zkousekOdmitnuto":
    "Zkoušky, které hra nepustila, protože most porušoval pravidla úrovně (pokusy se nepočítají). zkousekNadRozpocet: z toho proto, že byl dražší než rozpočet; hracuSOdmitnutim: kolika hráčů se to týkalo. Od verze 0.26.0 hra most nad rozpočtem zkouší nanečisto (viz zkousekNanecisto) a zkousekNadRozpocet je u ní nula: nenulové číslo patří hráčům se starší verzí hry.",
  "souhrn.urovne[].odmitnuti":
    "Proč hra zkoušky nepustila a kolikrát: kód pravidla úrovně (například prut-dlouhy, pilir-mimo-zaklad, zamek-nedeli), moc-zmen je oprava v Havarijní komisi s víc než třemi změnami a zlom-bez-mostovky zkouška do zlomu bez mostovky od břehu k břehu. Důvod nad-rozpocet se tu od verze 0.26.0 neobjevuje (most nad rozpočtem se zkouší nanečisto). Od verze 0.26.0.",
  "souhrn.urovne[].hracuNadRozpoctem":
    "Kolik hráčů při stavbě přelezlo rozpočet úrovně (hra jim to hned řekla hlášením s částkou). hracuSVymenou: kolik z hráčů úrovně použilo tlačítko, které pruty z mostovky mimo cestu vymění za levnější prut.",
  "souhrn.urovne[].zkousekNanecisto":
    "Zkoušky nanečisto: most byl dražší než rozpočet úrovně, hra ho zkoušela, ale nepočítala (průchod, medaile ani rekord z něj nejsou). Jsou i mezi zkousek a počítají se do zkousekDoPruchodu. hracuNanecisto: kolika hráčů se týkaly; hracuNanecistoPrusli: kolik z nich potom zkouškou prošlo, tedy s mostem v rozpočtu. V selhani je most, který nanečisto držel, jako „obstál, ale nad rozpočtem“; který nedržel, má běžnou příčinu. Hodně hráčů nanečisto a málo z nich prošlo znamená, že se do rozpočtu nedostanou.",
  "souhrn.urovne[].hracuSNabidkouVymeny":
    "Nabídka úspory jedním tlačítkem. hracuSNabidkouVymeny: kolika hráčům hra ukázala tlačítko výměny mostovky mimo cestu (v hlášení při stavbě nebo v pruhu výsledku); srovnej s hracuSVymenou, kolik ho použilo. hracuSNabidkouZlevneni: kolika hráčům nabídla zlevnění po zkoušce nanečisto, kterou most obstál (pruty s rezervou za levnější prvek); hracuSeZlevnenim: kolik z nich ho provedlo. Málo nabídek zlevnění při hodně hráčích nanečisto znamená, že mosty rezervu nemají a hráč musí pruty ubrat sám.",
  "souhrn.urovne[].hracuSNabidkouDotazeni":
    "Mezera u břehu: kolika hráčům úrovně hra nabídla tlačítko Dotáhnout k břehu (mostovka končí před krajem břehu; nabídka je v hlášení u značky při stavbě, při spuštění zkoušky a v pruhu výsledku). hracuSDotazenim: kolik z hráčů úrovně jím mostovku dotáhlo. Hodně nabídek, málo dotažení a dál hodně zkoušek s příčinou „mostovka nedosáhla na předmostí“ znamená, že tlačítko nezabírá.",
  "souhrn.urovne[].znacky":
    "Značky, kterými hra při stavbě upozornila na mostovku, po které nikdo nepůjde, a kolikrát se ukázaly. Když jich je hodně a mezera v mostovce dál končí zkoušky, značka nezabírá.",
  "souhrn.urovne[].hracuSeZnackou":
    "Tytéž značky jako v poli znacky, ale po hráčích: kolik hráčů úrovně kterou značku aspoň jednou vidělo. V počtu zobrazení se značka počítá znovu pokaždé, když zmizí a vrátí se, takže stovky zobrazení u pár hráčů znamenají přepínání při úpravách mostu, ne stovky chyb. Od verze 0.26.0.",
  "souhrn.urovne[].bezPrutu":
    "Co na výkresu zkusili hráči, kteří v úrovni nenakreslili ani prut (hracuBezPrutu): tuknuti klepli nebo klikli bez tažení, tah táhli a nic nevzniklo, gesto posouvali nebo zvětšovali dvěma prsty, nic na výkres nesáhli; hráč může být ve víc skupinách. bezPrutuNaDotyku je totéž jen pro hráče na dotyku (hracuBezPrutuNaDotyku). marneTahy: proč tahy nic nenakreslily (všichni hráči úrovně): vyber je tah z prázdného místa, který hra bere jako výběr rámečkem, ostatní jsou kódy pravidel. Hra pokusy zapisuje jen na začátku stavby, od verze 0.26.0.",
  "souhrn.urovne[].sekundBezZkousky":
    "Medián sekund, které v úrovni strávili hráči bez jediné zkoušky (jen z ukončených návštěv; null, když žádná není). Pár sekund znamená odchod hned po otevření, minuty nezdařenou stavbu.",
  neuplne:
    "True znamená, že server ještě nedočetl všechny dávky deníku a čísla v souhrnech jsou jen část dne. Pole nedokonceno jmenuje dny, které dopočítává, a davek říká, kolik dávek už má v souhrnu týdne. Opakováním žádosti se souhrn dopočítá; dokud davek mezi dvěma žádostmi roste, má opakování smysl.",
  zebricky:
    "overeni: kolik zkoušek server pustil; prijato a zlepseni: zápisy; odmitnuto: podle důvodu. Počítají se i zkoušky autorů na ostrém webu včetně schválně poslaných podvrhů: ojedinělé odmítnutí „otisk“ bez zprávy od hráče proto není důkaz chyby, opakované u víc úrovní nebo se zprávou hráče ano. Důvod „adresa“ je denní strop zkoušek z jedné adresy (někdo ten den zapisoval hodně mostů) a „plno“ denní strop pro všechny: ani jedno není chyba hry. Když je prijato víc než overeni, není to chyba: most, který server už jednou přepočítal, znovu nezkouší.",
  obecne:
    "Den je v UTC. Zkoušky autorů v prohlížeči mají záznam hraní vypnutý a v souhrnu nejsou. Hráč je náhodné číslo prohlížeče, ne člověk: kdo hraje na telefonu i na počítači, je dvakrát. Od verze 0.25.0 se most, který si lehl na zem, počítá mezi příčinami jako „opřel se o terén“, i když potom kmital nebo sjel z podpory: podíly těchto tří příčin proto nejde srovnávat se dny před 28. 11. 2026.",
};
