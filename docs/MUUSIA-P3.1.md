# Muusia 2.221 · Orgaaniset muodot

[Alkuperäinen auditointi](MUUSIA-NODE-AUDIT.md) · [P2:n tarkistusopas](MUUSIA-P2.md) · [Esimerkkien lähde](../src/organic-examples.js) · [Selainvertailu](../learn/organic/browser-checks.json)

P3.1 lisää Vector Fieldin ja laajentaa 12 nodea. Kaikki 12 opetusprojektia löytyvät Muusian Help-valikosta nimellä **Organic · …** ja Learnin **Organic motion** -sivulta. Learnissa voit tarkastella ruutuja 1, 7, 13, 19 ja 24 sekä ladata muokattavan projektin. Avaa esimerkki vasta tallennettuasi keskeneräisen työn.

## Kokeile ensin yhteistä suuntakenttää

1. Avaa **Help → Organic · Comb a vortex → Load**. Valitse Hairs. Käynnistä 24 ruudun animaatio. Pyörteen keskipiste liikkuu vaakasuunnassa.
2. Pysäytä liike. Vaihda Hairsin **Field influence %** ensin nollaan ja sitten sataan. Karvojen lähtöpisteet pysyvät samoina. Ohjauksen vaikutus näkyy niiden suunnassa.
3. Lisää **Grid Hairs**. Vedä toinen johto samasta Vector Fieldin **Vectors**-lähdöstä Grid Hairsin **Field**-tuloon. Vertaa molempien nodejen esikatselua samassa ruudussa.
4. Vaihda Vector Fieldin moodiksi **Waves**. Poista esimerkin Centre X -avainruudut ja valitse animaation parametriksi **Phase °**, väliksi 0–360 ja käyräksi **Saw**. Aalto kulkee nyt kummankin piirroksen läpi.
5. Jos piirrät vain toisen työn, valitse sen tuottava node ennen vientiä. Vector Fieldin oma vienti piirtää suuntaviivat.

Vector Field tuottaa tavallisia, suunnattuja polkuja. **Wind** antaa tasaisen suunnan, **Vortex** kiertää keskustaa, **Radial** säteilee ulospäin, **Waves** aaltoilee ja **Noise** käyttää satunnaissiementä. Voit kytkeä Field-tuloon myös oman piirroksen. Polun piirtosuunta määrää, mihin se ohjaa. Vastakkaiset suunnat voivat kumota toisensa. Ohjaus heikkenee viivojen lähellä olevan alueen ulkopuolella ja loppuu noin 18 mm:n etäisyydellä. Pelkällä Field influence -säätimellä ei ole vaikutusta ilman kytkettyä opasta.

## Kaikki 12 kokeilua

| Help-esimerkki | Valitse | Kokeile |
|---|---|---|
| Brush a figure eight | Fur | Käännä Brush-arvo negatiiviseksi ja lisää Soft tip -arvoa. Taivutus siirtyy lähemmäksi kärkeä. |
| Comb a vortex | Hairs | Aseta Check tips arvoon 1 mm. Esikatselun merkit näyttävät lähekkäisiä kärkiä, eivätkä ne tulostu. |
| Carry a wave across cells | Grid Hairs | Pienennä Field influence arvoon 40 %. Solujen oma suunta alkaa näkyä. Cell gap suojaa reunaa. |
| Bend a ribbon of smoke | Smoke | Käännä kenttää −90 asteesta −60 asteeseen. Suunta vaikuttaa ennen kameran kiertoa ja lopullista sovitusta arkille. |
| Join a root network | Root Web | Vertaa Join radius -arvoja 0 ja 1,1 mm. Vanhempaan haaraan osuva kärki liittyy siihen. Toinen kynä erottaa kasvujakson jälkipuoliskolla syntyneet haarat. |
| Feed a network | Mycelium Fill | Network määrää rungon. Nutrients kasvattaa paksuutta lähellä ohjausviivoja. Field taivuttaa säikeitä. Growth paljastaa jokaisen polun alusta lähtien. |
| Stagger the colonies | Mold | Vertaa Stagger-arvoja 0 ja 64 % ruudussa 7. Viimeisessä ruudussa molemmilla on sama lopputulos. Kokeile myös Mycelium-tilaa. |
| Collect a spore print | Spore Print | Valitse **Preview & export → Dust**. Deposit paljastaa itiöt sektoreittain. **Print** sisältää myös pölyn. |
| Space gills along a rim | Mushroom | Vertaa ruutuja 1 ja 13. Follow rim jakaa heltat kolmiulotteisen lakin reunan pituuden mukaan. Mesh-lähtö pysyy samana. |
| Breathe in sequence | Blob Rings | Nollaa Delay ja katso, miten kaikki renkaat supistuvat yhtä aikaa. Breath määrää liikkeen laajuuden. |
| Steer an ink burst | Ink Burst | Pysäytä ruutuun 7. Vertaa Direction bias -arvoja 0 ja 75 %. Suunta 0° on oikealle, 90° alas. |
| Weave two threads | Lace | Valitse Braid ja vaihda Crossing gap arvosta 0 arvoon 2,4 mm. Kaksi lankaa vuorottelee risteyskohdissa. Kokeile myös yhtä kynää. |

## Ennen piirtämistä

Esimerkkien arkki on 210 × 160 mm. Valitse ensin yksi ruutu. Tarkista paperirajat, kynäpaikat, lyhyet vedot ja todellisen kynän leveys. Hairsin tarkistus mittaa kärkiä, ei kaikkia viivojen leikkauksia. Mycelium Fillin ravinnekartta voi kasvattaa säikeet lähtökuvan rajojen ulkopuolelle. Tarkista tiheät renkaat, itiöpöly ja punoksen raot koepalalla. Esimerkkejä ei ole ajettu fyysisellä plotterilla.

## Testaus

- `npm run test:p3.1` vertaa vanhoja oletuspiirroksia, kentän toimintaa ja opetusprojektien 288 SVG-ruutua selaimessa tuotettuihin tarkistussummiin.
- `npm run build` kokoaa sovelluksen ja Learnin. Uusi sivu löytyy koonnin polusta `learn/organic/index.html`. Komento `npm run check:learn` tarkistaa myös projektitiedostot ja sivun esikatselut.
- Selainvertailussa avattiin projektit Muusiassa ja vietiin valitun viimeisen noden 24 SVG-ruutua reittioptimointi pois päältä. [Vanhan Grid Hairs + Solids -esimerkin](animation-composite/grid-hairs-solids.muusia.json) 36 ruudun ZIP säilyi tavulleen samana kuin P2:ssa.
