# Muusia 2.222 · Glitch ja muodonmuutokset

[Auditointi](MUUSIA-NODE-AUDIT.md) · [P3.1](MUUSIA-P3.1.md) · [Esimerkkiprojektit](../src/glitch-examples.js) · [Learn-ohjeet](../learn/glitch/build.mjs) · [Selainvertailu](../learn/glitch/browser-checks.json)

P3.2 laajentaa 12 muodonmuutosnodea ja leikkausryhmän Torn-nodea. Löydät esimerkit valikosta **Help → Glitch · …** ja Learnin sivulta **Tutorials → Glitch studies**. Jokaisessa projektissa on 24 animaatioruutua ja 210 × 160 mm:n paperi. Learnissa voit vertailla ruutuja 1, 7, 13, 19 ja 24 sekä ladata muokattavan projektin.

## Aloita näistä kolmesta

1. Avaa **Protect a moving window** ja valitse Glitch. Vertaa ruutuja 1 ja 13. Suojaympyrään osuvat janat säilyttävät molemmat päätepisteensä. Ympyrän läpi kulkeva veto säilyy myös silloin, kun arpa poistaisi koko vedon. Kytke **Show dropped strokes** pois nähdäksesi aukot ilman apuviivoja.
2. Avaa **Repeat a strip rhythm** ja valitse Flash Distort. Kokeile rytmiä `1 0 −1 0`. Ensimmäinen kaista siirtyy nuolen suuntaan, kolmas vastakkaiseen suuntaan ja muut pysyvät paikoillaan. Käynnistä animaatio. **Rhythm phase** siirtää rytmiä yhden kokonaisen jakson verran 360 asteessa.
3. Avaa **Open a diagonal tear**, valitse Torn ja siirry ruutuun 24. Vaihda esikatselun lähtöä vaihtoehtojen **Torn**, **Side −** ja **Side +** välillä. Sivulähdöt jakavat valmiin piirroksen suoraa keskilinjaa pitkin myös keskeneräisessä repeämässä. Leikkauskohdat jäävät avoimiksi.

## Kaikki 13 kokeilua

| Node | Help-esimerkki | Mitä kannattaa tarkkailla |
|---|---|---|
| Glitch | Protect a moving window | Suoja-alueen säde on millimetreinä ja sijainti prosentteina paperista. Suuret päällekkäiset siirrot voivat ylittää paperin reunan. |
| 3D Glitch | Delay the relief | **Depth delay** vaiheistaa liikkeen syvyyden mukaan suoraan aikajanalta. Nolla poistaa automaattisen liikkeen. **Show overlaps** näyttää värisiirron aiheuttaman kaistojen päällekkäisyyden. |
| Glitch Loom | Unpick the fabric | **Fabric** näyttää kokonaisuuden, **Warp** roikkuvat langat ja **Weft** siirretyt rivit. **Alternate gaps** lyhentää peräkkäisiä rivejä eri päistä. Hyvin lyhyt veto voi jäädä kokonaan pois. |
| Flash Distort | Repeat a strip rhythm | Rytmiin mahtuu 1–64 lukua väliltä −1…1. Desimaalierotin on piste. **Show closures** merkitsee sulkemisessa syntyvät uudet vedot. |
| Cellular Mosaic Displace | Stitch neighbouring cells | Valitse **Across** tai **Down**. Kun **Pair influence** on 100 %, naapurisolut saavat yhteisen siirtymän ja niiden välinen viiva voi jatkua katkeamatta. |
| Origami Glitch Fold | Keep the fold history | Taitoksia voi ketjuttaa kahdeksan. Nuolet näyttävät liikkuvan puolen. **Print intermediate folds** lisää välivaiheet myös vientiin. Pisteraja on 160 000 usean taitoksen ajossa. |
| Torn | Open a diagonal tear | **Progress** avaa repeämän. Kasvata pisteiden määrää harvoilla poluilla asettamalla **Detail** esimerkiksi arvoon 0,8 mm. Nolla säilyttää alkuperäiset pisteet. |
| Smear | Feather an edge | **Edge taper** lyhentää jälkeä kulmia kohti. Valitse **Free (bridge)** ja **All**, jotta voit merkitä esimerkiksi yli 30 mm pitkät sillat. |
| Magnet | Balance two poles | Käytä toisen navan koordinaatteja tai kytke piirros tuloon **Pole 2**. Ensimmäisen polun ensimmäinen piste määrää silloin sijainnin. Negatiivinen voimakkuus vetää puoleensa. |
| Tangle Zone | Unwind from the outside | **Unwind** purkaa sotkun reunoilta sisäänpäin. 100 % palauttaa lähtöpiirroksen. Risteyslaskenta sivuuttaa yhteiset päätepisteet ja päällekkäiset janat. |
| Squiggle | Synchronise stepped waves | **Rhythm** käyttää samaa lukusarjaa kuin Flash Distort. **Paper X** ja **Paper Y** tahdistavat vierekkäisiä vetoja paperin koordinaatistossa. |
| Stripe Discs | Lock the stripe phase | Lukitus vaikuttaa noden omiin raitoihin. Johdolla tuotu kuvio säilyttää oman vaiheensa. **Check tips** merkitsee lyhyet jänteet. |
| Barbed Wire | Leave corners clear | **Turn limit** harventaa koristeita tiukoissa mutkissa. **Preview reach** auttaa tarkistamaan vierekkäisten rivien välin. |

## Ennen piirtoa

- Glitch Loomin ja Tornin ensimmäinen lähtö säilyttää kokonaisen piirroksen. Kun viet osat erikseen, pidä paperikoko ja kohdistus samoina molemmilla kerroilla.
- Haamuviivat ja mittausopasteet jäävät esikatseluun. Esikatselu näyttää enintään 500 haamuviivaa nodea kohti. Tangle Zone keskeyttää laskennan yli 18 000 janan tai 1,5 miljoonan vertailun kohdalla ja ilmoittaa siitä.
- Tornin leveys on pienin näytteistä mitattu kaistan leveys. Lopulliseen valkoiseen tilaan vaikuttavat myös sillat ja siirtymät. Magnetin etäisyys perustuu polkujen pisteisiin. Tarkista kynän leveys ja liikerajat erikseen.

## Tarkistukset

Aja `npm run test:p3.2` tarkistaaksesi 13 noden oletuspiirrokset P3.1:tä vasten, uudet lähdöt ja opasteet sekä 312 SVG-ruutua selaimesta saatuja tarkistussummia vasten. Selainvertailussa reittioptimointi oli pois käytöstä. Koko Learnin tarkistus tehdään komennoilla `npm run build` ja `npm run check:learn`. Fyysistä plotteria ei käytetty testeissä.
