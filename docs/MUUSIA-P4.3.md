# Muusia 2.230 · Mistä säätimen arvo tulee?

17.12.2026 · Nodeauditoinnin V2 kohdat 16–20 · [Nodekohtainen kattavuus](node-example-coverage.json) · [Vientivertailut](p4.3-checks.json) · [Harjoitusten selaintarkisteet](../learn/controls/browser-checks.json)

## Kokeile ensin

Avaa **Help → Controls and sources** ja lataa **Which value wins?**. Siirry ruutuun 6. Gridin marginaalissa näkyy, että johdosta saatu 75 ylittää enimmäisarvon 60 mm. Avaa **Parameter sources** tai **Guide → Current settings**. Irrota johto ja seuraa, miten avainruudut ottavat marginaalin ohjauksen. Kun poistat animaation, käyttöön palaa tallennettu 10 mm.

Johdossa kulkee luku. Tässä esimerkissä Framen kiertokulman lukuarvo siirtyy sellaisenaan Gridin marginaaliksi. Kortti näyttää vastaanottavan säätimen yksikön, jos se on määritelty tai tunnistettavissa otsikosta. Muusia ei muunna astetta millimetriksi.

Learnin **Controls and sources** -sivulla on kuusi ladattavaa projektia, esikatselut, vaiheittaiset ohjeet ja kaksisivuinen PDF. Projektit toimivat paikallisesti ilman tulostinta.

| Harjoitus | Kokeile | Odotettu tulos |
|---|---|---|
| A nib and a bitmap | Vaihda Import PDF:n sivua ja tuo alkuperäinen PDF uudelleen. | Ensimmäisellä sivulla on neljä polkua. Toisella on pelkkä bittikartta. Kortti näyttää sivun koon ja selittää tyhjän vektorituloksen. |
| Start on paper two | Valitse Grid, avaa Surface Composer ja käytä Independent Content -tilaa. Jatka toiselta arkilta. | Arkeilla on 6, 12 ja 18 vaakaviivaa. Toisen arkin geometria säilyy jatkettaessa. Tavallinen piirtoalue näyttää yhden arkin varatilan. |
| A receipt in Finnish | Tallenna, avaa uudelleen ja lataa kuittitiedosto. Vertaa erilliseen Receipt ASCII -korttiin. | PÄIVÄ ja YÖ tulevat ennen kuvaa, Kiitos käynnistä! sen jälkeen. ASCII-kortti tekee kuvion merkeistä. |
| Move the paper centre | Vaihda Lathe-projektin leveys 210 millimetristä 240 millimetriin. Poista sitten Fit canvas käytöstä. | X vaihtuu 105 millimetristä 120 millimetriin. Käsin asetettu paikka palautuu kohtaan (68, 70) mm. |
| Which value wins? | Vertaa johtoa, avainruutuja ja käsin asetettua arvoa. | Ruutu 6 näyttää sekä johdosta saadun luvun että rajoitetun arvon. |
| Behind a closed panel | Muuta Slice Rasterin ensimmäisen viivoituksen väliä ja sulje Advanced slice settings. Valitse sitten ensimmäiselle rasterille Off. | Suljettu paneeli säilyttää säädön vaikutuksen. Off poistaa sen käytöstä. |

Harjoitussivulta pääsee myös [P4.1:n](MUUSIA-P4.1.md) kahteen vientiharjoitukseen. Windissä voi seurata kahden kynän painetietoja ja Echossa huoltotaukoja. Tarkista esikatselu ja vientitiedosto ennen koneajoa.

## Vanhojen projektien sijainti

**Growth, Lathe, Seismic, Solids ja Wood Rings** käyttävät Fit canvas -tilassa arkin puolikasta leveyttä ja korkeutta laskennan keskipisteenä. Piilossa olevat X- ja Y-arvot säilyvät käsisäätöä varten. Sovitus voi lisäksi muuttaa mittakaavaa tai siirtää polkuja reunojen sisään.

Vanha työ voi siksi piirtyä eri paikkaan. Jos sijoittelu oli tarkoituksella epäsymmetrinen, poista Fit canvas käytöstä ja tarkista rajat. Helpin Nature- ja Move & rotate -projekteissa käsisijoitus on valittu valmiiksi. Wood Ringsin ja Seismicin vertailutulos tarkistettiin vanhalla laskentakoodilla antamalla sille A4-vaaka-arkin keskipiste (148,5, 105) mm. Growthin ja Seismicin Learn-projektien kaikki 24 ruutua kummastakin ladattiin uudelleen selaimesta.

## Miten esimerkit tarkistetaan?

**Start here** kertoo aloitusruudun, lähteen tai tarvittavan toimenpiteen sekä valitun kortin ja lähtöportin. Kasvuesimerkit avautuvat viimeiseen ruutuun. Vanhojen Learn-tiedostojen tunnistus käyttää nimeä ja nodejen tyyppijärjestystä. Muokattu tai uudelleen nimetty vanha projekti voi siksi avautua tavallisena työnä.

| Tarkistus | Määrä | Hyväksymisehto |
|---|---:|---|
| Piirros | 668 | Ensimmäisessä ruudussa on piirtokelpoinen polku. |
| Kuvalähde | 13 | Ohjelmallinen testikuva tuottaa polkuja viimeisessä ruudussa. |
| Kasvu | 3 | Viimeisessä ruudussa on polkuja. |
| Tekstikuitti | 3 | Lähdössä on natiivi kuittiteksti. |
| Tyhjä malli | 1 | Vain nimetty Learnin pohja saa olla kokonaan ilman nodeja. |

Yhteensä 402 Help-projektia ja 286 Learn-tiedostoa. Sama projekti voi esiintyä kummassakin. Kattavuus lasketaan kerran kutakin nodeavainta ja projektia kohti. Help kattaa 226 avainta ja Learn 204. Yhteensä 254 avaimella on esimerkki ja 121 avaimelta se vielä puuttuu.

- `npm run build` tarkistaa rekisterin, korttiohjeet, näkyvyysehtojen viittaukset, esimerkkien kytkennät ja porttien oletusmäärittelyt. Dynaamiset liitännät tarkistetaan myös esimerkkien asetuksilla.
- `npm run test:p4.3` tarkistaa muun muassa arkkikoon vaihdon, arvon alkuperän, sivun tuonnin, jatketun arkin ja kuittitekstit.
- `npm run check:learn` tarkistaa rakennetun sivuston ja laskee kaikkien projektien odotetun sisällön. Kaksi rikottua testitapausta varmistaa, että väärä lähtöportti ja puuttuva piirros havaitaan.
- `node tools/validate-p43-browser.cjs` tarvitsee paikallisen Chromen ja playwright-core-kirjaston. Se kokeilee myös tallennusta ja uudelleenavausta. Verkkopyynnöt on estetty.
- Jos portit tai projektit muuttuvat tarkoituksella, tarkista muutokset ja rakenna Learn ensin. Päivitä vasta sitten kattavuustiedosto ja vanhojen projektien tunnisteet komennolla `node tools/validate-tutorials.mjs --record`. Tarkista tiedostojen erot ja aja koonti ja testit uudelleen.

Selaimessa verrattiin 91 aiempaa vientiä, mukaan lukien 252 animaatioruutua ja 30 G-kooditiedoston XY-liikkeet. Uusista harjoituksista tarkistettiin 51 SVG-kuvaa ja kuittitiedosto. Vertailu koskee tiedostoja. Fyysistä plotteria, Klipperiä tai kuittitulostinta ei käytetty. Varmista PC850-merkistön sivunumero ja ääkköset omalla tulostimella ennen tuotantoajoa.
