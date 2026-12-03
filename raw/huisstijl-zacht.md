# Huisstijl "zacht" voor thijsmensink.nl en de lab-tools

Vastgesteld met Thijs op 10 november 2026, na feedback dat de site onoverzichtelijk en slecht leesbaar was en het rood te veel. Referentie voor de kleuren: Merkkit (merkkit.netlify.app). Geldt voor de site en voor elke lab-tool, ook nieuwe.

## De regels
1. **Tekst is warm grijs-zwart op bijna-wit.** Nooit meer rode lopende tekst, rode labels of rode lijnen.
2. **Rood is de pen.** Het streept door (de streep door "boring", doorhalingen in "over thijs") en het wijst aan (voortgangslijn, citaatstreep, het schild). In een tool is rood alleen de uitkomst: het ene vlak met het antwoord.
3. **Gekozen opties en knoppen zijn inkt** (bijna-zwart), niet rood. Rood verschijnt pas bij hover op de hoofdknop.
4. **Geen hoofdletters in koppen.** De claim en alle grote koppen staan in gewone letters met strakke spatiëring. Kleine mono-labels mogen wel in hoofdletters.
5. **Ronde hoeken:** knoppen en velden 8px, beelden 10px, kaarten 14px.
6. **Mono alleen voor kleine labels, nooit kleiner dan .78rem.** Knoppen en navigatie staan in de gewone letter.
7. **Lopende tekst gewicht 400**, koppen 500. Geen cursief.
8. Geen zichtbare rasterlijnen. Zachte grijze verloop bovenaan de homepage en in de kop van een tool.

## Kleuren
| Token | Licht | Donker | Gebruik |
|---|---|---|---|
| `--paper` | `#fafafa` | `#121110` | achtergrond |
| `--txt` | `#2b2725` | `#e9e6e2` | lopende tekst |
| `--head` | `#191615` | `#f6f4f1` | grote koppen, gekozen opties, hoofdknop |
| `--soft` | `#6f6a66` | `#a39e99` | bijschriften, labels |
| `--line` | `#e7e6e3` | `#2a2826` | lijnen |
| `--edge` | `#d4d1cd` | `#3a3734` | randen van velden en keuzes |
| `--panel` | `#f1f0ee` | `#1b1a19` | grijze vlakken |
| `--card` | `#ffffff` | `#1b1a19` | kaarten in tools |
| `--fill` | `#d63a2f` | `#e8493d` | rood accent |
| `--deep` | `#191615` | `#242220` | donkere vlakken |
| `--blush` | `#e9e7e4` | `#262422` | was roze, nu neutraal grijs |

Letter: Neue Montreal (site, Weet wat je eet, vanavond.), Inter Tight in de twee 2027-tools. Mono: Roboto Mono.

## Waar het staat
- **Site:** blok "v6 · zacht" onderaan de stylesheet in `raw/source/page4.html`. De homepage heeft ook een regel onder de claim met twee knoppen, en de twee scroll-animaties zijn ingekort (`.ont` 190vh, `.fl` 360vh).
- **Tools:** blok "zacht (10 nov 2026)" onderaan de `<style>` van elke tool. Omgezet en live: Weet wat je eet, Zorgkosten 2027, Wat kost 2027 mij?. In Weet wat je eet zijn ook de kleuren van de deelafbeelding (canvas, `CV`) aangepast.
- **Nog niet omgezet:** vanavond. (live bron is nieuwer dan het Project, zie `claude/netlify-deploy.md`), de salderings-calculator en bijtelling.app (bron staat niet in dit Project). Ook de schermbeelden en video's van de tools op de lab-pagina van de site tonen nog de oude rode stijl.

## CSS-blok voor een lab-tool
Plak dit onderaan de bestaande `<style>`, vlak voor `</style>`. Het blok gaat uit van de klassen van de lab-stijl (`.hero`, `.tick`, `.step`, `.step-h`, `.chip`, `.seg`, `.btn`, `.side`, `.verdict`). De uitkomst (`.verdict`, `.total`, `.diff`) blijft `var(--fill)`.

```css
/* ===== zacht (10 nov 2026) ===== */
:root{--paper:#fafafa;--txt:#2b2725;--head:#191615;--soft:#6f6a66;--line:#e7e6e3;--grid:transparent;--edge:#d4d1cd;--panel:#f1f0ee;--card:#ffffff;
  --fill:#d63a2f;--on-fill:#ffffff;--deep:#191615;--on-deep:#f6f4f1;--blush:#e9e7e4;--on-blush:#2b2725;--sky:#dbe7f1;--on-sky:#191615;--good:#1a7a49;--wash:#f1f0ee}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--paper:#121110;--txt:#e9e6e2;--head:#f6f4f1;--soft:#a39e99;--line:#2a2826;--edge:#3a3734;--panel:#1b1a19;--card:#1b1a19;--fill:#e8493d;--deep:#242220;--on-deep:#f6f4f1;--blush:#262422;--on-blush:#e9e6e2;--sky:#1c2a35;--on-sky:#cfe3f2;--good:#5fd09a;--wash:#1b1a19;color-scheme:dark}}
:root[data-theme="dark"]{--paper:#121110;--txt:#e9e6e2;--head:#f6f4f1;--soft:#a39e99;--line:#2a2826;--edge:#3a3734;--panel:#1b1a19;--card:#1b1a19;--fill:#e8493d;--deep:#242220;--on-deep:#f6f4f1;--blush:#262422;--on-blush:#e9e6e2;--sky:#1c2a35;--on-sky:#cfe3f2;--good:#5fd09a;--wash:#1b1a19;color-scheme:dark}
html,body{background:var(--paper)}
body{font-weight:400}
.top{border-bottom:1px solid var(--line)!important;color:var(--soft);font-weight:400}
.top a:hover{color:var(--head)}
.lbl{color:var(--soft);font-weight:400}
.lbl::after{height:1px;background:var(--line)}
/* kop: zacht grijs vlak in plaats van rood */
.hero{background:linear-gradient(180deg,color-mix(in srgb,var(--txt) 11%,var(--paper)),color-mix(in srgb,var(--txt) 5%,var(--paper)));color:var(--head);border-radius:14px}
.hero h1,.hero p{color:var(--head)!important}
.hero h1{text-transform:none;letter-spacing:-.04em}
.hero .yr{-webkit-text-stroke:1.5px color-mix(in srgb,var(--txt) 15%,transparent)}
.tick{border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-weight:400;color:var(--soft)}
.tick b{color:var(--head);font-weight:500}
/* stappen: lichte kaarten */
.step{background:var(--card);border:1px solid var(--line);border-radius:14px}
.step-h{background:none;color:var(--head);border-bottom:1px solid var(--line)}
.step-h b{background:var(--head);color:var(--paper)}
.step-h span{opacity:1;color:var(--soft)}
/* keuzes en knoppen: inkt, niet rood */
.chip,.seg button{border:1px solid var(--edge)!important;font-weight:400}
.chip:hover{border-color:var(--head)!important}
.chip[aria-pressed="true"],.seg button[aria-pressed="true"],.seg button[aria-pressed=true]{background:var(--head);border-color:var(--head)!important;color:var(--paper)}
.field,.n,select{border:1px solid var(--edge);border-radius:8px}
.field:focus,.n:focus-within{border-color:var(--head)}
input[type=range]{accent-color:var(--head)}
.btn{background:var(--head);border:1px solid var(--head);color:var(--paper);border-radius:8px;font:500 .92rem var(--f-body);text-transform:none;letter-spacing:0}
.btn:hover{background:var(--fill);border-color:var(--fill);color:#fff;opacity:1;filter:none}
.btn.ghost{background:var(--card);color:var(--txt);border:1px solid var(--edge)}
.btn.ghost:hover{background:var(--card);color:var(--head);border-color:var(--head)}
/* uitkomst: het enige rode vlak */
.side{background:var(--card);border:1px solid var(--line)!important;border-radius:14px}
.side.home{background:var(--panel)}
.count{border-top:1px solid var(--line)}
footer{border-top:1px solid var(--line)!important}
```

Heeft de tool geen donkere modus, laat dan de twee donkere regels weg.

## Extra regels voor vanavond.
Naast het blok hierboven (zonder de donkere regels):

```css
.hero .statement,.hero .statement b{color:var(--head)}
.hero .typeline{color:var(--soft)}
.top .shell{border-bottom:1px solid var(--line)}
.tab{color:var(--head)}
.seg{border:1px solid var(--edge)}
.seg button{border:0!important}
.step-b .search input{border-bottom:1px solid var(--edge)}
.summary{color:var(--soft);font-weight:400}
.summary::after{height:1px;background:var(--line)}
.notice{background:var(--panel)}
.anchor{box-shadow:0 0 0 1px var(--edge)}
.cadd{color:var(--soft)}
.poster{border-radius:8px}
dialog{box-shadow:0 30px 80px rgba(25,22,21,.18)}
dialog::backdrop{background:rgba(250,250,250,.9)}
.pill-btn,.close{border:1px solid var(--edge)}
.pill-btn:hover,.close:hover{background:var(--head);border-color:var(--head);color:var(--paper)}
.ptile{background:var(--panel)}
.ptile[aria-pressed="true"]{background:var(--head);color:var(--paper)}
.foot .row{border-top:1px solid var(--line)}
```

Vervang in vanavond. ook de footerzin door "Kan niet, bestaat niet!" en zet `theme-color` op `#fafafa`.
