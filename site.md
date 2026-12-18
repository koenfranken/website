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
naam: Nubbit Slim
logo: images/logo.svg
titel: Nubbit Slim · een professionele website, zonder gedoe
beschrijving: Nubbit maakt je website snel en voor een lage prijs: weinig werk en dus voordelig, geen cookies, gratis te hosten. Handig met computers? Het sjabloon is gratis.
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
invagen-duur: 0.5
invagen-afstand: 32
invagen-na-elkaar: 0.1
font-wachttijd: 1

[kleuren]
licht: #F5F7FA
zacht: #E3E9F2
donker: #18202B
primair: #2B4C7E
secundair: #45526A
accent: #8FD3C1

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
- [Werkwijze](./#werkwijze)
- [Wat je ziet](./#onderdelen)
- [Hosting](./#hosting)
- [Zelf maken](./#zelf-maken)
- [Kies je stijl](stijl.html)
- [Laat maken](./#laten-maken){.knop}

[footer]
[rij]
[sectie thema=donker]
[html]
<p style="text-align: center; margin-inline: auto">Site gemaakt met <a href="https://slim.nubbit.nl">Nubbit Slim</a></p>
[/html]
