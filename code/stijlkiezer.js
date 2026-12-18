/*
 * Stijlkiezer voor stijl.html: kleuren, letters, patronen en vorm uitproberen,
 * met hartjes bewaren wat je mooi vindt, en de keuze als regels voor site.md meenemen.
 * Werkt bovenop script.js; de .md-bestanden blijven zoals ze zijn.
 *
 *   - De gekozen paletkleuren en fonts worden CSS-variabelen met !important, zodat ze
 *     winnen van wat site.md instelt. Thema's verwijzen naar die kleuren, dus alles kleurt mee.
 *   - Hoeken, ruimte en invagen volgen site.md ([site]) tot de bezoeker er zelf een kiest.
 *   - Een venster toont de homepagina in de gekozen stijl, met het invagen vertraagd.
 *   - De keuze blijft bewaard in de browser, en is te delen als link (?stijl=…).
 *
 * Het overzicht komt in <div id="stijlkiezer"></div> (zie stijl.md).
 */
(() => {

/* ─── 1. De keuzes ────────────────────────────────────────────────────────── */

// Elk palet gebruikt dezelfde zes namen als [kleuren] in site.md.
// Getoetst op leesbaarheid: tekst op elke achtergrond die de thema's maken haalt minstens WCAG AA.
const PALETTEN = [
    { id: 'zeezout', naam: 'Zeezout', idee: 'Petrol en zand. Rustig, fris en betrouwbaar.', k: { licht: '#F6F4EF', zacht: '#E3ECEC', donker: '#14232B', primair: '#1F4E5F', secundair: '#2F5D5C', accent: '#E9A84C' } },
    { id: 'terracotta', naam: 'Terracotta', idee: 'Gebakken aarde en perzik. Warm en ambachtelijk.', k: { licht: '#FAF5EF', zacht: '#F2E4D7', donker: '#2A1E18', primair: '#9A3B22', secundair: '#5B4636', accent: '#EDB07A' } },
    { id: 'bosrijk', naam: 'Bosrijk', idee: 'Dennengroen met mosterd. Natuurlijk en stevig.', k: { licht: '#F4F3EC', zacht: '#E3E8DA', donker: '#1C231C', primair: '#2F5233', secundair: '#6B4F2E', accent: '#D9C25B' } },
    { id: 'pruim', naam: 'Pruim', idee: 'Diep paars met roze. Eigenwijs en zacht tegelijk.', k: { licht: '#FBF7F8', zacht: '#F2E5EB', donker: '#261823', primair: '#5E2750', secundair: '#3E3A6B', accent: '#F2A7B8' } },
    { id: 'noorderlicht', naam: 'Noorderlicht', idee: 'Koel blauw met mint. Helder en Scandinavisch.', k: { licht: '#F5F7FA', zacht: '#E3E9F2', donker: '#18202B', primair: '#2B4C7E', secundair: '#45526A', accent: '#8FD3C1' } },
    { id: 'citrus', naam: 'Citrus', idee: 'Groen, oranje en zonnig geel. Vrolijk en energiek.', k: { licht: '#FFFBF0', zacht: '#FFF0C9', donker: '#1F2421', primair: '#1E6B52', secundair: '#B93D0B', accent: '#FFC93C' } },
    { id: 'blush', naam: 'Blush', idee: 'Framboos en abrikoos. Persoonlijk en uitnodigend.', k: { licht: '#FFF8F5', zacht: '#FBE7E1', donker: '#2B2024', primair: '#A8323F', secundair: '#5C3D46', accent: '#F7C59F' } },
    { id: 'monochroom', naam: 'Monochroom', idee: 'Zwart, wit en een felle limoen. Strak en grafisch.', k: { licht: '#FAFAFA', zacht: '#ECECEC', donker: '#111111', primair: '#262626', secundair: '#4F4F4F', accent: '#D7F75B' } },
    { id: 'retro', naam: 'Retro', idee: 'Roest, olijf en oker. Jaren zeventig, maar fris.', k: { licht: '#FBF3E4', zacht: '#F3DFC1', donker: '#2D1B0E', primair: '#8C3B12', secundair: '#4F5D2F', accent: '#F2A33A' } },
    { id: 'klassiek', naam: 'Klassiek', idee: 'Marine, wijnrood en goud. Deftig en tijdloos.', k: { licht: '#F7F5F0', zacht: '#ECE7DC', donker: '#161B26', primair: '#1C2E4A', secundair: '#7A2E2E', accent: '#C9A45C' } },
    { id: 'lavendel', naam: 'Lavendel', idee: 'Lila met saliegroen. Kalm en zorgzaam.', k: { licht: '#F8F7FB', zacht: '#EAE6F3', donker: '#22202B', primair: '#4B3F72', secundair: '#4E6A58', accent: '#E1C2EE' } },
    { id: 'delfts', naam: 'Delfts blauw', idee: 'Kobalt en wit met zonnig geel. Fris, Hollands en helder.', k: { licht: '#F7F9FC', zacht: '#E3EBF6', donker: '#111C2E', primair: '#1F4FA0', secundair: '#2E3F63', accent: '#F5BE4F' } },
];

// Kopfont + tekstfont, allemaal gratis van Google Fonts. Een tekstfont moet gewicht 600 hebben
// (script.js vraagt 400 en 600 op), een kopfont gewicht 400.
const FONTS = [
    { id: 'fraunces', naam: 'Zacht en eigentijds', kop: 'Fraunces', tekst: 'Manrope', soort: 'serif' },
    { id: 'dmserif', naam: 'Klassiek modern', kop: 'DM Serif Display', tekst: 'DM Sans', soort: 'serif' },
    { id: 'playfair', naam: 'Redactioneel', kop: 'Playfair Display', tekst: 'Source Sans 3', soort: 'serif' },
    { id: 'cormorant', naam: 'Luxe en licht', kop: 'Cormorant Garamond', tekst: 'Jost', soort: 'serif' },
    { id: 'baskerville', naam: 'Betrouwbaar', kop: 'Libre Baskerville', tekst: 'Mulish', soort: 'serif' },
    { id: 'gloock', naam: 'Krachtig', kop: 'Gloock', tekst: 'Figtree', soort: 'serif' },
    { id: 'italiana', naam: 'Luchtig en elegant', kop: 'Italiana', tekst: 'Nunito Sans', soort: 'serif' },
    { id: 'bricolage', naam: 'Speels modern', kop: 'Bricolage Grotesque', tekst: 'Source Serif 4', soort: 'sans-serif' },
    { id: 'space', naam: 'Technisch', kop: 'Space Grotesk', tekst: 'IBM Plex Sans', soort: 'sans-serif' },
    { id: 'syne', naam: 'Creatief en gedurfd', kop: 'Syne', tekst: 'Work Sans', soort: 'sans-serif' },
    { id: 'unbounded', naam: 'Rond en opvallend', kop: 'Unbounded', tekst: 'Karla', soort: 'sans-serif' },
    { id: 'outfit', naam: 'Vriendelijk', kop: 'Outfit', tekst: 'Lora', soort: 'sans-serif' },
    { id: 'archivo', naam: 'Stevig', kop: 'Archivo Black', tekst: 'Archivo', soort: 'sans-serif' },
    { id: 'caveat', naam: 'Handgeschreven', kop: 'Caveat', tekst: 'Nunito', soort: 'cursive' },
];

// De patronen in images/. Alleen om te bekijken en te bewaren met een hartje;
// welk patroon in welke sectie komt, staat in de .md-bestanden.
const PATRONEN = [
    ['stippen', 'Stippen'], ['raster', 'Raster'], ['lijnen', 'Lijnen'], ['plus', 'Plusjes'], ['ruit', 'Ruiten'],
    ['zigzag', 'Zigzag'], ['schubben', 'Schubben'], ['cirkels', 'Cirkels'], ['water', 'Water'], ['zon', 'Zonnetjes'],
    ['blad', 'Blaadjes'], ['kiezels', 'Kiezels'], ['terrazzo', 'Terrazzo'], ['topografie', 'Hoogtelijnen'],
];

// De rijen knoppen voor de vorm. Hoeken en ruimte hebben dezelfde woorden als in site.md (VORM in script.js).
const knoppen = woorden => Object.fromEntries(woorden.map(w => [w, w.charAt(0).toUpperCase() + w.slice(1)]));
const SEGMENTEN = {
    basis: { naam: 'Achtergrond van de pagina', opties: { licht: 'Licht', zacht: 'Zacht getint', donker: 'Donker' } },
    hoeken: { naam: 'Hoeken', opties: knoppen(VORM.hoeken.woorden) },
    ruimte: { naam: 'Ruimte tussen secties', opties: knoppen(VORM.ruimte.woorden) },
    invagen: { naam: 'Invagen bij scrollen', opties: knoppen(['aan', 'uit']) },
};
// De rollen van de pagina per achtergrond; gelijk aan [thema licht|zacht|donker] in site.md
const BASIS = {
    zacht: { achtergrond: 'zacht', tekst: 'donker', koppen: 'donker', accent: 'primair', knoptekst: 'licht' },
    donker: { achtergrond: 'donker', tekst: 'licht', koppen: 'licht', accent: 'accent', knoptekst: 'donker' },
};

const WENSEN = [
    'Contactformulier', 'Online afspraken maken', 'Tarieven', 'Veelgestelde vragen', 'Ervaringen van klanten',
    'Tijdlijn of werkwijze', 'Fotogalerij', 'Nieuws of blog', 'Nieuwsbrief', 'Route en kaart', 'Meerdere talen', 'Link naar webshop',
];


/* ─── 2. Toestand: wat is er gekozen ──────────────────────────────────────── */

const SLEUTEL = 'stijlkiezer';
const STANDAARD = {
    palet: 'zeezout', font: 'fraunces',
    basis: 'licht', hoeken: '', ruimte: '', invagen: '',   // '' = zoals in site.md
    hart: { palet: [], font: [], patroon: [] },
    wensen: [], notitie: '',
};
const kopie = o => JSON.parse(JSON.stringify(o));
let st = kopie(STANDAARD);
try { st = mengIn(st, JSON.parse(localStorage.getItem(SLEUTEL) || '{}')); } catch { /* geen opslag: dan maar zonder */ }

// Een gedeelde link (?stijl=…) gaat voor op wat er bewaard was
const gedeeld = new URLSearchParams(location.search).get('stijl');
if (gedeeld) {
    try {
        st = mengIn(kopie(STANDAARD), JSON.parse(decodeURIComponent(escape(atob(gedeeld.replace(/-/g, '+').replace(/_/g, '/'))))));
        history.replaceState(null, '', location.pathname + location.hash);
    } catch { /* kapotte link: negeren */ }
}

// Alleen bekende sleutels overnemen, zodat een oude of kapotte opslag niets breekt
function mengIn(doel, bron) {
    for (const k in STANDAARD) {
        if (!(k in bron)) continue;
        if (k === 'hart') for (const s in STANDAARD.hart) doel.hart[s] = Array.isArray(bron.hart?.[s]) ? bron.hart[s] : [];
        else doel[k] = bron[k];
    }
    if (!PALETTEN.some(p => p.id === doel.palet)) doel.palet = STANDAARD.palet;
    if (!FONTS.some(f => f.id === doel.font)) doel.font = STANDAARD.font;
    for (const k in SEGMENTEN) if (doel[k] !== STANDAARD[k] && !(doel[k] in SEGMENTEN[k].opties)) doel[k] = STANDAARD[k];   // bijv. een hoek die niet meer bestaat
    return doel;
}
const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(st)); } catch { /* privémodus */ } };
const palet = (id = st.palet) => PALETTEN.find(p => p.id === id);
const font = (id = st.font) => FONTS.find(f => f.id === id);

function deelLink() {
    const anders = {};
    for (const k in STANDAARD) if (JSON.stringify(st[k]) !== JSON.stringify(STANDAARD[k])) anders[k] = st[k];
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(anders)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${location.origin}${location.pathname}?stijl=${code}`;
}


/* ─── 3. Toepassen op de pagina ───────────────────────────────────────────── */

const ontsnap = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stijlElement = document.head.appendChild(document.createElement('style'));

// Fonts van Google Fonts laden; elk font maar één keer
const fontAdres = lijst => 'https://fonts.googleapis.com/css2?' + [...new Set(lijst.flatMap(f =>
    [`family=${f.kop.replaceAll(' ', '+')}`, `family=${f.tekst.replaceAll(' ', '+')}:wght@400;600`]))].join('&') + '&display=swap';
const geladen = new Set();
function laadFonts(lijst) {
    const nieuw = lijst.filter(f => !geladen.has(f.id));
    if (!nieuw.length) return;
    nieuw.forEach(f => geladen.add(f.id));
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: fontAdres(nieuw) }));
}
const fontStapel = f => `'${f.kop}', ${f.soort === 'sans-serif' ? 'system-ui, sans-serif' : 'Georgia, serif'}`;

let gestart = false;           // true zodra script.js de pagina heeft opgebouwd
let siteInvagen = 'aan';       // invagen uit site.md, gelezen bij het opstarten
const css = naam => getComputedStyle(document.documentElement).getPropertyValue(naam).trim();
const seconden = tijd => parseFloat(tijd) / (tijd.endsWith('ms') ? 1000 : 1);   // ".5s" of "500ms" → 0.5

// De vorm die nu geldt: de keuze van de bezoeker, of anders wat site.md (of styles.css) instelt.
// Een eigen maat in site.md (bijv. hoeken: 9) is geen van de knoppen: dan is er geen knop aan ('').
function vormNu(sleutel) {
    if (st[sleutel]) return st[sleutel];
    if (sleutel === 'invagen') return siteInvagen;
    const { variabele, woorden } = VORM[sleutel];
    return woorden.find(w => css(woordVariabele(variabele, w)) === css(variabele)) ?? '';
}

function pasToe() {
    const p = palet(), f = font();
    const regels = Object.entries(p.k).map(([naam, waarde]) => `--kleur-${naam}: ${waarde} !important;`);
    regels.push(`--font-koppen: '${f.kop}' !important;`, `--font-tekst: '${f.tekst}' !important;`);
    for (const sleutel of ['hoeken', 'ruimte']) {
        const { variabele } = VORM[sleutel];
        if (st[sleutel]) regels.push(`${variabele}: var(${woordVariabele(variabele, st[sleutel])}) !important;`);
    }
    if (BASIS[st.basis]) {
        for (const [rol, kleur] of Object.entries(BASIS[st.basis])) regels.push(`--${rol}: var(--kleur-${kleur}) !important;`);
        regels.push(`color-scheme: ${st.basis === 'donker' ? 'dark' : 'light'} !important;`);
    }
    stijlElement.textContent = `:root { ${regels.join(' ')} }`;
    laadFonts([f]);
    // Pas na het opstarten: daarvoor heeft script.js invagen uit site.md nog niet gezet
    if (gestart) {
        document.documentElement.dataset.invagen = vormNu('invagen');
        zetStijlInKijker();
    }
    bewaar();
}


/* ─── 4. Bouwstenen van het overzicht ─────────────────────────────────────── */

const hartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
const hartKnop = (soort, id, naam) =>
    `<button type="button" class="sk-hart" data-hart="${soort}" data-id="${ontsnap(id)}" aria-pressed="false" aria-label="Bewaar ${ontsnap(naam)}">${hartSvg}</button>`;
const kiesKnop = (soort, id) => `<button type="button" class="sk-kies" data-kies="${soort}" data-id="${id}">Kies</button>`;
const paletVars = p => Object.entries(p.k).map(([n, w]) => `--kleur-${n}:${w}`).join(';');
const tekstOp = (p, naam) => ['licht', 'zacht', 'accent'].includes(naam) ? p.k.donker : p.k.licht;

function voet(code, naam, idee, soort, id) {
    return `<div class="sk-voet"><div class="sk-meta"><div class="sk-code">${code}</div><div class="sk-naam">${ontsnap(naam)}</div><div class="sk-idee">${ontsnap(idee)}</div></div>
        ${hartKnop(soort, id, naam)}${kiesKnop(soort, id)}</div>`;
}

// Een mini-website in de kleuren van één palet (de variabelen gelden alleen binnen dit blok)
function miniSite(p) {
    return `<div class="sk-mini" style="${paletVars(p)}" aria-hidden="true">
        <div class="sk-mini-balk"><i></i><span></span><span></span><span></span><b></b></div>
        <div class="sk-mini-held"><div><strong>Jouw website</strong><p>Een korte zin over wat je doet.</p><em>Contact</em></div><div class="sk-mini-bol"></div></div>
        <div class="sk-mini-band"><span></span><span></span><span></span></div>
        <div class="sk-mini-voet"></div>
    </div>`;
}

function paletKaart(p, i) {
    const vlakken = Object.entries(p.k).map(([naam, waarde]) =>
        `<div style="background:${waarde};color:${tekstOp(p, naam)}"><span>${naam}</span><span>${waarde}</span></div>`).join('');
    return `<article class="sk-optie" data-soort="palet" data-id="${p.id}">
        <div class="sk-vlakken">${vlakken}</div>${miniSite(p)}
        ${voet(`Palet ${i + 1}`, p.naam, p.idee, 'palet', p.id)}</article>`;
}

function fontKaart(f, i) {
    return `<article class="sk-optie" data-soort="font" data-id="${f.id}">
        <div class="sk-fontdemo">
            <div class="sk-groot" style="font-family:${fontStapel(f)}">Helder en strak</div>
            <div class="sk-sub" style="font-family:${fontStapel(f)}">Een kleinere kop eronder</div>
            <p style="font-family:'${f.tekst}',system-ui,sans-serif">Een korte alinea om te zien hoe lopende tekst leest. Rustig, duidelijk en prettig op elk scherm, ook op een telefoon.</p>
            <div class="sk-abc" style="font-family:'${f.tekst}',system-ui,sans-serif">Kop: ${f.kop} · Tekst: ${f.tekst}</div>
        </div>
        ${voet(`Letters ${i + 1}`, f.naam, `${f.kop} met ${f.tekst}`, 'font', f.id)}</article>`;
}

// Het patroon zelf zet maakOverzicht erin, met zetPatroon uit script.js
function patroonKaart([bestand, naam]) {
    return `<article class="sk-optie sk-patroon" data-soort="patroon" data-id="${bestand}">
        <div class="sk-patroonvlak" data-patroon="${new URL(`images/${bestand}.svg`, location.href).href}"></div>
        <div class="sk-voet"><div class="sk-meta"><div class="sk-naam">${naam}</div><div class="sk-code">${bestand}.svg</div></div>${hartKnop('patroon', bestand, naam)}</div></article>`;
}

function vormKeuze(sleutel) {
    const { naam, opties } = SEGMENTEN[sleutel];
    return `<fieldset class="sk-segment"><legend>${naam}</legend>${Object.entries(opties).map(([w, t]) =>
        `<button type="button" data-vorm="${sleutel}" data-id="${w}" aria-pressed="false">${t}</button>`).join('')}</fieldset>`;
}


/* ─── 5. De kijker: de homepagina in de gekozen stijl ─────────────────────── */

function maakKijker() {
    return `<div class="sk-kijker kaart">
        <h3>Zo ziet de homepagina eruit</h3>
        <p>In jouw stijl, en vertraagd zodat je het invagen goed ziet. De roze nummers tonen in welke volgorde de blokken verschijnen. Scroll in het venster: lagere blokken starten pas als ze in beeld komen.</p>
        <div class="sk-kijker-knoppen">
            <label>Snelheid <select data-k="factor"><option value="1">Echt</option><option value="3">3× trager</option><option value="5" selected>5× trager</option><option value="10">10× trager</option></select></label>
            <label>Scherm <select data-k="breedte"><option value="100%">Computer</option><option value="390px">Telefoon</option></select></label>
            <label><input type="checkbox" data-k="vagen" checked> Blokken vagen in</label>
            <label><input type="checkbox" data-k="omhoog" checked> Blokken schuiven omhoog</label>
            <label><input type="checkbox" data-k="nummers" checked> Volgorde tonen</label>
            <button type="button" class="knop" data-afspelen>▶ Afspelen</button>
        </div>
        <iframe title="De homepagina in de gekozen stijl"></iframe>
        <details><summary>Tijdlijn</summary><ol data-k="log"></ol></details>
    </div>`;
}

// De gekozen stijl ook in het venster: dezelfde regels, en het font
function zetStijlInKijker() {
    const doc = document.querySelector('.sk-kijker iframe')?.contentDocument;
    if (!doc?.head) return;
    let stijl = doc.getElementById('sk-keuze');
    if (!stijl) stijl = doc.head.appendChild(Object.assign(doc.createElement('style'), { id: 'sk-keuze' }));
    stijl.textContent = stijlElement.textContent;
    const adres = fontAdres([font()]);
    if (![...doc.querySelectorAll('link')].some(l => l.href === adres))
        doc.head.append(Object.assign(doc.createElement('link'), { rel: 'stylesheet', href: adres }));
}

function speelKijker(kijker) {
    const veld = k => kijker.querySelector(`[data-k="${k}"]`);
    const frame = kijker.querySelector('iframe'), log = veld('log');
    const start = performance.now();
    const beurt = kijker.beurt = (kijker.beurt || 0) + 1;   // alleen de laatste keer afspelen telt
    const actueel = () => kijker.beurt === beurt;
    const meld = tekst => actueel() && log.append(Object.assign(document.createElement('li'),
        { textContent: `${String(Math.round(performance.now() - start)).padStart(5)} ms  ${tekst}` }));
    log.innerHTML = '';
    frame.style.width = veld('breedte').value;
    const stempel = 'kijker=' + Date.now();
    frame.src = `${new URL('index.html', location.href).pathname}?${stempel}`;
    meld('Pagina wordt opgevraagd');
    // Wachten tot styles.css binnen is en de pagina nog onzichtbaar: dan de instellingen aanpassen
    const wacht = () => {
        const doc = frame.contentDocument;
        const klaar = doc?.URL.includes(stempel) && doc.head
            && getComputedStyle(doc.documentElement).getPropertyValue('--reveal-stagger').trim();
        if (klaar) volgKijker(doc, frame.contentWindow, veld, meld); else if (actueel()) requestAnimationFrame(wacht);
    };
    wacht();
}

function volgKijker(doc, venster, veld, meld) {
    zetStijlInKijker();
    // De tijden zoals ze op deze pagina gelden (uit site.md of styles.css); het venster toont dezelfde site
    const f = Number(veld('factor').value);
    const uit = vormNu('invagen') === 'uit';
    const duur = seconden(css('--reveal-duration'));
    const stap = seconden(css('--reveal-stagger'));
    meld(uit ? 'Invagen staat uit: alles staat er meteen' : `Per blok ${duur}s, ${stap}s tussen twee blokken (hier ${f}× trager)`);
    const regels = [];
    if (uit) regels.push('.js .reveal { opacity: 1 !important; transform: none !important; transition: none !important; }');
    else {
        regels.push(`:root { --reveal-duration: ${duur * f}s !important; --reveal-stagger: ${stap * f}s !important;
            --reveal-distance: ${veld('omhoog').checked ? css('--reveal-distance') : '0px'} !important; }`);
        if (!veld('vagen').checked) regels.push('.js .reveal { opacity: 1 !important; }');
    }
    if (veld('nummers').checked) regels.push(`.reveal { outline: 2px dashed #e0218a; outline-offset: 3px; }
        .sk-nr { position: absolute; z-index: 50; top: -12px; left: -12px; min-width: 24px; height: 24px; padding: 0 6px; border-radius: 12px;
                 background: #e0218a; color: #fff; font: 700 13px/24px system-ui, sans-serif; text-align: center; pointer-events: none; }`);
    doc.head.append(Object.assign(doc.createElement('style'), { textContent: regels.join('\n') }));

    let nr = 0, zichtbaar = false;
    const beschrijf = el => {
        const soort = el.classList.contains('kaart') ? 'kaart' : el.tagName === 'LI' ? 'tijdlijn-item' : 'sectie';
        const tekst = el.textContent.trim().replace(/\s+/g, ' ');
        const binnen = el.parentElement.closest('.reveal') ? ', binnen een ander blok' : '';
        return `${soort} ${tekst ? `"${tekst.slice(0, 28)}…"` : '(afbeelding)'}${binnen}`;
    };
    new venster.MutationObserver(wijzigingen => {
        // script.js maakt de pagina zichtbaar en start de blokken in hetzelfde moment: eerst dat melden
        if (!zichtbaar && doc.documentElement.classList.contains('ready')) { zichtbaar = true; meld('Pagina zichtbaar (tekst en fonts zijn binnen)'); }
        for (const { target: el } of wijzigingen) {
            if (!el.classList?.contains('visible') || el.dataset.skNr) continue;
            el.dataset.skNr = ++nr;
            meld(`#${nr} ${beschrijf(el)}, start na ${((Number(el.style.getPropertyValue('--volgorde')) || 0) * stap * f).toFixed(1)}s`);
            if (veld('nummers').checked) {
                if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
                el.append(Object.assign(doc.createElement('span'), { className: 'sk-nr', textContent: nr }));
            }
        }
    }).observe(doc.documentElement, { attributes: true, attributeFilter: ['class'], subtree: true });
}


/* ─── 6. Het overzicht ────────────────────────────────────────────────────── */

function maakOverzicht(plek) {
    laadFonts(FONTS);
    const blok = (id, nummer, titel, uitleg, inhoud) => `<section class="sk-blok" id="${id}">
        <p class="label">${nummer}</p><h2>${titel}</h2><p class="sk-uitleg">${uitleg}</p>${inhoud}</section>`;
    plek.classList.add('sk-overzicht');
    plek.innerHTML = [
        blok('kleur', '1 · Kleur', 'Twaalf paletten', 'Elk palet heeft dezelfde zes rollen: licht, zacht, donker, primair, secundair en accent. Daardoor past elk palet op elke pagina. Klik op <b>Kies</b> om het meteen te zien, of bewaar het met het hartje.',
            `<div class="sk-raster sk-r-palet">${PALETTEN.map(paletKaart).join('')}</div>`),
        blok('letters', '2 · Letters', 'Veertien lettercombinaties', 'Een letter met karakter voor de koppen en een rustige letter voor de lopende tekst. Allemaal gratis Google Fonts.',
            `<div class="sk-raster sk-r-font">${FONTS.map(fontKaart).join('')}</div>`),
        blok('patronen', '3 · Patronen', 'Veertien patronen', 'Patronen geven een sectie wat textuur. Ze nemen automatisch de kleur van de achtergrond aan, iets lichter of donkerder. Bewaar met het hartje wat je mooi vindt.',
            `<div class="sk-raster sk-r-patroon">${PATRONEN.map(patroonKaart).join('')}</div>`),
        blok('vorm', '4 · Vorm', 'Hoeken, ruimte en beweging', 'Kleine knoppen met groot effect. In het venster hieronder zie je de homepagina in alles wat je tot nu toe hebt gekozen.',
            `<div class="sk-vormen">${Object.keys(SEGMENTEN).map(vormKeuze).join('')}</div>${maakKijker()}`),
        blok('wensen', '5 · Wensen', 'Wat moet er op je site?', 'Vink aan wat je graag wilt. Twijfel je? Laat het dan open.',
            `<div class="sk-wensen">${WENSEN.map(w => `<label><input type="checkbox" data-wens="${ontsnap(w)}"> ${ontsnap(w)}</label>`).join('')}</div>`),
        blok('samenvatting', '6 · Samen', 'Jouw keuze', 'Dit is wat je hebt gekozen en bewaard. Kopieer het, of stuur het direct per mail. Met de link ziet de ontvanger deze pagina precies zoals jij hem nu ziet.',
            `<div class="sk-samenvatting kaart"><pre data-samenvatting></pre>
             <label class="sk-veld"><span>Opmerkingen (wat vind je mooi, wat juist niet?)</span><textarea data-notitie placeholder="Bijvoorbeeld: palet Bosrijk, maar dan met wat meer geel…"></textarea></label>
             <p class="knoppen"><button type="button" class="knop" data-actie="kopieer">Kopieer mijn keuze</button><button type="button" class="knop" data-actie="link">Kopieer de link</button><a class="knop" data-actie="mail" href="#">Mail mijn keuze</a><button type="button" class="knop" data-actie="herstel">Begin opnieuw</button></p>
             <p class="sk-melding" data-melding aria-live="polite"></p></div>`),
    ].join('');

    plek.querySelectorAll('[data-patroon]').forEach(vlak => zetPatroon(vlak, vlak.dataset.patroon));
    const kijker = plek.querySelector('.sk-kijker');
    new IntersectionObserver(([item], waarnemer) => {
        if (item.isIntersecting) { waarnemer.disconnect(); speelKijker(kijker); }
    }).observe(kijker);
    kijker.addEventListener('change', e => e.target.matches('select, input') && speelKijker(kijker));
    plek.querySelector('[data-notitie]').addEventListener('input', e => { st.notitie = e.target.value; bewaar(); werkSamenvattingBij(); });
    plek.addEventListener('change', e => {
        const wens = e.target.dataset.wens;
        if (wens === undefined) return;
        st.wensen = e.target.checked ? [...new Set([...st.wensen, wens])] : st.wensen.filter(w => w !== wens);
        bewaar(); werkSamenvattingBij();
    });
    plek.addEventListener('click', e => {
        const actie = e.target.closest('[data-actie]')?.dataset.actie;
        if (!actie || actie === 'mail') return;   // mail is een gewone link; werkSamenvattingBij zet het adres
        if (actie === 'herstel') {
            const { hart, wensen, notitie } = st;   // hartjes, wensen en opmerkingen blijven staan
            st = { ...kopie(STANDAARD), hart, wensen, notitie };
            return verander();
        }
        const melding = plek.querySelector('[data-melding]');
        const meld = tekst => { melding.textContent = tekst; clearTimeout(meld.t); meld.t = setTimeout(() => melding.textContent = '', 5000); };
        const tekst = actie === 'link' ? deelLink() : samenvatting(true);
        navigator.clipboard?.writeText(tekst).then(
            () => meld(actie === 'link' ? 'Link gekopieerd. Plak hem in een mail of appje.' : 'Gekopieerd. Plak het in een mail of appje.'),
            () => meld('Kopiëren lukte niet; selecteer de tekst en kopieer met Ctrl+C.'));
    });
}

function samenvatting(compleet) {
    const p = palet(), f = font();
    const namen = (soort, lijst, naamVan) => st.hart[soort].map(id => naamVan(lijst.find(x => (x.id ?? x[0]) === id))).filter(Boolean);
    const regels = [
        `Palet: ${p.naam}`,
        `Letters: ${f.naam} (${f.kop} + ${f.tekst})`,
        `Vorm: achtergrond ${st.basis} · hoeken ${vormNu('hoeken') || 'eigen maat'} · ruimte ${vormNu('ruimte') || 'eigen maat'} · invagen ${vormNu('invagen')}`,
    ];
    const bewaard = [
        ['Paletten', namen('palet', PALETTEN, x => x?.naam)],
        ['Letters', namen('font', FONTS, x => x?.naam)],
        ['Patronen', namen('patroon', PATRONEN, x => x?.[1])],
    ].filter(([, lijst]) => lijst.length);
    if (bewaard.length) regels.push('', '♥ Bewaard', ...bewaard.map(([s, lijst]) => `${s}: ${lijst.join(', ')}`));
    if (st.wensen.length) regels.push('', `Wensen: ${st.wensen.join(', ')}`);
    if (compleet && st.notitie.trim()) regels.push('', `Opmerkingen: ${st.notitie.trim()}`);
    if (compleet) regels.push('', `Bekijk het zelf: ${deelLink()}`, '', 'Voor site.md:', ...siteMd());
    return regels.join('\n');
}

// De keuze als regels voor site.md: zo neem je hem één op één over
function siteMd() {
    const p = palet(), f = font();
    const vorm = ['hoeken', 'ruimte', 'invagen'].filter(vormNu).map(k => `${k}: ${vormNu(k)}`);   // een eigen maat staat al in site.md
    return ['[site]', `font-koppen: ${f.kop}`, `font-tekst: ${f.tekst}`, `thema: ${st.basis}`, ...vorm, '',
        '[kleuren]', ...Object.entries(p.k).map(([naam, waarde]) => `${naam}: ${waarde}`)];
}

function werkSamenvattingBij() {
    document.querySelector('[data-samenvatting]').textContent = samenvatting(false);
    const aan = document.getElementById('stijlkiezer').dataset.mail || '';
    document.querySelector('[data-actie="mail"]').href =
        `mailto:${aan}?subject=${encodeURIComponent('Mijn stijlkeuze')}&body=${encodeURIComponent(samenvatting(true))}`;
}


/* ─── 7. Alles bijwerken na een klik ──────────────────────────────────────── */

function werkBij() {
    document.querySelectorAll('[data-kies]').forEach(k => {
        const aan = st[k.dataset.kies] === k.dataset.id;
        k.setAttribute('aria-pressed', aan);
        k.textContent = aan ? 'Gekozen' : 'Kies';
        k.closest('.sk-optie').classList.toggle('sk-gekozen', aan);
    });
    document.querySelectorAll('[data-vorm]').forEach(k => k.setAttribute('aria-pressed', vormNu(k.dataset.vorm) === k.dataset.id));
    document.querySelectorAll('[data-hart]').forEach(h => h.setAttribute('aria-pressed', st.hart[h.dataset.hart].includes(h.dataset.id)));
    document.querySelectorAll('[data-wens]').forEach(v => v.checked = st.wensen.includes(v.dataset.wens));
    const notitie = document.querySelector('[data-notitie]');
    if (notitie !== document.activeElement) notitie.value = st.notitie;
    werkSamenvattingBij();
}
const verander = () => { pasToe(); werkBij(); };

document.addEventListener('click', e => {
    const kies = e.target.closest('[data-kies]');
    const vorm = e.target.closest('[data-vorm]');
    const hart = e.target.closest('[data-hart]');
    const kijker = document.querySelector('.sk-kijker');
    if (e.target.closest('[data-afspelen]')) return speelKijker(kijker);
    if (kies) st[kies.dataset.kies] = kies.dataset.id;
    else if (vorm) st[vorm.dataset.vorm] = vorm.dataset.id;
    else if (hart) {
        const lijst = st.hart[hart.dataset.hart], id = hart.dataset.id;
        st.hart[hart.dataset.hart] = lijst.includes(id) ? lijst.filter(x => x !== id) : [...lijst, id];
    } else return;
    verander();
    if (vorm?.dataset.vorm === 'invagen') speelKijker(kijker);
});


/* ─── 8. Opstarten ────────────────────────────────────────────────────────── */

pasToe();   // kleuren en fonts meteen, nog voordat de pagina zichtbaar wordt

function start() {
    siteInvagen = document.documentElement.dataset.invagen || 'aan';
    gestart = true;
    maakOverzicht(document.getElementById('stijlkiezer'));
    verander();
}
// script.js zet de klasse .ready op <html> zodra de pagina er helemaal staat
const html = document.documentElement;
if (html.classList.contains('ready')) start();
else new MutationObserver((_, waarnemer) => {
    if (html.classList.contains('ready')) { waarnemer.disconnect(); start(); }
}).observe(html, { attributes: true, attributeFilter: ['class'] });
})();
