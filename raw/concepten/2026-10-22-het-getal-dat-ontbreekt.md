# Concept: Het getal dat ontbreekt

**Status:** CONCEPT, niet gepubliceerd, niet gedeployed. Gemaakt op 2026-10-22, na jouw idee in de chat (emotie meten, Kahneman).
**Let op:** de tool is gebouwd maar nog niet gedeployed. Werkend bestand: `raw/tools/gevoelsmeter/index.html` (open het in je browser). Test hem eerst.

## Titel

Het getal dat ontbreekt

Alternatieve koppen:
- Wat voelde je hierbij?
- Je meet alles, behalve gevoel

## Slug

het-getal-dat-ontbreekt

## Publicatiedatum-voorstel

2026-11-05 (donderdag). Reden: jij test de tool eerst, daarna volgt deploy na "zet live". Lukt dat voor 2026-10-29, dan kan die datum ook.

## Type

Tool (gebouwd, nog niet gedeployed).
- Naam: Gevoelsmeter (werktitel, jij beslist)
- URL: nog geen (nog niet gedeployed). Bestand: raw/tools/gevoelsmeter/index.html
- Cijfers: geen. Er zijn nog geen gebruikscijfers, en die verzin ik niet.
- Werking: je plakt een tekst of tagline en kiest wat de lezer had moeten voelen. De tool telt woorden die gevoel dragen (handgemaakte woordenlijst, de acht basisemoties van Plutchik: vreugde, vertrouwen, verwachting, verrassing, angst, verdriet, afkeer, woede) en toont het resultaat als radardiagram (acht gevoelens in een cirkel, tegenpolen tegenover elkaar), met het sterkste gevoel groot ernaast. Een gestippelde lijn laat zien wat je wilde, de gevulde vorm wat er in de tekst staat. Ontkende woorden ("niet bang") tellen niet mee. Op de pagina staat eerlijk: dit is een schatting op woordniveau, geen meting. Alles draait in de browser, niets wordt opgeslagen of verstuurd, en er zijn geen kosten per gebruik. Zelfde soort tool als de Saaimeter.
- Beperking: de woordenlijst is klein (ruim 900 woordvormen) en negatie is simpel (twee woorden terug binnen dezelfde zin). Ironie, context en beeld ziet de tool niet. Een versie met een taalmodel zou beter zijn, maar kost per gebruik en vraagt een server.

## Tekst

<p class="lead">Marketeers meten klikken, bereik en conversie. Het gevoel dat iemand liet klikken meten ze bijna nooit.</p>

We beslissen minder rationeel dan we denken. Daniel Kahneman liet zien dat we snel en op intuïtie oordelen, met denkfouten die we achteraf netjes met argumenten verklaren. Gevoel doet daarbij vaak eerder mee dan het argument.

Marketingdata wijst dezelfde kant op. Les Binet en Peter Field zagen in de database van het IPA dat emotionele campagnes op de lange termijn meer zakelijk effect hadden dan rationele.

Toch krijgt gevoel zelden een getal. Je kunt het vragen, maar mensen weten niet altijd wat ze voelden. Je kunt hartslag of huidgeleiding meten, maar dat doe je niet bij een mailtje. En gezichten uitlezen blijkt minder betrouwbaar dan het klinkt. Een grote review uit 2019 concludeert dat gezichtsbewegingen niet betrouwbaar laten zien wat iemand voelt.

Meten kan dus bijna niet. Schatten wel. En schatten dwingt je tot iets wat je anders overslaat: eerst bepalen wat de ander moet voelen.

Daarom bouwde ik de Gevoelsmeter. Plak een tekst, vul in wat de lezer had moeten voelen, en je ziet welke woorden gevoel dragen en bij welk gevoel ze horen. Het is een schatting op woordniveau, geen meting, en dat staat er ook bij. Ironie en context ziet hij niet. Het gaat om de kloof tussen wat je bedoelde en wat er staat.

[VUL IN: jouw eigen test. Welke tekst plakte je zelf erin, wat bedoelde je ermee, en wat schatte de tool? Alleen invullen als het echt zo ging.]

Probeer het hieronder met je eigen tekst.

Wat denk je dat jouw laatste mail bij de ontvanger losmaakte? En hoe weet je dat?

## Beeld-voorstel

Typografisch en kalm: twee witte woorden op een rood vlak, "bedoeld" en "gevoeld", met een dunne witte lijn ertussen die de kloof laat zien.

## Bronnen

- Les Binet en Peter Field, over tien jaar The Long and the Short of It (Marketing Week): https://www.marketingweek.com/this-much-i-learned-les-binet-peter-field/
- Barrett e.a. (2019), Emotional Expressions Reconsidered: Challenges to Inferring Emotion From Human Facial Movements: https://pmc.ncbi.nlm.nih.gov/articles/PMC6640856/
- EU AI Act, verboden praktijken (emotieherkenning op werk en onderwijs), achtergrond: https://www.lewissilkin.com/insights/2025/02/17/understanding-the-eu-ai-acts-prohibited-practices-key-workplace-and-advertising-102k011
- Kahneman (Thinking, Fast and Slow): algemene verwijzing, geen specifieke bronpagina gebruikt.

## Open vragen voor Thijs

1. Test de tool zelf (raw/tools/gevoelsmeter/index.html). Klopt de indeling van woorden met je gevoel, en welke woorden mis je? De lijst is bewust klein en handgemaakt. Wil je de naam Gevoelsmeter houden?
2. Jouw eigen test op de plek van [VUL IN]: welke tekst plakte je erin en wat kwam eruit? Zonder dat is het stuk theorie.
3. Je schreef dat emotie de meest bepalende factor voor gedrag is en dat Kahneman dat heeft aangetoond. Dat heb ik bewust afgezwakt ("vaak eerder dan het argument"), omdat Kahneman dat zo niet heeft aangetoond. Ben je het daarmee eens, of wil je het sterker?
4. Binet en Field: ik heb de bevinding uit mijn hoofd gebruikt. De gevonden links bevestigen het onderwerp, maar ik heb de pagina's niet volledig gelezen. Check dit voor publicatie, of laat mij het nog lezen.
5. EU AI Act: het verbod gaat om werk en onderwijs. Voor een tool die alleen tekst beoordeelt lijkt het niet te gelden, maar ik heb dat niet juridisch uitgezocht. Wil je dat ik het nog nalees?
6. Overlap met "Van witte boord naar emotioneel regisseur": de slotvraag daar (wat moest de ontvanger voelen?) is het vertrekpunt. Wil je daar met een link naar verwijzen?
