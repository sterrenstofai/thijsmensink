# thijsmensink.nl

Persoonlijke site van Thijs Mensink. Dit bestand is de overdracht van de Cowork-chat naar Claude Code. Stand: 3 december 2026.

## Regels van Thijs (niet onderhandelbaar)

- Niets gaat live zonder dat Thijs "zet live" zegt. Eerst laten zien, dan publiceren.
- Bij ontwerpwerk eerst een visueel concept (mockup of keyframes), pas daarna bouwen.
- Niets verzinnen: geen anekdotes, citaten, klanten of cijfers. Ontbreekt iets, vraag het.
- Geen werk van anderen als zijn essay. Essays en concepten nooit publiceren zonder zijn akkoord.
- Geen cursief. Kort, direct Nederlands. Eerlijke tegenspraak, geen guru-toon.
- Geen tokens of wachtwoorden in de chat.
- Thijs is visueel ingesteld: zo min mogelijk tekst, liever beeld en beweging.

## Wat er live staat

- Claim: "Saving the world from boring brands" (rode streep door "boring"). Motto: "Kan niet, bestaat niet!"
- Schakelaar op de homepage: **simpel** (standaard) en **alles**.
  - simpel: één scherm met een gebogen WebGL-carrousel van werk. Desktop horizontaal, mobiel (onder 700 px) verticaal. Zonder WebGL of bij "minder beweging": een muur met tegels.
  - alles: de volledige site (projecten, lab, essays, over, spreker, boek, inspiratie, contact).
- Werk in de carrousel: Sterrenstof, My Memory Lane, Merkkit, Fosje, AI Merk Spiegel, Boek van jou (binnenkort), vijf lab-tools, Kemari, Sticky Bandits.
- Stijl "zacht": warm grijs-zwart op bijna wit, rood alleen als "de pen". Regels en kleuren staan in `docs/huisstijl-zacht.md`.

## Hoe de site nu in elkaar zit

- Sinds 3 dec staat alles in de Git-repository `sterrenstofai/thijsmensink` (openbaar, met akkoord van Thijs). `netlify.toml` publiceert alleen `_site/`: de build kopieert daarin de sitebestanden, zodat `CLAUDE.md`, `docs/`, `raw/` en `Claude outputs/` buiten de site blijven.
- Lokaal bouwen: in `raw/source/` staan de paden in `build.py` en `prerender.py` nog op de oude Cowork-mappen (`/mnt/user-data/outputs/thijsmensink.nl` en `/home/claude/dist`). Pas die aan, of maak de mappen, voordat je bouwt. `prerender.py` heeft een SPA-server op poort 8775 nodig die de build plus `inspiratie.json` serveert.

- Eén bronbestand: `raw/source/page4.html` (ongeveer 230 kB, alle HTML, CSS en JS). Verwachte sha256 van de live-versie begint met `7040f81f`.
- `raw/source/build.py page4.html` bouwt `index.html` en kopieert `img/`, `video/`, `fonts/`.
- `raw/source/prerender.py` maakt met Playwright per route een eigen `index.html`, plus `sitemap.xml`, `robots.txt` en `_redirects`.
- `inspiratie.json` in de hoofdmap wordt elke maandag 07:47 aangevuld door een geplande taak, die daarna de hele map deployt.
- Hosting: Netlify-project `thijsmensink`, site-id `06b24be5-425e-4a5f-aad5-e552e9d1df31`. Een deploy vervangt de hele site.
- Bron van waarheid tot nu toe: de map `~/Pictures/thijsmensink-site` op de Mac van Thijs. De patches waarmee de bron is opgebouwd staan in `raw/source/patch_*.py` (ter referentie).

## Wat er in deze map zit (export van 3 december 2026)

Dit is een kopie van de Mac-map `~/Pictures/thijsmensink-site`, gelijk aan wat live staat, met vier toevoegingen: dit bestand, `docs/`, `raw/inspiratie-fix/` en `.gitignore`.

- Hoofdmap plus `boek/`, `contact/`, `essays/`, `inspiratie/`, `lab/`, `over/`, `projecten/`, `spreker/`, `img/`, `fonts/`, `video/`: de site zoals hij live staat (gebouwd en geprerenderd).
- `raw/source/`: de bron (`page4.html`) en de bouwscripts.
- `raw/inspiratie-fix/`: de oplossing voor open punt 1. `patch_inspiratie.py` past de bron aan, `page4-met-fix.html` is de bron met de aanpassing erin, `netlify.toml` hoort bij een deploy in de hoofdmap van de site. Nog niet toegepast en niet live.
- `docs/`: de opdracht voor de nieuwe vorm (`opdracht-nieuw-design.md`), de huisstijl en de drie conceptdocumenten over de schakelaar, de carrousel en de inspiratie-oplossing.

**Drie films ontbreken.** Ze waren te groot voor de export en staan wel op de Mac en live: `video/sticky-bandits.mp4` (18 MB), `video/kemari.mp4` (11,2 MB) en `video/my-memory-lane.mp4` (8,8 MB). Een deploy vervangt de hele site. Deploy dus niet vanuit deze map voordat die drie bestanden erbij staan, anders verdwijnen ze van de site.

**Niet alles in deze map hoort op de site.** Tot nu toe publiceerde de maandagtaak de Mac-map zonder `raw/`. Houd bij een koppeling met Netlify ook `CLAUDE.md`, `docs/`, `raw/` en `Claude outputs/` buiten de publicatie. In `raw/` staan concepten die Thijs niet heeft vrijgegeven; maak de repository dus niet openbaar zonder het hem te vragen.

## Aanbevolen eerste stap in Claude Code

1. Zet de Mac-map in een Git-repository (alles, ook `raw/`), en koppel Netlify aan die repository.
2. Laat branches een voorbeeld-URL krijgen (Netlify deploy previews). Dan hoeft "laten zien" niet meer via een los voorbeeld en kan "zet live" een merge zijn.
3. Laat de maandagtaak `inspiratie.json` in de repository bijwerken in plaats van in de Mac-map. Daarmee verdwijnt het risico dat de taak een oude versie terugzet.
4. Splits `page4.html` pas op als de nieuwe vorm vaststaat; een herontwerp is het goede moment.

## Open punten

1. **Inspiratiepagina loopt vast op iPhone** (gemeld 3 dec). Oplossing is gebouwd en getest in een testbrowser, nog niet live: `patch_inspiratie.py` en `netlify.toml`. Zie `raw/inspiratie-fix/` en `docs/site-2026-12-03-inspiratie-fix.md`. De live `inspiratie.json` heeft 105 items; bouw dus vanaf de Mac-map of de repository.
   - **Staat sinds 3 dec 08:15 live** (per ongeluk: de werkbranch werd de productiebranch in Netlify). Werkt, nog niet op een echte iPhone getest.
   - 3 dec, Claude Code: toegepast op branch `claude/practical-babbage-0fmkr4` (bron, alle pagina's opnieuw gebouwd en geprerenderd, `[images]` in `netlify.toml`). Getest op iPhone-formaat in Chromium met nagebootste beelden: hooguit 8 beelden tegelijk geladen (was 119), terugval naar origineel en tekstkaart werkt. Nog niet live, nog niet op een echte iPhone getest.
   - De maandagtaak "Inspiratie thijsmensink.nl wekelijks bijwerken" staat sinds 3 dec **uit** (op verzoek van Thijs), zodat hij de fix niet overschrijft vanuit de Mac-map. Laat hem later in de repository werken in plaats van de Mac-map.
2. **Nieuwe vorm.** Gebouwd in `nieuw/`, live sinds 3 dec. Zie het kopje "Nieuwe vorm (nieuw/)" hieronder.
   Achtergrond: Thijs vindt de inhoud goed en de vorm saai. Referentie: https://quynh.moe. Nog te doen: de referentie echt bekijken (in de Cowork-chat was alleen de tekst te lezen, niet het beeld), dan een visueel concept, dan bouwen.
3. **Voorstel "saai tot je kijkt"** (levende kaarten in de carrousel, 17 nov) is nooit live gezet. Waarschijnlijk vervallen door punt 2; vraag het na. Zie `docs/site-2026-11-17-carrousel.md`.
4. **Beelden.** Boek van jou heeft geen beeld. De staande beelden van Sterrenstof en Fosje voor mobiel zijn schermopnames van 390 px breed.
5. **vanavond.** De eigen API (`/api/providers`, `/api/nieuw`) geeft lege lijsten; de tool draait op de TMDB-terugval. Oorzaak niet onderzocht.
6. **Oude stijl.** Salderings-calculator en bijtelling.app staan nog in de rode stijl; hun bron staat niet in het project.

## Nieuwe vorm (nieuw/)

**Live sinds 3 dec 2026** (Thijs: "Push", na testen). Dit is nu thijsmensink.nl. Het kopje "Wat er live staat" hierboven beschrijft de oude site.

- `netlify.toml` bouwt met `pip install beautifulsoup4 && python3 nieuw/build.py` en publiceert `nieuw/dist/` (losse pagina per URL, zelfde URL's als voorheen). Terug naar de oude site: zie de opmerking in `netlify.toml`, of zet in Netlify een oudere deploy terug.
- Met `--preview` bouwt het script ook `nieuw/preview/index.html`: alles in één bestand, voor een voorbeeld als Artifact (https://claude.ai/artifact/Jugtpbas84B8acnZdy9rEv, privé).
- Inhoud komt uit de geprerenderde pagina's in de hoofdmap (teksten letterlijk gelijk). Tekst wijzigen betekent dus: die pagina's aanpassen (of de bron in `raw/source/`), niet `nieuw/`. Vorm staat in `nieuw/src/`: `home.css`, `pages.css`, `legacy.css` (boek, calculator, logo's uit de oude stylesheet), `site.js`, `home.js`, `legacy-sal.js`.
- Homepage: één scherm, eigen WebGL-carrousel (geen bibliotheken) met alleen werk: Sterrenstof, My Memory Lane, Merkkit, Fosje, LunOS en Tijdmachine (beide met een band "SOON" en zonder link, tot Thijs zegt dat ze open mogen; adressen https://coreos-website.netlify.app en https://tijdmachine.netlify.app), Boek van jou, Kemari, Sticky Bandits (geen lab-tools, geen AI Merk Spiegel; keuze van Thijs). Elk item is een bewegend patroon in code, zonder tekst (shader in `home.js`, los concept in `nieuw/concept/patronen.html`); referentie Studio Dumbar, https://studiodumbar.com/work. Zonder WebGL of bij "minder beweging": gewone lijst met links en de oude schermopnames.
- Kop op de homepage sinds 3 dec: "Hi, ik ben Thijs. Ik help bedrijven voorop te lopen." (keuze van Thijs). De oude claim "Saving the world from boring brands" is sinds 4 dec overal weg, ook uit de beschrijving voor Google en delen. Het deelbeeld `img/og-default.jpg` toont sinds 4 dec de nieuwe kop op bijna wit (bron: `nieuw/concept/deelbeeld.jpg`). Het motto "Kan niet, bestaat niet!" blijft.
- **Ronde "beweging" van 16 dec 2026 (live sinds 16 dec, Thijs: "zet live").** Doel van Thijs: Site of the Day op awwwards.com en thefwa.com.
  - Homepage draait nu op Three.js: de negen werkstukken zitten op een rad in 3D (precies rond, 40 graden per stuk; desktop verticaal, telefoon horizontaal), met schaduw, een camera die licht meekijkt met de muis, en een korte draai bij binnenkomst. De index vliegt door de ruimte naar een raster.
  - Openen van een eigen case (Kemari, Sticky Bandits): het patroon vult eerst het scherm, daarna opent de pagina en zakt het patroon naar zijn plek als omslag. De vier cases met een patroon (Sterrenstof, My Memory Lane, Kemari, Sticky Bandits) hebben die omslag; lijst in `BANDS` in `build.py`.
  - Alle pagina's (`fx.js`): koppen komen letter voor letter op, het motto onderaan is gevuld met een wisselend patroon (klik wisselt), een rode stip volgt de cursor, zachte overgang tussen pagina's (view transitions), lichte korrel, en een knop "geluid" (staat uit tot iemand hem aanzet).
  - De regel onderaan de homepage (motto, "scrol of veeg", index, geluid, kleur) is weg: Thijs vond die tekst te veel "AI" (16 dec). De index is daardoor niet meer te openen; de code staat er nog. Geluid en kleur zijn alleen nog onderaan de andere pagina's te bedienen.
  - Tweede ronde (16 dec, ook in `fx.js`): de cursor laat op elke pagina een spoor van patroon achter dat weer opdroogt (alleen met een muis); de grote paginatitels lopen bij binnenkomst even vol met een patroon en weer bij aanwijzen; boven lijsten (essays, "zie ook") zweeft een patroon mee; tussen pagina's schuift een gordijn in de kleur van het palet (klik wacht 0,43 s; niet in het voorbeeld); knoppen trekken naar de cursor; beeld buigt mee met de scrolsnelheid.
  - Eigen 404-pagina (`404.html`, "404" gevuld met een patroon en het motto). Het vangnet `/* /index.html 200` in `_redirects` is daarom weg: een adres dat niet bestaat geeft nu de 404 in plaats van de homepage.
  - Bron en bundels: `nieuw/src/home.js` (Three.js), `fx.js` en `patterns.js` (de patronen in GLSL, gedeeld) zijn de bron. Netlify gebruikt de bundels `home.bundle.js` en `fx.bundle.js`. Na een wijziging in de bron: `cd nieuw/tools && npm install && npm run build`, dan pas `python3 nieuw/build.py`. De bundels staan in de repository, zodat de build op Netlify geen Node nodig heeft.
  - Gewicht: de homepage laadt ongeveer 130 kB (gzip) aan script door Three.js; de andere pagina's 7 kB extra.
  - Getest in Chromium (desktop, iPhone-formaat, 360 px): alle pagina's, links, openen en terug, toetsen, geluidsknop, zonder WebGL, met "minder beweging", zonder JavaScript. Niet getest: echte iPhone, Safari, Firefox, en snelheid op echte toestellen (de testbrowser rekent zonder videokaart).
- **Lab is het echte lab (live sinds 29 dec 2026, Thijs: "zet live").** `/lab/` is nu de plek voor uitvindingen, eerste is Redder. De vijf tools die in lab stonden staan onderaan `/essays/` als ".tools" (hun eigen pagina's en adressen zijn gelijk gebleven).
  - Inhoud en vorm: `nieuw/src/lab-body.html` (niet uit de hoofdmap). Donkere ruimte, los van de kleur van het bezoek (`.labroom` in `pages.css`). Volgorde: film groot bovenaan (Thijs: de film is het mooiste), het licht als eigen schermvullend blok (Thijs: de zichtbaarheid moet een prominente plek hebben), proef "duw hem onder" (`proef()` in `site.js`, canvas), drie getallen, doorsnede van het frame, strook "van schets tot water", de stand met de bedragen, "elk kwartaal een nieuw experiment".
  - Teksten, getallen en beelden komen letterlijk van de Redder-site en de crowdfundingpagina van Thijs (twee privé-artifacts). Niets zelf verzonnen; houd de regel onderaan over ontwerpbeelden en schattingen erin.
  - De films staan sinds 29 dec in `video/`: `redder-lus.mp4` (stil, lus, 5 MB) en `redder-film.mp4` (met geluid, 11 MB). Bron: de lanceringsfilm van Thijs (1080p, 51 s), bijgesneden zonder zwarte balken en geknipt op 42 s; het laatste shot met tekst en logo wil Thijs er niet in.
  - Geen regels als "gemaakt met AI" bij film of beelden: Thijs wil die niet (29 dec).
  - Bovenaan loopt een teller (`data-sinds` in `lab-body.html`) vanaf 11 januari 2027 (keuze van Thijs, 29 dec; de dag dat de crowdfunding opent). Voor die dag telt hij af ("uitvinding 01 start over ..."), daarna telt hij op ("loopt ...").
  - Rechtsonder staat een kaartje "het idee" (`details.lab-idee`): op een breed scherm open tot iemand het sluit, op een telefoon dicht. Tekst in de ik-vorm, in de woorden van Thijs (29 dec): hij wil het lab menselijk, geen zakelijke opsomming.
  - "Volg mij" in het kaartje linkt naar LinkedIn en Instagram van Thijs (29 dec).
  - Nog geen link naar de Redder-site (domein nog niet gekocht, waarschijnlijk goredder.com) en geen volg-link.
- **Homepage met film (29 dec 2026, gebouwd in de site, nog NIET live; Thijs: "Ik wil dat je het inbouwd").** Vervangt het rad met patronen. Eén werk schermvullend als film; scrollen, vegen, pijltjes of de kleine beelden wisselen; de naam en het beeld zijn de link.
  - Zes werken, alleen die met film: Redder (naar `/lab/`), My Memory Lane, Merkkit, Fosje, Kemari, Sticky Bandits. Sterrenstof, LunOS, Tijdmachine en Boek van jou staan er niet op tot er film is (voorstel van Claude; Thijs heeft alleen "inbouwen" gezegd, vraag het na als het ertoe doet).
  - Bron: `nieuw/src/home-film-body.html`, `home-film.js` (gewoon script, geen bundel, geen Three.js) en het blok "homepage met film" onderaan `home.css`. De klasse op `<html>` heet `film` (en `licht` bij Fosje, voor donkere tekst). Films staan in `video/` (`*-loop.mp4`, `*-lus.mp4`), beelden in `img/`.
  - De oude homepage (`home-body.html`, `home.js`, `home.bundle.js`, `patterns.js`) staat er nog; terug kan door in `build.py` `home_body()` en de twee verwijzingen naar `home-film.js` terug te zetten.
  - Met "minder beweging" staat het stilstaande beeld er en speelt de film niet. Zonder JavaScript: de lijst met zes links.
  - Getest in Chromium op desktop en iPhone-formaat. Niet op een echte iPhone, Safari of Firefox.
  - Voorgeschiedenis: Thijs vindt de homepage met abstracte patronen nog lastig en wil echte beelden proberen, maar alleen film, geen schermopnames. Proefmodel: `nieuw/concept/home-film/index.html` (één werk schermvullend, scrollen of vegen wisselt), privé-artifact https://claude.ai/artifact/J2pZhRoYJYCEQVg25w3FNs. Film is er van Redder, My Memory Lane, Merkkit, Fosje, Kemari en Sticky Bandits; van Sterrenstof, LunOS, Tijdmachine en Boek van jou nog niet. Fosje (29 dec): vijf animaties uit de socials van Thijs achter elkaar, de tekst eraf gesneden en de achtergrond aangevuld, breed en staand (`video/fosje-lus*.mp4` in de conceptmap). Merkkit (29 dec): de staande keukenfilm van Thijs, met Higgsfield (reframe, 99 credits) breedbeeld gemaakt. Thijs wil geen tekst in de films. Volgen kan via LinkedIn en Instagram; de adressen heeft Thijs nog niet gegeven, en voor Redder zoekt hij de socials pas op vanaf de tweede week van januari. Schetsen met stilstaand beeld: `nieuw/concept/home-echte-beelden.jpg`.
- Kleur: elk bezoek een andere uit acht (zacht, nacht, kobalt, lila, crème, perzik, roos, bos), binnen één bezoek gelijk. Lijst staat in `PALS` in `build.py`. Dit wijkt af van `docs/huisstijl-zacht.md`; Thijs wilde dit zo.
- Interne links eindigen op een schuine streep (`/over/`), omdat Netlify `/over` anders eerst doorverwijst. De canonieke URL's in de pagina's staan nog zonder streep, zoals op de oude site.
- **De werkbranch `claude/practical-babbage-0fmkr4` is de productiebranch in Netlify: elke push daarheen gaat direct live.** Zet `[skip netlify]` in de commit voor werk dat Thijs nog niet heeft gezien. Beter: maak `main` de productiebranch, dan krijgen werkbranches een voorbeeld-URL.
- Getest in Chromium (desktop, iPhone-formaat, 360 px): alle 19 pagina's, links, formulier, calculator, inspiratie, terugval zonder WebGL en zonder JavaScript. Tests staan niet in de repository.
- **Nog open:** niet getest op een echte iPhone. De eigen inhoud van de oude homepage in de stand "alles" (de regel "Merken, ventures en AI-oplossingen die geld opleveren." en het blok "saaiheid 100%") mag weg (Thijs, 4 dec). Boek van jou krijgt geen SOON-band; LunOS en Tijdmachine linken later door. De maandagtaak voor inspiratie staat nog uit.

## Verwante documenten

In `docs/`: `opdracht-nieuw-design.md`, `huisstijl-zacht.md`, `site-2026-11-16-simpel-schakelaar.md`, `site-2026-11-17-carrousel.md`, `site-2026-12-03-inspiratie-fix.md`. In het Claude-project "[privé] Thijs Mensink" staan daarnaast `claude/netlify-deploy.md`, `claude/positionering.md` en `claude/essays-werkwijze.md`; vraag Thijs erom als je ze nodig hebt.
