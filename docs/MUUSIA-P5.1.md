# Muusia 2.234 · Syvyys ja piirroksen työrajat

17.12.2026 · [Help-esimerkit](../src/limits-examples.js) · [Learn-harjoitukset](../learn/limits/build.mjs) · [Testit](../tools/validate-p51.mjs)

Avaa **Help → Drawing checks** tai Learnista **Check a drawing before export**. Kaikissa viidessä projektissa on 24 ruutua ja 210 × 160 mm:n arkki. Esimerkit toimivat ilman laiteyhteyttä. SVG Batchin kolme lehtikuviota sisältyvät projektiin.

## Mitä ilmoitus tarkoittaa?

- **Incomplete** pysäyttää kyseisen piirroksen viennin myös jatkonoden kautta. Muuta ilmoituksessa mainittua asetusta ja tarkista kuva uudelleen. Pisteiden määrä voi tarkoittaa ensimmäistä työrajan ylittävää vetoa, kopiota tai polkua. Sovellus lopettaa laskennan siihen.
- **Reduced** kertoo, montako kokonaista motiivia Shape Packing sai sijoitettua haun aikana. Voit viedä tuloksen.
- **Overflow** varoittaa SVG Batchin mittaylityksestä. Tarkista arkki ennen vientiä. Muusia ei leikkaa ylittäviä kohtia automaattisesti. Työrajan ylitys näkyy erillisenä Incomplete-virheenä.
- Tyhjä animaatioruutu on edelleen sallittu. Myös kytkemätön lähde tai lataamaton SVG-erä voi tuottaa tyhjän kuvan.

## Viisi harjoitusta

| Node ja harjoitus | Mitä kannattaa kokeilla |
|---|---|
| **Explosion** · Move strokes with pressure | Vertaa Mergen ja Explosionin lähtöjä ruuduissa 1 ja 13. Punaiset pystyviivat kulkevat Brush Z:n kautta. XY-siirto säilyttää jokaisen pisteen syvyyden. Syvyys näkyy Bed Z -G-koodissa. SVG näyttää sijainnin. |
| **Blob Rings** · Keep every ring | Kokeile Learnin tiheää asetusta 420 × 297 mm:n arkilla. Yli 120 000 pistettä ennen tyylittelyä pysäyttää kaikki kolme lähtöä yhdessä. Pienennä Size arvoon 12 mm ja tarkista myös Connectors. |
| **Shape Packing** · Count whole motifs | Katso viimeisestä ruudusta, montako kopiota mahtui. Kokeile Gridillä 60 viivaa molempiin suuntiin ja 1 mm:n resoluutiota. Nosta resoluutio 3 mm:iin ja laske Copies arvoon 12. Motiivin rajat ovat 2 000 polkua ja 12 000 pistettä, alueen 12 000 pistettä. Piirroksen 118 000 pisteeseen kuuluu myös valinnainen alueraja. Kolmen miljoonan reunatestin ylitys estää vajaan viennin. |
| **Seamless Tile** · Follow the seam | Kokeile Gridillä 60 viivaa molempiin suuntiin ja 1,5 mm:n resoluutiota. Vaihda 3 × 3 -esikatselusta Single unit -tilaan. Lähteen rajat ovat 12 000 polkua ja 120 000 pistettä. Myös yhden polun toistojen työmäärällä ja janojen leikkauksilla on miljoonan raja. Tulokseen mahtuu 118 000 pistettä. |
| **SVG Batch Layout** · Fit a sheet of leaves | Tarkista sivujen kuusi ja kolme kopiota. Nosta Cell width 70 mm:iin ja palauta 50 mm:iin. Työrajat ovat 64 tiedostoa ja 120 000 lähdepistettä. Yhdelle sivulle mahtuu 240 000 pistettä nimilappuineen ja leikkausmerkkeineen ennen tyylittelyä. Jaa työ tarvittaessa useammalle sivulle pienentämällä sarake- tai rivimäärää. |

## Tarkistukset

- `npm run test:p5.1` kattaa 16 testiä. Explosionin vertailussa kolme vaakaviivaa ja kolme Brush Z -pystyviivaa tuottavat molemmissa Merge-järjestyksissä 480 Z-liikettä. Ennen korjausta jäljelle jäi 320. Testi vertaa myös syvyysarvot ja tarkistaa reittioptimoinnin jälkeisen liikemäärän.
- Alkuperäisessä 297 × 210 mm:n Shape Packing -tapauksessa 15. kopio ylittää pisterajan. Aiemmin vientiin päätyi 14 kopiota 35 pyydetystä. Nyt sama kuva syntyy pyytämällä 14 kopiota. SVG Batchissa kuusi 40 000 pisteen kopiota mahtuu sivulle ilman lisämerkkejä. Yksi lisäpiste jokaiseen kopioon pysäyttää viennin.
- [Selainvertailu](../tools/validate-p51-browser.cjs) tarkistaa 120 SVG-ruutua sekä Seamless Tilen eston ja toipumisen. [Vanhojen esimerkkien vertailu](p51-browser-checks.json) kattaa kolme SVG-kuvaa, kaksi SVG-sivua, Explosionin 36 ja 48 ruudun viennit sekä SVG Batchin G-koodin. Vanhat opetuskäyttöön tallennetut kuvat ja projektit säilyivät.
- Katalogi, tuotantokäännös ja Learnin 50 457 tarkistusta läpäistiin. Helpissä on 424 ja Learnissa 308 projektia. Lisäksi ajettiin 54 aiempaa testiohjelmaa.

Varmistus koskee ohjelmiston tuottamaa geometriaa ja tiedostoja. Fyysinen kynänpaine, jälki ja koneajo jäävät myöhemmäksi. Muiden muunnosten XY- ja Z-sekasyötteet kuuluvat P5.2:een.
