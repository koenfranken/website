# Nubbit Slim

Statische website zonder bouwstap. Alle tekst en instellingen staan in `.md`-bestanden die je gewoon in GitHub bewerkt (potloodje → wijzigen → *Commit changes*). Binnen een minuut staat het online.

Nubbit Slim is een websitesjabloon van [Nubbit](mailto:koen@nubbit.nl). Deze repository is meteen de site van Slim zelf ([slim.nubbit.nl](https://slim.nubbit.nl)): hij laat zien hoe een site met het sjabloon eruitziet, hoe je hem maakt, en met de **stijlkiezer** probeer je kleuren, letters en vorm uit.

**Gebruik:** gratis, ook voor je bedrijf, en te hosten waar je wilt. Eén verzoek: laat in de footer de regel `Site gemaakt met [Nubbit Slim](https://slim.nubbit.nl)` staan.

**Privacy:** Slim zet geen cookies. Fonts komen van [Bunny Fonts](https://fonts.bunny.net) (EU, bewaart geen IP-adressen). Alleen wie op `stijl.html` zelf een stijl kiest, krijgt die keuze in `localStorage` van zijn eigen browser; dat is een door de bezoeker gevraagde instelling en heeft geen toestemming nodig. Een cookiemelding is dus niet nodig. Voeg je zelf iets toe (statistieken, een ingesloten video of kaart), kijk dan opnieuw.

| Pagina | Laat zien |
|---|---|
| `index.html` | Hoe een site met Slim eruitziet: held met logo en bewegend patroon, kaarten, tijdlijn, citaten, foto en veelgestelde vragen |
| `handleiding.html` | Hoe je de site maakt: de bestanden, en elk onderdeel met de markdown erbij |
| `stijl.html` | De stijlkiezer: 12 paletten, 14 lettercombinaties, vorm en een samenvatting |

## Bestanden

| Bestand | Inhoud |
|---|---|
| `site.md` | Instellingen voor de hele site: naam, logo, kleuren, fonts, menu, footer |
| `index.md`, `handleiding.md`, `stijl.md` | De inhoud van een pagina |
| `*.html` | Vaste HTML; zegt alleen welke `.md`-bestanden de pagina gebruikt |
| `images/` | Logo, foto's en patronen |
| `code/` | `script.js` (leest de `.md`-bestanden) en `styles.css`; `stijlkiezer.js` en `stijlkiezer.css` alleen voor `stijl.html` |
| `.nojekyll` | Leeg bestand; voorkomt dat GitHub de `.md`-bestanden zelf omzet |

Tekst vóór de eerste `[markering]` in een `.md`-bestand wordt niet getoond; handig voor notities.

## Site-instellingen

```
[site]
naam: Nubbit Slim
logo: images/logo.svg
titel: Nubbit Slim · een professionele website  ← tabblad en Google
beschrijving: Korte omschrijving voor Google.
font-koppen: Fraunces                           ← naam zoals op fonts.bunny.net (dezelfde als Google Fonts)
font-tekst: Manrope
thema: licht                                    ← thema van de pagina, menubalk en secties zonder thema
hoeken: rond                                    ← optioneel, zie Vorm hieronder

[kleuren]
licht: #F6F4EF          ← het palet: eigen namen, als #rrggbb
zacht: #E3ECEC
donker: #14232B
primair: #1F4E5F
secundair: #2F5D5C
accent: #E9A84C

[thema primair]         ← een thema koppelt paletkleuren aan rollen; alle vijf verplicht
achtergrond: primair
tekst: licht
koppen: licht
accent: accent          ← labels, ==accent==, opsommingstekens, citaatstreep, tijdlijn, knoppen, onderstreping van links
knoptekst: donker       ← tekst op een knop (die de accentkleur heeft)
```

**Vorm (optioneel, in `[site]`).** Zonder deze regels geldt de standaard uit `code/styles.css`; `site.md` noemt ze allemaal met de standaardwaarde. Een getal is een aantal pixels (maat) of seconden (tijd); een CSS-waarde als `2rem`, `clamp(1rem, 3vw, 2rem)` of `300ms` mag ook. Een onbekende regel of waarde geeft een rode foutmelding.

| Regel | Mogelijke waarden | Standaard | Doet |
|---|---|---|---|
| `breedte:` | maat | `1200` | Maximale breedte van de inhoud |
| `marge:` | maat | `1.25rem` | Minimale ruimte tot de schermrand |
| `menuhoogte:` | maat | `72` | Hoogte van de menubalk |
| `hoeken:` | `recht`, `licht rond`, `rond`, `heel rond` of een maat | `rond` (12) | Hoeken van kaarten en afbeeldingen; knoppen en velden krijgen de helft |
| `ruimte:` | `compact`, `normaal`, `ruim` of een maat | `normaal` | Ruimte boven en onder een sectie |
| `ruimte-naast:` | `compact`, `normaal`, `ruim` of een maat | `normaal` | Ruimte tussen twee secties naast elkaar (per kant) |
| `invagen:` | `aan`, `uit` | `aan` | Blokken vagen in bij het scrollen |
| `invagen-duur:` | tijd | `0.5` | Duur van het invagen per blok |
| `invagen-afstand:` | maat | `32` | Hoe ver een blok omhoog schuift tijdens het invagen |
| `invagen-na-elkaar:` | tijd | `0.1` | Tijd tussen het begin van twee blokken in een rij |
| `font-wachttijd:` | seconden | `1` | Hoe lang de pagina maximaal op de fonts en patronen wacht |

De stijlkiezer volgt `hoeken`, `ruimte` en `invagen` uit `site.md`, tot de bezoeker er zelf een kiest.

**Tip:** geef kleuren een naam naar hun *rol* (licht, donker, primair …), niet naar hun tint (groen, rood …). Dan vervang je het hele palet zonder dat er een thema hoeft te veranderen. De stijlkiezer werkt zo.

Verplicht zijn `titel`, `thema`, `font-koppen` en `font-tekst`.

**Alles wat per klant verschilt, staat in `site.md`** (en in de `.md`-bestanden en `images/`). `code/` is voor elke site hetzelfde. Ontbreekt er één, of klopt er iets niet (onbekende kleurnaam, fout in de opbouw), dan staat er een rode foutmelding bovenaan de pagina. Zonder `naam`, `logo` en `[menu]` is er geen menubalk. Het menu is een lijst met links; de footer is vrije tekst:

```
[menu]
- [Aanbod](./#aanbod)
- [Handleiding](handleiding.html)
- [Contact](./#contact){.knop}      ← als knop in de accentkleur

[footer]
[rij verhouding=2:1]
[sectie thema=donker]
**Nubbit Slim** · een professionele website, zonder gedoe\
Site gemaakt met [Nubbit Slim](https://slim.nubbit.nl)

[sectie thema=donker]
[Kies je stijl](stijl.html)
```

De footer bestaat uit gewone rijen en secties (zie hieronder), alleen met minder ruimte en een kleinere letter. Alles na `[footer]` hoort bij de footer, dus `[footer]` staat altijd als laatste in het bestand.

**Per pagina afwijken:** zet hetzelfde blok in de `.md` van die pagina. Bij `[site]` en `[kleuren]` gelden alleen de regels die je daar noemt; `[thema …]`, `[menu]` en `[footer]` worden in hun geheel vervangen.

## Rijen en secties

```
[rij verhouding=1:2]
[sectie thema=primair]
...tekst...
[sectie thema=accent koppen=donker patroon=images/stippen.svg schaal=2]
...tekst...
```

- Een `[rij]` heeft één of twee secties. Op mobiel staan ze onder elkaar.
- Bij twee secties blijft de kortste staan tijdens het scrollen (als hij op het scherm past).
- Opties schrijf je als `naam=waarde`, zonder spaties in de waarde, gescheiden door een spatie. Een onbekende waarde geeft een rode foutmelding bovenaan de pagina.

**Rij-opties**

| Optie | Mogelijke waarden | Zonder deze optie | Doet |
|---|---|---|---|
| `verhouding=` | twee getallen met `:`, bijv. `1:2`, `2:1`, `3:2` | `1:1` | Breedteverhouding van de linker en rechter sectie |

**Sectie-opties**

| Optie | Mogelijke waarden | Zonder deze optie | Doet |
|---|---|---|---|
| `thema=` | een thema uit `site.md`: `licht`, `zacht`, `donker`, `primair`, `secundair`, `accent` | het thema uit `[site]` | Alle kleuren van de sectie |
| `achtergrond=`, `tekst=`, `koppen=`, `accent=`, `knoptekst=` | een kleur uit `[kleuren]` | de kleur uit het thema | Eén rol van het thema overschrijven |
| `patroon=` | pad naar een SVG, zie de lijst hieronder | geen patroon | Herhaald patroon. Hetzelfde patroon in twee secties van een rij loopt naadloos door |
| `patroonkleur=` | een kleur uit `[kleuren]` | de achtergrondkleur, net iets donkerder (op licht) of lichter (op donker) | Kleur van het patroon |
| `sterkte=` | een getal groter dan 0, bijv. `0.5`, `2`, `4` | `1` | Hoe ver die automatische kleur van de achtergrond afwijkt. Doet niets samen met `patroonkleur=` |
| `schaal=` | een getal groter dan 0, bijv. `0.75`, `1.5`, `2` | `1` | Patroon kleiner of groter |
| `beweging=` | `drijven`, `pulseren` | stil | Patroon beweegt (alleen met `patroon=`): `drijven` schuift schuin op · `pulseren` komt op vanuit onzichtbaar en vervaagt weer. Alleen op een computer met muis (niet op telefoon of tablet), en niet voor bezoekers die minder beweging hebben ingesteld. Beweging kost rekenkracht: houd het bij één bewegende sectie per pagina |
| `tempo=` | seconden, een getal groter dan 0, bijv. `8`, `30`, `60` | `5` | Duur van één tegel opschuiven (`drijven`) of één puls (`pulseren`) |
| `uitlijning=` | `boven`, `midden`, `onder` | `boven` | Tekst verticaal uitlijnen; zichtbaar als de andere sectie in de rij hoger is |
| `id=` | een woord, bijv. `aanbod` | het `[label]` van de sectie | Anker om naartoe te linken (`#aanbod`) |

**Patronen in `images/`**

| Bestand | Vorm | Doorzichtigheid in het bestand |
|---|---|---|
| `stippen.svg` | Regelmatige stippen | geen |
| `raster.svg` | Ruitjespapier | geen |
| `lijnen.svg` | Schuine lijnen | geen |
| `plus.svg` | Kleine plusjes | geen |
| `ruit.svg` | Open ruiten | geen |
| `zigzag.svg` | Zigzaglijnen | geen |
| `schubben.svg` | Halve bogen in verspringende rijen | geen |
| `cirkels.svg` | Ringen rond een middelpunt | geen |
| `topografie.svg` | Hoogtelijnen zoals op een wandelkaart (detailrijk) | geen |
| `terrazzo.svg` | Grillige steenslag | deels (35–90%) |
| `zon.svg` | Kleine zonnetjes | 22% |
| `water.svg` | Golflijnen | 20% |
| `blad.svg` | Losse blaadjes | 35% |
| `kiezels.svg` | Steentjes | 22% |

De automatische patroonkleur is al subtiel. Bij een bestand dat zelf ook doorzichtig is (20–35%) blijft er dan bijna niets van over: gebruik daar `patroonkleur=` of een hoge `sterkte=`.

Een eigen patroon: een SVG met `width` en `height` (de tegelmaat), in één kleur. De kleur in het bestand doet er niet toe, alleen de vorm en de doorzichtigheid. Wat over de rand van de tegel steekt, moet aan de overkant terugkomen.

Het script laadt elk patroon zelf en geeft het als `data:`-adres aan de CSS. Zo werkt een patroon in elke browser, ook als `code/` van een ander domein komt dan de site. Een patroon van een ander domein moet dan wel CORS toestaan (GitHub Pages doet dat). Een verkeerd pad geeft een rode foutmelding.

## Tekst binnen een sectie

| Je typt | Resultaat |
|---|---|
| `# Kop`, `## Kop`, `### Kop`, `#### Kop` | Koppen; de eerste alinea na `#` of `##` wordt iets groter |
| `**vet**`, `*cursief*`, `==accent==` | Opmaak |
| `[tekst](adres)` | Link |
| `[tekst](adres){.knop}` | Knop (alleen op een regel). Knoppen op opeenvolgende regels staan naast elkaar: de eerste in de accentkleur, de rest doorzichtig. Een lege regel ertussen zet ze onder elkaar, elk in de accentkleur |
| `![omschrijving](images/foto.jpg)` | Afbeelding |
| `- punt`, `1. punt` | Lijsten |
| `> tekst` | Citaat |
| `[label Diensten]` | Klein label boven een kop |
| `[kaart]` | Tegel. Zonder lege regel vóór de volgende `[kaart]` staan ze naast elkaar, met een lege regel onder elkaar. Op mobiel altijd onder elkaar |
| `[tijdlijn 2020 – heden]` | Item in een tijdlijn |
| `[html]` … `[/html]` | Gewone HTML, bijvoorbeeld uitklapvragen of een tabel. Iets van een andere website (video, kaart, formulier) brengt vaak cookies mee: dan is er wél een cookiemelding nodig. Beide markeringen alleen op een regel. Scripts erin worden uitgevoerd |

Een kaart of tijdlijn-item loopt door tot de volgende `[markering]`.

In een `[html]`-blok kun je de kleuren van het palet gebruiken als CSS-variabele: `var(--kleur-primair)`, en de rollen van de sectie: `var(--accent)`, `var(--tekst)`. Zo kleurt het blok mee met een ander palet. Let op: een regel die met `[sectie`, `[kaart` enz. begint, leest het script ook binnen `[html]` als markering; schrijf daar `&#91;` in plaats van `[`.

Regels en alinea's werken zoals gewone markdown:

| Je typt | Resultaat |
|---|---|
| Eén Enter | Tekst loopt door op dezelfde regel |
| `\` aan het eind van de regel, dan Enter | Nieuwe regel, geen nieuwe alinea. Twee spaties in plaats van `\` werkt ook, maar die zie je niet |
| Lege regel | Nieuwe alinea |

Elke kop krijgt een anker: kleine letters, streepjes in plaats van spaties: `## 1. Definities` → `#1-definities`.

Paden (`images/…`, `stijl.html`) schrijf je vanaf de plek van het `.md`-bestand.

## Stijlkiezer

`stijl.html` laadt als enige pagina `code/stijlkiezer.js` en `code/stijlkiezer.css`. Daar probeer je palet, letters, achtergrond, hoeken, ruimte en invagen uit; de hele site past zich meteen aan.

- Eigen palet: kleuren vastzetten en de rest laten genereren. De tinten volgen een kleurharmonie (rekenwerk in OKLCH), elke rol heeft een eigen helderheid en verzadiging, en tekst haalt op elke achtergrond het WCAG-contrast (4,5; accent op primair en secundair 3). Alles gebeurt in de browser, zonder externe dienst.
- Eigen letters: een kopletter en een tekstletter uit een lijst van 77 letters op Bunny Fonts.
- Een venster toont de homepagina in de gekozen stijl, met het invagen vertraagd en de volgorde van de blokken in roze nummers.
- Onderaan staat een samenvatting met de regels voor `site.md`: kopiëren, mailen of delen als link (wie de link opent, ziet dezelfde keuze).
- Het e-mailadres voor *Mail mijn keuze* zet je in `stijl.md`: `<div id="stijlkiezer" data-mail="jij@voorbeeld.nl">`.
- De keuze blijft bewaard in de browser (localStorage, geen cookie). `script.js` past hem op elke pagina toe, ook in een ander tabblad. *Begin opnieuw* wist hem: dan geldt weer `site.md`.
- Paletten en fonts staan bovenaan `stijlkiezer.js` en zijn makkelijk aan te vullen. Elk palet gebruikt dezelfde zes kleurnamen als `site.md`.

Niet nodig op je eigen site? Verwijder `stijl.html`, `stijl.md` en de twee `stijlkiezer`-bestanden.

## Nieuwe pagina

1. Kopieer `handleiding.html` naar `nieuw.html` en zet daarin `data-md="nieuw.md"`.
2. Maak `nieuw.md` met rijen en secties.
3. Zet een link in `[menu]` in `site.md`.

## Lokaal bekijken

```powershell
python -m http.server 8000
```

Open http://localhost:8000. Dubbelklikken op een `.html`-bestand werkt niet: de `.md`-bestanden worden met `fetch()` geladen, en dat heeft een server nodig.

## Publiceren

Elke host die bestanden kan serveren, kan Slim aan. Zet de hele map erop.

- **statichost.eu (EU):** gratis Hobby-abonnement (één site, 10 GB dataverkeer per maand), volledig Europese infrastructuur. Je eigen domeinnaam koppel je gratis, met automatisch HTTPS; de domeinnaam zelf registreer je elders. Koppel je GitHub-repository; elke commit staat vanzelf online.
- **GitHub Pages (VS):** **Settings → Pages →** *Deploy from a branch*, `main`, `/ (root)`. Eigen domein: een `CNAME`-bestand met één regel (bijvoorbeeld `www.voorbeeld.nl`) en een DNS-record naar `<gebruiker>.github.io`.

Een eigen domeinnaam registreer je zelf, bij een registrar naar keuze.

## Animaties

Het invagen stel je in met `invagen…` in `site.md` (zie Vorm). De standaardwaarden en `--reveal-ease` staan bovenaan `code/styles.css`.
