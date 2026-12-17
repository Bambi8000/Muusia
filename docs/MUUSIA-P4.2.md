# Muusia 2.229 · Esikatselu, reititys ja ruutusarjan kuorma

17.12.2026 · Nodeauditoinnin V2 kohdat 11–15 · [Mittaukset](p4.2-benchmark.json) · [Vientivertailut](p4.2-checks.json) · [Seitsemän harjoituksen tarkisteet](../learn/performance/browser-checks.json)

## Kokeile ensin

Avaa **Help → Preview and routing** tai Learnin samanniminen osio. Jokaisessa projektissa on 24 ruutua ja 210 × 160 mm:n arkki. Harjoitukset toimivat ilman kuvatiedostoa, Klipperiä ja plotteria.

| Projekti | Tee näin | Mitä kannattaa katsoa |
|---|---|---|
| Change one layer | Pysäytä ensimmäiseen ruutuun. Vaihda Gridin vaakaviivojen määrä 11:stä seitsemään. | Mosaic pysyy ennallaan. Reused kertoo, montako tulosta käytettiin uudelleen. |
| Stop a rotating sign | Nosta Text Rollin vaakarivit 96:een ja muuta katselukulmaa nopeasti. Kokeile Cancel ja Recalculate. | Viennin pitää odottaa viimeistä asentoa. Lyhyt laskenta voi valmistua ennen kuin ehdit keskeyttää sen. |
| Keep the ridges separate | Avaa Plot Prepare. Pienennä sitten Fingerprintin Centers arvoon 1 ja Max rings arvoon 8. | Yli 600 polun ryhmän liitos jää tekemättä. Ilmoitus poistuu, kun ryhmä pienenee. |
| Lock the river history | Pysäytä River ja vaihda Travel Sortin Lock source order. | Lukittuna kynän siirtymämatka säilyy. Vertaa reititystä samassa ruudussa. |
| Compare six growth stages | Valitse Collect Frames ja vaihda ensimmäisestä portista kuudenteen. Katso myös Echoa. | Kuusi porttia näyttävät kasvuvaiheet. Echo käyttää viimeistä vaihetta ja siirtää kopioita aikajanalla. |
| Find the heaviest drawing | Valitse GIF to G-code ja paina Check all frames. Valitse sitten Contours ja toista. | Aiempi arvio poistuu. Vertaa pisteitä ja nostoja ilman varjostusta. |
| Budget a paper strip | Aja GIF to Receipt ensin 48 sarakkeella. Kokeile sitten 96 saraketta ja keskeytä tarkistus. | Lähtöasetuksilla toisessa ruudussa on 221 polkua ja 442 pistettä. Lämpötulostin ei tee fyysisiä kynännostoja. |

## Miten kuormaa luetaan?

**Animate → Check all frames** laskee valitun lähdön uudelleen koko aikajanalla. Tarkistus ei lataa tiedostoja. Se näyttää polkujen, pisteiden ja nostojen summat sekä eniten pisteitä sisältävän ruudun. Tasatilanteessa ratkaisee polkujen määrä ja sen jälkeen aikaisempi ruutu. Raskain ruutu tämän mittarin mukaan ei välttämättä vaadi eniten laskenta-aikaa.

Polut ja pisteet lasketaan piirroksesta ennen huoltokatkoja. Nosto tarkoittaa siirtymää piirrettävien vetojen välillä saman työn sisällä. Travel Stop voi jakaa vedon. Kynäkohtaisessa viennissä nostot lasketaan erikseen kullekin kynälle ja arkille. Arvio ei sisällä koneen alku- ja loppukomentoja tai kynänvaihdon liikerataa.

Collect Frames näyttää lisäksi kaikkien lähtöporttiensa yhteenlasketun geometrian ja suurimman portin. **SVG × N** käy valitun portin läpi aikajanalla. Se ei kierrä keräimen portteja. Valitse portti ennen tarkistusta. Muutokset mitätöivät vanhan arvion. **Cancel check** pysäyttää tarkistuksen ja **Cancel export** keskeyttää sarjan tiedostojen muodostamisen ruutujen välissä.

## Miten esikatselu toimii?

Mosaic, Fingerprint, Growth, Text Roll, River sekä kaksi GIF-nodea käynnistävät taustalaskennan myös ryhmässä. Uusi pyyntö keskeyttää vanhan työn. Valmis worker jää odottamaan seuraavaa muutosta. Käyttöliittymä odottaa 40 ms viimeisestä muutoksesta ennen taustatyön käynnistystä. Jos selain ei tarjoa workereita tai projektiin on rekisteröity omia nodeja, laskenta tapahtuu pääsäikeessä. Silloin yksittäistä kesken olevaa nodea ei voi keskeyttää.

[Esikatselun välimuisti](../src/preview-cache.js) kattaa nämä seitsemän nodea sekä Gridin, Differential Growthin, Attractorin ja Stipplen. Reused ja recalculated koskevat välimuistiin soveltuvia laskentoja. Tulos haetaan vain, kun noden tiedot, käytetyt parametrit, syötteet, johdot, ryhmän sidonnat, kynät ja laskentaympäristö täsmäävät. Kun ruutu vaihtuu, piirrosta ei kopioida talteen. Samassa ruudussa seuraava laskenta voi taas tallentaa sen. Uusi worker aloittaa tyhjästä.

Rajana on 24 tietuetta ja yhteensä 200 000 pistettä ja polkua. Yli 256 000 merkin avaimet, binääripuskurit ja sisäinen ruutukeräys ohittavat välimuistin. Erillinen sarjatarkistus ja ruutuvienti laskevat sisällön itsenäisesti.

## Selainvertailu

Aika millisekunteina pyynnöstä piirrosdatan saapumiseen. Kussakin solussa on mediaani / 95. prosenttipiste 30 toistosta samalla ruudulla. Taustalaskennan sarakkeissa ovat mukana tiedonsiirrot. Viimeisessä sarakkeessa node oli ryhmän sisällä.

| Node | Pääsäie | Taustalla ilman välimuistia | Taustalla, osuma | Ryhmä, osuma |
|---|---:|---:|---:|---:|
| Mosaic | 37,1 / 44,6 | 40,55 / 46,5 | 8,8 / 9,6 | 9,6 / 10,2 |
| Fingerprint | 61,1 / 65,2 | 76,75 / 87,4 | 28,8 / 30,7 | 28,05 / 30,3 |
| Growth | 74,7 / 79,4 | 75,15 / 81,4 | 2,2 / 2,5 | 2,3 / 2,8 |
| Text Roll | 40,95 / 57,6 | 46,15 / 53 | 10,9 / 12,1 | 11,3 / 11,9 |
| River | 24,65 / 32,2 | 26,3 / 40,3 | 3,9 / 4,5 | 4,3 / 5 |

Ensimmäinen pyyntö uudelle workerille vei 293–366 ms. Taustalaskennan hyöty ensimmäisellä kerralla on mahdollisuus jatkaa muokkaamista ja keskeyttää työ. Saman ruudun toistossa välimuisti nopeutti kaikkia viittä tapausta.

24 ruudun sarjassa Fingerprintin mediaani oli 76,2 ms ja ilman välimuistia 76,4 ms. Pääsäikeessä sama mittaus vei 60,05 ms. Jokainen ruudun vaihto vaatii uuden tuloksen. Suurien pistejoukkojen siirtäminen maksaa aikaa, vaikka geometria ei muuttuisi silmin havaittavasti.

### Mittauksen toistaminen

1. Aja `npm run benchmark:p4.2` ja avaa komennon tulostama paikallinen HTML-tiedosto Chromessa. Pidä välilehti aktiivisena. Vertailu käyttää tuotantokoontia, oletusparametreja, 297 × 210 mm:n arkkia, oletuskonetta ja 24 ruutua. Mittaus tehtiin Chrome 155:llä Macissa, jossa selain ilmoitti 16 loogista suoritinta.
2. [Raakatuloksissa](p4.2-benchmark.json) jokainen ajo sisältää ensimmäisen pyynnön, lämpimät toistot ja ruudut 0–23. Jonotusaika sisältää käynnistyksen ja syötteen siirron. Paluuaika sisältää kopioinnin ja viestin käsittelyyn pääsyn. Selainmittaus ei erittele pelkkää muistinkopiointia. Piirto on 891 × 630 pikselin Canvas-koe ja vienti Muusian SVG-muunnos. Mittaus ei sisällä käyttöliittymän 40 ms:n viivettä, Reactin piirtokierrosta tai levykirjoitusta. Muistiluku on pääsäikeen näytteistä havaittu JS-keon huippu, ei koko selaimen muistinkulutus.
3. Tarkiste on 55 SVG-tarkisteen yhdistelmän SHA-256. Jokaisella nodella kaikki neljä ajotapaa antoivat saman tarkisteen. [Selainkoe](../tools/validate-p42-browser.cjs) tarkistaa 20 peräkkäistä muutosta, peruutuksen ja viimeisen SVG:n erikseen. Se käyttää paikallista Chromea ja Node-ympäristöön asennettua playwright-core-kirjastoa.

## Reititys ja regressiot

- Plot Prepare jättää liitoksen väliin, kun samassa kynä- ja polkuryhmässä on karsinnan jälkeen yli 600 polkua. Yli 3 000 polun reitityslohko säilyttää järjestyksensä. Kortti erottaa liitoksen ja lajittelun ohituksen. Kynien keskinäinen järjestys määräytyy edelleen kynänumeron perusteella.
- [P4.2-testit](../tools/validate-p42.mjs) tarkistavat muun muassa 600/601 ja 3 000/3 001 polun rajat, lukituksen, kirjoitetut G0-siirtymät ja matkan sivun origosta. Koneen pysäköintikomento on rajattu mittauksen ulkopuolelle.
- Kaikkien 389 vanhan Help-esimerkin ja 273 Learn-projektin ensimmäisen lähdön polkumäärät vastasivat versiota 2.228. Kuvasyötteet, kasvavat piirrokset, tekstikuitit ja tyhjä pohja käsiteltiin erikseen. Seitsemän uuden projektin kaikki 168 SVG-ruutua verrattiin Chrome-latauksiin. Vanhoihin vertailuihin kuului myös 30 G-kooditiedoston XY-liikkeiden järjestys. Laitteita ei käytetty.
- Aja `npm run test:p4.2`, `npm run build` ja `npm run check:learn`. Valinnaisen selainkokeen komento on `node tools/validate-p42-browser.cjs`.
