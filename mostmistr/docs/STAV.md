# Mostmistr — stav vývoje

Poslední aktualizace: 1. 12. 2026

## Milníky

| Milník | Stav |
|---|---|
| M0 Základy | Hotovo, sloučeno do `main`, nasazeno na Netlify (20. 11. 2026) |
| M1a Průzkum (krok, tlumení, výkon) | Hotovo, sloučeno do `main`; kritérium splněno i na počítači zadavatele |
| M1b Jádro | Hotovo, sloučeno do `main` (20. 11. 2026) |
| M2 První hratelná verze | Hotovo, zadavatel vyzkoušel a schválil sloučení do `main` (21. 11. 2026) |
| M3a Rezonance | Hotovo, zadavatel vyzkoušel a schválil; sloučeno do `main` (21. 11. 2026) |
| M3z Zvuk (předsunuto z M8) | Hotovo jako **pracovní verze**, sloučeno do `main` (22. 11. 2026). Zadavatel chce zvuky později předělat pomocí ElevenLabs |
| M3b Dav a analýza | Hotovo, sloučeno do `main` (22. 11. 2026) včetně opravy ukázky 5-04 |
| M4a Těžká doprava | Hotovo, sloučeno do `main` (22. 11. 2026) |
| M4b Velká rozpětí | Hotovo, po třech nezávislých recenzích sloučeno do `main` (22. 11. 2026) |
| M4c Zpětná vazba a deník hraní | Hotovo (přidáno na přání zadavatele 22. 11. 2026); čeká na nastavení hesla správce v Netlify |
| M5 Železnice | Hotovo, po třech nezávislých recenzích sloučeno do `main` (23. 11. 2026) |
| M6 Pohyblivé mosty | Hotovo, po třech nezávislých recenzích sloučeno do `main` (23. 11. 2026) |
| M7 Režimy | Hotovo, po třech nezávislých recenzích sloučeno do `main` (23. 11. 2026) |
| M8 Doladění | Hotovo, po třech nezávislých recenzích sloučeno do `main` (23. 11. 2026) |
| M9 Zvuk načisto (ElevenLabs) | **Nedělá se.** Zadavatel 23. 11. 2026 rozhodl nechat zvuky, jak jsou (ze syntezátoru) |
| M10 Pád a výsledek | Hotovo, po třech nezávislých recenzích sloučeno do `main` (23. 11. 2026) |
| M11 Kmitání a nápověda | Hotovo (23. 11. 2026); nezávislé recenze viz „Nezávislé recenze M11“ a „Druhé kolo recenzí M11“ |
| M12 Obtížnost a medaile | Hotovo: první část 23. 11. 2026 („M12 — výsledek první části“), zkouškové úrovně a příčiny u pohyblivých mostů 24. 11. 2026 („M12c — výsledek“) |
| M13 Sdílení mostu | Hotovo (24. 11. 2026): odkaz na most, obrázek výkresu, výzva o cenu; viz „M13 — výsledek“ |
| M14 Finále kampaně | Hotovo (24. 11. 2026): závěrečná kapitola se třemi úrovněmi, galerie mostů a závěrečný list; viz „M14 — výsledek“ |
| M15 Dílna a Havarijní komise | Hotovo (24. 11. 2026): pískoviště jako dílna a režim Havarijní komise; viz „M15 — výsledek“ |
| M16 Žebříčky a denní rozbor | Kód hotový a po třech recenzích opravený (24. 11. 2026): žebříčky ověřované serverem a denní rozbor na stránce správce; viz „M16 — výsledek“. **Naplánovaná úloha se zakládá až po zveřejnění hry** (rozhodnutí zadavatele 24. 11. 2026; postup je v `docs/ZVEREJNENI.md`) |
| M17 Před zveřejněním | Hotovo (24. 11. 2026): závěrečná recenze celku třemi nezávislými recenzenty, známé slabiny (8-02, 4-04), okno Soukromí a kontakt, zpevnění serveru, web připravený na zveřejnění, shoda výpočtu ve třech strojích JavaScriptu; viz „M17 — výsledek“ |
| Zveřejnění | **Hra je veřejná od 25. 11. 2026** (verze 0.23.1): zadavatel nastavil hesla a vypnul přihlášení, denní rozbor běží, ostrý web prošel zkouškami z `docs/ZVEREJNENI.md`; nalezený časový limit zápisu velkého mostu do žebříčku je opravený; viz „Po zveřejnění“ |
| M18 První minuty | Hotovo (26. 11. 2026, verze 0.24.0, doplněk 0.24.1): první milník podle denního rozboru. Začátek hry, mostovka přes kraj břehu (hlášení z 1-02), rada po druhém stejném nezdaru, posun víc styčníků naráz, víc údajů v deníku a v podkladech rozboru; viz „M18 — výsledek“ |
| M19 Méně textu | Hotovo (27. 11. 2026, verze 0.25.0): druhý milník podle denního rozboru a zprávy hráče („příliš mnoho textu, nepřehledné“). Kratší začátek (zadání, přehled, upozornění), vedlejší nástroje první kapitoly pod „Více“, rozpočet řešený při stavbě jedním tlačítkem, verdikty, které říkají, co udělat, a náhled nápovědy po třetím nezdaru; souhrn deníku stíhá i dny s tisíci dávek; viz „M19 — výsledek“ |
| M20 Rozpočet a editor | Hotovo (1. 12. 2026, verze 0.26.0): třetí milník podle denních rozborů, tentokrát za celý první týden (637 hráčů) a z devíti zpráv hráčů. Zkouška nanečisto i nad rozpočtem a zlevnění mostu jedním tlačítkem, napojení na pilíř v libovolné výšce (hlášení ze 4-03), Delete jen u přídavku, dotažení mezery u břehu tlačítkem a doměření toho, co rozbory postrádaly; viz „M20 — výsledek“. **Verze 0.27.0** (telefon, síly na pilíři, hvězdičky) je rozhodnutá a čeká |

## Kde práce stojí (24. 11. 2026)

- **M5** a **M6** jsou sloučené do `main` (pull requesty 13 a 14).
- **M7 Režimy** je hotový a po třech nezávislých recenzích sloučený do `main` (viz „M7 — výsledek“ a „Nezávislé recenze M7“).
- **M8 Doladění** je hotový a po třech nezávislých recenzích sloučený do `main` (viz „M8 — výsledek“ a „Nezávislé recenze M8“).
- **M9** (zvuky načisto pomocí ElevenLabs) se nedělá: zadavatel 23. 11. 2026 rozhodl nechat zvuky ze syntezátoru, jak jsou.
- **Nezávislá recenze hry** (23. 11. 2026, výtah v `docs/RECENZE.md`) dala hře 7 z 10 a dvacet doporučení. Zadavatel je nechal zařadit všechna a přidal dvě vlastní zadání; z toho jsou **milníky M10 až M16** (koncepce, kap. 12).
- **M10 Pád a výsledek** je hotový (viz „M10 — výsledek“).
- **M11 Kmitání a nápověda** je hotový (viz „M11 — výsledek“).
- **M12 Obtížnost a medaile**: první část je hotová (viz „M12 — výsledek první části“). Zbývá M12c (těžké varianty údolí, zkouškové úrovně bez návodu, příčiny v kapitole 7) a drobnosti vypsané na konci oddílu.
- **M13 Sdílení mostu** je hotový a po recenzích opravený (viz „M13 — výsledek“ a „Nezávislé recenze M13“).
- **M12c** (zkouškové úrovně bez návodu, příčiny u pohyblivých mostů) je hotový, viz „M12c — výsledek“.
- **M14 Finále kampaně** je hotový, viz „M14 — výsledek“.
- **Pomocným agentům došel 24. 11. limit hlavního modelu (obnoví se 29. 11.)**; návrhy úrovní a recenze od té doby běží na záložním modelu (Opus).
- **M15 Dílna a Havarijní komise** je hotový, viz „M15 — výsledek“.
- **M16 Žebříčky a denní rozbor**: kód je hotový a po recenzích opravený, viz „M16 — výsledek“ a „Nezávislé recenze M16“. Naplánovaná úloha denního rozboru se zakládá až po zveřejnění (viz M17), takže druhá půlka kritéria M16 („rozbor za poslední den vznikne bez zásahu člověka“) do té doby splněná není.
- **Hra je veřejná od 25. 11. 2026** (`mostmistr.netlify.app`; zadavatel nastavil hesla správce a rozboru a vypnul přihlášení Netlify). Co se při tom dělalo a ověřilo, je v `docs/ZVEREJNENI.md` a níž v oddíle „Po zveřejnění“.
- **M17 Před zveřejněním** je hotový, viz „M17 — výsledek“.
- **Denní rozbor běží** (kritérium M16 „rozbor za poslední den vznikne bez zásahu člověka“ je splněné): naplánovaná úloha každý den ve 4:43 našeho času, první rozbor je za 24. 11. 2026. Návrhy dalších verzí teď mají vycházet z něj (stránka správce, záložka Denní rozbor).
- **M18 První minuty** (verze 0.24.0) je hotový, viz „M18 — výsledek“. Je to první milník, který nevychází z koncepce ani z recenze, ale z čísel o hráčích: zadavatel 26. 11. 2026 vybral všechny čtyři návrhy prvního denního rozboru. **Další verze se plánují stejně:** rozbor (stránka správce, záložka Denní rozbor) navrhne, zadavatel vybere. Jestli M18 zabral, se pozná na číslech v oddíle „Jak poznat, že to zabralo“.
- **M19 Méně textu** (verze 0.25.0) je hotový, viz „M19 — výsledek“. Vychází z rozboru za 26. 11. 2026 (331 hráčů) a ze zprávy hráče s hodnocením 1; zadavatel 27. 11. vybral všechny čtyři části plánu. Jestli zabral, se pozná na číslech v oddíle „Jak poznat, že to zabralo“ tamtéž. **Další na řadě** (navrženo, nevybráno): rozložení pro telefon jako samostatný milník, konkrétnější rady ke kmitání v 2-03 a 2-05, zkouška ve vestavěném prohlížeči Androidu (8 chyb „Java object is gone“).
- **M20 Rozpočet a editor** (verze 0.26.0) je hotový a od 1. 12. 2026 nasazený, viz „M20 — výsledek“ a „Po nasazení 0.26.0“. Zadavatel 1. 12. 2026 prošel rozbory prvního týdne a rozhodl o dvou verzích; **další na řadě je 0.27.0**: úpravy pro telefon podle čísel o marných pokusech o kreslení (sloučit až po zkoušce zadavatele na skutečném telefonu z náhledu pull requestu), věta s čísly o silách na pilíři ve 4-04 a 4-05 a hodnocení hvězdičkami po 1-05. Co zadavatel odmítl nebo odložil, je v `ROZHODNUTI_ZADAVATELE` (`src/server/coHraUmi.ts`) a v oddíle „M20 — výsledek“. Pomocní agenti od 1. 12. zase běží na hlavním modelu.
- **Zbývá na zadavateli:** `/otisky.html` ve skutečném Firefoxu, v Safari a na telefonu, náhled odkazu v chatu, zkouška omezení počtu žádostí z jednoho připojení, smazání zkušebních dat ve správě a po týdnu spotřeba v přehledu Netlify.

## M20 — výsledek

Verze hry 0.26.0. Fyzika se nemění (verze 9, otisky stejné), formáty úrovně, návrhu ani uloženého postupu taky ne. Uložený výtah deníku má verzi 5 (server dny spočítá znovu).

**Proč vznikl: první týden s hráči (25. až 30. 11. 2026).** Zadavatel nechal 1. 12. projít všech šest denních rozborů a devět zpráv hráčů. Za týden 637 hráčů (616 nových, 156 na dotyku), 795 sezení, 64 si záznam vypnulo. Cesta kampaní: 471 otevřelo 1-01, 321 ji prošlo, 190 prošlo 1-03, do druhé kapitoly došlo 98, do třetí 25, kampaň dohráli 3. Bez úrovně kampaně zůstalo 162 hráčů (25 %; po 0.25.0 15 až 19 % kromě dne s hodně telefony). Na dotyku odešlo z 1-01 bez zkoušky 39 hráčů z 97 (40 %), na počítači 52 ze 374 (14 %).

Co z rozborů a zpráv plynulo a co ukázalo ověření v kódu:

- **Rozpočet.** 0.25.0 zabrala v 1-01 (nepuštěná zkouška u 37 % hráčů úrovně, potom 5 až 12 %), dál ne: 30. 11. hra kvůli rozpočtu nepustila zkoušku 34 hráčům ze 73 (59 zkoušek), výměnu mostovky použil jeden. Za týden v 1-03 95 hráčů z 248. Od 1-03 most nezdražuje mostovka mimo cestu, ale těžké dřevo a počet prutů.
- **Hlášení ze 4-03** („mám vzorový most s odpovídající cenou dle nápovědy a nelze splnit mistrovskou“; za týden žádná mistrovská z 12 průchodů). Sonda: vzorový most medaili dá (využití 0,538 při limitu 0,6), když je postavený přesně a dopnutý tlačítkem. Editor ale tah pylonu 0→13 m dělí na 0→7 a 7→13, kdežto vzor má styčník v 11 m; lano z bodu pilíře bez styčníku editor odmítl bez důvodu. Kotevní lano ze 7 m dává cenu 1 462 281 Kč (vzor 1 464 802) a využití 0,695: medaile není. Pylon tažený jedním tahem od základu přes mostovku se navíc se styčníkem mostovky nespojil (díly −10→2 a 2→13) a most neprošel.
- **Zpráva z pískoviště:** Delete u laděného tlumiče smaže styčník i s pruty (tlumič je vlastnost styčníku).
- **Mezera u břehu:** za týden 110 zkoušek skončilo tím, že mostovka nedosáhla na předmostí, přestože značka svítila (124krát).
- **5-04 a 8-02** (medián 22 zkoušek do průchodu, 7 a 4 hráči): rozbor navrhoval zmírnit. Změřeno: mosty pro průchod mají na kmitání rezervu 26 % (1,86 proti 2,5 m/s²) a 18 % (0,82 proti 1,0); úrovně rozbité nejsou a nemění se.
- **Čísla, která chyběla:** jestli náhled nápovědy pomáhá projít, co hráči hledají pod „Více“ (v 1-01 ho rozbalí 12 až 30 %), co dělali na přehledu ti, kdo nevešli do úrovně, a co na výkresu zkoušeli hráči bez jediného prutu.

**Rozhodnutí zadavatele (1. 12. 2026).** Dvě verze. **0.26.0 (tento milník):** rozpočet bez odmítnutí („obojí“: zkouška nanečisto i nad rozpočtem a označení drahých prutů s výměnou), editor (napojení na pilíř, tah přes styčník, Delete u přídavku), dotažení mezery u břehu tlačítkem, doměření včetně dotyku. **0.27.0 (potom):** telefon („změřit a opravit známé“; telefonní část se sloučí až po zkoušce zadavatele na skutečném telefonu z náhledu), věta s čísly o silách na pilíři ve 4-04 a 4-05 (bez šipek), hodnocení hvězdičkami po 1-05. **Nedělá se:** kmitání mezi pokusy a měnící se rada, nabídka pokračovat po zkoušce kapitoly, rada pro zvedací mosty, nový hráč rovnou do 1-01 (přehled zůstává první obrazovkou), zmírnění 5-04 a 8-02. Přání hráčů mimo verzi: větší mosty s volbou řešení a dvojité základy (námět na obsah), veřejný repozitář (rozhodnutí zadavatele; v kořeni repozitáře je jiný projekt).

**Rozpočet bez odmítnutí.** Most dražší než rozpočet úrovně se zkouší **nanečisto**: zkouška proběhne, ale úroveň se nezapočítá jako projitá a medaile, rekordy, galerie, paměť prošlých mostů, výzva z odkazu, žebříček ani uzavření případu z něj nejsou (`VysledekZkousky.nadRozpoctem`, `pruchod` i medaile false; simulace o rozpočtu neví a otisk je stejný). Při přehrávání to říká hlášení, pruh výsledku má nadpis „Zkouška nanečisto“, větu „Most drží, ale je o … nad rozpočtem“ a žádné razítko; most, který neobstál, má běžný verdikt a o rozpočtu v pruhu mlčí (říkají to podrobnosti a hlášení při stavbě). Podmínka průchodu v úrovni s rozpočtem jmenuje částku. Rozpočet dál zavírá jen zkoušku do zlomu. **Úspora jedním tlačítkem** v pruhu a po návratu ke stavbě: nejdřív výměna mostovky mimo cestu, jinak zlevnění podle zkoušky (pruty s rezervou za nejlevnější prut, se kterým odhad využití vyjde nejvýš 80 %, u prutu se svařeným koncem nejvýš 60 % a v jednom svařeném styčníku nejvýš jeden prut na kolo; jen tolik prutů, aby se most do rozpočtu vešel; jeden krok Zpět). Tlačítko říká částku („Zlevnit o 20 800 Kč“), vyměněné pruty výkres na pět sekund zvýrazní, a když jedno kolo nestačí, hlášení řekne další krok; nabídka se vrací po kroku Zpět, dokud výsledek zkoušky platí. Je to odhad, o mostě rozhodne další zkouška: mosty autora 1-04 a 1-05 přestavěné na těžké trámy se do rozpočtu dostanou na jedno kolo, 1-03 na dvě. Při stavbě nad rozpočtem ukazuje výkres cenovky u nejvýš tří nejdražších prutů, na kterých jde ušetřit (obyčejné pruty a mostovka mimo cestu; pilíř, lano ani mostovka na cestě cenovku nemají); hlášení o překročení je jen částka a případné tlačítko.

**Editor.** Na pilíř jde napojit prut i lano v libovolné výšce na rastru (díl pilíře se tam rozdělí, jeden krok Zpět; při tažení je místo napojení označené), a napojí se i styčník, který na dřík pilíře hráč posune (tažením, Alt+tah, šipkami). Tah pilíře i mostovky dostane styčník všude, kde vede přes styčník návrhu, kotvu, základ nebo díl pilíře, takže pylon tažený přes hotovou mostovku se s ní spojí; tah pilířem po pilíři, který tam už stojí, nic nepřidá. Tah z těla jiného prutu řekne, proč jen vybírá. **Konec tahu** (po hraní nováčka: lano puštěné 8 px vedle styčníku skončilo uprostřed dílu mostovky a hra mlčela): konec, který by ležel na těle prutu jiného než pilíř, se chytí nejbližšího styčníku, kotvy nebo dříku pilíře v dosahu kurzoru (10 px myší, 22 px prstem), a když tam žádný není, tah se nepoloží a hra řekne proč („Uprostřed prutu styčník není. Doveď tah do jeho konce.“). Z volného bodu rastru styčník konec přetáhne nejvýš z tří čtvrtin metru, aby každý bod rastru zůstal dosažitelný při každém přiblížení (první verze s plným dosahem by na telefonu nedovolila skončit tah dva metry nad styčníkem mostovky; opraveno při slučování). Začátek tahu se nemění. Most pro mistrovskou 4-03 nakreslený přirozenými tahy po dopnutí dostane všechny tři medaile (cena 1 464 802 Kč, využití 0,538) a `test/tahy.test.ts` kreslí tahy každý most z nápovědy; ve 4-03 dělení pylonu jinde zkoušku skoro nemění (využití 0,5375 až 0,5384), jinde víc (viz Otevřené). V komisi jinde rozdělený pilíř není změna. **Delete a přídavky:** nástrojem přídavku (laděný tlumič, závaží, svar, zámek) Delete odebere jen přídavek. Jediný vybraný styčník se závažím nebo laděným tlumičem přijde napřed o ně, ať je v ruce cokoli (při kreslení i nástrojem Výběr a posun; „Tlumič je pryč. Další smazání vezme i styčník.“), a kliknutí na značku závaží nebo tlumiče vybere jeho styčník; přepnutí z nástroje přídavku do Výběru a posunu výběr ruší.

**Mezera u břehu.** Tlačítko „Dotáhnout k břehu“ v hlášení u značky při stavbě, v hlášení při spuštění zkoušky (drží až do výsledku) a v pruhu výsledku; dotáhne oba břehy naráz, jeden krok Zpět, v komisi se nenabízí. Značka a nabídka přijdou i před první zkouškou, když mostovce chybí poslední díl a hráč ji nedokresluje (položil jiný prut, nebo výkres 3,5 s stojí; při více chybějících dílech až po dvojnásobku jiných prutů); uprostřed kreslení mostovky a při vedení v 1-01 mlčí. U mostu s dotažitelnou mezerou pruh radí jen dotažení („Mostovce chybí k břehu 4 m. Nejdřív ji dotáhni.“) a to je hlavní tlačítko, i když se most navíc složil; kód příčiny v deníku zůstává podle toho, co se stalo (`slozeni`), aby čísla rozborů navazovala. Nabídka nepřepisuje nabídku nápovědy ani hlášení o rozpočtu, a dokud svítí hlášení s tlačítkem, je značka jen kroužek bez druhého textu.

**Doměření.** Deník nově nese marné pokusy o kreslení na začátku stavby (`stavba.pokus`: ťuknutí bez tažení, tah bez výsledku s důvodem, gesto dvěma prsty), nástroj použitý pod „Více“, kliknutí na přehledu mimo odkazy a čas na něm, a ano nebo ne o vestavěném prohlížeči jiné aplikace. Souhrn z toho počítá, co na výkresu zkusili hráči bez jediného prutu (zvlášť na dotyku), průchody po náhledu nápovědy, důvody nepuštěných zkoušek, značky po hráčích, zkoušky nanečisto a kolik hráčů po nich prošlo, nabídky a provedení úspory a dotažení; chyby prohlížeče mimo kód hry jsou zvlášť. Podklady rozboru nesou nové pole `rozhodnuti` (co zadavatel o návrzích rozhodl), aby je úloha neopakovala; zadání úlohy v `docs/ROZBOR.md` je doplněné.

**Jak poznat, že to zabralo** (čísla ze souhrnu deníku, první celý den verze 0.26.0):

- `zkousekNanecisto` a `hracuNanecistoPrusli`: aspoň polovina hráčů, kteří most zkoušeli nanečisto, potom projde v rozpočtu (před změnou: 30. 11. hra 34 hráčům zkoušku vůbec nepustila).
- `hracuSNabidkouZlevneni` proti `hracuSeZlevnenim` a `hracuSNabidkouVymeny` proti `hracuSVymenou`: kolik hráčů nabídku vidělo a kolik ji vzalo (dosud se nevědělo, jestli ji vidí).
- 4-03: aspoň jedna mistrovská medaile (za první týden žádná z 12 průchodů).
- `hracuSNabidkouDotazeni` proti `hracuSDotazenim` a počet nezdarů „mostovka nedosáhla na předmostí“ (110 za týden).
- `bezPrutuNaDotyku` v 1-01: podle toho, jestli hráči na dotyku klepou, táhnou naprázdno, nebo na výkres nesáhnou, se rozhodne o úpravách pro telefon ve verzi 0.27.0.

**Otevřené (nedělalo se, s důvodem):**

- **Tři věci, které mění, co drží žebříčky, a mají se rozhodnout naráz (zadavatel):**
  - **4-01 jde projít bez pilířů levněji než most autora:** dvoumetrový pahýl pilíře a ocelový sloup z jeho dříku pravidlem `pilir-pahyl` projde; takový most stojí 1 240 682 Kč a dostane rozpočtovou medaili (využití 0,907), most autora pro rozpočtovou stojí 1 292 577 Kč. Díra tam byla už dřív (dřík šlo vyrobit dvěma tahy), napojení na pilíř ji o jeden tah usnadňuje. Zavřít ji znamená změnit pravidlo návrhu a zvýšit `VERZE_ZEBRICKU`, tedy vynulovat žebříčky všech úrovní.
  - **Dělení pilíře a pořadí kreslení mění výsledek zkoušky** (každý díl je ve výpočtu vlastní prvek): ve 4-01 až 4-05 a 6-03 do 0,003 využití, v 6-05 u mostu pro mistrovskou 0,923 → 0,936, v 8-01 u rozpočtového 0,761 → 0,784 a u mistrovského 0,568 → 0,585 (limit 0,62); v 8-01 má tentýž tvar se stejným dělením podle pořadí prutů v návrhu 0,764 až 0,836. Medaile mostů autora drží, ale most hráče těsně na hraně může přepadnout podle toho, jak ho nakreslil. Poctivá oprava je pevné skryté dělení pilířů při sestavení mostu, tedy změna `VERZE_FYZIKY` (otisky, šampioni, žebříčky).
  - **`kanonMostu` nesrovnává dělení pilířů:** žebříček vezme tentýž most se dvěma děleními jako dva řádky.
- **Díly mostovky přes sebe** (náhodné tahy v sondě recenzenta: 90 případů z 21 600 tahů, před opravami 881): tah mostovkou po hotovém dílu, na jehož těle leží styčník (třeba hlava pilíře), se tam rozdělí a položí díly přes starý; zrcadlení mostovky s nesouměrnými styčníky položí obraz přes originál. Pravidla návrhu překryv nehlídají. Dílu mostovky taky nejde přidat styčník jinak než smazáním a novým nakreslením (odmítnutý konec tahu na jeho těle to teď aspoň řekne).
- **Mostovka s poli kratšími, než editor dělí** (1-02 rozpočet, 2-01 a 2-02 mistrovská, 2-05, 5-01 až 5-05, většina kapitoly 7), jedním tahem nevyjde; hráč ji musí kreslit po dílech podle obrysu. Test to u úrovní s pilíři hlídá seznamem.
- **Mezera uprostřed mostovky** (ne u břehu): při stavbě nic, pruh říká „Složil se vlastní vahou…“ a o chybějící mostovce mlčí; dotažení se jí netýká. Starší chování.
- **Hlášení o rozpočtu při stavbě schová další tažení** (bylo tak i dřív); k tlačítku výměny se hráč vrátí přes zkoušku nanečisto. Poznámka „Zkouška nanečisto“ při přehrávání ustupuje větě záběru a varování o mezeře.
- **Most, který se zřítí až poté, co provoz přejel** (1-03 se svislicemi z mostovky), podle pravidel obstál a dostane razítko; je to starší chování (průchod znamená, že všichni přešli), agent na ně narazil při zkouškách nanečisto.
- **Svařený most se zlevňuje po kolech** (jeden prut v každém svaru na zkoušku); most z mnoha svařených prutů potřebuje kol víc.
- **Čísla, která poskočí samou změnou:** událost `stavba.znacka` s mezerou chodí častěji (značka přichází i před první zkouškou) a nezdary „mostovka nedosáhla na předmostí“ mají ubýt; srovnávej až celé dny verze 0.26.0.
- **Dotyk:** začátek tahu se pořád chytí jen asi půl metru od styčníku bez ohledu na přiblížení (v 1-01 do 8 px, ve 4-03 do 2 px); to je hlavní práce verze 0.27.0, viz „Telefon: podklad pro verzi 0.27.0“ v recenzích.
- Skutečný telefon, Firefox ani Safari se nezkoušely; jen Chromium v kontejneru.

### Nezávislé recenze M20 (1. 12. 2026)

Čtyři recenze čerstvými agenty: dvě kódu (rozpočet; editor, dotažení a deník) a dvě hraní očima nováčka bez čtení kódu (počítač 1280 × 720; telefon 390 × 844 s dotykem, část i na šířku a na menších telefonech). První celý běh před recenzemi: sestavení a 1 735 jednotkových testů prošlo, v prohlížeči 418 ze 419 (jediný neúspěch byl test úvodní obrazovky, který čekal starý tvar události o začátku sezení).

**Co recenze potvrdily.** Most nad rozpočtem se nikde nepočítá jako prošlý (prošla všechna čtení `pruchod`, medailí a `neporuseny`: rekordy, galerie, paměť prošlých mostů, postup, výzva z odkazu, host, komise, cíl pískoviště, žebříček, deník) a fyzika se nezměnila. Editor po 21 600 náhodných tazích v devíti úrovních nevyrobil zdvojený styčník, pilíř přes pilíř, krátký díl ani nový problém pravidel a Zpět i Znovu byly vždy jeden krok. Dotažení k břehu fungovalo ve všech 38 úrovních. Vypnutý záznam nic neodešle, nové události nesou jen kódy a čísla a `slucVytahy` po částech dalo totéž co výpočet najednou (9 000 a 3 000 náhodných rozdělení). Na počítači i telefonu se nováček se zkouškou nanečisto dostal v 1-02, 1-03 i 1-04 do rozpočtu a prošel; most pro 4-03 podle obrysu šel nakreslit přirozeně a prošel.

**Zapracováno (rozpočet):**

- **Zlevnění ve svařeném rámu lámalo most** (ověřeno sondou; dřevo se svary jde postavit jen v pískovišti): odhad bral každý prut zvlášť, čtyři vyměněné pruty jednoho rámu ho změkčily a prut s odhadem 67 % praskl ohybem. Prut se svařeným koncem má teď mez odhadu 60 % (`REZERVA_VE_SVARU`) a v jednom svařeném styčníku se v jednom kole vymění nejvýš jeden prut; sondy recenzenta po opravě nezlomily žádný most a svařené vzpínadlo hlídá test v prohlížeči.
- **Výměna mostovky, kterou editor celou odmítl, zakryla zlevnění** (4-01: sloupek z mostovky na hlavě pilíře, `pilir-pahyl`): nabídka se teď zkouší nanečisto a při nule vyměnitelných prutů hra pokračuje ke zlevnění.
- **Texty:** podrobnosti u zkoušky nanečisto neříkají „Most prošel“; podmínka průchodu v úrovni s rozpočtem říká i částku; u drahého mostu, který neobstál, dovětek o rozpočtu z pruhu zmizel (na telefonu byl uříznutý a pruh měl čtyři věty).
- **Tlačítko Zlevnit se neztrácí:** po Zlevnit a Zpět a po nepuštěné zkoušce do zlomu se nabídka vrátí, dokud výsledek zkoušky platí.
- **Dvě kola v 1-04:** po výměně mostovky, která nestačí, hra řekne další krok; tlačítko nese úsporu, kde se vejde, a vyměněné pruty se na chvíli zvýrazní.
- **Cenovky** jen u obyčejných prutů (ve 4-03 visely na dílech pylonu vedle rady „uber pruty“) a nepřekrývají procenta využití.
- **Výkres posunutý po zavření podrobností** (chyba už z 0.25.0): pohled, který hra posunula sama, se vrací.

**Zapracováno (editor, mazání, mezera):**

- **Prut nebo lano puštěné na tělo mostovky mimo styčník se nepřipojilo a hra mlčela** (4-03: lano 8 px vedle styčníku skončilo o metr vedle a most neprošel s radou o něčem jiném; týká se i trámů první kapitoly): konec, který by ležel na těle prutu jiného než pilíř, se chytí nejbližšího styčníku, kotvy nebo dříku pilíře v dosahu kurzoru (10 px myší, 22 px prstem), a když tam žádný není, editor tah nedokončí a řekne proč. První verze opravy dala styčníku v celém dosahu přednost i před volným bodem rastru; na telefonu (22 px bývá přes dva metry) by tak nešlo skončit tah ve vrcholu příhrady nad mostovkou ani trefit na pylonu ve 4-03 jinou výšku než jeho styčníky. Při slučování je proto přitažení z platného bodu rastru omezené na tři čtvrtě metru (`PRITAH_KONCE`).
- **Delete u tlumiče a závaží:** hráč i oba zkušební hráči smazali konstrukci, kdykoli neměli v ruce nástroj přídavku (panel přídavku přitom svítil). Nově Delete u jediného vybraného styčníku se závažím nebo laděným tlumičem odebere nejdřív přídavek, ať je v ruce cokoli, a řekne to; kliknutí na značku závaží nebo tlumiče vybere jeho styčník a přepnutí z nástroje přídavku klávesou V výběr ruší (styčník se svarem by jinak Delete smazal i s pruty).
- **Styčník posunutý na dřík pilíře** se nenapojil (Výběr a posun, Alt+tah, šipky): teď se napojí, pilíř se tam rozdělí a místo je při tažení označené.
- **Mezera u břehu:** značka a nabídka při stavbě i v případech, kdy hra před první zkouškou mlčela (mostovka 0–8 se vzpěrami, chybějící metr); hlášení s tlačítkem zůstává při zkoušce až do výsledku; dvě hlášení o tomtéž po návratu ke stavbě; u mostu s mezerou u břehu radí pruh dotažení, ne trojúhelník; nabídka dotažení nepřepisuje nabídku nápovědy.
- Tah pilířem po stojícím pilíři už neudělá prázdný krok historie; značka napojení při tažení nechybí; hlášení „z těla prutu“ nezazní po povedeném výběru rámečkem.
- **Deník:** hra přidaná na plochu telefonu se nepočítá jako vestavěný prohlížeč jiné aplikace (na iOS má stejný řetězec prohlížeče bez značky Safari).

**Nezapracováno (s důvodem):**

- **Dělení pilíře mění výsledek zkoušky víc, než se tvrdilo** (ověřeno sondou): 8-01 most pro rozpočtovou 0,7609 → 0,7841 při pylonech po 3 m, 8-01 mistrovská 0,5678 → 0,5854 (limit 0,62), 6-05 mistrovská 0,9227 → 0,9358; 4-01 až 4-05 a 6-03 do 0,003. Při měření vyšlo, že v 8-01 mění výsledek už pořadí kreslení (tentýž tvar 0,764 až 0,836). Medaile vzorů se nemění nikde, ale most těsně na hraně může přepadnout podle toho, kde je pylon rozdělený. Poctivá oprava je skryté dělení pilířů na pevný krok při sestavení mostu, tedy změna `VERZE_FYZIKY` (otisky, šampioni, žebříčky). Tvrzení v `CLAUDE.md` je opravené a `test/tahy.test.ts` kreslí 6-05 a 8-01 v obou pořadích a hlídá skutečnou mez.
- **`kanonMostu` nesrovnává dělení pilířů**, takže žebříček vezme tentýž most se dvěma děleními jako dva řádky. Patří k předchozímu bodu a k díře ve 4-01 („M20 — výsledek“, Otevřené): všechny tři věci mění, co žebříčky drží, a mají se udělat naráz po rozhodnutí zadavatele.
- **Obrys z nápovědy překrývá postavené pruty** (4-03: se třemi postavenými lany to vypadá, že stojí všech deset). Starší chování; námět.
- **Mezera uprostřed mostovky** (ne u břehu): pruh o chybějící mostovce mlčí a radí podepřít. Starší chování, dotažení se jí netýká.
- **Díly mostovky přes sebe** z náhodných tahů (sonda recenzenta po opravách: 2 065 → 351 nálezů; zbylé jsou překryvy dílů mostovky po tahu přes styčník na těle dílu a po zrcadlení, a konce tahů pilířem po pilíři, které ho záměrně nedělí). Pravidla návrhu překryv nehlídají; viz Otevřené.
- **Nabídka výměny při stavbě zmizí prvním ťuknutím do výkresu** a vrátí ji až zkouška nanečisto: vědomě (hlášení nad výkresem nesmí překážet stavbě).
- Drobnosti z hraní na počítači, které verze nemění: bubliny značek přes most ve 4-03, dva texty najednou při pádu, podrobnosti uříznuté uprostřed řádku bez viditelného posuvníku, zkratka „inž.“ pod ukazatelem rozpočtu, panel vybraného lana přes položky palety, dvě různá čísla kmitání (legenda a podrobnosti).

**Telefon: podklad pro verzi 0.27.0** (zkušební hráč měřil umělými dotyky posunutými o N pixelů; skutečný prst dopadne hůř):

- **Začátek tahu se chytí jen asi půl metru od styčníku bez ohledu na zvětšení:** v 1-01 (16,7 px na metr) do 8 px, v 1-02 do 6 px, v 1-03 do 5 px, v 1-04 do 4 px, ve 2-03 a 4-03 do 2 px; na menších telefonech je měřítko ještě menší (14,8 px na metr na 360 × 640, 11,4 na 320 × 568). Cíl pro prst má tedy průměr 4 až 16 px místo 44. Minutí v 1-01 hlásí „Prut táhni z kotvy nebo ze styčníku mostu. Tah z prázdného místa jen vybírá.“, i když hráč z podpory táhl. **Nejspíš hlavní důvod, proč na dotyku odchází z 1-01 bez zkoušky 40 % hráčů.**
- **Konec tahu se k cíli nepřitahuje, jen zaokrouhlí na metr:** první tah podle šipky má přesně největší délku dílu (4 m) a stačí ujet o 9 px nahoru či dolů, aby hra řekla „Příliš dlouhý prut“. (Od 0.26.0 se konec na těle prutu chytí nejbližšího styčníku z 22 px a konec vedle dříku pilíře dříku; délka prvního dílu a volné body se nemění.)
- **Na šířku výsledek a legenda zakryjí celý most** (v 1-01 zbude proužek 30 px, v 1-03 nic) a tlačítka přetékají z panelu.
- **Most je malý:** na 390 × 844 má výkres 390 × 398 px (lišta 113 px, pruh provozu 46, paleta 287), s lištami prohlížeče 390 × 279; osmimetrová lávka zabírá 134 px. Ve 4-03 a 2-03 je první řada prvků na y = 810 z 844.
- **Prst zakrývá, podle čeho se míří** (hrot šipky, značku konce, kroužek napojení); souřadnice jsou v rohu 150 px od prstu. Nic neříká, že se dá přiblížit dvěma prsty; ťuk na začátek a ťuk na konec nedělá nic.
- Ke zkoušce hra pobízí až po hotové mostovce (komu se dva tahy nepovedou, toho nezve nic). Texty psané pro počítač („Del“, „dopni lana (N)“, „šipkou o metr“, „vlevo dole“), „C čísla“ má 71 × 32 px, tlačítko „+“ v panelech přídavků přesahuje okraj o 2 px.

### Po nasazení 0.26.0 (1. 12. 2026)

**Ověřeno na ostrém webu** (bezhlavý prohlížeč z prostředí denního rozboru, záznam vypnutý, konzole bez chyby; skript nic na webu nenechává):
- 1-04, most autora přestavěný na těžké trámy: v popisovém poli verze 0.26.0; po Importu „O 16 800 Kč nad rozpočtem.“, ukazatel rozpočtu nad a cenovky u tří prutů po 14 000 Kč; zkouška proběhne, pruh má stav `nanecisto`, nadpis ZKOUŠKA NANEČISTO, větu „Most drží, ale je o 16 800 Kč nad rozpočtem.“, žádné razítko a tlačítko „Zlevnit o 20 800 Kč“; po něm „Vyměněno prutů: 3, ušetřeno 20 800 Kč. Most je v rozpočtu; jestli drží, ukáže zkouška.“, cena 196 000 Kč, a další zkouška MOST OBSTÁL s „◆ Průchod ◇ Rozpočet do 119 500 Kč ◇ Mistrovská“;
- 1-02, mostovka jen 0 až 8 m: „Na druhý břeh se dostalo 0 z 67, spadlo 67. Mostovce chybí k břehu 4 m. Nejdřív ji dotáhni.“, tlačítko dotažení v pruhu; po něm stavba se třemi díly a „Mostovka je dotažená k břehu. Přidáno dílů: 1.“;
- 4-03: mostovka jedním tahem (10 dílů), pylon jedním tahem přes ni (3 díly, spojený s mostovkou), lano tažené na dřík v 11 m ukáže při tažení značku napojení `24;11` a pilíř rozdělí; lano puštěné 8 px vedle styčníku mostovky se ho chytí; lano doprostřed dílu se nepoloží: „Uprostřed prutu styčník není. Doveď tah do jeho konce.“;
- telefon 390 × 844, 1-04 nanečisto: nadpis a tlačítko „Zlevnit o 20 800 Kč“ v pruhu, stránka nepřetéká; okno Soukromí jmenuje nabídky zlevnění a okno jiné aplikace.

**Výtahy deníku přepočítané na verzi 5** šesti žádostmi o podklady (pět po 16 až 17 s, poslední 2 s; 23 806 dávek týdne, tedy asi 290 dávek za sekundu jako po 0.25.0). Týden 24. až 30. 11. má 637 hráčů, 30. 11. 73 hráčů: stejně jako před přepočtem. Podklady nesou `rozhodnuti` (pět vět) a po úrovních všechna nová pole.

**Uložená úloha denního rozboru má nové zadání** (1. 12. 2026, znění z `docs/ROZBOR.md`: pole `rozhodnuti`, zkoušky nanečisto a nabídky úspory, dotažení k břehu, marné pokusy o kreslení). Příští běh je 2. 12. ve 4:43 našeho času. **1. 12. běžely na webu dvě verze** (0.25.0 asi do 13:40 našeho času, potom 0.26.0), takže čísla toho dne jsou smíšená; první celý den verze 0.26.0 je 2. 12. a rozbor za něj vznikne 3. 12.

## M19 — výsledek

Verze hry 0.25.0. Fyzika se nemění (verze 9, otisky stejné), formáty úrovně, návrhu ani uloženého postupu taky ne.

**Proč vznikl: druhý den s hráči (26. 11. 2026) a zpráva hráče.** 331 hráčů (310 nových, 76 na dotyku), 371 sezení, 24 si záznam vypnulo; 79 neotevřelo žádnou úroveň (57 vidělo jen přehled). 1-01 otevřelo 244 hráčů, prošlo 159, 47 odešlo bez jediné zkoušky (na dotyku 21 ze 47 hráčů, na počítači 26 ze 197) a 24 nenakreslilo ani prut. Ze 486 zkoušek tam hra 211 nepustila, všechny kvůli rozpočtu (79 hráčů); totéž na 1-02 (78 zkoušek, 41 hráčů; 1 235 dílů mostovky proti 533 trámům), 1-03 (113, 55 hráčů) a 1-05 (36, 20 hráčů). Ten den běžely tři verze hry po sobě, takže účinek 0.24.1 z čísel vyčíst nejde. Zkoušky 1-01, které neprošly: složil se 125, sjel z podpory 37, opřel se o terén 35, kmitání 25, mezera 13. 1-03 prošlo 83 ze 119 (398 zkoušek, vzpěr lehkého trámu 176; radu po druhém stejném nezdaru vidělo 23 hráčů a 18 z nich pak prošlo), 1-04 55 ze 75, 1-05 42 z 51, 2-01 36 ze 43, 2-02 20 z 34, 2-03 14 z 22 (157 zkoušek, 96 skončilo kmitáním, medián šest zkoušek do průchodu), 2-05 5 z 10; do kapitoly 3 došlo pět až šest hráčů. Nápovědu si na 1-01 otevřelo šest hráčů, na 1-03 tři. Přišly dvě zprávy: pochvala (hodnocení 4) a kritika (hodnocení 1): příliš mnoho textu, nepřehledné, špatné ovládání. Zadavatel 27. 11. 2026 nechal zařadit čtyři věci: méně textu na začátku, postupné odkrývání palety, rozpočet řešený jednáním místo hlášení a srozumitelnější verdikty s nápovědou na očích; k tomu rozhodl, že vedlejší nástroje se skryjí jen v první kapitole, že přehled zůstává první obrazovkou (nováček na něm vidí jen velké tlačítko a první kapitolu) a že verze se nasazuje bez čekání na jeho náhled.

**Denní rozbor za 26. 11. pracoval s neúplnými čísly** (viděl 226 hráčů z 331): server četl nejvýš 400 dávek deníku na žádost a po půlnoci den četl celý znovu, úloha směla žádost opakovat pětkrát. Proto část „Souhrn stíhá velké dny“ níž.

**Méně textu na začátku.** Změřeno jako slova, která hráč vidí (`innerText`):

| Místo | Před | Po |
|---|---|---|
| Úvodní okno 1-01 (česky) | 232 | 79 |
| Úkol v 1-01 | 32 | 20 |
| Přehled nového hráče (česky) | 639 | 81 |
| Úvodní okno 1-01 (anglicky) | 298 | 98 |
| Přehled nového hráče (anglicky) | 719 | 91 |
| Upozornění na záznam hraní | 31 | 9 |

- **Okno zadání** má jeden sloupec a ukazuje jen název, úkol, ukázku a „Jdu stavět“. Medaile, provoz, prvky s rozpočtem, výzvy, „Více o úloze“ a ovládání (jen v 1-01) jsou sbalené řádky na rozkliknutí; při každém otevření okna se zavřou. Texty úkolů 1-01 až 1-05 jsou kratší a příběh (výpravy, provoz) přešel do „Více o úloze“; 1-05 je zkouška kapitoly a „Více o úloze“ nemá, takže její zadání ztratilo zdůvodnění zón (nakládání dřeva, lesní cesta).
- **Přehled nového hráče** ukazuje velké tlačítko, jednořádkové upozornění na záznam a první kapitolu; postup, kapitoly 2 až 8, Havarijní komisi a volby odkryje tlačítko „Celá kampaň“ (pamatuje si to záložka). Kdo má něco rozestavěno nebo projito, vidí přehled celý. Přehled zůstal první obrazovkou (rozhodnutí zadavatele).
- **Upozornění na záznam hraní** je jedna věta („Hra posílá autorům záznam hraní, bez jména a e-mailu.“) s odkazem Více do okna Soukromí a tlačítky Rozumím a Vypnout. Vypínač v přehledu je u nového hráče až pod „Celá kampaň“; vypnout jde z upozornění a z okna Soukromí.
- Kratší jsou i věty prvních minut (`stavba.zPrazdna`, `stavba.mostovkaZkracena`, `vedeni.*`, popisky ukázek 1-01 až 1-04) a řádek rad pod výkresem mlčí, dokud výkres vede duchem mostovky nebo svítí bublina u Zkoušky.

**Paleta první kapitoly a horní lišta.** Na prázdné 1-01 (1280 × 720) bylo 24 tlačítek a odkazů, je jich 15. V úrovních 1-01 až 1-05 zůstaly v paletě Zadání, Nápověda, Výběr a posun, Smazat, Zpět, Znovu a prvky; Zrcadlit, Vše pryč, pokus Do zlomu, Export, Import, Sdílet, Žebříček, výňatek zadání, slovníček a medaile jsou pod tlačítkem „Více“, jehož stav si hra pamatuje. Od druhé kapitoly je paleta celá jako dřív (rozhodnutí zadavatele) a celou ji má i host a výzva z odkazu, pískoviště a komise. Zkratky schovaných nástrojů fungují pořád, a kde hra na schovaný nástroj posílá (okno žebříčku na Do zlomu, okno sdílení na Export), rozbalí „Více“ sama. V liště je zvuk ikona reproduktoru a zoom jedna skupina (−, +, celý výkres jako ikona). Na telefonu jsou v první kapitole prvky v paletě nahoře. „Napiš nám“ zůstalo v liště: zprávy hráčů jsou pro veřejnou hru důležité.

**Rozpočet jednáním.**
- Nejlevnější prut si hra po dokončení mostovky bere do ruky sama ve všech neprošlých úrovních kampaně, které levnější prut mají (dosud jen v 1-01); tlačítko prvku krátce blikne a mimo 1-01 to řekne hlášení. Ne v pískovišti, v komisi, u hosta, v prošlé úrovni (kdo přestavuje, má mostovku v ruce schválně) a u mostů, které se zvedají. Kapitoly 2 a 5 a úrovně 4-04, 4-05 a 8-02 levnější prut nemají, tam se neděje nic.
- Ve chvíli, kdy cena při stavbě přeleze rozpočet, hra to řekne s částkou a ukazatel v liště zežloutne (jednou na každé překročení, jen po úpravě; ne po Zpět, Znovu, Importu a při otevření úrovně).
- Když má most pruty z mostovky mimo cestu, hlášení nese tlačítko „Vyměnit za „Lehký trám““: vymění je jedním krokem (jeden krok Zpět), prut po prutu se stejnou kontrolou jako změna prvku výběru; co vyměnit nejde (mostovka na hlavě pilíře), zůstane a hlášení to řekne. Totéž tlačítko má hlášení po nepuštěné zkoušce. V 1-03 tak most o 2 100 Kč nad rozpočtem po jednom kliknutí stojí 100 400 Kč a zkouška se pustí.

**Verdikty a nápověda.** Agent nejdřív zkoušel, co nováček v 1-01 staví (asi 1 300 tvarů v Node a vybrané v prohlížeči). **Hlavní nález: „sjel z podpory“, „opřel se o terén“ a „kmitání nad mezí“ jsou v 1-01 skoro vždy totéž.** Nováček postaví podpěru dolů do údolí, kde není kotva; její pata leží na zemi, most se o ni opře a potom na terénu kmitá, nebo se propadne a konec sjede z posuvné podpory. Hra to přitom hlásila třemi různými větami („propadl se a zůstal ležet na terénu“, „kmitání přes mez… chodec, krok 2,0 Hz“) a rada ke složení „podepři ho zespodu“ k těm podpěrám přímo vedla. Samostatné sjetí z podpory se v 1-01 nenašlo ani jednou.
- **Pruh výsledku říká, co se stalo a co udělat**, a jen to, co úroveň dovoluje postavit: „Přešlo 7 z 36, spadlo 29. Most se opřel o zem (označeno): podpěra bez kotvy nenese. Nes mostovku trojúhelníkem z prutů nad ní.“ Místo je na výkresu označené kroužkem a po návratu ke stavbě u něj zůstává značka.
- **Příčina „opřel se o terén“ má přednost před kmitáním, porušením a sjetím** (pruh i deník); mezera v mostovce má přednost dál. Hodnocení zkoušky ani fyzika se nemění, mění se jen to, kterou příčinu hra jmenuje. **Čísla příčin v souhrnu proto nejsou po jednotlivých kódech srovnatelná se dny před nasazením** (vysvětlivka v podkladech to rozboru říká).
- Most jen z mostovky: „Složil se vlastní vahou: styčník mostovky nic nedrží. Zavěs ho do trojúhelníku z prutů nad mostovkou.“ Kde pod mostem není kotva ani základ, hra už neradí podepřít zespodu. Most bez klidové polohy, který se houpe přes mez, jmenuje styčník, který nic nedrží, místo rytmu kroku.
- **Náhled nápovědy:** při třetí neprošlé zkoušce v jedné návštěvě úrovně ukáže pruh výsledku první krok nápovědy (skicu a princip) s tlačítkem „Další krok nápovědy“; ne v komisi, ne na zkouškách kapitol (nápovědu nemají), ne hráči, který si nápovědu už otevřel, a ne v prošlé úrovni. Tlačítko rady po druhém stejném nezdaru se jmenuje „Ukázat skicu“ a Nápověda v paletě má od druhého nezdaru obrys. Hlášení „Nedaří se?“ zůstalo jen jako záloha.

**Souhrn stíhá velké dny** (server; `src/server/obsluha.ts`). Žádost o souhrn čte deník po částech (400 dávek), po každé části uloží, kam došla, a pokračuje, dokud neuplyne 15 sekund (dosud jedna část na žádost); přerušená žádost tak o přečtené části nepřijde. Po uzávěrce se den dál jednou počítá od začátku (zkratku, která na výtah z doby, kdy den běžel, jen navazovala, vrátila recenze, viz níž). Podklady rozboru se o čas dělí mezi den a týden a říkají, kam server došel (`nedokonceno`, `davek`); zadání úlohy dovoluje opakovat až třicetkrát, dokud dávky přibývají. Skutečnou rychlost čtení na ostrém webu se změřit nepodařilo (27. 11. hrálo 13 lidí); ukáže se po nasazení, kdy se výtahy přepočítají na verzi 4. Vysvětlivky nově říkají, že odmítnutí „adresa“ v žebříčcích je denní strop zápisů z jedné adresy, ne chyba hry. Smazání dat hráče nově maže i uložené výtahy dnů, ze kterých mazalo (výtah nese čísla hráčů; dosud v něm smazaný hráč zůstal do konce doby uchování deníku).

**Deník, souhrn a podklady rozboru.** Deník nově nese rozbalení „Více“ v paletě, rozbalené části zadání, „Celá kampaň“ v přehledu, překročení rozpočtu při stavbě a výměnu mostovky, náhled nápovědy a u otevření nápovědy odkud (paleta, rada, náhled). Souhrn po úrovních: `hracuSVice`, `hracuNadRozpoctem`, `hracuSVymenou`, `hracuSNahledem`, `hracuNapovedaZNahledu`; u hráčů bez úrovně `celaKampan`. Uložený výtah má verzi 4. Stránka správce nová čísla ukazuje, `hraUmi` a `vysvetlivky` jsou doplněné a okno Soukromí jmenuje i nabídky a nápovědy.

**Jak poznat, že to zabralo** (čísla ze souhrnu, proti 26. 11.):
- začátek: `bezUrovne.jenPrehled` (bylo 57 z 331) a hráči 1-01 bez zkoušky (47 z 244; na dotyku 21 ze 47);
- rozpočet: `zkousekNadRozpocet` a `hracuSOdmitnutim` na 1-01 až 1-03 (211, 78 a 113 zkoušek) proti `hracuNadRozpoctem` a `hracuSVymenou`, a poměr mostovky k trámům v `prvky` na 1-02 (1 235 ku 533);
- paleta: `hracuSVice` a počet zkoušek Do zlomu v první kapitole;
- verdikty: zkoušky do průchodu na 1-01 a podíl „opřel se o terén“ (po kódech nesrovnatelné, viz výše); nápověda: `hracuSNahledem`, `hracuNapovedaZNahledu` a `hracuSNapovedou` (bylo 6 na 1-01).

**Testy.** Jednotkové: nový `test/opreni.test.ts`, doplněné `test/denik.test.ts` (části čtení, přerušená žádost, uzávěrka bez čtení, nová pole souhrnu), `test/rozbor.test.ts` (neúplné podklady), `test/mezery.test.ts`, `test/editor.test.ts` (výměna prvku), `test/zacatek.test.ts`. V prohlížeči: nové `test/e2e/rozpocet.e2e.ts` a `test/e2e/verdikty.e2e.ts`, v `test/e2e/zacatek.e2e.ts` přehled nového hráče, okno zadání s počty slov, paleta první kapitoly a telefon v obou jazycích; ostatní soubory před klikem na schovaný nástroj volají `rozbalPaletu` (`test/e2e/pomoc.ts`).

### Nezávislé recenze M19 (27. 11. 2026)

Čtyři čerstvé agenty (záložní model): dvě recenze kódu (server a vrstva bez prohlížeče; obrazovka hry) a dvě hraní očima nováčka (počítač, telefon). Dostali kód a cíl, ne závěry.

**Recenze kódu, server a data.** Zapracováno:
- **Po uzávěrce dne zůstávala v číslech chyba z průběžného souhrnu** (ověřeno pokusem). Původní úprava po půlnoci jen navazovala na výtah z doby, kdy den běžel; ten ale pozná dávku přijatou dvakrát a dávky sezení, které se předběhly, jen uvnitř jednoho čtení, takže hranice dvou žádostí o souhrn dneška nechala zdvojenou zkoušku v číslech dne natrvalo. Zkratka je pryč: den se po uzávěrce počítá jednou od začátku jako dřív (čtení po částech podle času zůstalo) a scénář recenze je test. Tím zmizel i druhý nález (počet dávek mohl mezi dvěma žádostmi klesnout a stránka správce by přestala dopočítávat).
- **Smazání dat hráče nechávalo jeho číslo v uložených výtazích dnů** (starší věc, na kterou recenze narazila u komentáře, který tvrdil opak). Nově se výtah dne, ze kterého se maže, smaže taky a souhrn se spočítá znovu bez hráče.
- Výměna mostovky se nenabízí pro mostovku položenou na cestu jiného druhu (silniční na koleji): tam patří kolejiště, ne ocelový prut. Stránka správce ukáže výměny i u úrovně, kde při stavbě nikdo rozpočet nepřelezl (most z Importu). Opravené komentáře (pořadí příčin, výtah dne).
- Nezapracováno: mezi částmi po 400 dávkách platí stejné omezení jako dřív (zdvojená dávka přesně na hranici části se započte dvakrát; hranic je pár za den a týkalo by se to jednotek zkoušek). Řešením by byly otisky započtených dávek ve výtahu.
- K nasazení: verze výtahu 4 znamená, že první podklady po nasazení přepočítají celý týden. Udělá se to ručně hned po nasazení, ať to nezbyde na noční rozbor.

**Recenze kódu, obrazovka hry.** Zapracováno:
- **Hlášení „Zkouška nejde… [Vyměnit]“ zůstávalo svítit, i když se most vrátil do rozpočtu** krokem Zpět (ověřeno v prohlížeči; s tlačítkem samo nemizí a hlídání rozpočtu o něm nevědělo), a bublina „pusť zkoušku“ pak svítila proti němu.
- **Díl, který mostovku dokončil a zároveň přetáhl rozpočet, o upozornění přišel:** hlášení o přepnutí prvku ho přepsalo a po šesti sekundách nezbylo nic, deník přitom překročení zapsal. Upozornění na rozpočet má teď přednost, přepnutí ukáže jen tlačítko v paletě.
- Věta „Vyměněno… Most stojí 100 400 Kč“ nesvítí po kroku Zpět; tlačítko zvuku (nově ikona) má na dotyku 44 px; obrys Nápovědy po průchodu úrovní zmizí; výměna z Importu se v deníku nepíše jako „po zkoušce“; „Celá kampaň“ má `aria-expanded`.
- Bez nálezu prošlo: paleta první kapitoly (zkratky, samočinné rozbalení, host a pískoviště), upozornění na záznam ve všech čtyřech výskytech a vypínání, okno zadání, podmínky náhledu nápovědy a přepnutí prvku, slovníky.

**Hraní očima nováčka, počítač** (1280 × 720; 1-01 prošel třetí zkouškou asi za pět minut; verdikt: „začátek je zvládnutelný a mnohem přehlednější, než napovídá hodnocení 1/5“). Zapracováno:
- **Výměna mostovky nechávala v šikminách kloub** (chyba hry): šikmina z mostovky delší než 4 m je ze dvou dílů, po výměně za trám v ní zůstal styčník, most se v něm složil a značka přitom ukazovala na střed mostovky a radila doplnit šikmý prut. Výměna teď díly v přímce spojí v jeden prut. Značka složení u jiných kloubů v přímce (hráč nakreslí šikminu na dvakrát) dál ukazuje na styčník mostovky, který klesá, ne na kloub: **nezapracováno**, chce to rozbor mechanismu.
- **Rada po pádu neřekla, co chybí:** nováček postavil „střechu“ z břehu na břeh bez svislice a hra dál radila „zavěs ho do trojúhelníku“, který už měl. Kde nad styčníkem něco stojí, rada říká „spoj ho prutem se styčníkem nad mostovkou“.
- **Dva rozpočty:** most za 33 133 Kč prošel (rozpočet 45 000 Kč) a medaili Rozpočet nedostal; že chce 32 500 Kč, bylo až v podrobnostech. Pruh to u medaile říká („do 32 500 Kč“).
- **1-03 po zlomení prutu neporadila** („Jako první povolil prut 8: vzpěr.“ a nic dál; rada přišla až podruhé). Pruh přidává krátkou radu hned („Tlak ho vybočil do strany: zkrať ho dalším styčníkem, nebo dej silnější prvek.“), pro všechny způsoby porušení prutu.
- „Spadli všichni (36)“ ve chvíli, kdy lidé na obrázku stojí na břehu, je teď „Z 36 lidí nepřešel nikdo“; podpěra postavená na dno údolí má při stavbě značku „Tahle podpěra nic nenese… stojí na zemi bez kotvy“ místo „visí jen za jeden konec“; bublina „pusť zkoušku“ už nepřekrývá hlášení o výměně.
- Nezapracováno: hlášení o rozpočtu bez mostovky mimo cestu neradí, kde ušetřit (1-03: „o 49 357 Kč nad rozpočtem“ a nic); podrobnosti výsledku jsou stěna textu; slovníček má v 1-01 všech 22 hesel; přehled po první úrovni píše „medaile 1 z 114 · stupně výzev 3 z 342“; upozornění na záznam je v úrovni vidět dvakrát (okno a paleta). Kandidáti na příští milník.

**Hraní očima nováčka, telefon** (390 × 844, dotyk; 1-01 prošel druhou zkouškou; verdikt: „projít se dá, přehledná obrazovka to ale není“). Zapracováno:
- Popisek značky „Tady se most složí“ ležel přesně tam, kam patří vrchol trojúhelníku: kreslí se pod most.
- Při zkoušce byla tatáž příčina na obrazovce třikrát (sedmiřádková věta s radou nad mostem, popisek záběru, pruh výsledku) a po druhém pádu měl pruh výsledku přes půl obrazovky: věta ve chvíli pádu je bez rady a rada po opakovaném nezdaru se neopakuje s větou pruhu (pruh je asi o třetinu nižší).
- Podrobnosti u mostu opřeného o zem tvrdily „jako první sjel konec mostu z posuvné podpory“ proti verdiktu o opření: věta tam u takového mostu není.
- „Více“ se rozbalilo pod okraj palety a ťuknutí vypadalo, že nic neudělalo: tlačítko se posune nahoru. Bublina „pusť zkoušku“ ležela přes Zpět a Smazat v liště: je pod lištou a zmizí, jakmile hráč staví dál. Odkaz Více v upozornění na záznam má cíl pro prst.
- Nezapracováno (telefon jako samostatný milník): výkres je malý (most 8 m má 134 px ze 390, zbytek je prázdný rastr), při zkoušce je dole 11 tlačítek přehrávání, legenda se láme a razítko leží přes ni, Zpět a Smazat jsou v liště i v paletě, pojmy slovníčku a přepínač čísel mají cíl pod 44 px.

**Po sloučení** spadly v prvním úplném běhu dva testy v prohlížeči, oba kvůli záměrné změně: věta o kmitání v úrovni bez tlumiče nově přidává radu (test doplněn) a okno zadání 4-04 se s ukázkou a upozorněním na záznam nevešlo do 720 px o 39 px. Okno je v nízkém okně těsnější (nižší výkresy ukázky, užší řádky sbalených částí), takže se vejde i na notebooku 1366 × 768.

### Po nasazení 0.25.0 (27. 11. 2026)

**Ověřeno na ostrém webu** (bezhlavý prohlížeč z prostředí denního rozboru, záznam vypnutý, konzole bez chyby; skript nic na webu nenechává):
- přehled nového hráče: rozsah `uvod`, 69 slov, 5 karet první kapitoly, „Celá kampaň“ odkryje všech 38;
- 1-01: okno zadání 69 slov, žádná část rozbalená, výška 591 px ze 720; v popisovém poli verze 0.25.0; „Více“ zavřené a Import schovaný, 16 tlačítek a odkazů; po dvou tazích mostovky je v ruce Lehký trám a Zkouška je zvýrazněná;
- 1-01, „střecha“ bez svislice: „Z 36 lidí nepřešel nikdo. Složil se vlastní vahou: styčník mostovky nic nedrží. Spoj ho prutem se styčníkem nad mostovkou.“; se svislicí MOST OBSTÁL a v pruhu „◆ Průchod ◇ Rozpočet do 32 500 Kč ◇ Mistrovská“;
- 1-02: díl, který mostovku dokončil a přetáhl rozpočet: „O 4 014 Kč nad rozpočtem. [Vyměnit za „Lehký trám“]“; po výměně „Vyměněno prutů: 4. Most stojí 46 327 Kč.“ a ukazatel v pořádku;
- 2-01: paleta celá (bez „Více“); telefon 390 × 844: stránka nepřetéká; okno Soukromí jmenuje nabídky a nápovědy.

**Souhrn deníku: změřená rychlost.** První podklady po nasazení přepočítaly celý týden na verzi výtahu 4 třemi žádostmi: 4 400 dávek za 17,0 s, dalších 4 240 za 15,9 s a zbytek za 3,7 s (9 566 dávek týdne; 26. 11. vyšlo 331 hráčů, stejně jako dřív). Server tedy čte asi 280 dávek za sekundu a žádost se do 30 s brány vejde s rezervou; dřív by týž přepočet chtěl 24 žádostí po 400 dávkách. Den jako 26. 11. (přes 4 400 dávek: první žádost ho celý nedočetla) se po půlnoci spočítá dvěma žádostmi místo dvanácti a víc.

**Uložená úloha denního rozboru má nové zadání** (27. 11. 2026, znění z `docs/ROZBOR.md`: opakovat, dokud `davek` roste, nejvýš třicetkrát; nová čísla o rozpočtu při stavbě a náhledu nápovědy). Příští běh je 28. 11. ve 4:43 našeho času a bude první s celým dnem 0.25.0 až za 28. 11.; **27. 11. běžely na webu dvě verze** (0.24.1 do 10:05 našeho času, potom 0.25.0), takže čísla toho dne jsou smíšená.

Verze 0.24.1 byla po nasazení 26. 11. ověřena na ostrém webu stejným způsobem; do dokumentace se to tehdy nedostalo.

## M18 — výsledek

Verze hry 0.24.0. Fyzika se nemění (verze 9, otisky stejné), formáty úrovně, návrhu ani uloženého postupu taky ne; uložený výtah deníku má verzi 3 (server dny spočítá znovu).

**Proč vznikl: první den s hráči (25. 11. 2026).** 67 hráčů (64 nových, 24 na dotyku), 76 sezení, 5 si záznam vypnulo. Asi třetina neotevřela žádnou úroveň. 1-01 otevřelo 41 hráčů, prošlo 24 a 13 odešlo bez jediné zkoušky; z 57 zkoušek, které tam neprošly, se u 52 nic nezlomilo (souhrn je vedl jako „bez porušení“ a neuměl říct proč). 1-02 prošlo 20 z 21, 1-03 14 z 20 (75 zkoušek), 1-04 8 z 12 (67 zkoušek), 1-05 5 ze 7; do kapitoly 2 došli čtyři. Na 1-03 až 1-05 skončilo 68 zkoušek vzpěrem lehkého trámu a nápovědu si otevřeli čtyři hráči. Přišly dvě zprávy: chyba na 1-02 („lidé padají skrze položenou mostovku… viz pravá část“) a přání posouvat už postavené trámy. Denní rozbor z toho navrhl šest změn; zadavatel 26. 11. vybral čtyři (začátek hry, chyba na 1-02, rada po opakovaném pádu, posouvání mostu). Čísla prvního dne zkreslují zkoušky autorů v žebříčcích (tři odmítnutí `otisk` a asi polovina z 19 zápisů byly naše), v deníku ne (zkoušky autorů mají záznam vypnutý).

**Začátek hry.** Přehled má nahoře jedno tlačítko: novému hráči „Postavit první most“ (rovnou do 1-01), vracejícímu se „Pokračovat: 1-02 Cyklostezka“ (první neprošlá odemčená úroveň). V 1-01 se po dokončení mostovky zvýrazní tlačítko Zkouška a bublina pod ním řekne, že teď má most vyzkoušet (dokud tam hráč první zkoušku nepustil; při omezeném pohybu bez animace).

**Chyba na 1-02: mostovka přes kraj břehu.** Ověřeno v prohlížeči: tah mostovky 0 → 13 m editor rozdělil na díly 4+3+3+3 m, takže díl 10 → 13 m neměl styčník ve 12 m, kde končí trasa. Provoz nese jen mostovka s oběma konci na trase, a tak lidé mezi 10 a 12 m propadli dílem, který na výkresu ležel až na břehu (z 67 lidí spadlo 62), a výsledek tvrdil „mezi 10 a 12 m neleží mostovka“. Je to nejpravděpodobnější výklad hlášení (most hráče nemáme). Oprava:
- **Editor** dělí tah mostovky i v koncích tras a v kotvách, přes které vede (i krátký tah, který se jinak nedělí), a **tah z trasy za její konec ukončí na kraji břehu** a řekne proč („Mostovka končí na kraji břehu: dál vede cesta po zemi…“). To druhé přidala recenze hraním: samotný styčník na kraji nestačil, metr mostovky za ním se při zkoušce sklopil na zem, všichni přešli a most přesto „neobstál“, protože se „propadl a zůstal ležet na terénu“; bez toho metru týž most dostal všechny tři medaile. Nekrátí se tah, který na konci trasy začíná, a nic u mostu, který se zvedá.
- **Značka při stavbě** (`src/data/mezery.ts`): mostovka přes kraj břehu bez styčníku (vždy; týká se mostů uložených dřív a z Importu), mostovka mimo trasu, třeba po dně údolí, a mezera u břehu nebo uprostřed (jen když mostovka vypadá hotově, nebo po zkoušce, která kvůli mezeře neprošla), a mostovka celá za koncem trasy (zem ji nenese: sklopí se, nebo se rozkmitá). Hlášení při spuštění zkoušky i věta výsledku jmenují příčinu. Zkouška s mezerou se nezakazuje.
- **Výsledek** mostu, který si lehl na zem kvůli mostovce za koncem trasy, ten prut jmenuje a označí („Mostovku na břehu za koncem cesty (prut 6, označený na výkresu) nic nenese…“); u mostovky položené po zemi mimo trasu už k větě o mezeře nepřidává, že se „most propadl“.
- Žádný most autora žádnou značku nedostane (test).

**Rada po druhém stejném nezdaru.** Když zkouška na téže úrovni neprojde podruhé po sobě stejně (stejný prvek a způsob prvního porušení, stejný důvod složení, kmitání nad mezí, nedopnutá lana), pruh výsledku pod verdiktem sám řekne „Podruhé za sebou stejně: lehký trám, vzpěr.“ a přidá radu, kterou hra už uměla spočítat, a tlačítko Otevřít nápovědu. Po návratu ke stavbě rada zůstává u značky prvního porušení, dokud se most nezmění. Dokud se stejný nezdar opakuje, rada zůstává (potřetí s nadpisem „Zase stejně“; původně přišla jen jednou a recenze hraním právem namítla, že kdo ji nepochopil, dostal potřetí míň než podruhé); hráči, který si v té řadě nezdarů sám otevřel Nápovědu nebo podrobnosti výsledku, se nevnucuje; Havarijní komise a zkoušky kapitol (x-05) neradí; pokusy a cizí most z odkazu se nepočítají. Kde rada zazněla, hlášení „Nedaří se?“ po třetím nezdaru už nepřijde. Rada „dej silnější prvek“ teď zazní jen tam, kde ho úroveň má (1-02 má jen lehké dřevo; jinak varianta `rada.*.bezSilnejsiho`).

**Posun víc styčníků naráz.** Nástroj se jmenuje „Výběr a posun“ (V): tah za vybraný styčník posune celý výběr (vybrané styčníky a konce vybraných prutů), šipky ho posouvají po metru a výběr zůstává. Styčníky v podporách a na základech stojí a pruty k nim se natáhnou. Platí stejná kontrola jako pro jeden styčník (posun, kterým by přibyl problém, se neprovede a hra řekne proč), jeden posun je jeden krok Zpět, napínáky, svary a závaží zůstávají. Když pravidla posun odmítnou kvůli délce prutu a ve výběru jsou podpory, hra řekne i to, že podpory stojí a pruty k nim se natahují; styčník odtažený tažením z podpory dostane hlášení, že se o ni most přestal opírat. Šipky berou výběr jen v nástrojích kreslení a Výběr a posun (styčník, na který hráč pověsil závaží, neposouvají). Prst chytí vybraný styčník z 22 px. V komisi je posun N styčníků N změn. **Kde se to hráč dozví:** popis tlačítka, řádek rad při kreslení a při výběru, věta v návodu k ovládání v zadání, a po první prošlé zkoušce hlášení nad výkresem (jednou za prohlížeč; tlačítko nástroje má obrys, dokud ho hráč nezkusí).

**Deník a denní rozbor.**
- Deník nově nese: první akci na stránce (čím a po kolika sekundách), odkazy z přehledu, otevření okna Soukromí, kód příčiny neúspěchu zkoušky (`src/zkouska/pricinaVysledku.ts`: složení, mezera, pohyb, průhyb, kmitání, porušení, sjetí, opření, pád, nepřejel, loď, rozpad), značky o mostovce mimo trasu, rady po opakovaném nezdaru a u posunu styčníků počet, směr a způsob. Okno Soukromí to jmenuje (oba jazyky).
- Souhrn: hráči bez úrovně kampaně a kam šli (`bezUrovne`; `bezAkce` jsou hlavně roboti náhledu odkazu a okamžité odchody), po úrovních hráči na dotyku, hráči bez prutu, příčiny místo „bez porušení“, rady (kolik hráčů ji vidělo a kolik potom prošlo), posuny a značky. Stránka správce to ukazuje.
- Podklady rozboru nesou `hraUmi` (co hra už umí) a `vysvetlivky` (co která čísla znamenají); úloha repozitář nevidí a první rozbor proto navrhl i věci, které ve hře byly. Zadání úlohy v `docs/ROZBOR.md` je upravené a uložená úloha s ním.

**Jak poznat, že to zabralo** (čísla ze souhrnu, proti 25. 11.): na 1-01 míň hráčů bez zkoušky (bylo 13 ze 41) a míň hráčů bez úrovně s akcí (`bezUrovne.sAkci`); na 1-02 žádná další zpráva o propadání a málo značek „mostovka přes kraj břehu“ (editor ji už nevyrobí; značku dostanou jen mosty uložené dřív nebo z Importu); na 1-03 až 1-05 `hracuSRadouPrusli` proti `hracuSRadou` a míň zkoušek do průchodu (bylo 75 zkoušek na 14 průchodů v 1-03); `hracuSPosunem` nad nulou.

**Testy.** Jednotkové: `test/zacatek.test.ts`, `test/mezery.test.ts`, `test/radaPoNezdaru.test.ts`, `test/posun.test.ts`, doplněné `test/editor.test.ts`, `test/denik.test.ts` a `test/rozbor.test.ts` (vysvětlivky mluví jen o polích, která existují). V prohlížeči: `test/e2e/zacatek.e2e.ts`, `test/e2e/mezera.e2e.ts` (hlášený most, tah 0 → 13 myší skončí na kraji břehu, metr dokreslený na břeh dostane značku a výsledek ho jmenuje, bez něj most projde, mostovka po svazích), `test/e2e/rada.e2e.ts` (podruhé ano, potřetí zůstává, jiná příčina ne, 1-05 ne, tlačítko nápovědy, anglicky na telefonu) a `test/e2e/posun.e2e.ts` (myš, klávesy, hlášení o podporách, závaží a šipky, tip jednou a až po výsledku, telefon prstem).

### Po nasazení 0.24.0 a verze 0.24.1 (26. 11. 2026)

**Ověřeno na ostrém webu** (bezhlavý prohlížeč z prostředí denního rozboru, záznam vypnutý, konzole bez chyby): verze 0.24.0 v popisovém poli, tlačítko „Postavit první most“ na přehledu, tah mostovky 0 → 14 m na 1-02 skončil na kraji břehu s hlášením, nástroj „Výběr a posun“, okno Soukromí jmenuje nové údaje. Podklady rozboru nesou `hraUmi` (16 vět) a `vysvetlivky` (11); první žádost po nasazení vrátila `neuplne` (výtahy se přepočítaly na verzi 3), druhá už ne. **Uložená úloha denního rozboru má nové zadání** (26. 11. 2026, znění z `docs/ROZBOR.md`).

**Co nový souhrn ukázal o prvním dni hned.** Zkoušky, které hra nepustila (dřív se nepočítaly): **1-01: 71, všechny kvůli rozpočtu, u 24 hráčů ze 41**; 1-03: 17 (7 hráčů), 1-04: 11 (3 hráči), 1-02: žádná. V 1-01 hráči nakreslili 645 dílů mostovky a 269 lehkých trámů, ačkoli mostovka potřebuje dva díly: mostovka je v paletě první a nováčci z ní staví i podpěry, most pak stojí víc než rozpočet a hra jen řekla „zlevni ho“. Je to největší překážka první úrovně a první rozbor ji neviděl, protože souhrn to číslo neměl. Dál: 26 hráčů neotevřelo žádnou úroveň (24 vidělo jen přehled, 9 na dotyku) a z 13 hráčů, kteří na 1-01 nepustili zkoušku, bylo 7 na dotyku.

**Verze 0.24.1** (doplněk bodu „Začátek hry“):
- V 1-01 se po dokončení mostovky sám vybere Lehký trám: ve chvíli, kdy mostovku dokončil nakreslený prut, nebo při otevření úrovně s mostovkou už hotovou (hráč se vrací). Jednou za návštěvu, jen když má hráč mostovku v ruce a nic nemá vybrané; kdo si mostovku vybere znovu, toho hra nepřepíná.
- Po první zkoušce, která v 1-01 neprošla, a dokud most nemá nic než mostovku, hra řekne, co dál a čím: „Mostovka sama neunese ani sebe: její styčníky mezi podporami musí něco držet… V ruce máš prvek „Lehký trám“…“.
- Hlášení o rozpočtu ve všech úrovních říká, o kolik je most dražší, a když má pruty z mostovky mimo cestu a úroveň má levnější prut, že je má vyměnit („Mostovka je dražší než „Lehký trám“ a patří jen na cestu…“; u mostů, které se zvedají, ne: rameno za opěrou tam bývá záměr).
- **Nezávislá recenze kódu** (čerstvý agent): přepnutí se původně řídilo jen tím, že mostovka je hotová, takže hráči, který se vrátil k rozestavěnému mostu, vzalo mostovku z ruky při první akci, i když si ji sám vybral; věta „mostovka je nejdražší prvek“ neplatila tam, kde je dražší těžký trám, pilíř nebo ocelobeton; „prostřední styčník“ neseděl na mostovku z nestejných dílů; rada o prvku v ruce zazněla i s nástrojem Výběr. Opraveno. Deník přepnutí zapisuje (`vedeni.prvek`), souhrn ho zatím nepočítá.
- Jak poznat, že to zabralo: `zkousekNadRozpocet` a `hracuSOdmitnutim` na 1-01 (bylo 71 a 24 ze 41) a poměr mostovky k lehkým trámům v `prvky`.
- Testy: `test/mezery.test.ts` (mostovka mimo cestu, levnější prut; žádný most autora mostovku mimo cestu nemá), `test/e2e/zacatek.e2e.ts` (přepnutí prvku, hlášení s částkou a radou, rada po první zkoušce).

### Nezávislé recenze M18 (26. 11. 2026)

Dva čerství agenti na záložním modelu, bez znalosti závěrů: recenze kódu (rozdíl proti verzi 0.23.1) a hraní očima nováčka v prohlížeči (počítač a telefon, česky a na nových místech anglicky; 1-01 až 1-03 postavené myší). Kontrola výpočtů se nedělala: fyzika se nemění.

**Recenze kódu** nenašla nic, co by hráčům rozbilo uložené mosty, odkazy, žebříček nebo fyziku. Zapracováno:
- **Šipky posouvaly styčník, na který hráč jen pověsil přídavek** (závaží, svar, zámek, tlumič: nástroj ho vybere kvůli nastavení). Šipky teď berou výběr jen v nástrojích kreslení a Výběr a posun; jinak posouvají pohled.
- **Rada o posunu se mohla ukázat dřív než výsledek** (návrat ke stavbě uprostřed přehrávání prozradil, že most prošel, a radu spotřeboval). Čeká na výsledek, který hráč viděl.
- Rada ke kmitání nestojí u značky „Tady to povolilo první“ (věty spolu nesouvisely); rada ke složení se počítá z mostu, který se zkoušel, ne z rozkresleného; rozpad výpočtu má v deníku přednost před složením (stejně jako v pruhu výsledku); tah mostovky se nedělí ve vyhrazených kotvách (dlouhý tah přes ně by se jinak odmítl celý).
- Souhrn: „prošli po radě“ počítá první průchod po radě i u hráče, který úroveň prošel už dřív a radu dostal při zlevňování (dřív jen první průchod úrovně, takže častý případ chyběl). Vysvětlivky pro rozbor jmenují všechny příčiny, které souhrn vydává, a říkají, kdo všechno je „bez prutu“ a „neznámo“.
- Výběr jen ze styčníků v podporách při kreslení šipkám nepřekáží; návod k ovládání v zadání zase říká, že výkres se posouvá pravým tlačítkem (řádek rad o to přišel).

**Hraní očima nováčka**: 1-01 nováček zvládne jen podle rad na obrazovce; konzole bez chyby. Zapracováno:
- **Přečnívající mostovka v 1-02 dál končila matoucím „neobstál“** (viz výše: tah končí na kraji břehu, výsledek jmenuje prut).
- **Rada při třetím stejném nezdaru mizela**: zůstává.
- **Popisek „Tady to povolilo první“ s radou zakrýval horní pás mostu** (řádek přes celou šířku výkresu): láme se do sloupce nejvýš 430 px.
- **Bublina „Teď most vyzkoušej“ zakrývala hlášení, proč zkouška nejde** (nováček postaví trojúhelník z mostovky a přetáhne rozpočet): u mostu, který zkouška odmítne, se neukazuje.
- **Posun**: hlášení o podporách u odmítnutého posunu, hlášení o styčníku odtaženém z podpory, rada po první zkoušce říká „vyber část mostu rámečkem“ (rámeček vybírá pruty, ne jen styčníky).
- Texty: zadání 1-03 říkalo, že se trám „vzepře“ (čte se jako „odolá“; teď „vybočí do strany“); věta v okně Soukromí o tom, co čte denní rozbor, byla dvojznačná.

**Nezapracováno (s důvodem):**
- **Telefon**: razítko přes legendu, popisky procent a postavy přes drobný most při zkoušce, panel vybraného prutu přes řádek Zpět a Znovu, přepínání prvků až pod výkresem. Nic z toho nevzniklo v M18; první den bylo na dotyku 24 hráčů ze 67, takže je to kandidát na další milník (počká na čísla `hracuNaDotyku` a `hracuBezZkouskyNaDotyku` z nového souhrnu).
- Rozbalené podrobnosti výsledku v 1-01 zakrývají most (malé údolí; pravidlo poloviny výkresu platí, ale most je celý v horní půlce); na konci zkoušky leží spadlý most ve vodě a značka prvního porušení je u trosek (prut je poznat až po návratu ke stavbě). Obojí je starší než M18.
- Nováček, který v 1-01 kreslí trojúhelník mostovkou místo lehkým trámem, se nedozví, že má přepnout prvek (jen že je most dražší než rozpočet). Patří k vedení prvního kroku; souhrn proto nově počítá zkoušky, které hra nepustila, a z nich ty kvůli rozpočtu (`zkousekOdmitnuto`, `zkousekNadRozpocet`), a počká se na to číslo z 1-01.
- Drobnosti: zkratka „inž.“ u ukazatele rozpočtu, osamocené „s“ na konci řádku v zadání, vteřina „počítá se…“ v ukázkách, okamžitá hodnota kmitání v legendě proti největší v podrobnostech.
- Z recenze kódu: sezení přes půlnoc padá u první akce do „neznámo“; po nasazení se týdenní souhrn jednou přepočítá z dávek (verze výtahu 3) a první žádost může vrátit `neuplne` (úloha rozboru s tím počítá).

**Vědomě neuděláno.**
- Lidé, kteří z mostu spadli, narážejí jen do terénu a troskami mostu propadají; kmitání se měří i na mostovce za koncem trasy. Obojí by změnilo výsledky zkoušek (verzi fyziky); mostovku za koncem trasy aspoň jmenuje značka.
- Mosty uložené dřív s dílem přes kraj břehu se samy neopraví; hra jim teď řekne proč.
- V komisi může výčet změn u posunu víc než šesti styčníků říct jiný počet (strop hledání `NEJVIC_POSUNU`); na verdikt „moc změn“ to nemá vliv.
- Tlačítko „Výběr a posun“ se na úzké paletě láme na dva řádky. Radu ke kmitání test v prohlížeči nezkouší (jednotkový ano).

## Po zveřejnění (25. 11. 2026)

Verze hry 0.23.1. Fyzika, formáty ani uložený postup se nemění.

**Co se ověřilo na ostrém webu** (bezhlavý prohlížeč a přímé žádosti z prostředí denního rozboru, se záznamem hraní vypnutým): načtení hry bez přihlášení a bez chyby v konzoli, zpráva z okna Napiš nám, zápis mostu do žebříčku a jeho přečtení (server adresu hráče z hlavičky Netlify dostává), dva zápisy do téhož žebříčku ve stejnou chvíli (oba se zapsaly), odkaz na most u příjemce, stažení obrázku mostu a listu, zvuk, zkušebna, stránka zvuků, správa, shoda výpočtu (23 z 23 otisků), stránka 404, značky a obrázek náhledu odkazu, heslo rozboru a první běh denní úlohy. Podrobně v `docs/ZVEREJNENI.md`.

**Nález a oprava: zápis velkého mostu do žebříčku končil chybou.** Server ověřuje most autora 8-01 běžnou zkouškou 27 až 31 s (funkce Netlify je asi třikrát pomalejší než vývojový stroj: místně 9,7 s) a Netlify spojení, na kterém 30 s nic nepřišlo, ukončí chybou 504. Funkce přitom doběhne (limit 60 s) a výsledek si zapamatuje: řádek se zapsal, ale hráč viděl „Zápis se nepovedl. Zkus to za chvíli.“ Oprava:
- **Hra** po odpovědi brány (502, 504) a po odpovědi `pocita` zkouší zápis sama znovu po 5 s, nejdéle 100 s od první žádosti, a říká, že server most pořád přepočítává; když to server nestihne ani tak, řekne to vlastní větou (`zebricek.odmitnuto.pocita`).
- **Server** si na dobu zkoušky dělá značku (`overuje/<den>/…`, platí 120 s): druhá žádost o týž most zkoušku nepouští podruhé, nestojí místo ve stropech ani se nepočítá mezi odmítnutí a dostane 202 s kódem `pocita`. Značku po zkoušce maže; ty, po kterých funkce nedoběhla, uklidí denní úklid.
- Texty říkají „půl minuty na každou zkoušku“ místo „čtvrt minuty“.
- Testy: `test/zebricek.test.ts` (značka běžné zkoušky i zlomu, platnost, stropy), `test/server-ochrana.test.ts` (úklid značek), `test/e2e/zebricek.e2e.ts` (brána odpoví 504, hra zápis dokončí sama; server, který nestihne, dostane vlastní větu).
- Doby ověření ostatních úrovní (most autora pro mistrovskou, místní měření × 3,2): 5-01 asi 17 s, zlom 6-04 asi 16 s, 6-05 asi 12 s, 4-04 asi 10 s, ostatní pod 10 s. Větší most hráče na 8-01 nebo 5-01 se přes 30 s dostane snadno; do 60 s ho oprava pokryje.

**Nezávislá recenze kódu opravy** (čerstvý agent na záložním modelu; rozbitý tok, který dřív fungoval, nenašel). Zapracováno: značka zkoušky puštěné těsně před půlnocí se po půlnoci hledá i pod včerejškem (jinak by opakovaná žádost pustila druhou zkoušku); zkouška, která skončí chybou, značku uklidí (hráč by jinak dvě minuty čekal na zkoušku, která neběží); odpověď na opakovanou žádost hra říká jako nový zápis, ne „stejnou hodnotu už zapsanou máš“ (řádek zapsala první žádost, na jejíž odpověď brána nepočkala); hodiny dvou běhů funkce o pár sekund vedle značku nezneplatní; test v prohlížeči zrychluje jen čekání mezi pokusy, ne všechny časovače hry. Nezapracováno: dvě žádosti o týž nový most ve stejné desetině sekundy pustí zkoušky dvě (okno mezi dotazem na značku a jejím zápisem; stojí jednu zkoušku navíc) a počet přijatých zápisů dne (`prijato`) se u zápisu dokončeného opakováním započítá dvakrát, takže ho denní rozbor u velkých mostů mírně nadhodnotí.

**Oprava ověřená na ostrém webu (25. 11. 2026, verze 0.23.1).** Zápis mostu autora 8-01: první žádost skončila po 30,2 s chybou 504, hra zápis zopakovala a odpověď přišla za 0,4 s; hráč viděl „zapsáno“ po 36 s. Cesta přes odpověď 202 `pocita` (druhá žádost ve chvíli, kdy zkouška ještě běží) se na ostrém webu nepotkala; hlídají ji testy.

**Nepotvrzeno: omezení počtu žádostí na Netlify.** Z prostředí vývoje se neprojevilo žádné ze čtyř pravidel u funkcí (ani 46 žádostí za minutu při stropu 10). Příčina není jistá (žádosti z více adres, nebo tarif pravidla neuplatňuje); zkouška z jednoho připojení je v `docs/ZVEREJNENI.md`. Stropy na adresu a den, které hlídá server sám, platí nezávisle na tom.

**Zkušební data na ostrém webu** (ke smazání ve správě): zpráva „Zkouška po zveřejnění…“ a řádky žebříčků s přezdívkami „zkouska A“ a „zkouska C“ v úrovních 1-01, 1-02 a 8-01.

**Nezkoušeno:** skutečný Firefox, Safari a telefon; vývoz ve správě (chce heslo správce); spotřeba úložiště a času funkcí proti tarifu; most hráče, jehož ověření by trvalo přes 60 s (hra ho odmítne větou o velikosti, ale změřené to na ostrém webu není).

## M17 — výsledek

Poslední milník před zveřejněním. Verze hry 0.23.0. Fyzika se nemění (verze 9, otisky stejné); formát úrovně má verzi 9 (mez průhybu mostovky), uložený postup ani formát návrhu se nemění.

**Proč vznikl.** Při zakládání denní úlohy se ukázalo, že web hry je za přihlášením Netlify (úloze odpovídá chybou 401 už Netlify): zadavatel hru zveřejní, až bude hotová. Úloha denního rozboru se proto zakládá až po zveřejnění a zadavatel před ním chtěl dvě věci: dořešit známé slabiny a nechat hru jako celek projít nezávislou recenzí.

**Průhyb mostovky a úroveň 8-02.** Úroveň smí omezit, o kolik se mostovka při zkoušce odchýlí od výkresu (`nejvetsiPruhyb`, formát úrovně 9). 8-02 má mez 10 cm: měkká lávka s jedním pylonem a třemi lany, která mezi lany visela jako pás (1,2 až 1,5 m pod výkresem) a dávala rozpočtovou medaili za 1,03 milionu (most autora 1,76 milionu), teď neobstojí a hra to řekne hned po spuštění zkoušky. Mosty autora se prohnou nejvýš o 2,8 cm; bez dopnutí lan visí 21 cm a neprojdou, takže lekce o napínácích ze 4-03 platí i tady. Šampioni výzev 8-02 jsou nalezení znovu: cena 1 583 972 Kč (dva pylony, dvanáct lan, dva tlumiče; o 10 % pod mostem autora pro rozpočtovou), hmotnost z mostu pro mistrovskou. Úrovně bez meze se nemění (otisky úrovní, klíče žebříčků i paměť prošlých mostů zůstávají).

**Úroveň 4-04 jde projít jen visutým mostem.** Recenze obtížnosti našla dvě levnější cesty bez nosného lana mezi pylony, obě s rozpočtovou medailí a zlatem všech tří výzev: příhradu z lehké oceli pod mostovkou (2 003 207 Kč) a zavěšený most s vějířem obyčejných lan (po zeštíhlení 1 681 784 Kč; most autora pro rozpočtovou stál 2 046 528 Kč). Strojové hledání při přeladění našlo třetí: kloubová mostovka visí mezi několika lany z nízkých pylonů jako řetěz a její tah drží pevná opěra (1 756 706 Kč s rozpočtovou medailí). Úroveň proto nemá ocel a nad roklí má 26 zakázaných zón: volný zůstává pás, kudy vede nosné lano (8, 5, 3, 2 a 1 m nad styčníky mostovky, s půlmetrovou vůlí nahoru), svislé štěrbiny pro závěsy ve styčnících a místo pro pylony na březích. Šikmé lano z pylonu do mostovky ani k závěsu pásem neprojde.

- **Co jednodušího nedrží (změřeno):** jen paleta bez oceli (vějíř obyčejných lan 1 885 126 Kč s rozpočtovou), jen nosné lano (řetěz na třech lanech z každého pylonu 1 962 647 Kč), k tomu mez průhybu 1,25 m (1 804 142 Kč; visutý most se pod 120 t sám prohne až o 1,2 m, takže mez obejití neoddělí), strop pylonů 10 m, tenké pásy nad vozovkou (řetěz s krátkými závěsy a napínáky na mezi). Posuvné opěry a svařená mostovka shazují i poctivé visuté mosty.
- **Co hráči zůstává:** výška pylonů (návrh projde s pylony 9 až 16 m; s lanem podle pásu se most s pylony 9 a 10 m poruší, 11 a 12 m dají rozpočtovou, 13 a 14 m mistrovskou, 15 a 16 m jen průchod), z čeho budou závěsy, dopnutí a posun bodů lana o půl metru. **Tvar nosného lana úroveň skoro předepisuje**; to je cena za uzávěr a patří k tomu, co má po zveřejnění ukázat deník hraní (jestli se tu hráči nezasekávají).
- **Mosty autora:** průchod 2 225 803 Kč (pylony 13 m, závěsy z nosného lana; nad inženýrským rozpočtem), rozpočtová 1 998 305 Kč (pylony 12 a 11 m, využití 94 %, 94,3 % inženýrského rozpočtu), mistrovská 2 062 003 Kč beze změny (využití 52 %). Rozpočty se nemění (2 600 000 a 2 120 000 Kč). Šampion výzvy o cenu je most pro rozpočtovou s pravým pylonem 10 m; únosnost na korunu se nezměnila (dává ji most pro mistrovskou).
- **Ověření:** strojové hledání na přeladěné úrovni prošlo 1 073 tvarů (288 příhrad, 300 vějířů z obyčejných a 138 z nosných lan, 92 harf, 135 vějířů se svislými závěsy, 72 smíšených, 48 tvarů uvnitř pásu). Kontrolou návrhu neprošel žádný most bez nosného lana přes hlavy pylonů; v pásu prošly jen visuté mosty a jeden bez nosného lana ve středu pole, porušený a dražší než inženýrský rozpočet. Test obejití je v `test/vyhratelnost.test.ts`, čtyři mosty v `test/data/4-04-obejiti.json`.
- **Vedlejší změny:** zadání, „Více o úloze“ a ukázka v obou jazycích (ukázka: mostovka klesne až o tři čtvrtě metru, změřeno 745 mm); most, který spadnout má, se jmenuje „obyčejné lano místo nosného“; případ 9-04 Havarijní komise (zavěšený most ve stejném údolí) a testy editoru v `test/lana.test.ts` si berou údolí s původní paletou a bez zón.

**Soukromí.** Hra má okno Soukromí a kontakt (odkaz v patičce přehledu, u každého upozornění na záznam, v oknech zpětné vazby a žebříčku; adresa `?soukromi`): co sbírá, kam to jde, že zprávy čte i automatický denní rozbor, jak dlouho to server drží a jak požádat o smazání; ukazuje číslo hráče (i druhé, pod kterým ho vedou žebříčky) a vypínač záznamu. Z textů zmizelo slovo „anonymně“ (záznam je pod trvalým náhodným číslem prohlížeče). **Rozhodnutí zadavatele (24. 11. 2026):** záznam hraní zůstává zapnutý od prvního otevření s upozorněním a vypínačem (recenze doporučovala souhlas předem); provozovatel se nejmenuje, kontakt je okno Napiš nám; deník se drží 12 měsíců, zprávy 24.

**Server** (pomocný agent podle recenze kódu). Adresa hráče jen z hlavičky Netlify, u IPv6 předpona /64, a jen jako otisk se solí dne (počitadla a sůl se po dvou dnech mažou); žebříček bez rozpoznané adresy zápis odmítne; deník má strop 5 000 dávek na adresu a den a 30 žádostí za minutu, zpětná vazba 20 zpráv na adresu a den; denní strop zkoušek žebříčku je 1 000; heslo správce aspoň 16 znaků; podklady rozboru nahrazují e-maily a telefony v textu zpráv značkami; správa umí smazat data jednoho hráče (deník, zprávy, řádky žebříčků); server sám maže deník starší než rok a zprávy starší než dva roky; žebříček odmítá přezdívky z krátkého seznamu hrubých výrazů.

**Web** (pomocný agent). Bezpečnostní hlavičky včetně CSP bez cizích zdrojů (testy v prohlížeči běží se stejnou politikou jako ostrý web), náhled odkazu při sdílení (obrázek ze hry, značky Open Graph), ikona pro telefony, stránka 404, mapy zdrojů se nepublikují, a když se po novém nasazení nepodaří načíst soubor výpočtu, hra řekne, že stačí načíst stránku.

**Shoda výpočtu mezi prohlížeči.** `npm run stroje` pouští regresní sadu a zkoušku mostů autora všech 38 úrovní (99 otisků) ve V8 (Node 22), v JavaScriptCore (WebKitGTK 2.52) a ve SpiderMonkey 115: všechny tři dávají stejné otisky do posledního bitu. Je to první ověření mimo Chromium od M0; skutečný Firefox, Safari a telefon zůstávají na zadavateli (`/otisky.html`).

**Testy.** `test/vyhratelnost.test.ts` (měkké lávky 8-02 a čtyři mosty bez nosného lana ve 4-04 jako obejití), `test/uroven.test.ts` (formát 9), `test/zebricek-otisky.test.ts` (klíče úrovní bez meze se nemění), `test/server-ochrana.test.ts` (stropy, adresa, sůl, mazání hráče, úklid, filtr přezdívek), `test/hlavicky.test.ts` (hlavičky v `netlify.toml` a v testech jsou stejné), `test/e2e/web.e2e.ts` (stará záložka, 404, stránka bez skriptů), `test/e2e/denik.e2e.ts` (okno Soukromí), `test/e2e/finale.e2e.ts` (měkká lávka neobstojí hned a hra řekne proč) a testy oprav z recenze hraní (`pad`, `komise`, `mesto`, `dotyk`, `zkusebna`).

### Závěrečná recenze celku (24. 11. 2026)

Tři čerství agenti na záložním modelu, každý na čisté kopii `main` (0.22.0): hraní od začátku očima nového hráče, obtížnost a obejití lekcí napříč kampaní (asi 2 300 zkoušek) a kód se serverem očima člověka, který ručí za zveřejnění. Zprávy jsou v pracovní složce relace (`m17/recenze-*/zprava.md`; do repozitáře nepatří).

**Zapracováno z recenze kódu a serveru** (2 zásadní, 8 středních, 10 drobných; cestu, jak bez hesla číst nebo mazat data, recenzent nenašel)
- **Zásadní: hra neříkala, kdo a co sbírá, a neuměla data hráče smazat.** Okno Soukromí a kontakt, číslo hráče na očích, smazání dat hráče ve správě, doby uchování a samočinný úklid.
- **Zásadní: záznam hraní odchází dřív, než hráč upozornění uvidí.** Recenzent doporučil souhlas předem; **zadavatel rozhodl nechat záznam, jak je** (viz výše). Okno Soukromí to říká výslovně („už od prvního otevření“).
- **Veřejné adresy šly zahltit:** deník neměl žádný denní strop (jedna adresa uložila 45 MB za pokus), společný strop zpráv vyčerpal jeden člověk za půl hodiny a strop žebříčku šel obejít hlavičkou `x-forwarded-for`, kterou si klient napíše sám. Stropy na adresu, adresa jen z hlavičky Netlify, zápis bez adresy se odmítá.
- **Otisk adresy šel zvrátit hrubou silou** (celý prostor IPv4 za 40 minut): sůl dne, která se s počitadly po dvou dnech maže.
- Bezpečnostní hlavičky, náhled odkazu, stránka 404, mapy zdrojů, hlášení staré záložky, delší heslo správce, zpráva bez sirotka při výpadku úložiště, maskování kontaktů v podkladech rozboru.

**Zapracováno z hraní** (zásadní žádný, 5 středních, 10 drobných; za celou recenzi žádná chyba v konzoli a žádný pád hry)
- **4-03: most s nedopnutými lany dostal radu o druhém kotevním laně**, ačkoli mu stačilo dopnout lana. Dokud hráč lana nedopínal, radí hra jen dopnutí.
- **Ukázky v zadání ukazovaly okamžité kmitání** (v 2-03 podle chvíle čtení 0,8 / 0,7, pak 3,9 / 1,4, nakonec 0,2 / 0,2 m/s²): popisek ukazuje největší dosavadní hodnotu a na konci výsledek; u ukázek, které o kmitání nejsou, číslo není.
- **Výsledek neříkal, proč medaile nepřišla:** každá nezískaná medaile má důvod s čísly.
- **Rozbalené podrobnosti zakryly most:** nejvýš polovina výkresu a pohled se posune k prutu, o kterém je řeč.
- **Čísla využití na konci zkoušky neodpovídala výsledku:** po doběhnutí ukazují největší využití za celou zkoušku a legenda říká, co se ukazuje.
- Třída pohodlí u mostu nad mezí úrovně, rada u pilíře v 6-03 (silnější pilíř neexistuje), „koruna“ v angličtině jednotně, cíle pro prst v patičce přehledu, paleta a lišta na tabletu na výšku, hlášení po „Vše pryč“, nástroje autorů ve zkušebně jen s `?vyvoj=1`.

**Zapracováno z kontroly obtížnosti** (2 zásadní, 3 střední, 3 drobné)
- **Zásadní: 4-04 šla projít příhradou bez lan** s rozpočtovou medailí a zlatem všech tří výzev, levněji než most autora. Paleta úrovně nemá ocel.
- **Zásadní: 4-04 šla projít zavěšeným mostem bez nosného lana**, po zeštíhlení o 18 % levněji než most autora. Pás zakázaných zón kolem nosného lana (viz výše); při přeladění se našla a zavřela ještě třetí cesta, mostovka jako řetěz.
- Tři střední a tři drobné nálezy zapracované nejsou, viz níže. Úroveň 8-02 recenzent vynechal (právě se přelaďovala); její nová mez průhybu tak nezávislou kontrolou neprošla, jen strojovým hledáním šampionů a testem obejití.

**Nezapracováno**
- **Souhlas se záznamem hraní předem** (rozhodnutí zadavatele, viz výše).
- **8-01: konzolová příhrada z dříků pylonů s kotevními lany, ale bez lana k mostovce, projde** za 4 470 978 Kč (rozpočet úrovně 4,5 milionu), s dvanácti porušeními a jen s medailí za průchod. Má lana i příhradu, obejití jedné mechaniky to není; zavřít by ji šlo jen nižším rozpočtem úrovně, který by sebral místo i poctivým mostům.
- **6-01 má inženýrský rozpočet jen 2,0 % nad mostem pro mistrovskou** (pravidlo chce 2,5 až 3 %). Zvednout ho nejde, dokud most pro rozpočtovou stojí 765 935 Kč: přestal by být „těsně“ (test chce nad 90 % inženýrského rozpočtu). Chtělo by to dražší most pro rozpočtovou; drobnost.
- **Zlato výzvy o cenu dá ve 20 úrovních most obkreslený z Nápovědy** (kde strojové hledání most autora nepřekonalo, je zlatem most autora, a Nápověda jeho obrys po projití úrovně ukáže). Je to vlastnost žebříku výzev od M12; žebříčků mezi hráči se netýká jinak než tím, že první řádky obsadí mosty z Nápovědy.
- **3-03 dá mistrovskou i s příhradou nad mostovkou** (o 1,9 % dráž než most autora), ve 3-04 a 5-04 je most pro mistrovskou levnější než pro rozpočtovou a ve 3-04 projdou tři nohy z lehkého profilu (jen na průchod, s porušením).
- **Stropy jdou pořád vyčerpat z mnoha adres** a souběžný zápis v Netlify Blobs, hlavičku s adresou a čas funkcí ověří až ostrý web (`docs/ZVEREJNENI.md`).
- Z hraní: značka prvního porušení po obnovení stránky zmizí, ukázky 4-03 a 7-02 se počítají přes dvě sekundy, přezdívka se ořízne a hra to řekne až po zápisu. Kapitola 1 je velmi snadná (známé).
- **Recenzenti nestihli:** hraní 1-04, 1-05, 8-01, 8-03 a zkouškových úrovní, třetí krok nápovědy, odkaz na scénář u příjemce, zvuk; v obtížnosti zeštíhlení příhrad 6-03, úhel 70° u pístu na konzole a kmitání po porušení ve starších kapitolách; v kódu obrazovku úrovně jinde než u vláken, odkazů a paměti. Firefox, Safari a skutečná zařízení nezkoušel nikdo.

## M16 — výsledek

Poslední milník z koncepce (návrh 19 z `docs/RECENZE.md` a přání zadavatele z 23. 11. 2026). Verze hry 0.22.0. Fyzika, formáty ani uložený postup se nemění.

**Žebříčky** (`src/data/zebricek.ts`, `src/server/zebricek.ts`, `src/server/overeni.ts`, `src/hra/zebricek.ts`).
- Každá úroveň kampaně má žebříček tří měřítek, týchž jako výzvy: nejlevnější most, nejlehčí most a únosnost na korunu. V paletě a ve výsledku je tlačítko Žebříček; okno ukáže dvacet nejlepších řádků každého měřítka a hráčův řádek označí. Posouvá se jen seznam řádků; přezdívka, tlačítko a hlášení zůstávají vidět.
- **Zapsat jde jen most, se kterým hráč v téhle návštěvě úrovně prošel zkouškou bez porušení** (únosnost i zkouškou do zlomu, která se počítá). Když to nejde, okno řekne proč (nezkoušený nebo změněný most, most, který neprošel, most, který se porušil, cizí most z odkazu). Hráč zadá přezdívku a hra pošle serveru **most a otisk zkoušky, ne výsledek**.
- **Přezdívka** smí mít jen písmena latinky (i s diakritikou), číslice, mezeru, tečku, pomlčku a podtržítko, nejvýš 16 znaků; ozdobná a široká písmena se převedou na obyčejná a neviditelné znaky i písmena jiných abeced zmizí (jinak by šlo vydávat se za jiného hráče). Co z přezdívky zbylo, hra hráči řekne. Platí pro celou úroveň: přejmenování se projeví ve všech třech měřítkách.
- **Server si most přepočítá sám** (kritérium: „podvržený výsledek server odmítne“): rozkóduje ho, zkontroluje proti pravidlům úrovně a pustí na něj tutéž zkoušku jako hra (fyzika běží v Node bitově stejně; `test/zebricek-otisky.test.ts` to hlídá na mostě každé úrovně kampaně s krokováním hry i serveru). Zapíše jen most, který u něj prošel bez porušení, a hodnoty, které mu vyšly; otisk od hráče musí sedět s otiskem serveru, jinak zápis odmítne. Odmítne i jinou verzi fyziky u hráče (stará stránka: pomůže načíst znovu), most mimo pravidla úrovně, nečitelný kód, úroveň mimo kampaň a žádost z cizí stránky; hra má pro každý důvod vlastní větu.
- **Jeden most, jeden řádek.** V měřítku má stejný most (stejný tvar; id ani pořadí kreslení nerozhodují) jediný řádek: toho, kdo ho zapsal první. Opsaný most poslaný pod jiným číslem hráče řádek nedostane a hra to řekne. Hráč má v měřítku jeden zápis (lepší ho nahradí, horší nezmění); shodu rozhoduje čas zápisu a porovnává se číslo, které hráč vidí.
- Server pozná hráče podle náhodného čísla z paměti prohlížeče (bez paměti platí po dobu stránky); ven dává jen značku, podle které hra pozná vlastní řádek. Značka je pro každou úroveň jiná, takže podle ní nejde spojit téhož hráče napříč úrovněmi. Kód mostu žebříček neukazuje (jinak by šel každý rekord opsat).
- **Co to stojí a co to hlídá.** Zkouška mostu na serveru trvá podle úrovně 0,3 až 15 s (funkce Netlify smí běžet 60 s). **Jedna žádost pustí nejvýš jednu zkoušku**: zápis ze zkoušky do zlomu server přijme až po zápisu z běžné zkoušky téhož mostu (hra je posílá po sobě). Nečitelný kód a most mimo pravidla zkoušku nestojí a nic se po nich neukládá. Most, který server už přepočítal, si pamatuje (i odmítnutý) a podruhé ho nepočítá. Nových zkoušek pustí nejvýš 3 000 denně a nejvýš 60 denně z jedné adresy; zkouška se do stropů počítá dřív, než se pustí.
- Žebříček se zapisuje jen s podmínkou (úložiště dostalo `ctiSeZnackou` a `zapisPokud`): dva zápisy ve stejnou chvíli se nepřepíšou, a když se zápis ani po opakování nepovede, server to řekne a nic nepřepíše. Klíč žebříčku nese verzi fyziky, **verzi pravidel žebříčků** (`VERZE_ZEBRICKU`: zvyšuje se se změnou katalogu, pravidel návrhu nebo toho, co znamená „prošel bez porušení“; test drží otisk katalogu vedle ní) a otisk zadání úrovně (bez názvu a ladění medailí); po změně kterékoli z nich začíná žebříček od nuly i s pamětí ověřených mostů.
- **Správa**: záložka Žebříčky na stránce správce vypíše řádky, otevře most ze zápisu ve hře a smaže zápisy hráče v úrovni (nevhodná přezdívka).

**Denní rozbor** (`src/server/rozbor.ts`, `docs/ROZBOR.md`).
- Server vydává **podklady dne** (`GET /api/sprava?co=podklady`): souhrn deníku hraní za den a za sedm dní, zprávy hráčů toho dne bez kontaktů a příloh (nejvýš sto, vybrané rovnoměrně z celého dne), počty žebříčků (zápisy a odmítnutí podle důvodu) a shrnutí posledních rozborů. Texty od hráčů a z jejich prohlížečů jsou v podkladech oříznuté a očištěné a podklady samy říkají, že jsou to data, ne pokyny.
- **Rozbor má psát naplánovaná úloha** (Claude Code na webu, jednou za 24 hodin, pokaždé v nové relaci): podklady vyhodnotí, navrhne nejvýš šest změn pro další verze a rozbor uloží (`POST /api/sprava?co=rozbor`). Server hlídá tvar, délky a den. Zadání úlohy je v `docs/ROZBOR.md`. **Úloha zatím založená není** (viz „Kde práce stojí“).
- Zadavatel rozbor najde na **stránce správce** v záložce Denní rozbor: shrnutí, návrhy podle priority s důvodem a náročností a celý text. Rozbor přichází zvenčí, takže se na stránku píše jen jako text.
- **Úloha nedostává heslo správce.** Čte texty od hráčů, které se ji můžou pokusit navést k něčemu jinému, a proto má vlastní heslo `MM_ROZBOR_HESLO` (proměnná prostředí webu na Netlify, aspoň 16 znaků): otevírá jen podklady a rozbory, ne zprávy s kontakty, deník, žebříčky ani mazání, a uložit s ním jde jen rozbor posledních tří dnů. Prostředí úlohy má být jen pro ni: smí na `mostmistr.netlify.app`, heslo má uložené jako síťový tajný údaj a nemá konektory ani jiné tajné údaje.

**Testy.** `test/zebricek.test.ts` (přezdívka a záměny znaků, značka hráče, tvar mostu, řazení, jeden řádek na most, poctivý zápis, podvrhy, zlom až po běžné zkoušce a jedna zkouška na žádost, paměť ověřených mostů, strop dne a adresy, souběžné zápisy, správa, otisk katalogu), `test/zebricek-otisky.test.ts` (stejný otisk ve hře a na serveru na všech úrovních), `test/rozbor.test.ts` (podklady bez kontaktů, výběr zpráv, meze a dny rozboru, heslo jen pro rozbor, správa žebříčků přes jednu adresu), `test/e2e/zebricek.e2e.ts` (zápis po zkoušce, důvody, proč zapsat nejde, zlom, podvrh z prohlížeče, dva hráči a opsaný most, pískoviště, komise a zkušební výkres bez žebříčku, plný žebříček na počítači, v úzkém okně, na telefonu a anglicky, nedostupný server, stránka správce s rozborem a žebříčky).

**Co ověřeno není.** Funkce Netlify se z kontejneru zavolat nedají: obsluha je v testech zapojená do náhledového serveru, ale čas zkoušky na serveru Netlify (slabší procesor než tady), zápis s podmínkou ve skutečném úložišti Netlify Blobs a hlavičku s adresou hráče ukáže až první ostrý zápis. Shoda otisku mezi prohlížeči a serverem stojí na pravidle bitové shody; Firefox a Safari ověřuje zadavatel a odmítnutí z důvodu `otisk` se počítají do podkladů denního rozboru právě proto, aby se na případnou neshodu přišlo. Naplánovaná úloha ještě neběžela.

### Nezávislé recenze M16 (24. 11. 2026)

Tři čerstvé agenty (záložní model): recenze kódu, pokus o podvod a zneužití (žebříčky i denní rozbor) a hraní v prohlížeči. Zprávy jsou v `recenze-docasne/m16-*/zprava.md` (do repozitáře nepatří).

**Zapracováno z recenze kódu a z pokusu o podvod**
- **Zásadní: jeden opsaný most a dvě stě čísel hráče zaplnily žebříček.** Server páruje zápisy podle čísla, které si hra sama vymyslí, a stejný most šel zapsat pod každým novým číslem bez jediné nové zkoušky. V měřítku má teď jeden tvar mostu jeden řádek (`kanonMostu`: styčníky a pruty podle míst, bez id a pořadí), toho, kdo ho zapsal první.
- **Zásadní: denní strop šel vyčerpat z jednoho místa** a poctiví hráči by ten den dostali „zkus to zítra“. Přibyl strop na adresu (60 zkoušek denně), zkouška se do stropů počítá předem, nečitelné kódy a mosty mimo pravidla nestojí zkoušku ani místo v úložišti, a jedna žádost pustí nejvýš jednu zkoušku (dřív dvě, na největší úrovni 33 s z 60).
- **Paměť ověřených mostů zastarávala** po změně katalogu nebo pravidel návrhu (verze fyziky je nepozná): klíče nesou `VERZE_ZEBRICKU` a test drží otisk katalogu vedle ní. Klíč úrovně už nezávisí na názvu, inženýrském rozpočtu ani bonusu mistrovské medaile (jejich ladění by žebříček mazalo zbytečně).
- Zápis žebříčku nikdy nejde bez podmínky (při vytrvalém souběhu se dřív zapsalo „naslepo“ a cizí zápis mohl zmizet); strop hlásí správný důvod i u zkoušky do zlomu; výpočet, který na serveru spadne, je „most neprošel“, ne chyba 500; hra bez paměti prohlížeče nedostává při každém zápisu nové číslo hráče; odpověď na starší načítání okno nepřepíše a otevření okna během zápisu výsledek nesmaže.
- **Přezdívka šla podvrhnout znaky, které vypadají stejně** (azbuka, široká a „matematická“ písmena, neviditelné znaky, obrácení směru textu). Přezdívka se převádí na základní tvar a smí mít jen latinku. **Značka hráče** byla ve všech úrovních stejná a dalo se podle ní sledovat, co kdo hraje; je pro každou úroveň jiná (mazání ve správě proto chce úroveň).
- **Heslo pro rozbor smělo přepsat kterýkoli starší rozbor** a server přijal den, který neexistuje. Úloha smí uložit jen dnešek a tři dny zpátky a den musí být v kalendáři. **Podklady braly prvních sto zpráv dne**: kdo by den po půlnoci zaplavil zprávami, vytlačil by skutečné; berou se rovnoměrně z celého dne. Verze hry, jazyk a texty chyb prohlížeče (všechno posílá prohlížeč hráče) jsou v podkladech očištěné a krátké.
- `docs/ROZBOR.md` v prvním kroku zadání říkalo „heslo správce“ (úloha ho nemá a mít nesmí); zadání teď jmenuje heslo pro rozbor, za data označuje i texty chyb a shrnutí starších rozborů a dokument popisuje, jak úzké má být prostředí úlohy.
- **Dokumentace tvrdila „Hotovo“, i když naplánovaná úloha neexistuje.** Opraveno tady i v tabulce milníků: úloha se zakládá po nasazení a s heslem od zadavatele.

**Zapracováno z hraní**
- **Zásadní: řádky žebříčku se rozpadaly** (hodnota spadla pod cizí jméno, pořadí od desítky výš bylo oříznuté). Řádek je mřížka pořadí, přezdívka, hodnota; dlouhá přezdívka se zkrátí, hodnota se neláme a únosnost má jednotku v nadpisu sloupce. Test plní žebříček dvaceti řádky s nejširšími přezdívkami a měří rozložení na počítači, v úzkém okně, na telefonu a anglicky.
- **Přezdívka a tlačítko Zapsat byly pod dvaceti řádky schované**; posouvá se jen seznam.
- **Jedna věta pro šest různých důvodů**, proč most zapsat nejde: okno teď říká, který z nich to je. Totéž odmítnutí serveru: každý kód má větu (i nové `adresa`, `nejdriv`, `soubeh`) a server, který neodpověděl, není „zápis se nepovedl“, ale „není jisté, jestli se zapsal“.
- Tlačítko Žebříček bylo i na zkušebním výkresu 0-00, pro který server žebříček nevede; „pár sekund“ u zápisu, který trval čtvrt minuty; „tvůj zapsaný most je pořád lepší“ u mostu se stejnou hodnotou; přejmenování jen v měřítkách, do kterých se zrovna zapisovalo; nedostupný server nechával tlačítko Zapsat aktivní; stránka správce neříkala, že úloha se zakládá zvlášť, a shrnutí rozboru ztrácelo řádky.

**Nezapracováno**
- **Denní strop jde pořád vyčerpat z mnoha adres** (kdo jich má desítky, pustí tisíce zkoušek a poctiví hráči ten den nové mosty nezapíšou). Spolehlivá obrana by chtěla účty nebo ověření člověka, a to k téhle hře nepatří. Strop chrání čas funkcí; zneužití ukážou počty žebříčků v podkladech denního rozboru.
- **Skoro stejné mosty** (závaží o sto kilo těžší) jsou různé tvary a jeden hráč jimi může obsadit víc řádků jen pod různými čísly hráče, šedesát zkoušek denně. Řádky smaže správce; pravidlo „podobný most“ by trestalo i poctivé hráče, kteří došli ke stejnému řešení.
- **Přezdívky nikdo nefiltruje na obsah.** Hra říká, že je uvidí všichni; nevhodnou smaže správce (i se zápisem).
- **Paměť ověřených mostů se nemaže** (přibývá nejvýš o strop dne); úklid starých verzí přijde, až bude co uklízet.
- **Hráč mimo prvních dvacet své místo vidí jen po zápisu**, ne při pouhém otevření okna (server by k tomu potřeboval jeho číslo v žádosti o čtení).
- Přezdívka se mění po úrovních: v ostatních úrovních zůstane stará, dokud tam hráč něco nezapíše.

## M15 — výsledek

Obsah navíc ke kampani (návrhy 17 a 18 z `docs/RECENZE.md`): pískoviště jako dílna a nový režim Havarijní komise. Verze hry 0.21.0. Fyzika, formát úrovně, návrhu ani uloženého postupu se nemění; nastavení pískoviště má verzi 2 (starší se čte dál).

**Pískoviště jako dílna.**
- **Hotová údolí** na jedno kliknutí (`PREDLOHY_SANDBOXU`): potok s lávkou, silnice 24 m (výchozí), lávka 40 m s davem a běžci, hluboké údolí 60 m s těžkou dopravou, trať 36 m s nákladním vlakem a kanál 16 m se zvedacím mostem a lodí. Tlačítko jen vyplní formulář; platit začne až po „Použít“.
- **Zvedací most a loď.** Zaškrtnutí „zvedací most“ přidá do palety píst a zámek, pod opěry kotvy pro písty a do zkoušky zvednutí a sklopení; volí se jedno křídlo (čep vlevo, zámek na ložisku pravé opěry) nebo dvě (čepy v obou opěrách, zámek uprostřed), čas zvedání a výška lodi (0 = bez lodi). Podpory, kotvy a plavební profil jsou stejné jako v kapitole 7; test staví v údolí z předlohy dvoukřídlý most, který loď pustí.
- **Vlastní cíl**: rozpočet (most nad ním hra ke zkoušce nepustí, jako v kampani) a přísnější mez kmitání pod lidmi (1,0 nebo 0,5 m/s²). Výsledek řekne „Vlastní cíl splněn“. Medaile ani rekordy pískoviště dál nemá.
- **Dílna: víc uložených mostů s náhledem** (`src/data/dilna.ts`, okno Dílna v paletě). Práce je údolí s provozem a most v něm; ukládá se pod jménem (nejvýš 12, stejné jméno přepíše), jde otevřít na stůl, smazat a poslat odkazem. Otevření jiné práce se ptá, když by zahodilo most, který v dílně uložený není; okno pískoviště na dílnu odkazuje tam, kde dřív radilo Export.
- **Sdílení scénáře**: odkaz `?most=…&sandbox=…` nese most i údolí (nastavení má pro adresu úsporný zápis, třikrát kratší než JSON). Kdo ho otevře, je ve scénáři **na návštěvě**: jeho vlastní pískoviště zůstává uložené a nic se nezapisuje, dokud se nerozhodne (uložit do dílny, otevřít ve svém pískovišti, vrátit se). Otevření ve vlastním pískovišti jeho rozestavěný most nejdřív samo uloží do dílny; když je plná, neudělá nic a řekne proč. Odkaz bez údolí nebo s poškozeným údolím nic neotevře.

**Havarijní komise** (`src/data/havarie.ts`, `src/data/zmeny.ts`, `urovne/havarie/`). Hráč dostane cizí most, který neobstál, má zjistit proč a opravit ho **nejvýš třemi změnami** tak, aby prošel bez porušení. Změna je jedna věc, která je na mostě jinak (přidaný, odebraný, vyměněný nebo jedním koncem přepojený prut, posunutý styčník, svar, zámek, závaží, tlumič; napínáky všech lan dohromady jedna; závaží nebo tlumič přenesený do jiného styčníku taky jedna) a **počítá se výsledek, ne cesta**: porovnává se jen tvar mostu, nikdy id, takže prut smazaný a nakreslený znovu změna není a posunutý styčník je jedna změna, ať ho hráč táhl, nebo smazal a postavil jinde. Hra v komisi **neradí** (říká, co povolilo, ne co s tím). Nad výkresem je pruh s počtem a výčtem změn, spadlý most jde pustit, jak je (zpomalený záběr ukáže první porušení), zkouška s víc než třemi změnami se nespustí a „Vrátit spadlý most“ jde vzít zpět. Uzavřený případ ukáže nález komise (příčinu a poučení) a pamatuje si nejmenší počet změn. Případy jsou v přehledu pod kampaní a otevírají se s první projitou úrovní své kapitoly; medaile, rekordy ani galerie se jich netýkají.

| Případ | Kapitola | Co je na mostě špatně | Oprava komise | Co nestačí |
|---|---|---|---|---|
| 1 Most přes rokli | 1 | dřevěná příhrada s jednou diagonálou obráceně: lehký trám je tlačený a pod dodávkou se vzepře | 2 změny: diagonálu odebrat a nakreslit správně (jedna změna taky jde: těžký trám) | těžké svislice vedle ní, vzpěra z kotvy ve svahu |
| 2 Lávka u kasáren | 2 | nízká lávka v rezonanci s krokem vojáků (4,1 m/s² při mezi 2,5); závaží visí u opěr, kde lávka nekmitá | 3 změny: obě závaží přenést doprostřed rozpětí a třetí mezi ně (1,59 m/s²); těsně projdou i dvě přenesená vedle sebe | těžší pruty, další závaží u opěr, závaží přenesená jen o pole dál, jediné závaží |
| 3 Most pod Skalkou | 3 | svislá noha na skále je kyvadlo a obě opěry jsou posuvné: brzdící kolonu nic nezachytí; první povolí diagonála nad nohou | 2 změny: dvě šikmé nohy ze skály do V | těžší diagonála, jediná šikmá noha |
| 4 Most se dvěma pylony | 4 | kotevní lana uchycená tři metry pod hlavami pylonů: vějíř ohýbá vršek pylonu, ten se pod nadměrným nákladem zlomí u paty | 2 změny: obě kotevní lana přepojit do hlav pylonů (projde i druhá cesta o třech změnách: nová lana z hlav a dopnutí) | jen levý pylon, nová lana bez dopnutí |
| 5 Most na vlečce | 6 | nízká příhrada nad kolejí s těžkým pásem, ale lehkými krajními šikminami: nesou reakci opěry a pod vlakem se vzepřou | 2 změny: obě krajní šikminy z těžkého profilu | jen ta, která povolila; těžké svislice; vyšší příhrada uprostřed |
| 6 Most u loděnice | 7 | křídlo 20 m s nesvařeným styčníkem (při zvedání se zalomí) a pístem z mělké kotvy s malým zdvihem (zvednuté křídlo neudrží) | 3 změny: svar, pata pístu do hluboké kotvy, větší zdvih | jen svar; svar a druhý píst; píst přeložený bez svaru |

U případů 2 až 6 nestačí žádná jednotlivá změna (nezávislá kontrola jich zkusila 976: výměnu a odebrání každého prutu, přidání prutu mezi každé dva styčníky a do každé kotvy, svar, zámek a závaží v každém styčníku, posun každého styčníku, zdvih, dopnutí); u prvního stačí jedna. Opravy komise mají největší využití 25 až 63 % a výsledek spadlých mostů i oprav nezávisí na násadě náhody (pět dalších násad).

Případy navrhli tři agenti (záložní model) podle společného zadání a kontroly `posudPripad`: spadlý most musí vypadat jako most, který by postavil rozumný člověk, selhat zřetelně, oprava komise projít bez porušení a s rezervou, a to, co hráče napadne první, nesmí stačit (slepé opravy v testu). `test/havarie.test.ts` to hlídá pro každý případ.

**Testy.** `test/sandbox.test.ts` (verze 2, předlohy, zvedací mosty v pískovišti, cíl), `test/dilna.test.ts` (práce, zápis nastavení do adresy), `test/zmeny.test.ts` (počítání změn), `test/havarie.test.ts` (pravidla a řešitelnost případů), `test/e2e/dilna.e2e.ts` (uložení, návrat k práci, scénář z odkazu jako návštěva, poškozený odkaz), `test/e2e/komise.e2e.ts` (přehled, spis, počitadlo, uzavření, příliš mnoho změn, angličtina, telefon), `test/e2e/rezimy.e2e.ts` (předloha s kanálem a vlastní cíl) a `test/e2e/dotyk.e2e.ts` (případy na telefonu a tabletu).

### Nezávislé recenze M15 (24. 11. 2026)

Tři čerstvé agenty (záložní model): recenze kódu, hraní v prohlížeči a kontrola obtížnosti případů (976 jednotlivých oprav, přes 500 dvojic, 354 zkoušek odolnosti). Zprávy jsou v `recenze-docasne/m15-*/zprava.md` (do repozitáře nepatří).

**Zapracováno z recenze kódu**
- **Zásadní: otevření práce z dílny během návštěvy scénáře smazalo hráči rozestavěný most** (okno se neptalo, protože „na stole je cizí most“, a přepsalo jeho uložené pískoviště). Otevření práce na návštěvě teď dělá totéž co „Otevřít ve svém pískovišti“: most se nejdřív uloží do dílny (`schovejVlastniDoDilny`), a když to nejde, nic se nepřepíše a okno řekne proč.
- **Zápis do dílny se čte zpátky.** Plná paměť prohlížeče zápis potichu zahodí; „Otevřít ve svém pískovišti“ i „Uložit do dílny“ proto ověří, že práce v dílně opravdu je, než cokoli přepíšou.
- **Počet změn závisel na cestě** (na id, která editor přiděluje podle pořadí kreslení): tentýž most vyšel na 2 změny po tažení a na 5 po smazání a novém nakreslení; dvě tažení po sobě (druhé na místo prvního) dala 5. `zmenyMostu` je přepsané: porovnává jen tvar a z možných výkladů (posunul se styčník, nebo zmizel a vznikl jiný?) hledá ten s nejmenším počtem změn. Testy mají obě cesty i přečíslovaný most.
- Zdvih pístu nastavený na výchozí hodnotu už není změna (porovnává se účinná hodnota); zápis údolí do adresy nikdy nepíše číslo s exponentem (čas 1e-7 dával „poškozený odkaz“); **plavební profil jednokřídlého mostu** začíná až za koncem křídla zvednutého na doraz (pro rozpětí dělitelná třemi a vysokou loď byla úloha neřešitelná: loď do křídla vrazila vždycky); cíl kmitání na mostě, po kterém nikdo nešel, se nehlásí jako nesplněný (`data-cil-sandboxu="nemereno"` a věta, proč); odkaz s údolím bez mostu už hráči neotevře cizí údolí jako jeho vlastní pískoviště (je to neúplný odkaz a hra to řekne).

**Zapracováno z hraní**
- **Komise neradí.** Rada „pomohl by tužší most: silnější pruty“ vedla v případu 2 k opravě, která neprojde, a nález jí pak odporoval; v případu 4 věta výsledku vodila v kruhu („dej mu kotevní lano“ u pylonu, který ho má) a v případech 1 a 6 rada jmenovala další krok. V režimu komise teď `radaKeKmitani` i `radaKPoruseni` mlčí: hra říká, co se stalo, a pravidla ve spisu to oznamují.
- **Přenesené závaží (a laděný tlumič) je jedna změna** a **prut přepojený jedním koncem jinam taky** (obojí i v pravidlech ve spisu). Bez toho se přirozená oprava do limitu nevešla: přenést dvě závaží doprostřed byly 4 změny, přepojit dvě kotevní lana do hlav pylonů 5. Případ 2 má novou opravu komise (obě závaží přenést doprostřed a třetí mezi ně), případ 4 také (přepojit obě kotevní lana, 2 změny).
- Spis jmenuje jen změny, které paleta případu dovoluje; změna zdvihu se v pruhu jmenuje „jiný zdvih pístu“; „Oprava má 4 změn“ je „Změn v opravě: 4“; lávka z případu 2 „neobstála“, nespadla (texty a tlačítko „Vrátit původní most“).
- Odkaz s prázdným nebo od začátku nečitelným údolím (`&sandbox`, `&sandbox=zzz`) hlásí poškozený odkaz místo tichého otevření pískoviště; po „Otevřít ve svém pískovišti“ hra řekne, pod jakým jménem je hráčův rozestavěný most v dílně; „Uložit do dílny“ podruhé druhou stejnou práci nezakládá; jména prací lišící se jen velikostí písmen jsou táž práce; karta práce se zvedacím mostem to říká.
- Okno nastavení pískoviště má odstup nad nadpisy oddílů a spodní okraj (v okně 1000 × 700 byl poslední řádek useknutý); čárka za podtrženým pojmem se nezalamuje na nový řádek.

**Zapracováno z kontroly obtížnosti**
- **Zásadní: případ šel uzavřít mostem, na kterém se něco porušilo** (stačil průchod). V případu 3 tak prošly „nohy do V“ z lehkého profilu, které se pod kolonou samy vzepřely, a hra ukázala nález. Případ teď uzavírá jen most, který prošel **bez porušení** (jako oprava komise); jinak výsledek řekne, že takovou opravu komise neuzná. Test v prohlížeči to hraje na případu 3.
- Komentář případu 3 říká, že první událostí je sjetí z ložisek, ne vzpěr diagonály.

**Nezapracováno**
- **Případ 1 jde uzavřít jednou změnou, která příčinu nechá** (posun horního styčníku o metr níž: obrácená diagonála pak nese 69 %), a dvěma změnami na opačném konci mostu (95 %). Případ 1 je úvod a jednou změnou ho uzavře i poctivá oprava; zavřít by to šlo jen pravidlem o rezervě, které by hráč neviděl.
- **Případ 5 projde dvěma posuny styčníků**, které krajní šikminy jen zkrátí (94 až 99 %): je to obhajitelná oprava na hraně a neporušený most komise uznat musí.
- Pořadí případů sleduje kapitoly (podle nich se odemykají), ne obtížnost: pátý je lehčí než třetí a čtvrtý.
- Rozdělaná oprava není vázaná na verzi případu: kdyby se soubor případu po vydání změnil, porovná se s jiným původním mostem. Případy se po vydání měnit nemají; kdyby musely, patří k tomu nové id.
- Nové závaží začíná na 100 kg a odhad kmitání se s ním nejdřív zhorší (obecné chování editoru: hmotnost se nastavuje po zavěšení).
- Mimo M15: výsledek lávky 40 m z předlohy jmenuje jako příčinu dav (3,4 Hz), ale radí tlumič na rytmus běžců (2,8 Hz). Rada vychází z odhadu, příčina ze zkoušky (viz „Kmitání čitelně pro hráče“); sjednotit je znamená zásah do odhadu, který se má přeměřit proti zkouškám, a do tohoto milníku nepatří.

## M14 — výsledek

Finále kampaně (návrh 14 z `docs/RECENZE.md`): závěrečná kapitola, která spojuje mechaniky starších kapitol, a zakončení kampaně listem s mosty hráče. Verze hry 0.20.0. Formát úrovně, návrhu ani uloženého postupu se nemění. **Verze fyziky je 9**: otisky regresní sady jsou stejné, ale mění se jedno pravidlo hodnocení (kmitání po porušení, viz níže), tedy výsledek zkoušky některých mostů.

**Kapitola 8 „Mistrovské dílo“.** Tři úrovně bez nového prvku a bez zkoušky; každá chce obě mechaniky, které spojuje, a má nápovědu, „Více o úloze“ i odstavec o skutečném mostě. Otevírá se jako každá kapitola po dvou úrovních té předchozí. Kampaň má 38 úrovní.

| Úroveň | Co spojuje | Rozpočet / inženýrský | Bonus | Průchod | Rozpočtová | Mistrovská |
|---|---|---|---|---|---|---|
| 8-01 Trať na lanech | zavěšený most (kapitola 4) a těžký vlak, který na mostě stojí (kapitola 6): jedno pole 96 m, lana dosáhnou z každého břehu jen do necelých dvou pětin pole, střed nese nízká příhrada | 4 500 000 / 4 410 000 | rezerva 62 % | 4 250 793 | 4 049 575 | 4 288 305 |
| 8-02 Lávka na lanech | lana na betonových pylonech (kapitola 4) a laděné tlumiče proti kmitání pod lidmi (kapitoly 2 a 5): lávka 60 m, útvar 2 Hz a proti němu pomalé procesí | 2 000 000 / 1 870 000 | kmitání 0,80 | 1 888 588 | 1 762 588 | 1 822 588 |
| 8-03 Přístavní trať | příhrada, která unese vlak (kapitola 6), a píst, který ji zvedne a měkce položí (kapitola 7): kanál 30 m, loď vysoká 14 m | 990 000 / 852 000 | dosednutí 680 kN | 918 364 | 768 166 | 829 666 |

Úrovně navrhli tři agenti podle společného zadání a kontroly (`overUroven`: medaile po schodech, inženýrský rozpočet 2,5 až 3 % nad mostem pro mistrovskou, mosty, které selžou fyzikou, a pokusy úroveň obejít jen jednou z mechanik). Co prošlo jen jednou mechanikou, zavřeli zónou: v 8-01 zóny u opěr (konzolová příhrada s táhlem do kotvy místo lan), v 8-02 „vyhlídka“ nad středem lávky (visutá lávka a příhrada nad mostovkou projdou bez tlumiče) a druhá skupina lidí v jiném rytmu (poloviční visutá lávka). V 8-03 protizávaží nepomáhá (moment závaží je asi dvanáctkrát dražší než moment pístu), takže úroveň závaží nedovoluje a vyvážení dělá druhý píst. Mosty jsou v `urovne/finale/<id>.ts` a test vyhratelnosti je hlídá jako ostatní; šampioni výzev a únosnost na korunu jsou spočítané.

**8-01 a 8-02 po kontrole obtížnosti** (obě šly projít jen jednou z mechanik, viz „Nezávislé recenze M14“; tabulka výše už ukazuje stav po přeladění) Šampioni výzev jsou po přeladění nalezení znovu: 8-01 cena 3 702 006 Kč a hmotnost 280,7 t (oba z mostu pro mistrovskou, s lany i příhradou), 8-02 cena 1 033 158 Kč a hmotnost 124,0 t (měkká lávka s jedním pylonem a tlumiči, viz „Co zůstává otevřené“); test hlídá, že šampioni kapitoly 8 používají obě mechaniky své úrovně.
- **8-01:** přibyla zóna těsně u pylonů (do 18 m nic nesmí vést z pylonu k řece), strop nad středem řeky klesl ze 4,5 na 4 m a kotevní bloky za opěrami jsou vyhrazené lanům (`Kotva.jen: "lano"`; výkres je popisuje „kotva pro lano“). Obě zóny fungují jen spolu: z výšky aspoň 18 m se pod strop dostane lano, táhlo ani nakloněný pilíř nejdál do styčníku 37 (vpravo 59), takže uprostřed zbude 22 m kolejiště bez lan a ty vlak bez příhrady nepřejede. Mosty autora mají pylony 21 až 24 m; most pro mistrovskou je levnější tvar, který našla recenze (horní pás příhrady zčásti z lehké oceli).
- **8-02:** úroveň už nemá ocelové pruty (pylon je pilíř na základu za opěrou a hlava mu zůstane nad opěrou nebo za ní), nad celým údolím je ve výšce 10,5 m vedení (zóna: pylony nejvýš deset metrů) a procesí má 16 lidí místo 12. Mosty autora mají pět až šest laděných tlumičů naladěných na rytmus útvaru; podražily (pilíř stojí 15 000 Kč za metr), proto vyšší rozpočty.

**Galerie a závěrečný list** (`src/data/galerie.ts`, `src/hra/list.ts`, `src/vykres/list.ts`, adresa `?list`). Hra si pro každou úroveň kampaně pamatuje nejlepší most, který jí prošel (víc medailí, při shodě neporušený, pak levnější), a list ukazuje souhrn a mosty po kapitolách: z galerie, jinak rozestavěný most z výkresu (označený, do součtů se nepočítá). Dokud kampaň není projitá celá, jmenuje se „Moje mosty“ a vede na něj odkaz z přehledu; pak je z něj „Závěrečný list“ a hra na něj hráče pošle z výsledku zkoušky, kterou prošel poslední chybějící úroveň (ať je to kterákoli). Karta mostu z galerie ukazuje medaile toho mostu, ne medaile úrovně: kdo má z dřívějška všechny tři a do galerie se mu zapsal slabší most, neuvidí u něj medaile, které ten most nedostal. Jde stáhnout jako obrázek. Galerie je ozdoba vedle uloženého postupu: medaile a rekordy z ní hra nikdy nečte.

**Nápověda** (`src/data/rysy.ts`, `src/vykres/skica.ts`). Zavěšený most, jehož dvě kotevní lana vedou do jedné kotvy, už nápověda neoznačí za visutý; jedno křídlo se dvěma písty je jedno křídlo (počet křídel se pozná podle zámku mezi křídly, ne podle počtu pístů) a lanový most se ztužující příhradou to má ve větě o principu („Mostovku navíc ztužuje příhrada z prutů“). Pylonem je i ocelový stožár, na jehož hlavě se sbíhají lana, a stožáry na opěrách skica kreslí na koncích mostu bez pilíře do údolí (lávka 8-02; první verze kreslila jediný pylon uprostřed, tedy do vyhlídky a do zakázané zóny pod mostovkou).

**Kmitání pod lidmi po porušení.** Měření kmitání dřív prvním porušením skončilo. Most, na kterém hned na začátku něco povolilo (plastické klouby svařené mostovky), ale stál dál, tak kmitání neměl změřené a dostal medaili za průchod, i když by na kmitání propadl (nález z návrhu 8-02). Teď se měří dál: ráz samotného porušení se nepočítá (tři sekundy ticha po každém, dohromady nejvýš devět, aby most, kterému povoluje prut za prutem, měření neodkládal donekonečna) a do výsledku jde měření po porušení, jen když z mostu nikdo nespadl; most, který se zřítil, má dál jen kmitání do porušení. Rozpočtovou ani mistrovskou to nemění (porušený most je nedostane) a neporušených mostů se to netýká; otisky regresní sady jsou stejné. Protože se ale mění výsledek zkoušky stejného mostu (porušený most, který dřív prošel, teď může propadnout na kmitání), **zvedá se verze fyziky na 9** (pravidlo z `CLAUDE.md`; první verze milníku ji nechávala na 8, opraveno po recenzi kódu). Hráči tím zastarají rekordy zkoušky do zlomu (změří se znovu první další zkouškou) a paměť mostů, které prošly; medaile a rekordy ceny a hmotnosti zůstávají. Výsledek takového mostu to říká jako u neporušeného: nadpis „MOST NEOBSTÁL“ s větou o kmitání, ne jen „porušil se“. Hlídá `test/kmitaniPoPoruseni.test.ts`.

**Testy.** `test/e2e/finale.e2e.ts` (přehled s osmou kapitolou, zadání a výkres tří úrovní, nápověda, mosty pro mistrovskou v prohlížeči), `test/e2e/list.e2e.ts` (list průběžný i závěrečný, stažení obrázku), `test/e2e/kampan.e2e.ts` projde všech 38 úrovní a skončí na závěrečném listu; `test/lana.test.ts` hlídá napínáky každé úrovně s lany (i 4-05 a kapitoly 8).

**Co zůstává otevřené**
- **8-01:** rozpočet úrovně je jen 2 % nad inženýrským. **Konzolová příhrada z pylonů s kotevními lany, ale bez lan k mostovce,** nejspíš projde (s ocelovým táhlem místo kotevního lana prošla za 4,28 milionu, viz níže); má lana i příhradu, takže obejití úrovně to není, ale zavěšený most to taky není. Most pro mistrovskou plní bonus na 92 % limitu (při jiných násadách nejhůř 94 %) a po dopnutí má průhyb 1,7 mm (most pro rozpočtovou 2,4 mm).
- **8-02:** **zóna vedení drží jen výšku, ne princip:** poloviční visutá lávka s pylony 11 až 15 m by bez tlumiče prošla (19 z 64 zkoušených), s pylony do deseti metrů žádná z 92 (nejníž 1,35 m/s² při mezi 1,0). Mezi tuhými lávkami se dvěma pylony je mistrovská úzká: drží ji pět až šest sestav tlumičů, ale všechny s hlavou pylonu v jediném místě (metr před základem, deset metrů vysoko); most pro rozpočtovou leží v okně 0,92 až 0,95 m/s² (0,6 % od hrany). **Medaile jdou ale i úplně jinou cestou a mnohem levněji:** hledání šampionů výzev došlo k měkké lávce s jediným pylonem a třemi lany, jejíž mostovka visí jako pás (průvěs 1,1 až 1,4 m), a se dvěma až čtyřmi malými tlumiči: projde s rozpočtovou za 1,03 milionu (most autora 1,76 milionu; na jiných násadách náhody neprojde, kmitá 0,96 až 1,04 m/s²). Se sedmi tlumiči po 600 kg má stejný tvar i mistrovskou za 1,27 milionu (0,74 m/s²; most autora 1,82 milionu). Používá lana i laděné tlumiče, takže obejití úrovně to není (víc cest, které spojují obě mechaniky, je v pořádku) a zlato výzev se měří podle ní; most autora ale není ani zdaleka nejlevnější a inženýrský rozpočet je pro takovou lávku volný. Nejtěsnější zkoušený most bez tlumiče má 1,14 m/s². Odhad kmitání měkkou poloviční visutou lávku nadsazuje o 48 % (verdikt je stejný; tolerance testu odhadu je pro tenhle jeden most 1,5) a měkkou lávku bez části lan podceňuje o 26 % (říká „rozhodne zkouška“, zkouška ji neprojde).
- **8-03:** protizávaží jako lekce nefunguje (cena); zkouška nehlídá pruty, které se při zvedání otočí pod terén. Dva písty se o křídlo nedělí, přetlačují se (oba dojedou na přetlakový ventil) a druhý píst křídlo při sklápění brzdí; mistrovská ho opravdu chce (jediný píst nedal ráz pod 783 kN při limitu 680). Zámek na opěře chytí křídlo mistrovského mostu 4 cm nad ložiskem (zapadá do pěti centimetrů) a vlak pak přejíždí ten schod; ráz dosednutí se měří jen do zapadnutí zámku.
- Fakta v odstavcích „Ve skutečnosti“ (Øresundský most, Millennium Bridge, St. Charles Air Line Bridge) ověřili návrháři vyhledáním.

### Nezávislé recenze M14 (24. 11. 2026)

Tři čerství agenti na záložním modelu: recenze kódu, hraní v prohlížeči a obtížnost s kontrolou výpočtů.

**Zapracováno z recenze kódu** (zásadní nález žádný, čtyři střední)
- **Závěrečný list připisoval mostu medaile, které nezískal.** Hráč z doby před M14 má třeba v 1-03 všechny tři medaile, ale do prázdné galerie se mu zapíše první most, kterým úroveň znovu projde; karta u něj ukázala tři medaile a šly i do staženého obrázku. Karta teď bere medaile z mostu v galerii, součty dál z postupu.
- **Skica nápovědy 8-02** kreslila jediný pylon na pilíři uprostřed lávky (do vyhlídky a pod mostovku, kam se stavět nesmí): viz „Nápověda“ výše.
- **Porušený most, který propadne až na kmitání**, dostal výsledek dvě sekundy po porušení (dřív, než se rozkmital) a pruh jmenoval porušený prut. Obrazovka teď čeká na překročení meze a pruh říká kmitání; `Zkouska.kmitaniNadMezi` vidí i měření po porušení.
- **Verze fyziky** se zvedla na 9 (výsledek zkoušky stejného mostu se změnil, i když otisky ne).
- **Ticho po porušení má strop** (devět sekund dohromady): recenzentova domněnka, že opakovaná porušení v rozestupech pod tři sekundy odloží měření donekonečna, plyne z kódu; ověřená simulací není, hlídá ji jednotkový test pravidla (`prodluzKlid`).
- **Odkaz na závěrečný list** dostane hráč po dokončení kampaně kteroukoli úrovní, ne jen úrovní 8-03.
- Drobné: `test/e2e/rezonance.e2e.ts` počítá s osmi kapitolami; komentář pádu „bez příhrady“ v 8-01 říká, co se opravdu stane (most se poruší hned vlastní tíhou); inženýrský rozpočet 8-02 je 1 410 000 Kč (2,96 % nad mostem pro mistrovskou; bylo 3,03 %); výjimka tolerance odhadu kmitání platí jen pro poloviční visutou lávku 8-02, ne pro všechny mosty; průhyb po dopnutí drží dva milimetry všude kromě 8-01 (tři); test zkoušek jmenuje kapitolu 8, ne „poslední kapitolu“; stožáry z více dílů se nepočítají do ztužující příhrady.

**Zapracováno z hraní** (zásadní nález žádný, sedm středních; hráč pustil 40 mostů, postavil 8-03 myší a prošel celou kampaň)
- **8-02: lávka bez tlumiče nedostala radu o tlumiči** (jeden tlumič stáhne odhad na 83 %, pod mez úrovně; rada měla práh 80 %). První laděný tlumič hra radí už od 95 % (`NOVY_TLUMIC_OD`) a řekne, když jeden stačit nebude. „Více o úloze“ už netvrdí, že mostovka má vlastní frekvenci přímo v kroku: rozbor měří vynucené kmitání měkké lávky a zadání říká totéž.
- **8-02: rada „vyšší příhrada“ u lávky na lanech.** Lanový most dostane radu o vyšších pylonech a lanech (`kmitani.rada.tuzsi*.lana`).
- **8-01: rady vodily v kruhu.** Most s rovným kotevním lanem z prvku nosné lano dostal radu o tvaru nosného lana visutého mostu; radu o tvaru teď dostane jen most, který visutý opravdu je (podle rysů, ne podle prvku). Pylon, který kotevní lano má, už neslyší „dej mu kotevní lano“: hra řekne, že je na tah vějíře slabé (nosné lano nebo druhé), nebo že mostovka visí tam, kam lana nedosáhnou (přidat lana, nebo ji ztužit příhradou); nabízí jen to, co úroveň dovoluje.
- **8-01: skica nápovědy** kreslila pylony do řeky; pylony na březích (na opěrách i za nimi) se kreslí na koncích mostu a ztužující příhrada je ve skice vidět.
- **8-03: „Více o úloze“** tvrdilo, že pro měkké dosednutí nesmí píst pracovat na hraně síly, a výsledek mistrovského mostu hlásil píst na mezi. Text teď říká, co platí a co potvrdila kontrola výpočtů: křídlo se při spouštění musí přibrzdit, jediný píst ho pustí rychle a druhý z druhé kotvy ho zpomalí.
- Drobné: jedno křídlo ztužují pruty („Křídlo“, ne „Křídla“); výsledek zkoušky, kterou hráč dokončil kampaň, to říká větou, ne jen popiskem tlačítka.

**Zapracováno z kontroly obtížnosti** (dva zásadní nálezy, tři střední; asi 450 zkoušek, vlastní výpočty rámovým modelem mimo kód hry)
- **Zásadní: 8-02 dala mistrovskou medaili lávce bez laděného tlumiče**, o čtvrt milionu levněji než most autora (krátké šikmé ocelové stožáry s hlavou nad mostovkou posunou vlastní frekvence lávky mezi rytmy obou skupin), a šampioni výzev byly mosty bez tlumiče. Návrhář po recenzi zkusil přísnější mez i jiný jízdní řád (laděný tlumič tu ubere jen rezonanci, ne kmitání mimo ni, takže rozdíl mezi mostem s tlumičem a bez něj je kolem 10 %, ne potřebných 30 %) a zavřel obejití pravidlem: paleta bez oceli, vedení v 10,5 m, procesí 16 lidí. Na konečné úrovni zkusil 305 mostů bez tlumiče a žádný neprošel. `test/vyhratelnost.test.ts` má test obejití (ocelový stožár z recenze, pylon nad vedením).
- **Zásadní: 8-01 dala rozpočtovou medaili zavěšenému mostu bez ztužující příhrady** (pylon 20 m, lana z 15 a 12 m do styčníků 42 a 48). Zavírá ho zóna u pylonu spolu s nižším stropem; ze 145 mostů bez příhrady na konečné úrovni neprošel žádný a most z recenze má vlastní test.
- **8-01 šla projít i bez jediného lana** (to recenze nezkusila a návrhář po přeladění jen odhadl cenou): konzolová příhrada z dříků pylonů s ocelovým táhlem do kotvy za opěrou stála v první podobě 5,3 milionu, ale hladové zlevňování (těžké pruty za lehké, kde most pořád projde) ji dostalo na 4,28 milionu, tedy pod rozpočet úrovně, s medailí za průchod. Bez táhla se taková konzola složí vlastní vahou (i celá z těžké oceli), proto jsou kotevní bloky vyhrazené lanům: kontrola návrhu ocelové táhlo odmítne (`kotva-jen-lano`) a most, který projde, má aspoň kotevní lana. Formát úrovně kvůli tomu verzi nemění (pole `jen` u kotvy má o hodnotu víc; starší soubory se čtou stejně).
- **8-02: mistrovská levněji mostem bez jednoho lana s metrovým průvěsem.** Procesí 16 lidí takové měkké lávky rozkmitá přes mez (1,08 až 1,64 m/s²; při dvanácti lidech prošly); jedna je mezi mosty, které projít nesmějí.
- **8-01: most pro mistrovskou šel o 30 tisíc levněji** (horní pás zčásti z lehké oceli; našla to recenze hraním i kontrola obtížnosti). Je to teď most autora a inženýrský rozpočet podle něj klesl na 4 410 000 Kč. Ještě levnější obměna (celý horní pás z lehké oceli, o dalších 60 tisíc) mistrovskou také drží, ale s rezervou bonusu jen čtyři procenta; jako most autora by byla křehká.
- **Kontrola výpočtů souhlasí:** síly v lanech a v patě pylonu 8-01 pod stojícím uhelným vlakem (do 9 %, ohyb paty 21 % s dynamikou), první dvě vlastní frekvence lávky 8-02 (do 4 %) a statika pístu 8-03. Že písty v 8-03 jedou na přetlakovém ventilu, je dynamika (houpání zvednutého křídla a přetlačování dvou pístů), ne potřeba síly; texty úrovně to po hraní už netvrdí jinak.

**Nezapracováno z kontroly obtížnosti**
- **8-02 má mezi tuhými lávkami pro mistrovskou jedinou polohu hlavy pylonu**, zónu, která drží jen výšku, a o třetinu levnější cestu k medailím měkkou lávkou s jedním pylonem a tlumiči (viz „Co zůstává otevřené“). Úroveň, která by tohle všechno srovnala, by chtěla jiný princip, který měkkou a visutou lávku odliší od zavěšené s tlumiči (třeba mez průvěsu mostovky, a to je nové pravidlo hodnocení a nová verze fyziky), a ten návrhář ani po 1 300 zkouškách v dnešních pravidlech nenašel.
- **8-03: zámek na opěře chytí křídlo 4 cm nad ložiskem** a ráz dosednutí se měří jen do zapadnutí zámku. Je to chování zámků v celé kapitole 7, ne této úrovně; změna by znamenala novou verzi fyziky a nové ladění kapitoly 7.
- **Kolejiště překreslené po třech metrech** (styčníky navíc bez svaru) se zřítí: nesvařený styčník je kloub a kloub v poli bez lana je mechanismus. Platí v celé hře a značka složení to při stavbě ukáže.
- **Zlato hmotnosti v 8-03** je 34 kg nad mostem autora pro rozpočtovou, takže ho dá skoro každý takový most (drobné).
- Kmitání po porušení ve starších kapitolách se svary recenzent nestihl; pravidlo hlídá jednotkový test.

**Nezapracováno z hraní**
- **V 8-01 i 8-02 projde most pro mistrovskou i s napínáky na nule.** Dopnutí lan kapitola 8 nevynucuje (to je lekce 4-03); vynucuje lana a příhradu, respektive lana a tlumiče.
- **Překryvy popisků** (zdvihy dvou pístů v 8-03 s hladinou, tlumiče přes popisek zóny na telefonu, náhledy listu u 2-03, 5-04 a 8-02), useknutý popisek horní zóny v 8-01 a zóny bez popisku na výchozím pohledu. Totéž jako u starších úrovní; chce to obecné rozmísťování popisků, ne záplatu po úrovních.
- **8-02 při zkoušce v okně 1280 × 720:** analytický panel zakryje hlavy stožárů (jde zavřít klávesou A). **8-01 na telefonu** je na výchozím pohledu malý pruh a kreslit jde až po přiblížení (96 m na 390 px).
- **List na obrazovce** má čtyři karty v řadě, pátá úroveň kapitoly je na dalším řádku (stažený obrázek má pět); prázdný list jde stáhnout.
- Neověřeno: třetí krok nápovědy v kapitole 8, zkouška do zlomu a sdílení v kapitole 8, skutečný telefon, Firefox a Safari.

## M13 — výsledek

Sdílení mostu odkazem (návrh 13 z `docs/RECENZE.md`): důvod se ke hře vrátit a poslat ji dál. Verze hry 0.18.0. Fyzika ani úrovně se nemění. S milníkem jde ven i příprava zkouškových úrovní (formát úrovně 8 s polem `zkouskova`: úroveň bez ukázky a bez nápovědy, se štítkem v přehledu); samotné zkouškové úrovně přijdou se zbytkem M12 a do té doby se nic z toho neprojeví.

**Odkaz na most** (`src/data/sdileni.ts`). Tlačítko „Sdílet most…“ v paletě a v podrobnostech výsledku otevře okno s odkazem `?most=…&uroven=1-03`, který most otevře komukoli v jeho úrovni. Kód mostu je vlastní úsporný zápis (celá čísla po sedmi bitech, ostatní přesně jako osm bajtů, abeceda bezpečná pro adresu): most pro mistrovskou 1-03 má odkaz dlouhý kolem 210 znaků, největší most kampaně pod 800. Zápis JSON z Exportu by byl třikrát až osmkrát delší a samé procento. Kód nese pořadí i čísla prutů a styčníků, takže **most z odkazu dá ve zkoušce stejný otisk jako originál** (kritérium milníku; hlídá jednotkový test na čtyřech úrovních a test v prohlížeči na 1-03). Na konci má kontrolní součet (32 bitů; šestnáct by po záměně jediného znaku jednou z desítek tisíc případů otevřelo jiný most): odkaz zkrácený cestou (zalomení v e-mailu, limit zprávy) se odmítne s větou „odkaz je poškozený nebo neúplný“, místo aby otevřel půlku mostu. Import čte i odkaz nebo samotný kód.

**Most z odkazu je host** (`host` v `src/hra/uroven.ts`). Kdo odkaz otevře, vidí cizí most ve výkresu a nad ním řádek, co s ním může dělat. Jeho vlastní most zůstává uložený a **nic se nepřepisuje, dokud se sám nerozhodne**: „Postavit levnější“ vrátí jeho most a zapamatuje si cenu soupeřova jako výzvu, „Nechat si ho“ (s vlastním mostem „Nahradit jím můj most“) ho začne ukládat, třetí tlačítko se vrátí k vlastnímu mostu nebo k prázdnému výkresu. Přechod mezi vlastním a cizím mostem maže historii kroků (`Editor.vymen`): Zpět by jinak cizí most vrátil do výkresu hráče a ten by se uložil jako jeho. Řádek je pod horní lištou, ne přes výkres (na telefonu první verze zakryla most, o který šlo), a zůstává i při zkoušce, aby plátno při jejím spuštění nezměnilo výšku. Na telefonu se po tu dobu zmenší paleta, výkresu zůstává přes třetinu výšky.

**Výzva o cenu.** Po „Postavit levnější“ je v paletě rámeček „Výzva z odkazu: postav most levnější než 98 985 Kč“ (pamatuje se i po zavření hry, jde zrušit a soupeřův most si jde znovu ukázat). Výsledek zkoušky řekne, jak si hráč stojí: vyhrává jen most ostře levnější v korunách, jak je vidí, a jen takový, který prošel a nic se na něm neporušilo (stejné pravidlo jako u rekordů výzev). Kdo vyhraje, dostane v okně sdílení rovnou zprávu s odvetou („Tvůj most jsem překonal: můj stojí 94 073 Kč, o 4 912 Kč míň“).

**Zpráva a obrázek.** Okno sdílení nabízí hotovou zprávu podle toho, jestli most zkouškou prošel („…stojí 98 985 Kč. Postavíš levnější?“), kopírování odkazu i zprávy, na zařízeních, která to umějí, systémové sdílení, a **obrázek výkresu** 1200 × 630 px ke stažení (`src/vykres/obrazek.ts`): úroveň s mostem oříznutá kolem mostu a popisové pole s názvem úrovně, cenou, hmotností a medailemi. Medaile jsou v obrázku jen u mostu, který zkouškou právě prošel.

**Co sdílení nedělá.** Nic neposílá na server (odkaz je celý most; hra o sdílení ví jen z deníku hraní: otevření okna, kopírování, stažení, otevření odkazu, přijetí výzvy). Pískoviště sdílení nenabízí: jeho údolí odkaz nenese (přijde s dílnou v M15). Zkouška cizího mostu v roli hosta se do medailí a rekordů **nepočítá** (první verze je počítala; po recenzích ne, viz níže); kdo si most nechá, zkouší ho jako svůj. Zkopírovat cizí most šlo Importem vždycky.

### Nezávislé recenze M13 (24. 11. 2026)

Tři čerství agenti: recenze kódu, hraní v prohlížeči očima příjemce odkazu a autora, a odolnost (poškozené a podvržené odkazy, věrnost kódu). **Třetí recenzent zprávu nedopsal**: v polovině práce došel limit modelu všem pomocným agentům (obnoví se 29. 11.). Jeho rozdělané pokusy zůstaly na disku a nálezy z nich jsem vyčetl sám; jsou níže označené. Zásadní nález neměly první dvě recenze žádný, třetí dva.

**Zapracováno z recenze kódu**
- **Dvě záložky.** Odkaz se typicky otevře vedle rozehrané hry a `Uloziste` drželo snímek postupu z načtení stránky: zápis z druhé záložky vrátil hráči starší most a smazal mezitím získané medaile. Úložiště teď před každým čtením i zápisem srovná postup s pamětí prohlížeče (`#srovnej`); test jednotkový i v prohlížeči se dvěma stránkami.
- **„Nahradit jím můj most“ šlo jedním kliknutím a nešlo vrátit.** Je to teď krok jako každý jiný (`Editor.nahrad`): Zpět vrátí most, který hráč měl, a hlášení to říká. Nahlédnutí na soupeřův most z vlastní stavby už nemaže historii kroků (`Editor.odloz`, `Editor.vrat`).
- **Výzva se přijímala i proti mostu, který úrovní neprojde** (jediný trám za 5 000 Kč, most proti pravidlům úrovně). Přijmout jde jen most, který u příjemce prošel zkouškou bez porušení; do té doby tlačítko poradí, že ho má nejdřív zkusit.
- **Zkouška cizího mostu zapsala hráči medaile, rekordy a projití úrovně**, ačkoli pruh sliboval, že se nic neukládá. Host teď nezapíše nic (`Beh.host`), výsledek to říká v pruhu i v podrobnostech, deník nese příznak a souhrn správce takové zkoušky nepočítá.
- **Zmrazené vzorky kódu** (`test/data/kody-mostu-v1.json`): změna rozložení bajtů bez zvýšení verze by jinak prošla testy a rozbila rozeslané odkazy.
- Drobné: kód z adresy se uklidí i u odkazu na most, který hráč už má, a u odkazu, který nešel přečíst; neznámé příznaky a prvek mimo katalog jsou „novější verze“, ne „poškozený odkaz“; `zakodujMost`, které most zapsat neumí, už neshodí výsledek ani Sdílet; okno sdílení neprozradí výsledek dřív než přehrávání a po brnknutí nebo zkoušce do zlomu most neoznačí za nezkoušený; výhru výzvy nedostane cizí most; rámeček výzvy po výhře neříká „ještě musí projít“; most nad limit délky odkaz nedostane (jen obrázek); obrázek, který nejde vyrobit, to řekne; slovo v Importu není „poškozený odkaz“; **otisk úrovně nezávisí na verzi formátu** (formát 8 by jinak všem hráčům zahodil paměť prošlých mostů; ověřeno, že 1-03 má zase otisk jako na `main`).

**Zapracováno z hraní**
- **Výsledek výzvy** je v pruhu výsledku („Výzva z odkazu: vyhráváš o 4 912 Kč.“), rámeček v paletě má stav vyhráno a pamatuje si ho i po načtení stránky (přes paměť prošlých mostů), stejně jako odvetná zpráva.
- **„Vezmu kamarádův most a zlevním ho“**: kdo si most nechá, má jeho cenu jako výzvu; pruh u upraveného mostu říká, že úpravy zůstanou jen s „Nechat si ho“.
- **Okno sdílení v nízkém okně** (1366 × 625, telefon naležato) mělo tlačítka pod okrajem: obrázek ustoupí a tlačítka drží dole. Pole odkazu ukazuje začátek adresy.
- **Upozornění na záznam hraní** příchozí z odkazu neviděl (zadání se mu neotevírá): má ho v pruhu hosta, dokud ho neodklikne.
- **Věta pruhu** neplatila hráči bez vlastního mostu („tvůj vlastní most je uložený stranou“): má vlastní znění.
- Drobné: odvetná zpráva není v mužském rodě; zpráva i obrázek mostu, který neprošel, to říkají; cizí most se neposílá jako „můj“; druhá výzva řekne, že nahradila první; hlášení o poškozeném odkazu nezakryje zadání; tečka nebo závorka za odkazem a zalomení uvnitř kódu nevadí; odkaz na most, který hráč už má, to řekne; „Soupeřův most“ nenabízí výzvu podruhé; systémové sdílení pošle i obrázek, kde to zařízení umí; pruh hosta nemění výšku; angličtina (kept safe, yours is cheaper, mass).

**Zapracováno z pokusů třetího recenzenta (odolnost)**
- **Podvržený odkaz uměl příjemci rozbít celý uložený postup.** Most s id prutu kolem 2^53: po „Nechat si ho“ dostal další nakreslený prut stejné id (součet už není přesný), uložený most nešel přečíst a hra při příštím startu zahodila postup všech úrovní (medaile 9 → 0). Tři opravy: id a souřadnice návrhu mají meze (`NEJVETSI_ID_NAVRHU`, `NEJVETSI_SOURADNICE`; platí i pro Import), čtení kódu odmítá čísla nad bezpečný rozsah, a **jeden nečitelný most už nezahodí celý postup** (`nactiUlozeni` ho vynechá, medaile a ostatní mosty zůstanou, původní zápis jde stranou).
- **Tlumič s podvrženou tuhostí** (`tuhost` u prutu, který není pružina) byl vzpěra za cenu tlumiče a směl do kotev vyhrazených tlumičům: v 2-04 tak šlo zlato ceny i hmotnosti mostem, který editor nepostaví. Kontrola návrhu ho odmítá (`tuhost-nepatri`). Totéž šlo Importem už dřív; s výzvami a žebříčky (M16) by to byl podvod.
- **Souřadnice 1e300** daly cenu „Infinity Kč“ a zdržely zkoušku na sekundy: meze souřadnic.
- **Kontrolní součet má 32 bitů.** Ze 3,5 milionu záměn jednoho znaku jich šestnáctibitovým součtem prošlo čtrnáct jako jiný most. Kód ještě nikdo nedostal (milník nebyl venku), takže se změnil bez nové verze.
- **Kód končící pomlčkou nebo podtržítkem** (některé aplikace je z konce odkazu odříznou): odkaz má kód první a úroveň poslední.
- Co jeho pokusy potvrdily: 232 známých mostů a 271 mostů překreslených editorem dává u příjemce stejný otisk zkoušky; milion poškozených kódů nedal nic jiného než odmítnutí nebo platný most; text úrovně ani mostu se nikde nevkládá jako HTML; odkaz nenese z adresy autora nic navíc.

**Nezapracováno**
- **Sdílet v pruhu výsledku** (je v podrobnostech a v paletě): pruh má na telefonu místo jen na hlavní tlačítka.
- **Přehled o přijatých výzvách neví** a výzva je jedna na úroveň. Patří k žebříčkům (M16).
- **Telefon 390 × 664 v roli hosta**: pruh výsledku s pruhem hosta zakryje most; na 360 × 640 zbývá výkresu čtvrtina výšky. Hra hlídá 390 × 844; menší displeje zůstávají.
- **`?sandbox&most=…`** odkaz potichu zahodí: pískoviště sdílení nemá (přijde s dílnou v M15).
- **Souhrn správce** události sdílení zatím neukazuje (jen je nepočítá mezi zkoušky hráče); přijde s denním rozborem v M16.
- **Obrázek 7-02**: píst překrývá popisek hladiny.
- **Dokončení třetí recenze.** Chybí její závěrečná zpráva a část pokusů v prohlížeči (psal je, když mu došel limit). Až se limit obnoví, stojí za to nechat recenzi odolnosti doběhnout na opravené verzi.
- Neověřeno nikým: Firefox, Safari, skutečný telefon, skutečná systémová nabídka sdílení a průchod odkazu skutečnými aplikacemi.

## M12c — výsledek

Zbytek milníku M12 (návrh 15 z `docs/RECENZE.md`): zkouškové úrovně bez návodu a srozumitelné příčiny u pohyblivých mostů. Verze hry 0.19.0. Fyzika se nemění (verze 8, otisky regresní sady stejné).

**Zkouška kapitoly.** Každá ze sedmi kapitol má pátou úroveň, která nic nového neučí: spojuje aspoň dvě lekce kapitoly v údolí, kde žádný z mostů předchozích úrovní nestačí. Nemá ukázku ani nápovědu (zadání říká jen úlohu), v přehledu má štítek „zkouška“ a rozpočet má těsnější než běžné úrovně (nejvýš 20 % nad inženýrským). Kampaň má 35 úrovní; pátá úroveň se odemyká po čtvrté a další kapitola dál po dvou projitých úrovních té předchozí, takže zkoušku nikdo dělat nemusí.

| Úroveň | Co spojuje | Rozpočet / inženýrský | Bonus | Průchod | Rozpočtová | Mistrovská |
|---|---|---|---|---|---|---|
| 1-05 Nad lesní cestou | vzpěra z jediné kotvy, příhrada, zóny nad i pod mostovkou | 114 500 / 95 700 | rezerva 60 % | 111 393 | 88 532 | 92 990 |
| 2-05 Pochod a běh | tlumič z jediné kotvy, závaží, krátká pole proti poklusu | 565 000 / 475 000 | kmitání 1,45 | 510 105 | 437 547 | 462 763 |
| 3-05 Nad kolejištěm | strop pod vedením, nohy ze skály, těžký pás jen tam, kde se vzpírá | 1 800 000 / 1 515 000 | rezerva 80 % | 1 617 636 | 1 371 295 | 1 473 295 |
| 4-05 Jediný základ | zavěšený most se dvěma nestejnými poli, nosné kotevní lano, nakloněný pylon; jen pilíř a lana, bez ocelových prutů | 2 590 000 / 2 163 000 | rezerva 60 % | 2 218 241 | 2 020 331 | 2 100 339 |
| 5-05 Dva rytmy | běh a průvod po sobě: dva laděné tlumiče, každý na svůj rytmus | 625 000 / 566 000 | kmitání 0,8 | 623 056 | 515 056 | 549 547 |
| 6-05 Nestejná pole | pilíř mimo střed, brzdící vlak, tlačený pás, tuhost pro rychlík | 2 400 000 / 2 144 000 | pohodlí 0,5 | 2 275 983 | 1 976 248 | 2 081 676 |
| 7-05 Jediné křídlo | dvacetimetrové křídlo, hluboká kotva a dlouhé rameno pístu naráz | 780 000 / 682 000 | rezerva 40 % | 688 426 | 615 500 | 663 981 |

Úrovně navrhli čtyři agenti podle společného zadání a kontroly (`overZkousku`: medaile po schodech na třech referenčních mostech, inženýrský rozpočet 2,5 až 3 % nad mostem pro mistrovskou (1-05 měla 3,2 %, po recenzi kódu je srovnaná), aspoň tři mosty, které selžou fyzikou, mezi nimi mosty předchozích úrovní kapitoly přenesené sem). Každý zkusil svou úroveň porazit stovkami až tisícem jiných mostů; co prošlo levněji, buď zavřel zónou (5-05: vzpínadlo pod mostem bez tlumiče), nebo je mezi dalšími mosty pro výzvy (`ReseniUrovne.vyzvy`); příhradu bez lan ve 4-05 zavřela až recenze obtížnosti (viz níže). 4-05 jsem po výpadku agentů dokončil sám z jejich rozdělaných měření. Mosty jsou v `urovne/zkousky/<id>.ts`, test vyhratelnosti je hlídá jako ostatní.

**Proč pohyblivý most neprošel** (`src/zkouska/pricinaPohybu.ts`; návrh z recenzí M6 a M12). Hra dřív u většiny neúspěchů v kapitole 7 řekla „píst most nezvedl nebo neudržel“, i když měl správný píst a malý zdvih. Příčina se teď čte z návrhu a z toho, co zkouška změřila: křídlo bez pístu („Pravé křídlo nemá píst: po odemknutí zámku ho nic nedrželo a spadlo“), most bez zámku, malý zdvih i s úhlem, na který se křídlo zvedlo, píst, který křídlo zvedl a neudržel, a konce zámku, které se po sklopení minuly, i s tím, o kolik. Zkouška k tomu nese tři nová pole výsledku (`PohybZkousky.kosinusOtoceni`, `pistyPriNarazu`, `nezamceno`); fyziku ani otisk nemění. Šlo ven už s M13.

**Co zůstává otevřené**
- **Píst s patou na konzole z prutů** (7-05, nejspíš i 7-01 až 7-04): `otoceniKridla` čep nepozná, paleta neřekne úhel zvednutí a pravidlo 70° se nehlídá, takže křídlo může přepadnout. V 7-05 je to přitom nejlevnější známá cesta k mistrovské (635 625 Kč; most recenzenta, v referenčních mostech není; křídlo zvedá o 51°, pravidlo tedy neporušuje). Výsledek zkoušky už u takového mostu neříká „malý zdvih“, když se křídlo nepohne (viz recenze).
- **5-05: dva tlumiče naladěné mezi oba rytmy** projdou na rozpočtovou; „každý na svůj rytmus“ je vynucené až u mistrovské.
- **7-05: nákladní auto je kulisa**; těžké je zvedání a držení křídla, ne provoz. Rozpočtová a bonus drží těsně (90,2 % rozpočtu, bonus mine o 16 %).
- **6-05, proč pohodlí cestujících řídí krátké pole**, nikdo nezkoumal; čísla jsou ze zkoušek.

### Nezávislé recenze M12c (24. 11. 2026)

Tři čerství agenti: recenze kódu, hraní všech sedmi zkoušek v prohlížeči (Importem mostů, 1280 px, telefon, anglicky) a obtížnost s pokusy úrovně obejít (přes 1 700 zkoušek v Node). Kvůli vyčerpanému limitu hlavního modelu běžely na záložním (Opus).

**Recenze kódu.** Zásadní nález: prut, který při zvedání povolí, dostal v pruhu výsledku větu „křídlo se zvedlo jen o 0°, zvětši zdvih“ (měření otočení se po porušení zastaví a věta o pohybu měla přednost před prvním porušením). Střední: u dvou křídel hra hlásila úhel toho, které se zvedlo víc; most úplně bez pístů dostal „konce zámku se minuly o 617 cm“; zalomená (nesvařená) mostovka dostala „píst ji přetlačil, má moc velký zdvih“; píst s patou na prutu, který uhne, dostal „zvedlo se o 0°, zvětši zdvih“. Zapracováno všechno:
- **Zkouška měří otočení každého prutu mostovky** (`PohybZkousky.kosinusPrutu`), pamatuje si prut, do kterého loď narazila (`narazenyPrut`), a kdy se most vzhledem ke zvedání poprvé porušil (`poruseno`). Jen čte; fyzika ani otisk se nemění.
- **Příčiny se čtou po křídlech** (`pricinaPohybu.ts`): „Levé křídlo se zvedlo jen o 24°“; křídlo bez pístu je to, které se opravdu pohnulo (i když se nepřeklopilo); nové příčiny `zalomeno` (konec křídla se sklopil v nesvařeném styčníku, rada: svar), `nehnulo-se` (písty vyjely, křídlo ne: píst se opírá o něco, co uhne), `tahne-dolu` (zdvih s opačným znaménkem; paleta to říká už při stavbě) a `poruseno` (most se porušil dřív, než se o zvednutí nebo zamknutí rozhodlo; v pruhu má pak přednost věta o prvním porušení).
- Drobnosti: mezera zámku se hlásí u zámku, jehož konce jsou nejdál (ne u prvního); rada u malého zdvihu už neposílá hráče ke kratšímu ramenu bez varování; test příčin prochází i 7-05; rozpočet 1-05 (3,2 % nad mistrovskou) srovnán na 2,9 %; nový test `test/uroven.test.ts` hlídá pravidla zkouškových úrovní (pátá úroveň každé kapitoly, bez ukázky a „Více o úloze“, rozpočet nejvýš 1,2× inženýrský, ten 2,5 až 3 % nad mistrovskou); mrtvý export a odkazy na neexistující soubory v `urovne/zkousky/7-05.ts` pryč; zadání zkoušek píšou čísla slovy jako ostatní úrovně a říkají, co chybělo (chodci a cyklisté v 1-05, rozpětí 3-05, „půl metru pod mostovku“ v 2-05, vozidla proti sobě v 7-05).

**Hraní.** Zásadní nález žádný; tři střední, všechno rady, které hráče vedly špatně:
- **4-05, „Dopnout lana“ dokola.** Most bez kotevního lana dostal radu dopnout lana, dopnutí řeklo cosi o nosném laně, které most nemá, a zkouška poradila dopnutí znovu. Teď si obrazovka pamatuje poslední dopnutí: dokud se most nezmění, výsledek ani značka stavby ho neradí znovu a řeknou, proč ho napínáky nespraví (rovné nosné lano, nízký pylon, pylon tažený na jednu stranu). Pylon ohnutý lany dostane radu o kotevním laně (`rada.ohyb.pylon`).
- **5-05, rada odrazovala od řešení.** Hra tvrdila „jiné ladění ani jiné místo tlumiče nepomůže“ a radila vyšší příhradu, kterou zóna nepustí; o druhém tlumiči nic. Rozbor teď u mostu s tlumiči počítá rytmus, který ho rozkmitá i s nimi, odhad s dalším tlumičem na ten rytmus, cíl ladění každého tlumiče zvlášť a nejlepší přeladění jednoho z nich (`RadaKTlumici.zbyly`, `dalsi`, `cile`, `jeden`). Rada pak zní „Pomohl by další laděný tlumič na 2,40 Hz, 16 m od levého konce“ nebo „Tlumič 20 m od levého konce přeladěný na 2,40 Hz“; nový tlumič se rovnou ladí na rytmus, který zbyl, a „Naladit na rytmus“ ladí vybraný tlumič na jeho cíl. Tím je zavřená i dřív otevřená věc „Naladit na rytmus u druhého tlumiče“. Vyšší příhradu rada nenabízí, kde na ni není místo (týká se i 2-05 a 5-03).
- **Kapitola 7, nesvařená mostovka** (totéž co recenze kódu) a řádek „zvednuto v 13,9 s · křídlo se překlopilo v 8,6 s“: části řádku jdou teď podle času.
- Drobnosti zapracované: zadání 5-05 říká, že laděné tlumiče pod mostovkou viset smějí; mezera v mostovce zazní dřív než píst a zámek (7-04); řádek o pohodlí cestujících říká mez medaile tam, kde o ni jde (6-05: „velmi dobré pohodlí“ je mírnější než bonus); „minule“ u síly pístu se nepíše nad mezí pístu; rada „postav pilíř“ jen tam, kde je volný základ.
- **Nezapracováno:** Import mostu z předchozí úrovně hra odmítá (most je vázaný na údolí; přenos mezi úrovněmi by chtěl převod souřadnic a patří spíš k dílně v M15). Překryvy popisků (závaží tlumiče přes „zakázaná zóna“ v 2-05, zdvih pístu přes „hladina“ v kapitole 7, razítko přes legendu na telefonu), popisové pole přes pravý svah 4-05 a metrová mezera nad mostovkou na telefonu (6 px bez přiblížení) zůstávají: jsou to vlastnosti rozložení výkresu, ne zkoušek, a patří k doladění vzhledu.
- Recenzent nestihl: kreslení myší a dotykem (mosty vkládal Importem), závěr kampaně, angličtinu mimo 5-05 a 7-05, zkoušku do zlomu na zkouškových úrovních.

**Obtížnost a obejití.** Všech 72 referenčních mostů dopadlo, jak mají, mosty předchozích úrovní přenesené do údolí neprošly ani jednou a lekce drží pravidlem v 1-05 (kotva ve svahu vynucená zónami), 3-05 (lehké nohy neprošly v žádné z 80 obměn), 5-05 (mistrovská jen s tlumiči na dvou různých rytmech, jediný tlumič neprošel v žádném z 20 ladění), 6-05 a 7-05. Nálezy:
- **4-05, rozpočtová bez lan (zapracováno).** Lehká příhrada nad delším polem dávala rozpočtovou medaili v 60 ze 110 tvarů, levněji než zavěšený most, a stál na ní i šampion výzvy o cenu. Zkouška kapitoly o lanech se tak dala složit bez lan. Úroveň teď ocelové pruty nedovoluje (zůstává mostovka, pilíř, lano a nosné lano; mosty autora ocel nepoužívají), zadání to říká a `test/vyhratelnost.test.ts` má na obejití vlastní test. Bez lan zkoušené mosty (svařená mostovka na pilíři, na pilíři do V) neprojdou. Šampion a únosnost 4-05 jsou spočítané znovu.
- **2-05, mistrovská bez tlumiče (nezapracováno, vědomě).** Třímetrová pole a 3 × 1 600 až 1 700 kg závaží dají všechny tři medaile za 470 763 Kč bez tlumiče; rozpočtovou bez tlumiče dá 26 ze 106 zkoušených mostů. Recenzent to řadí jako zásadní, protože tlumič je „hlavní lekce“. Nechávám to: zkouška kapitoly má spojit aspoň dvě její lekce, ne použít určitý prvek, a tahle cesta spojuje krátká pole a závaží (2-02 a 2-03), stejně jako most autora pro průchod; je o 8 000 Kč dražší než most autora s tlumičem a její okno je úzké (kmitání závisí na závaží nemonotónně: 1 400 kg 1,85, 1 600 kg 1,39, 2 000 kg už nad rozpočtem). Úroveň má tedy tři cesty k mistrovské (tlumič a závaží, tlumič a dvoumetrová pole, krátká pole a závaží). Zavřít by ji šlo jen zákazem závaží, a ten by z úrovně vzal jednu ze tří lekcí kapitoly.
- **5-05 visí na losování běžců (nezapracováno).** Se šesti jinými násadami náhody dá most autora pro mistrovskou všechny medaile jen jednou a třikrát neprojde (kmitání 0,77 až 1,05 m/s² proti 0,74 s násadou úrovně); 2-05, 2-04, 5-03, 5-04 a 6-05 na násadě nezávisí. Ve hře je násada pevná (z čísla úrovně), takže stejný most dopadne vždycky stejně a hráč proti sobě má pořád tentýž dav; úroveň je ale naladěná na jedno losování a po změně modelu běhu nebo čísla úrovně se musí ladit znovu. Přeladění na dav v taktu by ze zkoušky udělalo jinou úroveň; nechávám.
- **1-05 má mistrovskou skoro v jediném tvaru (nezapracováno).** Jen 4 ze 44 mostů, které se od mostu autora liší jedním styčníkem nebo prutem, ji drží; tatáž příhrada o metr vyšší bonus splní, ale stojí 98 607 Kč. Širší okno by chtělo inženýrský rozpočet kolem 100 000 Kč, tedy 8 % nad mostem autora: to je proti pravidlu, které vzešlo z recenzí M12 (2,5 až 3 %, aby se mistrovská nedala koupit dražším mostem). Průchod je naopak volný (rozpočet 114 500 Kč, nejlevnější most 88 532 Kč). Zkouška první kapitoly je v mistrovské přísná a zůstává.
- Drobnosti: v 4-05 dá mistrovskou i svislý dvacetimetrový pylon s jediným nosným kotevním lanem (2 096 444 Kč, bonus těsně); komentář mostů to říká. V 6-05 a 3-05 stroj z mostu pro mistrovskou ubral 4 % (pro medaile to nevadí, ve výzvách to hlídá šampion). V 7-05 konzola pod patou pístu zvedne křídlo o 51°, takže pravidlo 70° neporušuje.
- Recenzent nestihl: strojové zeštíhlení mostů 2-05, 4-05, 5-05 a 7-05, citlivost 4-05 s novým dopnutím po každém posunu a lidské obměny 6-05.

**Nález mimo M12c (otevřený, z návrhu úrovně 8-02):** kmitání pod lidmi se po prvním porušení přestane měřit (`if (this.#komfort && !sim.porusena)` ve `src/zkouska/zkouska.ts`). Most, na kterém hned na začátku něco povolí, ale nespadne (svařená mostovka s plastickými klouby), tak nemá změřené kmitání a může dostat medaili za průchod, i když by na kmitání propadl. Rozpočtovou ani mistrovskou nedostane (není neporušený). Oprava mění výsledek zkoušky některých mostů, takže patří k verzi fyziky; řeší se v M14.

## M12 — výsledek první části

Obtížnost a medaile: návrhy 4, 7, 8, 9, 10 a 20 z `docs/RECENZE.md`. Verze hry 0.17.0. Fyzika se nezměnila (verze 8, otisky regresní sady stejné); mění se pravidla medailí, úrovně, referenční mosty, výzvy a obrazovka.

**Medaile jdou po schodech** (problém 4 recenze: „levně a zároveň bezpečně“ hra nikdy nechtěla). Rozpočtová je průchod s mostem do inženýrského rozpočtu, na kterém se při zkoušce **nic neporušilo**; mistrovská je rozpočtová **a k ní** bonus úrovně. Dřív stačil bonus sám, takže šla mistrovská koupit drahým mostem a bývala ze tří nejlehčí; rozpočtovou dostal i most, kterému v čase 0 povolil prut. Podmínky v zadání, ve výsledku i v nápovědě to říkají slovy („rozpočtová medaile a k ní žádný prut využitý nad 30 %“). Limit bonusu se píše beze ztráty (0,25 m/s² se dřív ukazovalo jako 0,3).

**Všech 28 úrovní je přeladěných** na nová pravidla. Čtyři nezávislí agenti hledali pro každou úroveň nastavení a mosty tak, aby most pro mistrovskou stál nejvýš inženýrský rozpočet (po recenzích je rozpočet 2,5 až 3 % nad ním, aby medaili neztratil most, který se liší jedním styčníkem) a bonus plnil aspoň s pětiprocentní rezervou, most pro rozpočtovou se do rozpočtu vešel těsně (nad 90 %) a bonus minul aspoň o 15 %, a most pro průchod mistrovskou neměl; `test/vyhratelnost.test.ts` to hlídá. Z původních 28 mostů pro mistrovskou jich nová pravidla splnily čtyři. Co se změnilo:

| Úroveň | Inženýrský rozpočet | Limit bonusu | Úroveň sama |
|---|---|---|---|
| 1-01 | 33 500 → 32 500 | 9 % → 30 % | provoz: dvě výpravy proti sobě, 36 lidí |
| 1-02 | 40 000 → 44 000 | 8 % → 30 % | provoz: 62 chodců a 5 cyklistů |
| 1-03 | 80 000 → 102 000 | 25 % → 30 % | provoz: po autu dodávka 3,5 t; pod mostovkou se nestaví |
| 1-04 | 125 000 → 119 500 | 20 % → 55 % | provoz: dvě auta, proti nim dodávka, dva cyklisté |
| 2-01 | 270 000 → 275 000 | 0,5 m/s² | |
| 2-02 | 335 000 → 347 000 | 1,0 m/s² | |
| 2-03 | 420 000 → 441 000 | 1,2 m/s² | |
| 2-04 | 390 000 → 400 000 | 1,2 m/s² | do kotev ve svazích jde jen tlumič |
| 3-01 | 490 000 → 517 000 | 40 % → 50 % | |
| 3-02 | 960 000 → 983 000 | 52 % → 55 % | |
| 3-03 | 630 000 → 663 000 | 0,15 → 0,20 m/s² | |
| 3-04 | 1 270 000 | 45 % | |
| 4-01 | 1 330 000 → 1 365 000 | 32 % → 35 % | |
| 4-02 | 1 000 000 | 60 % → 65 % | pod vozovkou se mimo pilíře nestaví |
| 4-03 | 1 480 000 → 1 505 000 | 35 % → 60 % | základ o jedno pole vlevo (x = 24) |
| 4-04 | 2 100 000 → 2 120 000 | 57 % → 60 % | |
| 5-01 | 740 000 → 759 000 | 0,25 m/s² | |
| 5-02 | 415 000 → 426 000 | 1,0 m/s² | |
| 5-03 | 465 000 → 486 000 | 0,9 → 1,0 m/s² | |
| 5-04 | 600 000 → 606 000 | 1,6 → 1,7 m/s² | |
| 6-01 | 800 000 → 850 000 | 50 % → 60 % | |
| 6-02 | 940 000 → 960 000 | 0,30 → 0,50 m/s² | |
| 6-03 | 2 460 000 → 2 510 000 | 55 % | |
| 6-04 | 2 150 000 → 2 255 000 | 55 % → 65 % | |
| 7-01 | 403 000 → 412 000 | 250 kN | |
| 7-02 | 780 000 → 799 000 | 12 % → 15 % | |
| 7-03 | 512 000 → 525 000 | 630 kN | |
| 7-04 | 1 050 000 | 25 % | |

Limity se většinou povolily: dřívější (9 %, 32 %, 57 %) byly nastavené na most, který se do inženýrského rozpočtu nevešel. Nové mosty pro mistrovskou jsou skoro všude úspornější tvar, ne silnější prvek: lávky se svislicí jen nad každým druhým styčníkem (`lehkaLavka`), trojúhelníková příhrada bez svislic (6-01), tři dolní styčníky místo šesti polí (6-02), vzpěra do pásu sousední příhrady (6-03), náběhy k pilíři (3-04), rozpěry vzpěr (4-01, 1-04), větší průvěs nosného lana (4-04), píst uchycený dál od čepu (7-04).

**První kapitola a lekce** (návrh 9). Mosty pro průchod první kapitoly mají využití 30 %, 69 %, 77 % a 81 % (dřív 11 %, 22 %, 67 % a 56 %); barevná škála už není bledá. V 1-01 má most, který hráč postaví nejspíš (věšadlo vysoké dva metry), 30 %; cílových 40 až 70 % dá až nejnižší věšadlo (48 %). Šlo to jen těžším provozem: lehký trám je na osmimetrovou lávku pro pár chodců několikrát silnější, než je potřeba.

- **1-03 (vzpěr):** po osobním autě jede dodávka a pod mostovkou se stavět nesmí. Lekce je vzpěr dlouhého tlačeného prutu a vedou z ní tři cesty: zkrátit pruty, postavit příhradu vyšší, nebo vzít těžký trám. Všechny tři mosty pro medaile těžký trám mají a bez něj se zlomí; ze 104 zkoušených příhrad se čtyřmetrovými poli neprošla žádná s lehkými krajními šikminami. **Těžký trám vynucený není:** hustá metr vysoká příhrada jen z lehkého trámu s dvoumetrovými poli projde (83 953 Kč, 78 %) a je nejlevnějším mostem úrovně; mistrovskou medaili (využití do 30 %) bez těžkého trámu nedostal žádný ze zkoušených mostů (nejlíp 39 %). Provozem to zavřít nejde (kratší prut je stejná lekce jinak), a tak zadání neslibuje, že lehké trámy nestačí: říká, že se dlouhý tlačený trám vzepře. Hustá příhrada je mezi mosty autora pro výzvy (viz níže).
- **1-04 (vzpěradla):** mosty pro rozpočtovou a mistrovskou jsou z rodiny, kterou při hraní M12 postavil recenzent napoprvé a která byla levnější i bezpečnější než všechny dosavadní mosty autora: krátká lomená vzpěra z kotvy do sousedního styčníku mostovky a nízké věšadlo pod prostředním polem. Rozpočtová má šestimetrové sloupy vcelku (113 493 Kč, 68 %), mistrovská je má rozdělené rozpěrou (116 255 Kč, 48 % při limitu 55 %).
- **4-03 (dopnutí lan):** se základem uprostřed údolí dopnutí nerozhodovalo o ničem: vějíř lan nad kloubovou mostovkou je staticky určitý a napínák měnil jen výšku mostovky o pár centimetrů (využití 0,427 bez dopnutí proti 0,405 s ním). Těžší provoz, rozpočet ani svary to nezměnily. Úroveň má proto základ o jedno pole vlevo: most je nesouměrný (24 a 36 m), delší pole táhne hlavu pylonu k sobě a nedotažené kotevní lano nechá pylon ohnout a zlomit. Most pro průchod i pro rozpočtovou bez dopnutí neprojdou, most pro mistrovskou projde, ale bonus ztratí. **Vynucené to není pro každý most:** s pylonem od 16 m výš nebo se dvěma kotevními lany nedopnutý most projde.
- **1-02:** kdo využije kotvy ve svazích dobře (dvě krátké vzpěry), má všechny tři medaile najednou; je to zároveň nejlevnější most úrovně a lepší se do rozpočtu nevejde (prošlo se všech 112 mostů ze vzpěr do 47 000 Kč). **7-02** je na tom stejně (nejlevnější most má píst nejdál od čepu a nejmenší ohyb).
- **Kapitola 5** jde bez laděného tlumiče projít a v 5-04 tak jde i mistrovská (kontrola obtížnosti: strojově nalezené příhrady, 5-02 s kmitáním 1,26 m/s², 5-04 mistrovská za 99,4 % rozpočtu). Zůstává, důvody jsou v oddíle „Nezávislé recenze M12“.

**Zlato výzev nad most autora** (`urovne/hubnuti.ts`, `urovne/sampioni.json`, `npm run sampioni`). Zlato ceny a hmotnosti se měří podle „šampiona“: mostu autora, ze kterého stroj ubral, co šlo, aniž most přestal být neporušený (slabší prvky, zbytečné pruty a celé styčníky, svary, závaží, kratší pruty posunutím styčníku; začíná ze všech mostů autora a kde úroveň dovoluje svary, i ze svařené mostovky). Zlato je kousek nad šampionem, stříbro most autora, bronz jako dřív. Do ceny a hmotnosti se počítá jen neporušený most a výsledek to řekne. **Mez:** hledání jen ubírá a posouvá, nový tvar nevymyslí. Kde někdo najde levnější neporušený most jiného tvaru, přidá se mezi mosty autora jako další most pro výzvy (`ReseniUrovne.vyzvy`); zatím jsou dva, oba z recenze obtížnosti: hustá nízká příhrada jen z lehkého trámu v 1-03 (83 953 Kč proti 94 073 Kč) a křídla ze tří dílců v 7-04 (992 000 Kč proti 998 000 Kč).

Co hledání našlo (všech 28 úrovní, `urovne/sampioni.json`; po recenzích hledáno znovu s přísnějším „obstojí“: žádný prut přes 100 %, most má klidovou polohu): šampion je proti nejlevnějšímu mostu autora levnější o 0 až 20 % (medián 2,5 %) a proti nejlehčímu lehčí o 0 až 15 %. Zlato je kvůli rezervě nad šampionem (10 % jeho nosné konstrukce) přísnější než most autora jen tam, kde šampion ubral hodně:

| Úroveň | Nejlevnější most autora | Šampion | Zlato ceny | | Nejlehčí most autora | Šampion | Zlato hmotnosti |
|---|---|---|---|---|---|---|---|
| 2-03 | 417 932 Kč | 378 993 Kč | 409 000 Kč | | 17 453 kg | 14 864 kg | 15 900 kg |
| 3-03 | 619 302 Kč | 592 450 Kč | 616 000 Kč | | 134 265 kg | 133 533 kg | most autora |
| 3-04 | 1 234 005 Kč | 1 156 932 Kč | 1 220 000 Kč | | 222 641 kg | 220 541 kg | most autora |
| 5-01 | 718 500 Kč | 640 496 Kč | 693 000 Kč | | 24 024 kg | 21 899 kg | 23 400 kg |
| 5-04 | 589 440 Kč | 468 902 Kč | 508 000 Kč | | 17 756 kg | 15 015 kg | 16 100 kg |
| 6-03 | 2 359 502 Kč | 2 185 154 Kč | 2 290 000 Kč | | 238 506 kg | 234 533 kg | most autora |

V ostatních dvaadvaceti úrovních (cena) a pětadvaceti (hmotnost) zůstává zlato na mostě autora. Větší díl zpřísnění proti stavu před M12 tak nese přeladění referenčních mostů samo: recenzní „o 26 % lepší než most autora“ v 1-01 dnes nejde, nejlevnější most autora (věšadlo vysoké metr, 31 095 Kč) je zároveň šampion. Šampioni jsou mosty na hraně: využití až 100 % (3-03, 6-01, 6-03), lávky s kmitáním 2,1 až 2,5 m/s² (mez 2,5), vlak v 6-02 s 2,7 m/s² ve voze. Mistrovskou mají čtyři z 56: oba v 1-02 a šampion ceny v 7-02 (tam je šampionem sám most pro mistrovskou) a šampion hmotnosti v 2-04 (nejlehčí most autora je most pro mistrovskou a ubrat z něj nešlo). Šampion 5-04 stojí 77 % inženýrského rozpočtu a 6-03 87 %: rozpočtová medaile je v těch úrovních volnější, než říká most autora (rozpočet tam drží nahoře most pro mistrovskou, který bonus levněji nesplní).

Při hledání se most zahazuje, jakmile se něco poruší nebo kmitání pod lidmi přesáhne mez úrovně (`Zkouska.kmitaniNadMezi`); první verze se ptala na okamžité kmitání mostovky a v 1-03 tak zahodila všechny mosty, protože prázdnou mostovku rozkmitá dodávka (do výsledku se počítá jen kmitání, když na mostě jdou lidé). Každý uložený šampion nese otisk mostu, ze kterého vznikl; po změně toho mostu se nepoužije a test řekne, že se má hledat znovu. Celé hledání trvá na čtyřech jádrech asi 55 minut (nejdéle 4-04, 5-04 a 6-03); `MM_UROVNE` ho omezí na změněné úrovně.

**Klidné úseky zkoušky se přehrávají rychleji** (návrh 20; `klidneUseky` a `klidneUsekyZkousky` v `src/hra/rezie.ts`). Prázdný most 8×, klidný 3×. Stupeň „klid“ (někdo jde, ale most je daleko od mezí) platí jen pro zkoušky dlouhé aspoň 45 s: půlminutová zkouška, po které jdou lidé celou dobu, by se přehrála skoro celá zrychleně a hráč by svůj most pod provozem neviděl. Klid je, když žádný prut není nad 70 % využití, most se skoro nehýbe a kmitání pod lidmi je pod polovinou meze úrovně nebo pod 60 % špičky téže zkoušky, nikdy ale nad 80 % meze. Zvolenou rychlostí vždycky zůstává průjezd lodi, brzdění vozidla na mostě, dvě sekundy kolem největšího využití prutu a kolem největšího kmitání, všechno od první nehody dál a chvíle, kdy kmitání překročí mez. Kdo si přehrávání zpomalil pod 1×, tomu se nezrychluje nic. Doby přehrání mostů pro průchod: 2-04 za 42 s místo 78 s, 5-01 za 56 s místo 83 s, 5-03 za 34 s místo 49 s, 5-04 za 28 s místo 51 s, vždy ve dvou až třech dlouhých úsecích; kratší zkoušky (1-02, kapitola 2 kromě 2-04, 6-03) se zrychlují jen na prázdném mostě. Vypínač je v legendě, volba se pamatuje, a když se právě přehrává zrychleně, přepínač se rozsvítí.

**Krátká zadání a slovníček** (návrh 7). Zadání úrovně jsou dvě věty; vysvětlení mechanik a souvislost se skutečností jsou pod „Více o úloze“, seznam prvků a výzvy jsou sbalené. Okno zadání 4-04 má 219 slov místo 456 a vejde se na obrazovku 1280 × 720. Slovníček má 22 pojmů (mostovka, prut, styčník, pás, vzpěr, využití, kloub, svar, plastický kloub, kmitání, vlastní frekvence, rezonance…); první výskyt pojmu v zadání, v nápovědě a ve větách výsledku je tečkovaně podtržený a kliknutím se vysvětlí v bublině, celý slovníček je pod odkazem v paletě. Úrovně 1-02 až 2-01 mají ukázku.

**Vedený první krok** (návrh 8): v první úrovni, dokud ji hráč neprošel, ukazuje výkres ducha dalšího dílu mostovky („Začni tady: táhni mostovku odsud sem“) a popisky pevné a posuvné podpory.

**Uložený postup má verzi 4.** Staré uložení se převede: mistrovská medaile zůstane jen tam, kde má hráč i rozpočtovou, rekordy výzev začínají od nuly (úrovně jsou jiné) a přehled to jednou oznámí.

**Odemykání po kapitolách** (návrh 10): uvnitř kapitoly po jedné úrovni, další kapitola po dvou projitých úrovních té předchozí. Zásek v 4-04 už nezavře lávky a vlaky.

**Drobnosti z dřívějších recenzí:** závaží přidané do styčníku na podpoře a brnknutí nahoru nebo bez tahu hra komentuje, místo aby mlčela. Osa frekvencí má tlačítko „?“ s legendou značek (na dotykové obrazovce se k bublině nad osou jinak nedalo dostat). Popisky závaží a tlumičů v obrysu nápovědy, které by se překryly, se skládají nad sebe (2-03 má tři závaží vedle sebe). Hlášení o odmítnutém tahu (příliš dlouhý prut) zmizí, jakmile se další krok povede. Táhlo času má při zkoušce v okně do 1400 px víc místa (lišta přehrávání je bez nadpisu rychlostí a má užší mezery): při 1280 px na něj zbývalo 80 px a značky dějů splývaly. Vlastní řádek pro táhlo se neosvědčil: plátno při spuštění zkoušky změnilo výšku, pohled poskočil a záběr na most, který se složí hned, se zrušil (chytily to testy pádu). Legenda při zkoušce u okamžitého kmitání řekne, když se nepočítá („nikdo nejde, nepočítá se“): v 1-03 mostovku nejvíc rozhoupe dodávka, která jede až po chodcích, a legenda ukazovala 4,8 m/s² u mostu, kterému výsledek přiznal 0,2.

**Co zbývá z M12:** těžké varianty údolí a zkouškové úrovně bez návodu (návrh 15) a příčiny v kapitole 7 („pravé křídlo nemá píst“). Co recenze našly a co z toho zůstalo, je v oddíle „Nezávislé recenze M12“.

### Nezávislé recenze M12 (23. 11. 2026)

Tři recenzenti bez znalosti toho, jak milník vznikal: revize kódu, hraní v prohlížeči (nováček; stolní okno, telefon, angličtina) a kontrola obtížnosti a výpočtů (22 950 zkoušených mostů). Všichni tři pracovali na commitu `1334ed3`; opravy vznikaly souběžně a jsou v tomtéž pull requestu.

**Zásadní nálezy a co se změnilo.**

- **Po dohrání zkoušky se neukázal výsledek** (všichni tři; 2-04 v šesti ze sedmi pokusů, podle stejné podmínky i 2-03). Zrychlený klidný úsek vracel čas na svůj konec, sedm milisekund před koncem děje, a přehrávání se tam zastavilo bez pruhu výsledku. **Opraveno:** čas se na konec úseku vrací jen za běhu přehrávání; test v prohlížeči nechá 2-04 doběhnout samu při 4× a čeká na výsledek.
- **Lekce 2-04 šla obejít celá, včetně mistrovské medaile** (obtížnost): ocelové vzpěry z kotev připravených pro tlumiče, 87 % inženýrského rozpočtu, kmitání třetina limitu, bez jediného tlumiče. **Opraveno:** kotva úrovně smí být vyhrazená (`jen: "tlumic"`, formát úrovně 7); jiný prut do ní návrh odmítne („Tahle kotva je připravená jen pro tlumič“) a výkres ji popisuje.
- **4-02 „Bez jediné vzpěry“ šla postavit ze vzpěr a bez svarů** (obtížnost): zakázaná zóna byla jen nad vozovkou. **Opraveno:** pod vozovkou smějí stát jen pilíře (zakázané zóny mezi svislicemi tří základů), zadání to říká.
- **Ocelový sloup na pahýlu pilíře** (obtížnost; 4-01 o 13 % pod zlatem ceny a 27 % pod zlatem hmotnosti): pilíř stojí 15 000 Kč/m, ocel 4 500 Kč/m a do základu stačil metr pilíře. **Opraveno pravidlem návrhu:** na hlavě pilíře, která není styčníkem mostovky, smí být jen lano (`pilir-pahyl`); pylony zavěšených mostů a vzpěry z dříku pilíře zůstávají.
- **Most opřený o dno údolí prošel se všemi medailemi** (obtížnost; 1-01 za 89 % rozpočtu, v prohlížeči razítko SCHVÁLENO). Když zkouška nenajde klidovou polohu, zapíná dotyk s terénem, a most, který si na dno lehl, pak provoz unesl. Výsledek navíc závisel na pořadí kreslení prutů. **Opraveno:** most, který při zkoušce leží na terénu déle než čtvrt sekundy, neprojde („Most nemá vlastní oporu“).
- **Zrychlení klidných úseků zrychlovalo to, kvůli čemu se hráč dívá** (hráč, kód): celá 1-02 i s chodci, největší kmitání v 2-01, devět přepnutí rychlosti v 5-01, pády lidí a vozů po první poruše, brzdění vlaku, a kdo si zvolil ⅒×, dostal v klidu trojnásobek. **Přepsáno** (viz „Klidné úseky“ výše): stupeň „klid“ jen u zkoušek od 45 s, s hysterezí, nikdy kolem špičky kmitání a využití, kolem brzdění a po první nehodě, a nikdy při zvolené rychlosti pod 1×.

**Střední nálezy.**

- **Rozpočtovou medaili dostal most s plastickým kloubem** a šampioni výzev takoví byli (čtyři s využitím 103 až 160 %, čtyři bez klidové polohy). **Opraveno:** medaile, rekordy výzev i šampioni chtějí „neporušený“ most (nic nepovolilo, nic nesjelo z podpory, žádný prut přes 100 %); výsledek to řekne větou a podmínka medaile také. Šampioni se hledali znovu a musí mít klidovou polohu.
- **Uložený postup odporoval novým pravidlům** (kód): mistrovská bez rozpočtové, rekordy z jiných úrovní. **Opraveno:** uložení verze 4; při převodu zůstane mistrovská jen s rozpočtovou, rekordy výzev se vynulují a přehled to jednou oznámí.
- **Mistrovská medaile na ostří rozpočtu** (obtížnost): most autora stál přes 99 % inženýrského rozpočtu v 19 úrovních (5-02: vůle 18 Kč) a posun jednoho styčníku o metr ji ve třech úrovních neudržel. **Opraveno:** inženýrský rozpočet 22 úrovní je 2,5 až 3 % nad mostem pro mistrovskou (tabulka výše). Důsledek: v 1-03, 2-02, 5-02, 5-04 a 7-01 se do něj vejde i most pro průchod a má rozpočtovou.
- **Ukázka v zadání předváděla most pro mistrovskou** (kód, hráč; v 1-02 stačilo ukázku opsat a hráč měl všechny tři medaile a dvě zlata napoprvé). **Opraveno:** ukázky stavějí na mostě pro průchod (1-02 na mostě pro rozpočtovou, 3-02 na jeho kopii z lehké oceli); test hlídá, že most z ukázky mistrovskou nemá. Výjimka je 7-03, viz níže.
- **1-04 napoprvé všechny medaile a zlato „o 7 % lepší než most autora“** (hráč). Recenzentův tvar (krátká lomená vzpěra do sousedního styčníku a nízké věšadlo) byl lepší než všechny mosty autora. **Opraveno:** mosty pro rozpočtovou a mistrovskou jsou z této rodiny, inženýrský rozpočet 119 500 Kč, limit bonusu 55 %.
- **1-03: zadání tvrdilo „lehké trámy už nestačí“, a stačí** (hráč, obtížnost). Hustá nízká příhrada jen z lehkého trámu je nejlevnější most úrovně. **Opraveno v textu:** lekce je vzpěr dlouhého tlačeného prutu a tři cesty z něj (zkrátit, zvýšit příhradu, těžký trám); recenzentův most je mezi mosty autora pro výzvy, takže zlato už volnější není.
- **Zlato výzev volnější než známý most** (obtížnost; 1-03 o 11,5 %, 7-04 o 0,6 %, po zavření obejití lekcí už ne 2-04, 4-01 a 4-02): hledání šampionů jen ubírá, nový tvar nevymyslí. **Opraveno:** úroveň smí mít další mosty pro výzvy (`ReseniUrovne.vyzvy`), ze kterých hledání vychází stejně jako z mostů pro medaile; první dva jsou z této recenze.
- **Šampion jako seznam úprav mohl tiše znamenat jiný most** (kód): po změně referenčního mostu se úpravy použily bez chyby na most jiný. **Opraveno:** šampion nese otisk mostu, ze kterého vznikl; když nesedí, zlato je most autora a test řekne, že se má hledat znovu.
- **4-03 bez dopnutí: pruh výsledku radil podepřít pylon**, věta o lanech byla až v podrobnostech (hráč). **Opraveno:** nedopnutá lana jsou první větou pruhu i hlášení při záběru.
- **Slovníček** (kód, hráč): anglicky označil „turnbuckle“ jako vzpěr, na telefonu nešel zavřít (tlačítko na konci dvou tisíc pixelů), chyběly „prut“, „styčník“ a „kmitání“, bublina ležela mimo modální okno. **Opraveno:** vzory hlídají hranice slov, zavírací tlačítko drží nahoře a okno zavře i klepnutí vedle, pojmů je 22, bublina má `aria-expanded` a `aria-describedby`.
- **Legenda osy frekvencí tvrdila rezonanci podle polohy na ose** (kód), proti pravidlu z M11. **Opraveno v textu**; kde prohlížeč neumí popover, vypíše se legenda do hlášení.
- **Testy neslibovaly to, co hlídají** (kód): chyběl test porušeného mostu, který projde, a doběhnutí zkoušky v klidném úseku. **Doplněno** (porušený most 4-03, most opřený o terén, obejití lekcí 2-04 a 4-01, převod uložení, hranice slov slovníčku, klidné úseky s událostmi).

**Drobnosti zapracované:** podmínka průchodu v 1-01 až 1-03 mluví i o kmitání, které kód hlídá; kmitání 0,504 se u limitu 0,5 nepíše „0,50“; háček `data-cekani` po zastavení přehrávání; vedený první krok nepřekresluje výkres při omezeném pohybu a není žlutý (žlutá je varování); popisky podpor leží pod značkami; deník hraní dostává kliknutí na pojem, otevření slovníčku, „?“ osy a „Více o úloze“; cíle pro prst 44 px (rozbalovací řádky zadání, „?“ osy, odkaz na slovníček); legenda neříká „nikdo nejde“, když jedou cyklisté („nikdo nejde pěšky“); „Z čeho stavíš“ počítá i přídavky; tažení z prázdného místa řekne, odkud most roste; texty „Jarní voda sahá až pod mostovku“ (1-03), „šedesát chodců“ (1-02), osa frekvencí u dopnutí lan (4-03), poměr k normě v 6-02 („dvakrát klidnější“) a začátky textů „Více o úloze“; komentáře v kódu.

**Nezapracováno a proč.**

- **Kapitola 5 jde bez laděného tlumiče** (obtížnost): 5-04 mistrovská za 99,4 % rozpočtu, 5-02 a 5-03 rozpočtová. Mosty jsou strojové tvary z tisíců náhodných sestupů (nesouměrné příhrady na hraně únosnosti); člověk k nim nedojde dřív než k tlumiči a pravidlo, které by je zakázalo, by zakázalo i poctivé mosty. Zvýšením inženýrského rozpočtu se 5-04 ještě pootevřela (606 000 Kč). Zůstává; vrátím se k tomu, až deník hraní ukáže, jak hráči kapitolu 5 opravdu stavějí (M16).
- **Rozpočtová medaile jde bez dopnutí v 4-03 (97 %) a bez vzpěr v 6-03 (93 %)**; mistrovskou tak recenzent nenašel. Lekce je vynucená u mistrovské, zůstává.
- **Most pro mistrovskou je zároveň nejlevnější most úrovně** v 1-01, 1-02, 7-01, 7-02 a 7-03 (v 7-04 už ne, viz další mosty pro výzvy). V kapitole 7 dává mostovka a píst málo volnosti: do rozpočtu 7-01 se vejde jediné rozkreslení. Zůstává do M12c a M14, které kapitolu 7 otevírají znovu.
- **Ukázka 7-03 dál staví na mostě pro mistrovskou.** Ukázka říká „stejné křídlo, stejná hluboká kotva, jen větší zdvih“; most pro průchod má kotvu mělkou a věta by s ním neplatila. Je to jediná výjimka a test ukázek ji jmenuje.
- **Bronz výzvy o cenu může vyjít nad rozpočet úrovně**, když je rozpočet do 2 % nad mostem autora (obtížnost; na náhodných základech, v žádné skutečné úrovni). Test kampaně hlídá, že bronz je pod rozpočtem; funkce sama se nemění.
- **Stupně výzvy o cenu a inženýrský rozpočet nejsou seřazené stejně** (hráč; 1-01: stříbro do 32 800 Kč, medaile do 32 500 Kč). Jsou to dvě měřítka s jiným základem (most autora proti rozpočtu úrovně); sjednotit je znamená jedno z nich zrušit. Zůstává.
- **Skok na největší využití ukáže 79 %, výsledek říká 81 %** (hráč): přehrávání má snímky po třicetině sekundy, výsledek obálku ze všech kroků fyziky. Zůstává.
- **Táhlo času má v okně 1280 px kolem 165 px** (dřív 80 px). Vlastní řádek se neosvědčil (viz výše); víc místa by chtělo přestavět lištu přehrávání.
- **Telefon:** značky dějů na časové ose sahají k číslicím času a výchozí pohled 1-01 má 17 px na metr rastru (domněnka recenzenta, že je to pro prst málo; měřeno jen skriptem). Bez skutečného telefonu neumím posoudit; zůstává.
- **Do zlomu v 1-01:** „největší využití 100 % · prut 1“ vedle „jako první povolil prut 2“ (oba ve stejném kroku). Obě věty jsou pravdivé; sjednotit je by chtělo pravidlo pro shodu, drobnost.
- **Nezkoušeno recenzenty ani mnou:** Firefox, Safari, skutečný telefon. Recenzent obtížnosti neprohledával 4-04 a 5-01 a kapitoly 3 a 6 jen náhodným sestupem z mostů autora.

## M11 — výsledek

Kmitání a nápověda: návrhy 3, 6 a 11 z `docs/RECENZE.md` a věci, které recenze M10 odložily sem. Verze hry 0.16.0; fyzika se nezměnila (verze 8, otisky regresní sady stejné). Přibyly údaje ve výsledku zkoušky a v rozboru, zkouška sama počítá stejně. Popis níž je stav po zapracování tří nezávislých recenzí; co recenze našly a co se kvůli nim změnilo, je v „Nezávislé recenze M11“.

**Proč nástroje kmitání neříkaly totéž co zkouška** (problém 2 recenze hry). Síla kroku má složky na rytmu kroku, na jeho dvojnásobku a trojnásobku; osa ukazovala jen krok, dvojnásobek a jedinou vlastní frekvenci a končila na 6 Hz. Most s tlumičem ukazovala i s tlumičem. Brnknutí počítalo obraty pohybu a u mostu s více tvary vracelo číslo, které žádnou vlastní frekvencí nebylo. A hlavně: rozbor počítal lidi jako tuhou váhu rozloženou po mostovce, kdežto zkouška je vede jako těla na pružinách (2,85 Hz, útlum 30 %). Lávka 2,66 Hz měla podle rozboru s lidmi 2,48 Hz, ve zkoušce rezonuje s 24 lidmi na 2,15 Hz; lávka 4,93 Hz měla mít 4,59 Hz a má 5,10 Hz. S tím číslem počítala osa, příčina kmitání i cíl ladění tlumiče.

**Odhad kmitání při stavbě** (`src/zkouska/odhad.ts`, `poddajnost` v `src/jadro/odezva.ts`). První pokus o předpověď (rezonanční křivka mostu s lidmi jako tuhou hmotou × síla × počet lidí) vyšel na 0,4 až 7,8násobek zkoušky a první verze milníku proto žádné číslo neukazovala. Kontrola výpočtů našla příčinu: nebyla to linearita, ale model lidí. Odhad teď počítá ustálenou odezvu mostu, na kterém lidé z jízdního řádu stojí v řadách tak, jak je vede zkouška, a druhé kolo recenzí ho dotáhlo k tomu, jak zkouška měří:

- **Těla** jsou dynamická tuhost připojená ke styčníkům mostovky (most se kvůli nim nepočítá znovu); síla řady se mezi styčníky dělí podle ohybové čáry prutu, jak ji klade zkouška.
- **Kdo je na mostě zároveň**, počítá se zároveň: těla i kroky všech položek jízdního řádu, které jsou v tu chvíli na mostě (běžec v 2-01 vbíhá mezi chodce).
- **Lidé v taktu** se sčítají s fází, **volně jdoucí** po výkonech s činitelem špičky. Ten počítá s tím, že zkouška čtverec zrychlení průměruje přes sekundu: rychlé rázy širokého pásma kadencí se vyhladí. **Jednotlivci se stejnou kadencí** (chodci, běžci) mají fáze dané násadou zkoušky; rozbor ji dostává a sčítá je s nimi.
- **Složky se sčítají podle toho, jak je sčítá měření**: dvě blízké frekvence (takt kapely 2,0 Hz a dav kolem 1,7 Hz) se v sekundovém průměru chvílemi sečtou skoro celé, vzdálené jen po čtvercích.
- **Skupina se zkouší po celé cestě mostem**: v osmi místech poctivě (most se všemi těly) a mezi nimi po půl metru a v každém styčníku mostovky levně; nejhorší jemná místa se pak spočítají poctivě. Odezva na násobky kroku je často místní (pole mostovky kmitá samo) a osm míst ji míjelo.
- **Co kmitá jen chvíli, než skupina popojde**, se do sekundového průměru nepropíše celé: průměr běží po cestě s délkou rychlost × sekunda (běžec přeběhne pole mostovky za sekundu).
- **Síla běhu se ořezává o nulu** (běžec letí), stejně jako ve zkoušce; ořezem vzniká trojnásobek a čtyřnásobek kroku kolem 3 % váhy a lehká mostovka s místním kmitáním kolem 10 Hz na ně odpovídá (změřeno ve spektru zkoušky).
- **Skákající dav bez zadané kadence** skáče ve výchozím rytmu 2,2 Hz jako ve zkoušce (pískoviště).
- Tři násobky jsou **kalibrace, ne odvození**: skákání ×1,1 (náběh), závod ×0,85 (částečně obsazený most trvá kratší dobu, než se kmitání ustálí), jednotliví běžci za sebou ×1,2 (doskoky rozezvučí mostovku na jejích vlastních frekvencích; ustálený výpočet to nevidí).

Měřeno na 1003 mostech druhé kontroly výpočtů (vlastní tvary recenzenta, náhodné mosty u prahů, mřížky tlumičů, pískoviště s jinými materiály a rozpětími 16 až 72 m, referenční mosty), u kterých se při zkoušce nic neporušilo:

| Kde (mostů) | Odhad / zkouška (zkouška pod mezí) | „Klid“, a propadl | „Nad mezí“, a prošel |
|---|---|---|---|
| 2-01 chodci a běžec (43) | 0,82 – 1,21 | 0 ze 41 | – |
| 2-02 běžci v taktu (156) | 0,86 – 1,14 | 0 z 20 | 0 z 37 |
| 2-03 pochod (69) | 1,00 – 1,05 | 0 z 23 | 0 z 37 |
| 2-04 přehlídka (85) | 0,80 – 1,20 | 0 ze 46 | 0 z 29 |
| 5-01 dav (92) | 0,93 – 2,04 (medián 1,04) | 0 ze 67 | 3 ze 17 |
| 5-02 běžecký závod (140) | 0,89 – 1,23 | 0 z 65 | 0 z 38 |
| 5-03 průvod s kapelou (140) | 0,77 – 1,20 | 0 z 60 | 0 ze 42 |
| 5-04 skákající dav (104) | 0,98 – 1,05 | 0 ze 3 | 0 z 99 |
| pískoviště (174) | 0,69 – 1,27 | 0 ze 121 | 0 z 35 |
| celkem (1003) | 0,69 – 2,04, medián 1,00 | 0 ze 446 | 3 z 334 |

Před druhým kolem tatáž sada: poměr 0,34 až 1,93, „klid“ u 42 mostů, které propadly, „nad mezí“ u 6, které prošly. Zbylé tři omyly jsou volně jdoucí dav v rezonanci (5-01): tam je i výsledek zkoušky věc náhody (tentýž most dá s jinými násadami 0,49 až 0,97 m/s²) a hra má násadu pevnou. Nad 2,5 m/s² lidé ve zkoušce ztrácejí krok a lineární odhad vychází výš (až trojnásobek u skákání v rezonanci); verdikt to nemění. V 5-03 s tlumičem naladěným vedle rytmu vychází odhad soustavně o pětinu níž (0,77 až 0,84): proto „klid“ končí na 75 % meze. Rozbor trvá u mostů kampaně 40 až 210 ms, v pískovišti do půl sekundy, a běží v pomocném vlákně.

**Osa frekvencí** (`obnovOsuFrekvenci`).

- Značky všech složek kroku každé skupiny lidí: krok plnou čarou, dvojnásobek čárkovaně, trojnásobek tečkovaně; silné složky (běh, skákání) výrazně. Bublina říká, kdo tak jde, o jaký násobek jde a jak je složka silná.
- Všechny tři spočítané vlastní frekvence mostu, prázdného (plný trojúhelník) i s lidmi (průsvitný; z modelu s těly). Osa i rezonanční křivka sahají na celý hertz za nejvyšší složku kroku v úrovni (6 až 8 Hz); první vlastní frekvenci za koncem osy zastupuje šipka u okraje.
- Věta u osy je odhad proti mezi úrovně: „odhad kmitání 1,7 m/s² (mez 2,5): nejvíc pochodující útvar, trojnásobek kroku 1,7 Hz“, žlutě „…2,1 m/s², u meze 2,5 (rozhodne zkouška)…“ mezi 75 a 125 % meze, červeně „…5,7 m/s², mez je 2,5: pochodující útvar, krok 2,3 Hz. Pomohl by tužší nebo výrazně těžší most.“ nad tím. Složka, o které je řeč, je na ose zvýrazněná. V bublině je odhad pro každou skupinu z jízdního řádu, frekvence mostu, rada, podmínka mistrovské medaile a věta, že rozhoduje zkouška.
- Rada říká jen to, co rozbor spočítal jako další odhad (`RozborMostu.smer`, `tlumic`, `viskozni`), a v pořadí od nástroje, který úroveň učí: laděný tlumič naladěný na cíl („Pomohl by laděný tlumič na 2,60 Hz: odhad asi 1,2 m/s².“), tlumič z kotvy pod mostem k mostovce, závaží (těžší most; jen kde úroveň závaží má), tužší most. Tužší a těžší most se zkouší se všemi skupinami lidí: v 2-04 tužší most jednomu útvaru ujede a jiný trefí. U mostu s laděným tlumičem rozbor zkusí tlumič přeladěný, těžší a zavěšený tam, kde most kmitá nejvíc, a poradí to, co pomůže („Tlumič by víc pomohl 16 m od levého konce mostovky: odhad asi 1,0 m/s².“). Když nepomůže nic, řekne to. Pod osou je první rada, v bublině všechny.
- Po zkoušce téhož návrhu osa ukazuje naměřenou hodnotu („Zkouška: kmitání 4,15 m/s², mez 2,5: pochodující útvar, krok 2,3 Hz…“) a příčinu z chvíle, kdy most kmital nejvíc; po úpravě mostu zase odhad. Most, který se při zkoušce zřítil, změřené kmitání nemá a osa u něj zůstává u odhadu. Hodnota těsně nad mezí se píše o setinu výš (ne „2,50, mez 2,5“ u mostu, který neprošel).
- V okně užším než 1500 px ustoupily nadpisy lišty („Jízdní řád“, „Frekvence“), aby se věta vešla; má tři řádky, rada je na jejím konci. Jízdní řád, který se nevejde, má pravý okraj do ztracena.
- Průvod má na ose oba rytmy (takt kapely a volný krok davu za ní), skákající dav rytmus skákání i krok, kterým přijde. Most, jehož viskózní tlumič má volný konec, to u osy řekne (rozbor takového mostu nejde spočítat).

**Ladění tlumiče.** Tlumič se ladí na rytmus, který most bez tlumičů rozkmitá nejvíc (`RozborMostu.tlumic.cil`): „Most nejvíc rozkmitá běžecký závod, krok kolem 2,6 Hz: 2,60 Hz. Na ten rytmus tlumič laď.“ a tlačítko „Naladit na rytmus“. Když most budí dvě srovnatelné složky, rozbor zkusí tlumič naladěný na každou a vybere tu, se kterou odhad klesne nejvíc (tlumič zkrotí jen jednu). Budicí frekvence je daná lidmi a tlumič pomáhá nejvíc na frekvenci, na kterou je naladěný: na 32 mostech druhé kontroly výpočtů (5-02 až 5-04) je cíl do 4 % od nejlepšího z deseti zkoušených ladění, ladění na vlastní frekvenci mostu s lidmi je až o 81 % horší a Den Hartogovo ladění je v osmi případech z devíti horší. Nový tlumič se zavěsí rovnou naladěný na cíl, i když ten, který most už má, je naladěný jinak. Tlumič jde ladit od 0,8 do 8 Hz (trojnásobek skákání v 5-04 je 6,6 Hz). Odhad počítá most bez tlumičů a tlumiče k němu připojuje jako odpružené hmoty; stejným výpočtem tak jde zkusit tlumič přeladěný, těžší nebo jinde. Zadání 5-02 a 5-03, ukázka 5-03 a věta nápovědy učí ladit na rytmus.

**Brnknutí a budič.** Brnknutí čte frekvenci ze spektra výchylky brnknutého styčníku a sleduje most šest kmitů jeho první vlastní frekvence (4 až 16 s; visutý most 4-04 kmitá na 0,35 Hz). Most, který se do klidu vrátí bez překmitu (viskózní tlumiče 2-04), frekvenci nemá a hra napíše, že se nerozkmital. Výsledek brnknutí i přelaďování budičem připíše, kolikátá vlastní frekvence z rozboru to je; u mostu s tlumičem řekne, že jde o tvar soustavy s tlumičem a že osa ukazuje most bez něj; u frekvence za koncem osy to, že ji tam zastupuje šipka. Stálý rytmus budiče jde nastavit po celé ose.

**Zkouška: kmitání je vidět a má příčinu.**

- Svislý pohyb celého mostu se při přehrávání kreslí zvětšený proti klidové poloze (2× až 200×; největší průhyb mostu vypadá zhruba jako 2 % rozpětí; u brnknutí je klidem střed kmitání, ne vychýlený začátek). Zvětšení určuje most; závaží laděného tlumiče ho jen omezí, aby nakreslené nevjelo do mostovky. Popisek „pohyb 50×“ v legendě je vypínač, volba se pamatuje a bublina říká, co je vidět teď.
- Zkouška si pamatuje, kdy kmitání poprvé přesáhlo mez úrovně a ve kterém styčníku bylo největší (`KomfortZkousky.prekroceno`, `stycnik`). Při přehrávání to hra v tu chvíli řekne a výsledek ukáže tři sekundy děje poté, ne až na konci osy (2-04: ve 44. sekundě místo v 78.).
- Výsledek jmenuje příčinu: v pruhu „Kmitání 4,78 m/s² (mez 2,5). Příčina: běžci v taktu, dvojnásobek kroku 3,0 Hz.“, v podrobnostech celá věta, jestli se rytmus trefuje do vlastní frekvence mostu, a stejná rada jako u osy. Příčina se čte ze záznamu (`pricinaKmitani`): pro každý rytmus se sečte, kolik kmitání nesou jeho násobky, a jmenuje se ten, který nese aspoň polovinu. Čte se ve chvíli, kdy most mez překročil; když pak kmital nejvíc pod jinou skupinou (2-04: mez překročí útvar 2,0 Hz, nejvíc kmitá pod útvarem 2,3 Hz), řekne výsledek obojí.
- Řádek kmitání v podrobnostech říká frekvenci i u mostu, který prošel. Deník hraní zapisuje ke zkoušce i odhad, který hra při stavbě ukazovala (`kmitaniOdhad`).

**Nápověda po krocích** (`src/hra/napoveda.ts`, `src/data/rysy.ts`, `src/vykres/skica.ts`).

- Tři kroky: princip (věta a skica), materiál (soupis a cena), obrys na výkresu. Hra po třech nezdarech nabízí nápovědu se slovy, že nejdřív prozradí jen princip.
- Věta o principu i skica se skládají z rysů mostu autora: dvanáct nosných soustav (pár prutů nad nebo pod mostovkou, příhrada nad, pod nebo na obou stranách, vzpěry opřené o kotvy ve svazích, příhrada mezi dvěma patry, nosník na pilířích, zavěšený, visutý, zvedací, jen mostovka) a přídavky (pilíře, svary, závaží, laděný a viskózní tlumič, zámek, ztužení křídel, vzpěry nebo věšadlo navíc). Skica kreslí tolik pylonů, kolik most má, a svary tam, kde jsou. `test/rysy.test.ts` hlídá soustavu všech tří mostů každé úrovně, texty v obou jazycích a to, že tlumič referenčních mostů je naladěný na rytmus, jak věta tvrdí.
- Nápověda k medailím: most pro medaili za rozpočet a most pro mistrovskou mají vlastní tři kroky; když nesou stejně jako most pro průchod, věta to řekne. Odemknou se, až hráč úrovní projde.
- Deník: `krok` drží starý význam (1 nápověda otevřená, 2 obrys), nově i `stupen` (1 až 3) a `most`.

**Čitelnost** (návrh 11 a odložené věci z M10).

- Čísla využití: u mostu z mnoha prutů jen šestnáct nejvíc namáhaných a každý prut nad 80 %; při přehrávání se vybírají podle obálky celé zkoušky, takže nepřeskakují z prutu na prut.
- Paleta: nástroje jsou nahoře ve dvou sloupcích, výňatek ze zadání má pět řádků a odkaz „celé zadání…“, v okně nižším než 960 px nemají karty prvků ukázku tloušťky.
- Řádek rad pod výkresem se mění podle nástroje a výběru; závaží a laděný tlumič mají vlastní řádek (kliknutí přidá, neodebírá).
- Závaží: nové začíná na hmotnosti nastavené naposledy, tlačítka − a + jdou držet a se Shiftem krokují po 500 kg (tři závaží po 2 000 kg referenčního mostu 2-03: dřív 57 kliknutí, teď sedm).
- Údaje o vybraných prutech dole v paletě: prvek, délka, cena, u jediného prutu i největší využití z poslední zkoušky.
- Most s lany, jehož mostovka se pod vlastní tíhou liší od výkresu o víc než 10 cm, má při stavbě značku; říká, jestli mostovka visí pod výkresem, nebo ji přetažená lana zvedla nad něj.
- Po zkoušce, při které se něco porušilo, ukazuje stavba i řádek „největší využití“ obálku z doby, kdy byl most celý (`VysledekZkousky.obalkaDoPoruseni`). Most, který povolí v prvních milisekundách, v ní má pruty přetížené už vlastní vahou se skutečným využitím (3-03 „metr vysoká příhrada“: pět prutů nad 100 %, nejvíc 160 %; dřív jeden na 100 % a ostatní 65 až 98 %).
- Lišta úrovně: do 1500 px šířky v ní není název hry, takže se vejde celý název úrovně; popisek „inž.“ má 11 px.

**Testy.** Jednotkové: `test/odhad.test.ts` (poddajnost s těly, činitel špičky, posun frekvence lidmi, odhad proti zkoušce na všech referenčních mostech s lidmi a na mostech z obou kontrol výpočtů včetně různě dlouhých polí, skákání v pískovišti a jednotlivců s fázemi, rada se všemi skupinami, cíl ladění a úpravy tlumiče), `test/kmitani.test.ts` (složky kroku, frekvence z průběhu a ze záznamu, příčina podle rytmů, brnknutí přetlumeného a visutého mostu, obálka, zvětšení), `test/rysy.test.ts`, doplněné `test/cisla.test.ts`. V prohlížeči: `test/e2e/kmitani.e2e.ts` a upravené testy osy, tlumiče, závaží a nápovědy.

### Nezávislé recenze M11 (23. 11. 2026)

Tři recenzenti bez znalosti toho, jak milník vznikal: revize kódu, hraní v prohlížeči (hráč) a kontrola výpočtů (dynamika konstrukcí). Zprávy našly dva vážné okruhy se společnou příčinou a milník se kvůli nim z velké části přepsal.

**Vážné nálezy a co se změnilo.**

- **Osa mlčela a most propadl; osa varovala a most prošel** (hráč, kód, výpočty). V 2-04 propadlo 26 z 26 mostů, u kterých osa nevarovala; žlutou mělo 9 z 15 referenčních mostů, které projdou. Příčina: „frekvence s lidmi“ z rozboru neodpovídala zkoušce (lidé jako tuhá hmota) a závažnost shody neznala počet lidí ani to, jestli jdou v taktu. **Zapracováno:** model lidí v rozboru je stejný jako ve zkoušce a osa ukazuje odhad kmitání proti mezi (viz výše). Tvrzení „rytmus je u vlastní frekvence“ a prahy 8 a 20 % jsou pryč.
- **Rada vedla špatným směrem** („těžší nebo tužší most“ tam, kde těžší kmitání zhorší; „vyšší konstrukce“ tam, kde výš stavět nejde). **Zapracováno:** rada vychází z odhadu pro tužší a těžší most a nabízí jen prostředky úrovně.
- **Naladěný, ale lehký nebo špatně umístěný tlumič: osa klidná, most propadl.** **Zapracováno:** stav „tlumič je naladěný“ je pryč; odhad počítá s tlumičem, jaký je.
- **Zdůvodnění „lineární odhad nejde“ bylo chybné** (výpočty): se správným modelem lidí vychází 0,47 až 1,22násobek zkoušky. **Zapracováno** a dotaženo pro dav, závod, průvod a skákání, které kontrola nezkoušela.

**Střední nálezy.**

- Výsledek jmenoval příčinu, která teprve přijde (číslo z pozdější špičky, výsledek 3 s po prvním překročení). **Zapracováno:** příčina z chvíle překročení, pozdější rytmus zvlášť.
- Příčina byla jediná frekvence (2-02: „9,1 Hz“ bez rytmu, ač 90 % kmitání nesl běh) a v úrovni s více rytmy se připsala nejbližší složce bez ohledu na sílu. **Zapracováno:** energie násobků každého rytmu.
- Brnknutí na přetlumeném mostě hlásilo 0,25 Hz; na lanových mostech čtyři sekundy nestačily. **Zapracováno** (překmit, vrchol uvnitř pásma, délka podle mostu).
- Brnknutí se zvětšeným pohybem se kreslilo proti vychýlenému začátku (konce mostu vyboulené nahoru). **Zapracováno.**
- „Naladit na most“ ladilo hůř než autor a mistrovskému mostu 5-03 vzalo medaili. **Zapracováno:** ladění na rytmus.
- Obálka do prvního porušení podceňovala u mostu, který povolí hned; prut povolený ve stejném kroku neměl 100 %; první povolený měl nulovou veličinu a únosnost. **Zapracováno.**
- Kliknutí na prut při přehrávání po pádu: věta říkala jeden čas, přehrávání skočilo jinam. **Zapracováno** (věta i skok z celé obálky).
- Nápověda, krok Princip, neodpovídala mostu autora u 1-04, 3-04, 2-04 mistrovské, 4-02, 4-03. **Zapracováno** (vzpěry, pylony, svary, přídavky navíc).
- Závaží: řádek rad tvrdil „přidá, nebo odebere“, nastavování bylo po stovkách kliknutí. **Zapracováno.**

**Drobnosti zapracované:** průvěs bez znaménka; text brnknutí o trojúhelníku za koncem osy; čísla využití přeskakující při přehrávání; tlačítko ladění povolené mimo rozsah tlumiče a zašedlé bez vysvětlení; mrtvý klíč slovníku a zastaralé komentáře; háčky kmitání po návratu ke stavbě; bublina vypínače zvětšení stejná v obou stavech; „(+1)“ u věty osy; „běžci“ v zadání proti „pochodující útvar“ u osy (útvar s kadencí běhu se jmenuje „běžci v taktu“); velká písmena v anglickém soupisu nápovědy; věta v pruhu výsledku má bublinu s celým zněním; zvětšení pohybu určovalo závaží tlumiče (mostovka byla vidět na 27 až 48 % zamýšleného průhybu).

**Nezapracováno a proč.**

- **Rezonanční křivka: „nejvyšší špička“ může ležet daleko od kroků** a určuje měřítko. Křivka zůstává surový fyzikální pohled; co z ní pro most plyne, říká odhad vedle osy. Křivka s lidmi je teď nižší a jinde než dřív (těla tlumí), takže obraz je věrnější, ale popisek pořád jmenuje nejvyšší špičku v rozsahu osy.
- **Legenda značek osy pro dotyk** (plná, čárkovaná, tečkovaná čára; který trojúhelník je „s lidmi“): vysvětlení je jen v bublinách. Na telefonu chybí; do M12 s přehledem pojmů.
- **Paleta 4-04 v okně 1280 × 720 a pískoviště v 1440 × 900 se posouvají.** Obsah se nevejde ani po zhuštění; paleta se posouvá kolečkem a tažením. Zůstává.
- **Popisky závaží v obrysu nápovědy 2-03 se překrývají; na telefonu se v 5-02 překrývají popisky zakázané zóny, hladiny a tlumiče.** Drobnosti kreslení, do M12.
- **Hlášení o prutu delším, než prvek dovoluje, zůstává svítit po dalším úspěšném kroku.** Nezkoumal jsem; do M12.
- **Zvětšený pohyb zvětšuje jen svislou složku** (vodorovný pohyb je 2 až 19 % svislého). Popisek mluví o svislém pohybu; zůstává.
- **Síla běhu na ose** (1,571 a 0,667 váhy) je o necelá 2 % větší, než jakou zkouška po oříznutí záporné síly předává, a třetí a čtvrtý násobek běhu (3 % váhy) osa nemá. Odhad ořez od druhého kola recenzí počítá; značky na ose se nemění.
- **`rysy.ts`: `kridel` je počet pístů.** U referenčních mostů je to totéž; věta by se spletla jen u mostu s křídlem bez pístu, a ten v nápovědě není.
- **Hlášení o kmitání na pomalém zařízení** (domněnka recenze kódu: když výpočet doběhne až po okamžiku překročení + 3 s děje, hlášení se nezobrazí): nezkoušeno ani recenzentem, ani mnou.
- **Nezkoušeno recenzenty ani mnou:** Firefox, Safari, skutečný telefon; budič a zvětšení v pískovišti.

### Druhé kolo recenzí M11 (23. 11. 2026)

Milník se po první trojici recenzí z velké části přepsal (odhad kmitání místo shod na ose), a tak přepsanou část prošli znovu dva čerství recenzenti: hráč v prohlížeči (170 mostů, osm úrovní, obě řeči) a kontrola výpočtů a kódu (1 057 mostů zkouškou, z toho 998 bez porušení). Jejich mosty i s výsledky zkoušek jsou teď kalibrační sada, na které se každá úprava odhadu přeměřila.

**Vážné nálezy a co se změnilo.**

- **Skákající dav v pískovišti se neodhadoval** (položka nemá kadenci, zkouška bere výchozí 2,2 Hz): 19 z 19 mostů „klid“, zkouška 2,7 až 6,2 m/s². **Zapracováno**; i tlumič se tam teď ladí na skákání.
- **Rada „tužší / těžší“ se počítala jen pro dnes nejhorší skupinu**: v 2-04 odhad se všemi skupinami nepotvrdil 45 z 92 rad a po radě „tužší“ kmitání při přesně té změně vzrostlo o 44 %. **Zapracováno**: obměny se počítají se všemi skupinami.
- **Osm pevných míst skupiny na mostě bylo málo**: u mostovky s různě dlouhými poli odhad klesl až na polovinu a v 2-02 propadlo 23 z 60 mostů, kterým hra řekla „klid“. **Zapracováno** (jemná místa po celé cestě).
- **Rady, které nejdou postavit nebo nikam nevedou** (hráč): „tužší“ tam, kde výš stavět nejde, „těžší“ bez závaží v paletě, „lehký tlumič: těžší závaží nebo další tlumič“ u tlumiče 1000 kg u opěry, kde chybí poloha. **Zapracováno**: rady jsou další odhady (tlumič nový, přeladěný, těžší, jinde; tlumič do kotvy; závaží; tužší most), řadí se podle nástrojů úrovně a nepodložené věty („na {f} Hz by pomohl víc“, „je lehký“) jsou pryč.
- **Po zkoušce, při které se most zřítil, osa zezelenala s „kmitání 0,00 m/s²“.** **Zapracováno.**
- **Věta u osy se v okně 1280 px uřízla přesně u rady.** **Zapracováno** (tři řádky, kratší věty rad).

**Střední nálezy.**

- **„Nad mezí“, a most projde** (2-01: běžec sám dá 3,86, s chodci, kteří jsou na mostě s ním, 1,86). **Zapracováno**: lidé všech položek, kteří jsou na mostě zároveň.
- **Jednotlivci se stejnou kadencí** (odhad sčítal výkony, zkouška má fáze dané násadou; poměr 0,34 až 1,34). **Zapracováno**: rozbor dostává násadu zkoušky (60 chodců: 0,83 až 1,23).
- **Činitel špičky o pětinu vysoko u širokého pásma** (rázy rychlejší než sekunda měření vyhladí) a **5-03 o pětinu nízko** (takt kapely a dav za ní se sčítaly jen po čtvercích). **Zapracováno** obojí tím, že odhad sčítá a průměruje jako měření; 5-03 s tlumičem vedle rytmu zůstává o pětinu níž.
- **Prahy a test**: tvrzení „0,66 až 1,25“ platilo jen na autorových mostech a test hlídal 0,6 až 1,35 s prahy opsanými z obrazovky. **Zapracováno**: prahy `ODHAD_U_MEZE` žijí v `odhad.ts`, test je bere odtud a hlídá 0,72 až 1,3; přesnost je změřená na cizích mostech (tabulka výš).
- **Příčina kmitání v pískovišti**: pásmo davu pokryje i rytmus útvaru vedle a při stejných podílech vyhrál dav. **Zapracováno** (při shodě ten, kdo jde jedním rytmem).
- **Na ose chyběl krok davu za kapelou**, o kterém věta mluvila. **Zapracováno.**
- **Viskózní tlumič s volným koncem**: osa „most zatím nemá vlastní kmitání“, zkouška 10,9 m/s². **Zapracováno** (osa řekne, že tlumič má volný konec).
- **Ukázka 5-01** tvrdila „těžší most kmitá pomaleji“, ač most nad kmitočtem těla lidé zrychlí. **Zapracováno** (text).
- **Výkon**: vlastní tvary mostu se hledaly třikrát až čtyřikrát a rada tvořila třetinu času. **Zapracováno**: čtrnáct tvarů se hledá jednou, obměny se počítají v hrubých místech a jen u mostu aspoň na 60 % meze.

**Drobnosti zapracované:** „Kmitání 2,50 m/s² (mez 2,5)“ u mostu, který neprošel; „Nejvyšší špička s lidmi: 0,00 při 0,00 Hz“; „z pylonů“ u jediného pylonu (4-03); tlumič laditelný jen do 6 Hz; nový tlumič kopíroval rozladění starého; překlep „lad.“; anglické „Runners in step (4) in step at 3.0 Hz“; zdvojený řádek s mrtvým háčkem `data-shoda`; komentáře, které neplatily (poměr obráceně, „desítky milisekund“, příčina násobku 0,85); bublina osy říká, čí je složka, když je s tou skupinou na mostě někdo další.

**Nezapracováno a proč.**

- **Dav v rezonanci (5-01): „nad mezí“, a most projde u 3 ze 17.** Výsledek zkoušky tam závisí na násadě víc než na mostě (0,49 až 0,97 m/s² pro tentýž most); odhad ustáleného stavu to nemůže trefit a prahy rozšiřovat nemá smysl. Hráč dostane „rozhodne zkouška“ nebo „nad mezí“ a zkouška ho opraví.
- **„U meze, rozhodne zkouška“ je časté** (v kalibrační sadě 223 z 1003 mostů; sada je ale stavěná k prahům). Pásmo 75 až 125 % zůstává: s 80 % by hra řekla „klid“ referenčnímu mostu 5-03, který má propadnout.
- **Odhad nad mezí roste lineárně, zkouška ne** (5-04: odhad 17, zkouška 5,5 m/s²). Verdikt je stejný; číslo říká, jak daleko je most od klidu, ne co zkouška naměří. Zůstává.
- **Řada jednotlivých běžců za sebou a závod** mají kalibrační násobky (1,2 a 0,85); příčina prvního je změřená ve spektru, druhého jen pravděpodobná. Odvozený model přechodového děje by byl další milník.
- **Brnknutí**: tvar pod 0,3 Hz a rychlý most se středním útlumem dostanou „nerozkmital se“, i když překmitnou o pár procent. Skutečný most pod 0,3 Hz recenzent nepostavil; zůstává.
- **Rezonanční křivka**: měřítko na 5-03 určuje špička u 5,5 Hz daleko od kroků; křivka prázdného mostu má vrchol o 1 až 28 % jinde než zkouška, protože útlum konstrukce se bere průměrem přes prvky. Křivka zůstává surový pohled; co z ní plyne, říká odhad.
- **Závaží na styčníku s podporou stojí peníze a nic nedělá; brnknutí nahoru s „0,0 kN“ nic neudělá** a hra k tomu mlčí. Do M12 (hlášení při stavbě).
- **Jízdní řád na liště v okně 1280 px** má 200 px a dá se jen posouvat; celý je v zadání. Zůstává.
- **`radaKeKmitani` a `cilLadeniSPopisem` jsou uvnitř obrazovky úrovně** a bez prohlížeče je otestovat nejde; čísla, ze kterých skládají věty, testuje `test/odhad.test.ts`, věty `test/e2e/kmitani.e2e.ts`.
- **Nezkoušeno recenzenty ani mnou:** Firefox, Safari, skutečný telefon.

## M10 — výsledek

Pád a výsledek: první milník po nezávislé recenzi hry (návrhy 1, 2, 5, 12 a 16 z `docs/RECENZE.md`) a přání zadavatele mít při pádu „bullet time“ s přiblížením. Verze hry 0.15.0; fyzika se nezměnila (verze 8, otisky regresní sady stejné).

**Zpomalený záběr na první poruchu** (`src/hra/rezie.ts`, `src/vykres/zaber.ts`).

- Zkouška je spočítaná dřív, než ji hráč vidí, takže přehrávání předem ví, kdy a kde most poprvé povolí. Třetinu sekundy před tím se čas plynule zpomalí na desetinu a pohled najede na to místo (nejvýš čtyřnásobné přiblížení; dlouhý prut se nepřibližuje natěsno, ať je vidět i mostovka) a sleduje ho, jak padá; po zlomu se nejdřív vrátí čas, pak pohled. Celý záběr trvá asi pět sekund skutečného času.
- V záběru okolí ztmavne, místo je v zaměřovacím kroužku, povolený prut je čárkovaně vidět i přes vozidla a popisek říká, co se stalo („První porušení · prut 5 · vzpěr · 100 %“). Nad výkresem je věta bez čísel, zato s radou („…Byl stlačený a vybočil do strany… Zkrať ho dalším styčníkem, dej silnější prvek, nebo udělej příhradu vyšší“).
- Záběr patří první poruše: porušení prutu, sjetí z posuvné podpory, nárazu lodi do prutu, pádu někoho z mostu, kterému nic neprasklo, a u mostu, který se skládá vlastní vahou, místu, kde se propadá. Pokusy (brnknutí, budič) záběr nemají, zkouška do zlomu ano.
- Hráči nic nevnucuje: tlačítko na časové ose („Zpomalení: zap/vyp“) ho vypne a volba se pamatuje, a co povolilo, řekne věta nad výkresem i tak; Esc nebo kliknutí ho přeskočí (další Esc se teprve vrací ke stavbě); kdo skočí po časové ose, krokuje nebo dá Na konec, záběr nedostane; kdo během záběru pohne pohledem, toho záběr dál nevede. Stejné porušení podruhé za sebou dostane jen krátký záběr (poloviční časy, zpomalení na čtvrtinu). Při omezených animacích v systému se zpomalí jen čas.
- Zvolená rychlost přehrávání se nemění. Při pomalém přehrávání (¼×, ⅒×) se časy záběru úměrně zkrátí, při rychlém ho snímek nepřeskočí. Tlačítko ve výsledku přehraje porušení znovu, i když je záběr vypnutý.
- Efekty pádu (`src/zkouska/efekty.ts`, `src/vykres/efekty.ts`): trosky v místě zlomu, šplouchnutí toho, co dopadlo do vody (i auta), a lidé se při pádu převrátí, místo aby stáli vzpřímeně na dně. Všechno se počítá z času děje a ze záznamu, takže krokování i přehrání dávají totéž.

**Kontrola stability při stavbě a věta o složení** (`src/zkouska/slozeni.ts`).

- Most bez klidové polohy dostal dřív vždy stejnou větu („nemá pod vlastní tíhou klidovou polohu…“). Teď hra určí, jestli se opravdu složí, kde a proč: nechá most sekundu děje padat a měří, o kolik klesly styčníky mostovky. Složení je propad o metr (nebo o 15 cm, když mezitím něco povolilo nebo sjelo z podpory); místo je styčník mostovky, který klesl nejvíc. Tři důvody: styčník mostovky nic nedrží; zlomí se tu jako v kloubu, chybí trojúhelník; most není ukotvený na obou březích.
- „Nemá klidovou polohu“ ještě není pád: řetěz mostovky mezi dvěma pevnými podporami (7-02, 7-04) se prověsí o pár decimetrů a drží, most na dvou posuvných ložiskách (3-04) sjede až pod provozem a volně visící prut se jen rozkýve. O těch hra neříká, že se složí; volný prut označí poznámkou „Tenhle prut nic nedrží“ a ve výsledku ho zmíní i u mostu, který prošel.
- **Při stavbě:** rozbor v pomocném vlákně teď běží v každé úrovni (dřív jen s osou frekvencí nebo lany) a jakmile mostovka vede od břehu k břehu, výkres označí místo čárkovaným kroužkem s popiskem „Tady se most složí“ a důvodem. Dokud mostovka nevede přes celé údolí, značka není: hráč teprve staví.
- **Ve výsledku:** věta říká, co nedrží, a radí, co s tím; radí jen to, co úroveň dovoluje (vzpěra a zavěšení vždy, svar, lano a pilíř jen tam, kde jsou). Věta o prvním porušení se u složeného mostu neukazuje: sjetí z podpory nebo zlom prutu je tam následek.
- Most, kterému se pod vlastní tíhou hned vzepře nebo rozdrtí prut (3-02 „dvanáctimetrový horní pás“, 3-04 „příhrada bez pilíře“), se neskládá: do první poruchy se pohne o milimetry a příčinu řekne věta o prvním porušení. Ze 38 referenčních mostů kampaně bez klidové polohy hra hlásí složení u 34; zbylé čtyři jsou právě 3-02, 3-04, 7-02 a 7-04.

**Výsledek zkoušky** (`index.html`, `src/styly.css`, `ukazVysledek` v `src/hra/uroven.ts`).

- Výsledek je pruh nahoře přes šířku výkresu: verdikt, jedna věta (po prohře i příčina: „Jako první povolil prut 5 (označený na výkresu): vzpěr.“ nebo „Složil se vlastní vahou: styčník mostovky nic nedrží.“), tři medaile s názvy a hlavní tlačítka. Po výhře je hlavní Další úroveň, po prohře Upravit most. Dřív okno zakrývalo pravou polovinu mostu a výhra s prohrou se lišily jen nadpisem.
- Do rohu výkresu nad popisové pole padne razítko **SCHVÁLENO** (zelené) nebo **ZAMÍTNUTO** (červené) s číslem listu a datem; nad koncem mostu zprůhlední. Pokusy razítko nemají.
- Když most neprojde kvůli poruše, pruh přijde dvě sekundy děje po ní (po doběhnutí záběru), ne až na konci časové osy: u referenčních pádů to dřív znamenalo čekat 10 až 38 sekund nad troskami. Zkoušky bez poruchy (kmitání, loď, most, který se nezvedl) a ty, které projdou, ukazují výsledek na konci.
- Čísla (cena, využití, kmitání, porušení), podmínky medailí, výzvy, celá věta o prvním porušení s čísly a radou a tlačítka Nahlásit chybu a Napiš nám jsou v podrobnostech na tlačítko. Na telefonu se podrobnosti při návratu v čase zavřou, v širokém okně zůstávají.
- Po návratu ke stavbě zůstane na výkresu značka „Tady to povolilo první“ s číslem prutu a způsobem, dokud hráč most nezmění.
- Analytický panel a hlášení nad výkresem, které leží taky nahoře, se pod pruh posunou.

**Úklid vývojářských položek** (návrh 5).

- Zkušebna není v liště přehledu, ale jako odkaz „Zkušebna výpočtu“ v patičce. „Diagnostika“ se jmenuje „Nahlásit chybu“ a je v podrobnostech výsledku.
- Otisk zkoušky ve výsledku, verze fyziky v popisovém poli a otisk sestavení u verze (v popisovém poli i v patičce přehledu) nejsou vidět: jsou v hlášení chyby a v bublině; v popisovém poli je místo verze fyziky počet prutů. Zaškrtávátko „Odemknout všechny úrovně“ se ukáže jen s `?vyvoj=1` v adrese, nebo když už je zapnuté.
- Oznámení o záznamu hraní je v přehledu až pod řádkem s postupem a je drobnější; v paletě úrovně je pod nástroji, ne nad nimi.

**Drobné chyby z recenze** (návrh 12) a z hraní.

- Po načtení mostu z okna Import má pozornost výkres: mezerník spustí zkoušku (dřív znovu otevřel Import). Chyba importu už neukazuje vnitřní „navrh:“.
- Zkouška do zlomu se počítá do výzvy i po návratu do úrovně: hra si pamatuje otisky několika posledních mostů, které úrovní prošly, s verzí fyziky a s otiskem úrovně (po přeladění úrovně starý průchod neplatí).
- Rozdíl proti minulému pokusu se počítá ze zobrazených hodnot: 43 % → 44 % je „+1 %“ (dřív „+2 %“ ze zaokrouhlení přesného rozdílu).
- Dlouhý tah mostovky nebo pilíře se dělí na co nejmíň dílů: 5 m čtyřmetrové mostovky jsou díly 3 + 2 m (dřív pět metrových), 7 m jsou 4 + 3 m.
- Kde na trase chybí mostovka, řekne hra hned při spuštění zkoušky („Na trase od 4 m do 8 m chybí mostovka…“), ne až ve výsledku.
- „Přešli všichni“ u samých chodců, „Přejeli všichni“ u samých vozidel. První porušení se všude jmenuje stejně („povolil“).

**Ověření:** 1 140 testů jednotek a 249 testů v prohlížeči (Chromium), obojí po zapracování recenzí. Firefox, Safari a skutečný telefon se dál nezkoušely.

### Nezávislé recenze M10 (23. 11. 2026)

Tři čerství recenzenti bez znalosti mých závěrů: recenze kódu, hraní očima nováčka v prohlížeči (stovka zkoušek v 15 úrovních, okno, telefon, angličtina) a nezávislá kontrola posudku stability (vlastní kinematický výpočet, 107 umělých mostů a všechny referenční).

**Zapracováno z kontroly výpočtu**

- **Hra říkala „most se složí“ i o mostech, které stojí.** První verze brala za složení každý most, kterému zkouška nenašla klidovou polohu a který byl mechanismus při nepatrném zatížení: tedy i most s volným prutem (pak dostal SCHVÁLENO), tažený pás ze dvou kusů v přímce, řetěz mostovky mezi pevnými podporami (referenční pády 7-02 a 7-04 „jen mostovka“) a příhradu na dvou posuvných ložiskách (3-04). Pravidlo je přepsané na skutečný propad mostovky (viz výše); `jeMechanismus` zmizel i s prahem, který u lan nedával smysl, a s výpočtem v hlavním vlákně.
- **Místo:** značka patřila styčníku, který se nejvíc hýbal, takže u napůl postavených krokví mířila na vrchol hotového trojúhelníku místo na styčník mostovky, který se propadl. Teď je to vždy styčník mostovky s největším poklesem.
- **Důvod „drží jen jedna podpora“** vyšel i u mostu se závažím na podpoře (stavba značí takový styčník jinak): podpory se počítají z kotev úrovně.
- **Věty:** „neunesl ani vlastní váhu“ a „ještě pod vlastní vahou“ jen při poruše v první půlsekundě; věta o chybějícím trojúhelníku už nemluví o čtyřúhelníku, který tam být nemusí; rada nezmiňuje trámy v ocelových úrovních a nabízí svar, lano a pilíř tam, kde je úroveň má.
- Test `test/slozeni.test.ts` už nepravdu nevyžaduje (dřív chtěl u 7-02 a 7-04 složení) a nemá podmíněné kontroly.

**Zapracováno z recenze kódu**

- Návrat ke stavbě během záběru nechával pohled přiblížený (zkouška se zahodila dřív, než se záběr zrušil).
- Hlášení nad výkresem leželo celé pod pruhem výsledku; na telefonu pod ním ležel i začátek analytického panelu; posun se nepřepočítal po změně šířky okna.
- Tlačítko „Přehrát porušení“ u brnknutí nic nepřehrálo a posunulo čas na nulu: u pokusů se nenabízí a čas se mění, až když je co přehrát. Brnknutí do mostu, který se složí, to v pruhu řekne.
- Skok v čase z podrobností výsledku je zavíral, takže seznam porušení nešel proklikat (v širokém okně teď zůstávají).
- Změna pohledu před začátkem záběru vypínala přiblížení jen někdy; změna velikosti okna během záběru vracela starý pohled.
- Při ⅒× trval záběr čtvrt minuty a při 4× ho mohl snímek přeskočit.
- Po neúspěchu v už projité úrovni nebylo hlavní žádné tlačítko; razítko překrývalo konec mostu (4-03, 7-04).
- `zobrazenyRozdil` hádal krok zaokrouhlení a na hranici se spletl (0 % → 60 % vyšlo „+59 %“): krok se předává.
- Otisk prošlého mostu nenesl podobu úrovně; důvod složení chyběl v deníku hraní; `tsconfig.jadro.json` nehlídal nové moduly bez prohlížeče.
- Testy, které nemohly selhat: vypnutý záběr se kontroloval dřív, než k porušení došlo; „kdo si čas posouvá sám“ zkoušel jen Na konec; brnknutí s porušením nezkoušel nikdo.

**Zapracováno z hraní**

- Věta o přetížení byla žargon bez rady („vzpěr, tlak 81,7 kN při únosnosti 92,2 kN; s ostatním namáháním dohromady 100 %“): nad výkresem je teď krátká věta s radou podle způsobu porušení, čísla zůstala v podrobnostech.
- Čísla prutů na výkresu nejsou: prut, o kterém pruh mluví, je označený, a po návratu ke stavbě zůstane značka, kde to povolilo první.
- Verdikt přicházel až na konci časové osy (10 až 38 s po pádu).
- Záběr byl napotřetí otravný a vypínač se jmenoval jako akce („Zpomalit pád“); s vypnutým záběrem zmizela i věta o příčině; na telefonu stálo „Esc nebo kliknutí“ a popisek přetekl okraj.
- Kroužek záběru zůstával stát a most pod ním odpadl; u dlouhého pilíře byl výřez tak těsný, že nebyla vidět mostovka; auto zakrývalo praskající prut.
- Pády bez prasklého prutu neměly záběr ani větu (teď záběr na první pád a věta o mezeře hned při spuštění).
- Pruh u nárazu lodi odkazoval na řádek schovaný v podrobnostech; věta o prvním porušení byla v podrobnostech až dole; po nárazu lodi chybělo tlačítko přehrání.

**Nezapracováno a proč**

- **Kmitání bez dramatu** (2-02, 5-02: všichni přejdou, verdikt „rozkmital se“ přijde až na konci a číslo je v podrobnostech) a **zvětšený pohyb při zkoušce**: patří do M11 (sjednocení nástrojů kmitání).
- **Příčiny v kapitole 7** (věta „buď píst přetlačil, nebo ho nic nedrží“ místo „pravé křídlo nemá píst“ nebo „nesvařený styčník“; křídlo se složí při zvedání a záběr přijde až na náraz lodi): chce posudek pohyblivého mostu, který zatím není; do M12 s přeladěním úrovní.
- **Co hra ví před zkouškou a neřekne** (nedopnutá lana s mostovkou 0,8 m pod výkresem; visutý most bez závěsu, kterému ustálení najde „klid“ s průvěsem 2,7 m): do M11 k nápovědě při stavbě.
- **Kývání volného prutu se počítá do kmitání mostovky** (most s volným prutem pak neprojde pro „kmitání 7,7 m/s²“): je to pravdivý otřes mostovky od prutu, který do ní škube; měnit hodnocení by byla změna fyziky. Hra teď aspoň řekne, který prut to je.
- **Výkon záběru bez grafické karty** (plátno 3840 × 2160 v bezhlavém prohlížeči: 30 až 50 ms na snímek kvůli přechodu přes celé plátno a spodní vrstvě kreslené při pohybu pohledu): na 1280 × 720 pokles není a s grafickou kartou je výplň levná. Zkoušel jsem ztmavení prvkem stránky, ale ztmavilo by i popisek záběru; nechávám, dokud se neukáže na skutečném zařízení.
- **Obálka a „největší využití“ po pádu** počítají i s tím, co se dělo, když už most padal (šest červených prutů po návratu ke stavbě): značka prvního porušení říká, který byl první; zbytek do M11 (čitelnost).
- **Vypínač záběru při stavbě:** je jen na časové ose; popisek záběru teď říká, kde se vypíná.
- **Slovník pojmů** („vzpěr“, „plastický kloub“, „plavební profil“), **dlouhá zadání**, **„stupně výzev 0 z 252“** v přehledu, **oznámení o záznamu** jako první text hry, **Export/Import jako JSON** v paletě: M12 a M13.
- **Oříznutý název úrovně a jízdní řád**, **„inž.“ písmem 9 px**: M11 (čitelnost).

## M8 — výsledek

Doladění: angličtina, dotykové ovládání a telefon, plynulost přehrávání, drobnosti odložené z recenzí M5 až M7 a oprava fyziky z kontroly výpočtů M7. Verze hry 0.14.0, verze fyziky 8, formát uloženého postupu 3.

**Angličtina** (`src/ui/slovnik-en.ts`, `src/ui/jazyk.ts`, `src/ui/formaty.ts`).

- Druhý slovník se stejnými klíči (866 textů) a anglické názvy všech úrovní; test hlídá, že žádný klíč nechybí, že texty doplňují stejné hodnoty a že v angličtině nezůstala česká věta.
- Jazyk se bere z adresy (`?jazyk=en`), z uložené volby, jinak z jazyka prohlížeče (čeština a slovenština česky, ostatní anglicky). Přepínač je v liště přehledu; přepnutí stránku načte znovu.
- Čísla, částky, procenta a data se píšou podle jazyka (anglicky desetinná tečka, čárka mezi tisíci, „23 Nov 2026“). Měna zůstává Kč.
- `test/e2e/jazyk.e2e.ts` projde v angličtině přehled, zadání, stavbu, nápovědu, výsledek úspěšné i neúspěšné zkoušky, analýzu, pohyblivý most se zkouškou do zlomu, zkušebnu a pískoviště a hledá viditelný text s českým písmenem.

**Dotyk a úzké okno** (`src/vykres/ovladani.ts`, konec `src/styly.css`).

- Jeden prst kreslí a vybírá jako levé tlačítko, dva prsty výkres posouvají a zvětšují; druhý prst rozdělaný tah zruší a zbylý prst po gestu nic nekreslí. Stisk prstu se ohlásí až po 140 ms nebo po pohybu o 8 px, aby první prst gesta nic nenakreslil ani nespustil.
- Do 1100 px šířky lišta úrovně nemá název hry a ovládání přehrávání se láme (dřív táhlo času uteklo za okraj), do 900 px mizí pruh rozpočtu a tlačítka zoomu, do 700 px (telefon na výšku) se obrazovka skládá pod sebe: výkres, časová osa a paleta dole ve dvou sloupcích; při zkoušce paleta ustoupí. Na dotykových zařízeních mají tlačítka větší plochu.
- `test/e2e/dotyk.e2e.ts` posílá prohlížeči skutečné dotyky (ladicí protokol): kreslení prstem, zvětšení a posun dvěma prsty, zrušení tahu, ťuknutí, telefon 390 × 844 a okno 1000 × 700 (nic nepřetéká, tlačítka a táhlo času jsou v okně).

**Plynulost** (kritérium milníku: největší úroveň drží 60 snímků za sekundu).

- Skript hry potřebuje na snímek při přehrávání 1 až 2 ms (95. percentil pod 4 ms) i na největším mostě kampaně (5-01, 93 prutů) a v největším davu (5-04).
- Spodní vrstva výkresu (rastr, voda, terén se šrafami, zóny) se při přehrávání kreslí jednou a pak jen přenáší (`UlozenaVrstva`). V kontejneru bez grafické karty to na plátně 3840 × 2160 zvedlo přehrávání z 15 na 60 snímků za sekundu; na 1280 × 720 zmizely občasné dlouhé snímky.
- `test/e2e/snimky.e2e.ts` to měří (čísla ukládá do `snimky.json`) a hlídá, že uložená vrstva vypadá na pixel stejně jako kreslená přímo.

**Odložené drobnosti z recenzí**

- Pohyblivé mosty: pevné kotvy mají popisek podle úlohy („čep křídla“, „kotva pro píst“).
- Časová osa: ukazatel u značky ukáže bublinu s časem a popisem (výjezd, porušení prutu, pád, zvedání mostu, loď).
- Zadání: medaile jsou nahoře v pravém sloupci (byly pod okrajem okna).
- Chyba importu mostu v angličtině říká jen, že text není most (věty kontroly dat jsou jen česky); most z novější verze hry má vlastní větu v obou jazycích.
- Stránka správce nakreslí i most z pískoviště: údolí odhadne z mostu (rozpětí podle mostovky, hloubka podle nejnižšího styčníku), protože nastavení hráče deník nenese; odkaz vede do pískoviště.

**Fyzika (verze 8)**, podle nezávislé kontroly výpočtů M7:

- Plastický moment tlačeného průřezu se krátí únosností v tlaku (dřív v tahu, takže tlačená ocelobetonová mostovka byla v ohybu slabší než tažená, opak toho, co hra učí).
- Vzpěrná délka se bere přes řetěz prutů v přímce spojených svarem, mezi místy, kde ho něco opravdu drží proti vybočení (dřív stačil svar uprostřed tlačeného prutu a jeho únosnost byla až dvojnásobná). Co řetěz drží a co ne, je v „Nezávislé recenze M8“.
- Zkouška do zlomu čeká se zátěží, dokud se otevírá plastický kloub: ocelobetonové pole 6 m dává 451,6 až 451,7 kN/m při zatěžování 4× až 64× rychlejším i pomalejším (ručně 451,8). Zkoušku ukončují hodiny zátěže, ne čas děje.
- Referenční mosty, mosty, které mají spadnout, i ukázky dopadají v běžných zkouškách stejně (vyhratelnost beze změny); změnily se únosnosti při zkoušce do zlomu (`npm run vyzvy`).

**Ověření:** 1 082 testů jednotek a 221 testů v prohlížeči (Chromium), obojí po zapracování recenzí. Firefox a Safari se dál nezkoušely; skutečný telefon taky ne (jen emulace mobilního zobrazení v Chromiu).

### Nezávislé recenze M8 (23. 11. 2026)

Tři čerství agenti bez znalosti mých závěrů: recenze kódu, hraní v angličtině a na emulovaném telefonu a tabletu (372 snímků) a nezávislá kontrola fyziky (vlastní rovinný řešič v Pythonu s velkými posuny a plastickými klouby). Kontrola fyziky potvrdila opravu plastického momentu: 20 případů (prosté, vetknuté a spojité nosníky, rámy, věšadla, vzpínadla) sedí na její výpočet do 2 %, většina do 0,3 %; všech 84 referenčních mostů má v běžné zkoušce otisk bitově stejný jako před M8 a všech 28 hodnot v `zlomy.json` přeměřila se shodou.

**Zapracováno**

- *Vzpěrná délka šla obejít* (fyzika, vysoká závažnost; recenze kódu totéž). Řetěz prutů ukončil jakýkoli třetí prut ve styčníku: metrový pahýl do vzduchu, tlumič nebo jedno lano zvedly únosnost sloupu o 45 až 123 %. Teď styčník řetězu drží jen podpora, která brání pohybu napříč, nosník, od jehož druhého konce se po nosnících dojde k podpoře mimo řetěz nebo k oběma koncům řetězu (vzpěra, diagonála, sloupek vzpínadla), a lana jen tehdy, když táhnou na obě strany. Pahýl (i dvojitý), tlumič, pružina, píst, jediné lano a trojúhelník přistavěný jen k řetězu ho nedrží. Referenční mosty se nezměnily (vyhratelnost i `zlomy.json` stejné), změnil se jeden otisk mostu, který má spadnout.
- *Zkouška do zlomu končila podle času děje* (fyzika, střední; recenze kódu totéž). Hodiny zátěže po zplastizování většinu času stojí, a tak silný tvárný most skončil v 60. sekundě děje jako „vydržel“ s menší zátěží, než unese. Teď zkoušku ukončují hodiny zátěže; čas děje má jen pojistku 180 s a výsledek pak poctivě říká, že most nepovolil, ale zkouška na něj nenaložila všechno. Test: ocelobetonové pole, kterému zátěž doroste k mezi těsně před koncem, se zlomí v 61. sekundě děje při statické mezi.
- *Rezerva mistrovského mostu 4-04* klesla prodloužením vzpěrné délky pylonu na 0,8 %: limit medaile je 57 % místo 56 % (mistrovský most 55,6 %, most pro průchod 57,9 %).
- *Telefon na výšku* (hraní, tři chyby, které hráče zastavily). Popis osy frekvencí roztáhl stránku na 535 až 615 px: okno zadání ujelo mimo obrazovku a stránka šla odtáhnout prstem. Teď se jízdní řád a osa frekvencí vejdou (do 1100 px na vlastních řádcích), `.hra` má pojistku proti přetečení a stažení prstů mimo výkres nezvětší stránku. Výkresu zbývalo 191 px výšky, teď 345 px: lišta má dva řádky, nadpisy osy na telefonu nejsou, analýza začíná zavřená. Zpět a Smazat jsou i v liště, cíle pro prst mají 44 px, návod na první úrovni mluví o prstech.
- *Výsledek zakrýval most i analýzu*: jde sbalit do řádku s verdiktem. Na telefonu se sbalí sám, když se hráč vrátí v čase nebo ťukne na odkaz ve výsledku, a všude tam, kde by ležel přes právě otevřený analytický panel; na konci děje se rozbalí. V širokém okně při posunu v čase zůstává (jeho tlačítka mají být po ruce).
- *Panel zámku zakrýval panel svaru* (oba se lepily na stejné místo): nastavení drží u spodku palety jeden společný obal.
- *Bublina časové osy*: stejné řádky se slučují, pády řad davu se sčítají („z mostu padá 12 lidí“), výjezdy se píšou jako v jízdním řádu („vyráží: útvar 24 lidí“), most bez pístu nehlásí zvedání, text se zalamuje a drží v okně, pojem je stejný jako ve výsledku (posuvná podpora). Ukáže se i nad čárkami výjezdů a po ťuknutí prstem (zůstane 3 s).
- *Dotyk*: nástroj, který stiskem hned jedná (svar, zámek, závaží, budič, výběr prutu při zkoušce), čeká na zvednutí prstu; druhý prst položený po prodlevě už nic nepřepne (test s 320 ms).
- *Angličtina*: chyba importu bez české cesty, titulek zkušebny, odkazy na české stránky označené „(Czech only)“, procenta bez mezery i v legendě, tisíce oddělené i v číslech s desetinnými místy, `<noscript>` v obou jazycích, 30 formulací podle tabulky testera (například „Edit bridge“ všude stejně, „cylinder“ místo „piston“, „gold at 31,100 Kč or less“). Česky „Na druhý břeh se dostalo 0 z 3“ místo „Přejelo 0 z 3“ u chodců.
- *Jazyk bez paměti prohlížeče* nešel přepnout: volbu teď nese adresa a odkazy ji předávají dál. Deník hraní zapisuje jazyk hry („en/de-DE“) a přepnutí jazyka.
- *Rekord únosnosti na korunu přežil změnu fyziky* (prahy se přeměřily, rekord ne): formát uložení 3 si u rekordu pamatuje verzi fyziky a rekord změřený jinou verzí neplatí; hráč se to dozví u výzvy.
- *Drobnosti*: popisky „mělká/hluboká kotva pro píst“, jednotky v nadpisech grafů malými písmeny, plný text položky jízdního řádu v bublině a posun řádu kolečkem, tlačítko Přehrát/Pauza drží šířku, dvojice tlačítek v úzké paletě nepřetékají, uložená vrstva výkresu má v klíči hustotu pixelů a po zkoušce se uvolní.

**Nezapracováno, a proč**

- *Posudek ukazuje u tlačeného tvárného prutu přes 100 % dřív, než vznikne kloub* (fyzika, nízká): posudek násobí moment, který už druhý řád obsahuje. Je to na bezpečné straně a únosnost je správně (rozhoduje kloub); změna posudku by pohnula využitím všech ocelových mostů a limity mistrovských medailí by se musely ladit znovu. Zapsáno jako známá nepřesnost zobrazení.
- *Imperfekce tlačených prutů a kritická síla z vlastního čísla celé konstrukce* (fyzika, doporučení): pravidlo vzpěrné délky zůstává pravidlem podle grafu. Trojúhelník přistavěný k půlce sloupu se nepočítá vůbec, ačkoli sloup ve skutečnosti asi o dvě třetiny zpevní; je to opatrná strana.
- *Rezervy 6-03* (průchod 98,5 %, rozpočet 98,7 % využití): mosty procházejí a výpočet je bitově opakovatelný; přestavba referenčních mostů kvůli rezervě se nedělala.
- *Zkouška do zlomu trvá u tvárných mostů až dvakrát déle* (6-04: 18 → 34 s): zrychlené přehrávání úseku se stojícími hodinami se nedělalo.
- *Číslo se v zadání může odtrhnout od jednotky* („nejvýš 1,6 / m/s²“): v paletě opraveno, v textech zadání ne; nezlomitelné mezery ve všech větách by změnily asi 200 očekávání v testech.
- *Tři různé „rozpočty“ v zadání, pořadí oddílů zadání, drobné popisky při velkém oddálení na telefonu* (hraní): ponecháno.
- *Skutečný telefon a tablet, Firefox, Safari*: nezkoušeno, jen emulace v Chromiu.

## M7 — výsledek

Herní režimy: výzvy o efektivitu se zkouškou do zlomu, sandbox, nápověda a dokončení kampaně. Verze hry 0.13.0, verze fyziky 7 (výsledky dosavadních zkoušek se nemění), formát uloženého postupu 2.

**Zkouška do zlomu** (`src/zkouska/zlom.ts`, `VstupZkousky.zlom`). Místo provozu se na mostovku všech tras rovnoměrně přikládá zátěž, dokud se neporuší první prut, most nesjede z podpory nebo nepovolí píst; pak děj tři sekundy dobíhá.

- Zatížení roste s třetí mocninou času (20 N/m za s³): po 10 s leží na metru mostovky 20 kN, po 20 s 160 kN, po 30 s 540 kN. Stejná zkouška tak změří dřevěnou lávku i železniční viadukt; referenční mosty kampaně se lámou mezi 5. a 27. sekundou. Po 60 s zátěž neroste (most „unesl všechno“).
- Zátěž jsou stejné síly po půl metru na mostovce (stejná cesta jako kola a chodci), takže ohyb mostovky mezi styčníky se počítá.
- Výsledek (`VysledekZkousky.zlom`): zatížení na metr, celková síla, okamžik a prut, který povolil první. Medaile se neudělují; most nad rozpočet zkoušku nedostane.
- Zkoušku dostane jen most, jehož mostovka vede od břehu k břehu (jinak by zátěž neměla na čem ležet), a do výzvy se počítá jen mostu, který před tím prošel běžnou zkouškou.
- Ověřeno proti ručnímu výpočtu (`test/zlom.test.ts`): prosté dřevěné pole 4 m se zlomí při 8·M/L² s odchylkou 0,2 %; u křehkého porušení výsledek nezávisí na rychlosti zatěžování (do 3 % při 4× až 16× rychlejším zatěžování), u tvárného o pár procent ano (viz recenze níže); dvakrát širší mostovka unese dvakrát víc.

**Výzvy o efektivitu** (`src/data/vyzvy.ts`, `urovne/vyzvy.ts`, `src/hra/vyzvy.ts`). Na každé úrovni kampaně tři výzvy s prahy bronz, stříbro, zlato:

- *Nejlevnější most* a *nejlehčí most* se měří při každé zkoušce, která projde (není na to zvláštní režim); rekord úrovně si je pamatuje.
- *Únosnost na korunu* měří zkouška do zlomu (tlačítko „Do zlomu“ mezi pokusy v paletě, klávesa D).
- Zlato odpovídá nejlepšímu referenčnímu mostu úrovně, takže je vždy dosažitelné (hlídá test). Stříbro a bronz dávají rezervu 15 % a 40 % jen na nosnou konstrukci (mostovku hráč úsporou neovlivní; jinak by u těžkých mostů dostal bronz každý), nejmíň ale 2 % a 5 % celého mostu, aby stupně nesplynuly; u ceny navíc stříbro a bronz nepřekročí třetinu a dvě třetiny cesty od zlata k rozpočtu úrovně. U únosnosti na korunu je to 70 % a 45 % referenčního mostu.
- Stupně se porovnávají v číslech, která hráč vidí (`zobrazenaHodnota`): cena na koruny, hmotnost na tři platné číslice, únosnost na desetinu tuny na 100 000 Kč.
- Únosnost referenčních mostů je uložená v `urovne/zlomy.json` (hra ji při spuštění počítat nemůže); `npm run vyzvy` ji změří znovu a test hlídá, že uložená čísla platí.
- Ve hře: zlato každé výzvy v zadání úrovně, seznam výzev se všemi stupni ve výsledku (jakmile je úroveň projitá), „výzvy n z 9“ na kartě v přehledu, poznámka „o X % lepší než most autora hry“.

**Sandbox „Pískoviště“** (`src/data/sandbox.ts`, `src/hra/sandbox.ts`, adresa `?sandbox`, vstup z přehledu). Volná stavba bez rozpočtu, medailí a rekordů se všemi hotovými prvky kromě pístu a pružiny.

- Hráč nastavuje rozpětí údolí (6 až 72 m), hloubku (3 až 24 m), vodu, počet základů pro pilíře (0 až 3) a druh trasy (lávka, silnice, trať).
- Provoz si skládá sám: až deset položek jízdního řádu (kolik, čeho, odkud, kdy). Koncepce chce „vozidla se pouštějí ručně“; zkouška se ale počítá napřed a pak přehrává, takže se provoz skládá předem (stejné řešení jako u budiče v M3b).
- Z nastavení vzniká úroveň stejného formátu jako úrovně kampaně (id 0-01), takže ji editor, zkouška i rozbor umějí beze změny. Změna provozu nebo vody most nechá, změna údolí ho po potvrzení smaže.
- Základů je tolik, kolik se do údolí vejde (aspoň tři metry od sebe), jinak nastavení řekne, kolik jich smí být. Po trati jedou vlaky jedním směrem (jedna kolej).
- Budič, osa frekvencí, rezonanční křivka a laděný tlumič jsou tam, kde chodí lidé (lávka a silnice).

**Nápověda** (`src/hra/napoveda.ts`, `src/data/soupis.ts`). Na úrovních kampaně tlačítko nahoře v paletě (vedle Zadání):

- nejdřív soupis mostu, který úrovní projde (kolik prutů kterého prvku a kolik metrů, svary, zámky, napínáky, závaží s hmotností, tlumiče s laděním, zdvih pístu, cena a jestli se vejde do medaile za rozpočet),
- na další kliknutí jeho obrys na výkresu (čárkované čáry, kroužky ve styčnících a popisky u svarů, zámků, závaží, tlumičů a pístů); který prut je z čeho, obrys neříká.
- Po třetí zkoušce, která v jedné návštěvě neprojde, hra nápovědu jednou připomene.
- Nápověda se bere z referenčního mostu pro průchod, takže je vždy pravdivá a nepotřebuje ručně psané rady.

**Kampaň:** přehled ukazuje postup (projité úrovně, medaile, stupně výzev) a dokončenou kampaň oznámí zvlášť; výsledek poslední úrovně nabídne „Kampaň dokončena“, jen když je projitá každá úroveň.

**Deník hraní:** nové události `napoveda` (krok 1 soupis, 2 obrys), `napoveda.nabidnuta`, `sandbox.nastaveni`; `zkouska.konec` nese druh pokusu `zlom`, únosnost a stupně výzev. Souhrn správce má u každé úrovně, kolik hráčů si otevřelo nápovědu (a obrys) a kolik zkoušelo do zlomu.

**Jak je to ověřeno**

- `test/zlom.test.ts`, `test/vyzvy.test.ts`, `test/sandbox.test.ts`, `test/soupis.test.ts`, `test/ulozeni.test.ts` (převod uloženého postupu z verze 1).
- `test/e2e/kampan.e2e.ts`: **kritérium milníku** – z čisté paměti prohlížeče projde všech 28 úrovní s referenčními mosty, každá odemkne další a po poslední je kampaň dokončená.
- `test/e2e/rezimy.e2e.ts`: výzvy a zkouška do zlomu, sandbox (nastavení údolí a provozu, trať) a nápověda v prohlížeči.
- Regresní sada má scénář `zkouska-do-zlomu`. Scénáře s celou zkouškou teď krokuje zkouška, ne samotná simulace: dřív se v nich most vůbec nezvedal (zvedání řídí zkouška mezi kroky). Otisky `vlak-brzdi-na-stycich` a `sklopny-most` se proto změnily, výpočet ne.

**Co ověřeno není / modelové volby**

- Zlato ve výzvách je úroveň referenčních mostů, které nevznikaly jako nejlevnější, nejlehčí ani nejúnosnější možné: hráč je může překonat (hra mu to řekne). Prahy se dají zpřísnit podle toho, co hráči opravdu postaví (deník to zaznamená).
- Zkouška do zlomu zatěžuje celou mostovku rovnoměrně; nejhorší poloha zátěže (jen půl mostu) se nezkouší.
- U pohyblivých mostů se při zkoušce do zlomu most nezvedá a píst, který povolí, je první porušení.
- Sandbox nemá pohyblivé mosty (píst, zámek, lodě) a údolí má vždy stejný tvar se šikmými svahy.
- Nápověda ukazuje jeden most; jiná řešení (levnější, pro mistrovskou) neradí.

### Nezávislé recenze M7 (23. 11. 2026)

Tři čerství agenti bez znalosti mých závěrů: recenze kódu, hraní nových režimů v prohlížeči očima nováčka a nezávislá kontrola výpočtů (vlastní rámová MKP v Pythonu, lineární i geometricky nelineární). Kontrola výpočtů potvrdila zkoušku do zlomu: křehká porušení sedí na ručním výpočtu do 0,3 %, referenční mosty 4-03 a 4-04 na nelineárním výpočtu do 0,3 %, ceny a hmotnosti všech 84 referenčních mostů s rozdílem nula.

**Zapracováno**

- **Zkouška do zlomu bez mostovky dávala nesmyslný rekord** (všechny tři recenze; 1-01 s pěti trámy bez mostovky „unesl“ 15 502 t na 100 000 Kč). Zkouška teď chce mostovku od břehu k břehu: hra ji bez ní nepustí a řekne proč, jádro ji odmítne (`neplatny-vstup`).
- **Zlato za únosnost dostal most, který úrovní neprojde** (most bez závaží, bez tlumiče, bez pístu). Do výzvy se počítá jen mostu, který v téže návštěvě prošel běžnou zkouškou; jinak výsledek řekne, že se zatím nepočítá.
- **Zkouška do zlomu stavěla jiný most než běžná zkouška** (mostovka pohyblivého mostu nedělená po metru, svar místo čepu v zámku). Pokusy i zkouška do zlomu teď staví most podle úrovně, jak je; vypíná se jen řízení zvedání. Únosnosti kapitoly 7 se tím změnily o 0,2 % (`npm run vyzvy`).
- **Most bez klidové polohy** zkouška do zlomu dál zatěžovala až 20 s; teď skončí po třech sekundách. Neplatný nárůst zátěže zkouška odmítne (dřív z něj vyšla zkouška bez provozu, která „prošla“).
- **Prahy výzev:** bronz za cenu byl na sedmi úrovních nad rozpočtem (dostal ho každý most, který prošel), v kapitole 7 měly všechny stupně hmotnosti stejné číslo a zobrazení stupně nerozlišilo („936 kg · bez stupně · bronz do 936 kg“). Nová pravidla jsou popsaná výše; test chce ostré pořadí v zobrazených číslech a bronz pod rozpočtem na každé úrovni. Píst se počítá do hmotnosti mostu (200 kg/m jako ve zkoušce).
- **Výsledek výzev** rozlišuje rekord a právě zkoušený most („rekord 36,0 t (tenhle most 22,8 t)“). Zadání ukazuje jen zlato každé výzvy (devět čísel na první úrovni mátlo). Stupně výzev se v přehledu počítají jen na projitých úrovních.
- **„Kampaň dokončena“** se ukazovala i po průchodu poslední úrovně otevřené adresou; teď jen když je projitá každá úroveň, jinak „Zpět na přehled“. Dokončená kampaň má v přehledu vlastní oznámení.
- **Nápověda a „Údolí a provoz“ byly hluboko pod okrajem palety** (až dvě a půl obrazovky). Zadání, Nápověda a nastavení pískoviště jsou teď nahoře v paletě.
- **Nápověda tvrdila, že její most „není nejlevnější ani nejlepší“,** i když na třech zkoušených úrovních získal medaili za rozpočet. Věta se skládá podle skutečné ceny. Soupis říká hmotnost závaží, ladění tlumičů a zdvih pístu, obrys má tmavý podklad (je vidět i na hranici zakázané zóny) a popisky přídavků.
- **Pískoviště:** medaile se tam neukazují a rekordy nezapisují; změna vody most nemaže; počet základů odpovídá nastavení (dřív jich potichu bylo míň a překrývaly se) a stojí souměrně; vlaky proti sobě na jedné koleji nastavení odmítne; přepnutí druhu trasy dá výchozí jízdní řád; plný jízdní řád řekne proč nepřidává; hlášení o počtu říká rozsah; bez paměti prohlížeče nese nastavení adresa; nečitelné nastavení zahodí i most z neznámého údolí; pružina (bez nastavení tuhosti) v paletě není; lávka má vybavení 60 kg/m jako v kampani; analýza je po otevření zavřená.
- **Drobnosti:** při zkoušce do zlomu je razítko průhledné a legenda se láme vedle něj (údaj o zátěži byl schovaný), šipky mají jednotku kN/m, píst, který povolil, je vypsaný mezi porušeními, zdvojená věta o klidové poloze zmizela, nápověda se nepřipomíná tomu, kdo ji už otevřel, rekord bez nových polí už nezahodí celý postup, test „most nad rozpočet“ zkouší opravdu rozpočet.
- **Testy:** most s mezerou, bez mostovky a prázdný; stavba pohyblivého mostu do zlomu; nejlepší ze tří referenčních mostů (ne jen uložený); úložiště sandboxu; každý druh provozu je v nabídce sandboxu, nebo vědomě vynechaný.

**Nezapracováno (a proč)**

- **Plastický moment se v tlaku krátí únosností v tahu** (`src/jadro/sily.ts`): tlačená ocelobetonová mostovka je v ohybu o 13 až 20 % slabší, než říká posudek, tedy opak toho, co hra učí. A **svařený styčník uprostřed tlačeného prutu půlí vzpěrnou délku** (až dvojnásobná únosnost za cenu svaru). Obojí je starší než M7 a mění výsledky běžných zkoušek: oprava znamená novou verzi fyziky, vyhratelnost všech úrovní a nové prahy. Patří do M8 jako samostatný krok s přeladěním.
- **Tvárné porušení při zkoušce do zlomu závisí na rychlosti zatěžování** (+3 až +8 % proti statické mezi; zátěž roste i ve chvíli, kdy se kloub teprve otáčí). Hráč i referenční most se měří stejně, takže výzvu to nekřiví; oprava (zátěž neroste, dokud přibývá plastická práce) do M8 spolu s předchozím.
- **Vzpěr se u děleného prutu počítá dvakrát** (Rankine i skutečný průhyb), štíhlé dřevo je o 8 až 14 % opatrnější než vlastní vzorec hry. Modelová volba na bezpečné straně; k rozhodnutí v M8.
- **Zkouška do zlomu zatěžuje celý most naráz.** U zavěšeného mostu, příhrady přes pilíř a oblouku je horší zatížit půlku (poměr 0,39 až 0,75). Je to zapsaná modelová volba; výzva měří rovnoměrné zatížení.
- **První porušení ukončí zkoušku, i když jde o vedlejší prut,** a nadbytečný prut tak umí únosnost „snížit“. Ošidit se tím nedá; nechává se.
- **Zlato je snadné** (na 1-01 jde postavit most 2,7× účinnější než referenční). Prahy se zpřísní podle toho, co hráči opravdu postaví (deník to zaznamená).
- **Správce nevidí most ze sandboxu** (v deníku není nastavení údolí) a řádek 0-01 v souhrnu míchá všechna údolí. Do M8.
- **Dva vlaky za sebou na trati se mohou dohnat** a zkouška to nepozná (stejně jako auta); nastavení hlídá jen protisměr.
- **V okně užším než 1000 px** se nevejde lišta a časová osa: řeší M8 (dotyk a úzké okno).

## M6 — výsledek

Pohyblivé mosty: píst, dělicí zámek, ocelová mostovka, fáze zkoušky, lodě a kapitola 7 „Přístav“. Verze hry 0.12.0, verze fyziky 7 (výsledky dosavadních mostů se nemění), formát úrovně 6, formát návrhu 4.

**Píst** (`src/jadro/pisty.ts`, `PIST` v katalogu). Hydraulický válec je osový prvek (pružina s tlumičem), jehož klidovou délku řídí zkouška. Hráč ho kreslí v poloze při sklopeném mostě a nastaví zdvih (kladný se vysouvá, záporný zasouvá, nejvýš polovina délky).

- Tuhost je tuhost sloupce oleje: objemový modul 1,5 GPa × plocha pístu 0,0616 m² (vrtání 280 mm) / délka, tedy 92 MN / délka.
- Největší síla 1 500 kN (tlak 25 MPa): přetlakový ventil nedovolí řízené rychlosti, aby součet síly oleje a škrcení mez přesáhl; píst pak jede pomaleji, stojí nebo ustupuje.
- Jede 0,4 m/s, rozjíždí se a dojíždí se zrychlením 0,4 m/s². Tlumič válce (1,5 MN·s/m, škrcení průtoku) brzdí jen odchylku od řízené rychlosti (`Soustava.rychlostKlidove`); bez toho by se křídlo na sloupci oleje houpalo jako na pružině.
- Ověřeno na křídle s čepem (`test/jadro-pisty.test.ts`): klidová síla podle rovnováhy momentů, úhel podle délky pístu, slabý píst se zastaví tam, kde mu síla přestane stačit, píst na hraně síly zvedá pomaleji.

**Dělicí zámek** (`src/jadro/zamky.ts`, přídavek styčníku, 25 000 Kč). Na začátku je zamčený přesně (podpora nebo společný styčník), takže klidová poloha i rozbor mostu jsou stejné jako bez zámku.

- *Na opěře s ložiskem* (styčník v posuvné kotvě): odemknutí vezme podporu a nechá dosedací plochu, která umí jen tlačit vzhůru (200 MN/m, útlum 30 %); po sklopení se podpora vrátí tam, kde konec dosedl. Na čep (pevnou kotvu), do vetknutí ani na základ zámek nepatří a kontrola návrhu ho tam odmítne.
- *Mezi dvěma částmi mostu*: odemknutí rozdělí styčník na dva (`rozdelStycnik`); po sklopení je spojí čep (4 000 MN/m, řádově jako mostovka křídla v tahu), který zapadne bez rázu a konce k sobě stáhne rychlostí 0,1 m/s.
- Zapadne, jen když jsou konce do 5 cm od sebe a nehýbou se vůči sobě rychleji než 0,2 m/s.
- Které pruty patří ke které části, pozná `zamkyNavrhu` z návrhu: části jsou to, co zbyde souvislé po vyjmutí zámků. Zámek, který nespojuje právě dvě části (nic nerozpojí, nebo se v něm potkávají tři, třeba i s pístem), zkouška odmítne s vysvětlením. Zámek je čep: svar v témže styčníku editor odebere.

**Fáze zkoušky a lodě** (formát úrovně 6: `pohyb: { zvednout, sklopit }`, `lode`). V čase `zvednout` se zámky odemknou a písty vysouvají, v čase `sklopit` se vracejí a po dojetí se zámky zkoušejí zamknout. Loď pluje kolmo k výkresu: po dobu průjezdu nesmí do jejího plavebního profilu (obdélník nad hladinou) zasahovat žádný prut; náraz most nepoškodí, ale zkouška neprojde. Průchod = všichni přejeli, všechny lodě propluly a most je na konci zamčený. Výsledek ukazuje průběh zvedání, největší sílu v pístu a ráz při dosednutí na opěru proti klidové síle. Nový bonus mistrovské medaile `dosednuti` (největší síla dosednutí v N).

**Ocelová mostovka** (`mostovka-ocel`): ortotropní plech 14 mm s lichoběžníkovými žebry, 196 kg na metr šířky (ocelobetonová 520), 33 300 cm⁴, plastický modul 2 127 cm³, 26 000 Kč/m, do 6 m. Hodnoty jsou spočítané z typického průřezu, ne převzaté z tabulek. Mostovka mostu, který se zvedá, se skrytě dělí po metru, aby ráz dosednutí nezávisel na tom, jak dlouhé díly hráč nakreslil.

**Ve hře:** píst a ocelová mostovka v paletě, zámek jako přídavek (klik na položku, pak na styčník), nastavení zdvihu se stavem a dobou zdvihu, plavební profil lodi na výkresu při stavbě, loď a rozevřený zámek při přehrávání, zvedání a lodě na liště jízdního řádu i na časové ose, věty ve výsledku (loď narazila, píst nestačil, most se nezamkl). Zvuky jsou pracovní (klapnutí zámku, náraz lodi).

**Kapitola 7 „Přístav“** (`urovne/7-0*.json`, řešení v `urovne/reseni.ts`, ukázky v `urovne/ukazky.ts`)

| Úroveň | Co učí | Referenční řešení |
|---|---|---|
| 7-01 Zvedací most, 12 m | Píst, zdvih, zámek na opěře, svařené křídlo | píst z kotvy pod čepem; z hlubší kotvy dosedne měkčeji (202 kN proti 310 až 353 kN, mez medaile 250 kN) |
| 7-02 Dvě křídla, 24 m | Zámek mezi křídly, zrcadlení; zavřený most se opírá o písty | dvě křídla po 12 m; trojúhelník nad kořenem křídla pro mistrovskou (využití 8 % proti 14 až 18 %) |
| 7-03 Dlouhé křídlo, 16 m | Rameno pístu: z mělké kotvy rychle a na hraně síly, z hluboké klidně, ale s větším zdvihem | hluboká kotva a zdvih 2,5 m dosedne silou 576 kN, mělká 690 až 827 kN (mez medaile 630 kN) |
| 7-04 Velký přístav, 32 m | Těžší křídla po 16 m: píst s krátkým ramenem zvednuté křídlo neudrží, křídlo klesne a loď narazí | písty z hlubokých kotev; trojúhelník nad kořenem křídla bere mostovce ohyb (18 % proti 37 %) |

Fakta v odstavcích „Ve skutečnosti“ jsou ověřená vyhledáním (23. 11. 2026): Tower Bridge (otevřen 30. 6. 1894, v prvním roce 6 194 zvednutí, dnes asi 800 ročně, křídlo přes 1 100 t, protizávaží 420 t), Erasmův most (otevřen 6. 9. 1996, sklopné pole 89 m), most Jacquese Chabana-Delmase (2013, zdvižné pole přes 100 m a asi 2 600 t, výška asi 53 m).

**Jak je to ověřeno**

- `test/jadro-pisty.test.ts`, `test/jadro-zamky.test.ts`: píst a zámky v jádře.
- `test/pohyblivy.test.ts`: stavba mostu s pístem a zámkem, pravidla návrhu, celý cyklus jednokřídlého i dvoukřídlého mostu, lodě, formát úrovně.
- `test/vyhratelnost.test.ts`, `test/ukazky.test.ts`: všechna řešení, pády a ukázky kapitoly 7.
- `test/e2e/pristav.e2e.ts`: kapitola v prohlížeči (stavba křídla myší, zdvih, zámek, zvednutí, loď, výsledek, dvě křídla); `mesto.e2e.ts` pouští ukázky.
- Regresní sada má scénář se sklopným mostem (`sklopny-most`).

**Co ověřeno není / modelové volby**

- **Protizávaží ve hře není.** Pokusy s rámem a závažím za čepem nedaly čisté chování (písty na hraně síly, převážené křídlo se nevracelo) a bez dalšího ladění by úroveň mátla. Koncepce ho nežádá; kandidát pro doladění.
- **Píst na hraně síly zkouškou může projít:** ventil ho zpomalí, ale křídlo se zvedne. Výsledek to hlásí („píst pracoval na mezi své síly“), průchod to nebere. Když ventil povolí pod zvednutým křídlem, křídlo klesne a loď narazí (úroveň 7-04).
- Víc pístů z různých kotev do jednoho křídla se pere (jejich délky se s úhlem mění různě); dva písty vedle sebe do stejných styčníků návrh neumí.
- Loď je jen plavební profil: nemá hmotnost, nedělá vlny a do mostu „narazí“ bez síly.
- Ráz při dosednutí závisí na tuhosti dosedací plochy (200 MN/m) a na tom, jak píst dojíždí; čísla jsou řádově věrohodná, ne změřená.
- Zavřený dvoukřídlý most se opírá o písty a čepy (skutečné mosty mají zadní závory); pod autobusem se uprostřed prohne o centimetry až decimetr.
- **Zámek mezi křídly je čep, který přenáší i tah.** Prověšený zavřený most proto nese část tíhy tahem v mostovce jako lano (v 7-04 asi třetinu); skutečný středový zámek přenáší jen smyk. Je to modelová volba: zámek začíná jako společný styčník, aby klidová poloha a rozbor seděly.
- **Píst je rychlejší než skutečný:** zdvih trvá 5 až 7 s, skutečné mosty se zvedají minutu a déle. Dynamické špičky síly jsou proto asi 1,5× statické a konec křídla dosedá rychlostí 0,5 až 2 m/s. Tuhost válce se při vysouvání nemění (skutečný sloupec oleje ano), píst nemá vzpěr ani dorazy a ventil je i mezí držení.
- Ložisko na opěře drží i nadzvednutí (vlastnost podpor od M1).

### Nezávislé recenze M6 (23. 11. 2026)

Tři recenze nad hotovým milníkem: recenze kódu, hraní kapitoly 7 v prohlížeči očima nováčka a nezávislá kontrola výpočtů. Statika, úhly, doby zdvihu, energie i geometrie lodí seděly s ručním výpočtem na procento; chyby byly v tom, co model dovolil, ve třech referenčních mostech a ve dvou měřených veličinách.

**Zapracováno z kontroly fyziky a recenze kódu**

- *Křídlo se překlápělo přes svislici.* Délka pístu je největší, když leží v přímce s čepem (úvrať); zdvih směl být až polovina délky pístu, což u všech kotev kapitoly vedlo za úvrať. Křídlo přepadlo dozadu nad silnici a tři referenční mosty (7-03 rozpočet, 7-04 průchod a mistrovská) tak náhodou procházely. Teď platí dvojí: kontrola návrhu odmítne zdvih, který by křídlo zvedl o víc než 70° (`otoceniKridla` v `src/data/navrh.ts`; čep křídla pozná tam, kde píst vede z kotvy a křídlo drží jediná pevná kotva), a zkouška neuzná most, jehož mostovka se otočila o víc než čtvrt kruhu (`pohyb.preklopeno`; chytí i křídlo bez pístu, které po odemknutí spadne). Panel zdvihu ukazuje, o kolik stupňů se křídlo zvedne.
- *Most, který nedosáhl na opěru, bral medaile.* Křídlo o metr kratší než kanál nepotřebovalo zámek a kola mezeru přejela. Most s mezerou na trase teď neprojde (`VysledekZkousky.mezera`) a bonus za měkké dosednutí dostane jen most, který na opěru opravdu dosedl.
- *„Klidová síla“ dosednutí byla špička při odlehnutí* (o 22 až 35 % víc než reakce opěry). Bere se reakce opěry těsně před odemknutím; s ručním výpočtem sedí do 2 %.
- *Ráz dosednutí závisel na dělení mostovky* (stejné křídlo: 6 + 6 m 462 kN, 12 × 1 m 307 kN), takže šla medaile získat nebo ztratit překreslením. Mostovka mostu, který se zvedá, se skrytě dělí po metru; dál už se výsledek nemění (po půl metru 307 kN). Meze medailí jsou znovu naladěné: 7-01 250 kN, 7-03 630 kN.
- *Zámek si pamatoval čísla prvků.* Porušení, které prvek u zámku rozdělilo, by zámek nechalo zamčený a po „zamknutí“ přivázalo střed mostu k nehybnému bodu. Zámek si pamatuje pruty druhé části a prvky dohledá při odemknutí; zámek, jehož druhé křídlo se utrhlo, už nic nespojí ani nepodepře.
- *Po zamknutí to byl jiný most.* Čep mezi křídly (200 MN/m) byl řádově měkčí než mostovka, takže se zavřený most po prvním zvednutí prověsil víc (7-04: 232 → 335 mm, píst o 30 % víc). Čep má teď vlastní tuhost 4 000 MN/m: 232 → 246 mm, píst o 4 % víc. Krok výpočtu se tím nezkrátil.
- *Ventil neplatil v kroku dojezdu.* Píst, který právě dojel, brzdil ještě se hýbající křídlo silou nad mez (až +31 % v jednom kroku). Ventil platí i tam.
- Ocelová mostovka: přepočet průřezu dal moment setrvačnosti 33 300 cm⁴ (bylo 33 600), průřezový modul 1 497 cm³, plastický modul 2 127 cm³ (bylo 1 860) a smykovou plochu 77 cm².
- Formát úrovně odmítne neznámý klíč ve fázích zkoušky a u lodi. Zámek a svar se v jednom styčníku vylučují (rozbor počítal svařený spoj, po sklopení tam byl čep). Píst má v obálce největší sílu, takže klik na něj při zkoušce řekne, kolik tlačil.
- Texty 7-04 tvrdily, že píst z mělké kotvy neunese zavřený most; ve skutečnosti neudrží zvednuté křídlo. Zadání, ukázka i komentář jsou opravené a pád „písty z mělkých kotev“ má zdvih, který se nepřeklápí. Text 7-02 už netvrdí, že by jedno křídlo bylo moc těžké.

**Zapracováno z hraní**

- *Svar a hned potom zámek skončily na špatných styčnících:* klik na Zámek v paletě dal zámek na styčník, který po sobě nechal vybraný svar. Přídavek teď použije jen výběr z nástroje Výběr; klik zámkem nebo svarem mimo styčník poradí, co chybí.
- *7-02 šlo projít s jedním pístem* (křídlo bez pístu se kývalo skrz zem a zámek ho náhodou chytil) a jedním dlouhým křídlem se zámkem na čepu. Obojí teď neprojde (překlopení, zámek na čepu).
- Výsledek si neprotiřečí: „zamčeno“ jen u mostu se zámkem, „zvednuto“ jen s nenulovým zdvihem, píst na mezi se hlásí slovy místo čísla nad mezí, ráz po zřícení se nevypisuje, řádek dosednutí říká mez medaile, využití těsně u meze se píše na setiny procenta.
- Náraz lodi řekne, do kterého prutu (a kliknutí ho na výkresu označí). Medaile získaná dřív jiným mostem má ve výsledku vlastní značku a poznámku.
- Zrcadlení na pohyblivém mostě nechá v ose styčník pro zámek (dřív ho u křídla z dílů po 2 a 3 m spojilo v jeden prut) a nedá zámek na čep.
- Razítko v rohu výkresu zprůhlední, když zakrývá kotvu, základ, styčník nebo plavební profil (v 7-02 a 7-04 zakrývalo kotvy pro písty).
- Panel zdvihu říká i největší sílu pístu; zadání 7-01 radí, čím se dosáhne měkkého dosednutí. Inženýrský rozpočet 7-03 je 512 000 Kč, aby ho splnilo i křídlo ze čtyř dílů, na které editor šestnáctimetrový tah sám rozdělí.
- Souhrn deníku rozlišuje neúspěch kvůli lodi, zámku, překlopení a mezeře.

**Nezapracováno a proč**

- Zámek mezi křídly přenáší i tah a píst je rychlejší než skutečný: modelové volby, viz výše.
- Brnknutí na mostě s pístem dává nesmyslnou frekvenci; v kapitole 7 je brnknutí schované. Vyřeší se v M7 se sandboxem, kde se potkají.
- Úzké okno (pod 1 000 px): razítko, posuvník času a horní lišta; patří do M8 s dotykovým ovládáním.
- Čep a kotvy pro píst mají stejnou značku; značky na časové ose nemají nápovědu; medaile jsou v dlouhém zadání pod okrajem okna. Drobnosti pro M8.
- Zrcadlení po změně jednoho pístu přidá obraz na obě strany (čtyři písty): zrcadlení doplňuje, nemaže.
- V kapitole 7 je mezi mostem pro průchod a mostem pro rozpočet malý rozdíl ceny (mostovka, píst a zámek jsou skoro celá cena).
- Roh plavebního profilu v 7-01 leží na přímce 45° od čepu, takže píst do něj při některém zdvihu zasáhne o milimetry; výsledek teď řekne který prut, profil zůstal.
- Analýza: „průhyb uprostřed“ kreslí u zvednutého mostu zvednutí. Po 7-04 chybí zakončení kampaně (M7).

## M5 — výsledek

Železnice: kolejiště, vlak, kapitola 6 „Trať“ a cestou dvě opravy fyziky. Verze hry 0.11.0, verze fyziky 7 (po recenzích, viz níže), formát úrovně 5.

**Opravy fyziky**

- **Vlastní tíha prutů s tuhými konci** (nález z kontroly fyziky M4b). Tíha prutu se dřív dávala jen do styčníků; u svařeného nebo vetknutého prutu k ní patří i momenty vetknutí, bez kterých vycházely podporové momenty spojité mostovky o 6 % menší. Teď působí tíha po délce prutu (`pridejTihuPrvku` a `energieTihyPrvku` v `src/jadro/zatizeni.ts`, jako gradient polohové energie průhybu, takže se zachovává energie). Rám úrovně 4-02 sedí s rámovou teorií do 1 % (`test/vlastni-tiha.test.ts`).
- **Dilatační spára.** Konec mostovky na posuvném ložisku se pod brzdícím vlakem odsune od předmostí i o deset centimetrů. Kola do vzniklé mezery propadala a vracela se rázem několika meganewtonů (falešný smyk v krajním poli, pětinásobná reakce opěry). Kolo teď spáru do půl metru přejede po předmostí, pokud kraj mostovky zůstal ve výšce předmostí (`vDilatacniSpare` v `src/jadro/trasa.ts`); utržený díl spáru netvoří. Hlídá to test s vlakem brzdícím na vysokém pilíři (`test/vlak.test.ts`).
- Cestou nalezena a opravena příčina vzácného rozpadu výpočtu: tlumič kontaktu kola bral skok výšky mezi dvěma kusy utržené mostovky jako rychlost (`NEJVYSSI_RYCHLOST_POVRCHU` v `src/jadro/bremena.ts`).

**Kolejiště** (`kolejiste` v katalogu): kolej na dubových mostnicích a dvou podélnících IPE 600 (2 × 92 080 cm⁴, 560 kg na metr i s kolejnicemi, 16 000 Kč/m, do 6 m). Je to jedna kolej: šířka mostovky ho nenásobí a hmotnost vybavení úrovně nenese. Patří jen k trase druhu „kolej“; vlak po silniční mostovce nejede a auto po pražcích také ne. Původně zamýšlené IPE 500 se pod podvozkem loženého vozu prohýbaly o centimetr; s IPE 600 je průhyb 5 mm (1/1 200 rozpětí), jak se u železničních mostů žádá. I tak je to pro kola vlnovka s délkou vlny 6 m: ložený vůz, který se na pérování houpe 2,5krát za sekundu, míjí pole ve stejném rytmu při 55 km/h a síla jeho dvojkolí pak kolísá o čtvrtinu (při 40 km/h o desetinu, při 100 km/h o šestinu). Původní závěr, že IPE 600 houpání odstranily, byl chyba modelu, kterou našla kontrola fyziky: nedělené pole ukazovalo kolu rovnou tětivu.

**Vlak** (`src/zkouska/vozidla.ts`, `src/zkouska/provoz.ts`)

- Položka jízdního řádu druhu „lokomotiva“ se seznamem vozů (`vozy`, formát úrovně 5). Lokomotiva a každý vůz jsou samostatní účastníci nárazník na nárazník, všichni jedou rychlostí lokomotivy. Kolejová vozidla smějí jen na trasu druhu „kolej“.
- Lokomotiva 88 t (4 × 22 t), ložený nákladní vůz 90 t, prázdný 22 t, osobní vůz 45 t; každé vozidlo má čtyři dvojkolí ve dvou podvozcích. Lokomotiva a osobní vůz mají dvoustupňové vypružení (dvojkolí – rám podvozku – skříň), nákladní vůz jen prvotní. Hodnoty jsou typické, ne změřené.
- Uložení koleje pod dvojkolím má tuhost 120 MN/m. Kolej má vlastní nerovnosti (`src/jadro/nerovnost.ts`): třída A je svařená kolej s milimetrovými vlnami, B má po 25 m styky hluboké 3 mm, C zanedbané styky 6 mm. Naměřeno na zkušebním mostě při 60 km/h: styk třídy B přidá dvojkolí lokomotivy (těžké neodpružené hmoty) asi polovinu klidové síly, dvojkolí loženého vozu pětinu až čtvrtinu a prázdnému vozu víc než jeho celou tíhu. Přírůstek v kilonewtonech je u loženého a prázdného vozu skoro stejný (50 až 65 kN): ráz na styku na nákladu skoro nezávisí.
- Vlak umí na mostě zabrzdit (výchozí zpomalení 1 m/s², úroveň smí předepsat jiné) a rozjet se. Vyjíždí tak daleko před mostem, aby mu na zastavení v určeném místě stačila brzdná dráha; brzdná a tažná síla nabíhá a doznívá 1,5 s.
- Pohodlí cestujících se měří i na skříních osobních vozů; výsledek a mistrovská medaile pak mluví o vlaku.

**Ve hře:** kolejiště se kreslí s pražci, lokomotiva se sběračem a vozy jako bokorysy, trasa vedená skálou má tunel s portálem, zadání má větu o stavu koleje, jízdní řád vypisuje složení vlaku. Zvuk je stávající obecné valení a klapání spár (ladění zvuků patří do M9).

**Kapitola 6 „Trať“** (`urovne/6-0*.json`, řešení v `urovne/reseni.ts`, ukázky v `urovne/ukazky.ts`)

| Úroveň | Co učí | Referenční řešení |
|---|---|---|
| 6-01 První vlak, 30 m | Vlak je těžký (6 t/m) a delší než most; pod mostem se stavět nesmí | lehká příhrada od 3 m výšky; těžký tlačený pás pro mistrovskou |
| 6-02 Rychlík, 36 m | Tuhost: průhyb mostu rozhoupe skříň vozu; nad kolejí je trolej | příhrada pod kolejí; 2 m unese (2,2 m/s² ve voze), 6 m dá jízdu pod 0,3 m/s² |
| 6-03 Uhelný vlak, 72 m | Vlak nouzově zabrzdí (2,5 m/s²) a sílu nesou jen vysoké pilíře | svar hlavy pilíře s kolejištěm (pilíř na 97 %), nebo těžké vzpěry z půlky pilíře (49 %) |
| 6-04 Dvě patra, 48 m | Kolej a silnice devět metrů nad sebou jsou pásy jedné příhrady | svislice a diagonály mezi patry; svislice u podpor z těžkého profilu, z lehkého vybočí a most spadne |

Fakta v odstavcích „Ve skutečnosti“ jsou ověřená vyhledáním (22. 11. 2026): Negrelliho viadukt, mez zrychlení ve voze a mostovky podle evropské normy, most přes Firth of Forth, most přes Øresund. Původně zamýšlený údaj o normové brzdné síle se ověřit nepodařilo, proto v textech není.

**Jak je to ověřeno**

- `test/vlak.test.ts`: kolejiště, hmotnosti a vypružení vozidel, kontrola jízdního řádu s vlakem, složení vlaku, nerovnost koleje, průjezd vlaku, rázy na stycích, pohodlí ve voze, spára při brzdění, opakovatelnost.
- `test/vyhratelnost.test.ts` a `test/ukazky.test.ts`: všechna řešení, pády a ukázky kapitoly 6.
- `test/e2e/trat.e2e.ts`: kapitola v prohlížeči od přehledu po dvoupatrový most.

**Co ověřeno není / modelové volby**

- Každá náprava nese svůj díl skříně samostatně (jako u silničních vozidel): kývání skříně mezi podvozky se nepočítá.
- Vozy vlaku nejsou svisle spřažené; když jeden spadne, ostatní jedou dál.
- Třecí tlumení nákladního podvozku je nahrazené viskózním (útlum 12 %).
- Nouzové brzdění v 6-03 (2,5 m/s²) je víc, než dokáže skutečný nákladní vlak (kolem 1 m/s²); odpovídá tomu, že se mosty navrhují na brzdnou sílu blízkou mezi adheze. Při 2 m/s² by holé pilíře držely staticky s rezervou 10 % a padaly jen díky rozhoupání, o chlup.
- Brzdná síla nabíhá a doznívá lineárně za 1,5 s (auta 0,3 s), kinematika vozidla přitom zůstává předepsaná; kolejnice nepřenášejí podélnou sílu do předmostí a otevřená dilatační spára je bez následků.
- Posudek ohybu se dělá ve čtvrtinách prutu: skutečné maximum pod kolem bývá o jednotky procent vyšší (vlastnost už z M1b).
- Ložený vůz má rozměry řady Eas, ale 90 t odpovídá traťové třídě D (22,5 t na nápravu); komentář u modelu to říká.

### Nezávislé recenze M5 (23. 11. 2026)

Tři recenze nad hotovým milníkem: recenze kódu, hraní kapitoly 6 v prohlížeči očima nováčka a nezávislá kontrola výpočtů. Hrubou chybu výpočtu nenašla žádná; vlastní tíha, kolejiště, klidová poloha vozidel i síly v příhradách sedí s ručním výpočtem do procent.

**Zapracováno z kontroly fyziky** (verze fyziky 7)

- *Kolo nevidělo průhyb neděleného pole kolejiště.* Pole 6 m kmitá nad pásmem 30 Hz, proto se skrytě nedělilo, a kloubový prut bez styčníku uprostřed ukazuje kolu rovnou tětivu. Mostovka silnice a koleje se teď dělí vždy aspoň na dva díly; lávky zůstávají, jak byly (chodec jde pomalu). Vozy se na vlně průhybů houpou, nejvíc kolem 55 km/h (viz „Kolejiště“ výše); na referenční mosty to má vliv do 5 %.
- *Brzdná síla mizela skokem.* Po zastavení se most rozkmital o ±9 cm a vodorovná reakce vycházela o polovinu větší než kvazistatická; o zlomení pilíře pak rozhodovala fáze kmitu při rozjezdu. Síla teď nabíhá a doznívá lineárně (vlak 1,5 s, auto 0,3 s), impuls zůstává hmotnost × změna rychlosti.
- *Přenos tíhy mezi nápravami nesplňoval rovnováhu momentů* (u čtyř náprav dával jen dvě třetiny klopného momentu a druhé dvojkolí předního podvozku odlehčoval). Nápravy se teď přitěžují úměrně vzdálenosti od těžiště; u dvou náprav vychází totéž co dřív.
- Úroveň 6-03 padala s holými pilíři jen díky dynamice a o chlup (využití 1,001 až 1,19, staticky 0,90). Brzdění je teď 2,5 m/s²: holé pilíře se zlomí i s těžkými pásy a s šestimetrovou příhradou (oba mosty jsou mezi těmi, které neprojdou).
- Opravené popisy: co na styku přidá lokomotiva a co vůz, vlastní frekvence vozidel v komentářích modelů, označení loženého vozu.

**Zapracováno z recenze kódu**

- *Vlak s výchozím zpomalením nezastavil tam, kde měl.* Brzdná dráha 139 m se do rozjezdu před mostem nevešla a plán ji mlčky ořízl: vlak zastavil až 76 m za místem. Kdo má na mostě zastavit, vyjíždí teď o brzdnou dráhu dřív (test hlídá polohu zastavení).
- Ukázky kapitoly 6 běží v prohlížečovém testu; ukázka mostu o dvou patrech má ve výřezu i vozidla horního patra.
- Pohodlí cestujících se měří u každého autobusu a osobního vozu zvlášť a jen po dobu, kdy sám jede po mostě; počítá se jen vozidlo, které most přejelo (spadlý autobus už nehlásí „nepřijatelné“). Kde jede autobus i osobní vůz, mluví řádek výsledku a medaile obecně o cestujících.
- Kontrola dat úrovně odmítne překlep v údajích vlaku, rozestup u lokomotivy, kolej bez kolejiště v povolených prvcích, bonus za pohodlí bez cestujících a trasy různého rozpětí.
- Pražce na předmostí stojí při posunu pohledu na místě. Regresní sada má scénář s vlakem (styky, brzdění, podvozky), takže stránka shody výpočtu hlídá i tyto cesty.

**Zapracováno z hraní**

- *Špatná nebo chybějící mostovka: vozidla propadla a hra neřekla proč.* Kolejiště jde položit jen na kolej a silniční mostovka na kolej ne (s hláškou při kreslení); když někdo spadne a na trase kus mostovky chybí, výsledek řekne kde. U mostu o více patrech jsou nivelety popsané slovy.
- *Vlak se za mostem rozpadal.* Kdo most přejel, jede dál po předmostí a je vidět, dokud nevyjede z obrazu.
- *Vlak zakrýval příhradu a čísla.* Skříně vozů jsou poloprůhledné, čísla využití se kreslí přes vozidla, sběrač lokomotivy je stažený.
- *6-04 byla příliš snadná a varování nic nestálo.* Silnice je devět metrů nad kolejí: lehké svislice u podpor vybočí a most spadne (je mezi mosty, které neprojdou). Inženýrský rozpočet (2 150 000 Kč) je těsně nad mostem s těžkými krajními svislicemi; referenční most pro průchod má těžké všechny svislice a rozpočtovou medaili nedá.
- *6-03: rada posílala do pádu.* Zadání říká, že každé pole potřebuje vlastní příhradu a že vzpěry z půlky pilíře mají být z těžkého profilu; referenční řešení vedou vzpěry ze styčníku, kde editor pilíř dělí sám. Ukázka se dívá na jeden pilíř zblízka.
- *6-02: ukázka byla řešením a vlevo se most lámal, i když text mluví o tuhosti.* Ukázka teď srovnává dvoumetrovou a osmimetrovou příhradu: obě vlak unesou, v mělké cítí cestující 2,2 m/s², v hluboké 0,2. Pohodlí ve vlaku se neřadí do tříd pro lávky, ale poměřuje s mezí velmi dobrého pohodlí podle normy (1 m/s²).
- Texty, které neseděly s čísly (síla brzdícího vlaku, průhyb, styky při stovce, „vybočí“ u prutu, který selže tlakem), a čeština.
- Zrcadlení spojí pás dotažený k ose s jeho obrazem v jeden prut (kloub na ose by tlačený pás složil). Dlouhý jízdní řád se v úzkém okně dá posunout.

**Nezapracováno (a proč)**

- **Styky kolejnic a trolej nejsou na výkresu vidět.** Polohy styků zná až plán provozu ve zkoušce; kreslení patří do doladění (M8).
- **Horní lišta se v okně užším než asi 1000 px nevejde** (týká se všech kapitol). Do M8.
- **Spadlému vozu v 6-04 terén vykopne podvozek, který je ještě v tunelu.** Jen vzhled pádu, výsledek zkoušky nemění.
- **Zvuk v 6-04:** spáry obou mostovek jsou v jedné množině a kola vlaku klapou i na spárách silniční mostovky. Zvuky jsou pracovní, řeší se v M9.
- **Trosky vozů se po pádu prolínají;** tunel je jen nevyšrafovaný obdélník s portálem. Na technickém výkresu snesitelné.
- **Úroveň starší verze s trasou „kolej“ a autem** by nově neprošla kontrolou; žádná taková neexistuje.
- **Tvar styku** (zaoblené V) dává proti jedinému zlomu při 80 až 100 km/h až o polovinu větší ráz lokomotivy; řád i nezávislost na nákladu sedí. Parametry Jenkinsova vzorce z normy se recenzentovi dohledat nepodařilo.
- Mrtvý kód (`jeVozidlo` už jen v testech, příznak `predbezne`) zůstal; nic neovlivňuje.

## M4c — výsledek

Zpětná vazba hráčů a deník hraní. Popis pro zadavatele, včetně toho, co nastavit v Netlify, je v `docs/ZPETNA-VAZBA.md`.

**Ve hře**

- Tlačítko **Napiš nám** v přehledu kampaně, v liště úrovně (v úzkém okně jen dole v paletě) a v panelu výsledku otevře okno: druh zprávy (něco nefunguje, obtížnost, nápad, pochvala, jiné), text s počitadlem znaků, jak hra baví (1 až 5), nepovinný e-mail a přílohy (most z výkresu a posledních nejvýš 150 kroků).
- **Deník hraní** (`src/denik/`): otevření a opuštění úrovně s časem, každý nakreslený prut (prvek, odkud kam, počet dílů), ostatní úpravy mostu, nástroje, každá zkouška s celým mostem a výsledkem (průchod, medaile, cena, využití, první porušení, kmitání, doba výpočtu), zkouška, kterou hra nepustila, a proč, dopnutí lan, zavření zadání, ovládání a chyby prohlížeče. Anonymně: náhodné číslo hráče v prohlížeči, žádné jméno ani adresa.
- **Zapnuto, jde vypnout** (rozhodnutí zadavatele): první návštěva upozorní, že hra anonymní záznam odesílá autorům a že jde vypnout; vypínač je v přehledu a v okně zpětné vazby a po vypnutí hra potvrdí, že se už nic neodesílá. S vypnutým záznamem se neposílá nic; zpětná vazba ano, je to výslovná zpráva. Adresa s `?zaznam=vypnout` záznam v prohlížeči potichu vypne (pro zkoušení autorů; nesou ji odkazy ze stránky správce).
- Odesílá se po dávkách (40 událostí nebo 20 s, po výsledku zkoušky a při opuštění stránky přes `sendBeacon`). Po třech nezdarech si deník dá pět minut přestávku; bez serveru (místní spuštění) tedy hře nic nechybí.

**Na serveru** (`src/server/`, funkce v `netlify/functions/`)

- `POST /api/denik` a `POST /api/vazba` přijímají jen žádosti ze stejného webu, kontrolují tvar a velikost dat (dávka do 96 kB, zpětná vazba do 400 kB) a ukládají do Netlify Blobs. Formulář má skryté pole jako past na roboty.
- `/api/sprava` vydává data jen s heslem správce (proměnná prostředí `MM_SPRAVCE_HESLO`, aspoň 8 znaků; bez ní odpovídá 503). Umí seznam a detail zpětné vazby, změnu stavu řešení s poznámkou, dny a sezení deníku, souhrn za den nebo období, vývoz dne po částech a mazání.
- **Souhrn** se počítá z „výtahů“ dnů (`src/denik/souhrn.ts`): co se o kterém hráči ve které úrovni ví. Výtahy jdou slučovat, takže souhrn za měsíc nečte znovu všechny dávky. Klíč dávky začíná časem příjmu, nové dávky tedy přibývají na konec; výtah dne si pamatuje klíč poslední započtené dávky a další žádost čte jen to nové. Platí to i pro dnešek; den s víc než 400 dávkami se dopočítá na víc žádostí a po půlnoci (UTC) se jednou přepočítá celý.
- Obsluha pracuje se standardními `Request` a `Response` a s úložištěm za rozhraním `SkladZaznamu`, takže stejný kód běží ve funkcích i v testech.

**Stránka správce** (`/sprava.html`): zpětná vazba se stavy nová → řeší se → vyřešeno / zamítnuto, s poznámkou, přiloženým mostem nakresleným na výkresu úrovně, kroky před odesláním a skokem na sezení hráče v deníku; deník po dnech s tabulkou po úrovních (hráči, průchody, zkoušky a minuty do průchodu, medaile, cena průchodu proti rozpočtům, použité prvky, důvody pádů) a sezení krok za krokem.

**Jak je to ověřeno**

- `test/denik.test.ts`: sbírání a odesílání ve hře, kontrola příchozích dat, příjem, správa s heslem, souhrny a jejich slučování, mazání a skutečná knihovna Netlify Blobs proti jejímu místnímu serveru.
- `test/e2e/denik.e2e.ts`: hra v prohlížeči proti skutečné serverové obsluze zapojené do náhledového serveru: upozornění, stavba myší a zkouška, obsah deníku, zpětná vazba s mostem, vypnutý záznam, stránka správce od špatného hesla po smazání dne.

### Nezávislé recenze M4c (22. 11. 2026)

Dvě recenze nad hotovým milníkem: recenze kódu se zaměřením na bezpečnost a soukromí a vyzkoušení v prohlížeči očima hráče i zadavatele (stránka správce). Recenze kódu nenašla žádnou cestu, jak číst nebo mazat data bez hesla, ani způsob, jak dostat cizí skript na stránku správce.

**Zapracováno z recenze kódu**

- *Vypnutý záznam se po návratu tlačítkem Zpět ignoroval a dávky se přepisovaly.* Stránka vrácená z paměti prohlížeče se teď načte znovu, vypínač se čte z paměti před každým odesláním a platí hned ve všech panelech, čísla dávek se berou z paměti panelu a server nic nepřepíše (klíč dávky má náhodný dovětek).
- *Vypnutí posílalo i to, co čekalo ve frontě.* Teď odejde jen zpráva o vypnutí.
- *Bez paměti prohlížeče se záznam s každou stránkou znovu zapnul.* Volby se drží aspoň v paměti panelu; bez jakékoli paměti se deník nevede.
- *Veřejné adresy šly zneužít k zahlcení a k zamčení správy.* Omezení počtu žádostí u funkcí, strop zpráv na den, žádost bez hlavičky Origin se odmítá, seznam zpětné vazby se čte z malých záznamů a po stránkách, přihlášení správce nezávisí na načtení dat.
- *Vymyšlená dávka kazila statistiky.* Souhrn bere jen známé prvky a způsoby porušení a časy a ceny v rozumných mezích; texty a čísla v událostech mají meze už při příjmu.
- *Souhrn řadil sezení hráče podle čísla, ne podle času.* Sezení nese čas začátku, podle kterého se řadí i klíče v úložišti.
- *Při výpadku se ztrácely části dělené dávky a deník to po třech nezdarech vzdal natrvalo.* Nedoručené části se vracejí do fronty; po třech nezdarech pět minut přestávka; žádost odmítnutou natrvalo neopakuje.
- *Náhledy a ostrý web sdílely data.* Mají každý své úložiště a druh nasazení se bere z kontextu funkce (proměnná `CONTEXT` za běhu funkce není).
- Drobnosti: upozornění na záznam i v paletě úrovně (hráč s rozestavěným mostem zadání nevidí), Enter v poli e-mailu zprávu odešle, prázdný jazyk prohlížeče nevadí, chyby prohlížeče se nezapisují donekonečna, čas v úrovni běží jen s viditelnou stránkou, heslo správce jen bez diakritiky (hlavička žádosti jiné nesnese), vývoz a souhrn po menších částech.

**Nezapracováno z recenze kódu (a proč)**

- **Deník je anonymní jen do chvíle, kdy hráč napíše kontakt.** Zpětná vazba nese číslo hráče, aby šlo dohledat, co před zprávou dělal; je to záměr a okno zpětné vazby to hráči říká.
- **Souhlas předem.** Hra ukládá číslo hráče a vede statistiku s upozorněním a vypínačem, ne se souhlasem předem (tak to zadavatel 22. 11. zvolil). Pro zveřejnění širšímu publiku je to k rozhodnutí; viz `docs/ZPETNA-VAZBA.md`.
- **Heslo správce je jedno pro všechna nasazení.** Kdo by nasadil vlastní kód jako náhled, dostal by se k němu; Netlify cizí náhledy drží ke schválení. Popsáno v `docs/ZPETNA-VAZBA.md`.
- **Nad 200 různých textů chyb za den** nedává sloučení výtahů přesně totéž co výpočet najednou. Strop chrání před zahlcením; běžný den k němu nedojde.
- **Nečinnost hráče u viditelné stránky** se do času v úrovni počítá.

**Zapracováno z vyzkoušení v prohlížeči**

- *Souhrn dneška byl oříznutý na prvních 400 dávek.* Dávky se ukládají pod klíčem, který začíná časem příjmu, a výtah dne se dopočítává průběžně i pro den, který ještě běží (viz výše). Seznam sezení dne ukazuje, kdy dávky přišly.
- *Upozornění neříkalo, že záznam někam odchází.* Nový text: hra záznam odesílá autorům, co v něm je a že jde vypnout. Po vypnutí zůstane potvrzení, že se už nic neodesílá.
- *Okno zpětné vazby:* poděkování bez čísla zprávy a ne ve varovné barvě, počitadlo znaků, přílohy předem odškrtnuté u hráče s vypnutým záznamem, popis příloh říká, odkud kroky jsou, odeslání má časový limit 20 s a při nezdaru hra řekne, jak dlouho text vydrží.
- *Stránka správce:* detail zprávy drží u horního okraje okna (dřív zůstával nahoře mimo obraz), dlouhé slovo ve zprávě se zalomí, správné tvary počtů, srozumitelnější názvy sloupců, dny označené jako UTC, skok ze zprávy na sezení hráče, hra se ze správy otevírá v novém panelu a s vypnutým záznamem.
- *„Záznam si vypnulo“ počítalo i hráče, kteří ho zase zapnuli.* Počítá se poslední stav.
- *První klik mimo kreslení zapsal do deníku změnu stavby, která se nestala;* zkouška odmítnutá kvůli rozpočtu v deníku chyběla. Obojí opraveno.
- *Věta „most nemá klidovou polohu“ se ukazovala i u mostu, který prošel.* Teď jen u neúspěchu.
- *Lišta úrovně byla v úzkém okně přeplněná.* „Napiš nám“ je i dole v paletě a pod 1 180 px šířky zůstane jen tam; na telefonu zmizí z lišty přehledu nápis Kampaň.

**Kontrola nového ukládání deníku** (třetí nezávislý pohled, jen na přestavbu úložiště a souhrnu)

Náhodné zkoušky s tisícem dávek přes půlnoc, se souběžnými žádostmi správce a s mazáním po částech daly vždy stejný souhrn jako výpočet najednou; chybu, která by dávku na serveru započetla dvakrát nebo ji vynechala, kontrola nenašla. Zapracováno:

- *Dvě dávky téže stránky se mohly cestou předběhnout* (výsledek zkoušky odešel, zatímco předchozí dávka ještě letěla) a souhrn je pak četl v opačném pořadí. Hra posílá dávky po jedné a souhrn si dávky jednoho sezení srovná podle čísla dávky.
- *Dávka, kterou server uložil, ale odpověď se ke hře nedostala, se započetla dvakrát.* Hra ji posílá znovu beze změny pod stejným číslem a souhrn stejnou dávku podruhé přeskočí.
- *Záznamy uložené starším tvarem klíče* (jen v úložišti náhledů) zdržovaly souhrn dneška; souhrn, seznam sezení a vývoz je vynechávají, smazání dne je odstraní.
- *Potvrzení „záznam je vypnutý“ zůstalo viset, když hráč záznam zapnul jinde;* parametr `?zaznam=vypnout` zůstával v adrese a šířil by se se zkopírovaným odkazem. Opraveno; zpětná vazba má na odeslání minutu (s přiloženým mostem je větší).

Zůstává: srovnání pořadí a přeskočení dvojí dávky fungují jen mezi dávkami, které souhrn čte najednou (nejvýš 400 za sebou). Dvojice rozdělená touto hranicí se započte, jak přišla; je to vzácné a týká se jednoho hráče.

**Nezapracováno z vyzkoušení (a proč)**

- **Obrazovka úrovně na šířku telefonu** se nedá pohodlně ovládat. Hra je stavěná pro počítač a tablet; telefon patří do M8 (doladění).
- **Filtr souhrnu podle verze hry** a **upozornění na neuloženou poznámku správce** by se hodily, ale nejsou nutné pro první sběr dat; zapsáno pro M8.
- **Události se ztratí, když prohlížeč spadne nebo ho systém ukončí** dřív, než stihne odeslat poslední dávku (nejvýš 20 s hraní). Prohlížeč pro to spolehlivý prostředek nedává.

**Co ověřeno není**

- Funkce na Netlify: z vývojového prostředí se zavolat nedají. První skutečné ověření je náhled pull requestu; správu jde vyzkoušet až po nastavení hesla. Zvlášť: zda Netlify přijme zapsané omezení počtu žádostí, zda funkce pozná druh nasazení a zda kontrola hlavičky Origin sedí s adresou, pod kterou funkce žádost vidí (kdyby ne, deník by končil chybou 403 a na stránce správce by žádný nebyl).
- Zátěž: jak rychle Netlify Blobs čte stovky dávek najednou. Souhrn je proto stavěný tak, aby se dal dopočítat na víc žádostí.

## M4b — výsledek

Čtvrtá kapitola: údolí. Pilíře, svary, lana s napínáky, zavěšený a visutý most; tahač s návěsem a nadměrný náklad.

**Lana a napínák** (`src/data/katalog.ts`, `src/zkouska/stavba.ts`)

- **Lano** (2× spirálové lano ⌀ 40 mm, pevnost 2,6 MN, 1 800 Kč/m, do 60 m) umí jen táhnout. Nově je i **nosné lano** se čtyřnásobným průřezem (2× ⌀ 80 mm, 10,6 MN, 6 000 Kč/m): hlavní lano visutého mostu obyčejné lano neunese. V koncepci původně nebylo.
- **Napínák mění délku lana.** V paletě je jako přídavek (klik na Napínák lana, pak na lano) a nastavení se ukáže i hned po nakreslení lana. Točí se po milimetrech (se Shiftem po centimetru) a ukazuje „dotaženo o 47 mm“ nebo „povoleno o 7 mm“ a k tomu tah, který lano nese pod vlastní tíhou mostu (z rozboru v pomocném vlákně). V návrhu se ukládá jako předpětí, tedy podíl pevnosti, kterým by lano táhlo, kdyby se jeho konce nehnuly; smí být záporné (lano delší než nakreslené) i větší než 1. Nové lano je dotažené na 5 %, aby neviselo.
- *Odchylka od koncepce:* koncepce mluví o předpětí lana. Závěsy visutého mostu se ale musí přizpůsobit tvaru nosného lana o desítky centimetrů oběma směry, což jako „podíl pevnosti“ nedává smysl. Hráč proto vidí délku a skutečný tah; předpětí zůstalo jen ve formátu návrhu.

**Automatické dopnutí lan** (`src/zkouska/dopnuti.ts`; tlačítko Dopnout lana v paletě, klávesa N)

- Najde nastavení napínáků, se kterým mostovka pod vlastní tíhou drží nakreslený tvar, pylony se nenaklánějí, žádné lano nevisí (nejméně 1 % pevnosti) a žádné nenese pod vlastní tíhou mostu víc než 70 % pevnosti (po recenzích; viz níže). Tlumená Gaussova–Newtonova metoda nad maticovou statikou: vliv dotažení každého lana se spočítá z tečné matice tuhosti v klidové poloze, oprava metodou nejmenších čtverců, most se znovu ustálí a tak dokola. Lana, která by oprava povolila, se drží podmínkou.
- Počítá se v pomocném vlákně (zpráva `dopnuti`), výsledek je jeden krok historie a jde vzít zpět. Zavěšený most dopne za 0,3 s (mostovka z 62 mm na 0,5 mm), visutý za 0,7 s (z 80 cm na 0,5 mm). Špatně nakreslené nosné lano (do „V“, „schody“) zvládne na pár centimetrů, ale trvá to až deset sekund; hra pak poradí nakreslit lano jako oblouk.
- **Nosné lano visutého mostu se pod tíhou vyrovná do oblouku samo** a napínákem se s tím nic nenadělá; dopnutí proto mění hlavně délky závěsů. Bez něj mostovka visutého mostu klesne až o 80 cm a podvalník po ní neprojede.

**Ustálení časovou simulací** (`src/jadro/ustaleni.ts`, koncepce 7.8): povolené lano nemá v nakreslené poloze příčnou tuhost a přímý výpočet rovnováhy na něm selže. Most se pak nechá pod tíhou usednout s kinetickým tlumením a výsledek se doladí přímým výpočtem. Používá to zkouška, rozbor i dopnutí (`najdiKlid`).

**Pilíř** (železobeton 1 × 2 m, 15 000 Kč/m, do 12 m): smí stát jen na základu vyznačeném v úrovni nebo na jiném pilíři (pravidlo `pilir-mimo-zaklad`). Je monolit: do styčníků je vetknutý po celé výšce, takže několik dílů nad sebou tvoří jeden sloup; ostatní pruty na něm leží kloubově, dokud styčník není svařený. Výborně snáší tlak, v ohybu se křehce zlomí.

**Svar** (1 500 Kč za každý prut ve styčníku): přídavek v paletě; klik na styčník ho svaří nebo svar zruší, s vybranými styčníky je svaří najednou (klávesa S). Svařený styčník přenáší ohyb. Na výkresu je plný čtvereček.

**Plastické klouby**: záznam zkoušky nese místa, kde se tvárný prut trvale ohnul, a kolik mezního natočení už je pryč; při přehrávání je označí prstenec od žluté po červenou.

**Nadměrný náklad** (`src/zkouska/vozidla.ts`): 120 t, 10 km/h, těžký tahač a podvalník s osmi řadami kol po 11,25 t; žádná řada nenese víc než 11,5 t.

**Kapitola 4 – Údolí** (využití nejvíc namáhaného prutu):

| Úroveň | Rozpětí | Provoz | Čemu učí | Průchod / rozpočet / mistrovská | Co neprojde |
|---|---|---|---|---|---|
| 4-01 Tři pole | 54 m, dva základy v řece | 2 tahače s návěsem, nákladní auto, 2 auta | pilíře zkrátí rozpětí | 38 / 46 / 29 % | tytéž příhrady bez pilířů; mostovka na pilířích bez příhrad |
| 4-02 Bez jediné vzpěry | 48 m, tři základy, nad vozovkou se nestaví | kolona 3 nákladních aut, autobus, tahač | svar: spojitý nosník a rám | 80 / 80 / 55 % | bez svarů; svary jen nad pilíři; bez středního pilíře (plastické klouby) |
| 4-03 Na lanech | 60 m, základ uprostřed | kolona 4 nákladních aut, autobus, tahač | zavěšený most, kotevní lana, dopnutí | 42 / 58 / 32 % | bez lan; bez kotevních lan (pylon se zlomí); pylon 8 m |
| 4-04 Náklad století | 72 m, pylony na březích, kotvy v zemi | podvalník 120 t, 2 nákladní auta | visutý most, nosné lano, dopnutí | 58 / 66 / 54 % | nedopnutá lana (prověsí se); obyčejné lano místo nosného; bez kotevních lan |

V 4-01 dostane rozpočtovou medaili most se šikmými vzpěrami z půlky pilířů. V 4-03 a 4-04 rozhoduje výška pylonu: nižší je levnější a víc namáhaný, vyšší naopak.

Každá úroveň má ukázku a odstavec „Ve skutečnosti“ (viadukt Millau, první svařovaný silniční most v Maurzycích, zavěšený most ve Strömsundu, most 1915 Çanakkale). Zdroje jsou v popisu pull requestu.

**Jak je splněno kritérium milníku**

- *Visutý a zavěšený referenční most unese kolonu kamionů* (`test/lana.test.ts`): kolona čtyř nákladních aut přejede oba referenční mosty bez porušení, využití pod 70 %.
- *Úrovně projdou testem vyhratelnosti*: všech dvacet úrovní, každá medaile i mosty, které neprojít mají.
- Dopnutí: referenční mosty kampaně jsou dopnuté (mostovka pod vlastní tíhou do 2 mm od výkresu), výsledek dopnutí odpovídá tomu, co most opravdu dělá, a tah v nosném laně sedí se vzorcem pro parabolu.
- Testy: 804 jednotkových, 136 kontrol v prohlížeči (z toho 11 nových v `test/e2e/udoli.e2e.ts` a 4 nové ukázky).

**Co se při kalibraci ukázalo**

- **Zavěšený most bez kotevních lan nevydrží ani jedno nákladní auto.** Lana z pole táhnou hlavu pylonu k zatížené straně a betonový pylon se v ohybu zlomí. Kotevní lana do opěr to vyřeší; je z toho ukázka úrovně 4-03.
- **Svařená mostovka visutému mostu škodí.** Nosné lano se pod podvalníkem přetvoří o desítky centimetrů a tuhá mostovka se s ním musí ohnout; kloubová to udělá bez namáhání. Skutečné visuté mosty mají ztužující nosník dimenzovaný právě na tohle.
- **Pylon visutého mostu nesmí stát ve styčníku mostovky.** Vodorovné síly z mostovky by ho ohýbaly. Základy pylonů jsou proto čtyři metry za opěrami.
- **Mostovka se pod podvalníkem smí prohnout nejvýš o 1,5 m**; víc se počítá jako pád (pravidlo existuje od M2). U nedopnutého visutého mostu rozhoduje právě to, nic se nezlomí.

**Oprava jádra.** Díly svislého lana, které po zřícení dopadly na stejné místo terénu, měly nulovou délku a výpočet se na dělení nulou rozpadl. Takový díl teď bere směr z výchozí polohy (lano v tom stavu nic nenese); totéž tlumič.

**Formát návrhu má verzi 3**: předpětí lana smí být záporné i větší než 1. Starší návrhy se načtou beze změny.

**Verze fyziky zůstává 5.** Výsledky dosavadních úrovní i otisky regresní sady jsou stejné. Lana a pilíře hráč dosud použít nemohl, takže jejich změny (ustálení, vetknutý pilíř) žádný uložený rekord neovlivní.

**Drobnosti**

- Ukázka v okně se zadáním se zvětší tak, aby se do ní vešly oba mosty celé (pylony, kotevní lana).
- Při přehrávání se nekreslí skryté dělicí styčníky lan; lano vypadá jako lano, ne jako řetěz.

### Nezávislé recenze M4b (22. 11. 2026)

Tři čerstvé recenze nad hotovým milníkem: recenze kódu, hraní kapitoly 4 v prohlížeči očima nováčka a nezávislá kontrola fyziky (vlastní řešič řetězovky, rámová statika, mezní plastická analýza). Kontrola fyziky potvrdila, že lana, oba referenční mosty s lany, zatížení pilířů, plastické klouby i nadměrný náklad sedí s ručním výpočtem většinou hluboko pod 1 %; dosavadní úrovně mají stejné otisky jako na `main`.

**Zapracováno**

- *Editor.* Právě nakreslené lano (a lano vybrané nástrojem Napínák) zůstává vybrané jen kvůli napínáku: volba jiného prvku v paletě ho už nepřepíše a zrcadlení se jím neomezí (dřív se poslední díl nosného lana potichu změnil na obyčejné lano). Lano změněné na jiné lano si nechá napínák. Zrcadlení výběru se ohlásí. Dlouhý tah mostovky nebo pilíře se sám rozdělí na stejné díly (náhled ukáže „10 × 6 m“).
- *Dopnutí.* Horní mez tahu 70 % pevnosti (rovné nosné lano už dopnutí „nedotáhne“ na třicetinásobek pevnosti; řekne, že tvar nedrží, a poradí průvěs nebo vyšší pylony). Dolní mez tahu jen 1 % (pětiprocentní byla u silných lan staticky nesplnitelná a kazila tvar). Vodorovná poloha styčníků pylonu má menší váhu (dopnutí nerovná ohyb pylonu kotevními lany). Výsledek nikdy není horší než vstup; most s vratkou klidovou polohou a lana bez mostovky a pylonu vracejí „nejde“. Opakovaný stisk N už nefrontuje další výpočty. Referenční mosty mají napínáky přepočítané (`PREDPETI`).
- *Zkouška.* Lano, které by ve výchozím stavu neslo víc než trojnásobek pevnosti (napínák v krajní poloze), se přetrhne už při napínání: je to první událost v čase nula a díly lana se povolí. Dřív přetržení vymrštilo zbytek mostu rychlostí přes 2 000 m/s a hra hlásila „výpočet se rozpadl“. Výsledek nese průvěs mostovky v klidu (`pruvesVKlidu`) a u mostu s lany, který neobstál a visel přes 10 cm, poradí dopnutí.
- *Ustálení.* Kus ve volném pádu se pozná hned (ne až po třiceti sekundách děje), stav dál než 6 m od výkresu se nebere ani jako vyvážený, neplatné číslo se nepočítá za klid, ustálení nenechá v prutech trvalé přetvoření. Body, kde se stýkají jen lana, smějí dál (volně visící lano už mostu nebere klidovou polohu); podpory ne. Soustava ze samých povolených lan má platný krok výpočtu (dřív NaN a zkouška bez provozu neskončila).
- *Pravidla.* Na základ patří jen pilíř (v 4-01 šly místo pilířů postavit ocelové sloupy a pilíř nebyl potřeba) a pilíř se smí naklonit nejvýš o polovinu výšky (položený sloužil jako betonový trám čtyřikrát únosnější než mostovka).
- *Obrazovka.* Nastavení výběru (napínák, svar, závaží, tlumič) drží u spodního okraje palety, takže je vidět i v okně vysokém 720 px; tlačítko „Jdu stavět“ zůstává na dohled; panel výsledku je nad popisovým polem a milionové ceny se do pole vejdou; svar má tmavý obrys a křížek; popisek „základ“ je vidět i při oddálení; znaménko u lana odpovídá tlačítkům napínáku (+ dotaženo).
- *Texty výsledku.* Bez „tah, tah“, přetržené lano je „lano se přetrhlo“, stejný prut ve stejném okamžiku jen jednou, „most obstál, i když prut nevydržel“, vysvětlení momentu těsně pod únosností (vyčerpaná tvárnost), pohodlí v autobusu bez známky tam, kde se nehodnotí, a „neměřeno“ místo nuly; srozumitelnější „dopnout nejde“ a návod k napínáku.
- *Kampaň.* Úroveň s rozestavěným mostem zůstává odemčená, i když před ni přibyla nová kapitola.

**Nezapracováno (a proč)**

- **Vlastní tíha svařených prutů je soustředěná do styčníků bez momentů vetknutí.** U spojité svařené mostovky a rámu (4-02) jsou podporové momenty od vlastní tíhy o 6 % menší a momenty v poli o 6–13 % větší než podle rámové teorie; rozhodující průřez mistrovského mostu 4-02 by měl 57 % místo 54,6 %. Kloubové mostovky (všechny starší úrovně) jsou přesné. Oprava je změna jádra pro všechny pruty s tuhými konci, tedy nová verze fyziky a nové otisky všech úrovní; udělá se na začátku M5 (železnice bude spojité nosníky potřebovat), ne v rámci slučování M4b.
- **Pravidlo pádu 1,5 m proti poddajnosti visutého mostu.** Referenční mosty 4-04 se pod podvalníkem prohnou o 1,0–1,3 m (statika sedí) a mistrovský je mezi nimi nejblíž meze. Pravidlo se měří od spojnice trasy. Nechává se; k přezkoumání v M8 spolu s laděním kapitoly.
- **Vratká rovnováha se bere jako klidová poloha** (vzpínadlo z lan pod kloubovou mostovkou, pylon nad Eulerovou silou). Dopnutí takový most odmítne, zkouška ho pustí a provoz ho shodí. Přímý výpočet rovnováhy selhává, když lano při zatížení povolí; používá se jen pro brnknutí do 8 kN, kde se to neprojeví.
- **Modelové volby pilíře a průřezu:** vzpěrná délka pilíře je nakreslený díl, ohybová únosnost pilíře je štědrá (9,3 MNm proti odhadu 4–6 MNm), plastický moment se zmenšuje i tlakem (u ocelobetonu přísné), podpory drží i tah (kotvy 4-04 až −4,6 MN). Na výsledky současných úrovní nemá nic z toho vliv; zapsáno pro M8.
- **Dopnutí špatně nakresleného nosného lana** („V“, „schody“) trvá až deset sekund; hráč dostane radu, tvar se neopraví sám.
- **Hraní:** v 4-03 dopnutí nic nezmění na medailích (N se vyplatí až v 4-04), 4-02 nemá rozhodování (svařit vše stačí), mistrovská 4-01 je snazší než rozpočtová. Ladění obtížnosti kapitoly patří do M8, až budou data z deníku hraní (M4c).
- **Drobný vzhled:** název úrovně se v režimu zkoušky zkracuje, jízdní řád v 4-03 a 4-04 ořezává osa frekvencí, v okně širokém 1 024 px se zmenší časová osa, popisky využití se u visutého mostu při oddálení překrývají, nadměrný náklad projíždí pod prověšeným nosným lanem bez kolize, graf „průhyb uprostřed“ v 4-03 měří u pylonu, čísla prutů ve výsledku nejsou na výkresu. Na M8.
- **Mechanismus neoznačí volné styčníky.** Když most nemá klidovou polohu, text to říká a přehrání ukáže, kde se láme; zvýraznění volných kloubů přímo na výkresu zatím není.

**Co ověřeno není**

- Jak se lana a dopnutí ovládají rukou: testy v prohlížeči kreslí a klikají, ale pohodlí neposoudí.
- Dopnutí mostů, které nejsou zavěšené ani visuté (lana jako táhla příhrady, vzpínadla): mělo by fungovat stejně, zkoušené je jen na referenčních mostech a několika vadných.

## M3b — výsledek

Pátá kapitola: lávky ve městě, po kterých nejde útvar, ale dav. K tomu laděný tlumič a nástroje, kterými hráč vidí, proč se most houpe: rezonanční křivka, tvary kmitání, budič, grafy a záznam porušení.

**Nový provoz** (`src/zkouska/vozidla.ts`, `provoz.ts`)

| Provoz | Jak se chová |
|---|---|
| Dav | Řady přes šířku mostovky, 1,1 m/s. Každá řada má svůj krok kolem 1,7 Hz (rozptyl 0,15 Hz) a svou fázi. Lidé v řadě nejdou v taktu, takže síla řady roste s odmocninou z počtu lidí, ne s počtem. |
| Běžecký závod | Řady nejvýš po třech, 3 m/s, každý svým tempem v úzkém pásmu (rozptyl 0,07 Hz kolem tempa z úrovně). |
| Průvod s kapelou | Vpředu kapela (třetina lidí) pochodem přesně v taktu, za ní volně jdoucí dav. |
| Skákající dav | Dojde doprostřed mostu, zastaví, skáče v taktu po zadanou dobu a odejde. Doskok má špičku kolem 2,7 váhy a budí i na dvojnásobku a trojnásobku rytmu. |

- **Ztráta kroku** (koncepce 7.7, `src/jadro/bremena.ts`): když se mostovka pod člověkem houpe víc než 2,5 m/s², jeho budicí síla slábne; nad 6 m/s² z ní zbývá čtvrtina. Rezonance tak neroste donekonečna.
- **Výsledek počítá lidi**, ne řady, ve kterých je simulace vede: „Přešli a přejeli všichni (120)“.
- **Požadovaný komfort úrovně** (`nejhorsiKomfort`): úroveň může chtít klidnější most než jen „ne nepřijatelný“. Nábřeží (5-01) smí kmitat nejvýš 0,5 m/s².

**Laděný tlumič** (`src/data/katalog.ts`, `src/zkouska/stavba.ts`)

- Závaží na pružině s tlumičem, zavěšené metr pod styčníkem mostovky. Výběr styčníku a klávesa L; závaží po 50 kg až do meze úrovně, ladění po 0,05 Hz v rozsahu 0,8–6 Hz. Stojí 30 000 Kč za kus a 30 Kč za kilogram.
- Nový tlumič se sám naladí na první vlastní frekvenci mostu s lidmi; doladit ho musí hráč.
- Zrcadlení tlumiče přenáší. Po zřícení mostu závaží odpadne.

**Analytický panel** (klávesa A nebo tlačítko dole; `src/hra/uroven.ts`, `src/vykres/grafy.ts`)

- *Při stavbě*: **rezonanční křivka** (jak silně mostovka odpoví na buzení v kterém rytmu, pro prázdný most i most s lidmi, s pásmy kroků z jízdního řádu) a **tvary kmitání** (tři nejnižší; po kliknutí se most na výkresu rozhýbe). Křivku počítá `src/jadro/odezva.ts` modální redukcí v pomocném vlákně po každé úpravě. Svislé měřítko si pamatuje nejvyšší špičku, aby bylo vidět, o kolik ji tlumič srazil; kliknutí na graf ho přizpůsobí.
- *Při zkoušce*: průběhy v čase (průhyb uprostřed, kmitání mostovky s vyznačenou mezí, využití vybraného prutu), **síly ve vybraném prutu** (osová síla, moment, co rozhoduje a kolik z únosnosti) a **reakce podpor**.
- V úrovních s rezonanční křivkou je panel otevřený od začátku.

**Budič** (klávesa U; `src/zkouska/budic.ts`)

- Kliknutím na styčník do něj budič začne tlačit a tahat silou 2 kN. Buď **přeladí celý rozsah** 0,5–6 Hz tam a zpět (80 s) a řekne, kde most rezonuje, nebo buší **ve stálém rytmu** (14 s) a změří jeden bod. Po přeladění se sám nastaví na nalezený rytmus.
- Co naměří, se kreslí přes spočítanou rezonanční křivku (tenká čára a tečky), takže hráč vidí, že výpočet a pokus říkají totéž. Do medailí se nepočítá.
- *Odchylka od koncepce:* koncepce mluví o táhle frekvence, kterým hráč rezonanci „najde rukou“ za běhu. Zkouška se ale počítá napřed a pak přehrává, takže živé táhlo by znamenalo jiný způsob simulace. Přelaďování dá stejné poznání bez něj.

**Záznam porušení a porovnání pokusů**

- Výsledek řekne, co selhalo první a proč, s čísly: „Jako první selhal prut 5 (lehký trám): vzpěr, tlak 82,4 kN při únosnosti 92,2 kN“. Tlačítko **Přehrát první porušení zpomaleně** skočí kousek před zlom, označí prut a přehraje ho desetinovou rychlostí.
- U ceny, největšího využití a kmitání je řádek „minule … · rozdíl …“ proti předchozí zkoušce.

**Kapitola 5 – Lávka ve městě**, čtyři úrovně s referenčními mosty (kmitání v m/s²):

| Úroveň | Rozpětí | Provoz | Čemu učí | Průchod / rozpočet / mistrovská | Co neprojde |
|---|---|---|---|---|---|
| 5-01 Nábřeží | 48 m | dav 120 lidí | hmota lidí most zpomalí; mez 0,5 m/s² | 0,31 / 0,30 / 0,23 | dvoumetrová příhrada: prázdná 2,3 Hz, s lidmi 2,0 Hz (1,28) |
| 5-02 Městský běh | 32 m, výška do 1 m | 40 běžců kolem 2,6 Hz | laděný tlumič | 1,42 / 1,65 / 0,84 | stejný most bez tlumiče (3,75) |
| 5-03 Slavnost | 36 m, výška do 1 m | průvod 48 lidí, kapela 2,0 Hz | ladit na most s lidmi | 1,40 / 1,84 / 0,87 | bez tlumiče (4,26); tlumič naladěný na 3,2 Hz (2,62) |
| 5-04 Koncert na mostě | 32 m, výška do 2 m | 30 lidí skáče 2,2 Hz | dvojnásobek rytmu, krátká pole mostovky | 1,86 / 2,15 / 1,50 | bez tlumiče (3,76); dlouhá pole mostovky (3,90) |

Každá úroveň má ukázku (bez prvku a s prvkem) a odstavec „Ve skutečnosti“: Golden Gate 1987, tlumič v Tchaj-pej 101, lávka Solférino, tribuny Millennium Stadium. Ukázky dlouhých dějů se přehrávají zrychleně a okno to říká. Zdroje faktů jsou v popisu pull requestu.

V přehledu kampaně je pátá kapitola hned za druhou; třetí a čtvrtá (silnice, údolí) přijdou s M4a a M4b a zařadí se před ni. Rekordy se ukládají podle čísla úrovně, takže se tím nic neztratí.

**Jak je splněno kritérium milníku**

- *Laděný tlumič rozdělí rezonanční špičku* (`test/ladeny-tlumic.test.ts`): na spočítané křivce jsou místo jedné špičky dvě nižší po stranách původní; totéž potvrzuje časová simulace s budičem. V prohlížeči to hlídá `test/e2e/mesto.e2e.ts`: po zavěšení tlumiče klesne nejvyšší špička pod polovinu a přibude vrchol.
- *Úrovně projdou testem vyhratelnosti* (`test/vyhratelnost.test.ts`): všech dvanáct úrovní, každá medaile i mosty, které neprojít mají.
- Testy na konci M3b: 649 jednotkových, 99 kontrol v prohlížeči.

**Formáty.** Úroveň má verzi 3 (`nejvetsiTlumic`, `rezonancniKrivka`, `budic`, `nejhorsiKomfort`, u položky jízdního řádu `trvani`), návrh verzi 2 (laděný tlumič ve styčníku). Starší soubory se načítají přes převod.

**Co se při kalibraci ukázalo**

- Dav sám o sobě most do rezonance nedostane tak snadno jako útvar: síly řad se sčítají odmocninou. Rozhoduje u něj hmota (120 lidí je skoro deset tun), která most zpomalí do pásma kroků.
- Lidé most tlumí, takže špička s lidmi je nižší a širší než u prázdného mostu. Tlumič naladěný podle prázdného mostu je vedle; v úrovni 5-03 to stojí mistrovskou medaili.
- Skákání je nejtvrdší zatížení ve hře. Čtyřmetrová pole dřevěné mostovky se pod doskoky rozdrnčí sama a tlumič na tom nic nezmění; pomůžou jen krátká pole.
- Budič při přelaďování ukazuje špičku o něco později, než kde opravdu je (most potřebuje čas, aby se rozkmital). Proto jede tam a zpět a bere průměr; trefí se na desetinu hertzu.

**Co ověřeno není**

- Jak se s panelem a budičem pracuje člověku, který je vidí poprvé. Testy ověřují, že fungují, ne že jsou srozumitelné.
- Obtížnost páté kapitoly: je nastavená z referenčních mostů stejně jako dřív, ale úrovně s tlumičem jsou první, kde hráč ladí dvě čísla najednou.
- Jiné prohlížeče než Chromium.

## M4a — výsledek

Třetí kapitola: okresní silnice. Těžká doprava, ocelobetonová mostovka a těžký ocelový profil; mosty, které nesou hlavně samy sebe.

**Vozidla** (`src/zkouska/vozidla.ts`, kresba ve `src/vykres/provoz.ts`)

| Vozidlo | Hmotnost | Nápravy | Rychlost | Pérování |
|---|---|---|---|---|
| Dodávka | 3,5 t | 2 (1,6 + 1,9 t) | 50 km/h | 1,5 Hz, útlum 30 % |
| Autobus | 18 t | 2 (6,5 + 11,5 t) | 40 km/h | vzduchové, 1,2 Hz, útlum 25 % |
| Nákladní auto | 26 t | 3 (7 + 9,5 + 9,5 t) | 40 km/h | listová pera, 2,8 Hz, útlum 12 % |
| Tahač s návěsem | 40 t | 5 (6,5 + 11,5 + 3 × 7,33 t) | 40 km/h | tahač pera, návěs vzduch 1,6 Hz |

Každá náprava je karoserie na pérování nad kolem na pneumatice, stejně jako u osobního auta. Tahač s návěsem je hotový a otestovaný, v úrovních přijde až ve čtvrté kapitole. Provoz v obou směrech hra uměla už dřív; nově může úroveň vozidlům předepsat rozestup a rychlost (kolona).

**Ocelobetonová mostovka** (`src/data/katalog.ts`): železobetonová deska 200 mm na ocelových nosnících IPE 240 po 1,5 m, přepočtená na ocel. Váží 520 kg na metr čtvereční (dřevěná 34), v ohybu unese 317 kNm na metr šířky (dřevěná 34) a je stokrát tužší. V tahu nese jen ocel, v tlaku hlavně beton. Poruší se tvárně. Pole do 6 m, 12 000 Kč/m.

**Nerovnost vozovky** (`src/jadro/nerovnost.ts`): profil silnice s normovým spektrem (ISO 8608, třídy A, B, C; směrodatná odchylka výšky 4, 8 a 16 mm), počítaný jen aritmetikou z násady úrovně, takže stejná úroveň má vždy stejnou silnici. Kola po něm jedou před mostem i na něm; chodci ne. Vyšší třída je táž silnice, jen dvakrát hrbolatější.

**Brzdění** (`src/zkouska/provoz.ts`): položka jízdního řádu může vozidlům nařídit zabrzdit na mostě (výchozí zpomalení 5 m/s²), postát a rozjet se. Celá skupina brzdí naráz. Kola tlačí vozovku podélnou silou (zpomalení / g) × tlak kola a vůz se předkloní: přední náprava se přitíží, zadní odlehčí.

**Pohodlí cestujících**: měří se svislé zrychlení karoserie autobusu, dokud jede po mostě (stejný filtr a třídy jako u chodců). Bonus `komfort-cestujicich` rozhoduje o mistrovské medaili; výsledek má řádek „Pohodlí v autobusu“.

**Jak je splněno kritérium milníku** (`test/nerovnost.test.ts`)

- *Dynamické zvýšení od nerovností odpovídá očekávanému rozsahu.* Největší průhyb 24m příhradového mostu pod nákladním autem (staticky 4,2 mm) proti pomalému přejezdu po rovné vozovce, šest různých silnic každé třídy:

  | Vozovka | Zvýšení v průměru | Rozpětí jednotlivých přejezdů |
  |---|---|---|
  | rovná, 40 km/h | 5 % | — |
  | nová (A) | 8 % | 1 až 15 % |
  | běžná (B) | 14 % | 7 až 25 % |
  | rozbitá (C) | 26 % | 13 až 46 % |

  Koncepce čekala 15 až 30 %; tomu odpovídá běžná až rozbitá vozovka. Test hlídá pásma kolem těchto hodnot a to, že zvýšení s třídou roste.
- *Úrovně projdou testem vyhratelnosti*: všech šestnáct úrovní, každá medaile i mosty, které neprojít mají.
- Testy: 728 jednotkových, 121 kontrol v prohlížeči (z toho 8 nových v `test/e2e/silnice.e2e.ts` a 4 nové ukázky).

**Kapitola 3 – Okresní silnice** (využití nejvíc namáhaného prutu):

| Úroveň | Rozpětí | Provoz | Čemu učí | Průchod / rozpočet / mistrovská | Co neprojde |
|---|---|---|---|---|---|
| 3-01 Okresní silnice | 24 m | dodávka, 2 auta, autobus | vlastní tíha: mostovka má sto tun | 44 / 66 / 38 % | metr vysoká příhrada se zlomí dřív, než kdo přijede |
| 3-02 Pod vedením | 36 m, výška do 3 m | 2 nákladní auta, autobus, dodávka | vzpěr a těžký profil na tlačený pás | 53 / 62 / 51 % | horní pás z lehkého profilu; dvanáctimetrový lehký pás vybočí vlastní tíhou |
| 3-03 Linka přes rokli | 30 m | 2 autobusy, 2 auta | příhrada pod mostovkou; pohodlí v autobusu | 65 / 48 / 25 %; autobus 0,16 / 0,26 / 0,13 m/s² | metr vysoká příhrada nad mostovkou |
| 3-04 Kolona | 2 × 24 m, skála uprostřed | kolona 4 nákladních aut brzdí, autobus | brzdná síla a pilíř; oba konce na posuvných ložiskách | 49 / 73 / 36 % | příhrada bez pilíře; pilíř z lehkého profilu se pod brzdící kolonou podlomí |

Každá úroveň má ukázku a odstavec „Ve skutečnosti“ (most v Québecu 1907, Eulerův vzorec 1744, spřažené mosty, pevné a posuvné ložisko a brzdná síla podle normy). Zdroje jsou v popisu pull requestu.

**Co se při kalibraci ukázalo**

- **Most nese hlavně sám sebe.** Na 30 m dělá vlastní tíha tři čtvrtiny namáhání; nákladní auto přidá zbytek. Proto nerovnost vozovky, která zvětší účinek auta o desítky procent, změní celkové namáhání jen o jednotky procent. Rozhoduje u lehkých mostů, ne u těchto.
- **Příhrada pod mostovkou je zhruba dvakrát účinnější než stejná nad ní**: tlak nese betonová mostovka a ocel jen táhne, takže se nic nevzpírá. Je to fyzikálně správně a je z toho lekce úrovně 3-03. V úrovních 3-01 a 3-02 je prostor pod mostem zakázaný (průjezdný profil), aby zůstala lekce o tíze a vzpěru.
- **Ocel se láme tvárně**, takže most s několika „porušeními“ často ještě drží a provoz přejede; počítá se to jako průchod, stejně jako dosud. Úroveň 3-02 má proto dvě nákladní auta za sebou: jedno by most s lehkým pásem jen ohnulo.
- **Pohodlí v autobusu určuje hlavně vozovka.** Na běžné silnici vychází 0,4 až 0,6 m/s² na jakémkoli mostě; most rozhoduje jen na hladké vozovce (tuhý 0,12, měkký 0,28 m/s²). Úroveň 3-03 má proto vozovku rovnou.
- **Brzdění rozhoduje tam, kde vodorovnou sílu nese štíhlý tlačený prut.** U mostu s pevnou podporou na břehu zmizí v mostovce. Úroveň 3-04 má proto oba konce na posuvných ložiskách a pevný bod jen na skále: lehké nohy pilíře projíždějící kolonu unesou na hraně, brzdící ne.

**Formát úrovně má verzi 4**: nerovnost vozovky začala platit (`zadna`, A, B, C) a položky jízdního řádu umějí `rozestup`, `rychlost` a `brzdeni`. Starší úrovně třídu nerovnosti uváděly, ale hra ji nepočítala; převod jim dává `zadna`, takže jejich výsledky se nezměnily.

**Verze fyziky zůstává 5.** Výsledky všech dosavadních úrovní i otisky regresní sady jsou stejné; přibyly jen nové věci.

**Drobnosti**

- Úroveň, kterou hráč už prošel, zůstává odemčená, i když se před ni zařadila nová kapitola (kapitola 3 před kapitolu 5).
- Popisek zakázané zóny se drží ve viditelné části výkresu (v malém okně ukázky býval uříznutý).
- Zadání popisuje vozovku a brzdění; paleta ukazuje ocelobetonovou mostovku silnější čarou.

**Co ověřeno není**

- Jak působí obtížnost: úrovně jsou nastavené z referenčních mostů jako dřív, ale hráč má víc cest (nad mostovkou, pod ní, různé pilíře).
- Jiné prohlížeče než Chromium.
- Zvuky těžkých vozidel jsou pracovní (hlasitější verze zvuku auta); načisto v M9.

## Úprava po M3b: paleta prvků

Zadavatel po sloučení M3b: „ve stavebních prvcích nikde nevidím laděný tlumič a budič; vlevo nahoře jsou jen dvě věci, mostovka a lehký ocelový profil“. Měl pravdu: laděný tlumič (a v druhé kapitole závaží) se objevil až po výběru styčníku nástrojem Výběr a budič byl mezi nástroji zašedlý, dokud nestál most.

**Co se změnilo**

- **Laděný tlumič a závaží jsou položky palety** mezi stavebními prvky, s cenou a mezí úrovně. Kliknutí na položku (nebo její číslo; tlumič i klávesa L) zapne věšení: kliknutí na styčník do něj přídavek pověsí a rovnou ho vybere, takže se vlevo dole objeví jeho nastavení. Kliknutí na styčník, který přídavek už má, ho jen vybere. Escape věšení ukončí.
- Dosavadní cesta (vybrat styčník nástrojem Výběr a nastavit) funguje dál.
- **Další tlumič je stejný jako ten, který most už má** (stejné závaží i ladění). Dřív se druhý tlumič položený hned po prvním naladil na výchozí 2 Hz, protože rozbor mostu se zrovna přepočítával.
- **Brnknutí a budič mají vlastní skupinu „Pokusy“** hned pod prvky, s krátkým popisem, a nejsou zašedlé: bez mostu poradí, že ho nejdřív potřebují.
- Popisky sousedních tlumičů se na výkresu nepřekrývají (každý druhý z těsné řady je o řádek níž).
- Okno se zadáním vypisuje mezi tím, z čeho se staví, i závaží.

**Poučení.** Co úroveň nově dovoluje, musí být vidět na prázdném výkresu, ne až po kroku, o kterém hráč neví. Platí to i pro prvky dalších kapitol (napínák lana, svar, píst).

## Oprava po M3b: ukázka úrovně 5-04

**Co se stalo.** Pravý most ukázky 5-04 (tři laděné tlumiče) stál 724 647 Kč při rozpočtu úrovně 720 000 Kč. Zkouška v pracovním vlákně takový most odmítne jako neplatný vstup, takže ukázka skončila hlášením „ukázku se nepodařilo spočítat“ a levá strana zůstala na „počítá se…“.

**Proč to testy nechytily.** Jednotkový test ukázek pouštěl zkoušku přímo, mimo kontrolu návrhu, a rozpočet výslovně nehlídal. V prohlížeči se zkoušely jen ukázky 2-04, 5-01 a 5-02.

**Oprava**

- Ukázka předvádí princip, ne hospodaření: `ukazkaUrovne` vrací obě strany s úrovní bez rozpočtu, takže dražší most projde kontrolou. Ostatní pravidla úrovně (povolené prvky, zóny, meze tlumičů) platí dál.
- Jednotkový test ukázek teď jde stejnou cestou jako hra (zpráva `start` přes `BehZkousky` včetně kontroly návrhu).
- Test v prohlížeči otevře **všech osm úrovní s ukázkou** a počká, až se každá rozehraje.
- Stejná kontrola odhalila druhou, dosud skrytou chybu: brnknutí a budič měly jít pustit i na mostě dražším než rozpočet (hra to tak říká a tlačítka to dovolí), ale pracovní vlákno pokus odmítlo. Opraveno v `BehZkousky`, s testem.

**Poučení.** Když test z nějakého pravidla dělá výjimku, musí stejnou výjimku dělat i hra; jinak test hlídá něco jiného, než co uvidí hráč. A co se kreslí v prohlížeči, to se má v prohlížeči i zkoušet pro každou úroveň, ne pro vzorek.

## M3z — výsledek

Hra dostala zvuk. Nemá žádné nahrávky: všechno se skládá za běhu z šumu a jednoduchých tónů.

**Zvuky jsou pracovní.** Zadavatel je nechává ve hře jako prozatímní a rozhodl, že se **předělají pomocí ElevenLabs, až budou hotové ostatní fáze projektu** (milník M9 v koncepci). Do té doby se syntezátor neladí: nové prvky a nový provoz dostanou jen jednoduchý pracovní zvuk, aby hra nebyla němá. Rozdělení na „co má zaznít“ (`deje.ts`) a „jak to zní“ (`syntezator.ts`) výměnu usnadní: nahradí se jen druhá vrstva, okamžiky a síly zvuků i jejich testy zůstanou.

**Co je slyšet**

| Zvuk | Kdy | Podle čeho se mění |
|---|---|---|
| Vrzání | prut je namáhaný nad 10 % | využití (častěji a hlasitěji), změna zatížení (živé zatížení vrže víc než stálé), materiál (ocel sténá hlouběji; lano nevrže) |
| Lupání a cinkání | prut je nad 80 % | čím blíž k mezi, tím hustěji; dřevo lupe, ocel a lano cinkají |
| Zlom | porušení prutu, přesně v jeho okamžiku | materiál (dřevo praskne s třískami, ocel zazvoní, lano švihne, beton se drtí), délka prutu (delší zní hlouběji) |
| Sjetí z ložiska | konec mostu sjede z posuvné podpory | — |
| Šplouchnutí a dopad | spadlý účastník nebo troska projde hladinou nebo dosedne na zem | rychlost pádu, velikost (auto šplouchne víc než člověk) |
| Kroky | došlap člověka na mostě, ve chvíli největší krokové síly | chodec, běžec; útvar došlápne naráz jako jeden silný krok |
| Kola | kolo přejede spáru mostovky; k tomu souvislý hluk valení | auto žuchne, jízdní kolo klapne |
| Drnčení | mostovka se pod lidmi houpe víc než 1 m/s² | u meze 2,5 m/s² drnčí skoro souvisle |
| Brnknutí | pokus nástrojem Brnknout | — |

**Jak to funguje**

- `src/zvuk/deje.ts` (bez prohlížeče): `Poslech` jde záznamem spolu s přehráváním a pro každý úsek vrátí, co v něm zaznělo. Všechno odvozuje ze záznamu a událostí zkoušky, nic se nepřidává do simulace. Náhodu nahrazuje otisk času a čísla prutu, takže stejný záznam zní pokaždé stejně.
- Zvuky proto fungují i při zpomalení (zní hlouběji a pomaleji), zrychlení a krokování; **skok po časové ose je potichu** a co už ve vodě leží, znovu nešplouchne.
- `src/zvuk/syntezator.ts`: skládá zvuky nad `BaseAudioContext`; stejný kód hraje do sluchátek i počítá do paměti pro měření. Zvuk přichází z té strany, kde na plátně je. Výstup má měkký omezovač, aby zřícení (desítky zvuků naráz) nepřebudilo výstup.
- `src/zvuk/ozvuceni.ts`: zvukový kontext vzniká až se spuštěním zkoušky nebo přepnutím hlasitosti, tedy na gesto hráče. Do té doby hra o zvuk prohlížeč vůbec nežádá.
- **Hlasitost** v liště a klávesou Z: nahlas, potichu, vypnuto. Pamatuje se v prohlížeči; novou hlasitost hra předvede vrznutím. Dokud jsou zvuky pracovní, začíná hra **potichu** (rozhodnutí zadavatele z 22. 11. 2026).
- **Stránka `/zvuky.html`**: každý zvuk jde pustit zvlášť, k tomu tři krátké děje (most pod rostoucím zatížením, zřícení, pochod) a tabulka změřené hlasitosti, délky a barvy. Slouží zadavateli k připomínkám („vrzání dřeva je moc…“) a testům.

**Změna ve zkoušce (verze fyziky 4).** Zkouška dřív končila 1,5 s poté, co poslední účastník dojel nebo spadl; kdo spadl do hlubokého údolí jako poslední, zůstal na konci záznamu viset ve vzduchu a nedopadl. Teď děj pokračuje, dokud všichni spadlí nejsou na zemi nebo ve vodě (nejdéle 5 s), a teprve pak doběhne. Mění to délku záznamu a konečný stav jen u mostů, ze kterých někdo spadl; otisky regresní sady i výsledky všech referenčních mostů zůstaly stejné.

**Jak je splněno kritérium milníku**

- *Každé porušení a pád vyvolá zvuk ve správném okamžiku záznamu* (`test/zvuk.test.ts`): na mostě, který se pod auty rozláme (15 porušení, sjetí, 6 pádů), má každé porušení zlom se stejným časem a v místě prutu, sjetí svůj zvuk, a každý spadlý šplouchne nebo dopadne přesně ve snímku, kdy v záznamu projde hladinou nebo dosedne. Platí při přehrávání po snímcích, desetkrát jemněji i čtyřikrát hruběji.
- *Vrzání sílí s využitím*: na trámu se stálým využitím počet i hlasitost vrznutí s využitím roste a každé vrznutí, které zazní při menším využití, zazní i při větším. Referenční most úrovně 1-03 pro průchod vrže víc než dvakrát tolik co most s mistrovskou rezervou.
- *Ztlumení se pamatuje*: jednotkový test úložiště a v prohlížeči nové načtení stránky (`test/e2e/zvuk.e2e.ts`).
- *Bez gesta hráče hra nevydá ani tón*: test v prohlížeči počítá vytvořené zvukové kontexty a spuštěné zdroje zvuku. Před spuštěním zkoušky jsou obojí nula, i když v zadání běží ukázka a hráč kliká v paletě; se ztlumeným zvukem zůstávají nula i při zkoušce.
- Navíc: každý zvuk spočítaný do paměti není němý, nepřebudí výstup a včas dozní; celé scény (chodci, auto, pochod, zřícení) mají rozumný poměr hlasitostí a omezovač zasahuje jen při zřícení.
- Na konci M3z procházelo 534 jednotkových testů a 83 kontrol v prohlížeči.

**Co ověřeno není**

- **Jak to zní.** Zvuky jsem ladil podle čísel (hlasitost, délka, střední kmitočet), ne ušima: ve vývojovém prostředí není čím poslouchat. Že vrzání zní jako vrzání a ne jako bzučák, musí posoudit zadavatel. Proto je tu stránka `/zvuky.html`.
- Zvuk v jiných prohlížečích než Chromium (Safari zvukový kontext probouzí přísněji).

**Co chybí a kam patří:** dunění vlaku a těžkých vozidel (s vlakem a náklaďákem), zvuky stavění (položení prutu), zvuk výsledku a medailí, vítr a voda v pozadí. Nic z toho nebylo v zadání milníku; kdyby to zadavatel chtěl, je to malá práce.

## M3a — výsledek

Druhá kapitola: ocelové lávky, na kterých nerozhoduje únosnost, ale to, na jaké frekvenci most kmitá a v jakém rytmu po něm lidé jdou.

**Co přibylo**

- **Běžec a pochodující útvar** (`src/zkouska/vozidla.ts`, `provoz.ts`). Běžec došlapuje půlvlnami sinusu s letovou fází (první harmonická π/2 váhy, druhá −2/3). Útvar jde v řadách přes šířku mostovky a všichni ve stejné fázi kroku; nad 2,4 Hz běží. Lidé v řadě se slučují do jednoho účastníka.
- **Komfort** (`src/jadro/komfort.ts`): zrychlení mostovky v pásmu 0,5–10 Hz průměrované přes sekundu, třídy podle koncepce. **Nepřijatelné kmitání (nad 2,5 m/s²) je neúspěch**, i když nikdo nespadl. Bonus `komfort-chodcu` rozhoduje o mistrovské medaili ve druhé kapitole. Při přehrávání je okamžitá hodnota v legendě.
- **Osa frekvencí** (dole při stavbě, jen v úrovních, které ji zapnou): vlastní frekvence mostu prázdného i s lidmi proti krokům z jízdního řádu a jejich dvojnásobkům; varuje, když se potkají. Počítá ji maticový rozbor v pracovním vlákně (`src/zkouska/rozbor.ts`, zpráva `rozbor` v protokolu) po každé úpravě.
- **Závaží** ve styčníku (výběr styčníku a tlačítka v paletě, krok 100 kg, mez dává úroveň) a **viskózní tlumič** jako prvek palety se silou 5–200 kN·s/m nastavitelnou po výběru. Zrcadlení přenáší obojí.
- **Brnknutí** (nástroj B): stažený a puštěný styčník rozkmitá most; záznam se přehraje a výsledek řekne, na kolika hertzích kmitá. Do medailí se nepočítá.
- **Ukázky v okně se zadáním** (`src/hra/ukazka.ts`, scény v `urovne/ukazky.ts`): dva mosty vedle sebe ve stejné situaci, jeden bez prvku, který úroveň učí, a druhý s ním. Oba se doopravdy počítají v pracovním vlákně a přehrávají se dokola; pohyb mostu je zvětšený (typicky 20×), aby bylo houpání vidět. Pod každým běží okamžité kmitání a na konci verdikt. Ukázku mají úrovně 1-01 (trojúhelník), 2-02 (rezonance: stejný most, jiný rytmus), 2-03 (závaží) a 2-04 (tlumiče). Test `test/ukazky.test.ts` hlídá, že levý most opravdu neobstojí, pravý ano a rozdíl dělá to, co popisek tvrdí.
- **„Ve skutečnosti“** v okně se zadáním: krátká souvislost se skutečnými mosty (příhrady, rezonance, pád mostu v Broughtonu 1831 a rozkaz „zrušit krok“, Millennium Bridge a jeho tlumiče). Údaje jsou ověřené vyhledáním; zdroje jsou v popisu pull requestu.
- **Kapitola 2 – Lávka**, čtyři úrovně s referenčními mosty:

| Úroveň | Rozpětí | Provoz | Čemu učí | Co neprojde |
|---|---|---|---|---|
| 2-01 Ocelová lávka | 24 m | chodci a běžec | ocel, osa frekvencí; bonus chce krátká pole mostovky | most bez diagonál |
| 2-02 Ranní rozcvička | 28 m | 4 běžci v taktu 3 Hz | vyhnout se kroku i jeho dvojnásobku | nízká příhrada (3,4 Hz) i dvoumetrová (6,2 Hz) |
| 2-03 Čestná jednotka | 32 m | 24 lidí pochodem 2,3 Hz | výšku omezuje zóna; závaží most zpomalí | nízká příhrada bez závaží |
| 2-04 Přehlídka | 32 m | útvar třikrát: 1,7, 2,0 a 2,3 Hz | vyladit výšku, nebo dát tlumiče do kotev | nízká i vysoká příhrada bez tlumičů |

**Jak je splněno kritérium milníku** (`test/rezonance.test.ts`): útvar pochodující na vlastní frekvenci lávky zvýší zrychlení mostovky víc než čtyřikrát proti pochodu mimo rezonanci a přes hranici nepřijatelného; dva tlumiče ho vrátí pod limit a útvar projde. V prohlížeči totéž prochází `test/e2e/rezonance.e2e.ts` včetně závaží, tlumiče a brnknutí myší.

Testy: 511 jednotkových, 70 kontrol v prohlížeči.

**Formát úrovně má verzi 2**: přibylo `nejvetsiZavazi` a `osaFrekvenci`. Soubory první kapitoly zůstaly ve verzi 1 a načítají se přes převod.

**Co se při kalibraci ukázalo**

- Lidé na mostě nejsou jen zátěž: jejich těla (hmota na pružině s třetinovým útlumem) most výrazně tlumí. Útvar proto nemá ostrou rezonanční špičku a most rozkmitá v širším pásmu kolem vlastní frekvence.
- Čtyřmetrová pole dřevěné mostovky se pod běžci prohýbají sama o sobě; deset běžců v taktu neprošlo ani po velmi tuhém mostě. Úroveň 2-02 má proto čtyři běžce a mistrovská medaile vede přes dvoumetrová pole.
- Dřevěná mostovka jako tlačený pás dlouhé příhrady pod mostovkou nevydrží; lávky druhé kapitoly mají příhradu nad mostovkou, kde je mostovka tažená.
- Tlumič do kotvy pomáhá podle toho, jak moc se v jeho místě most hýbe; ve čtvrtinách rozpětí je potřeba 100–200 kN·s/m.

**Co M3a vědomě neobsahuje**

- Ztrátu kroku při silném kmitání (koncepce 7.7): doplněno v M3b.
- Laděný tlumič, rezonanční křivku, grafy a analytický panel: doplněno v M3b.
- Pružinu v paletě: jádro ji umí, ale bez laděného tlumiče nemá ve hře využití.

## M2 — výsledek

Hra se dá hrát: přehled kampaně, čtyři úrovně první kapitoly, stavba mostu myší, zkouška s provozem, přehrávání na časové ose, medaile a ukládání.

**Co je ve hře**

- **Přehled kampaně** (`/`): karty úrovní s náhledem výkresu a rozpracovaného mostu, medaile, nejlevnější most, zámky. Další úroveň se odemkne průchodem předchozí; pro testování jde dole odemknout všechno. Úroveň jde otevřít i adresou `/?uroven=1-03`.
- **Stavba** (`src/editor/`, `src/hra/uroven.ts`): tažením ze styčníku nebo kotvy vznikne prut zvoleného prvku; most roste jen z podpor. Editor nedovolí nic, co by zkouška odmítla, a řekne proč (příliš dlouhý prut, terén, dvojitý prut). Výběr kliknutím a obdélníkem, mazání, posun styčníku (nástroj Výběr nebo Alt), změna prvku vybraných prutů, zrcadlení podle osy mostu, zpět a znovu, smazání všeho.
- **Rozpočet**: pruh v liště s ryskou inženýrského rozpočtu; most dražší než rozpočet na zkoušku nejde.
- **Zkouška** (`src/zkouska/zkouska.ts`, `provoz.ts`, `vozidla.ts`): chodec s krokovou silou, cyklista, osobní auto s pérováním a pneumatikami, jízda v obou směrech. Počítá se v pracovním vlákně mnohonásobně rychleji, než se přehrává.
- **Zadání úrovně** vyskočí v okně při otevření úrovně bez mostu (text, kdo přes most půjde, z čeho se staví, medaile); zůstává i vlevo v paletě a jde otevřít znovu.
- **Přehrávání**: časová osa se značkami výjezdů, porušení a pádů, rychlosti ⅒×, ¼×, 1×, 4×, krokování po 0,02 s (tlačítka nebo čárka a tečka), skok na konec. Pruty jsou obarvené podle využití, tah dvojitou čarou; hodně namáhané pruty podkresluje záře.
- **Čísla využití**: u každého prutu procenta, při zkoušce okamžitá, při stavbě největší z poslední zkoušky. Jdou vypnout v legendě nebo klávesou C; volba se pamatuje.
- **Vyhodnocení**: tři medaile s podmínkami, cena, největší využití, výpis porušení; všechno jde rozkliknout na časové ose. Porovnání s minulým pokusem. Tlačítko Diagnostika dá text s verzí, mostem a výsledkem.
- **Obálka namáhání**: po návratu ke stavbě zůstanou pruty obarvené největším využitím; kliknutí na prut řekne kolik, čím a kdy. Při přehrávání kliknutí na prut skočí do toho okamžiku.
- **Ukládání** (`src/hra/uloziste.ts`): rozpracovaný most každé úrovně a rekordy v paměti prohlížeče, průběžně. Export a import mostu jako text.

**Kapitola 1 – Potok** (`urovne/1-0x.json`, referenční řešení v `urovne/reseni.ts`)

| Úroveň | Rozpětí | Provoz | Rozpočet / inženýrský | Bonus (největší využití) | Nejlevnější referenční most |
|---|---|---|---|---|---|
| 1-01 Lávka přes potok | 8 m | 3 chodci | 45 000 / 33 500 Kč | do 9 % | 31 095 Kč |
| 1-02 Cyklostezka | 12 m | 3 cyklisté, 2 chodci | 60 000 / 40 000 Kč | do 8 % | 38 653 Kč |
| 1-03 První auto | 16 m | 2 auta, chodec, cyklista | 110 000 / 80 000 Kč | do 25 % | 78 266 Kč |
| 1-04 Hluboké údolí | 24 m | 3 auta, 2 cyklisté, 2 chodci | 200 000 / 125 000 Kč | do 20 % | 117 600 Kč |

Každá úroveň má tři referenční mosty (průchod, rozpočet, mistrovská) a dva, které spadnout mají. Test vyhratelnosti (`test/vyhratelnost.test.ts`) ověřuje, že každý dopadne, jak má.

**Jak je splněno kritérium milníku**

- *Všechny úrovně projdou testem vyhratelnosti*: `test/vyhratelnost.test.ts`, 30 kontrol.
- *Test postaví most myší a vyhraje*: `test/e2e/hra.e2e.ts` nakreslí v bezhlavém prohlížeči myší věšadlo na úrovni 1-01, pustí zkoušku mezerníkem a získá medaile za průchod a rozpočet.
- *Uložení a načtení dá shodný otisk*: tentýž test po novém načtení stránky a po exportu a importu dostane stejný otisk výpočtu; v Node to hlídá `test/zkouska.test.ts`.

Testy: 427 jednotkových, 59 kontrol v prohlížeči.

**Změny fyziky v M2 (verze 2)**

- **Průřezy dřeva** zvolené pro hru (viz tabulka verzí dole). S původními masivními trámy využil provoz první kapitoly jen pár procent únosnosti.
- **Posuvná podpora má úložnou délku 0,5 m** (`src/jadro/loziska.ts`). Konec mostu, který se posune dál, z ložiska sjede a podporu ztratí. Dřív se při zřícení posuvná podpora rozjela po své rovině přes celé údolí a most na ní visel ve vzduchu. Zkoušel jsem i dorazy; ty ale mostovku bez ztužení zachytily jako houpací lávku a prošla zkouškou.
- **Trosky a spadlí účastníci dopadají na terén** a ve vodě je brzdí odpor (`src/jadro/teren.ts`).
- **Styčník, který po porušení osiří**, se zastaví a nekreslí.

**Co M2 vědomě neobsahuje**

- Svary, lana, pilíře, závaží a tlumiče v editoru (jádro je umí; hráči se zpřístupní v M3a a M4b).
- Komfort chodců a cestujících; medaile s tímto bonusem zatím získat nejde (v kapitole 1 žádná taková není).
- Záznam porušení se zpomaleným přehráním a analytický panel (M3b).
- Dotykové ovládání a úzké obrazovky (M8). Pod 900 px šířky se schová popisové pole, hrát se dá od zhruba 1 000 px.
- Nápověda uvnitř hry kromě zadání úrovně a řádku s ovládáním.

**Poučení z M2**

- Dorazy posuvné podpory vypadaly jako čistě vizuální oprava a změnily, které mosty projdou. Na změnu fyziky musí vždy odpovědět test vyhratelnosti, ne jen pohled.
- Výsledek zkoušky je spočítaný dřív, než se přehraje. Medaile se proto ukazují až s koncem přehrávání; jinak hra prozradí konec předem.
- Lištu, výsledkový panel i paletu bylo nutné prohlédnout na snímcích: první verze se při zkoušce nevešla na šířku a panel zakrýval most.

## M1b — výsledek

Podrobně v [`M1B-JADRO.md`](./M1B-JADRO.md). Stručně:

- **Jádro je úplné** (`src/jadro/`): nosník, lano, pružina s tlumičem, závaží, zatížení mezi styčníky, posouzení namáhání, plasticita, porušení se změnou stavby za běhu, pohyblivé zatížení (síla, kolo na pneumatice, chodec), řídicí smyčka `Simulace`.
- **Ověření**: všech 15 skupin úloh z koncepce kap. 7.10 vychází v tolerancích; čísla jsou v tabulce v `M1B-JADRO.md`.
- **Regresní sada**: 20 referenčních mostů s otisky (`src/zkouska/regrese.ts`, `regrese-otisky.json`), k tomu poloviční krok, zrcadlový most a 40 náhodných mostů. Node a Chromium dávají bitově stejné otisky.
- **Zkušebna** (`/zkusebna.html`): 9 případů včetně zlomení vazníku, plastického nosníku, vzpěru, přejezdu síly a laděného tlumiče; porušení jsou vyznačená na časové ose.
- **Shoda výpočtu** (`/otisky.html`): přepočítá regresní sadu v prohlížeči zadavatele.
- **Stavba mostu z návrhu** (`sestavMost` v `src/zkouska/stavba.ts`): podpory, klouby a svary, skryté dělení, lana, pružiny, trasy.
- **Rychlost s úplným jádrem**: největší most 4,1× až 6,5×, běžná úroveň 58× až 106× reálného času.
- **Verze fyziky je 1.**

Testy: 311 jednotkových, 34 kontrol v prohlížeči.

### Co jádro zatím neumí (a kdy to přijde)

- Zkouška úrovně s jízdním řádem a vozidla s karoserií: doplněno v M2. Hodnocení komfortu: M3a.
- Kolize trosek s terénem: doplněno v M2. Nerovnost vozovky: M4a. Výchozí poloha povolených lan ustálením v čase: M4b. Píst: M6.
- Hlídání bilance energie z koncepce (kap. 7.5) nahrazuje jednodušší pojistka: neplatné číslo nebo rychlost přes 2 000 m/s zkoušku zastaví (`Simulace.rozpadla`).
- Vzpěr konstrukce jako celku vychází při hrubém dělení o něco výš (viz `M1B-JADRO.md`, bod 5); možné zpřesnění je popsané tamtéž.
- Hodnoty materiálů jsou zčásti jen z paměti (hlavička `src/data/katalog.ts`). Hotové (`hotovo: true`) jsou dřevěná mostovka, oba dřevěné a oba ocelové pruty, pružina a tlumič; prvky s předběžnými hodnotami kontrola návrhu odmítá.

### Poučení z M1b

- Ověřovací úlohy samy nestačí. Tři skutečné chyby (kontakt kola rozkmitávající styčníky mostovky, odhad kroku u povoleného lana, kolo opřené o utržený kus mostovky) našla až regresní sada s mosty postavenými tak, jak je postaví hráč.
- Snímek obrazovky odhalil, že trosky padají zpomaleně; testy to neviděly, protože kontrolovaly jen okamžik porušení.
- Výchozí stav každého případu má být skutečná rovnováha; jinak se konstrukce na začátku rozezní.
- Všechno, co vstupuje do simulace, smí počítat jen sčítáním, násobením, dělením a odmocninou. Operátor mocniny a `Math.hypot` do jádra, katalogu ani stavby mostu nepatří.

## M1a — výsledek

Podrobně v [`M1A-MERENI.md`](./M1A-MERENI.md). Stručně:

- Explicitní výpočet se skutečnými tuhostmi stačí: největší referenční most 7× až 12× rychleji než reálný čas, běžná úroveň přes 100×. Zálohy z koncepce nejsou potřeba.
- Krok určuje jen podélná vlna v nejkratším prutu: 1 600 až 6 400 kroků za sekundu.
- Tlumení: vlastním tvarům přímo, nejvyšším frekvencím přes tuhost (ξ = 0,1).
- Jádro nepoužívá goniometrické funkce.

**Co v jádře už je** (`src/jadro/`): korotační nosník se smykem a klouby, lano, soustředění hmot, velocity Verlet, tři druhy tlumení, volba kroku, hustá matice tuhosti, Newtonovo hledání rovnováhy s rozpoznáním mechanismu, vlastní tvary, nejvyšší frekvence. Pokryto 36 testy proti analytickým řešením.

**Měřicí nástroje** jsou ve složce `mereni/` a na stránce `/mereni.html`. Od M1b měří úplnou zkoušku včetně posuzování porušení a kol na pneumatikách.

## M0 — co je hotovo

- Kostra projektu v `mostmistr/`: vlastní `package.json`, zámek závislostí, tři konfigurace typové kontroly, `netlify.toml` s pevnou verzí Node.
- Modrákové plátno: rastr 1 m se zvýrazněním po 5 m, terén v řezu se šrafováním, hladina, podpory, základ pro pilíř, zakázaná zóna, předmostí, niveleta, osa a kóta rozpětí, rám výkresu.
- Kamera: zoom kolem kurzoru, posun, celý výkres; oddálit lze nejvýš na celý výkres a pohled nejde odsunout mimo něj.
- Popisové pole s názvem úrovně, měřítkem, verzí hry, otiskem sestavení a verzí fyziky.
- Formát úrovně a návrhu mostu s číslem verze, řetězem převodů a kontrolou; katalog prvků a druhů provozu.
- Rozhraní zkoušky (`src/zkouska/protokol.ts`) a pracovní vlákno. Zatím umí jen ohlásit verzi fyziky.
- Zkušební úroveň `urovne/0-00.json`. Není součástí kampaně.

## M0 — jak je ověřeno

- `npm run check`: typová kontrola hry, vrstev bez prohlížeče a testů. Ověřeno i negativně: soubor v `src/jadro/`, který sáhne na `document`, kontrolou neprojde.
- `npm test`: 79 jednotkových testů (kamera, rastr, formátování, slovník, formát úrovně a návrhu, běh zkoušky).
- `npm run test:e2e`: 15 kontrol v bezhlavém Chromiu nad hotovým sestavením. Stránka se načte bez chyb, plátno není prázdné, zoom drží bod pod kurzorem, posun myší i klávesnicí funguje, pracovní vlákno odpovídá.
- Sestavení s proměnnou `COMMIT_REF` vloží otisk commitu do popisového pole.

Průchod v prohlížeči při vývoji odhalil dvě chyby, které jiné testy neviděly: pořadí inicializace plátna a kamery, a chybějící dolní mez oddálení.

## M0 — co ověřeno není

- **Jak hra na Netlify vypadá a ovládá se.** Sestavení a nasazení `main@97a1637` prošlo (zadavatel poslal snímek z Netlify). Že výkres funguje i při pohledu očima, zatím nepotvrdil.
- **Jiné prohlížeče než Chromium.**
- **Ovládání touchpadem.** Kolečko i dvouprstý posun zoomují; posun je pravým tlačítkem nebo šipkami. Mezerník od M2 pouští zkoušku a výkres už neposouvá.

## Vědomě odloženo

- Formát rekordu a ceny prvků: doplněno v M2 (`src/data/ulozeni.ts`, `src/data/katalog.ts`).
- Ověření hodnot materiálů proti zdrojovým normám: z vývojového prostředí se normy otevřít nepodařilo; u každé hodnoty je v katalogu poznamenáno, zda je potvrzená.

## Co je potřeba od zadavatele

1. **Zveřejnění hry** podle `docs/ZVEREJNENI.md`: hesla `MM_SPRAVCE_HESLO` a `MM_ROZBOR_HESLO` na Netlify (obě aspoň 16 znaků), nové nasazení, vypnout přihlášení Netlify, zkouška v anonymním okně, `/otisky.html` ve Firefoxu, v Safari a na telefonu. Potom říct, že je web veřejný: založí se naplánovaná úloha denního rozboru a ověří se jedním ručním během.
2. Když se něco chová divně: po zkoušce tlačítko Diagnostika a poslat zkopírovaný text.

Stále neověřeno: shoda výpočtu ve Firefoxu a Safari (`/otisky.html`); zadavatel ji odložil.

## Další krok

Plán milníků je hotový (M0 až M8; M9 se na přání zadavatele nedělá). Další práce už není naplánovaná; co zůstává otevřené, kdyby se ve vývoji pokračovalo:

- **Neověřeno:** bitová shoda výpočtu ve Firefoxu a Safari (stránka `/otisky.html` je připravená, v kontejneru je jen Chromium) a hra na skutečném telefonu a tabletu (zkoušela se jen emulace).
- **Čeká na zadavatele:** heslo správce v Netlify pro stránku zpětné vazby a deníku hraní (viz „M4c — výsledek“).
- **Data od hráčů:** ladění obtížnosti podle deníku hraní, až nějaká data budou.
- **Vědomě nezapracované body recenzí** jsou u každého milníku v oddílu „Nezávislé recenze“ (u M8 například posudek tlačeného tvárného prutu a rezervy mostů 6-03).

## Zpětná vazba zadavatele

- 20. 11. 2026: první nasazení na Netlify selhalo, protože `main` tehdy složku `mostmistr` ještě neobsahovala; po sloučení M0 prošlo. K běžící hře zatím žádná zpětná vazba.
- 20. 11. 2026: zadavatel pustil `/mereni.html` na svém počítači (Chrome 157, Windows, sestavení `0.2.0 e4e2146`); výsledky jsou v `M1A-MERENI.md`. Projekt na Netlify se jmenuje `mostmistr`, náhledy mají adresu `deploy-preview-N--mostmistr.netlify.app`.
- Rozhodnutí zadavatele: pull requesty sledovat a selhání sestavení opravovat samostatně; slučovat jen s jeho souhlasem.
- 20. 11. 2026: zadavatel schválil sloučení M1b a pokračování na M2. Kontrolu `/otisky.html` ve Firefoxu a Safari odložil („teď ne“).
- 21. 11. 2026: M2 je v pull requestu č. 4 s náhledem `deploy-preview-4--mostmistr.netlify.app`. Zadavatel si hru nejdřív zahraje a obtížnost první kapitoly posoudí sám. Do jeho vyjádření se M2 neslučuje a M3a nezačíná.
- 21. 11. 2026, po prvním hraní: „Je to fajn.“ Čtyři přání:
  1. Zadání úrovně jako vyskakovací okno, aby se hráč před stavbou zamyslel; instrukce mají zůstat i vlevo. **Hotovo.**
  2. Možnost zkoušku zpomalit a sledovat ji postupně. Rychlosti na časové ose už byly (¼×), ale přehlédl je. **Doplněno** ⅒×, krokování a popisek „Rychlost“; zmínka i v okně se zadáním.
  3. Zvýraznit zatížení prutů, případně malá procenta u prutů s možností vypnout. **Hotovo**: čísla využití, legenda, citlivější barevná škála (žlutá od 40 %, dřív od 50 %), záře u prutů nad 60 %.
  4. Zvuky zatěžování a pohybu po mostě, od vrzání po praskání a zřícení. Sám řekl, že to může počkat.
- 21. 11. 2026, po úpravách: zadavatel rozhodl **M2 sloučit a pokračovat na M3a**. **Zvuky chce hned po M3a** jako samostatný milník (v koncepci M3z). **Obtížnost první kapitoly je akorát**; další kapitoly se mají ladit stejně, tedy z referenčních mostů.

- 22. 11. 2026, k náhledu M3z: „Nechme tyhle zvuky zatím jako pracovní“ a **zvuky se budou ještě předělávat pomocí ElevenLabs, ale až po dokončení ostatních fází projektu**. Zapsáno jako milník M9 v koncepci. Pozn.: v dialogu s otázkou nešly odkazy zkopírovat ani otevřít; odkazy na náhled proto vždy posílat přímo do textu odpovědi.

- 22. 11. 2026: zadavatel rozhodl **M3z sloučit a pokračovat na M3b**; pracovní zvuky mají být ve výchozím stavu **zapnuté potichu**.

- 23. 11. 2026, po sloučení M8: na otázku, jak pojmout M9 (ukázka šesti zvuků, celá sada, dvě varianty ke každému, nebo nic), zadavatel zvolil **„Zvuky nechat, jak jsou“**. M9 se nedělá a zvuky ze syntezátoru jsou konečné. Přes ElevenLabs se nic nevygenerovalo (jen odhad ceny: asi 55 kreditů za zvuk).

- 22. 11. 2026: zadavatel rozhodl **M3b sloučit a jít na M4a**. Hned potom na tabletu našel chybu: **v úrovni 5-04 se neukázala ukázka** („ukázku se nepodařilo spočítat“). Opraveno, viz „Oprava po M3b“; zadavatel opravu nechal sloučit hned.

- 22. 11. 2026, vzápětí: „ve stavebních prvcích nikde nevidím laděný tlumič a budič“. Upraveno, viz „Úprava po M3b: paleta prvků“; zadavatel úpravu nechal sloučit hned (verze 0.7.2).

- 22. 11. 2026: zadavatel rozhodl **M4a sloučit a jít na M4b** (verze 0.8.0). Pozn.: jeho snímky chyb byly z adresy `deploy-preview-7`, tedy ze zmrazeného náhledu staršího pull requestu; opravy se do starých náhledů nedostanou. Při hlášení opravy vždy poslat odkaz na nový náhled a říct, že starý odkaz zůstává starý.

- 22. 11. 2026, k pull requestu M4b: zadavatel chce, abych **prošel všechny milníky za sebou**, každý **detailně interně otestoval, pustil nezávislé recenze a zapracoval vylepšení**. Na dotaz rozhodl: **slučovat mám sám** po testech a recenzi. Zároveň chce **zpětnou vazbu od hráčů přímo ve hře**, která se eviduje a dá se řešit, a **podrobné záznamy toho, jak hráči hrají a stavějí**, pro ladění prostředí a zábavnosti. Rozhodl: ukládat **na Netlify** (funkce a úložiště, stránka správce chráněná heslem) a záznam hraní mít **zapnutý s viditelným upozorněním a vypínačem**. Zařazeno jako milník M4c před M5.

- 21. 11. 2026, po vyzkoušení M3a s ukázkami: „Přijde mi to fajn, pokračuj dále.“ M3a sloučeno do `main`, následuje M3z.

- 21. 11. 2026, k pull requestu M3a, ještě před hraním: zadavatel chce, aby hra **ukázala, proč je nutné tlumiče a další prvky používat a k čemu jsou**: „jednoduše herně, ale s odkazem na reálný smysl“. **Hotovo**: ukázky dvou mostů vedle sebe a odstavec „Ve skutečnosti“ v okně se zadáním. Platí to i pro další kapitoly: každý nový prvek má dostat ukázku a souvislost se skutečností.

## Verze fyziky

| Verze | Změna |
|---|---|
| 0 | Jádro neexistuje |
| 1 | První úplné jádro (M1b): nosník se smykem, lano, pružina s tlumičem, plasticita, porušení, pohyblivé zatížení, skryté dělení prutů |
| 2 | Kalibrace první kapitoly (M2): štíhlejší průřezy dřeva (lehký trám 2× 60 × 120 mm, těžký 2× 120 × 240 mm, mostovka z fošen 80 mm). Styčník, který po porušení osiří, se zastaví. Posuvná podpora má úložnou délku 0,5 m; konec mostu, který z ní sjede, podporu ztratí. Verze 2 vznikla celá v M2 a před ní žádná hratelná verze nevyšla. |
| 3 | Hodnocení kmitání (M3a): měří se zrychlení mostovky pod lidmi a nepřijatelné kmitání je neúspěch. Otisky referenčních mostů se nezměnily; změnilo se, které mosty zkouškou projdou. Referenční mosty první kapitoly vycházejí 0,2 až 1,9 m/s², tedy pod hranicí. |
| 4 | Konec děje (M3z): zkouška nekončí, dokud ti, kdo spadli, nedopadnou na zem nebo do vody (nejdéle 5 s po posledním pádu). Mění se délka záznamu a konečný stav mostů, ze kterých někdo spadl. Otisky referenčních mostů ani výsledky referenčních řešení se nezměnily. |
| 5 | Ztráta kroku (M3b): budicí síla člověka slábne, když se mostovka pod ním houpe víc než 2,5 m/s²; nad 6 m/s² z ní zbývá čtvrtina. Mění se kmitání mostů, které se rozhoupaly přes mez (nízká příhrada úrovně 2-03 bez závaží: 5,51 → 4,16 m/s², dál neprojde). Ve výsledku se lidé počítají po jednom, ne po řadách. Otisky referenčních mostů ani to, která referenční řešení projdou, se nezměnily. |
| 6 | Vlastní tíha po délce prutu (M5): tíha prvku působí jako spojité zatížení, ne jen ve styčnících; podporové momenty spojitých nosníků jsou správně. Mění se otisky všech referenčních mostů; pořadí medailí zůstalo. |
| 7 | Opravy po kontrole fyziky M5: mostovka silnice a koleje se dělí vždy aspoň na dva díly, brzdná a tažná síla nabíhá plynule, přenos tíhy mezi nápravami při brzdění splňuje rovnováhu momentů. Mění se výsledky úrovní s vlakem a s brzděním. |
| 8 | Vzpěr a plasticita podle nezávislé kontroly výpočtů M7 (M8). Plastický moment se v tlaku krátí únosností průřezu v tlaku, ne v tahu: tlačená ocelobetonová mostovka je v ohybu únosnější (při zkoušce do zlomu 3-03 +26 %, 4-01 +30 %, 6-04 +15 %). Vzpěrná délka se bere přes celý řetěz prutů, které ve svaru pokračují v přímce a nejsou tam ničím podepřené (pilíře nad sebou i bez svaru): svar uprostřed tlačeného prutu už jeho únosnost nezvedne (visutý most 4-04 při zkoušce do zlomu −11 %, pylon je jeden sloup). Zkouška do zlomu nezvyšuje zátěž, dokud přibývá plastická práce: tvárné porušení dává statickou mez nezávisle na rychlosti. Výsledky běžných zkoušek referenčních mostů, mostů, které mají spadnout, ani ukázek se nezměnily (vyhratelnost i otisky kromě scénáře zkoušky do zlomu jsou stejné). Po nezávislé kontrole M8 (ještě před vydáním verze 8): řetěz drží jen skutečná opora (ne pahýl, tlumič ani jediné lano) a zkoušku do zlomu ukončují hodiny zátěže, ne čas děje. |
| 9 | Kmitání pod lidmi po porušení (M14): měření kmitání prvním porušením nekončí. Most, na kterém něco povolilo, ale stojí dál a nikdo z něj nespadl, má kmitání změřené i potom (bez tří sekund po každém porušení, dohromady nejvýš devíti) a může na něm propadnout. Otisky referenčních mostů, výsledky neporušených mostů ani mostů, které se zřítily, se nezměnily. |
