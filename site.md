Instellingen voor de hele site. Een pagina kan elk van deze blokken zelf ook bevatten:
bij [site] en [kleuren] vervangt de pagina alleen de regels die ze zelf noemt,
bij [thema …], [menu] en [footer] het hele blok. Deze tekst (vóór de eerste markering) wordt niet getoond.

De kleuren hebben namen naar hun rol (licht, zacht, donker, primair, secundair, accent),
niet naar hun tint. Zo kun je het hele palet vervangen zonder dat er één thema hoeft te veranderen.
De stijlkiezer (stijl.html) gebruikt dezelfde zes namen.

In [site] zijn titel, font-koppen, font-tekst en thema verplicht. Zonder de andere regels geldt de standaard uit code/styles.css.
Getallen zijn pixels (maten) of seconden (tijden); een CSS-maat als 2rem of 300ms mag ook.
De stijlkiezer volgt hoeken, ruimte en invagen tot de bezoeker er zelf een kiest.

[site]
naam: Studio Lumen
logo: images/logo.svg
titel: Studio Lumen · coaching en workshops
beschrijving: Studio Lumen helpt mensen en teams helder te denken en met plezier te werken. Coaching, workshops en teamdagen.
font-koppen: Fraunces
font-tekst: Manrope
thema: licht

breedte: 1200
marge: 1.25rem
menuhoogte: 72
hoeken: rond
ruimte: normaal
ruimte-naast: normaal

invagen: aan
invagen-pagina: 0.5
invagen-duur: 0.5
invagen-afstand: 32
invagen-na-elkaar: 0.1
font-wachttijd: 1

[kleuren]
licht: #F6F4EF
zacht: #E3ECEC
donker: #14232B
primair: #1F4E5F
secundair: #2F5D5C
accent: #E9A84C

[thema licht]
achtergrond: licht
tekst: donker
koppen: donker
accent: primair
knoptekst: licht

[thema zacht]
achtergrond: zacht
tekst: donker
koppen: donker
accent: primair
knoptekst: licht

[thema donker]
achtergrond: donker
tekst: licht
koppen: licht
accent: accent
knoptekst: donker

[thema primair]
achtergrond: primair
tekst: licht
koppen: licht
accent: accent
knoptekst: donker

[thema secundair]
achtergrond: secundair
tekst: licht
koppen: licht
accent: accent
knoptekst: donker

[thema accent]
achtergrond: accent
tekst: donker
koppen: donker
accent: primair
knoptekst: licht

[menu]
- [Aanbod](./#aanbod)
- [Werkwijze](./#werkwijze)
- [Over mij](./#over-mij)
- [Bouwstenen](bouwstenen.html)
- [Kies je stijl](stijl.html)
- [Contact](./#contact){.knop}

[footer]
[rij verhouding=2:1]
[sectie thema=donker]
© 2026 **Studio Lumen** · coaching en workshops\
Voorbeeldstraat 12, 1234 AB Ergenshoven

Dit is een voorbeeldsite. Alle namen, teksten en cijfers zijn verzonnen.

[sectie thema=donker]
[Bouwstenen van dit sjabloon](bouwstenen.html)\
[Kies je eigen stijl](stijl.html)\
[Algemene voorwaarden](voorwaarden.html)
