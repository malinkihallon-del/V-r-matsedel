# Vår matsedel – regelbok

Familjeapp för matsedel, recept, frysinventering, listor och högtider. All text i appen är på **svenska** och den används främst i **mobilen**.
Ren HTML, CSS och JavaScript: inget byggsteg och inga paket. Appen startas genom att öppna `index.html` (eller via GitHub Pages).

## Arbetssätt

- **Diskutera alltid planen och ställ motfrågor innan stora ändringar görs.** Vänta på klartecken. Små, tydliga fixar kan göras direkt.
- **Gör alltid en klickbar skiss först när en vy ändras** (privat artifact i mobilbredd, med appens färger och typsnitt) och låt användaren godkänna den innan du bygger. En flik eller vy i taget.
- **Testa med headless Edge** (inget node eller python finns). **Små ändringar committas och pushas direkt efter testet** (en commit per sak) utan att fråga. Stora förändringar stäms av först.
- **All ny kod läggs i rätt del-fil** enligt strukturen nedan. Lägg inget i `index.html` utöver struktur och script-taggar.
- En ny fil måste läggas till i `index.html`. Ordningen på script-taggarna spelar roll: `data/` först, sedan `ikoner.js` och `grund.js`, och `start.js` och `effekter.js` sist.

## Mappar och filer

| Fil | Innehåll |
| --- | --- |
| `index.html` | Sidhuvud, flikrad och inläsning av alla filer |
| `sw.js` | Gör att appen går att öppna utan täckning (hämtar fillistan ur `index.html`) |
| `manifest.json`, `bilder/app/` | Namn och ikoner så att appen kan installeras på telefonen |
| `css/stil.css` | All stil. Senare regler vinner, så nytt läggs sist med en rubrikkommentar |
| `data/arkiv.js` | Gamla veckomatsedlar |
| `data/bilder.js` | Rätternas illustrationer (`DISH_ART`) och sökvägar till matfotona (`DISH_PHOTO`) |
| `bilder/ratter/` | Matfotona som jpg. Laddas först när de visas och hämtas i bakgrunden av `sw.js` så att de finns utan täckning. Ett nytt foto läggs här och kopplas i `DISH_PHOTO` (aldrig som inbakad bilddata) |
| `data/receptbibliotek.js` | Receptförslag med länkar |
| `data/hogtidsbilder.js` | Sökvägar till de uppladdade högtidsikonerna (`HOG_BILDER`), som ligger i `bilder/hogtid/ikon/` (360 px) |
| `bilder/kategori/`, `bilder/inkop/` | Kokbokens gamla kategoricirklar och högtidernas gamla inköpskategorier. Används inte i appen men sparas |
| `bilder/hemma/` | Utklippta varuikoner från den borttagna Hemma-vyns hyllor. Används inte i appen men sparas |
| `verktyg/recepthamtare.gs` | Familjens receptmellanhand (Google Apps Script) som hämtar receptsidor åt appen. Körs inte i appen; adressen läggs i `RF_HAMTARE` |
| `bilder/hogtid/` | Samma högtidsbilder i större format (`nyckel.jpg`) till helbildskortet. Ikonerna ligger i `ikon/` och hämtas i bakgrunden av `sw.js`; bilder läggs aldrig in som inbakad bilddata i koden |
| **`js/gemensamt/`** | |
| `dagval.js` | Raden där man väljer dag |
| `ikoner.js` | Linjeikoner som ersätter emojis i gränssnittet (läses in före `grund.js`) |
| `grund.js` | Datum (`today`/`NOW`, enda källan för "idag"), listorna `AFTER_VIEW`/`AFTER_RENDER`, receptregister (`Recipes`), rättnamn och kopplingar, teman och dekorationer, routing (`parseHash`, `drawView`) och bakåtpilen (`back`, `backParent` när historiken är tom) |
| `lagring.js` | Sparning (localStorage och IndexedDB), datakontroll, ark/rutor, helgdagar, familjesynk mot Firebase |
| `start.js` | Start av appen och databasen |
| `sidhuvud.js` | Sidhuvudet på översikterna: hälsning, rubrik, nedräkningspiller och säsongssymbol i `#hdD` |
| `plusblad.js` | Knappen mitt i flikraden: ett hjärta som linjeikon på en mörk knapp i temats färg som blir ett × i samma färg när bladet är öppet, och den markerade fliken avmarkeras så länge. Cirklarna i bladet har bara en tunn ring: beige betyder alltid vald (stilen sist i stil.css). Trycker man i rutan dyker tre målpiller upp ovanför: Att köpa · Önska · Anteckning (fler mål läggs inte till). Tom ruta visar ett kort tips per piller (`PL_TIPS`, ett tryck fyller i exemplet), och medan man skriver står vad det blir ("Blir 3 saker i Att köpa"). Enter lägger till och låter bladet vara öppet, komma ger flera. Matsedeln är dold som mål (`hide`): "Tacos fredag" ger knappen Planera … i stället?, och då visas Matsedeln som fjärde piller med dagrad, förslag ur Kokboken, Byt ut eller Lägg till som andra rätt (läggs in direkt med Ångra). Anteckning: ↑ sparar den (med Ångra) och knappen Öppna arket nere till höger i rutan (bara när något är skrivet) sparar och öppnar den. En klistrad länk ger Lägg i Prova (förvalt, Enter), Önska den (förvalt i Önska; receptet hamnar också i Prova), Spara i Kokboken (inte märkt Inte provat) eller som text. Att köpa är alltid förvalt. Under rutan cirklarna Frysen, Inköp och Önskelistan; Arkiv och Inställningar (kugghjul) är små ikoner uppe till höger. Bladet går att svepa ner. Sätter `body.ovw` på översikter |
| `hdrmeny.js` | ⋯-menyn i sidhuvudet (`hdrMenu(items)`), se Rubrikmeny nedan |
| `sakerhetskopia.js` | Säkerhetskopia och återställning (inställningarna som följer med står i `BK_KEYS`) |
| `forslag-tema.js` | Förslag, svepning (`onSwipe`), temaval |
| `effekter.js` | Små effekter |
| **`js/matsedel/`** | |
| `vecka-manad.js` | Veckovy, dag-karusell, månadskalender, dagkort (`openDaySheet`: rätten skrivs direkt i rubriken med förslag ur Kokboken, en rätt i taget överst med sitt recept och betyg, övriga rätter i en lista under, piller för måltid/anteckning/bild, Flytta dagen, betyg och kommentarer hopfällda längst ner; högtidsdagar i veckolistan öppnar också dagkortet (Öppna menyn finns där); ✕ tömmer och tom ruta tar bort rätten när kortet stängs, med Ångra. Läsläget är `openDaySheet0`. Det gamla bladet `openDayEdit` används från veckoredigeringen) |
| `veckoredigering.js` | Planera vecka/dag, välj ur Kokboken (`kbPickSheet`). Avbryt och Spara ligger i en fast rad överst (`.edbar`, `body.ved` döljer bakåtpil och ⋯), Rensa veckan som piller i foten |
| `kopiera-vecka.js` | Planera en vecka som en tidigare: knappen Planera en vecka så här i Arkivets veckovy (välj en av de tre närmaste veckorna, skrivs direkt med Ångra) och Hämta från en tidigare vecka i veckoredigeringens fot (läggs i utkastet). Redan planerade dagar och restaurangbesök är urbockade från början; lunch och anteckningar bara om man väljer det |
| `planeringshjalp.js` | Knappen Hjälp mig planera: val, sökning och förslag |
| `snabbredigering.js` | Snabbredigering av en middag |
| `onskelista-planering.js` | Önskelista, Att prova och planeringsval. Båda listorna ligger i `home.soon` (önskningar har `w` eller `by`, se `soonIsWish`). Allt läggs till via `soonAdd`, som stoppar dubbletter på namn eller länk (spårning efter `?` ignoreras) och säger vilken lista rätten redan finns i |
| `onska-middag.js` | Sidan Önska middag (`#onska`, och `#onskelista` visar samma sida): överst en rad att önska i (Enter, komma ger flera, förslag ur Kokboken, en länk ger Önska den här, som också lägger receptet i Prova; `onWishAdd` gör en rätt i Att prova till önskan; bokikonen på en önskan vars recept ligger i Prova öppnar receptsidan), sedan önskelistan som ett kort, fem i taget och senaste först med Visa alla, vem som önskat (handskrivet) och när, svep tar bort. Tryck fäller ut en dagrad direkt i kortet (`onOp`, den här och nästa vecka): ledig dag planeras in direkt med Ångra, upptagen dag ger Byt ut eller Lägg till som andra rätt. Inplanerat är en rad med piller; tryck fäller ut samma dagrad för att flytta, med Ta bort från matsedeln. Har ätits är en rad med piller för önskningar vars rätt stått i matsedeln efter att de önskades (`onAteOf`; utan datum: de senaste två veckorna); de ligger kvar tills man tar bort dem (×, Rensa) eller trycker Önska igen. Under det reglaget Våra favoriter (ett kort, sex i taget, stjärna att önska med, sök bakom förstoringsglaset; tryck på en favorit fäller ut samma dagrad för att planera in eller flytta den, `onFavRow`) | Arkiv |
| `sondag-omdomen.js`, `forberedelser.js`, `statistik-arkiv.js` | Omdömen, förberedelser, statistik och arkiv (med sökningen, arkivets veckovy `renderArkivWeek` och årskrönikan `renderKronika`/`kronPop`). Middagsräkningar i statistik och krönika räknar inte restaurangbesök (`isOuting`) |
| **`js/kokbok/`** | `kokbok.js` (listan: sökrad med Prova, Inspiration och + för nytt recept, en pillerrad med huvudkategorierna och Fler (resten i ett blad) som ersätter cirklarna och Kategori-bladet, bara rutnät med titeln under bilden; ett enda samlat frågekort överst (`rkAskHTML`) med raderna Spara recept på det ni åt och Granska säsongsmat (`szAskN` i sasong.js), varje rad öppnar ett blad), `sasong.js` (säsongsmat: gissning, pill och genomgång), `rattsida.js`, `receptkort.js` (även bilduppladdning), `omdomen.js` (gemensamt lager för betyg och kommentarer), `receptformular.js` (Nytt recept som blad med ×; texten sparas som utkast i localStorage (flera utkast i `home.draft` via `raDrafts`, delas med familjen och sparas när man slutat skriva en stund; + ger alltid ett tomt) och varje utkast visas som kort överst i Kokboken tills receptet sparas eller slängs), `receptimport.js` (tolkning av recept; länkar hämtas med `rfFetchPage` via familjens mellanhand `RF_HAMTARE`, se `verktyg/`), `dela.js` (Dela till Vår matsedel: `share_target` i manifest.json öppnar appen med `?du=&dt=&dx=`, och bladet `openDela` ger Lägg i Prova, Spara i Kokboken och önska (en länk blir alltid ett recept via `provaAddLink`); dubbletter i Kokboken och `home.soon` känns igen), `laga-mat.js`, `ideer.js`, `matt.js` (måttomvandling), `prova.js` (Prova, knappen bredvid sökrutan: oprövade recept är vanliga recept med `untested` och syns bara där och i sökningen tills de fått Bra eller Jättegott (`provaUntried`; `provaRated` tar då bort märket, och Inte igen frågar om receptet ska bort); ett recept som bara är en länk får knappen Hämta receptet på receptkortet; rätter utan länk ligger i `home.soon` som rader under Utan länk; en länk blir recept med `provaAddLink` (redan ätit med exakt samma namn går direkt till Kokboken); `provaMigrate` flyttar gammalt Att prova med länk och På gång till recept), `pa-gang.js` (På gång, ersatt av Prova och visas inte längre) |
| **`js/hemma/`** | `frys.js` (Frysen, det som visas för `#hemma`: en rad överst där Enter lägger till och komma ger flera (`frAdd`, samma sak läggs ihop), − och + på varje rad (`frSetQ`, noll tar bort med Ångra; mått i gram och liter räknas inte), tryck på namnet öppnar `frEdit` (namn, antal, kategori `fc`, Ta ur frysen), sorteras med `FR_CATS`, sparas som varor med `loc:'frys'` i `home.inv`), `lager.js` (det som blev kvar av Hemma: tolkning av varor (`parseInv`), kategorier, nyckelord (`invKeys`, `invMatch`, `invMatchAll`) och förslag på rätter av det som finns (`invCookIdeas`, `invNewIdeas`)) |
| **`js/listor/`** | `listor.js` (översikten med växlaren Listor | Anteckningar, sökknapp, + Ny lista och Ordna listor på sidan; ikonerna får varsin ton ur temat efter listans plats (`lc0`–`lc4` i stil.css), eller den färg som valts under Ikon och färg (`l.lc`); listorna), `anteckningar.js` (anteckningar som ark: Ikon och färg (`lkIconSheet`: piller längst ner i listan och ikonen vid rubriken `lkHeadIc`, linjeikoner och temats fem toner eller Automatisk), rutnätet `lkNotesHTML` och arket med linjerat papper som sparas medan man skriver; Skola & förskola med flikarna Händelser och Läxor. Läxorna sparas i en egen lista med `kind:'laxa'` som döljs på översikten och bara tas bort tillsammans med Skola & förskola, och "+ Lägg till händelse"/"+ Lägg till läxa" ligger på sidan) |
| **`js/hogtider/`** | `hogtider.js` (innehåller även inbyggda ikoner, så vissa rader är enormt långa), `planering.js` (fliken Planering: Förbereda med uppgifter per dag i tillfällenas "Att göra"-grupper, Tidsplan i `meal.plan` med middagstid `meal.dn`, receptpopup med avbockning sparad i `h.rt`; popuper med `holPop` i hogtider.js) |

## Designregler

- Varm, lugn och luftig känsla. Rundade hörn överallt: kort cirka 16–22 px, knappar ofta pillerformade, runda dag- och bockcirklar.
- Använd färgvariablerna (`--card`, `--ink`, `--muted`, `--line`, `--soft`, `--head`, `--head-ink`, `--accent`), inte egna färger. Appen byter tema efter säsong och högtid (`body[data-theme]`, `body[data-season]`).
- Typsnitt: Fraunces för rubriker, Nunito för brödtext, Caveat som handskriven accent.
- **Färg betyder ”något att fira”**: högtider och helgdagar visas som emojis i färg, knappar och menyer som linjeikoner (`ikoner.js`). En ny plats som visar en högtids egen ikon läggs till i `IKON_FARG`.
- **Veckolistan** har en enda lugn radstil: datum i en smal kolumn, högtiden som handskriven rad ovanför rätten, idag som ljust kort med "ikväll", passerade dagar nedtonade, tomma dagar "+ Planera". Inga kategoriprickar, märken eller receptikoner i raderna. Lunch och andra måltider än middag får bara en liten versal etikett framför rätten (`.wslot`). Vecka | Månad ligger uppe i rubrikraden. Matsedelns rätter läggs aldrig in i högtidernas menyer.
- Månadskalendern har **inga små matfoton** och inga fyllda rutor (bara helgen har en svag ton, passerade dagar är nedtonade, idag har en ring). Inga emojis i kalendern. Vanliga dagar visar bara en kort, centrerad rubrik på middagen (`mcalShort`, som avstavar långa ord med mjuka bindestreck via `mcalSyl`). Högtidsdagar visar de uppladdade högtidsbilderna; nya bilder läggs i `bilder/hogtid/ikon/`, får en rad i `data/hogtidsbilder.js` och kopplas i `occImg()`.
- Julen räknar ner till julafton (24 december).
- **Matsedel** har inga dagcirklar. Veckovyns stora kort visar alltid idag i den aktuella veckan ("Ikväll · tisdag 22 dec" handskrivet) med den runda pilen uppe till höger som går till receptet (eller menyn på högtider, eller frågar om recept saknas). Andra veckor visar bara listan. Önska middag nås via +.
- **Julveckan** (dagen efter 4:e advent t.o.m. juldagen) har adventens mörkblå färger. Det gamla röda jultemat och granbilden som sidhuvud är borttagna och ska inte tillbaka. Granbilden (`bilder/hogtid/jul.jpg`) används bara på högtidssidorna.
- **Sidhuvudet på översikterna** (Matsedel, Kokboken, Högtider, Listor) är ljust och luftigt (`sidhuvud.js`, `body.hd-d`): inget färgfält och inga partiklar, bara en svag ton i temats färg uppe till höger, en tunn linjesymbol i hörnet som följer säsong och högtid (snöflinga, kvist, ägg, sol, löv även i november, ljus, hjärta …), en handskriven hälsning (Caveat) som roterar per flik (Matsedel följer tiden på dygnet, högtidsdagar får "God jul!" osv.), rubriken i Fraunces och ett litet piller med nedräkning till nästa helgdag bara när det är högst två veckor kvar (inget datum, det står vid kvällens rätt). Högtider visar inget piller, eftersom sidan själv visar nedräkningen i Härnäst-kortet och cirklarna. Stilrent snarare än gulligt. Inne i vyer gäller det vanliga sidhuvudet; partiklarna (`hdrParticles`) syns bara där.
- Inget får blinka till vid ändringar: behåll öppna kort och scrollläge vid omritning (`keepScroll`).
- **Inga egna färger för status**, inte heller i Klappar: idé, köpt och inslagen visas med `--line`, ring i `--head` och fylld `--head`. Överstrykning används inte för klart, eftersom det läses som borttaget. Undantaget är listorna: där stryks avbockat över, och i Att köpa fälls en kategori ihop av sig själv och flyttas längst ner när allt i den är avbockat (`lkOpenDone` minns de man fällt ut igen).
- Siffrorna på flikarna (nya kommentarer och önskningar) räknar ingenting förrän man valt Vem är du?, så en ny enhet börjar på noll.

## Rubrikmeny (⋯)

- **Flikraden** är Högtider · Matsedel · **+** · Kokbok · Listor. Hemma-vyn är borttagen; Frysen nås via +. Matsedel och Kokbok ligger närmast tummen.
- **På översikterna är ⋯ dold** (`body.ovw`, satt i `plusblad.js`). Översikternas egna val ligger på sidan själv (t.ex. Inspiration bredvid Prova i Kokboken), inte i sidhuvudet och inte i +-bladet; sidhuvudet ska vara så rent som möjligt. Inställningar är kugghjulet uppe till höger i +-bladet. Inställningar visar Tema och Säkerhetskopia, och Rätta receptnamn (`openCaseFix` i kokbok.js, för "Versaler Som På Engelska") bara när något recept behöver rättas; det man fyller i en gång (Vem är du?, Familjesynk) ligger under den diskreta raden Familj och enhet (`openFamPage` i forslag-tema.js). En vy utan egna val i ⋯ (bara Inställningar) visar ingen ⋯ alls (`body.hm-none`). Inne i en vy (`body.lv`, `body.hh`, `body.rp`) finns ⋯ kvar som förut, utom i listor och anteckningar (`body.lkin`): där ligger valen som piller längst ner på sidan (`lkPageActs`). Samma sak på högtidssidan (`body.hlin`): Ändra högtid ligger i foten (`holTidy` visar ett enda val direkt, flera under Mer), och bakåtpilen är den runda uppe till vänster i bilden (ingen länk "Alla högtider" längst ner). Inköp behåller ⋯. Att göra är stammen som alla listor hänger i och kan inte tas bort; kortet visas bara när den har något i sig.
- **⋯-menyn** ersätter kugghjulet (`#bkBtn`, som nu är dolt med `body.hm`). Inställningar ligger alltid sist i menyn och öppnar samma blad som kugghjulet gjorde. Menyn (`#hdrMore`) sätts med `hdrMenu(items)` i vyns render-funktion, `[{t:'Text',fn:()=>{},danger:1}]`. Falska värden hoppas över, så villkorliga val skrivs `cond?{…}:null`.
- **Ofta på sidan, sällan i ⋯.** Max 4–5 val. Inställningar ligger alltid sist och läggs till automatiskt av `hdrMenu`. Destruktiva val (Ta bort, Rensa) har `danger:1` och ska fråga "Är du säker?" innan om de tar bort något som inte går att ångra direkt.
- Inne i en vy (lista, högtid, recept) försvinner den stora headern och bara bakåtpil och ⋯ ligger kvar som runda knappar (`body.lv`, `body.hh`, `body.rp`). Översikterna (Matsedel, Kokboken, Högtider, Listor) har det ljusa sidhuvudet (se Designregler).
- Vyer utan eget `hdrMenu()`-anrop får automatiskt en meny med bara Inställningar (`start.js`).
- **Bakåtpilen syns även efter omladdning.** Är historiken tom går den till vyns förälder enligt `backParent()` i grund.js (Frysen, Önska och Arkiv till Matsedel, Prova och Idéer till Kokboken, Betyg och krönikor till Arkiv). En ny inre vy läggs till där, och dess flik markeras i `drawView`.
- **Receptsidan har ingen ⋯** (`abarHTML` i `rattsida.js`). Under titeln: Börja laga (bred knapp), Planera in och Önska (runda). Pennan uppe till höger på bilden öppnar redigeringen, där Ta bort receptet ligger längst ner; Inställningar nås via +. Planera in fäller ut samma dagrad som i Önska middag (`rpPlanOp`, `onOpDays`/`onPlace`): ledig dag direkt med Ångra, upptagen dag ger Byt ut eller Lägg till, och står rätten redan i matsedeln visar knappen dagen ("Lör 26") och raden flyttar den. Lagade idag ligger överst i fliken Historik, Laga flera och Visa i Kokboken (bara med varianter) som piller längst ner i Recept. Ny variant och Tillbehör med recept ska få plats i redigeringen (nästa steg).

## Kokbokens avgränsning

- **Kokboken ser framåt** och handlar om det användaren lagt in själv. Historik hör hemma i Matsedel → Arkiv: inga lagningsräknare (”9×”, ”senast v. …”) på raderna i Kokbokens lista, och inga ”Tidigare rätter” eller ”Hantera rätter”. Receptsidan får behålla sin egen historik (fliken Historik).
- Betygsätt gamla rätter nås bara från ⋯ i Arkiv.
- Kategorinamnen är korta: Sötsaker, Plock, Frukost och Såser (samma i `RF_MEAL`, `RK_IC` och `EXTRA_CATS`).
- Det finns ingen egen receptlista per kapitel och ingen separat Sök-vy; de är borttagna. Sökning i historiken görs i Arkiv.

## Frysen

- **Frysen är bara något att titta i.** Den ändras bara när man själv skriver i den: ingen automatisk nedräkning när en rätt planeras, och inga frågor om något har använts eller gått ut.
- **Bara frysen finns.** Kyl och skafferi är borttagna och släpps inte in igen (`cleanHome` i `lagring.js`). I texterna heter det "frysen", inte "Hemma" ("Alltid hemma" är basvarorna och får heta så).
- Frysen används när man planerar (knappen Frysen, Idéer och Hjälp mig planera), i förberedelsebladet (det som finns i frysen hamnar inte på inköpslistan) och i högtidernas inköpslista ("finns i frysen").

## Kodregler

- Skriv i samma stil som filen du ändrar.
- Text från användaren går alltid genom `esc()` innan den hamnar i HTML.
- Veckor sparas med `writeWeek()`, övrigt med `saveHome(del)`.
- Familjesynken sker automatiskt i de två sparfunktionerna. Den hemliga familjenyckeln får aldrig skrivas in i koden.
- Foton sparas alltid med `storeImg()`, som komprimerar dem och lägger dem i IndexedDB. Lägg aldrig bilddata i `localStorage` eller i `home`.
