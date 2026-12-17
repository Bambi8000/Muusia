# Muusia 2.226 · Tieteelliset ja tekniset kuviot

[Nodeauditointi](MUUSIA-NODE-AUDIT.md) · [P3.5](MUUSIA-P3.5.md) · [Help-projektit](../src/science-examples.js) · [Learn-ohjeet](../learn/science/build.mjs) · [Selainvertailut](../learn/science/browser-checks.json)

P3.6 kattaa auditin kahdeksan tieteellistä kuviota, yksitoista rakennenodea ja Asteroids-noden. Avaa **Help → Science** tai lataa muokattava projekti Learnin **Science and structures** -sivulta. Jokaisessa projektissa on 24 ruutua ja 210 × 160 mm:n arkki. Learnin esikatselussa voit vertailla ruutuja 1, 7, 13, 19 ja 24. Valitse Muusiassa node ja käynnistä animaatio. Pysäytä liike ennen yksittäisen asetuksen kokeilua.

## Kokeile ensin

1. **Reverse a gravity well** näyttää, miksi viiva kääntyy. Vertaa ruutuja 1 ja 13. Valitse toinen kaivo ja vedä **Focus gain** negatiivisesta positiiviseksi. Katso, mitkä radat karkaavat marginaalin yli ja vaihtavat kynää.
2. **Sweep a pulse train** lukee lukusarjan. Korvaa **Samples** arvoilla `0 0 1 -1 0 0.3 0`. Nosta **Gain** yli yhden. Tarkista leikkautumiskohdat ja valitse esikatselun lähdöksi **Scale**, kun haluat pelkän asteikon.
3. **Fork a tube in space** näyttää, miten putki haarautuu. Vaihda **Out**-lähdöstä **Centres**-lähtöön. Siirrä liitoskohtaa ja pyöräytä haaraa. Palaa pintakuvaan ja vertaa risteystä piiloviivojen kanssa ja ilman.

## Kentät, radat ja havainnot

| Node | Help-esimerkki | Kokeile |
|---|---|---|
| Galaxy | Wind three spiral arms | **Arm turns** antaa jokaiselle haaralle oman kierrosmäärän. Kokeile arvoa `1 0 -1`. Nosta **Core clearance** -arvoa ja seuraa, kuinka monta kynän aloitusta jää keskialueelle. |
| Gravity Cascade | Reverse a gravity well | **Well multipliers** painottaa kaivoja sijoittelujärjestyksessä. **Separate escapes** antaa piirtoalueelta poistuville radoille oman kynän. |
| Star Chart | Accumulate observations | **Observations** kasvattaa havaintojen määrää siirtämättä aiempia pisteitä. **Grid hits** laskee, kuinka monen pisteen kiekko osuu piirrettyihin ruudukkoviivoihin. |
| Asteroids | Cross the paper edge | **Turns per rock** muuttaa nopeuksia ja pyörimissuuntia. **Show crossings** merkitsee reunalla jakautuvat kappaleet. Vastakkaisten reunojen välille ei tule piirtojälkeä. |
| Nanotubes | Turn nested shells | Käännä sisäkkäisiä kuoria eri tahtiin ja erota ne kynille. Vaihda rakenteeksi **Nanotube armchair**, niin **Mark seam** näyttää sauman ylittävät sidokset. |

## Signaalit ja piirikuviot

| Node | Help-esimerkki | Kokeile |
|---|---|---|
| Random Lines | Grow a weighted fan | **Weighted** yhdistää kulmat ja painot pareittain. **Fix starts** säilyttää lähtöpisteet pituutta muutettaessa. Esikatselun suuntajakauman luokkaväli on 5°. |
| Barcode | Repeat a width score | **Width sequence** toistaa pylväiden leveydet **Unit**-arvon kerrannaisina. **Check gaps** vähentää kapeimmasta välistä kynän leveyden. Kuvio on koristeellinen. |
| Seismic | Sweep a pulse train | **Delay per row** viivästää samaa signaalia riveittäin. **Sweep** paljastaa jäljen vasemmalta oikealle. **Scale** on osa pääkuvaa, joten lähtöjen yhdistäminen piirtää asteikon kahdesti. |
| Noise | Find the stuck pixels | **Persistence** hidastaa solujen päivittymistä. **Stuck cells** pitää osan pisteistä samoilla paikoilla. Vaihda ruutua edestakaisin ja seuraa värillisiä pisteitä. Käänteisessä kuvassa ne näkyvät aukkoina. |
| Chip Die | Zoom into a chip | Valitse **Block number** ja suurenna piirrosta. **Lines** ja **Blocks** käyttävät samaa rajausta. Tarkista väyläviivojen keskivälit ja kokeile kontaktien väritystä piirtojärjestyksessä. |

## Rakenteet ja verkostot

| Node | Help-esimerkki | Kokeile |
|---|---|---|
| TV Antennas | Rock a rooftop skyline | **Wind phase** kallistaa kaikki mastot yhteisessä tahdissa. Pieni vinoneliö merkitsee pienennetyn ja suuri hylätyn paikan. |
| Cage Dipoles | Fan out the array | **Turn per row** kiertää kutakin riviä edellistä enemmän. Tarkista perspektiivissä yhteen osuvat viivat. |
| Duga Array | Separate the radar planes | Valitse **Show**-valikosta tukirakenne, antennit, syöttöjohdot tai heijastin. **Spread** avaa tasot sivuviistosta katsottaviksi. |
| Power Pole | Follow the wire sag | Valitse useita pylväitä ja muuta maaston korkeuskäyrää. Kokeile sivukuvaa kiertokulmalla 90° ja kallistuksella 0°. **Mark lows** merkitsee johtimien alimmat projisoidut näytepisteet. |
| Himmeli | Swing a straw mobile | Seuraa ylintä ripustuspistettä ruuduissa 7 ja 19. **Show knots** merkitsee lankojen päät. |
| Net | Choose the suspension points | Lisää **Pins**-listaan luku 38. Vertaa uuden ripustuspisteen molemmille puolille jääviä painumia alkuperäiseen pitkään jänneväliin. |
| Origami | Draw each crease once | **Fold order** piirtää jokaisen taitoksen kerran syntyjärjestyksessä ja vuorottelee vuori- ja laaksokyniä. **Inspect pieces** näyttää pienimmän palan pinta-alan. |
| Road Map | Grow a city from one block | Valitse kasvun lähtökortteli. **Growth** lisää paikalliskatuja etäisyyden mukaan. Vesistöt ja pääväylät säilyvät paikoillaan. |
| Scaffolding | Erect a scaffold | **Erection** rakentaa telineen kerroksittain pitäen kuvakulman paikallaan. Tarkista liitosten päällekkäiset ääriviivat. |
| Tubes | Fork a tube in space | **Fork at** valitsee haarautumiskohdan ja **Branch angle** kiertää haaraa tangenttinsa ympäri. **Pen per tube** auttaa erottamaan risteävät pinnat. |

## Kytkennät ja mittausten rajat

- **Tubes → Seismic** — Kytke **Centres** Seismicin **Series**-tuloon ja valitse **Signal → Path**. Sarja lukee polkujen Y-arvot pistejärjestyksessä. Arkin keskikohta on nolla, yläreuna +1 ja alareuna −1. Enimmäispituus on 8 192 pistettä tai lukua. Erota luvut välilyönnillä tai pilkulla ja käytä desimaalipistettä.
- **Random Lines → Net** — Kytke polut **Pins**-tuloon ja valitse **Pin top edge**. Ensimmäisten 128 polun alkupisteiden X-koordinaatit korvaavat käsin kirjoitetun listan. Reunat pysyvät kiinni. **Check mesh** etsii paikallisesti kääntyneitä silmiä näytepisteistä.
- **Road Map** tarkistaa tieosuuden molemmat päät. Keskellä osuutta oleva risteys voi yhdistää korostetun tien verkkoon. **Duga Array** poistaa vain samalla kynällä toistuvia kahden pisteen vetoja päätepisteiden perusteella. Osittain päällekkäiset segmentit voivat jäädä kuvaan.
- Kiertoarvojen lyhyt lista toistuu. Galaxyn ja Asteroidsin kokonaiskierrokset sulkevat silmukan 360 asteessa. Viimeinen toistoruutu jää yhden askeleen päähän alusta. Noise laskee muutoksen ennen näytön pyöristettyä rajausta.
- Tarkistusmerkit näkyvät valitun noden esikatselussa ja jäävät pois viennistä. Omille kynille erotetut polut kuuluvat vientiin. Kuviot ovat havainnollistavia. Origamin taitokset eivät takaa taiteltavaa mallia. Tarkista etenkin tiheät radat ja johdinvälit koevedoksella.

## Tarkistukset

- `npm run test:p3.6` vertaa 20 oletuspiirrosta versioon 2.225, tarkistaa liikkeet, kytkennät ja lisälähdöt sekä vertaa kaikkien 480 ruudun SVG-sisältöä Chromen vientien tarkistussummiin.
- P3.5-vertailussa tarkistettiin 350 aiemman Help-projektin rakenne. Kolmen Noise-projektin 72 ruutua verrattiin molempien versioiden laskennassa ja Chrome-vienneissä reittioptimointi pois käytöstä. Learnin 234 vanhaa projektitiedostoa ja 861 SVG-kuvaa säilyivät tavulleen ennallaan.
- Koko Learnin voi tarkistaa ajamalla `npm run build` ja `npm run check:learn`. Testeissä ei käytetty fyysistä plotteria.
