/*
 * Stijlkiezer voor stijl.html: kleuren, letters en vorm uitproberen,
 * en de keuze als regels voor site.md meenemen. Naast de vaste paletten en lettercombinaties
 * kan de bezoeker een eigen palet laten genereren (kleuren vastzetten, de rest past erbij)
 * en zelf een letter voor de koppen en een voor de tekst kiezen.
 * Werkt bovenop script.js; de .md-bestanden blijven zoals ze zijn.
 *
 *   - De gekozen paletkleuren en fonts worden CSS-variabelen met !important, zodat ze
 *     winnen van wat site.md instelt. Thema's verwijzen naar die kleuren, dus alles kleurt mee.
 *   - Alles volgt site.md tot de bezoeker zelf iets kiest.
 *   - De keuze geldt op de hele site: zetStijlkeuze in script.js past hem op elke pagina toe.
 *   - Een venster toont de homepagina in de gekozen stijl, met het invagen vertraagd.
 *   - De keuze blijft bewaard in de browser (geen cookie), en is te delen als link (?stijl=…).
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

// Kopfont + tekstfont, allemaal gratis (Bunny Fonts, zie laadFont in script.js). Een tekstfont moet gewicht 600 hebben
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

// Grotere lijst voor 'zelf kiezen': [naam, soort, geschikt als tekstletter].
// Alle letters staan op Bunny Fonts in gewicht 400 (gecontroleerd); een tekstletter ook in 600.
// Niet elke letter leest prettig als lopende tekst; die staan alleen bij de koppen.
const FONTLIJST = [
    ['Abril Fatface', 'serif', false], ['Alegreya', 'serif', true], ['Arvo', 'serif', false],
    ['Bodoni Moda', 'serif', false], ['Cinzel', 'serif', false], ['Cormorant Garamond', 'serif', false],
    ['Crimson Pro', 'serif', true], ['DM Serif Display', 'serif', false], ['EB Garamond', 'serif', true],
    ['Fraunces', 'serif', true], ['Gloock', 'serif', false], ['Instrument Serif', 'serif', false],
    ['Italiana', 'serif', false], ['Libre Baskerville', 'serif', true], ['Literata', 'serif', true],
    ['Lora', 'serif', true], ['Marcellus', 'serif', false], ['Merriweather', 'serif', true],
    ['Newsreader', 'serif', true], ['Noto Serif', 'serif', true], ['Playfair Display', 'serif', false],
    ['Prata', 'serif', false], ['Roboto Slab', 'serif', true], ['Source Serif 4', 'serif', true],
    ['Spectral', 'serif', true], ['Yeseva One', 'serif', false], ['Young Serif', 'serif', false],
    ['Zilla Slab', 'serif', true],
    ['Archivo', 'sans-serif', true], ['Archivo Black', 'sans-serif', false], ['Barlow', 'sans-serif', true],
    ['Bebas Neue', 'sans-serif', false], ['Bricolage Grotesque', 'sans-serif', true], ['Cabin', 'sans-serif', true],
    ['Comfortaa', 'sans-serif', false], ['DM Sans', 'sans-serif', true], ['Figtree', 'sans-serif', true],
    ['Fira Sans', 'sans-serif', true], ['Hanken Grotesk', 'sans-serif', true], ['IBM Plex Sans', 'sans-serif', true],
    ['Instrument Sans', 'sans-serif', true], ['Inter', 'sans-serif', true], ['Josefin Sans', 'sans-serif', true],
    ['Jost', 'sans-serif', true], ['Karla', 'sans-serif', true], ['Lato', 'sans-serif', false],
    ['Lexend', 'sans-serif', true], ['Lexend Deca', 'sans-serif', true], ['Libre Franklin', 'sans-serif', true],
    ['Manrope', 'sans-serif', true], ['Montserrat', 'sans-serif', true], ['Mulish', 'sans-serif', true],
    ['Noto Sans', 'sans-serif', true], ['Nunito', 'sans-serif', true], ['Nunito Sans', 'sans-serif', true],
    ['Onest', 'sans-serif', true], ['Open Sans', 'sans-serif', true], ['Outfit', 'sans-serif', true],
    ['Plus Jakarta Sans', 'sans-serif', true], ['Poppins', 'sans-serif', true], ['Public Sans', 'sans-serif', true],
    ['Quicksand', 'sans-serif', true], ['Raleway', 'sans-serif', true], ['Red Hat Text', 'sans-serif', true],
    ['Righteous', 'sans-serif', false], ['Roboto', 'sans-serif', true], ['Rubik', 'sans-serif', true],
    ['Sora', 'sans-serif', true], ['Source Sans 3', 'sans-serif', true], ['Space Grotesk', 'sans-serif', true],
    ['Syne', 'sans-serif', false], ['Unbounded', 'sans-serif', false], ['Work Sans', 'sans-serif', true],
    ['Caveat', 'cursive', false], ['Dancing Script', 'cursive', false], ['Pacifico', 'cursive', false],
    ['Permanent Marker', 'cursive', false],
];
const SOORTEN = { serif: 'Met schreef', 'sans-serif': 'Zonder schreef', cursive: 'Handgeschreven' };
const fontInfo = naam => FONTLIJST.find(([n]) => n === naam);

// De zes rollen van een palet, en welke paren leesbaar moeten zijn (WCAG-contrast).
// De paren volgen uit de thema's in site.md; de grenzen zijn die van de vaste paletten:
// tekst minstens 4,5, accent op primair of secundair (koppen, lijntjes) minstens 3.
const ROLLEN = ['licht', 'zacht', 'donker', 'primair', 'secundair', 'accent'];
const EISEN = [
    ['donker', 'licht', 4.5, 'tekst op licht'], ['primair', 'licht', 4.5, 'knoppen en links op licht'],
    ['donker', 'zacht', 4.5, 'tekst op zacht'], ['primair', 'zacht', 4.5, 'links op zacht'],
    ['accent', 'donker', 4.5, 'accent op donker'], ['licht', 'secundair', 4.5, 'tekst op secundair'],
    ['accent', 'primair', 3, 'accent op primair'], ['accent', 'secundair', 3, 'accent op secundair'],
];

// Kleurharmonieën: hoeveel graden secundair en accent op de kleurencirkel van primair af staan.
// Elk getal is een bereik [van, tot]; de richting (links- of rechtsom) kiest de generator.
const HARMONIEEN = {
    naast: { naam: 'Naastgelegen (rustig)', secundair: [25, 45], accent: [-70, -40] },
    tegen: { naam: 'Tegenkleur (contrastrijk)', secundair: [-25, 25], accent: [165, 195] },
    gesplitst: { naam: 'Gesplitst (levendig)', secundair: [140, 160], accent: [200, 220] },
    drietal: { naam: 'Drietal (speels)', secundair: [110, 130], accent: [230, 250] },
};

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

/* ─── 2. Toestand: wat is er gekozen ──────────────────────────────────────── */

const SLEUTEL = 'stijlkiezer';
const STANDAARD = {
    palet: '', font: '', basis: 'licht', hoeken: '', ruimte: '', invagen: '',   // '' = zoals in site.md
    eigen: null,        // eigen palet: { k: {rol: '#hex'}, slot: {rol: true}, harmonie }; palet: 'eigen' gebruikt het
    eigenFont: null,    // eigen letters: { kop, tekst }; font: 'eigen' gebruikt ze
    notitie: '',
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
        doel[k] = bron[k];
    }
    const hex = w => typeof w === 'string' && /^#[0-9A-F]{6}$/i.test(w);
    if (!(doel.eigen?.k && ROLLEN.every(r => hex(doel.eigen.k[r])))) doel.eigen = null;
    else doel.eigen = { k: { ...doel.eigen.k }, slot: { ...(doel.eigen.slot || {}) }, harmonie: HARMONIEEN[doel.eigen.harmonie] ? doel.eigen.harmonie : 'auto' };
    if (!(fontInfo(doel.eigenFont?.kop) && fontInfo(doel.eigenFont?.tekst)?.[2])) doel.eigenFont = null;
    // bijv. een palet dat niet meer bestaat
    if (!(PALETTEN.some(p => p.id === doel.palet) || (doel.palet === 'eigen' && doel.eigen))) doel.palet = STANDAARD.palet;
    if (!(FONTS.some(f => f.id === doel.font) || (doel.font === 'eigen' && doel.eigenFont))) doel.font = STANDAARD.font;
    for (const k in SEGMENTEN) if (doel[k] !== STANDAARD[k] && !(doel[k] in SEGMENTEN[k].opties)) doel[k] = STANDAARD[k];
    return doel;
}
const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(st)); } catch { /* privémodus */ } };

function deelLink() {
    const anders = {};
    for (const k in STANDAARD) if (JSON.stringify(st[k]) !== JSON.stringify(STANDAARD[k])) anders[k] = st[k];
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(anders)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${location.origin}${location.pathname}?stijl=${code}`;
}


/* ─── 3. Toepassen op de pagina ───────────────────────────────────────────── */

const ontsnap = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Fonts laden; elk font maar één keer
const fontAdres = lijst => `${FONTDIENST}/css2?` + [...new Set(lijst.flatMap(f =>
    [`family=${f.kop.replaceAll(' ', '+')}`, `family=${f.tekst.replaceAll(' ', '+')}:wght@400;600`]))].join('&') + '&display=swap';
const geladen = new Set();
function laadFonts(lijst) {
    const nieuw = lijst.filter(f => !geladen.has(f.id));
    if (!nieuw.length) return;
    nieuw.forEach(f => geladen.add(f.id));
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: fontAdres(nieuw) }));
}
const fontStapel = f => `'${f.kop}', ${f.soort === 'sans-serif' ? 'system-ui, sans-serif' : 'Georgia, serif'}`;

const css = naam => getComputedStyle(document.documentElement).getPropertyValue(naam).trim();
const seconden = tijd => parseFloat(tijd) / (tijd.endsWith('ms') ? 1000 : 1);   // ".5s" of "500ms" → 0.5

// Wat nu geldt: de keuze van de bezoeker, of anders het palet of de letters uit site.md
// als die in de lijst staan. Eigen kleuren of letters in site.md: undefined.
const eigenPalet = () => ({ id: 'eigen', naam: 'Eigen palet', k: st.eigen.k });
const eigenFont = () => ({ id: `eigen:${st.eigenFont.kop}|${st.eigenFont.tekst}`, naam: 'Eigen combinatie',
    kop: st.eigenFont.kop, tekst: st.eigenFont.tekst, soort: fontInfo(st.eigenFont.kop)[1] });
const palet = () => st.palet === 'eigen' ? eigenPalet() : PALETTEN.find(p => st.palet ? p.id === st.palet
    : Object.entries(p.k).every(([naam, waarde]) => css(`--kleur-${naam}`).toUpperCase() === waarde));
const font = () => st.font === 'eigen' ? eigenFont() : FONTS.find(f => st.font ? f.id === st.font
    : css('--font-koppen').replace(/['"]/g, '') === f.kop && css('--font-tekst').replace(/['"]/g, '') === f.tekst);
// De letters die nu gelden, ook als ze niet in een vaste combinatie staan (eigen letters in site.md)
const lettersNu = () => font() ?? { kop: css('--font-koppen').replace(/['"]/g, ''), tekst: css('--font-tekst').replace(/['"]/g, '') };

// De vorm die nu geldt: de keuze van de bezoeker, of anders wat site.md (of styles.css) instelt.
// Een eigen maat in site.md (bijv. hoeken: 9) is geen van de knoppen: dan is er geen knop aan ('').
function vormNu(sleutel) {
    if (st[sleutel]) return st[sleutel];
    if (sleutel === 'invagen') return siteInvagen;
    const { variabele, woorden } = VORM[sleutel];
    return woorden.find(w => css(woordVariabele(variabele, w)) === css(variabele)) ?? '';
}

// Zet de keuze om in CSS, past hem toe (zetStijlkeuze in script.js) en bewaart hem voor de hele site
function pasToe() {
    const p = st.palet === 'eigen' ? eigenPalet() : PALETTEN.find(p => p.id === st.palet);
    const f = st.font === 'eigen' ? eigenFont() : FONTS.find(f => f.id === st.font);
    const regels = [];
    if (p) regels.push(...Object.entries(p.k).map(([naam, waarde]) => `--kleur-${naam}: ${waarde} !important;`));
    if (f) regels.push(`--font-koppen: '${f.kop}' !important;`, `--font-tekst: '${f.tekst}' !important;`);
    for (const sleutel of ['hoeken', 'ruimte']) {
        const { variabele } = VORM[sleutel];
        if (st[sleutel]) regels.push(`${variabele}: var(${woordVariabele(variabele, st[sleutel])}) !important;`);
    }
    if (BASIS[st.basis]) {
        for (const [rol, kleur] of Object.entries(BASIS[st.basis])) regels.push(`--${rol}: var(--kleur-${kleur}) !important;`);
        regels.push(`color-scheme: ${st.basis === 'donker' ? 'dark' : 'light'} !important;`);
    }
    const keuze = { css: regels.length ? `:root { ${regels.join(' ')} }` : '', fonts: f ? fontAdres([f]) : '', invagen: st.invagen };
    zetStijlkeuze(keuze);
    try {
        if (keuze.css || keuze.invagen) localStorage.setItem(STIJLKEUZE, JSON.stringify(keuze));
        else localStorage.removeItem(STIJLKEUZE);
    } catch { /* privémodus: dan geldt de keuze alleen op deze pagina */ }
    bewaar();
}


/* ─── 3b. Eigen palet: kleuren rekenen en genereren ───────────────────────── */

// Er wordt gerekend in OKLCH: helderheid (L), verzadiging (C) en tint (H), zo dat gelijke
// stappen er voor het oog ook gelijk uitzien. In hex of RGB oogt geel bij hetzelfde getal veel
// lichter dan blauw; in OKLCH niet. Zo krijgt elke rol een helderheid die echt klopt.
const naarLineair = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const naarGamma = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
const hexNaarRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

function hexNaarOklch(hex) {
    const [r, g, b] = hexNaarRgb(hex).map(naarLineair);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return { L, C: Math.hypot(A, B), H: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}

function oklchNaarRgb({ L, C, H }) {
    const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s].map(naarGamma);
}

// Past een kleur niet op een scherm (buiten sRGB), dan gaat er verzadiging af; tint en helderheid blijven.
function oklchNaarHex(kleur) {
    const past = c => oklchNaarRgb({ ...kleur, C: c }).every(v => v >= -0.0005 && v <= 1.0005);
    let C = kleur.C;
    if (!past(C)) {
        let laag = 0, hoog = C;
        for (let i = 0; i < 20; i++) { const mid = (laag + hoog) / 2; if (past(mid)) laag = mid; else hoog = mid; }
        C = laag;
    }
    return '#' + oklchNaarRgb({ ...kleur, C }).map(v => Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16).padStart(2, '0')).join('').toUpperCase();
}

const luminantie = hex => { const [r, g, b] = hexNaarRgb(hex).map(naarLineair); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [luminantie(a), luminantie(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const leesbaarOp = hex => contrast(hex, '#111111') >= contrast(hex, '#FFFFFF') ? '#111111' : '#FFFFFF';

// Elke rol heeft een eigen opdracht: een bereik voor helderheid (L) en verzadiging (C).
// Gemeten aan de twaalf vaste paletten, zodat een gegenereerd palet daarbij past.
const ROLBEREIK = {
    licht: { L: [0.965, 0.985], C: [0.003, 0.014] },
    zacht: { L: [0.91, 0.95], C: [0.012, 0.035] },
    donker: { L: [0.19, 0.26], C: [0.012, 0.035] },
    primair: { L: [0.37, 0.49], C: [0.07, 0.14] },
    secundair: { L: [0.37, 0.50], C: [0.04, 0.10] },
    accent: { L: [0.76, 0.86], C: [0.08, 0.15] },
};
const tussen = ([van, tot]) => van + Math.random() * (tot - van);
const kies = lijst => lijst[Math.floor(Math.random() * lijst.length)];
const draai = h => (h % 360 + 360) % 360;
const isKleurig = hex => hexNaarOklch(hex).C >= 0.025;   // bijna grijs heeft geen bruikbare tint

// Nieuwe kleuren voor de rollen die niet vastgezet zijn. Niet willekeurig: de tint volgt uit
// een harmonie ten opzichte van de vaste kleuren, helderheid en verzadiging uit de rol.
// Het toeval zit alleen in de keuze tussen goede opties (welke harmonie, welke richting,
// waar binnen het bereik), zodat elke klik een ander voorstel geeft dat toch klopt.
function genereerPalet({ k, slot, harmonie }) {
    const vast = r => slot[r];
    const h = HARMONIEEN[harmonie] ?? HARMONIEEN[kies(Object.keys(HARMONIEEN))];
    const richting = kies([1, -1]);
    const afstand = { secundair: richting * tussen(h.secundair), accent: richting * tussen(h.accent) };

    // De hoofdtint: van primair als die vaststaat, anders terugrekenen vanaf een andere vaste kleur
    let H;
    if (vast('primair') && isKleurig(k.primair)) H = hexNaarOklch(k.primair).H;
    else if (vast('secundair') && isKleurig(k.secundair)) H = hexNaarOklch(k.secundair).H - afstand.secundair;
    else if (vast('accent') && isKleurig(k.accent)) H = hexNaarOklch(k.accent).H - afstand.accent;
    else {
        const getint = ['licht', 'zacht', 'donker'].find(r => vast(r) && hexNaarOklch(k[r]).C >= 0.012);
        H = getint ? hexNaarOklch(k[getint]).H : Math.random() * 360;
    }
    // Een grijze vaste primair: dan een grijs palet met alleen een gekleurd accent (zoals Monochroom)
    const grijs = vast('primair') && !isKleurig(k.primair);
    const tint = {
        primair: H, secundair: draai(H + afstand.secundair), accent: draai(H + afstand.accent),
        donker: H, zacht: kies([H, H, draai(H + afstand.secundair)]),
        licht: kies([H, H, 85]),   // 85: warm gebroken wit, zoals in veel van de vaste paletten
    };
    const nieuw = { ...k };
    for (const rol of ROLLEN) {
        if (vast(rol)) continue;
        const C = grijs && rol !== 'accent' ? 0 : tussen(ROLBEREIK[rol].C);
        nieuw[rol] = oklchNaarHex({ L: tussen(ROLBEREIK[rol].L), C, H: grijs && rol === 'accent' ? Math.random() * 360 : tint[rol] });
    }
    return maakLeesbaar(nieuw, slot);
}

// Leesbaarheid is een harde eis. Haalt een paar het contrast niet, dan schuift alleen de
// helderheid van de kleuren die niet vaststaan: de lichtste van het paar lichter, de donkerste donkerder.
function maakLeesbaar(k, slot) {
    const nieuw = { ...k };
    for (let ronde = 0; ronde < 80; ronde++) {
        const fouten = EISEN.filter(([a, b, min]) => contrast(nieuw[a], nieuw[b]) < min && !(slot[a] && slot[b]));
        if (!fouten.length) break;
        for (const [a, b] of fouten) {
            const [licht, donker] = hexNaarOklch(nieuw[a]).L >= hexNaarOklch(nieuw[b]).L ? [a, b] : [b, a];
            for (const [rol, stap] of [[licht, 0.01], [donker, -0.01]]) {
                if (slot[rol]) continue;
                const kleur = hexNaarOklch(nieuw[rol]);
                nieuw[rol] = oklchNaarHex({ ...kleur, L: Math.min(0.995, Math.max(0.03, kleur.L + stap)) });
            }
        }
    }
    return nieuw;
}

const onleesbaar = k => EISEN.filter(([a, b, min]) => contrast(k[a], k[b]) < min)
    .map(([a, b, min, wat]) => ({ wat, waarde: contrast(k[a], k[b]), min }));

// Het eigen palet begint bij de kleuren die nu gelden (een vast palet, of de kleuren uit site.md)
function zorgVoorEigen() {
    if (st.eigen) return;
    const k = Object.fromEntries(ROLLEN.map(r => {
        const w = css(`--kleur-${r}`).toUpperCase();
        return [r, /^#[0-9A-F]{6}$/.test(w) ? w : '#808080'];
    }));
    st.eigen = { k, slot: {}, harmonie: 'auto' };
}


/* ─── 4. Bouwstenen van het overzicht ─────────────────────────────────────── */

const kiesKnop = (soort, id) => `<button type="button" class="sk-kies" data-kies="${soort}" data-id="${id}">Kies</button>`;

function voet(naam, idee, soort, id) {
    return `<div class="sk-voet"><div class="sk-meta"><div class="sk-naam">${ontsnap(naam)}</div><div class="sk-idee">${ontsnap(idee)}</div></div>
        ${kiesKnop(soort, id)}</div>`;
}

// Een paletkaart: alleen de zes kleurvlakken (code groot, rol klein), zoals het eigen palet
function paletKaart(p) {
    const vlakken = Object.entries(p.k).map(([naam, waarde]) =>
        `<div style="background:${waarde};color:${leesbaarOp(waarde)}"><span class="sk-vlak-hex">${waarde.slice(1)}</span><span class="sk-vlak-naam">${naam}</span></div>`).join('');
    return `<article class="sk-optie" data-soort="palet" data-id="${p.id}">
        <div class="sk-vlakken">${vlakken}</div>
        ${voet(p.naam, p.idee, 'palet', p.id)}</article>`;
}

function fontKaart(f, i) {
    return `<article class="sk-optie" data-soort="font" data-id="${f.id}">
        <div class="sk-fontdemo">
            <div class="sk-groot" style="font-family:${fontStapel(f)}">Helder en strak</div>
            <div class="sk-sub" style="font-family:${fontStapel(f)}">Een kleinere kop eronder</div>
            <p style="font-family:'${f.tekst}',system-ui,sans-serif">Een korte alinea om te zien hoe lopende tekst leest. Rustig, duidelijk en prettig op elk scherm, ook op een telefoon.</p>
            <div class="sk-abc" style="font-family:'${f.tekst}',system-ui,sans-serif">Kop: ${f.kop} · Tekst: ${f.tekst}</div>
        </div>
        ${voet(f.naam, `${f.kop} met ${f.tekst}`, 'font', f.id)}</article>`;
}

// Eigen palet, zoals Coolors: zes kleurvlakken met de code groot en de rol klein.
// Slotje en kleurkiezer verschijnen bij aanwijzen; een vastgezet slotje blijft staan.
const slotSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path class="sk-beugel-open" d="M8 11V7a4 4 0 0 1 7.6-1.8"/><path class="sk-beugel-dicht" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const kiesSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="7.8" r="1.2"/></svg>';
function eigenPaletKaart() {
    const vakken = ROLLEN.map(rol => `<div class="sk-vak" data-vak="${rol}">
        <span class="sk-vak-knoppen">
            <button type="button" class="sk-vakknop sk-slot" data-slot="${rol}" aria-pressed="false" title="Zet vast of maak los" aria-label="Zet vast: ${rol}">${slotSvg}</button>
            <label class="sk-vakknop" title="Kies een kleur">${kiesSvg}<input type="color" data-kleur="${rol}" aria-label="Kies een kleur voor ${rol}"></label>
        </span>
        <span class="sk-vak-tekst">
            <input class="sk-hex" data-hex="${rol}" maxlength="7" spellcheck="false" autocomplete="off" title="Klik om een kleurcode te typen" aria-label="Kleurcode voor ${rol}">
            <span class="sk-vak-naam">${rol}</span>
        </span>
    </div>`).join('');
    const harmonieen = [['auto', 'Wisselend'], ...Object.entries(HARMONIEEN).map(([id, h]) => [id, h.naam])]
        .map(([id, naam]) => `<option value="${id}">${naam}</option>`).join('');
    return `<div class="sk-eigen" id="eigen-palet">
        <div class="sk-eigen-kop">
            <h3>Of maak je eigen palet</h3>
            <p>Zet vast wat je mooi vindt met het slotje. <b>Genereer</b> zoekt er passende kleuren bij, en tekst blijft overal goed leesbaar.</p>
        </div>
        <div class="sk-vakken">${vakken}</div>
        <div class="sk-eigen-balk">
            <button type="button" class="knop" data-genereer>Genereer</button>
            <span class="sk-hint">of druk op spatie</span>
            <label class="sk-harmonie">Harmonie <select data-harmonie>${harmonieen}</select></label>
        </div>
        <ul class="sk-waarschuwingen" data-waarschuwingen aria-live="polite"></ul>
    </div>`;
}

// Eigen letters: een letter voor de koppen (uit de hele lijst) en een voor de tekst.
// Twee tabbladen met elk een lijst waarin elke naam in zijn eigen letter staat; ernaast een groot voorbeeld.
let toonEigenLetters = () => {};   // maakLetterkiezer vult dit in
const letterStapel = naam => `'${naam}', ${({ 'sans-serif': 'system-ui, sans-serif', cursive: 'cursive' })[fontInfo(naam)?.[1]] ?? 'Georgia, serif'}`;
function eigenFontKaart() {
    const lijst = rol => FONTLIJST.filter(([, , tekst]) => rol === 'kop' || tekst).map(([naam, soort]) =>
        `<li role="option" id="sk-lk-${rol}-${naam.replaceAll(' ', '-')}" data-naam="${naam}" data-soort="${soort}" aria-selected="false" tabindex="-1">
            <span class="sk-lk-naam">${naam}</span><span class="sk-lk-soort">${SOORTEN[soort]}</span></li>`).join('');
    const tab = (rol, titel) => `<button type="button" role="tab" id="sk-lk-tab-${rol}" class="sk-lk-tab" data-lk-tab="${rol}" aria-controls="sk-lk-paneel-${rol}" aria-selected="${rol === 'kop'}" tabindex="${rol === 'kop' ? 0 : -1}">
            <span class="sk-lk-rol">${titel}</span><span class="sk-lk-nu" data-lk-nu="${rol}"></span></button>`;
    const paneel = (rol, label) => `<div role="tabpanel" id="sk-lk-paneel-${rol}" aria-labelledby="sk-lk-tab-${rol}" ${rol === 'kop' ? '' : 'hidden'}>
            <ul class="sk-lk-lijst" role="listbox" data-eigenfont="${rol}" aria-label="${label}">${lijst(rol)}</ul></div>`;
    const filters = [['', 'Alles'], ...Object.entries(SOORTEN)].map(([soort, naam]) =>
        `<button type="button" class="sk-lk-filter" data-lk-filter="${soort}" aria-pressed="${!soort}">${naam}</button>`).join('');
    return `<div class="sk-eigen" id="eigen-letters">
        <div class="sk-eigen-kop">
            <h3>Of kies zelf twee letters</h3>
            <p>Een letter voor de koppen en een voor de tekst. Bij tekst staan alleen letters die ook klein goed lezen.</p>
        </div>
        <div class="sk-letterkiezer">
            <div class="sk-lk-kiezer">
                <div class="sk-lk-tabs" role="tablist" aria-label="Welke letter kies je">${tab('kop', 'Koppen')}${tab('tekst', 'Tekst')}</div>
                <div class="sk-lk-zoek">
                    <input type="search" data-lk-zoek placeholder="Zoek een letter" aria-label="Zoek een letter" autocomplete="off" spellcheck="false">
                    <div class="sk-lk-filters" role="group" aria-label="Soort letter">${filters}</div>
                </div>
                ${paneel('kop', 'Letter voor de koppen')}${paneel('tekst', 'Letter voor de tekst')}
                <p class="sk-lk-leeg" data-lk-leeg hidden>Geen letter gevonden.</p>
            </div>
            <div class="sk-fontdemo sk-eigenfont-demo">
                <div class="sk-groot" data-demo="kop">Helder en strak</div>
                <div class="sk-sub" data-demo="kop">Een kleinere kop eronder</div>
                <p data-demo="tekst">Een korte alinea om te zien hoe lopende tekst leest. Rustig, duidelijk en prettig op elk scherm, ook op een telefoon.</p>
                <p class="sk-lk-cijfers" data-demo="tekst">Aa Bb Cc · 0123456789 · €&nbsp;12,50</p>
            </div>
        </div>
    </div>`;
}

// De letterkiezer bedienen: tabbladen, zoeken en filteren, kiezen met muis of toetsen,
// en elke letter pas laden als hij in beeld komt (niet alle 77 tegelijk)
function maakLetterkiezer(kaart, kies) {
    const lijsten = { kop: kaart.querySelector('[data-eigenfont="kop"]'), tekst: kaart.querySelector('[data-eigenfont="tekst"]') };
    const zoek = kaart.querySelector('[data-lk-zoek]');
    let rol = 'kop', filter = '';
    const zichtbaar = l => [...l.children].filter(o => !o.hidden);

    // Lui laden: wat in beeld schuift, verzamelen en in één keer ophalen (alleen gewicht 400)
    const wacht = new Set(), opgehaald = new Set();
    const waarnemer = new IntersectionObserver(items => {
        for (const { isIntersecting, target } of items) {
            if (!isIntersecting) continue;
            waarnemer.unobserve(target);
            const naam = target.dataset.naam;
            target.querySelector('.sk-lk-naam').style.fontFamily = letterStapel(naam);
            if (!opgehaald.has(naam)) { opgehaald.add(naam); wacht.add(naam); }
        }
        if (!wacht.size) return;
        document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet',
            href: `${FONTDIENST}/css2?${[...wacht].map(n => `family=${n.replaceAll(' ', '+')}`).join('&')}&display=swap` }));
        wacht.clear();
    }, { rootMargin: '120px 0px' });
    Object.values(lijsten).forEach(l => [...l.children].forEach(o => waarnemer.observe(o)));

    const werkFilterBij = () => {
        const term = zoek.value.trim().toLowerCase();
        for (const l of Object.values(lijsten)) for (const o of l.children)
            o.hidden = (filter && o.dataset.soort !== filter) || (term && !o.dataset.naam.toLowerCase().includes(term));
        kaart.querySelectorAll('[data-lk-filter]').forEach(k => k.setAttribute('aria-pressed', k.dataset.lkFilter === filter));
        // Handgeschreven letters zijn er niet voor de tekst
        kaart.querySelector('[data-lk-filter="cursive"]').hidden = rol === 'tekst';
        kaart.querySelector('[data-lk-leeg]').hidden = zichtbaar(lijsten[rol]).length > 0;
        zetTabstop(lijsten[rol]);
    };
    // Eén tabstop per lijst: de gekozen letter, of anders de eerste die te zien is
    const zetTabstop = l => {
        const doel = l.querySelector('[aria-selected="true"]:not([hidden])') ?? zichtbaar(l)[0];
        [...l.children].forEach(o => o.tabIndex = o === doel ? 0 : -1);
    };
    const toonTab = nieuw => {
        rol = nieuw;
        kaart.querySelectorAll('[data-lk-tab]').forEach(t => {
            const aan = t.dataset.lkTab === rol;
            t.setAttribute('aria-selected', aan);
            t.tabIndex = aan ? 0 : -1;
            document.getElementById(t.getAttribute('aria-controls')).hidden = !aan;
        });
        if (filter === 'cursive' && rol === 'tekst') filter = '';
        werkFilterBij();
        lijsten[rol].querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    };

    kaart.addEventListener('click', e => {
        const tab = e.target.closest('[data-lk-tab]'), f = e.target.closest('[data-lk-filter]'), optie = e.target.closest('[role="option"]');
        if (tab) toonTab(tab.dataset.lkTab);
        else if (f) { filter = f.dataset.lkFilter; werkFilterBij(); }
        else if (optie) { optie.focus(); kies(optie.closest('[data-eigenfont]').dataset.eigenfont, optie.dataset.naam); }
    });
    zoek.addEventListener('input', werkFilterBij);
    kaart.addEventListener('keydown', e => {
        const tab = e.target.closest('[data-lk-tab]');
        if (tab && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            toonTab(rol === 'kop' ? 'tekst' : 'kop');
            kaart.querySelector(`[data-lk-tab="${rol}"]`).focus();
            return;
        }
        const optie = e.target.closest('[role="option"]');
        if (!optie) return;
        const opties = zichtbaar(optie.parentElement), i = opties.indexOf(optie);
        const naar = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: opties.length - 1, PageDown: i + 8, PageUp: i - 8 }[e.key];
        if (naar === undefined) {
            if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); optie.click(); }
            return;
        }
        e.preventDefault();
        const doel = opties[Math.max(0, Math.min(opties.length - 1, naar))];
        doel.focus();
        doel.scrollIntoView({ block: 'nearest' });
        kies(optie.parentElement.dataset.eigenfont, doel.dataset.naam);   // kiezen volgt de focus, zoals bij een keuzelijst
    });

    // Laat zien wat nu geldt (vanuit werkEigenBij)
    return (kop, tekst) => {
        for (const [r, naam] of [['kop', kop], ['tekst', tekst]]) {
            const l = lijsten[r];
            for (const o of l.children) o.setAttribute('aria-selected', o.dataset.naam === naam);
            const nu = kaart.querySelector(`[data-lk-nu="${r}"]`);
            nu.textContent = naam;
            nu.style.fontFamily = letterStapel(naam);
            zetTabstop(l);
        }
    };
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

// Het venster laadt de echte homepagina; die past de bewaarde stijlkeuze zelf toe (script.js)
function volgKijker(doc, venster, veld, meld) {
    // De tijden zoals ze op deze pagina gelden (uit site.md of styles.css); het venster toont dezelfde site
    const f = Number(veld('factor').value);
    const uit = vormNu('invagen') === 'uit';
    const duur = seconden(css('--reveal-duration'));
    const stap = seconden(css('--reveal-stagger'));
    meld(uit ? 'Invagen staat uit: alles staat er meteen' : `Per blok ${duur}s, ${stap}s tussen twee blokken (hier ${f}× trager)`);
    const regels = [];
    if (!uit) {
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
        blok('kleur', '1 · Kleur', 'Twaalf paletten', 'Elk palet heeft dezelfde zes rollen: licht, zacht, donker, primair, secundair en accent. Daardoor past elk palet op elke pagina. Klik op <b>Kies</b> om het meteen te zien, of maak hieronder je eigen palet.',
            `<div class="sk-raster sk-r-palet">${PALETTEN.map(paletKaart).join('')}</div>${eigenPaletKaart()}`),
        blok('letters', '2 · Letters', 'Veertien lettercombinaties', 'Een letter met karakter voor de koppen en een rustige letter voor de lopende tekst. Allemaal gratis, en geladen zonder cookies. Liever zelf combineren? Dat kan onder de voorbeelden.',
            `<div class="sk-raster sk-r-font">${FONTS.map(fontKaart).join('')}</div>${eigenFontKaart()}`),
        blok('vorm', '3 · Vorm', 'Hoeken, ruimte en beweging', 'Kleine knoppen met groot effect. In het venster hieronder zie je de homepagina in alles wat je tot nu toe hebt gekozen.',
            `<div class="sk-vormen">${Object.keys(SEGMENTEN).map(vormKeuze).join('')}</div>${maakKijker()}`),
        blok('samenvatting', '4 · Samen', 'Jouw keuze', 'Dit is wat je hebt gekozen. Kopieer het, of stuur het direct per mail. Met de link ziet de ontvanger deze pagina precies zoals jij hem nu ziet.',
            `<div class="sk-samenvatting kaart"><pre data-samenvatting></pre>
             <label class="sk-veld"><span>Opmerkingen (wat vind je mooi, wat juist niet?)</span><textarea data-notitie placeholder="Bijvoorbeeld: palet Bosrijk, maar dan met wat meer geel…"></textarea></label>
             <p class="knoppen"><button type="button" class="knop" data-actie="kopieer">Kopieer mijn keuze</button><button type="button" class="knop" data-actie="link">Kopieer de link</button><a class="knop" data-actie="mail" href="#">Mail mijn keuze</a><button type="button" class="knop" data-actie="herstel">Begin opnieuw</button></p>
             <p class="sk-melding" data-melding aria-live="polite"></p></div>`),
    ].join('');

    const kijker = plek.querySelector('.sk-kijker');
    new IntersectionObserver(([item], waarnemer) => {
        if (item.isIntersecting) { waarnemer.disconnect(); speelKijker(kijker); }
    }).observe(kijker);
    kijker.addEventListener('change', e => e.target.matches('select, input') && speelKijker(kijker));
    plek.querySelector('[data-notitie]').addEventListener('input', e => { st.notitie = e.target.value; bewaar(); werkSamenvattingBij(); });

    // Eigen palet: een kleur die je zelf typt of kiest, zet die rol meteen vast
    const zetKleur = (rol, waarde) => {
        const hex = ('#' + waarde.replace(/^#/, '')).toUpperCase();
        if (!/^#[0-9A-F]{6}$/.test(hex)) return false;
        zorgVoorEigen();
        st.eigen.k[rol] = hex;
        st.eigen.slot[rol] = true;
        st.palet = 'eigen';
        verander();
        return true;
    };
    plek.addEventListener('input', e => {
        if (e.target.matches('[data-kleur]')) zetKleur(e.target.dataset.kleur, e.target.value);
        else if (e.target.matches('[data-hex]') && /^#?[0-9A-F]{6}$/i.test(e.target.value.trim())) zetKleur(e.target.dataset.hex, e.target.value.trim());
    });
    plek.addEventListener('change', e => {
        if (e.target.matches('[data-hex]')) { zetKleur(e.target.dataset.hex, e.target.value.trim()) || werkBij(); }   // ongeldig: oude waarde terug
        else if (e.target.matches('[data-harmonie]')) { zorgVoorEigen(); st.eigen.harmonie = e.target.value; genereer(); }
    });
    // Eigen letters: de andere rol houdt wat nu geldt (of de eerste tekstletter, als die niet in de lijst staat)
    toonEigenLetters = maakLetterkiezer(plek.querySelector('#eigen-letters'), (rol, naam) => {
        const nu = lettersNu();
        const keuze = { kop: fontInfo(nu.kop) ? nu.kop : naam, tekst: fontInfo(nu.tekst)?.[2] ? nu.tekst : FONTLIJST.find(f => f[2])[0], [rol]: naam };
        if (st.font === 'eigen' && st.eigenFont.kop === keuze.kop && st.eigenFont.tekst === keuze.tekst) return;
        st.eigenFont = keuze;
        st.font = 'eigen';
        laadFonts([eigenFont()]);
        verander();
    });
    // De spatiebalk genereert, zoals op Coolors; alleen als het eigen palet in beeld is
    const eigenKaart = plek.querySelector('#eigen-palet');
    new IntersectionObserver(([item]) => { eigenKaart.inBeeld = item.isIntersecting; }).observe(eigenKaart);
    document.addEventListener('keydown', e => {
        if (e.code !== 'Space' || e.defaultPrevented || !eigenKaart.inBeeld || e.target.closest('input, textarea, select, button, a, [contenteditable]')) return;
        e.preventDefault();
        genereer();
    });
    plek.addEventListener('click', e => {
        const actie = e.target.closest('[data-actie]')?.dataset.actie;
        if (!actie || actie === 'mail') return;   // mail is een gewone link; werkSamenvattingBij zet het adres
        if (actie === 'herstel') {
            const { notitie } = st;   // opmerkingen blijven staan
            st = { ...kopie(STANDAARD), notitie };   // het eigen palet begint daarna weer bij site.md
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
    const regels = [
        `Palet: ${p?.naam ?? 'eigen kleuren uit site.md'}`,
        `Letters: ${f ? `${f.naam} (${f.kop} + ${f.tekst})` : 'eigen letters uit site.md'}`,
        `Vorm: achtergrond ${st.basis} · hoeken ${vormNu('hoeken') || 'eigen maat'} · ruimte ${vormNu('ruimte') || 'eigen maat'} · invagen ${vormNu('invagen')}`,
    ];
    if (compleet && st.notitie.trim()) regels.push('', `Opmerkingen: ${st.notitie.trim()}`);
    if (compleet) regels.push('', `Bekijk het zelf: ${deelLink()}`, '', 'Voor site.md:', ...siteMd());
    return regels.join('\n');
}

// De keuze als regels voor site.md: zo neem je hem één op één over
function siteMd() {
    const p = palet(), f = font();
    const vorm = ['hoeken', 'ruimte', 'invagen'].filter(vormNu).map(k => `${k}: ${vormNu(k)}`);   // een eigen maat staat al in site.md
    const letters = f ? [`font-koppen: ${f.kop}`, `font-tekst: ${f.tekst}`] : [];   // eigen letters en kleuren staan al in site.md
    const kleuren = p ? ['', '[kleuren]', ...Object.entries(p.k).map(([naam, waarde]) => `${naam}: ${waarde}`)] : [];
    return ['[site]', ...letters, `thema: ${st.basis}`, ...vorm, ...kleuren];
}

function werkSamenvattingBij() {
    document.querySelector('[data-samenvatting]').textContent = samenvatting(false);
    const aan = document.getElementById('stijlkiezer').dataset.mail || '';
    document.querySelector('[data-actie="mail"]').href =
        `mailto:${aan}?subject=${encodeURIComponent('Mijn stijlkeuze')}&body=${encodeURIComponent(samenvatting(true))}`;
}


/* ─── 7. Alles bijwerken na een klik ──────────────────────────────────────── */

function werkBij() {
    const nu = { palet: palet()?.id, font: font()?.id };
    document.querySelectorAll('[data-kies]').forEach(k => {
        const aan = nu[k.dataset.kies] === k.dataset.id;
        k.setAttribute('aria-pressed', aan);
        k.textContent = aan ? 'Gekozen' : 'Kies';
        k.closest('.sk-optie').classList.toggle('sk-gekozen', aan);
    });
    document.querySelectorAll('[data-vorm]').forEach(k => k.setAttribute('aria-pressed', vormNu(k.dataset.vorm) === k.dataset.id));
    werkEigenBij();
    const notitie = document.querySelector('[data-notitie]');
    if (notitie !== document.activeElement) notitie.value = st.notitie;
    werkSamenvattingBij();
}
// Het eigen palet en de eigen letters tonen wat nu geldt
function werkEigenBij() {
    zorgVoorEigen();
    const { k, slot, harmonie } = st.eigen;
    for (const rol of ROLLEN) {
        const vak = document.querySelector(`[data-vak="${rol}"]`);
        vak.style.background = k[rol];
        vak.style.color = leesbaarOp(k[rol]);
        const hex = vak.querySelector('[data-hex]');
        if (hex !== document.activeElement) hex.value = k[rol];
        vak.querySelector('[data-kleur]').value = k[rol].toLowerCase();
        const knop = vak.querySelector('[data-slot]');
        knop.setAttribute('aria-pressed', !!slot[rol]);
        knop.setAttribute('aria-label', `${slot[rol] ? 'Maak los' : 'Zet vast'}: ${rol}`);
    }
    document.querySelector('[data-harmonie]').value = harmonie;
    document.querySelector('#eigen-palet').classList.toggle('sk-gekozen', st.palet === 'eigen');
    const fouten = onleesbaar(k);
    document.querySelector('[data-waarschuwingen]').innerHTML = fouten.map(({ wat, waarde, min }) =>
        `<li>Let op: ${wat} leest slecht (contrast ${waarde.toFixed(1).replace('.', ',')}, minimaal ${String(min).replace('.', ',')}). Maak een van beide kleuren lichter of donkerder, of maak er een los.</li>`).join('');

    const { kop, tekst } = lettersNu();
    toonEigenLetters(kop, tekst);
    document.querySelectorAll('[data-demo="kop"]').forEach(el => el.style.fontFamily = letterStapel(kop));
    document.querySelectorAll('[data-demo="tekst"]').forEach(el => el.style.fontFamily = `'${tekst}', system-ui, sans-serif`);
    document.querySelector('#eigen-letters').classList.toggle('sk-gekozen', st.font === 'eigen');
}

function genereer() {
    zorgVoorEigen();
    st.eigen.k = genereerPalet(st.eigen);
    st.palet = 'eigen';
    verander();
}

const verander = () => { pasToe(); werkBij(); };

document.addEventListener('click', e => {
    const kies = e.target.closest('[data-kies]');
    const vorm = e.target.closest('[data-vorm]');
    const kijker = document.querySelector('.sk-kijker');
    if (e.target.closest('[data-afspelen]')) return speelKijker(kijker);
    if (e.target.closest('[data-genereer]')) return genereer();
    const slot = e.target.closest('[data-slot]');
    if (slot) {
        zorgVoorEigen();
        st.eigen.slot[slot.dataset.slot] = !st.eigen.slot[slot.dataset.slot];
        bewaar();
        return werkBij();
    }
    if (kies?.dataset.kies === 'palet') {
        // Een vast palet is ook het beginpunt voor het eigen palet
        st.eigen = { k: { ...PALETTEN.find(p => p.id === kies.dataset.id).k }, slot: {}, harmonie: st.eigen?.harmonie ?? 'auto' };
    }
    if (kies) st[kies.dataset.kies] = kies.dataset.id;
    else if (vorm) st[vorm.dataset.vorm] = vorm.dataset.id;
    else return;
    verander();
    if (vorm?.dataset.vorm === 'invagen') speelKijker(kijker);
});


/* ─── 8. Opstarten ────────────────────────────────────────────────────────── */

pasToe();   // kleuren en fonts meteen, nog voordat de pagina zichtbaar wordt

function start() {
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
