# Muusia 2.227 · Yhdistely ja sommittelu

[Nodeauditointi](MUUSIA-NODE-AUDIT.md) · [P3.6](MUUSIA-P3.6.md) · [Help-projektit](../src/composition-examples.js) · [Learn-ohjeet](../learn/composition/build.mjs) · [Selainvertailut](../learn/composition/browser-checks.json)

Avaa **Help → Composition** tai lataa projekti Learnin **Composition and collage** -sivulta. Jokaisessa esimerkissä on 24 ruutua ja 210 × 160 mm:n arkki. Valitse viimeinen node ja käynnistä liike. Pysäytä animaatio, kun haluat itse säätää liikkuvaa parametria. Learnissa voit verrata ruutuja 1, 7, 13, 19 ja 24.

## Kokeile ensin

1. Avaa **Split the field**. Valitse Stone ja vaihda siemenlukua. Katso Scatterista, miten uusi kivien sijoittelu jakaa pisteet kolmeen ryhmään. Irrota **Centres** ja siirrä yhtä keskusta säätimillä **Centre X** ja **Centre Y**.
2. Avaa **Cut a paper mosaic**. Vertaa ruutuja 1 ja 13. Vaihda **Paper** sahalaitaiseen **Pinking**-leikkaukseen. Palauta **Depth** nollaan ja seuraa, mitkä reunat kohdistuvat keskenään.
3. Avaa **Open the rake marks** ja valitse Zen Garden. Vaihda esikatselun ja viennin lähdöksi **Rings**. Saat pelkät kaaret esimerkiksi omalle kynälle. **Garden** sisältää myös samat kaaret, joten molempien lähtöjen piirtäminen päällekkäin voi kaksinkertaistaa niiden mustemäärän.

## Kahdeksan nodea

| Node | Help-esimerkki | Kokeile |
|---|---|---|
| Scatter | Gather a field of circles | **Pull** vetää polkuja lähemmäs keskustaa. Negatiivinen arvo työntää niitä ulos. **Swirl** kiertää polkujen sijainteja ja **Falloff** määrää vaikutuksen heikkenemisen etäisyyden kasvaessa. |
| Rect Collage | Cut a paper mosaic | **Sizes** painottaa pieniä tai suuria paloja. **Align** sovittaa palat sarakkeisiin ja riveihin. **Gutter** säilyttää välin millimetreinä, vaikka paloja pitää pienentää. |
| Zen Garden | Open the rake marks | **Arc** rajaa jokaisesta käyrästä prosenttiosuuden sen pituuden mukaan. **Arc phase** siirtää aloitusta suljetulla kehällä ympäri ja avoimella käyrällä edestakaisin. |
| Cables | Pair opposite edges | **Paired edges** kiinnittää päät vastakkaisille reunoille. Kokeile käänteistä paritusta ja siirrä kohdetta yhdellä paikalla asetuksella **Shift slots**. |
| Snarled Line | Tighten the last loop | Valitse **Pull from** ja kasvata **Cinch**-arvoa. Toinen pää pysyy paikallaan. Asetus vaikuttaa lähimpien kasautumien ympärillä. Kokeile **Clump pen → On**, niin näet myös kasautumien lukumäärän. |
| Colour Scribble | Give each gesture a pen | Valitse **By gesture**. Anna kaarille arvo `1 1 3` ja viivoitukselle `2 4`. Lukusarjat viittaavat paletin paikkoihin ja toistuvat eleittäin. **Turn gesture** kääntää vedot juuripisteidensä ympäri. |
| Radial Burst | Spin a crown of rays | Kirjoita **Sectors**-kenttään `100 25 100 25`. Profiili alkaa oikealta, etenee myötäpäivään ja muuttuu tasaisesti arvojen välillä. Nolla katkaisee säteet sisäkehälle. |
| Ripple Chain | Start a wave in stages | **Birth** kasvattaa renkaita polkua pitkin. **Source delay** porrastaa eri polkujen alkamisajat syöttöjärjestyksessä. Kaikki ketjut ovat valmiita 100 prosentissa. |

## Neljä kytkentää

| Help-esimerkki | Kytkentä | Mitä seurata |
|---|---|---|
| Split the field | Polka Dots ja Stone → Scatter | Kunkin syötepolun pisteiden keskiarvo antaa yhden vetovoimakeskuksen. Scatter käyttää enintään 64 keskusta. Lähin keskus valitaan ennen siirtoa. |
| Fold a torn grid into swatches | Grid → Torn → Rect Collage | Repeämä kulkee alkuperäisen verkon poikki. Palojen hammastus tulee vasta kollaasin leikkauksessa. Pienennä **Cut step** -arvoa, jos lyhyet hampaat tasoittuvat. |
| Release the stone halos | Stone → Zen Garden → Scatter | Kytke toinen lähtö **Rings** Scatteriin. Vertaa tulosta vaihtamalla tilalle ensimmäinen lähtö **Garden**. |
| Thread beads on cables | Cables → Ripple Chain | Vaihda johdinten paritusta ja katso, miten aaltojen kohtaamispaikat muuttuvat. Kokeile lopuksi lähteiden viiveeksi nollaa. |

## Mittaukset ja fyysinen piirto

- Tarkistusmerkit näkyvät esikatselussa ja jäävät pois viennistä. Scatter merkitsee enintään 200 ensimmäisen polun siirtymät. Hylkivä kenttä voi työntää polkuja arkin ulkopuolelle.
- Rect Collagen **Inspect area** mittaa marginaalien sisäpuolelle jäävän vapaan alan suorakulmioiden perusteella. Päällekkäinen alue lasketaan kerran. Myös tyhjä pala varaa tilaa. **Keep rest** lisää leikkauskohtien ulkopuolelle jääneen lähdekuvan.
- Zen Gardenin **Inspect comb** kertoo uloimpien piikkien todellisen välin. Ryhmän leveys on enintään 80 % uravälistä. Radial Burstin **Inspect rim** näyttää kahden lähimmän sisäkehältä alkavan säteen lähtöpisteiden etäisyyden.
- Cables ja Colour Scribble mittaavat eri johtojen tai eri kynien keskilinjojen risteyksiä ennen viivatyylin lisäämistä. Päätepisteiden kosketukset ja samaa linjaa kulkevat vedot jäävät laskennan ulkopuolelle. Raportti nimeää vilkkaimman parin. **Partial scan** tarkoittaa, että vertailuraja tuli vastaan.
- Kartan suuret vinoneliöt ilmaisevat tiheitä kohtia 5 × 5 mm:n ruuduissa. Snarled Line arvioi viivan määrää kohdistamalla jokaisen lyhyen osan pituuden sen keskipisteen ruutuun. Ripple Chain merkitsee lähes toisiaan sivuavat renkaat myös sisäkkäisillä kehillä. Kokeile raja-arvoksi oman kynän viivanleveyttä.
- Musteen leviäminen ja kynänvaihdon kohdistus riippuvat välineistä. Tee tiheimmästä kohdasta koevedos ennen koko arkin piirtämistä.

## Tarkistukset

- `npm run test:p3.7` tarkistaa kahdeksan oletuspiirrosta P3.6:n perusteella, liikkeet, kytkennät, erillisen rengaslähdön ja esikatselun vaikutuksen geometriaan. Uusien esimerkkien 288 SVG-ruutua verrataan Chromesta vietyjen tiedostojen tarkistussummiin reittioptimointi pois päältä.
- P3.6-vertailussa tarkistettiin 370 aiemman Help-projektin rakenne. Neljän aiemman Colour Scribble -projektin piirrosgeometria ja selaimesta viedyt SVG:t säilyivät ennallaan. Learnin 254 vanhaa projektitiedostoa ja 961 SVG-kuvaa vastasivat aiempia tavulleen.
- Koko Learnin voi tarkistaa komennoilla `npm run build` ja `npm run check:learn`. Fyysistä plotteria ei käytetty testeissä.
