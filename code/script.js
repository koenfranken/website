/*
 * Bouwt de pagina op uit twee tekstbestanden:
 *   - site.md: instellingen die voor de hele site gelden (naam, logo, vorm, kleuren, thema's, menu, footer)
 *   - de .md van deze pagina: de rijen en secties, en eventueel instellingen die afwijken
 *
 * Welke bestanden dat zijn, staat in de HTML-pagina:
 *   <script src="code/script.js" data-site="site.md" data-md="index.md" defer></script>
 *
 * Leesvolgorde: begin onderaan bij "Opstarten", daarna de onderdelen van boven naar beneden.
 */

document.documentElement.classList.add('js');
const scriptTag = document.currentScript;


/* ─── 1. Een .md-bestand lezen ────────────────────────────────────────────── */

// De markeringen die een nieuw blok beginnen, bijvoorbeeld [sectie thema=primair].
// Een markering staat altijd alleen op een regel.
const MARKERING = /^\[(site|kleuren|thema|menu|footer|rij|sectie|kaart|tijdlijn)\b\s*(.*)\]$/;

// Knipt de tekst op in blokken: bij elke markering begint een nieuw blok.
// Tekst vóór de eerste markering hoort bij geen enkel blok en wordt dus niet getoond.
function splitsInBlokken(tekst) {
    const blokken = [];
    for (const regel of tekst.split(/\r?\n/)) {
        const markering = regel.trim().match(MARKERING);
        if (markering) {
            blokken.push({ naam: markering[1], rest: markering[2].trim(), regels: [] });
        } else {
            blokken.at(-1)?.regels.push(regel);
        }
    }
    return blokken;
}

// Zet de blokken om in een overzicht van wat er in het bestand staat.
// `basis` is de locatie van het bestand; paden in het bestand gelden vanaf daar.
// Na [footer] horen alle rijen bij de footer; [footer] staat dus altijd als laatste.
function leesBestand(tekst, basis) {
    const bestand = { site: {}, kleuren: {}, themas: {}, menu: null, footer: null, rijen: [] };

    for (const blok of splitsInBlokken(tekst)) {
        const rijen = (bestand.footer ?? bestand).rijen;
        const rij = rijen.at(-1);
        const sectie = rij?.secties.at(-1);

        switch (blok.naam) {
            case 'site':
            case 'kleuren':
                Object.assign(bestand[blok.naam], leesInstellingen(blok.regels));
                break;
            case 'thema':
                if (!blok.rest) throw new Error('[thema] zonder naam; schrijf bijvoorbeeld [thema primair]');
                bestand.themas[blok.rest] = leesInstellingen(blok.regels);
                break;
            case 'menu':
                bestand.menu = { regels: blok.regels, basis };
                break;
            case 'footer':
                if (blok.rest || blok.regels.some(regel => regel.trim())) {
                    throw new Error('Na [footer] komen een [rij] en [sectie], net als op een pagina');
                }
                bestand.footer = { rijen: [] };
                break;
            case 'rij':
                rijen.push({ opties: leesOpties(blok.rest), secties: [] });
                break;
            case 'sectie':
                if (!rij) {
                    throw new Error('[sectie] zonder [rij] ervoor');
                }
                rij.secties.push({
                    opties: leesOpties(blok.rest),
                    basis,
                    delen: [{ soort: 'tekst', regels: blok.regels }],
                });
                break;
            case 'kaart':
            case 'tijdlijn':
                if (!sectie) {
                    throw new Error(`[${blok.naam}] buiten een [sectie]`);
                }
                sectie.delen.push({ soort: blok.naam, titel: blok.rest, regels: blok.regels });
                break;
        }
    }

    // Het logo is een pad; dat moet gelden vanaf het bestand waarin het staat.
    if (bestand.site.logo) bestand.site.logo = pad(bestand.site.logo, basis);
    return bestand;
}

// Regels als "naam: Nubbit Slim" → { naam: 'Nubbit Slim' }. Lege regels worden overgeslagen.
function leesInstellingen(regels) {
    const instellingen = {};
    for (const regel of regels) {
        const dubbelepunt = regel.indexOf(':');
        if (dubbelepunt === -1) continue;
        const sleutel = regel.slice(0, dubbelepunt).trim();
        instellingen[sleutel] = regel.slice(dubbelepunt + 1).trim();
    }
    return instellingen;
}

// "achtergrond=primair schaal=2" → { achtergrond: 'primair', schaal: '2' }
function leesOpties(tekst) {
    const opties = {};
    for (const deel of tekst.split(/\s+/)) {
        const [sleutel, waarde] = deel.split('=');
        if (sleutel && waarde) opties[sleutel] = waarde;
    }
    return opties;
}


/* ─── 2. Markdown omzetten naar HTML ──────────────────────────────────────── */

// Zet een reeks regels om naar HTML. Regels die bij elkaar horen (een alinea, een lijst,
// een rij knoppen) worden eerst verzameld in een "open blok" en samen omgezet.
// Een lege regel sluit het open blok af.
// Tussen [html] en [/html] staat gewone HTML; die gaat ongewijzigd door, lege regels ook.
function markdownNaarHtml(regels, basis) {
    const html = [];
    let open = null;
    let inHtml = false;

    const sluitBlok = () => {
        if (open) html.push(blokNaarHtml(open, basis));
        open = null;
    };
    const voegToeAanBlok = (soort, tekst) => {
        if (open?.soort !== soort) {
            sluitBlok();
            open = { soort, regels: [] };
        }
        open.regels.push(tekst);
    };

    for (const ruweRegel of regels) {
        const regel = ruweRegel.trim();
        const kop = regel.match(/^(#{1,4})\s+(.+)$/);            // # Kop
        const label = regel.match(/^\[label\s+(.+)\]$/);         // [label Diensten]
        const punt = regel.match(/^[-*]\s+(.+)$/);               // - opsommingsteken
        const nummer = regel.match(/^\d+[.)]\s+(.+)$/);          // 1. genummerd
        const citaat = regel.match(/^>\s?(.*)$/);                // > citaat
        const knop = /^\[[^\]]+\]\([^)]+\)\{\.knop\}$/.test(regel);  // alleen [tekst](adres){.knop} op de regel

        if (regel === '[html]') {
            sluitBlok();
            inHtml = true;
        } else if (regel === '[/html]') {
            sluitBlok();
            inHtml = false;
        } else if (inHtml) {
            voegToeAanBlok('html', regel);
        } else if (regel === '') {
            sluitBlok();
        } else if (kop) {
            sluitBlok();
            const niveau = kop[1].length;
            html.push(`<h${niveau}>${opmaak(kop[2], basis)}</h${niveau}>`);
        } else if (label) {
            sluitBlok();
            html.push(`<p class="label">${opmaak(label[1], basis)}</p>`);
        } else if (punt) {
            voegToeAanBlok('ul', punt[1]);
        } else if (nummer) {
            voegToeAanBlok('ol', nummer[1]);
        } else if (citaat) {
            voegToeAanBlok('blockquote', markeerAfbreken(citaat[1], ruweRegel));
        } else if (knop) {
            voegToeAanBlok('knoppen', regel);
        } else {
            voegToeAanBlok('p', markeerAfbreken(regel, ruweRegel));
        }
    }
    sluitBlok();
    return html.join('\n');
}

// Een regel die eindigt op \ of op twee spaties breekt af: de volgende regel begint op een
// nieuwe regel, zonder nieuwe alinea (standaard markdown). Omdat trim() de spaties weghaalt,
// kijken we naar de ruwe regel. Een afbrekende regel krijgt een \n; blokNaarHtml maakt er <br> van.
function markeerAfbreken(tekst, ruweRegel) {
    return /(\\| {2,})$/.test(ruweRegel) ? tekst.replace(/\\$/, '') + '\n' : tekst;
}

function blokNaarHtml({ soort, regels }, basis) {
    const lijstItems = () => regels.map(r => `<li>${opmaak(r, basis)}</li>`).join('');
    // Regels lopen door met een spatie, behalve na een afbrekende regel (die eindigt op \n).
    // De \n aan het eind van de laatste regel valt weg door trim(): een alinea eindigt toch al.
    const doorlopend = opmaak(regels.join(' ').trim(), basis).replaceAll('\n ', '<br>\n');

    switch (soort) {
        case 'ul': return `<ul>${lijstItems()}</ul>`;
        case 'ol': return `<ol>${lijstItems()}</ol>`;
        case 'blockquote': return `<blockquote><p>${doorlopend}</p></blockquote>`;
        case 'html': return regels.join('\n');
        case 'knoppen': return `<p class="knoppen">${regels.map(r => opmaak(r, basis)).join('')}</p>`;
        default: return `<p>${doorlopend}</p>`;
    }
}

// Opmaak binnen een alinea: afbeeldingen, links, **vet**, *cursief* en ==accent==.
// De s-vlag laat vet, cursief en accent ook over een afgebroken regel (\n) heen lopen.
function opmaak(tekst, basis) {
    return ontsnap(tekst)
        .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, adres) => `<img src="${pad(adres, basis)}" alt="${alt}">`)
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)(\{\.knop\})?/g, (_, tekst, adres, knop) =>
            `<a href="${pad(adres, basis)}"${knop ? ' class="knop"' : ''}>${tekst}</a>`)   // {.knop}: opgemaakt als knop
        .replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/gs, '<em>$1</em>')
        .replace(/==(.+?)==/gs, '<mark>$1</mark>');
}

// Tekens die in HTML een betekenis hebben, worden gewone tekst.
function ontsnap(tekst) {
    return tekst.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// Maakt van een pad in een .md-bestand een volledig adres, gerekend vanaf dat bestand.
// Een link naar een plek op dezelfde pagina (#contact) blijft zoals hij is.
function pad(adres, basis) {
    return adres.startsWith('#') ? adres : new URL(adres, basis).href;
}


/* ─── 3. De pagina bouwen ─────────────────────────────────────────────────── */

function zetTitelEnBeschrijving(site) {
    for (const naam of ['titel', 'thema', 'font-koppen', 'font-tekst']) {
        if (!site[naam]) throw new Error(`"${naam}:" ontbreekt in [site]`);
    }
    document.title = site.titel;
    if (site.beschrijving) {
        document.head.append(Object.assign(document.createElement('meta'), { name: 'description', content: site.beschrijving }));
    }
    if (site.logo) {
        document.head.append(Object.assign(document.createElement('link'), { rel: 'icon', href: site.logo }));
    }
}

// De optionele regels in [site] voor de vorm van de site. Elke regel zet een CSS-variabele;
// zonder de regel geldt de standaard uit styles.css (bovenaan, bij :root).
//   lengte: een getal (pixels) of een CSS-maat, zoals 2rem of clamp(1rem, 3vw, 2rem)
//   tijd:   een getal (seconden) of een CSS-tijd, zoals 300ms
// Bij `woorden` mag je ook een van die woorden schrijven. De waarde van een woord staat in
// styles.css: "hoeken: licht rond" → --rond: var(--rond-licht-rond). De stijlkiezer gebruikt deze lijst ook.
const VORM = {
    breedte:             { variabele: '--breedte', soort: 'lengte' },
    marge:               { variabele: '--marge', soort: 'lengte' },
    menuhoogte:          { variabele: '--menu-h', soort: 'lengte' },
    hoeken:              { variabele: '--rond', soort: 'lengte', woorden: ['recht', 'licht rond', 'rond', 'heel rond'] },
    ruimte:              { variabele: '--ruimte', soort: 'lengte', woorden: ['compact', 'normaal', 'ruim'] },
    'ruimte-naast':      { variabele: '--tussenruimte', soort: 'lengte', woorden: ['compact', 'normaal', 'ruim'] },
    'invagen-duur':      { variabele: '--reveal-duration', soort: 'tijd' },
    'invagen-afstand':   { variabele: '--reveal-distance', soort: 'lengte' },
    'invagen-na-elkaar': { variabele: '--reveal-stagger', soort: 'tijd' },
};
const SITE_REGELS = ['naam', 'logo', 'titel', 'beschrijving', 'font-koppen', 'font-tekst', 'thema',
    ...Object.keys(VORM), 'invagen', 'font-wachttijd'];

// "licht rond" bij --rond → "--rond-licht-rond"
const woordVariabele = (variabele, woord) => `${variabele}-${woord.replaceAll(' ', '-')}`;

let siteInvagen = 'aan';

function zetVorm(site) {
    const onbekend = Object.keys(site).find(naam => !SITE_REGELS.includes(naam));
    if (onbekend) throw new Error(`"${onbekend}:" bestaat niet in [site]; kies uit ${SITE_REGELS.join(', ')}`);
    const root = document.documentElement;

    for (const [naam, { variabele, soort, woorden = [] }] of Object.entries(VORM)) {
        const waarde = site[naam];
        if (!waarde) continue;
        let css;
        if (woorden.includes(waarde)) css = `var(${woordVariabele(variabele, waarde)})`;
        else if (/^-?\d*\.?\d+$/.test(waarde)) css = soort === 'lengte' ? `${waarde}px` : `${waarde}s`;
        else if (CSS.supports(soort === 'lengte' ? 'padding-top' : 'transition-duration', waarde)) css = waarde;
        else {
            const voorbeeld = soort === 'lengte' ? 'een getal (pixels) of een maat zoals 2rem' : 'een getal (seconden) of een tijd zoals 300ms';
            const keuzes = woorden.length ? `${woorden.join(', ')} of ` : '';
            throw new Error(`"${naam}: ${waarde}" klopt niet; schrijf ${keuzes}${voorbeeld}`);
        }
        root.style.setProperty(variabele, css);
    }

    if (site.invagen) {
        if (!['aan', 'uit'].includes(site.invagen)) throw new Error(`"invagen: ${site.invagen}" klopt niet; schrijf aan of uit`);
        siteInvagen = site.invagen;
    }
    root.dataset.invagen = siteInvagen;
    if (site['font-wachttijd']) {
        const seconden = Number(site['font-wachttijd']);
        if (!(seconden >= 0)) throw new Error(`"font-wachttijd: ${site['font-wachttijd']}" klopt niet; schrijf een aantal seconden, bijv. 1`);
        root.style.setProperty('--font-wait', seconden * 1000);
    }
}

// Elke kleur uit [kleuren] wordt een CSS-variabele: "primair: #1F4E5F" → --kleur-primair.
// Elke kleur moet als #rrggbb geschreven zijn.
function zetKleuren(kleuren) {
    for (const [naam, waarde] of Object.entries(kleuren)) {
        if (!/^#[0-9a-f]{6}$/i.test(waarde)) throw new Error(`Kleur "${naam}: ${waarde}" is geen #rrggbb`);
        document.documentElement.style.setProperty(`--kleur-${naam}`, waarde);
    }
}

// "primair" → "var(--kleur-primair)"; de kleur moet in [kleuren] staan.
function kleur(naam, kleuren) {
    if (!(naam in kleuren)) throw new Error(`Kleur "${naam}" staat niet in [kleuren]`);
    return `var(--kleur-${naam})`;
}

// De rollen die een [thema] invult. Elke rol wordt een CSS-variabele: achtergrond → --achtergrond.
const ROLLEN = ['achtergrond', 'tekst', 'koppen', 'accent', 'knoptekst'];

// Zet de kleuren van een thema op een element (pagina, sectie of footer), en daarna de losse
// opties die ervan afwijken, zoals accent=primair of patroonkleur=licht.
// Wat een element niet zelf zet, erft het van de pagina (het thema uit [site]).
function zetKleurrollen(element, opties, stijl) {
    if (opties.thema) {
        const thema = stijl.themas[opties.thema];
        if (!thema) throw new Error(`Thema "${opties.thema}" bestaat niet; maak een [thema ${opties.thema}] in site.md`);
        for (const rol of ROLLEN) {
            if (!thema[rol]) throw new Error(`"${rol}:" ontbreekt in [thema ${opties.thema}]`);
            element.style.setProperty(`--${rol}`, kleur(thema[rol], stijl.kleuren));
        }
    }
    for (const rol of [...ROLLEN, 'patroonkleur']) {
        if (opties[rol]) element.style.setProperty(`--${rol}`, kleur(opties[rol], stijl.kleuren));
    }
    // Zeg de browser of de achtergrond licht of donker is. Wat de browser zelf tekent
    // (een uitgeklapte keuzelijst, een vinkje, een schuifbalk) krijgt dan passende kleuren.
    const achtergrond = opties.achtergrond ?? stijl.themas[opties.thema]?.achtergrond;
    if (achtergrond) element.style.colorScheme = isDonker(stijl.kleuren[achtergrond]) ? 'dark' : 'light';
}

// "#14232B" → true: de kleur is donker (minder dan de helft van de maximale helderheid)
function isDonker(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

// Laadt een font van Bunny Fonts: dezelfde fonts als Google Fonts, maar uit de EU, zonder cookies
// en zonder dat het IP-adres van de bezoeker wordt bewaard. Geeft een belofte terug die klaar is als
// het stylesheet binnen is. Een onbekende fontnaam (of geen verbinding) geeft een foutmelding op de pagina.
const FONTDIENST = 'https://fonts.bunny.net';
function laadFont(naam, cssVariabele, gewichten) {
    document.documentElement.style.setProperty(cssVariabele, `'${naam}'`);
    const link = Object.assign(document.createElement('link'), {
        rel: 'stylesheet',
        href: `${FONTDIENST}/css2?family=${naam.replaceAll(' ', '+')}${gewichten}&display=swap`,
        crossOrigin: 'anonymous',   // zodat we hieronder in het stylesheet mogen kijken
    });
    document.head.append(link);
    const fout = () => toonFout(`Font "${naam}" bestaat niet op fonts.bunny.net, of kon niet geladen worden`);
    return new Promise(klaar => {
        // Bunny geeft bij een onbekend font een leeg stylesheet, geen foutcode
        link.onload = () => { [...link.sheet.cssRules].some(regel => regel instanceof CSSFontFaceRule) || fout(); klaar(); };
        link.onerror = () => { fout(); klaar(); };
    });
}

// Een stijl die de bezoeker op stijl.html kiest (code/stijlkiezer.js), geldt op de hele site.
// De stijlkiezer bewaart hem in de browser (localStorage, geen cookie); elke pagina past hem
// hier toe, ook als hij in een ander tabblad verandert. Zonder bewaarde keuze gebeurt er niets.
// keuze: { css: ':root { … }', fonts: 'https://fonts.bunny.net/…', invagen: 'aan' | 'uit' | '' }
const STIJLKEUZE = 'stijlkeuze';
const stijlkeuzeElement = document.createElement('style');
function zetStijlkeuze(keuze) {
    if (keuze === undefined) {
        try { keuze = JSON.parse(localStorage.getItem(STIJLKEUZE)); } catch { keuze = null; }
    }
    document.head.append(stijlkeuzeElement);   // als laatste, zodat hij wint
    stijlkeuzeElement.textContent = keuze?.css ?? '';
    if (keuze?.fonts && ![...document.querySelectorAll('link')].some(link => link.href === keuze.fonts)) {
        document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: keuze.fonts }));
    }
    document.documentElement.dataset.invagen = keuze?.invagen || siteInvagen;
}
addEventListener('storage', e => e.key === STIJLKEUZE && zetStijlkeuze());

function maakMenubalk(site, menu, siteBasis) {
    const balk = document.createElement('header');
    balk.className = 'menubalk';
    balk.innerHTML = `
        <div class="breedte">
            <a class="merk" href="${pad('./', siteBasis)}">
                ${site.logo ? `<img src="${site.logo}" alt="">` : ''}
                ${site.naam ? `<span>${ontsnap(site.naam)}</span>` : ''}
            </a>
            <button class="menuknop" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
            <nav>${menu ? markdownNaarHtml(menu.regels, menu.basis) : ''}</nav>
        </div>`;
    return balk;
}

// Het logo staat als <img> in de menubalk en soms in een pagina. Een <img> kan de kleuren van de
// site niet zien; daarom komt de SVG zelf in de pagina. Dan werken var(--kleur-…) in het bestand,
// en volgt het logo het palet (ook de keuze uit de stijlkiezer).
function zetLogoInPagina(adres) {
    const plaatjes = [...document.querySelectorAll('img')].filter(img => img.src === new URL(adres, location.href).href);
    if (!plaatjes.length || !/\.svg($|\?)/i.test(adres)) return Promise.resolve();
    return fetch(adres).then(antwoord => antwoord.ok ? antwoord.text() : Promise.reject())
        .then(tekst => {
            for (const img of plaatjes) {
                const svg = new DOMParser().parseFromString(tekst, 'image/svg+xml').documentElement;
                if (svg.nodeName !== 'svg') return;
                svg.classList.add('logo');
                if (img.alt) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', img.alt); }
                else svg.setAttribute('aria-hidden', 'true');
                img.replaceWith(document.importNode(svg, true));
            }
        })
        .catch(() => { /* lukt het niet, dan blijft het gewone plaatje staan */ });
}

function maakRij(rij, stijl) {
    const element = document.createElement('div');
    element.className = rij.secties.length === 2 ? 'rij twee' : 'rij';
    if (rij.secties.length > 2) throw new Error('Een [rij] heeft maximaal twee secties');

    // verhouding=1:2 → de linker sectie krijgt 1/3 van de breedte
    if (rij.opties.verhouding) {
        const [links, rechts] = rij.opties.verhouding.split(':').map(Number);
        element.style.setProperty('--deel', links / (links + rechts));
    }

    element.append(...rij.secties.map(sectie => maakSectie(sectie, stijl)));
    return element;
}

// beweging= en tempo=: maakt van een patroonbestand een nieuwe SVG waarin het patroon zelf beweegt.
// Waarom in de SVG en niet met CSS: CSS verschuift een kant-en-klaar plaatje, en dat kan alleen
// in hele pixels (schokkerig als het langzaam gaat). Een SVG-animatie tekent de vormen elk frame
// opnieuw, ook op posities tussen twee pixels in.
// Elke beweging eindigt waar hij begon, zodat de herhaling naadloos is. tempo is in seconden:
//   drijven   één tegel schuin opschuiven
//   pulseren  vanuit onzichtbaar invagen en weer vervagen
const BEWEGINGEN = {
    drijven(b, h, tempo) {
        // Het origineel staat er vier keer in (2×2); dat geheel schuift één tegel op.
        return `<g>
            <animateTransform attributeName="transform" type="translate" from="0 0" to="${b} ${h}"
                dur="${tempo}s" repeatCount="indefinite"/>
            <use href="#tegel"/><use href="#tegel" x="${-b}"/><use href="#tegel" y="${-h}"/><use href="#tegel" x="${-b}" y="${-h}"/>
        </g>`;
    },
    pulseren(b, h, tempo) {
        return `<use href="#tegel">
            <animate attributeName="opacity" values="0;1;0" keyTimes="0;.5;1" dur="${tempo}s" repeatCount="indefinite"
                calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
        </use>`;
    },
};

// Een patroon komt als data:-adres in --patroon, niet als gewoon adres naar het bestand.
// Een masker (mask-image) laadt zijn bestand strenger dan een gewone afbeelding: Firefox weigert het
// als styles.css van een ander domein komt dan het patroon (bijvoorbeeld code/ van GitHub en de
// site op een eigen domein). Een data:-adres hoeft niet geladen te worden en werkt dus overal.
// fetch() laadt vanaf de pagina zelf; een patroon van een ander domein heeft dan alleen CORS nodig.
const patronen = new Map();   // adres → belofte met de tekst van het bestand; elk bestand één keer
function laadPatroon(adres) {
    if (!patronen.has(adres)) {
        patronen.set(adres, fetch(adres).then(antwoord => {
            if (!antwoord.ok) throw new Error(`Patroon "${adres}" kon niet geladen worden (${antwoord.status})`);
            return antwoord.text();
        }));
    }
    return patronen.get(adres);
}
const svgAlsCss = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// Zet het patroon op het element zodra het binnen is. Geeft een belofte die altijd slaagt;
// een fout komt als melding op de pagina.
function zetPatroon(element, adres, beweging, tempo) {
    return laadPatroon(adres)
        .then(svg => element.style.setProperty('--patroon', svgAlsCss(beweging ? maakBewegend(svg, adres, beweging, tempo) : svg)))
        .catch(fout => toonFout(fout.message));
}

function maakBewegend(svg, adres, beweging, tempo) {
    const origineel = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    const b = parseFloat(origineel.getAttribute('width'));
    const h = parseFloat(origineel.getAttribute('height'));
    if (!b || !h) throw new Error(`Patroon "${adres}" heeft geen width en height; die zijn nodig voor beweging=`);
    origineel.setAttribute('id', 'tegel');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}">
        <defs>${new XMLSerializer().serializeToString(origineel)}</defs>
        ${BEWEGINGEN[beweging](b, h, tempo)}
    </svg>`;
}

// Wat na het opbouwen nog binnenkomt (de patronen). De pagina wacht erop, net als op de fonts.
const nagekomen = [];

function maakSectie(sectie, stijl) {
    const { patroon, schaal, sterkte, beweging, tempo = 5, uitlijning, id } = sectie.opties;
    // tempo = 5: zonder tempo= duurt één beweging 5 seconden
    const element = document.createElement('section');
    element.className = 'sectie';
    if (id) element.id = id;

    zetKleurrollen(element, sectie.opties, stijl);
    if (beweging) {
        if (!patroon) throw new Error('beweging= werkt alleen samen met patroon=');
        if (!BEWEGINGEN[beweging]) throw new Error(`beweging=${beweging} bestaat niet; kies ${Object.keys(BEWEGINGEN).join(' of ')}`);
        if (!(Number(tempo) > 0)) throw new Error(`tempo=${tempo} kan niet; geef een aantal seconden groter dan 0, bijvoorbeeld tempo=60`);
    }
    if (patroon) {
        element.classList.add('patroon');
        // Bewegen alleen op een computer met muis (pointer: fine): op telefoons en tablets haperde de
        // animatie. En niet voor wie minder beweging heeft ingesteld.
        const bewegen = beweging && matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
        nagekomen.push(zetPatroon(element, pad(patroon, sectie.basis), bewegen ? beweging : null, Number(tempo)));
    }
    if (schaal) element.style.setProperty('--schaal', schaal);
    if (sterkte) element.style.setProperty('--patroonsterkte', sterkte);
    if (uitlijning) {
        const verticaal = { boven: 'start', midden: 'center', onder: 'end' }[uitlijning];
        if (verticaal) element.style.setProperty('--uitlijning', verticaal);
        else throw new Error(`uitlijning=${uitlijning} bestaat niet; kies boven, midden of onder`);
    }

    element.innerHTML = `<div class="inhoud reveal">${delenNaarHtml(sectie.delen, sectie.basis)}</div>`;
    return element;
}

// Een sectie bestaat uit tekst, gevolgd door eventueel kaarten of tijdlijn-items.
// Opeenvolgende tijdlijn-items komen samen in één tijdlijn. Kaarten zonder lege regel
// ertussen komen naast elkaar in één rij; een lege regel vóór [kaart] begint een nieuwe rij.
function delenNaarHtml(delen, basis) {
    const eindigtLeeg = deel => deel.regels.at(-1)?.trim() === '';
    const groepen = [];
    for (const deel of delen) {
        const vorige = groepen.at(-1);
        const hoortBijVorige = vorige?.soort === deel.soort
            && !(deel.soort === 'kaart' && eindigtLeeg(vorige.delen.at(-1)));
        if (hoortBijVorige) vorige.delen.push(deel);
        else groepen.push({ soort: deel.soort, delen: [deel] });
    }

    return groepen.map(({ soort, delen }) => {
        const inhoud = deel => markdownNaarHtml(deel.regels, basis);
        switch (soort) {
            case 'kaart':
                return `<div class="kaarten">${delen.map(d => `<div class="kaart reveal">${inhoud(d)}</div>`).join('')}</div>`;
            case 'tijdlijn':
                return `<ol class="tijdlijn">${delen.map(d =>
                    `<li class="reveal"><p class="periode">${opmaak(d.titel, basis)}</p>${inhoud(d)}</li>`).join('')}</ol>`;
            default:
                return delen.map(inhoud).join('');
        }
    }).join('');
}

// De footer bestaat uit gewone rijen en secties.
function maakFooter(footer, stijl) {
    const element = document.createElement('footer');
    element.className = 'footer';
    element.append(...footer.rijen.map(rij => maakRij(rij, stijl)));
    return element;
}

// Geeft secties en koppen een anker, zodat je ernaar kunt linken (#diensten).
// Een sectie krijgt het anker van haar [label], tenzij er id= bij staat.
// Bestaat een anker al, dan houdt het eerste element het.
function maakAnkers() {
    const geefAnker = (element, tekst) => {
        const anker = maakAnker(tekst);
        if (!element.id && anker && !document.getElementById(anker)) element.id = anker;
    };
    document.querySelectorAll('.sectie').forEach(sectie => {
        const label = sectie.querySelector('.label');
        if (label) geefAnker(sectie, label.textContent);
    });
    document.querySelectorAll('main :is(h1, h2, h3, h4)').forEach(kop => geefAnker(kop, kop.textContent));
}

// "1. Beëindiging van de Overeenkomst" → "1-beeindiging-van-de-overeenkomst"
function maakAnker(tekst) {
    return tekst.toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')   // ë → e
        .replace(/[^a-z0-9]+/g, '-')                        // al het andere wordt een streepje
        .replace(/^-|-$/g, '');
}


/* ─── 4. Gedrag ───────────────────────────────────────────────────────────── */

function activeerMenu() {
    const balk = document.querySelector('.menubalk');
    const knop = balk.querySelector('.menuknop');
    const zetOpen = open => {
        balk.classList.toggle('open', open);
        knop.setAttribute('aria-expanded', open);
    };

    knop.addEventListener('click', () => zetOpen(!balk.classList.contains('open')));
    balk.addEventListener('click', e => e.target.closest('nav a') && zetOpen(false));
    document.addEventListener('click', e => !balk.contains(e.target) && zetOpen(false));
}

// Bij twee secties naast elkaar blijft de kortste staan tijdens het scrollen (zie .plakt in de CSS).
// Alleen als hij op het scherm past; anders zou de onderkant nooit in beeld komen.
function controleerPlakken() {
    const menuHoogte = document.querySelector('.menubalk')?.offsetHeight ?? 0;
    document.querySelectorAll('.twee .inhoud').forEach(inhoud => {
        const past = inhoud.offsetHeight < innerHeight - menuHoogte - 64;
        inhoud.classList.toggle('plakt', past);
    });
}

// Een <script> dat via innerHTML op de pagina komt, voert de browser niet uit.
// Daarom elk script uit een [html]-blok vervangen door een nieuw exemplaar; dat wordt wel uitgevoerd.
function voerScriptsUit() {
    document.querySelectorAll('main script, footer script').forEach(oud => {
        const nieuw = document.createElement('script');
        for (const { name, value } of oud.attributes) nieuw.setAttribute(name, value);
        nieuw.textContent = oud.textContent;
        oud.replaceWith(nieuw);
    });
}

// Links naar een andere website openen in een nieuw tabblad.
function openExterneLinksApart() {
    document.querySelectorAll('a[href^="http"]').forEach(a => {
        if (a.host !== location.host) Object.assign(a, { target: '_blank', rel: 'noopener' });
    });
}

// Zodra een rij in beeld komt, vagen de blokken met .reveal erin één voor één in.
// Ze krijgen een volgnummer (0, 1, 2 …) in de volgorde van de pagina; de CSS laat elk
// volgend blok --reveal-stagger later beginnen. Komen meerdere rijen tegelijk in beeld
// (bij het laden), dan loopt de telling door over die rijen.
function activeerInvagen() {
    // Een rij telt als in beeld zodra de bovenkant boven de onderste 10% van het scherm komt,
    // ongeacht hoe hoog de rij is (rootMargin haalt die 10% van het scherm af).
    // De footer staat onderaan de pagina en komt op een hoog scherm nooit boven die lijn
    // als hij laag is: die telt al zodra hij in beeld is.
    const maakWaarnemer = marge => {
        const waarnemer = new IntersectionObserver(items => {
            const rijen = items.filter(item => item.isIntersecting).map(item => item.target);
            const blokken = rijen.flatMap(rij => [...rij.querySelectorAll('.reveal')]);
            blokken.forEach((blok, volgorde) => {
                blok.style.setProperty('--volgorde', volgorde);
                blok.classList.add('visible');
            });
            rijen.forEach(rij => waarnemer.unobserve(rij));
        }, { threshold: 0, rootMargin: `0px 0px ${marge} 0px` });
        return waarnemer;
    };
    const pagina = maakWaarnemer('-10%'), footer = maakWaarnemer('0px');
    document.querySelectorAll('.rij').forEach(rij => (rij.closest('.footer') ? footer : pagina).observe(rij));
}


/* ─── 5. Opstarten ────────────────────────────────────────────────────────── */

// Een fout in de .md-bestanden komt als rode balk bovenaan de pagina, zodat je hem meteen ziet.
function toonFout(tekst) {
    console.error(tekst);
    document.body.prepend(Object.assign(document.createElement('p'), { className: 'fout', textContent: tekst }));
}

async function laadTekst(adres) {
    const antwoord = await fetch(adres);
    if (!antwoord.ok) throw new Error(`${antwoord.status} bij laden van ${adres}`);
    return antwoord.text();
}

(async () => {
    let fontsGeladen = Promise.resolve();
    try {
        const siteAdres = new URL(scriptTag.dataset.site, location.href);
        const paginaAdres = new URL(scriptTag.dataset.md, location.href);
        const [siteTekst, paginaTekst] = await Promise.all([laadTekst(siteAdres), laadTekst(paginaAdres)]);
        const site = leesBestand(siteTekst, siteAdres);
        const pagina = leesBestand(paginaTekst, paginaAdres);

        // Wat de pagina zelf instelt, gaat voor op site.md. [menu] en [footer] gaan in hun geheel.
        const instellingen = { ...site.site, ...pagina.site };
        const stijl = {
            kleuren: { ...site.kleuren, ...pagina.kleuren },
            themas: { ...site.themas, ...pagina.themas },
        };
        const menu = pagina.menu ?? site.menu;
        const footer = pagina.footer ?? site.footer;

        zetTitelEnBeschrijving(instellingen);
        zetVorm(instellingen);
        zetKleuren(stijl.kleuren);
        zetKleurrollen(document.documentElement, { thema: instellingen.thema }, stijl);
        fontsGeladen = Promise.all([
            laadFont(instellingen['font-koppen'], '--font-koppen', ''),
            laadFont(instellingen['font-tekst'], '--font-tekst', ':wght@400;600'),
        ]);
        zetStijlkeuze();

        const main = document.createElement('main');
        main.append(...pagina.rijen.map(rij => maakRij(rij, stijl)));
        // Zonder naam, logo en menu is er niets voor de menubalk: dan geen menubalk
        const metMenubalk = instellingen.naam || instellingen.logo || menu;
        if (metMenubalk) document.body.append(maakMenubalk(instellingen, menu, siteAdres));
        document.body.append(main);
        if (footer) document.body.append(maakFooter(footer, stijl));

        if (instellingen.logo) nagekomen.push(zetLogoInPagina(instellingen.logo));
        maakAnkers();
        voerScriptsUit();
        openExterneLinksApart();
        if (metMenubalk) activeerMenu();
    } catch (fout) {
        toonFout(`De pagina kon niet geladen worden: ${fout.message}`);
    } finally {
        // Wacht op de fonts en patronen (maximaal --font-wait ms), zodat er niets verspringt.
        // Eerst de opmaak forceren: pas dan vraagt de browser de fonts van de nieuwe tekst aan.
        const maxWachten = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--font-wait'));
        const fontsKlaar = fontsGeladen.then(() => {
            void document.body.offsetHeight;
            return document.fonts.ready;
        });
        await Promise.race([
            Promise.all([fontsKlaar, ...nagekomen]),
            new Promise(klaar => setTimeout(klaar, maxWachten)),
        ]);

        controleerPlakken();
        addEventListener('resize', controleerPlakken);
        addEventListener('load', controleerPlakken);   // afbeeldingen kunnen de hoogte nog veranderen
        activeerInvagen();
        document.documentElement.classList.add('ready');
        // De ankers bestaan pas nu, dus zelf naar een #anker in de adresbalk springen.
        if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    }
})();
