# Muusia | Nodeauditointi

16.12.2026 · Työhakemisto Git-version `6f5c0df` päällä · 323 tiedostoa · 57 860 lähdekoodiriviä

**Ensimmäinen päätös koskee johdotettuja parametreja.** Frame tuottaa ensimmäisessä ruudussa arvon 0. Kun se johdetaan suoraan esimerkiksi täytön riviväliksi, laskenta voi jäädä samaan kohtaan. Aloittaisin taulukon riveistä 1–5. Ne ehkäisevät jumiutumista, tekevät kadonneen piirroksen syyn näkyväksi ja suojaavat todellista kynätyötä. Pienimmät itsenäiset korjaukset ovat rivit 7, 9 ja 10.

[TOP 30](#top-30) · [Näyttö ja toisto](#naytto) · [Arkkitehtuuri](#arkkitehtuuri) · [Koeasetelma](#koe) · [Nodekohtaiset arviot](#nodet)

| Mitä tarkistettiin | Tulos ja sen merkitys |
|---|---|
| Rekisteri ja käyttöliittymä | 323 yksilöllistä tiedostoavainta, 2 tarkoituksella piilotettua ja 2 muuta, jotka puuttuvat ryhmitellystä paletista. Lisäksi sovelluksessa on kaksi sisäistä määritelmää. |
| Laskenta | 322 onnistunutta oletuskoetta toistui samalla tuloksella. Vanha Mask kaatui, kun molemmat tulot sisälsivät polkuja. |
| Parametrit | 4 264 määrittelyä. 1 248 ehdollista, joista 727 ei ollut aktiivisia oletuksilla. Erillisissä kokeissa 1 939 onnistunutta asetuksen vaihtoa. |
| Liitännät | 311 ensimmäistä polkulähtöä säilytti polkumäärän kynäjaossa. Viisi verkkolähtöä tuotti viivoja Mesh Slice -nodella. Kaikkien kymmenen lukulähteen ensimmäiset arvot toimivat kertolaskussa. |
| Paperi ja kuormitus | Viidessä tuloksessa oli pisteitä arkin ulkopuolella. 40 tuloksessa oli yli 1 000 polkua ja 15:ssä yli 30 000 pistettä. Yhdentoista laskennan mediaani ylitti 50 ms tässä kokeessa. |

<a id="top-30"></a>
## TOP 30

Järjestys painottaa ensin työn pysähtymistä, aineiston häviämistä ja fyysisen työn virheitä, sitten vaikutuksen laajuutta, toistettavuutta ja toteutuskustannusta. **P1** kannattaa tehdä ennen siihen liittyvän työnkulun laajentamista, **P2** seuraavassa kehityskierroksessa ja **P3** rajattuna luovana kokeiluna.

Työmäärät ovat yhden Muusian tuntevan kehittäjän henkilötyöpäiviä (htp). Arvio sisältää toteutuksen, käyttöliittymän, kohdennetun regressiokokeen ja lyhyen ohjeen. Koneaikaa, laajaa laitevertailua ja tuotannossa olevien projektien käsin tarkistamista ei ole laskettu. Yhteiset muutokset ja nodekohtaiset arviot menevät päällekkäin. Niitä ei pidä summata suoraan.

| Sija | Työ ja peruste | Hyväksymiskriteeri | Taso · htp |
|---:|---|---|---|
| 1 | [Turvallinen laskenta-askel](#askel) kaikille arvolähteille, myös tiedostosta ja ryhmästä | Nolla, negatiivinen ja erittäin pieni askel eivät lukitse esikatselua. Käyttäjä näkee korjatun arvon tai virheen. | P1 · 3–5 |
| 2 | [Virheilmoitus laskentaan](#maskikoe) ja vientiin | Virheellisestä haarasta näkyy node, ruutu ja syy. Tarkoituksella tyhjä tulos pysyy sallittuna. | P1 · 2–4 |
| 3 | [Säilytä syvyys ja työjärjestys](#syvyys) | Brush Z → Move/Scale säilyttää Z:n. Muunnos, joka ei voi säilyttää työsuunnitelmaa, kertoo sen ennen vientiä. | P1 · 5–9 |
| 4 | [Tarkista työn rajat ennen konevientiä](#rajat) | Arkin ylitys näkyy erikseen. Työalueen ylitys tai ei-luku estää ajettavan tiedoston syntymisen myös ruutu- ja laattaviennissä. | P1 · 3–6 |
| 5 | [Laske tauot lopullisella reitillä](#tauot) | Pitkä yksittäinen veto käsitellään valitun jakotavan mukaisesti. Järjestely ja kynävaihto eivät siirrä huoltoa väärälle vedolle. | P1 · 3–5 |
| 6 | [Suojaa suljettu polku yksinkertaistuksessa](#silmukat) | Toistetun alkupisteen sisältävä neliö säilyttää neljä kulmaansa. Yksikään koeaineiston ehjä silmukka ei muutu kahdeksi pisteeksi. | P1 · 2–4 |
| 7 | [Palauta vanha Mask](#maskikoe) | Sisä- ja ulkopuoli toimivat myös sisäkkäisillä renkailla. Vanha tiedosto aukeaa alkuperäisellä tulkinnalla. | P1 · 0,5–1 |
| 8 | [Poista tyylin hiljainen katkeaminen](#tyylikoe) | 3 m testiviivan loppuun asti tulee pisteitä tai käyttäjä saa täsmällisen keskeytyssyyn. | P1 · 2–4 |
| 9 | [Palauta Occlude ja Ripple ryhmiin](#rekisteri) | Aakkoslista ja ryhmät löytävät samat 321 näkyvää sisäänrakennettua tiedostonodea. | P1 · 0,5–1 |
| 10 | [Näytä vaikuttavat säätimet](#nakymat) | Landolt C näyttää viivavälin. Ryhmävalitsin saa edelleen piilottaa muiden välilehtien asetukset. | P1 · 0,5–1 |
| 11 | [Erota liitinmäärä ja animoitava arvo](#portit) | Fan, Split ja Collect Frames palauttavat aina näytetyn määrän lähtöjä. Vanhat johdot käsitellään näkyvästi. | P1 · 2–4 |
| 12 | [Yhtenäistä neulaprofiilin rajat](#syvyys) | Needle Punch ja Needle Test näyttävät saman profiilirajan. Virhe näkyy jo ennen vientipainiketta. | P1 · 1–2 |
| 13 | [Yhteinen leikkaus ja saumojen käsittely](#leikkaus) | Sama suorakaide tuottaa Cropissa ja koepalassa samat rajapisteet koordinaattisiirron jälkeen, myös Z:llä. | P1 · 4–7 |
| 14 | [Tee työmäärärajoista näkyviä](#budjetti) | Näytä pyydetty ja toteutunut määrä, myös jos viimeinen kerros tai kirjain jäi pois. | P1 · 3–6 |
| 15 | [Varmista lukutuloksen kelvollisuus](#portit) | Math ilmoittaa virheellisen potenssin. Alavirtaan ei ilmesty huomaamatta paikallinen oletusarvo. | P1 · 1–2 |
| 16 | [Tunnista erityistulokset](#syvyys) | Tekstikuitin yhdistäminen polkuihin ei hävitä sisältöä hiljaa. Leiman ja neulan työjärjestys tarkistetaan haaroittamisen jälkeen. | P1 · 3–6 |
| 17 | [Tee kynän tunnisteesta pysyvä](#kynat) | Uudelleennimeäminen ja samannimiset kynät eivät muuta tallennetun esikatselun kohdetta. | P1 · 1–3 |
| 18 | [Laske vain tarvittavat haarat](#graafi) | Kuuden ruudun kerääminen ei suorita riippumatonta raskasta generaattoria kuutta ylimääräistä kertaa. | P2 · 4–7 |
| 19 | [Indeksoi johdot ja ryhmäsidokset](#graafi) | Haku tehdään kerran tasoa kohti. Vertailuprojektissa kaikkien porttien tulokset säilyvät. | P2 · 2–3 |
| 20 | [Yhtenäistä reititys kynittäin](#tauot) | Näytetty siirtymämatka vastaa vientijärjestystä. Yli 3 000 polun varatila ilmoitetaan. | P2 · 4–7 |
| 21 | [Lisää piirrettävyyden mittarit](#rajat) | Arvio erittelee kynäkohtaisesti nostot, pisimmän vedon, lyhyet jäljet, siirtymät ja arvioidun ajan. | P2 · 3–5 |
| 22 | [Rekisterin ja korttiohjeiden tarkastus](#rekisteri) | Sama avain kahdessa moduulissa, tuntematon ryhmä ja puuttuva korttiohje jäävät kiinni ennen julkaisua. | P2 · 2–3 |
| 23 | [Vakiokokeet ketjuille](#koe) | Avoin, suljettu, tyhjä, monikynäinen ja syvyyttä sisältävä syöte sekä vanhat projektit ajetaan erikseen. | P2 · 3–5 |
| 24 | [Ruutukello ja silmukan tarkistus](#kello) | Käyttäjä näkee päätepisteellisen ajan, toistuvan vaiheen ja ensimmäisen ruudun välisen eron. | P2 · 2–4 |
| 25 | [Tallenna reaaliaikainen ohjaus](#kello) | Saman Ctrl-oton vienti kahdesti tuottaa samat ruudut ilman ohjainta. | P2 · 4–7 |
| 26 | [Peruuta vanhentunut raskas laskenta](#graafi) | Nopean säädön viimeinen tulos jää näkyviin. Keskeytetystä arviosta ei voi viedä puolikasta piirrosta. | P2 · 6–12 |
| 27 | [Yhteiset kuvamuunnokset](#kirjastot) | Trace Image ja Imagen vastaava tila läpäisevät vanhojen kynnysarvojen vertailun. Kuvan koko ja lähde näkyvät. | P2 · 3–6 |
| 28 | [Yhtenäinen 3D-verkon tarkistus](#kirjastot) | Kaikista viidestä verkkolähdöstä saa leikkauksen. Virheellinen pinta kertoo hylkäyssyyn. | P2 · 3–6 |
| 29 | [Avaa Type Studio -reseptit](#kirjastot) | Yksi avattu kirjaimisto ja yksi täyttöketju antavat samat polut kuin yhdistelmänode. | P2 · 5–9 |
| 30 | [Kytke koekortti kynäprofiiliin](#kynat) | Samalla kortilla voi vertailla sävyä, minimiväliä ja kohdistusta. Käyttäjä valitsee mitatut arvot seuraavaan työhön. | P2 · 3–6 |

<a id="naytto"></a>
## Havainnot ja toisto

**Koe** tarkoittaa paikallisesti havaittua tulosta. **Koodi** tarkoittaa toteutuksesta johdettua havaintoa. Käyttöliittymän näkymät pääteltiin suodatusehdoista. Ehdotukset ja hyväksymiskriteerit kuvaavat tavoitetta. Kaikki linkit kohdistuvat tarkastettuun työhakemistoon. Pelkkä Git-versio ei sisällä kaikkia tarkastettuja tiedostoja.

<a id="askel"></a>
### Nolla voi pysäyttää ensimmäisen ruudun

[Kytketyn arvon käsittely](../src/App.jsx#L326) hyväksyy äärellisen luvun. Liukusäätimen alaraja ei päde johdossa. [Frame](../src/defs/nodes/frame.js#L14) palauttaa ensimmäisessä ruudussa nollan. Riski koskee myös käsin luotua arvoa, ryhmätuloa ja ladattua projektia.

| Kohde | Koe tai koodista seuraava tilanne |
|---|---|
| [Hatch Fill](../src/defs/nodes/hatch.js#L86) | Suljettu kolmio, spacing = 0. Kolmen peräkkäisen kierroksen y pysyi arvossa 107,475. |
| [Image](../src/defs/nodes/image.js#L541) | Scanline wave, 4 × 4 harmaakuva, cell = 0. Kolme peräkkäistä riviä alkoivat kohdasta y = 12. Contours-haara rajoittaa saman parametrin erikseen. |
| [Subway Map](../src/defs/nodes/subway.js#L196) | Stations päällä ja statEvery = 0. Sijainti segmentillä pysyi nollassa kolmella kierroksella. Polkujen pistekatto ei itsessään lopeta sijoittelua. |
| [Fresnel Lens](../src/defs/nodes/fresnel.js#L22) | Circular ja zoneW = 0. Myös [apukuvan](../src/App.jsx#L2619) kehäsäde jäi nollaan. |
| [Grid](../src/defs/nodes/grid.js#L18) ja [Concrete](../src/defs/nodes/concrete.js#L192) | Koodissa positiivinen pituus ja res = 0 antavat äärettömän jakomäärän. Concrete voi ohittaa kokojen normalisoinnin liikkeettömässä tilassa ja käyttää [nollan pituista riviaskelta](../src/defs/nodes/concrete.js#L117). |

Neljä ensimmäistä mitattiin muistissa olevalla versiolla, johon lisättiin silmukan laskuri ja keskeytys ennen neljättä kierrosta. Sovelluksen tiedostoja ei muokattu. Toista rajatussa testissä. Tarkista positiivinen vähimmäisaskel ja enimmäistyö ennen silmukkaa. Säilytä tarkoituksella laajennettavat liukusäädinalueet ja suunnallisten parametrien negatiiviset arvot. Lisää sekä laskennalle että apukuville sama tarkistus.

<a id="maskikoe"></a>
### Vanha projekti voi näyttää tyhjältä

**Koe.** [Mask](../src/defs/nodes/mask.js#L18) toimii läpivientinä tyhjällä maskilla. Anna molempiin tuloihin polkuja, niin suora kutsu tuottaa `ReferenceError: pointInMask is not defined`. Myös erillinen määrittelemättömien nimien tarkistus löysi saman viittauksen. [Appin paikallinen funktio](../src/App.jsx#L62) ei kuulu tiedostomoduulin näkyvyysalueeseen. Sovelluksen [catch-haara](../src/App.jsx#L389) palautti kokeessa tyhjän polkulistan.

Siirrä vanha parillisuustesti jaettuun moduuliin. Testaa erityisesti kaksi sisäkkäistä rengasta. Containerin Wired region käyttää suljettujen alueiden unionia ja eri näyteväliä. Suora automaattinen vaihto voi täyttää aukon. Raportoi erikseen syötteen puuttuminen, kelvollinen tyhjä tulos, laskentavirhe ja [sykli](../src/App.jsx#L323). Merkitse riippuvaiset viennit epäonnistuneiksi ja jätä muiden haarojen esikatselu käyttöön.

<a id="portit"></a>
### Portit ja lukusignaalit

**Koe sovelluksen evalLevel-funktiolla.** Value = 5 kytkettiin `p:count`-tuloon. [Fan](../src/defs/nodes/fan.js#L7) palautti viisi arvoa (3, 5, 7, 9, 11), vaikka tallennettu lähtömäärittely antoi kolme porttia. [Collect Frames](../src/defs/nodes/collect_frames.js#L39) sai yhdistetyksi arvoksi 5 mutta antoi kuusi lähtöä. [Moottori](../src/App.jsx#L322) määrittää portit tallennetusta nodesta ennen johdotettujen arvojen yhdistämistä. Myös Merge, Split, Sheets, Frame Split ja Ctrl tarvitsevat kokeen liitinmäärän muuttumisesta. Säilytä tallennusavaimet ja tarjoa erillinen aktiivisten lähtöjen määrä, jos vaihtelua tarvitaan kesken animaation.

**Koe.** [Math](../src/defs/nodes/matem.js#L11) tuotti syötteillä −1 ja 0,5 potenssista NaN:n. Jakaminen ja jakojäännös nollalla palauttavat nollan. Ei-äärellinen arvo jää parametrikytkennässä huomiotta, jolloin paikallinen arvo voi näkyä tuloksessa. Näytä nämä erillisinä tiloina. [Switch](../src/defs/nodes/switch.js#L12) puolestaan poistaa tyhjät vaihtoehdot ennen indeksointia. Kun B tyhjenee, valinta 1 voi näyttää C:n. Säilytä aiempi toiminta vanhoille projekteille ja lisää kiinteiden paikkojen tila.

<a id="tyylikoe"></a>
### Pitkä jälki voi loppua kesken

**Koe.** Anna [applyStyle](../src/defs/helpers.js#L75)-funktiolle yksi avoin jana (0,0)–(3000,0), tyyli `kind=style`, `mode=Dots`, `gap=0.3`, `vary=0`. Pistevedon pituus on 0,14 mm. 5 000 jakson jälkeen viimeinen veto päättyi x = 2 199,70 mm. Noin 800 mm jäi ilman pisteitä. Myös artefaktin metadata voi vaihtua, sillä uudet vedot sisältävät vain pisteet, sulkeuman ja kynän. Nykyinen haku palaa jokaisella jaksolla polun alkuun. Jatka edellisestä sijainnista, laske odotettu jaksomäärä ja käsittele pitkät polut osissa vaiheen katkeamatta.

<a id="leikkaus"></a>
### Geometrian yhteiset rajatapaukset

**Koe.** [resample](../src/defs/helpers.js#L55) palautti suljetun 1 × 1 mm neliön askeleella 1 viitenä pisteenä, viimeinen sama kuin ensimmäinen. Kun myös closed on tosi, vienti voi lisätä nollasiirtymän. [Trim/Extend](../src/defs/nodes/trimext.js#L28) siirsi 10 mm janan alkua 0,50 mm pyynnöllä −0,25 mm. Ratkaise päätepiste kumulatiivisesta kaaripituudesta.

**Koodi.** [Crop](../src/defs/nodes/crop.js#L34) ja [Container](../src/defs/nodes/container.js) etsivät ylityksen näytteiden tilan vaihtuessa. Molempien näytteiden jäädessä ulkopuolelle lyhyt kulman leikkaus voi jäädä huomaamatta. [Koepalan leikkaus](../src/preview-crop.js#L22) käsittelee segmentit ja interpoloi lisäkoordinaatit. Erota tästä yhteinen suorakaideleikkaus. Testaa myös tangentti, silmukan sauma ja kokonaan alueen sisälle jäävä monikulmio. Nollapituisia XY-jälkiä ei voi poistaa yleissäännöllä, koska neula käyttää niitä.

<a id="silmukat"></a>
### Simplify voi poistaa kokonaisen silmukan

**Koe.** Syötä [Simplifylle](../src/defs/nodes/simplify.js#L11) suljettu polku, jonka pisteet ovat (0,0), (10,0), (10,10), (0,10), (0,0). Oletustoleranssilla 0,2 mm tulokseen jäi vain (0,0) kahdesti. Laskenta käyttää ensimmäisen ja viimeisen pisteen välistä suoraa. Kun päät ovat samat, poikkeaman osoittaja on kaikilla pisteillä nolla. Pelkkä jakajan alaraja ei ratkaise tilannetta.

Ajoin kaikkien 311 onnistuneen polkulähdön ensimmäisen tuloksen erikseen Simplify- ja Carve-nodeille. Simplify vähensi pisteitä 218 tapauksessa. **12 lähteen yhteensä 121 suljettua polkua kutistui vähintään kolmesta pisteestä kahteen.** Eniten näitä oli Cracked Paintissa (34), Blob Ringsissä (29) ja Glyph Halftonessa (16). Pieni yksityiskohta voi aidosti olla toleranssia pienempi. Testi tunnistaa virheellisen suljetun polun, ei osoita kaikille samaa syytä. Fish tuotti jo lähtötilanteessa 25 ja Whale 53 alle kolmen pisteen suljettua polkua. Niitä ei laskettu 121 tapaukseen.

Poista ensin toistuva loppupiste, jaa rengas kahdeksi kaareksi kaukana toisistaan olevista pisteistä ja säilytä vähintään kolme eri kärkeä tai ilmoita poistosta. Kokeile samaa neliötä myös eri aloituskulmista. Varmista reiän pinta-ala ja suunta ennen Hatch Fill -jatkoa.

<a id="syvyys"></a>
### Sama polkuliitin välittää erilaisia töitä

**Koe.** Grid → [Brush Z](../src/defs/nodes/brush_z.js#L79) → [Move/Scale](../src/defs/nodes/move_scale.js) muutti ensimmäisen pisteen muodosta `[15,15,0]` muotoon `[15,15]`. Erillisessä tasasyvyyskokeessa myös Align, Rotate, Smooth ja Crop menettivät 0,4:n lisäkoordinaatin molemmista testipoluista. Reverse, Set Pen ja Merge säilyttivät sen tässä kokeessa. Koko tuloksen työohjeet ja yksittäisen pisteen Z ovat eri asioita.

**Koe vaihtelevalla syvyydellä.** Kahdesta koepolusta syntyi Brush Z:llä 657 pistettä. Simplify jätti niistä yhdeksän, vaikka XY-pituus säilyi. Syvyysmaksimi muuttui 1,275:stä noin 1,254 millimetriin. [Carve](../src/defs/nodes/carve.js#L25) säilytti koko polun oletusajossa tasasyvyyden, mutta välillä 0–0,5 yksikään 331 pisteestä ei sisältänyt Z:aa. Samalla asetuksella Needle Punchin 219 ja Needle Testin 500 pistoa katosivat, koska XY-pituus on nolla. Sijoita työkalun syvyysvaihe viimeiseksi kunnes jatkonode ilmoittaa tukevansa sitä.

| Työlaji | Nykyinen sopimus ja ehdotettu tarkistus |
|---|---|
| Viiva ja sivellin | [G-koodi](../src/App.jsx#L1051) lukee kolmannen koordinaatin. XY-siirrossa säilytä lisäarvot, välipisteessä interpoloi ja uuden kuvion luomisessa ilmoita menetys. |
| Neula | [Profiilitarkistus](../src/machine.js#L78) vaatii paikallaan pysyvän piston, yhden kerroksen ja syvyyden yli 0 ja enintään 2 mm. [Needle Punch](../src/defs/nodes/needlepunch.js#L20) sallii 6 mm ja [Needle Test](../src/defs/nodes/needletest.js) 2 mm. Yhtenäistä käyttöliittymä ja tarkista työ myös toiseen profiiliin vaihdettaessa. |
| Leima | [Suunnittelu](../src/ink-decay-planner.js#L259), [ajan arvio](../src/ink-decay-stats.js#L79), [mittausprofiili](../src/ink-decay-profile.js#L100) ja [vientivalidointi](../src/ink-decay-export.js#L20) ovat jo erillisiä. Säilytä nykyinen [muokkausten mitätöinti](../src/App.jsx#L392). Näytä missä kohdassa uusi suunnittelu tarvitaan. |
| Kuitti | [Receipt ASCII](../src/defs/nodes/receiptascii.js#L57) palauttaa tekstin ja tyhjän polkulistan. [Yksittäisvienti](../src/App.jsx#L2786) osaa ESC/POS-muodon ja sarjavienti on estetty natiivitekstiltä. Merge kopioi vain polut. Merkitse tyyppi liittimeen ja tarjoa erillinen vektorointi. |

<a id="tauot"></a>
### Reitin järjestys ja huolto

**Koe.** Oletusasetuksilla [Attractor](../src/defs/nodes/attractor.js#L25) tuotti Clifford-tilassa yhden noin 891,76 m pituisen murtoviivan. [Travel Stop](../src/defs/nodes/travelstop.js#L22) 2 000 mm asetuksella lisäsi nolla taukoa. Dashes tuotti 7 999 polkua ja kolme taukoa. Koodin MAXD = 6 000 ei ole tiukka yläraja, sillä askel pyöristetään alaspäin. Tämä on hyvä testi myös pisteviivalle ja reititykselle.

**Koodi.** Tauko lisätään ennen polkua vain jos matkaa on kertynyt jo aiemmin. [Vientireititys](../src/App.jsx#L109) etsii lähimmän polun koko joukosta ja [G-koodi](../src/App.jsx#L1033) ryhmittelee sen jälkeen kynittäin. Järjestys voi muuttua vaikka reittioptimointi olisi pois. [Travel Sort](../src/defs/nodes/travelsort.js#L37) taas ohittaa yli 3 000 polun ryhmän lajittelun. Molempien lähimmän naapurin haut voivat tehdä neliöllisen määrän vertailuja.

Suositeltu järjestys on työtyypin tarkistus → arkki ja rajaus → kynäryhmät → järjestykseltään vapaat osat → reititys → tauot → lopullinen tarkastus. Säilytä lukitut jaksot. Tarjoa pitkälle vedolle katkaisu kaaripituuden kohdalla tai ilmoitettu ylitys. Tarkista myös jatkuvan vedon kastelu ja huolto, jotka [tarkistetaan ennen polkua](../src/App.jsx#L1054).

<a id="rajat"></a>
### Paperi, kone ja työaika

Kokeen arkin ulkopuolisia pisteitä löytyi seuraavasti. Zigzag 91, Copy to Points 69, Loom 22, Symmetry 2 ja Explosion 1. Tämä on **havainto käytetyllä syötteellä**. Paperin yli jatkuva kuvio voi olla haluttu. Koneen työalue riippuu lisäksi profiilista, origosta ja Y-käännöstä. Näytä paperin leikkaus, piirrettävä keskilinja ja kärjen ulottuma erillisinä.

[Tavallisen viennin tarkistus](../src/App.jsx#L1095) etsii tekstistä G0–G3-liikkeiden X- ja Y-arvoja. Ylityksessä tavalliseen työhön lisätään varoitus ja M117, mutta liikkeet jäävät tiedostoon. Neulatyö pysähtyy tarkistukseen. Tarkista generoitu geometria ensin numeerisesti, sitten konekoordinaateissa. Tekstihaku ei yksin mallinna suhteellisia komentoja, kaaren sisäisiä ääriarvoja tai makrojen liikkeitä. Raportoi epävarmat kohdat erikseen.

[Aika-arvio](../src/App.jsx#L922) käyttää viiva- ja siirtymämatkaa sekä syöttönopeuksia. Lisää nostojen, vaihtojen, huoltojen ja kiihdytysten osuus mitatun profiilin perusteella. Esimerkiksi Lichen tuotti 4 509 polkua, Attractor yhden. Keskenään erilaiset kuormat tarvitsevat eri varoituksen.

<a id="arkkitehtuuri"></a>
## Arkkitehtuuri ja kaikille nodeille yhteiset muutokset

<a id="rekisteri"></a>
### Rekisteri, paletti ja dokumentaatio

[Rekisteri](../src/defs/index.js#L3) lataa hakemiston moduulit heti, lajittelee polut ja lisää [näkyvyyssäännöt](../src/defs/parameter-visibility.js#L279). Kaikki 323 avainta vastasivat tiedostonimeä. Samannimisiä parametreja yhden määritelmän sisällä, rajojen vastaisia oletuksia tai puuttuvia näkyvyyssääntöjen kohteita ei löytynyt. [Luettelo](../src/defs/catalog.js) sisältää kaikki avaimet ja kaksi sisäistä avainta. [Päivitystietojen](../src/defs/node-recency-data.js) kaikki 323 SHA-256-tiivistettä vastasivat lähdekoodia.

| Kohde | Löydös ja muutos |
|---|---|
| 206 generaattoria, 80 muunnosta, 21 yhdistelijää, 10 laskentanodea ja 6 koristelijaa | Rekisteri sijoittaa tuloksen suoraan avaimelle. Lisää tarkistus ennen sijoitusta, sillä toistuva avain korvaisi edellisen määritelmän. Tarkista myös oletusarvot, portit, ryhmät ja apufunktiot. |
| Mask ja Trace Image | Piilotettu tarkoituksella vanhoja projekteja varten. Pidä yhteensopivuuskokeet mukana julkaisuissa. |
| Occlude ja Ripple | Ryhmät `occlusion` ja `distort` puuttuvat [MOD_GROUPS-listasta](../src/App.jsx#L91). [Ryhmitelty paletti](../src/App.jsx#L3449) löytää siten 319 tiedostonodea, [aakkoslista](../src/App.jsx#L3434) 321. Siirrä kohteet nykyisiin sopiviin ryhmiin ja lisää tuntemattomille vararyhmä. |
| Morph Layers ja Sheets | Molemmilta puuttuu oma desc ja [kortin käyttämä NODE_HELP](../src/App.jsx#L3601). Käytä myös katalogin kuvausta ja testaa puuttuvat tiedot. |
| [Group](../src/App.jsx#L139) · P2 · 2–4 htp | Sisäinen ryhmä käyttää valitun sisänoden ensimmäistä lähtöä. Lisää tallennettava lähtöportti ja usean lähdön nimeäminen. Testaa animoidun ryhmän sidokset ja vanhat projektit. |
| [Route eli reititys](../src/App.jsx#L244) · P1 · 1–2 htp | Sisäinen vanha solmu kutsuu samaa optimointia kuin vienti. Merkitse jo järjestetty työ ja ilmoita toisesta optimoinnista. Testaa säilytetty suunta ja tauot. |

Omat määritelmät kulkevat [oman lataajan](../src/App.jsx#L258) kautta. Se tarkistaa avaimia ja perusrakenteen, mutta staattinen rekisteri ja omat nodet eivät käytä täsmälleen samaa validointia. Kokoa yhteinen määrittelyn tarkistin ja päivitä tiedostomuotoa versioidusti. Säilytä vanhat avaimet, parametrien merkitykset ja porttien indeksit migraatiota varten.

<a id="nakymat"></a>
### Säätimien näkyvyys

**Koe.** [Vision Chart](../src/defs/nodes/vision_chart.js#L18) piilottaa inkPitch-arvon Landolt C -tilassa. [Piirto](../src/defs/nodes/vision_chart.js#L41) lukee sitä. Arvoilla 0,45 ja 0,15 mm syntyi 361 ja 616 polkua. Aiemmassa tilassa muutettu arvo voi siis vaikuttaa ilman näkyvää säädintä.

Piilotuksen peruste pitää tallentaa. Avatar 3D:n kehon osan valinta on sivutus, joten esimerkiksi pään koko vaikuttaa edelleen muilla sivuilla. Ink Decayn pointMode- ja weightTravel-kokeissa muuttui palautettu asetustieto, mutta kuvasyötteen polut ja operaatiot säilyivät. Pelkkä tuloksen tiiviste ei erota näitä tapauksia. Vertaa geometrian, työohjeen ja käyttöliittymän tietojen muutosta erikseen.

Yhdistä paikallinen showIf ja keskitetty sääntö yhteen selitettävään näkymään. Säilytä [piilotetun mutta johdotetun parametrin liitin](../src/defs/parameter-visibility.js#L294). Näytä yksikkö, tehokas arvo, muutetut asetukset, palautus oletukseen ja kustannukseen vaikuttava arvio. Tee valintalistojen pysyvistä tunnisteista riippumattomia käännetyistä nimistä.

<a id="graafi"></a>
### Graafin laskenta, esikatselu ja vienti

[evalLevel](../src/App.jsx#L315) välimuistittaa yhden kutsun tulokset. Se etsii joka parametrille ja tulolle johdon listasta ja käy lopuksi läpi kaikki tason nodet. [Ruutukeräys](../src/App.jsx#L356) toistaa koko tason. Kuusi ruutua tarkoittaa tässä tapauksessa seitsemää laskentakierrosta. Ryhmän ulkoa tulevat sidokset säilyvät sisäkeräyksessä samoina. [Esikatselu](../src/App.jsx#L2021) ja [sarjavienti](../src/App.jsx#L2925) käyvät lisäksi itse ryhmäpolkua läpi.

1. Erota rekisteri ja laskenta React-näkymästä. Tee tasosta indeksi kohdenoden ja kohdeportin mukaan. Ratkaise ensin jokaisen lähtöportin riippuvuudet. Laske näkyvät esikatselut ja viennin valittu haara, säilytä diagnostiikka myös irtonaisille nodeille.
2. Jaa tulos ruutujen välillä vain jos parametrit, syötteet, kuvat, paletti, kone ja käytetty aika ovat samat. Tunnista erikseen reaaliaikainen syöte, satunnaissiemen ja ulkoinen tiedosto. Rajoita välimuisti tavumäärällä.
3. Siirrä raskaimmat puhtaat laskennat peruutettavaan taustatyöhön. Jätä tiedostovalinta, DOM ja ohjaimet käyttöliittymään. Mittaa myös tiedonsiirto. Pidä nopea luonnos ja lopullinen vientilaatu erillään.
4. Muodosta yhdestä valitusta lähtöportista sama tulos esikatselulle, koepalalle, animaatiolle ja tiedostoviennille. [Ensimmäinen lähtö](../src/App.jsx#L2543) voi olla pelkkä esikatselu, kuten Split Pens- ja Direction Passes -nodeissa. Näytä vietävän portin nimi. Säilytä [suuntakohtainen vienti](../src/direction-pass-export.js#L7).

Suurimmat mitatut mediaanit olivat Type Studio 187,1 ms, Avatar 3D 133,7 ms, 2D to 3D 129,2 ms ja Portrait 91,2 ms. Ensimmäinen tuotti vain 4 512 pistettä. Lopputuloksen koko ei yksin kerro välivaiheiden hinnasta. Optimoi ensin monistuva laskenta ja mittaa reseptin vaiheet ennen yksittäisen algoritmin vaihtoa.

<a id="budjetti"></a>
### Laskentarajat ja virheiden ehkäisy

Pidä erillään laskentavaiheen operaatiot, väliaikainen muisti, lopputuloksen pistemäärä ja fyysinen työ. Esimerkiksi [pintasyöte](../src/defs/2d3d-source.js#L4) palauttaa null-arvon yli 30 000 polulla tai yli 120 000 syötepisteellä. [Kolam](../src/defs/nodes/kolam.js) käyttää 112 000 pisteen kynnystä ja [L-system](../src/defs/nodes/lsystem.js#L97) merkkimäärää. Näytä raja, toteutunut määrä ja vaikutus. Harvenna tasaisesti vain käyttäjän valitsemassa luonnostilassa. Säilytä [Merge-haarojen kokonaisuus](../src/App.jsx#L398) ja viimeinen kynä myös ylikuormituksessa.

<a id="kello"></a>
### Aika, animaatio ja sarjat

Framen t käyttää jakajaa N−1 ja saavuttaa arvon 1. Kiertokulma ja jaksolliset lähdöt käyttävät jakajaa N. Tarjoa aikamuoto, vaihe, toistomäärä ja aloitusruutu samoilla nimillä. Lisää vertailu ruuduille 0, N−1 ja laskennalliselle seuraavalle ruudulle N. Säilytä valinta päättyvän liikkeen ja saumattoman silmukan välillä.

Tallenna [Ctrl-syöte](../src/live-input.jsx) ruutukohtaisiksi kanava-arvoiksi. Vakauta satunnaisuus kohteen tunnisteella, jotta yhden kohteen poistuminen ei vaihda muiden muotoa. Pidä animaation paperikoko, kohdistus ja kynäkartta muuttumattomana. [Kynäkohtainen manifesti](../src/frame-export.js#L17) tuntee jo tyhjät ruudut. Täydennä sitä lähtöportilla, alkuperäisellä ruutuindeksillä ja asetusten versiolla. Säilytä vanha tiedostonumerointi tai tee muunnos näkyväksi, sillä [sarjatiedostot](../src/App.jsx#L2954) käyttävät eri aloitusnumeroita työnkulun mukaan.

<a id="kynat"></a>
### Kynät, aineisto ja kalibrointi

[Paletissa](../src/defs/helpers.js#L10) on 12 muokattavaa kynää. [Split Pens](../src/defs/nodes/splitpens.js) kokoaa vaihtoehdot nimiin ja etsii valinnan nimen avulla. Vanha nimi voi palauttaa kaikki kynät ja samannimiset ensimmäisen osuman. [Kynäjako](../src/frame-export.js#L2) normalisoi negatiivisen indeksin, [esikatselu](../src/App.jsx#L1425) käyttää suoraan jakojäännöstä. Käytä samaa tarkistusta läpi sovelluksen. Tallenna pysyvä kynän tunniste, nimi ja profiilin versio vientihetkellä.

Yhdistä Calib Sheet, Test Card, CMYK Registration ja Regmarks testisarjaksi. Mittaa paperi- ja kynäparille käyttökelpoinen viivaväli, pistejälki, kuivumisaika ja kohdistusvirhe. Tarjoa korjauksia esikatselussa ja säilytä alkuperäinen geometria. Pidä neulan ja leiman erilliset kokeet omissa profiileissaan.

<a id="kirjastot"></a>
### Jaettavat kirjastot ja päällekkäisyydet

| Nykyinen toteutus | Rajattu kehitysehdotus |
|---|---|
| [helpers.js](../src/defs/helpers.js) · Pin tuodaan 323, applyStyle 206, mulberry32 152, noise2 113, resample 80 ja fontStrokes 22 moduuliin. | Erota polkumitat, näytteistys, satunnaisuus, tyylit, SVG-tulkinta ja kynäasetusten tallennus. Säilytä vanhat viennit yhteensopivuudelle. Tuontimäärä ei todista kutsua kaikissa tiloissa. |
| [SVG-tulkki](../src/defs/helpers.js#L257), [G-code In](../src/defs/nodes/gcode_in.js#L32), Map Import, Soundline | Korvaa yleinen node.data.svg asteittain tyypitetyllä aineistolla. Näytä yksikkö, mittarajat, ohitukset ja lähteen versio. Lue myös vanhat tiedostot. |
| [Kuva-analyysi](../src/analyze.js#L460), Image, Trace Image, Stipple, Portrait ja Photo Trace | Yhdistä näytteenotto, koordinaattimuunnos ja läpinäkyvyyden käsittely. Säilytä erilliset tunnistus- ja piirtoalgoritmit. Vertaile ensin kopioitua [Contours-haaraa](../src/defs/nodes/image.js#L420) vanhaan Trace Imageen. |
| [Type Studio](../src/defs/type-studio.js#L3) käyttää suoraan muita määritelmiä. | Tee reseptistä näkyvä ketju, jonka vaiheet käyttävät samaa oletusten ja rajojen käsittelyä kuin graafi. Testaa myös Ä, Ö, tyhjä rivi ja puuttuva merkki. |
| [Pintaverkot](../src/defs/2d3d-source.js#L51), [Avatar](../src/avatar-geometry.js#L62), [piirtotapa](../src/avatar-plot.js#L250), Mesh Slice, Spikes 3D | Jaa verkon yksikkö-, akseli-, budjetti- ja eheystarkistukset sekä STL-tulkinta. Pidä anatomia, kamerat ja piirtotavat erillään. |
| [Pitkä nauha](../src/defs/ribbon-long.js), [parven kamera](../src/murmuration-scene.js#L21), Fish ja Whale | Erota sommittelu, projektion rajaus ja toistuvien kohteiden sijoittelu lajikohtaisesta piirrosta. Testaa arkkien saumat. |
| [Kuittirajat](../src/receipt-format.js), [ASCII](../src/receipt-ascii.js#L18) ja [rasterikuitti](../src/thermal-print.js#L67) | Säilytä teksti, rasteri ja kynäpolut erillisinä tuloksina. Näytä leveys pisteinä sekä käytettävissä olevat vientimuodot jo liitettäessä. |

<a id="koe"></a>
## Koeasetelma ja rajaukset

Kaikki 323 JavaScript-tiedostoa luettiin kokonaan koneellisesti, jäsennettiin Rolldownin syntaksipuuksi ja ladattiin moduuleina Node.js 25.8.2:ssa. Tarkistus kattoi määrittelyt, tuonnit, laskentafunktiot, parametriviittaukset, silmukat ja kutsut. Kohdennettu lähdekoodiluku painottui poikkeamiin, työmäärärajoihin, yhteisiin kirjastoihin ja vientiin. Kyseessä ei ole jokaisen rivin käsin tehty katselmointi. Rekisterin glob-lataus jäljiteltiin hakemistosta käyttäen oikeaa withParameterVisibility-funktiota. Käyttöliittymää ei avattu eikä fyysistä konetta ajettu.

- **Perusajo.** W = 297, H = 210 mm, frameIdx = 0, frameCount = 12, oletuskoneen machineCtx, oletuspaletti ja kunkin parametrin def. Kaikkiin polkutuloihin sama suljettu nelikulmio (60,50), (180,50), (180,140), (60,140) kynällä 2 ja avoin viiva (35,60), (120,120), (240,70) kynällä 3. Arvotuloihin 0,35, tyylituloihin undefined ja verkkotuloihin Polyhedron Studion kolmas lähtö. Tämän vuoksi esimerkiksi Negative Space voi antaa täysin tyhjän tuloksen.
- **Aineisto.** fileImage-nodeille 64 × 48 harmaaliuku, tummuus x/63. SVG:lle yllä olevat polut valmiiksi jäsennettyinä ja värinä 0. Soundlinelle 3 072 näytteen siniaalto, kartalle yksi GeoJSON-tie ja G-koodille G21/G90, yksi G0 ja kaksi G1-liikettä. Kaikkia tiedostomuotoja, kameraa, aidon valokuvan analyysia, raakoja WAV- ja SVG-tiedostoja tai selainrenderöintiä ei testattu.
- **Toistettavuus.** Sama laskenta kahdesti ja JSON-tulosten SHA-256-vertailu. Lisäksi 1 379 vaihtoehtoista select-arvoa ja 560 piilossa olevaa numero-, siemen- tai valintaruutuasetusta yksi kerrallaan onnistuneille nodeille. Kokeet eivät kata kaikkia yhdistelmiä. Ensimmäisen lähdön XY-arvoista ei löytynyt ei-äärellisiä lukuja perusajossa. Maskin virhe esti sen jatkokokeet.
- **Yhteensopivuus.** Polkutulokset ajettiin splitFramePens-funktion läpi, luvut Math-kertolaskuun ja Stroke Apply Styleen. Lisäksi verkkolähdöt Mesh Sliceen ja jokaisen polkutulon pisteisiin erillisessä kokeessa kolmas koordinaatti 0,4. Jälkimmäinen kuvaa vain ensimmäistä lähtöä oletusasetuksilla. Uuden kuvion tuottavan generaattorin ei yleensä kuulukaan kopioida syvyyttä.
- **Animaatio.** Yhden aktiivisen säätimen kahden arvon vertailu muutti koko tulosta 294 nodessa ja ensimmäisen lähdön polkuja 283:ssa. Muutos voi koskea myös kynää tai muuta kenttää. Korttien arvoparit ovat kokeiltuja säätövälejä. Väliarvojen sulavuus, laatu ja silmukan sauma vaativat erillisen kokeen. Collect Frames- ja Frame Grid -suorakutsut eivät sisällä Appin ruutukeräystä.
- **Mittaustapa.** Kolmen peräkkäisen compute-kutsun mediaani, 0,1 ms tarkkuus. Aika ei sisällä graafia, tiedoston lukua, piirtoa tai vientiä. Mahdollinen välimuisti, ajon järjestys ja laite vaikuttavat tulokseen. Pituudet ovat XY-keskilinjoja sulkeuma mukana. Siirtymä alkaa origosta, seuraa kynäjakoa ja päättyy viimeiseen vetoon ilman paluuta, huoltoa, kastoja tai optimointia. Se ei ennusta koneen lopullista aikaa.
- **Tarkistus jatkossa.** Käytä samoja syötteitä sekä tyhjää, yhden pisteen, suljetun sisäreiän, lähes nollan mittaisen, erittäin pitkän ja eri syvyyksiä sisältävän polun tapauksia. Aja lisäksi tallennus ja uudelleenavaus. Tarkista lopputuloksen sijainti, järjestys, tyyppi ja mahdolliset hylkäyssyyt ennen kuvavertailua.

<a id="nodet"></a>
## Nodekohtaiset arviot

**Lukuohje.** Otsikkolinkki vie laskentafunktioon. Ensimmäinen kappale on nodekohtainen kehitysehdotus ja linkki lähimpään vertailukohtaan. Vertailu tarkoittaa yhteistä toimintoa, työvaihetta tai algoritmia. Se ei edellytä suoraa kaapelia eikä kummankaan noden poistamista. Työmäärä kattaa ehdotuksen ensimmäisen käyttökelpoisen version.

**Prioriteettijakauma** on P1 (44), P2 (180) ja P3 (99). Arvioi ensin oman tuotantoketjun P1-kohdat. **Ohjaus** näyttää oletuksilla aktiivisten parametrien määrän suhteessa kaikkiin ja testatun muutoksen tai animaatioidean. Jatkuvaan muutokseen sopii esimerkiksi LFO, jonka minimi ja maksimi vastaavat annettua väliä. Kokonaisluvut kannattaa askeltaa. Koneasetuksia vertaillaan vain esikatselussa.

**Koe** näyttää oletusporttien tyypit ja laskenta-ajan. Kirjain P tarkoittaa polkujoukkoa, A lukuarvoa, T tyyliä ja V pintaverkkoa. Numero on samanlaisten peräkkäisten porttien määrä. **Paperi** koskee ensimmäisen lähdön oletusajoa. Kynämäärä on kokeen kynäjaon tulos. Lyhyt tarkoittaa alle 0,3 mm vetoa, pisteväli alle 0,1 mm tarkoittaa positiivista XY-etäisyyttä ja nollaväli alle 10⁻⁸ mm. Ne ovat seulontarajoja. Todelliset rajat riippuvat työkalusta. Z-kokeessa ilmoitetaan niiden tulospolkujen määrä, joiden kaikki pisteet sisälsivät arvon 0,4. Tulos ei yksin osoita hävikkiä, jos node korvaa syötteen uudella piirroksella.

**Jatkokoe** näyttää tavallisen polkulähdön pistemäärän Simplifyn jälkeen (0,2 mm) ja polkujen määrän Carven jälkeen (alku 0, loppu 0,5). Kumpikin sai alkuperäisen tuloksen erikseen. Erityistöissä ilmoitetaan soveltuvampi havainto. [Silmukoiden rikkoutuminen](#silmukat) ja [syvyyden häviäminen](#syvyys) ovat syitä tarkistaa tulos ennen näiden yhdistelmien käyttöä.

[Luvut ja aika (10)](#ryhma-math) · [Yhdistely ja arkit (21)](#ryhma-duo) · [Kynät ja työjärjestys (10)](#ryhma-penout) · [Polkujen käsittely (8)](#ryhma-pathops) · [Rajaus ja jako (8)](#ryhma-cutsplit) · [Sijainti ja mittakaava (7)](#ryhma-transform) · [Täyttö ja tyyli (9)](#ryhma-fillstyle) · [Koristeet (6)](#ryhma-dec) · [Muodonmuutokset (36)](#ryhma-deform) · [Peitto (1)](#ryhma-occlusion) · [Heijastus (1)](#ryhma-distort) · [Teksti ja kuvat (34)](#ryhma-textimg) · [Geometria (50)](#ryhma-geometric) · [Tieteelliset kuviot (21)](#ryhma-scientific) · [Rakenteet ja testikuvat (32)](#ryhma-structural) · [Orgaaniset muodot ja virtaus (28)](#ryhma-organic) · [Piirtokoneet (4)](#ryhma-machines) · [Luonto (25)](#ryhma-nature) · [Hahmot ja eliöt (8)](#ryhma-creatures) · [Avaruus (4)](#ryhma-space)

**P1-kohteet tiedostonimen mukaan**

[Attractor](#node-attractor) · [Brush Z](#node-brush_z) · [Calibration Sheet](#node-calib_sheet) · [Carve](#node-carve) · [Collect Frames](#node-collect_frames) · [Concrete Poetry](#node-concrete) · [Container](#node-container) · [Crop](#node-crop) · [Direction Passes](#node-direction_passes) · [Fan](#node-fan) · [Fingerprint](#node-fingerprint) · [Fit to Canvas](#node-fit_canvas) · [Frame Grid](#node-frame_grid) · [Fresnel Lens](#node-fresnel) · [G-code In](#node-gcode_in) · [Grid](#node-grid) · [Hatch Fill](#node-hatch) · [Image](#node-image) · [Stamp / Ink Decay](#node-inkdecay) · [Join Ends](#node-joinends) · [Loom](#node-loom) · [L-System](#node-lsystem) · [Mask](#node-mask) · [Math](#node-matem) · [Merge](#node-merge) · [Move / Scale](#node-move_scale) · [Needle Punch](#node-needlepunch) · [Needle Test](#node-needletest) · [Occlude](#node-occlude) · [Photo Trace](#node-photo_trace) · [Receipt ASCII](#node-receiptascii) · [Ripple](#node-ripple) · [Simplify](#node-simplify) · [Split](#node-split) · [Split Pens](#node-splitpens) · [Subway Map](#node-subway) · [Import SVG](#node-svgimport) · [Switch](#node-switch) · [Travel Sort](#node-travelsort) · [Travel Stop](#node-travelstop) · [Apply Style](#node-tyylita) · [Stroke](#node-viiva) · [Vision Chart](#node-vision_chart) · [Zigzag](#node-zigzag)

<a id="ryhma-math"></a>
### Luvut ja aika (10)

[adsr](#node-adsr) · [arvo](#node-arvo) · [ctrl](#node-ctrl) · [fan](#node-fan) · [frame](#node-frame) · [lfo](#node-lfo) · [matem](#node-matem) · [satunnainen](#node-satunnainen) · [shaper](#node-shaper) · [steps](#node-steps)

<a id="node-adsr"></a>
#### [ADSR](../src/defs/nodes/adsr.js#L18) · `adsr` · P2 · 0,5–1,5 htp

Näytä a+d+r:n normalisointi aikajanalla. Lisää kaareva vapautus ja merkitse nollapituisen attackin hyppy. Vertaa myös [Shaper](#node-shaper).

- **Ohjaus** (7/7). [`a`](../src/defs/nodes/adsr.js#L11) 0,1 → 0,2 muutti lähtötietoa.
- **Koe** `A → A`, alle 0,1 ms. Math × 2 sai arvon 6 ja antoi 12.
- **Paperi.** Varmista paluuliike min-arvoon ennen arkin vaihtoa.

<a id="node-arvo"></a>
#### [Value](../src/defs/nodes/arvo.js#L7) · `arvo` · P2 · 0,5–1,5 htp

Lisää nimetty arvoalue ja yksikkö niin että sama v voidaan muuntaa asteiksi ja millimetreiksi eri haaroille. Vertaa myös [Controller](#node-ctrl).

- **Ohjaus** (1/1). [`v`](../src/defs/nodes/arvo.js#L6) 4 → -16 muutti lähtötietoa.
- **Koe** `– → A`, alle 0,1 ms. Math × 2 sai arvon 4 ja antoi 8.
- **Paperi.** Sama luku voi merkitä viivaväliä tai kulmaa. Tarkista jokainen kohdealue.

<a id="node-ctrl"></a>
#### [Controller](../src/defs/nodes/ctrl.js#L73) · `ctrl` · P2 · 5–9 htp

Lisää kanavien tallennus ja toisto ruutuina. Näytä dead-alue sekä viimeinen arvo laitteen irrotessa. Vertaa myös [Value](#node-arvo).

- **Ohjaus** (9/18). [`min`](../src/defs/nodes/ctrl.js#L61) 0 → 20 muutti lähtötietoa.
- **Koe** `– → A2`, alle 0,1 ms. Math × 2 sai arvon 5 ja antoi 10.
- **Paperi.** Lukitse talteen otettu kanava ennen sarjavientiä.

<a id="node-fan"></a>
#### [Fan](../src/defs/nodes/fan.js#L15) · `fan` · P1 · 0,5–1,5 htp

Lukitse lähtöjen määrä rakenteeseen. Lisää symmetrinen hajonta ja animoi Step-arvoa näyttäen jokainen kanava. Vertaa myös [Split](#node-split).

- **Ohjaus** (4/5). Syötä LFO Value-tuloon ja seuraa kanavia rinnan. Johdotettu arvo ohittaa basen.
- **Koe** `A → A3`, alle 0,1 ms. Math × 2 sai arvon 0,35 ja antoi 0,7.
- **Paperi.** Tarkista myös viimeisen lähdön alue, etenkin kertovassa tilassa.

<a id="node-frame"></a>
#### [Frame](../src/defs/nodes/frame.js#L14) · `frame` · P2 · 0,5–1,5 htp

Näytä t:n ja kierroksen eri loppuarvot käyrinä. Lisää vaiheistettu pulssi ja Toggle-silmukan pariteettivaroitus. Vertaa myös [LFO](#node-lfo).

- **Ohjaus** (1/4). Ruutu 5/12 muutti lähtöjä. Käytä t:tä päättyvään liikkeeseen ja rot-lähtöä toistoon.
- **Koe** `– → A7`, alle 0,1 ms. Math × 2 sai arvon 0 ja antoi 0.
- **Paperi.** Älä syötä ensimmäistä nollaa suoraan jakajaksi tai riviväliksi.

<a id="node-lfo"></a>
#### [LFO](../src/defs/nodes/lfo.js#L18) · `lfo` · P2 · 0,5–1,5 htp

Lisää lukitus kokonaisiin jaksoihin ja näytä ensimmäisen ja viimeisen näytteen väli myös kohina-aallolla. Vertaa myös [Frame](#node-frame).

- **Ohjaus** (6/7). [`phase`](../src/defs/nodes/lfo.js#L13) 0 → 0,1 muutti lähtötietoa.
- **Koe** `A → A`, alle 0,1 ms. Math × 2 sai arvon 9,045 ja antoi 18,09.
- **Paperi.** Rajaa aallon pohja kohteen vähimmäisväliin.

<a id="node-matem"></a>
#### [Math](../src/defs/nodes/matem.js#L11) · `matem` · P1 · 0,5–1,5 htp

Ilmoita määrittelemätön potenssi ja nollajako erikseen. Lisää rajattu muunnos ja seuraa A-tulon käyrää. Vertaa myös [Shaper](#node-shaper).

- **Ohjaus** (3/3). Kytke Frame A:han ja LFO B:hen. Kokeile kertolaskua amplitudin kasvattamiseen.
- **Koe** `A2 → A`, alle 0,1 ms. Math × 2 sai arvon 0,7 ja antoi 1,4.
- **Paperi.** Virheellinen arvo voi palauttaa paikallisen asetuksen ja muuttaa mittakaavaa.

<a id="node-satunnainen"></a>
#### [Random](../src/defs/nodes/satunnainen.js#L11) · `satunnainen` · P2 · 0,5–1,5 htp

Lisää Bang-ohjattu arvon pito ja näytä siemenen sekä tapahtuman numero. Vältä uuden luvun arvontaa esikatselupäivityksessä. Vertaa myös [Steps](#node-steps).

- **Ohjaus** (3/3). [`min`](../src/defs/nodes/satunnainen.js#L7) 0 → 20 muutti lähtötietoa.
- **Koe** `– → A`, alle 0,1 ms. Math × 2 sai arvon 6,341 ja antoi 12,681.
- **Paperi.** Sido siemen arkkiin, jotta uusintaveto osuu vanhalle paikalle.

<a id="node-shaper"></a>
#### [Shaper](../src/defs/nodes/shaper.js#L14) · `shaper` · P2 · 2–4 htp

Lisää omat ohjauspisteet ja käyrän äärirajat. Näytä repeat-saumassa syntyvä hyppy. Vertaa myös [ADSR](#node-adsr).

- **Ohjaus** (3/3). [`repeat`](../src/defs/nodes/shaper.js#L12) 1 → 2 muutti lähtötietoa.
- **Koe** `A → A`, alle 0,1 ms. Math × 2 sai arvon 0,282 ja antoi 0,564.
- **Paperi.** Toiston sauma voi siirtää kohteen äkillisesti arkin toiseen laitaan.

<a id="node-steps"></a>
#### [Steps](../src/defs/nodes/steps.js#L17) · `steps` · P2 · 0,5–1,5 htp

Lisää muokattavat askelarvot ja kestot. Näytä t=1:n valitsema askel sekä ensimmäinen toistossa. Vertaa myös [LFO](#node-lfo).

- **Ohjaus** (5/6). [`min`](../src/defs/nodes/steps.js#L13) 0 → 20 muutti lähtötietoa.
- **Koe** `A → A`, alle 0,1 ms. Math × 2 sai arvon 3,333 ja antoi 6,667.
- **Paperi.** Varmista indeksien pyöristys ennen arkin tai haaran valintaa.

<a id="ryhma-duo"></a>
### Yhdistely ja arkit (21)

[array](#node-array) · [cardsheet](#node-cardsheet) · [collect_frames](#node-collect_frames) · [container](#node-container) · [copypoints](#node-copypoints) · [diffpens](#node-diffpens) · [frame_grid](#node-frame_grid) · [frame_split](#node-frame_split) · [mask](#node-mask) · [merge](#node-merge) · [minicanvas](#node-minicanvas) · [morphlayers](#node-morphlayers) · [negspace](#node-negspace) · [raydrape](#node-raydrape) · [sheets](#node-sheets) · [split](#node-split) · [stencil](#node-stencil) · [switch](#node-switch) · [windtunnel](#node-windtunnel) · [zen_garden](#node-zen_garden) · [zine](#node-zine)

<a id="node-array"></a>
#### [Array](../src/defs/nodes/array.js#L16) · `array` · P2 · 2–4 htp

Lisää keskeltä kasvava sarja ja kopioiden rajalaatikot. Näytä etukäteen count × lähdepisteet. Vertaa myös [Split](#node-split).

- **Ohjaus** (7/8). [`drot`](../src/defs/nodes/array.js#L10) 0 → 9, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 6 polkua, 21 pistettä. Z-koe 0/6.
- **Jatkokoe.** Simplifyn jälkeen 21 pistettä. Carven jälkeen 6 polkua.
- **Paperi.** 2 kynää, piirto 1 962 mm, siirtymät 519 mm.

<a id="node-cardsheet"></a>
#### [Card Sheet](../src/defs/nodes/cardsheet.js#L144) · `cardsheet` · P2 · 2–4 htp

Lisää läpivalaisu etu- ja taustapuolelle sekä kulmakohtainen kohdistusvirhe. Pidä leikkuumerkit paikallaan ruutusarjassa. Vertaa myös [Zine](#node-zine).

- **Ohjaus** (21/21). [`gap`](../src/defs/nodes/cardsheet.js#L23) 6 → 9, polkuja 40 → 26.
- **Koe** `P4 → P`, 0,1 ms. 40 polkua, 180 pistettä. Z-koe 0/40.
- **Jatkokoe.** Simplifyn jälkeen 120 pistettä. Carven jälkeen 40 polkua.
- **Paperi.** 3 kynää, piirto 720 mm, siirtymät 3 840 mm.

<a id="node-collect_frames"></a>
#### [Collect Frames](../src/defs/nodes/collect_frames.js#L48) · `collect_frames` · P1 · 5–9 htp

Näytä jäätyvät ryhmäsyötteet ja kerättävä aikaväli. Laske vain tuloon johtava haara ja varoita sisäkkäisestä keruusta. Vertaa myös [Frame Grid](#node-frame_grid).

- **Ohjaus** (1/1). Frame vaihtoi suorakutsussa käytössä olevaa porttia. Graafissa kerätään useita ruutuja.
- **Koe** `P → P6`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-container"></a>
#### [Container](../src/defs/nodes/container.js#L52) · `container` · P1 · 2–4 htp

Erota alueiden unioni ja parillisuussääntö. Näytä myös gap-raja ja varoita jos johdossa ei ole suljettua aluetta. Vertaa myös [Mask](#node-mask).

- **Ohjaus** (4/11). [`gap`](../src/defs/nodes/container.js#L19) 0 → 4, polkuja 3 → 2.
- **Koe** `P2 → P`, 0,3 ms. 3 polkua, 441 pistettä. Z-koe 0/3.
- **Jatkokoe.** Simplifyn jälkeen 8 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 2 kynää, piirto 349 mm, siirtymät 255 mm. 1 nollaväli.

<a id="node-copypoints"></a>
#### [Copy to Points](../src/defs/nodes/copypoints.js#L18) · `copypoints` · P2 · 2–4 htp

Lisää kuvion kiinnityspiste ja reunoja väistävä tila. Näytä todellinen kopiomäärä ennen skaalausta. Vertaa myös [Stamp](#node-stamp).

- **Ohjaus** (6/7). [`scale`](../src/defs/nodes/copypoints.js#L11) 100 → 129, jälki 43 167 → 55 685 mm.
- **Koe** `P2 → P`, 0,1 ms. 132 polkua, 462 pistettä. Z-koe 0/132.
- **Jatkokoe.** Simplifyn jälkeen 462 pistettä. Carven jälkeen 132 polkua.
- **Paperi.** 2 kynää, piirto 43 167 mm, siirtymät 14 051 mm. 69 pistettä arkin ulkopuolella.

<a id="node-diffpens"></a>
#### [Diff Pens](../src/defs/nodes/diffpens.js#L18) · `diffpens` · P2 · 2–4 htp

Lisää suljetulle viivalle saumasta riippumaton vastaavuus. Näytä osumat ja animoi tol vain Distance-tilassa. Vertaa myös [Split Pens](#node-splitpens).

- **Ohjaus** (4/6). Vertaa alkuperäistä ja siirrettyä kopiota animoimalla niiden välistä etäisyyttä.
- **Koe** `P2 → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-frame_grid"></a>
#### [Frame Grid](../src/defs/nodes/frame_grid.js#L161) · `frame_grid` · P1 · 5–9 htp

Näytä arkki- ja ruutuindeksit rinnakkain ja mallinna viimeinen vajaa arkki. Laske animaatiosta vain tarvittava sivu. Vertaa myös [Collect Frames](#node-collect_frames).

- **Ohjaus** (16/20). [`gap`](../src/defs/nodes/frame_grid.js#L82) 8 → 10, jälki 1 910 → 1 908 mm.
- **Koe** `P → P`, 0,1 ms. 122 polkua, 296 pistettä. Z-koe 2/122.
- **Jatkokoe.** Simplifyn jälkeen 275 pistettä. Carven jälkeen 122 polkua.
- **Paperi.** 3 kynää, piirto 1 910 mm, siirtymät 1 430 mm.

<a id="node-frame_split"></a>
#### [Frame Split](../src/defs/nodes/frame_split.js#L49) · `frame_split` · P2 · 2–4 htp

Lisää jako arvioidun piirtoajan mukaan. Näytä ruutukohtaiset nostot ja kokeile kasvavaa jälkeä vakioidulla lähtömäärällä. Vertaa myös [Carve](#node-carve).

- **Ohjaus** (5/5). Kytke lähdöt Sheets-nodelle ja selaa kertyvää viivaa ruuduittain.
- **Koe** `P → P6`, alle 0,1 ms. 1 polku, 2 pistettä. Z-koe 1/1.
- **Jatkokoe.** Simplifyn jälkeen 2 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 109 mm, siirtymät 78 mm.

<a id="node-mask"></a>
#### [Mask](../src/defs/nodes/mask.js#L9) · `mask` · P1 · 0,5–1,5 htp

Palauta puuttuva pointInMask vanhalle laskennalle. Tarjoa erikseen muunnos ja esikatsele reunan ero liikkuvalla maskilla. Vertaa myös [Container](#node-container).

- **Ohjaus** (1/1). Siirrä maskia kohteen yli vasta puuttuvan funktion korjauksen jälkeen.
- **Koe** `P2 → P`. ReferenceError rivillä 18. [Toisto](#maskikoe).
- **Paperi.** Molemmat tulot sisälsivät piirrettävää, mutta moottori antoi tyhjän kuvan. Mittaus jäi virheeseen.

<a id="node-merge"></a>
#### [Merge](../src/defs/nodes/merge.js#L12) · `merge` · P1 · 0,5–1,5 htp

Näytä tyhjät tulot ja kynäkartta. Lukitse count johdotuksen ajaksi ja tarjoa polkujen lomitus säilyttäen haarajärjestys. Vertaa myös [Split](#node-split).

- **Ohjaus** (2/2). Viivästä tuloja Carvella ja pidä porttien määrä kiinteänä.
- **Koe** `P2 → P`, alle 0,1 ms. 4 polkua, 14 pistettä. Z-koe 4/4.
- **Jatkokoe.** Simplifyn jälkeen 14 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 2 kynää, piirto 1 308 mm, siirtymät 310 mm.

<a id="node-minicanvas"></a>
#### [Mini Canvas](../src/defs/nodes/minicanvas.js#L26) · `minicanvas` · P2 · 2–4 htp

Lisää automaattinen kierto materiaalihukan vähentämiseksi ja näytä käyttöaste. Erota taittovara kuvavälistä. Vertaa myös [Card Sheet](#node-cardsheet).

- **Ohjaus** (10/14). [`gap`](../src/defs/nodes/minicanvas.js#L16) 8 → 11, jälki 1 059 → 1 022 mm.
- **Koe** `P6 → P`, alle 0,1 ms. 12 polkua, 42 pistettä. Z-koe 0/12.
- **Jatkokoe.** Simplifyn jälkeen 42 pistettä. Carven jälkeen 12 polkua.
- **Paperi.** 2 kynää, piirto 1 059 mm, siirtymät 1 652 mm.

<a id="node-morphlayers"></a>
#### [Morph Layers](../src/defs/nodes/morphlayers.js#L50) · `morphlayers` · P2 · 5–9 htp

Kortilta puuttuu kuvaus. Lisää vaihetta seuraava yksittäinen välitulos sekä käsin lukittavat polkuparit. Näytä parittomat muodot ja saumojen suunnat. Vertaa myös [Frame Split](#node-frame_split).

- **Ohjaus** (5/6). Käytä kahta eri ääriviivaa ja selaa välikerroksia kynittäin.
- **Koe** `P2 → P`, 0,4 ms. 2 polkua, 256 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 11 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 652 mm, siirtymät 105 mm.

<a id="node-negspace"></a>
#### [Negative Space](../src/defs/nodes/negspace.js#L17) · `negspace` · P2 · 2–4 htp

Lisää peittoastekartta ja ilmoita täyden peiton sekä pistebudjetin ero. Animoi clearance-arvoa erillisellä täyttökuviolla. Vertaa myös [Container](#node-container).

- **Ohjaus** (5/5). Liikuta peittokuviota viivoituksen yli. Kokeessa sama kuva peitti oman täyttönsä.
- **Koe** `P2 → P`, 0,4 ms. Tyhjä lähtö tällä syötteellä.
- **Paperi.** Ei mustetta tällä parilla. Kokeile eri täyttöä ennen tulostusta.

<a id="node-raydrape"></a>
#### [Ray](../src/defs/nodes/raydrape.js#L17) · `raydrape` · P2 · 2–4 htp

Näytä ohi menneet säteet ja tarjoa lähimmän sijasta viimeinen osuma. Yhdistä peräkkäiset samat osumapisteet. Vertaa myös [Drape](#node-drape).

- **Ohjaus** (5/5). [`offset`](../src/defs/nodes/raydrape.js#L13) 0,5 → 1,5, jälki 3 034 → 2 968 mm.
- **Koe** `P2 → P`, 0,4 ms. 2 polkua, 657 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 114 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 3 034 mm, siirtymät 105 mm. Pisin veto 2 614 mm, 131 nollaväliä.

<a id="node-sheets"></a>
#### [Sheets](../src/defs/nodes/sheets.js#L35) · `sheets` · P2 · 0,5–1,5 htp

Kortilta puuttuu kuvaus. Lisää nimetty arkkijärjestys ja merkitse puuttuvat syötteet. Testaa ruutuvalintaa eri sisällöillä. Vertaa myös [Switch](#node-switch).

- **Ohjaus** (2/3). Kytke eri kuvat tulopaikkoihin ja selaa niitä Frame-tilassa.
- **Koe** `P4 → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-split"></a>
#### [Split](../src/defs/nodes/split.js#L17) · `split` · P1 · 0,5–1,5 htp

Erota lukittu lähtömäärä ja liikkuva kopiomäärä. Näytä kunkin portin kumulatiivinen muunnos. Vertaa myös [Array](#node-array).

- **Ohjaus** (6/7). [`drot`](../src/defs/nodes/split.js#L12) 0 → 9, muutos näkyy myöhemmissä lähdöissä.
- **Koe** `P → P3`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-stencil"></a>
#### [Stencil](../src/defs/nodes/stencil.js#L16) · `stencil` · P2 · 2–4 htp

Lisää siltojen leveys irtoaville sisäosille ja näytä saarekkeet. Pidä sillat samoissa kohdissa sarjassa. Vertaa myös [Container](#node-container).

- **Ohjaus** (5/5). [`inset`](../src/defs/nodes/stencil.js#L12) 1 → 2,25, pisteitä 174 → 171.
- **Koe** `P2 → P`, 0,4 ms. 2 polkua, 174 pistettä. Z-koe 1/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 555 mm, siirtymät 107 mm.

<a id="node-switch"></a>
#### [Switch](../src/defs/nodes/switch.js#L12) · `switch` · P1 · 0,5–1,5 htp

Tarjoa kiinteät A/B/C-paikat. Nyt tyhjät haarat poistuvat valintalistasta, jolloin animoitu tyhjä ruutu voi vaihtaa lähdettä. Vertaa myös [Sheets](#node-sheets).

- **Ohjaus** (1/1). Syötä Steps-arvot 0, 1 ja 2 kolmelle erilaiselle kuvalle.
- **Koe** `A P3 → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-windtunnel"></a>
#### [Wind Tunnel](../src/defs/nodes/windtunnel.js#L29) · `windtunnel` · P2 · 2–4 htp

Lisää virtausnopeuden väritys ja erillinen jättöpyörretila. Näytä pienin väli esteeseen. Vertaa myös [Zen Garden](#node-zen_garden).

- **Ohjaus** (13/13). [`angle`](../src/defs/nodes/windtunnel.js#L12) 0 → 36, polkuja 19 → 28.
- **Koe** `P T → P`, 15,8 ms. 19 polkua, 6 048 pistettä. Z-koe 2/19.
- **Jatkokoe.** Simplifyn jälkeen 758 pistettä. Carven jälkeen 19 polkua.
- **Paperi.** 3 kynää, piirto 6 674 mm, siirtymät 2 609 mm.

<a id="node-zen_garden"></a>
#### [Zen Garden](../src/defs/nodes/zen_garden.js#L42) · `zen_garden` · P3 · 2–4 htp

Lisää kiven ympärille osittaiset haravointikaaret ja oma lähtö renkaille. Näytä piikkien kokonaisleveys. Vertaa myös [Wind Tunnel](#node-windtunnel).

- **Ohjaus** (13/16). [`clearance`](../src/defs/nodes/zen_garden.js#L26) 2 → 3, polkuja 199 → 201.
- **Koe** `P T → P`, 53 ms. 199 polkua, 21 345 pistettä. Z-koe 0/199.
- **Jatkokoe.** Simplifyn jälkeen 1 240 pistettä. Carven jälkeen 199 polkua.
- **Paperi.** 2 kynää, piirto 25 219 mm, siirtymät 32 773 mm. 65 alle 0,1 mm pisteväliä.

<a id="node-zine"></a>
#### [Zine](../src/defs/nodes/zine.js#L121) · `zine` · P2 · 2–4 htp

Lisää taitetun sivujärjestyksen esikatselu ja selkävaran kompensointi. Selaa arkin puolia kohdistus säilyttäen. Vertaa myös [Card Sheet](#node-cardsheet).

- **Ohjaus** (13/17). [`pad`](../src/defs/nodes/zine.js#L31) 3 → 5, jälki 1 446 → 1 376 mm.
- **Koe** `P8 → P`, 0,1 ms. 47 polkua, 206 pistettä. Z-koe 0/47.
- **Jatkokoe.** Simplifyn jälkeen 146 pistettä. Carven jälkeen 47 polkua.
- **Paperi.** 3 kynää, piirto 1 446 mm, siirtymät 5 537 mm.

<a id="ryhma-penout"></a>
### Kynät ja työjärjestys (10)

[brush_z](#node-brush_z) · [cull](#node-cull) · [direction_passes](#node-direction_passes) · [fadeout](#node-fadeout) · [needlepunch](#node-needlepunch) · [pencycle](#node-pencycle) · [setpen](#node-setpen) · [splitpens](#node-splitpens) · [travelsort](#node-travelsort) · [travelstop](#node-travelstop)

<a id="node-brush_z"></a>
#### [Brush Z](../src/defs/nodes/brush_z.js#L31) · `brush_z` · P1 · 2–4 htp

Piirrä syvyysprofiili kaaripituuden funktiona. Merkitse kolmannen koordinaatin hukkaava jatkoliitos ja erota ghost-vedot työstä. Vertaa myös [Fade Out](#node-fadeout).

- **Ohjaus** (13/16). Vertaa phase-arvon vaikutusta painekäyrään esikatselussa. XY-pituus ei mittaa syvyyttä.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 657 pistettä.
- **Jatkokoe.** Simplify jätti 657 pisteestä yhdeksän. Carve kadotti osavälillä syvyystiedon kaikista 331 pisteestä.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-cull"></a>
#### [Cull](../src/defs/nodes/cull.js#L18) · `cull` · P2 · 0,5–1,5 htp

Lisää pituuden mukaan painotettu otanta ja hylättyjen lähtö. Animoi keep-arvoa vakiosiemenellä riittävän monella polulla. Vertaa myös [Chop](#node-chop).

- **Ohjaus** (4/6). Pyyhkäise keep-arvoa vakiosiemenellä. Kaksi testipolkua ei riitä tasaiseen muutokseen.
- **Koe** `P → P`, alle 0,1 ms. 1 polku, 4 pistettä. Z-koe 1/1.
- **Jatkokoe.** Simplifyn jälkeen 4 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 420 mm, siirtymät 78 mm.

<a id="node-direction_passes"></a>
#### [Direction Passes](../src/defs/nodes/direction_passes.js#L15) · `direction_passes` · P1 · 2–4 htp

Näytä luokkien pituudet ja Other-osuus ennen erillisvientiä. Kokeile kulmarajan pyyhkäisyä vinolla testiviivalla. Vertaa myös [Split Pens](#node-splitpens).

- **Ohjaus** (2/2). Kierrä lähdettä hitaasti toleranssin yli. Seuraa erillislähtöjä Preview-portin rinnalla.
- **Koe** `P → P4`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-fadeout"></a>
#### [Fade Out](../src/defs/nodes/fadeout.js#L22) · `fadeout` · P2 · 2–4 htp

Näytä päätyhäivytyksen ja fyysisen noston ero profiilikuvassa. Lisää eri käyrät vedon alkuun ja loppuun. Vertaa myös [Brush Z](#node-brush_z).

- **Ohjaus** (9/9). [`fade`](../src/defs/nodes/fadeout.js#L13) 10 → 16, pisteitä 34 → 40.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 34 pistettä. Z-koe 1/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 665 mm, siirtymät 105 mm.

<a id="node-needlepunch"></a>
#### [Needle Punch](../src/defs/nodes/needlepunch.js#L24) · `needlepunch` · P1 · 0,5–1,5 htp

Sido depth-kentän sallittu alue profiiliin. Nykyinen 6 mm ylittää neulaviennin 2 mm rajan. Näytä yhdistetyt pistot. Vertaa myös [Needle Test](#node-needletest).

- **Ohjaus** (8/11). [`offset`](../src/defs/nodes/needlepunch.js#L14) 0 → 2, polkuja 219 → 220.
- **Koe** `P → P`, 0,4 ms. 219 polkua, 438 pistettä.
- **Jatkokoe.** Carve poisti kaikki pistot, koska niillä ei ole XY-pituutta.
- **Paperi.** 219 pistoa, 1 kynätaso. Neulavienti sallii yhden tason.

<a id="node-pencycle"></a>
#### [Pen Cycle](../src/defs/nodes/pencycle.js#L13) · `pencycle` · P2 · 0,5–1,5 htp

Lisää nimetty kynäsarja ja animoitava aloitusindeksi. Näytä ryhmien jakautuminen ennen värinvaihtoa. Vertaa myös [Set Pen](#node-setpen).

- **Ohjaus** (4/5). [`group`](../src/defs/nodes/pencycle.js#L7) 1 → 2, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-setpen"></a>
#### [Set Pen](../src/defs/nodes/setpen.js#L16) · `setpen` · P2 · 0,5–1,5 htp

Lisää usean kynän vaihtotaulukko ja ristiriitojen esikatselu. Ohjaa värivuorottelua kahden haaran valinnalla. Vertaa myös [Pen Cycle](#node-pencycle).

- **Ohjaus** (2/3). Vaihda kahden värjätyn haaran välillä Frame Togglella.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 1 kynä, piirto 654 mm, siirtymät 105 mm.

<a id="node-splitpens"></a>
#### [Split Pens](../src/defs/nodes/splitpens.js#L14) · `splitpens` · P1 · 0,5–1,5 htp

Tallenna esikatselukynä indeksillä ja näytä nykyinen nimi. Varoita saman nimisistä kynistä ja selaa tasoja ruuduittain. Vertaa myös [Set Pen](#node-setpen).

- **Ohjaus** (1/1). Valitse järjestyksessä eri kynälähdöt Sheetsillä. Preview on erillinen.
- **Koe** `P → P13`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-travelsort"></a>
#### [Travel Sort](../src/defs/nodes/travelsort.js#L15) · `travelsort` · P1 · 2–4 htp

Vertaa reitin pituutta lopullisessa kynäjärjestyksessä. Lisää pysäytyksiä kunnioittava lohkojako ja lukitse reitti sarjalle. Vertaa myös [Reverse](#node-reverse).

- **Ohjaus** (3/3). Näytä järjestyksen vaikutus paljastamalla lopullista reittiä Frame Splitillä.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-travelstop"></a>
#### [Travel Stop](../src/defs/nodes/travelstop.js#L12) · `travelstop` · P1 · 2–4 htp

Laske tauot vasta kynäryhmittelyn jälkeen. Näytä pisin yhtäjaksoinen veto ja tarjoa pitkän polun katkaisu matkarajalla. Vertaa myös [Travel Sort](#node-travelsort).

- **Ohjaus** (3/3). Vertaa taukokohtia toistossa muuttamalla every-arvoa pitkällä polkusarjalla.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="ryhma-pathops"></a>
### Polkujen käsittely (8)

[bridges](#node-bridges) · [joinends](#node-joinends) · [offset](#node-offset) · [reverse](#node-reverse) · [seams](#node-seams) · [simplify](#node-simplify) · [smooth](#node-smooth) · [trimext](#node-trimext)

<a id="node-bridges"></a>
#### [Bridges](../src/defs/nodes/bridges.js#L25) · `bridges` · P2 · 2–4 htp

Näytä hylätyt yhteydet syineen. Lisää toisensa leikkaavat sillat ohittava valinta ja säilytä minimiväli kärjissä. Vertaa myös [Network](#node-network).

- **Ohjaus** (9/12). [`trim`](../src/defs/nodes/bridges.js#L21) 0 → 1, jälki 671 → 669 mm.
- **Koe** `P → P`, alle 0,1 ms. 3 polkua, 9 pistettä. Z-koe 2/3.
- **Jatkokoe.** Simplifyn jälkeen 9 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 3 kynää, piirto 671 mm, siirtymät 259 mm.

<a id="node-joinends"></a>
#### [Join Ends](../src/defs/nodes/joinends.js#L12) · `joinends` · P1 · 2–4 htp

Näytä uudet liitokset eri värillä ja indeksoi päätepisteet. Ilmoita toisen kynän katoamisesta kun samePen on pois. Vertaa myös [Bridges](#node-bridges).

- **Ohjaus** (4/4). Kokeile kahden lähes kohtaavan viivan gap-kynnystä askelittain.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-offset"></a>
#### [Offset](../src/defs/nodes/offset.js#L13) · `offset` · P2 · 2–4 htp

Lisää kulmaliitoksen tyyppi ja piikin pituusraja. Näytä sisäänpäin kutistuvien silmukoiden katoaminen. Vertaa myös [Outline](#node-outline).

- **Ohjaus** (5/5). [`copies`](../src/defs/nodes/offset.js#L7) 2 → 3, polkuja 10 → 14.
- **Koe** `P → P`, 1 ms. 10 polkua, 3 285 pistettä. Z-koe 2/10.
- **Jatkokoe.** Simplifyn jälkeen 53 pistettä. Carven jälkeen 10 polkua.
- **Paperi.** 2 kynää, piirto 3 274 mm, siirtymät 930 mm.

<a id="node-reverse"></a>
#### [Reverse](../src/defs/nodes/reverse.js#L13) · `reverse` · P2 · 0,5–1,5 htp

Lisää suljetun polun aloituspisteen lukko ja suuntanuolet. Vaihda suuntaa ruuduittain kahden haaran välillä. Vertaa myös [Travel Sort](#node-travelsort).

- **Ohjaus** (1/2). Vaihda Switchillä alkuperäisen ja käännetyn polun välillä ennen Carvea.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 345 mm.

<a id="node-seams"></a>
#### [Shuffle Seams](../src/defs/nodes/seams.js#L21) · `seams` · P2 · 2–4 htp

Lisää saumakielto valitulle sektorille ja näytä päällepiirto millimetreinä. Merkitse overlapin avaamat silmukat. Vertaa myös [Travel Sort](#node-travelsort).

- **Ohjaus** (2/4). [`overlap`](../src/defs/nodes/seams.js#L19) 0 → 0,5, pisteitä 8 → 10.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 8 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 5 pistettä. Carven jälkeen 2 polkua. Simplify supisti alle kolmeen pisteeseen 1 suljetun polun.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-simplify"></a>
#### [Simplify](../src/defs/nodes/simplify.js#L7) · `simplify` · P1 · 2–4 htp

Korjaa ensin toistuva loppupiste ja suljetun kuvion kutistuminen janaksi. Näytä pistevähennys ja mitattu poikkeama. Lukitse terävät kulmat ja syvyyden ääriarvot toleranssia muutettaessa. Vertaa myös [Smooth](#node-smooth).

- **Ohjaus** (1/1). Pyyhkäise toleranssia tiheällä kaarella ja seuraa kulmien säilymistä.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** 10 mm neliö kutistui kahdeksi samaksi pisteeksi kun alkupiste toistui lopussa.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-smooth"></a>
#### [Smooth](../src/defs/nodes/smooth.js#L13) · `smooth` · P2 · 2–4 htp

Lisää kulmakynnys tekstin kärjille ja näytä iteroinnin aiheuttama kutistuma alkuperäisen päällä. Vertaa myös [Simplify](#node-simplify).

- **Ohjaus** (3/3). [`radius`](../src/defs/nodes/smooth.js#L10) 3 → 4,5, pisteitä 875 → 584.
- **Koe** `P → P`, 0,6 ms. 2 polkua, 875 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 30 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 647 mm, siirtymät 107 mm.

<a id="node-trimext"></a>
#### [Trim/Extend](../src/defs/nodes/trimext.js#L7) · `trimext` · P2 · 0,5–1,5 htp

Erota alku ja loppu. Interpoloi katkaisu tarkasti, sillä 0,25 mm säätö pyöristyy 0,5 mm näyteväliin. Vertaa myös [Carve](#node-carve).

- **Ohjaus** (1/1). [`ends`](../src/defs/nodes/trimext.js#L6) 2 → -2, pisteitä 9 → 466.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 9 pistettä. Z-koe 1/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 658 mm, siirtymät 106 mm.

<a id="ryhma-cutsplit"></a>
### Rajaus ja jako (8)

[chop](#node-chop) · [crop](#node-crop) · [eraser](#node-eraser) · [explosion](#node-explosion) · [rectcollage](#node-rectcollage) · [roundcanvas](#node-roundcanvas) · [scatter](#node-scatter) · [torn](#node-torn)

<a id="node-chop"></a>
#### [Chop](../src/defs/nodes/chop.js#L15) · `chop` · P2 · 0,5–1,5 htp

Lisää jako tasan N osaan ja valinta loppupalan yhdistämiselle. Näytä palojen ja kynänvaihtojen määrät erikseen. Vertaa myös [Frame Split](#node-frame_split).

- **Ohjaus** (7/7). [`length`](../src/defs/nodes/chop.js#L7) 12 → 19,5, polkuja 67 → 42.
- **Koe** `P → P`, 0,3 ms. 67 polkua, 1 442 pistettä. Z-koe 0/67.
- **Jatkokoe.** Simplifyn jälkeen 138 pistettä. Carven jälkeen 67 polkua.
- **Paperi.** 3 kynää, piirto 654 mm, siirtymät 1 651 mm. 1 nollaväli.

<a id="node-crop"></a>
#### [Crop](../src/defs/nodes/crop.js#L19) · `crop` · P1 · 2–4 htp

Lisää tarkka segmentin leikkaus ja pois rajattu osa toiseen lähtöön. Merkitse kapeat alueet joista näytteenotto voi hypätä yli. Vertaa myös [Container](#node-container).

- **Ohjaus** (5/5). [`x`](../src/defs/nodes/crop.js#L10) 40 → 90, pisteitä 813 → 549.
- **Koe** `P → P`, 0,1 ms. 2 polkua, 813 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 10 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 647 mm, siirtymät 102 mm. 1 nollaväli.

<a id="node-eraser"></a>
#### [Eraser](../src/defs/nodes/eraser.js#L28) · `eraser` · P2 · 2–4 htp

Lisää pyyhkimen liikeradan kertymä ja näytä poistuva muste. Yhdistä alueen etäisyyslaskenta. Vertaa myös [Container](#node-container).

- **Ohjaus** (7/10). [`gap`](../src/defs/nodes/eraser.js#L20) 0 → 4, pisteitä 391 → 372.
- **Koe** `P → P`, 0,1 ms. 4 polkua, 391 pistettä. Z-koe 0/4.
- **Jatkokoe.** Simplifyn jälkeen 10 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 2 kynää, piirto 383 mm, siirtymät 320 mm. 1 nollaväli.

<a id="node-explosion"></a>
#### [Explosion](../src/defs/nodes/explosion.js#L48) · `explosion` · P2 · 2–4 htp

Lisää räjähdyksen etenemisrintama ja rajojen ylityksen väritys. Lukitse sirpaleiden tunnisteet ruutujen välillä. Vertaa myös [Scatter](#node-scatter).

- **Ohjaus** (11/13). [`jitter`](../src/defs/nodes/explosion.js#L20) 0,35 → 0,45, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 99 mm. 1 piste arkin ulkopuolella.

<a id="node-rectcollage"></a>
#### [Rect Collage](../src/defs/nodes/rectcollage.js#L21) · `rectcollage` · P3 · 2–4 htp

Lisää osien kokojakauma ja reunojen kohdistustila. Näytä käyttämättömän alueen osuus. Vertaa myös [Tile Shuffle](#node-tileshuffle).

- **Ohjaus** (8/8). [`pieces`](../src/defs/nodes/rectcollage.js#L12) 8 → 10, polkuja 5 → 8.
- **Koe** `P → P`, 0,6 ms. 5 polkua, 268 pistettä. Z-koe 0/5.
- **Jatkokoe.** Simplifyn jälkeen 11 pistettä. Carven jälkeen 5 polkua.
- **Paperi.** 2 kynää, piirto 210 mm, siirtymät 468 mm.

<a id="node-roundcanvas"></a>
#### [Round Canvas](../src/defs/nodes/roundcanvas.js#L23) · `roundcanvas` · P2 · 2–4 htp

Lisää sisäreikä rengasrajaukseen ja mittaviiva pienimmälle säteelle. Näytä reunakynän päällekkäisyys. Vertaa myös [Container](#node-container).

- **Ohjaus** (10/10). [`radius`](../src/defs/nodes/roundcanvas.js#L12) 90 → 109, polkuja 4 → 3.
- **Koe** `P → P`, 0,3 ms. 4 polkua, 1 098 pistettä. Z-koe 0/4.
- **Jatkokoe.** Simplifyn jälkeen 74 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 3 kynää, piirto 1 078 mm, siirtymät 474 mm.

<a id="node-scatter"></a>
#### [Scatter](../src/defs/nodes/scatter.js#L12) · `scatter` · P3 · 2–4 htp

Lisää vetovoimakeskus ja etäisyyden käyrä. Näytä lähtö- ja loppupisteen välinen vektori. Vertaa myös [Explosion](#node-explosion).

- **Ohjaus** (4/4). [`offset`](../src/defs/nodes/scatter.js#L8) 8 → 12, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 113 mm.

<a id="node-torn"></a>
#### [Torn](../src/defs/nodes/torn.js#L41) · `torn` · P3 · 2–4 htp

Lisää repäisyn etenemä ja ulostulo kummallekin puoliskolle. Näytä repeämän minimileveys. Vertaa myös [Eraser](#node-eraser).

- **Ohjaus** (11/11). [`angle`](../src/defs/nodes/torn.js#L14) 38 → 20, jälki 613 → 630 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 5 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 613 mm, siirtymät 335 mm.

<a id="ryhma-transform"></a>
### Sijainti ja mittakaava (7)

[align](#node-align) · [fit_canvas](#node-fit_canvas) · [kierto](#node-kierto) · [mirror8](#node-mirror8) · [move_scale](#node-move_scale) · [skew](#node-skew) · [symmetry](#node-symmetry)

<a id="node-align"></a>
#### [Align](../src/defs/nodes/align.js#L14) · `align` · P2 · 0,5–1,5 htp

Lisää tasokohtainen kohdistus ja numeerinen siirtymän esikatselu. Keskitys ohittaa marginaalin, joten animoi jälkisiirtoa. Vertaa myös [Fit to Canvas](#node-fit_canvas).

- **Ohjaus** (3/3). Vaihtele marginaalia reunaan kohdistettuna, keskityksellä sillä ei ole vaikutusta.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 120 mm.

<a id="node-fit_canvas"></a>
#### [Fit to Canvas](../src/defs/nodes/fit_canvas.js#L13) · `fit_canvas` · P1 · 0,5–1,5 htp

Näytä laskettu kerroin ja ylitys molemmilla akseleilla. Valitse suoralle ei-nollainen mitta ja lukitse sovitus sarjan yli. Vertaa myös [Align](#node-align).

- **Ohjaus** (2/2). Animoi margin-arvoa Fit-tilassa tai lukitse kehys yhdellä vertailupolulla.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 852 mm, siirtymät 102 mm.

<a id="node-kierto"></a>
#### [Rotate](../src/defs/nodes/kierto.js#L11) · `kierto` · P2 · 0,5–1,5 htp

Tarjoa viimeiseen kulmaan ulottuva progressio. Nykyinen i/n jättää ainoan polun paikalleen, joten näytä viimeinen toteutuva kulma. Vertaa myös [Move / Scale](#node-move_scale).

- **Ohjaus** (3/3). [`deg`](../src/defs/nodes/kierto.js#L7) 15 → -21, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 109 mm.

<a id="node-mirror8"></a>
#### [Mirror](../src/defs/nodes/mirror8.js#L28) · `mirror8` · P2 · 0,5–1,5 htp

Poista valinnaisesti akselilla olevat kaksoisvedot. Näytä peilausakselit ja niiden leikkauspiste. Vertaa myös [Symmetry](#node-symmetry).

- **Ohjaus** (3/3). [`cx`](../src/defs/nodes/mirror8.js#L11) 150 → 190, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 4 polkua, 14 pistettä. Z-koe 0/4.
- **Jatkokoe.** Simplifyn jälkeen 14 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 2 kynää, piirto 1 308 mm, siirtymät 490 mm.

<a id="node-move_scale"></a>
#### [Move / Scale](../src/defs/nodes/move_scale.js#L73) · `move_scale` · P1 · 2–4 htp

Lisää yhteinen kiintopisteen poiminta ja koko liikkeen peittoalue. Säilytä syvyys pelkässä XY-muunnoksessa. Vertaa myös [Rotate](#node-kierto).

- **Ohjaus** (6/14). [`scale`](../src/defs/nodes/move_scale.js#L48) 100 → 139, jälki 654 → 909 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-skew"></a>
#### [Skew](../src/defs/nodes/skew.js#L14) · `skew` · P2 · 0,5–1,5 htp

Näytä akseleiden yhteisvaikutus ruudukolla. Lisää pinta-alan säilyttävä vino siirto ja varoitus litistymisestä. Vertaa myös [Move / Scale](#node-move_scale).

- **Ohjaus** (3/3). [`skx`](../src/defs/nodes/skew.js#L10) 15 → 3, jälki 662 → 654 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 662 mm, siirtymät 94 mm.

<a id="node-symmetry"></a>
#### [Symmetry](../src/defs/nodes/symmetry.js#L13) · `symmetry` · P2 · 2–4 htp

Lisää sektorin esirajaus ja näytä saumojen kaksoisvedot. Säädä keskipistettä ilman kopioluettelon vaihtumista. Vertaa myös [Mirror](#node-mirror8).

- **Ohjaus** (3/5). [`folds`](../src/defs/nodes/symmetry.js#L7) 6 → 7, polkuja 12 → 14.
- **Koe** `P → P`, alle 0,1 ms. 12 polkua, 42 pistettä. Z-koe 0/12.
- **Jatkokoe.** Simplifyn jälkeen 42 pistettä. Carven jälkeen 12 polkua.
- **Paperi.** 2 kynää, piirto 3 924 mm, siirtymät 1 390 mm. 2 pistettä arkin ulkopuolella.

<a id="ryhma-fillstyle"></a>
### Täyttö ja tyyli (9)

[empty_fill](#node-empty_fill) · [fresnel](#node-fresnel) · [hatch](#node-hatch) · [mosaic](#node-mosaic) · [myceliumfill](#node-myceliumfill) · [patternfill](#node-patternfill) · [rayfill](#node-rayfill) · [shade](#node-shade) · [tyylita](#node-tyylita)

<a id="node-empty_fill"></a>
#### [Empty Fill](../src/defs/nodes/empty_fill.js#L27) · `empty_fill` · P2 · 2–4 htp

Lisää täyttämättä jääneiden taskujen tunnistus ja järjestä lyhyet vedot alueittain nostojen vähentämiseksi. Vertaa myös [BG Fill](#node-bg_fill).

- **Ohjaus** (9/9). [`angle`](../src/defs/nodes/empty_fill.js#L16) 0 → 18, polkuja 3 906 → 3 796.
- **Koe** `P → P`, 23 ms. 3 906 polkua, 57 984 pistettä. Z-koe 2/3 906.
- **Jatkokoe.** Simplifyn jälkeen 30 619 pistettä. Carven jälkeen 3 906 polkua.
- **Paperi.** 3 kynää, piirto 48 213 mm, siirtymät 39 925 mm.

<a id="node-fresnel"></a>
#### [Fresnel Lens](../src/defs/nodes/fresnel.js#L42) · `fresnel` · P1 · 0,5–1,5 htp

Nolla-askel toisti apukehän. Tarkista zoneW myös apukuvan silmukassa ennen kehien laskentaa. Lisää porrastetun taiton profiilinäkymä. Vertaa myös [Lens](#node-lens).

- **Ohjaus** (8/9). [`radius`](../src/defs/nodes/fresnel.js#L11) 180 → 228, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 937 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 91 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 656 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-hatch"></a>
#### [Hatch Fill](../src/defs/nodes/hatch.js#L17) · `hatch` · P1 · 2–4 htp

Nolla-askel toisti saman rivin. Estä spacing ≤ 0 ennen rivisilmukkaa. Lisää reiät säilyttävä reittien yhdistely ja kulmaparin yhteinen esikatselu. Vertaa myös [Pattern Fill](#node-patternfill).

- **Ohjaus** (8/9). [`angle`](../src/defs/nodes/hatch.js#L9) 45 → 63, jälki 6 054 → 6 055 mm.
- **Koe** `P → P`, 0,1 ms. 76 polkua, 155 pistettä. Z-koe 2/76.
- **Jatkokoe.** Simplifyn jälkeen 155 pistettä. Carven jälkeen 76 polkua.
- **Paperi.** 2 kynää, piirto 6 054 mm, siirtymät 485 mm.

<a id="node-mosaic"></a>
#### [Mosaic](../src/defs/nodes/mosaic.js#L71) · `mosaic` · P2 · 2–4 htp

Lisää saumaleveyden tarkistus laattakohtaisesti ja erillinen laastin rajaviivojen lähtö. Vertaa myös [Cellular Mosaic Displace](#node-cellular_mosaic).

- **Ohjaus** (19/19). [`tile`](../src/defs/nodes/mosaic.js#L40) 4 → 5,8, polkuja 3 193 → 1 560.
- **Koe** `P T → P`, 76,7 ms. 3 193 polkua, 12 922 pistettä. Z-koe 0/3 193.
- **Jatkokoe.** Simplifyn jälkeen 12 809 pistettä. Carven jälkeen 3 193 polkua.
- **Paperi.** 4 kynää, piirto 42 519 mm, siirtymät 86 303 mm.

<a id="node-myceliumfill"></a>
#### [Mycelium Fill](../src/defs/nodes/myceliumfill.js#L21) · `myceliumfill` · P3 · 2–4 htp

Lisää ravinnepisteiden kartta ja näytä kapeikkojen läpi päässeet säikeet. Vertaa myös [Hatch Fill](#node-hatch).

- **Ohjaus** (8/8). [`width`](../src/defs/nodes/myceliumfill.js#L13) 4 → 6, pisteitä 2 611 → 2 601.
- **Koe** `P → P`, 3,4 ms. 14 polkua, 2 611 pistettä. Z-koe 2/14.
- **Jatkokoe.** Simplifyn jälkeen 199 pistettä. Carven jälkeen 14 polkua.
- **Paperi.** 3 kynää, piirto 3 259 mm, siirtymät 1 205 mm.

<a id="node-patternfill"></a>
#### [Pattern Fill](../src/defs/nodes/patternfill.js#L26) · `patternfill` · P2 · 2–4 htp

Lisää kuvion yhteinen origo erillisille alueille ja esikatsele pienimmät reunapalat. Vertaa myös [Hatch Fill](#node-hatch).

- **Ohjaus** (12/13). [`angle`](../src/defs/nodes/patternfill.js#L14) 45 → 63, polkuja 1 059 → 1 052.
- **Koe** `P → P`, 5,2 ms. 1 059 polkua, 6 152 pistettä. Z-koe 2/1 059.
- **Jatkokoe.** Simplifyn jälkeen 2 121 pistettä. Carven jälkeen 1 059 polkua.
- **Paperi.** 3 kynää, piirto 3 615 mm, siirtymät 6 964 mm.

<a id="node-rayfill"></a>
#### [Ray Fill](../src/defs/nodes/rayfill.js#L187) · `rayfill` · P2 · 2–4 htp

Lisää keskusten painotettu kilpailu ja merkitse alueet joihin yksikään säde ei yllä. Vertaa myös [Hatch Fill](#node-hatch).

- **Ohjaus** (12/15). [`coreGap`](../src/defs/nodes/rayfill.js#L23) 0 → 2, jälki 19 115 → 18 303 mm.
- **Koe** `P → P`, 0,4 ms. 408 polkua, 819 pistettä. Z-koe 2/408.
- **Jatkokoe.** Simplifyn jälkeen 819 pistettä. Carven jälkeen 408 polkua.
- **Paperi.** 3 kynää, piirto 19 115 mm, siirtymät 385 mm.

<a id="node-shade"></a>
#### [Shade](../src/defs/nodes/shade.js#L39) · `shade` · P2 · 2–4 htp

Lisää erillinen varjo- ja valolähtö. Näytä tasojen yhteenlaskettu mustepituus valon paikkaa siirrettäessä. Vertaa myös [Pattern Fill](#node-patternfill).

- **Ohjaus** (19/19). [`angle`](../src/defs/nodes/shade.js#L25) 30 → 48, polkuja 669 → 696.
- **Koe** `P → P`, 43 ms. 669 polkua, 20 425 pistettä. Z-koe 2/669.
- **Jatkokoe.** Simplifyn jälkeen 1 523 pistettä. Carven jälkeen 669 polkua.
- **Paperi.** 3 kynää, piirto 13 693 mm, siirtymät 31 708 mm.

<a id="node-tyylita"></a>
#### [Apply Style](../src/defs/nodes/tyylita.js#L7) · `tyylita` · P1 · 0,5–1,5 htp

Näytä viivatyylin tuottama vetomäärä ja 5 000 jakson katkaisu. Animoi syöttävän Stroke-noden vaihetta. Vertaa myös [Stroke](#node-viiva).

- **Ohjaus** (ei omia parametreja). Kytke Stroke tyylituloon ja vaiheista katkoviiva sen phase-arvolla.
- **Koe** `P T → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="ryhma-dec"></a>
### Koristeet (6)

[coil](#node-coil) · [endcaps](#node-endcaps) · [fur](#node-fur) · [outline](#node-outline) · [ripple_chain](#node-ripple_chain) · [stamp](#node-stamp)

<a id="node-coil"></a>
#### [Coil](../src/defs/nodes/coil.js#L13) · `coil` · P2 · 2–4 htp

Lisää vaihteleva nousu kaaripituuden mukaan ja varoita kun kierukka taittuu sisäkaarteen yli. Vertaa myös [Zigzag Path](#node-zigzag_path).

- **Ohjaus** (4/5). [`radius`](../src/defs/nodes/coil.js#L7) 3 → 4,4, pisteitä 4 417 → 6 543.
- **Koe** `P → P`, 1,3 ms. 2 polkua, 4 417 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 1 804 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 3 122 mm, siirtymät 107 mm. Pisin veto 2 009 mm.

<a id="node-endcaps"></a>
#### [End Caps](../src/defs/nodes/endcaps.js#L14) · `endcaps` · P2 · 0,5–1,5 htp

Lisää eri symboli kumpaankin päähän ja ohita lyhyet viivat joiden merkit osuvat päällekkäin. Vertaa myös [Stamp](#node-stamp).

- **Ohjaus** (5/6). [`size`](../src/defs/nodes/endcaps.js#L9) 3 → 4,25, jälki 660 → 663 mm.
- **Koe** `P → P`, alle 0,1 ms. 4 polkua, 11 pistettä. Z-koe 2/4.
- **Jatkokoe.** Simplifyn jälkeen 11 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 2 kynää, piirto 660 mm, siirtymät 108 mm.

<a id="node-fur"></a>
#### [Fur](../src/defs/nodes/fur.js#L17) · `fur` · P3 · 0,5–1,5 htp

Lisää karvan harjaussuunta ja pehmenevä kärkivyöhyke. Näytä karvojen määrä suhteessa isäntäviivaan. Vertaa myös [Fray](#node-fray).

- **Ohjaus** (8/9). [`length`](../src/defs/nodes/fur.js#L8) 5 → 7,75, jälki 1 466 → 1 912 mm.
- **Koe** `P → P`, 0,1 ms. 221 polkua, 445 pistettä. Z-koe 2/221.
- **Jatkokoe.** Simplifyn jälkeen 445 pistettä. Carven jälkeen 221 polkua.
- **Paperi.** 2 kynää, piirto 1 466 mm, siirtymät 1 344 mm.

<a id="node-outline"></a>
#### [Outline](../src/defs/nodes/outline.js#L13) · `outline` · P2 · 2–4 htp

Lisää päätyjen muoto ja eri leveys molemmille puolille. Merkitse itseristeykset ennen siivousta. Vertaa myös [Offset](#node-offset).

- **Ohjaus** (4/5). [`width`](../src/defs/nodes/outline.js#L7) 2 → 3,1, pisteitä 2 631 → 1 700.
- **Koe** `P → P`, 0,5 ms. 3 polkua, 2 631 pistettä. Z-koe 0/3.
- **Jatkokoe.** Simplifyn jälkeen 31 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 2 kynää, piirto 1 319 mm, siirtymät 109 mm.

<a id="node-ripple_chain"></a>
#### [Ripple Chain](../src/defs/nodes/ripple_chain.js#L25) · `ripple_chain` · P3 · 2–4 htp

Lisää lähteittäin viivästetty renkaiden synty ja merkitse liian lähelle toisiaan sulkeutuvat aallot. Vertaa myös [Ripple](#node-ripple).

- **Ohjaus** (13/13). [`wave`](../src/defs/nodes/ripple_chain.js#L14) 0,5 → 0,6, polkuja 510 → 504.
- **Koe** `P2 T → P`, 0,6 ms. 510 polkua, 9 921 pistettä. Z-koe 0/510.
- **Jatkokoe.** Simplifyn jälkeen 5 152 pistettä. Carven jälkeen 510 polkua.
- **Paperi.** 1 kynä, piirto 6 608 mm, siirtymät 1 301 mm.

<a id="node-stamp"></a>
#### [Stamp](../src/defs/nodes/stamp.js#L19) · `stamp` · P2 · 2–4 htp

Näytä oman motiivin kiinnityspiste ja tarjoa välistys suhteessa motiivin leveyteen. Merkitse viereiseen leimaan osuvat kuviot. Vertaa myös [Copy to Points](#node-copypoints).

- **Ohjaus** (11/11). [`angle`](../src/defs/nodes/stamp.js#L13) 0 → 36, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P2 → P`, 0,1 ms. 132 polkua, 462 pistettä. Z-koe 0/132.
- **Jatkokoe.** Simplifyn jälkeen 462 pistettä. Carven jälkeen 132 polkua.
- **Paperi.** 1 kynä, piirto 632 mm, siirtymät 719 mm.

<a id="ryhma-deform"></a>
### Muodonmuutokset (36)

[aaltoilu](#node-aaltoilu) · [barbed_wire](#node-barbed_wire) · [bitcrush](#node-bitcrush) · [cagewarp](#node-cagewarp) · [carve](#node-carve) · [cellular_mosaic](#node-cellular_mosaic) · [displaceimg](#node-displaceimg) · [echo](#node-echo) · [flash_distort](#node-flash_distort) · [fold](#node-fold) · [fourier](#node-fourier) · [fray](#node-fray) · [glitch](#node-glitch) · [glitch3d](#node-glitch3d) · [glitch_loom](#node-glitch_loom) · [granulate](#node-granulate) · [handdrawn](#node-handdrawn) · [inflate3d](#node-inflate3d) · [ink_relief](#node-ink_relief) · [jitter](#node-jitter) · [kaleidoscope](#node-kaleidoscope) · [lens](#node-lens) · [magnet](#node-magnet) · [origami_glitch_fold](#node-origami_glitch_fold) · [sdfcontours](#node-sdfcontours) · [smear](#node-smear) · [squiggle](#node-squiggle) · [stretch](#node-stretch) · [stripediscs](#node-stripediscs) · [tangle](#node-tangle) · [tileshuffle](#node-tileshuffle) · [topolar](#node-topolar) · [view3d](#node-view3d) · [warp](#node-warp) · [wind](#node-wind) · [zigzag_path](#node-zigzag_path)

<a id="node-aaltoilu"></a>
#### [Wave](../src/defs/nodes/aaltoilu.js#L11) · `aaltoilu` · P2 · 0,5–1,5 htp

Merkitse phase radiaaneiksi ja sovita aallot suljetun polun pituuteen. Tarkista sauman normaali molemmilta puolilta. Vertaa myös [Zigzag Path](#node-zigzag_path).

- **Ohjaus** (3/3). [`amp`](../src/defs/nodes/aaltoilu.js#L7) 3 → 5, jälki 715 → 810 mm.
- **Koe** `P → P`, 0,3 ms. 2 polkua, 304 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 216 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 715 mm, siirtymät 105 mm.

<a id="node-barbed_wire"></a>
#### [Barbed Wire](../src/defs/nodes/barbed_wire.js#L72) · `barbed_wire` · P3 · 2–4 htp

Lisää harvennus jyrkissä mutkissa ja näytä koristeiden ulottuma perusviivan kummallakin puolella. Vertaa myös [Fray](#node-fray).

- **Ohjaus** (12/14). [`twist`](../src/defs/nodes/barbed_wire.js#L58) 9 → 12,5, pisteitä 2 364 → 1 794.
- **Koe** `P → P`, 0,4 ms. 112 polkua, 2 364 pistettä. Z-koe 0/112.
- **Jatkokoe.** Simplifyn jälkeen 667 pistettä. Carven jälkeen 112 polkua.
- **Paperi.** 2 kynää, piirto 2 519 mm, siirtymät 1 155 mm.

<a id="node-bitcrush"></a>
#### [Bitcrush](../src/defs/nodes/bitcrush.js#L15) · `bitcrush` · P2 · 0,5–1,5 htp

Lisää napsautusruudukon origo ja näytä kvantisoinnissa kokonaan hävinneet silmukat. Vertaa myös [Simplify](#node-simplify).

- **Ohjaus** (3/3). [`depth`](../src/defs/nodes/bitcrush.js#L12) 2 → 3, jälki 656 → 663 mm.
- **Koe** `P → P`, 0,1 ms. 2 polkua, 165 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 47 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 656 mm, siirtymät 104 mm.

<a id="node-cagewarp"></a>
#### [Cage Warp](../src/defs/nodes/cagewarp.js#L17) · `cagewarp` · P2 · 2–4 htp

Lisää käsin siirrettävät sisäsolmut ja väritä nurin kääntyneet solut. Säilytä reunalukitus. Vertaa myös [Warp](#node-warp).

- **Ohjaus** (5/5). [`amount`](../src/defs/nodes/cagewarp.js#L12) 12 → 16, jälki 675 → 684 mm.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 437 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 36 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 675 mm, siirtymät 106 mm.

<a id="node-carve"></a>
#### [Carve](../src/defs/nodes/carve.js#L15) · `carve` · P1 · 2–4 htp

Interpoloi katkaisun Z ja varoita pistotyöstä. Lisää koko piirroksen yhteinen kaaripituuskello ja esikatsele kynä ylhäällä kuljettavat välit. Vertaa myös [Frame Split](#node-frame_split).

- **Ohjaus** (3/3). [`t0`](../src/defs/nodes/carve.js#L11) 0 → 0,1, pisteitä 7 → 8.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Koko väli säilyttää syvyyden. Osaväli 0–0,5 menetti sen Brush Z -kokeessa.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-cellular_mosaic"></a>
#### [Cellular Mosaic Displace](../src/defs/nodes/cellular_mosaic.js#L16) · `cellular_mosaic` · P3 · 2–4 htp

Lisää sidottu saumapari vierekkäisiin soluihin ja näytä sirpaleiden lyhin reuna. Vertaa myös [Tile Shuffle](#node-tileshuffle).

- **Ohjaus** (4/4). [`scale`](../src/defs/nodes/cellular_mosaic.js#L12) 12 → 15,5, polkuja 61 → 50.
- **Koe** `P → P`, 0,3 ms. 61 polkua, 1 310 pistettä. Z-koe 0/61.
- **Jatkokoe.** Simplifyn jälkeen 123 pistettä. Carven jälkeen 61 polkua.
- **Paperi.** 2 kynää, piirto 624 mm, siirtymät 352 mm.

<a id="node-displaceimg"></a>
#### [Displace by Image](../src/defs/nodes/displaceimg.js#L20) · `displaceimg` · P2 · 2–4 htp

Lisää valoisuuden gradientin suuntaan siirtävä tila ja esikatsele vektorikenttä lähdekuvan päällä. Vertaa myös [Image](#node-image).

- **Ohjaus** (7/7). [`angle`](../src/defs/nodes/displaceimg.js#L15) 90 → 126, jälki 654 → 644 mm.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 657 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 9 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 106 mm. 1 nollaväli.

<a id="node-echo"></a>
#### [Echo](../src/defs/nodes/echo.js#L20) · `echo` · P2 · 0,5–1,5 htp

Lisää kopioiden vaimenemiskäyrä harventamalla vetoja hallitusti. Näytä viimeisen kaiun mittakaava. Vertaa myös [Array](#node-array).

- **Ohjaus** (8/8). [`rot`](../src/defs/nodes/echo.js#L14) 0 → 18, jälki 3 270 → 3 267 mm.
- **Koe** `P → P`, alle 0,1 ms. 10 polkua, 35 pistettä. Z-koe 2/10.
- **Jatkokoe.** Simplifyn jälkeen 35 pistettä. Carven jälkeen 10 polkua.
- **Paperi.** 2 kynää, piirto 3 270 mm, siirtymät 947 mm.

<a id="node-flash_distort"></a>
#### [Flash Distort](../src/defs/nodes/flash_distort.js#L65) · `flash_distort` · P3 · 2–4 htp

Lisää leikkauskaistojen lukittu rytmisarja ja näytä sulkemisen tuomat ylimääräiset vedot. Vertaa myös [Glitch](#node-glitch).

- **Ohjaus** (9/9). [`shift`](../src/defs/nodes/flash_distort.js#L16) 14 → 22, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, 0,1 ms. 13 polkua, 37 pistettä. Z-koe 0/13.
- **Jatkokoe.** Simplifyn jälkeen 37 pistettä. Carven jälkeen 13 polkua.
- **Paperi.** 2 kynää, piirto 1 374 mm, siirtymät 484 mm.

<a id="node-fold"></a>
#### [Fold](../src/defs/nodes/fold.js#L17) · `fold` · P2 · 2–4 htp

Lisää kiinteän sauman poiminta ja kuvakulma taitoksen tarkastamiseen. Näytä laskostuksen päällekkäiset kohdat. Vertaa myös [Pleat](#node-pleat).

- **Ohjaus** (5/5). [`gain`](../src/defs/nodes/fold.js#L11) 1,5 → 1,75, jälki 978 → 1 139 mm.
- **Koe** `P → P`, 0,1 ms. 2 polkua, 820 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 16 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 978 mm, siirtymät 202 mm. 1 nollaväli.

<a id="node-fourier"></a>
#### [Fourier](../src/defs/nodes/fourier.js#L15) · `fourier` · P2 · 2–4 htp

Tallenna 256 näytteen kertoimet harmoniamäärän säätöä varten. Näytä poikkeama ja erottele apuympyrät omaan lähtöön. Vertaa myös [Smooth](#node-smooth).

- **Ohjaus** (3/3). [`harm`](../src/defs/nodes/fourier.js#L11) 8 → 14, jälki 641 → 646 mm.
- **Koe** `P → P`, 0,7 ms. 2 polkua, 259 pistettä. Z-koe 1/2.
- **Jatkokoe.** Simplifyn jälkeen 51 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 641 mm, siirtymät 111 mm.

<a id="node-fray"></a>
#### [Fray](../src/defs/nodes/fray.js#L107) · `fray` · P2 · 2–4 htp

Lisää rispaantumisen eteneminen vain valitulla kaarivälillä. Korosta roikkuvien päiden törmäykset. Vertaa myös [Fur](#node-fur).

- **Ohjaus** (25/25). [`waveAmp`](../src/defs/nodes/fray.js#L30) 1,2 → 1,7, polkuja 143 → 142.
- **Koe** `P → P`, 4 ms. 143 polkua, 18 846 pistettä. Z-koe 2/143.
- **Jatkokoe.** Simplifyn jälkeen 5 679 pistettä. Carven jälkeen 143 polkua.
- **Paperi.** 6 kynää, piirto 11 368 mm, siirtymät 14 324 mm. 55 alle 0,1 mm pisteväliä.

<a id="node-glitch"></a>
#### [Glitch](../src/defs/nodes/glitch.js#L12) · `glitch` · P3 · 0,5–1,5 htp

Lisää siirtymiin paikallinen lukitus ja esikatsele pois jätetyt jaksot haamuna. Vertaa myös [Flash Distort](#node-flash_distort).

- **Ohjaus** (4/4). [`amount`](../src/defs/nodes/glitch.js#L7) 20 → 30, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-glitch3d"></a>
#### [3D Glitch](../src/defs/nodes/glitch3d.js#L23) · `glitch3d` · P3 · 2–4 htp

Lisää eri syvyystasojen aikaviive ja havainnollista kaistojen keskinäiset peitot. Vertaa myös [3D View](#node-view3d).

- **Ohjaus** (9/10). [`scale`](../src/defs/nodes/glitch3d.js#L13) 50 → 61, polkuja 43 → 41.
- **Koe** `P → P`, 0,3 ms. 43 polkua, 545 pistettä. Z-koe 0/43.
- **Jatkokoe.** Simplifyn jälkeen 117 pistettä. Carven jälkeen 43 polkua.
- **Paperi.** 2 kynää, piirto 548 mm, siirtymät 289 mm.

<a id="node-glitch_loom"></a>
#### [Glitch Loom](../src/defs/nodes/glitch_loom.js#L17) · `glitch_loom` · P3 · 2–4 htp

Lisää loimi- ja kudelähtö sekä vuorotteleva katkorytmi. Näytä pisin yhtenäinen lanka. Vertaa myös [Fray](#node-fray).

- **Ohjaus** (5/5). [`shift`](../src/defs/nodes/glitch_loom.js#L13) 20 → 26, jälki 769 → 764 mm.
- **Koe** `P → P`, 0,2 ms. 61 polkua, 741 pistettä. Z-koe 0/61.
- **Jatkokoe.** Simplifyn jälkeen 159 pistettä. Carven jälkeen 61 polkua.
- **Paperi.** 2 kynää, piirto 769 mm, siirtymät 891 mm.

<a id="node-granulate"></a>
#### [Granulate](../src/defs/nodes/granulate.js#L18) · `granulate` · P2 · 2–4 htp

Lisää etäisyyteen perustuva jyväkoon säätö ja näytä tavoitejakauman lisäksi toteutuneet pituudet. Vertaa myös [Chop](#node-chop).

- **Ohjaus** (6/6). [`rotate`](../src/defs/nodes/granulate.js#L14) 12 → 21, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, 0,4 ms. 93 polkua, 1 036 pistettä. Z-koe 0/93.
- **Jatkokoe.** Simplifyn jälkeen 190 pistettä. Carven jälkeen 93 polkua.
- **Paperi.** 2 kynää, piirto 566 mm, siirtymät 376 mm. 1 lyhyt veto.

<a id="node-handdrawn"></a>
#### [Hand Drawn](../src/defs/nodes/handdrawn.js#L20) · `handdrawn` · P2 · 0,5–1,5 htp

Lisää kynäkohtainen pysyvä käsiala ja säädä nopean vapinan osuutta erikseen hitaasta poikkeamasta esimerkkivedolla. Vertaa myös [Jitter](#node-jitter).

- **Ohjaus** (6/7). [`waveLen`](../src/defs/nodes/handdrawn.js#L13) 30 → 41, jälki 656 → 655 mm.
- **Koe** `P → P`, 0,1 ms. 2 polkua, 328 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 34 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 656 mm, siirtymät 107 mm.

<a id="node-inflate3d"></a>
#### [2D to 3D](../src/defs/nodes/inflate3d.js#L45) · `inflate3d` · P2 · 5–9 htp

Näytä kolmioarvio ennen pinnan luontia. Lisää lähtöleikkauksen poiminta syvyyskartasta ja merkitse avonaiset reunat. Vertaa myös [Blob Mesh](#node-blobmesh).

- **Ohjaus** (16/28). [`depth`](../src/defs/nodes/inflate3d.js#L13) 42 → 57, polkuja 935 → 934.
- **Koe** `P T → P2 V`, 129,2 ms. 935 polkua, 7 055 pistettä. Mesh Slice sai verkosta 286 polkua. Z-koe 0/935.
- **Jatkokoe.** Simplifyn jälkeen 1 965 pistettä. Carven jälkeen 935 polkua.
- **Paperi.** 1 kynä, piirto 25 753 mm, siirtymät 26 100 mm. 63 lyhyttä vetoa.

<a id="node-ink_relief"></a>
#### [Ink Relief](../src/defs/nodes/ink_relief.js#L32) · `ink_relief` · P2 · 2–4 htp

Näytä käsiteltyjen kulmien ja päälleajoalueiden määrä erikseen. Animoi määrää tiheällä ristikkosyötteellä. Vertaa myös [Join Ends](#node-joinends).

- **Ohjaus** (13/15). Tee syötteeseen päällekkäisiä vetoja ja ohjaa amount-arvoa Frame-käyrällä.
- **Koe** `P → P`, 0,4 ms. 2 polkua, 7 pistettä. Z-koe 2/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 105 mm.

<a id="node-jitter"></a>
#### [Jitter](../src/defs/nodes/jitter.js#L11) · `jitter` · P2 · 0,5–1,5 htp

Lisää päiden lukitus ja yhteinen kohina samassa kohdassa kohtaaville viivoille. Korosta auenneet liitokset. Vertaa myös [Hand Drawn](#node-handdrawn).

- **Ohjaus** (3/3). [`amp`](../src/defs/nodes/jitter.js#L7) 2 → 3,5, jälki 655 → 656 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 655 mm, siirtymät 103 mm.

<a id="node-kaleidoscope"></a>
#### [Kaleidoscope](../src/defs/nodes/kaleidoscope.js#L16) · `kaleidoscope` · P2 · 2–4 htp

Lisää sektorin sauman toleranssi ja väritys osumille jotka voi jatkaa nostamatta kynää. Vertaa myös [Symmetry](#node-symmetry).

- **Ohjaus** (4/4). [`rot`](../src/defs/nodes/kaleidoscope.js#L13) 0 → 36, pisteitä 396 → 378.
- **Koe** `P → P`, 0,2 ms. 12 polkua, 396 pistettä. Z-koe 0/12.
- **Jatkokoe.** Simplifyn jälkeen 36 pistettä. Carven jälkeen 12 polkua.
- **Paperi.** 2 kynää, piirto 306 mm, siirtymät 465 mm.

<a id="node-lens"></a>
#### [Lens](../src/defs/nodes/lens.js#L18) · `lens` · P2 · 0,5–1,5 htp

Lisää elliptinen linssi sekä vaikutuskäyrä säteen kohdalla. Varoita paikallisesta suunnan kääntymisestä. Vertaa myös [Fresnel Lens](#node-fresnel).

- **Ohjaus** (3/5). [`radius`](../src/defs/nodes/lens.js#L10) 90 → 119, jälki 666 → 679 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 666 mm, siirtymät 105 mm.

<a id="node-magnet"></a>
#### [Magnet](../src/defs/nodes/magnet.js#L16) · `magnet` · P3 · 2–4 htp

Lisää toisen navan syöte ja neutraalin alueen opaste. Näytä kuinka lähelle napaa vedot pakkautuvat. Vertaa myös [Lens](#node-lens).

- **Ohjaus** (5/5). [`radius`](../src/defs/nodes/magnet.js#L9) 70 → 94, jälki 662 → 672 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 662 mm, siirtymät 105 mm.

<a id="node-origami_glitch_fold"></a>
#### [Origami Glitch Fold](../src/defs/nodes/origami_glitch_fold.js#L53) · `origami_glitch_fold` · P3 · 2–4 htp

Lisää peräkkäisten taitosten historia ja merkitse kumpi puoli taittuu missäkin vaiheessa. Vertaa myös [Fold](#node-fold).

- **Ohjaus** (5/7). [`angle`](../src/defs/nodes/origami_glitch_fold.js#L11) 45 → 81, jälki 648 → 653 mm.
- **Koe** `P → P`, 0,1 ms. 2 polkua, 657 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 14 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 648 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-sdfcontours"></a>
#### [SDF Contours](../src/defs/nodes/sdfcontours.js#L21) · `sdfcontours` · P2 · 2–4 htp

Näytä ohuimpien kannasten leveys suhteessa solukokoon. Lisää paikallinen tarkennus haarautumiskohdissa. Vertaa myös [Offset](#node-offset).

- **Ohjaus** (8/8). [`start`](../src/defs/nodes/sdfcontours.js#L12) 3 → 4,5, pisteitä 1 179 → 1 195.
- **Koe** `P → P`, 54,2 ms. 5 polkua, 1 179 pistettä. Z-koe 2/5.
- **Jatkokoe.** Simplifyn jälkeen 148 pistettä. Carven jälkeen 5 polkua.
- **Paperi.** 3 kynää, piirto 2 536 mm, siirtymät 118 mm. 3 nollaväliä.

<a id="node-smear"></a>
#### [Smear](../src/defs/nodes/smear.js#L24) · `smear` · P3 · 0,5–1,5 htp

Lisää reunasta lyhenevä jälki ja esikatsele sillat joiden pituus ylittää valitun alueen. Vertaa myös [Stretch](#node-stretch).

- **Ohjaus** (8/8). [`zx`](../src/defs/nodes/smear.js#L14) 20 → 60, polkuja 6 → 7.
- **Koe** `P → P`, 0,2 ms. 6 polkua, 235 pistettä. Z-koe 0/6.
- **Jatkokoe.** Simplifyn jälkeen 16 pistettä. Carven jälkeen 6 polkua.
- **Paperi.** 2 kynää, piirto 603 mm, siirtymät 506 mm.

<a id="node-squiggle"></a>
#### [Squiggle](../src/defs/nodes/squiggle.js#L18) · `squiggle` · P3 · 0,5–1,5 htp

Lisää korkeustasojen rytmisarja ja vaiheiden lukitus vierekkäisillä poluilla. Näytä pienin aallonväli. Vertaa myös [Wave](#node-aaltoilu).

- **Ohjaus** (3/5). [`amp`](../src/defs/nodes/squiggle.js#L13) 2,5 → 3,9, jälki 1 531 → 2 321 mm.
- **Koe** `P → P`, 0,4 ms. 2 polkua, 1 311 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 1 308 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 1 531 mm, siirtymät 108 mm.

<a id="node-stretch"></a>
#### [Stretch](../src/defs/nodes/stretch.js#L46) · `stretch` · P2 · 2–4 htp

Lisää venymäraja ja paikallinen mittaruudukko joka paljastaa pakopisteen lähellä litistyvät kohdat. Vertaa myös [Smear](#node-smear).

- **Ohjaus** (10/12). [`angle`](../src/defs/nodes/stretch.js#L14) 0 → 36, jälki 825 → 868 mm.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 820 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 34 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 825 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-stripediscs"></a>
#### [Stripe Discs](../src/defs/nodes/stripediscs.js#L101) · `stripediscs` · P3 · 2–4 htp

Lisää levyjen välisen vaiheen lukitus ja merkitse kehälle syntyvät lyhyet viivanpäät. Vertaa myös [Moire Disc](#node-moire_disc).

- **Ohjaus** (16/19). [`radius`](../src/defs/nodes/stripediscs.js#L27) 24 → 35,5, polkuja 10 → 18.
- **Koe** `P → P`, 0,8 ms. 10 polkua, 24 pistettä. Z-koe 0/10.
- **Jatkokoe.** Simplifyn jälkeen 24 pistettä. Carven jälkeen 10 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 662 mm.

<a id="node-tangle"></a>
#### [Tangle Zone](../src/defs/nodes/tangle.js#L21) · `tangle` · P3 · 2–4 htp

Lisää sotkeuman purkaminen reunalta sisään sekä risteysmäärän vertailu lähtökuvaan. Vertaa myös [Jitter](#node-jitter).

- **Ohjaus** (8/8). [`scale`](../src/defs/nodes/tangle.js#L13) 0,05 → 0,075, jälki 770 → 729 mm.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 657 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 76 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 770 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-tileshuffle"></a>
#### [Tile Shuffle](../src/defs/nodes/tileshuffle.js#L18) · `tileshuffle` · P2 · 2–4 htp

Lisää ratkaistava liukupala ja lukittavat ruudut. Näytä katkeavat reunat jo ennen vaihtoa. Vertaa myös [Rect Collage](#node-rectcollage).

- **Ohjaus** (6/6). [`amount`](../src/defs/nodes/tileshuffle.js#L13) 0,6 → 0,5, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P → P`, 0,2 ms. 15 polkua, 846 pistettä. Z-koe 0/15.
- **Jatkokoe.** Simplifyn jälkeen 36 pistettä. Carven jälkeen 15 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 1 427 mm. 2 nollaväliä.

<a id="node-topolar"></a>
#### [To Polar](../src/defs/nodes/topolar.js#L18) · `topolar` · P2 · 2–4 htp

Lisää sauman hitsaustoleranssi ja näytä sisäkehän minimiaskel usealla kierroksella. Vertaa myös [Tracks](#node-radat).

- **Ohjaus** (6/6). [`turns`](../src/defs/nodes/topolar.js#L12) 1 → 1,25, jälki 629 → 768 mm.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 657 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 83 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 629 mm, siirtymät 275 mm. 1 nollaväli.

<a id="node-view3d"></a>
#### [3D View](../src/defs/nodes/view3d.js#L25) · `view3d` · P2 · 2–4 htp

Lisää perspektiivin lähileikkausohjain ja kameran kiertorata. Erota visuaalinen Z kynän syvyydestä. Vertaa myös [3D Glitch](#node-glitch3d).

- **Ohjaus** (8/12). [`persp`](../src/defs/nodes/view3d.js#L15) 0,5 → 0,6, jälki 899 → 894 mm.
- **Koe** `P → P`, alle 0,1 ms. 2 polkua, 7 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 899 mm, siirtymät 80 mm.

<a id="node-warp"></a>
#### [Warp](../src/defs/nodes/warp.js#L20) · `warp` · P2 · 2–4 htp

Näytä neljä kulmaa siirrettävinä kahvoina ja estä ristikkäinen nelikulmio valinnaisesti. Säilytä trY-avain vanhoille tiedostoille. Vertaa myös [Cage Warp](#node-cagewarp).

- **Ohjaus** (9/12). [`tlx`](../src/defs/nodes/warp.js#L8) 0 → 16, jälki 653 → 639 mm.
- **Koe** `P → P`, 0,2 ms. 2 polkua, 546 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 11 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 653 mm, siirtymät 105 mm. 1 nollaväli.

<a id="node-wind"></a>
#### [Wind](../src/defs/nodes/wind.js#L34) · `wind` · P2 · 2–4 htp

Lisää ajassa etenevä puuskarintama ja ankkureiden korostus. Näytä taipuman maksimi ennen leikkausta. Vertaa myös [Wave](#node-aaltoilu).

- **Ohjaus** (12/12). [`force`](../src/defs/nodes/wind.js#L18) 16 → 20, jälki 686 → 696 mm.
- **Koe** `P → P`, 0,1 ms. 2 polkua, 263 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 21 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 686 mm, siirtymät 105 mm.

<a id="node-zigzag_path"></a>
#### [Zigzag Path](../src/defs/nodes/zigzag_path.js#L36) · `zigzag_path` · P2 · 2–4 htp

Lisää sisämutkien automaattinen amplitudin kavennus ja merkitse suljetun reitin vaihekorjaus. Vertaa myös [Wave](#node-aaltoilu).

- **Ohjaus** (10/10). [`amp`](../src/defs/nodes/zigzag_path.js#L27) 4 → 5,75, jälki 2 227 → 3 127 mm.
- **Koe** `P → P`, 0,9 ms. 2 polkua, 1 836 pistettä. Z-koe 0/2.
- **Jatkokoe.** Simplifyn jälkeen 280 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 2 227 mm, siirtymät 105 mm.

<a id="ryhma-occlusion"></a>
### Peitto (1)

[occlude](#node-occlude)

<a id="node-occlude"></a>
#### [Occlude](../src/defs/nodes/occlude.js#L15) · `occlude` · P1 · 2–4 htp

Palauta puuttuva occlusion-ryhmä tai liitä node rajauksiin. Lisää syvyysjärjestys kynäkerroksista ja näytä katkaisukohdat sekä peittynyt pituus. Vertaa myös [Negative Space](#node-negspace).

- **Ohjaus** (3/3). [`gap`](../src/defs/nodes/occlude.js#L11) 0,8 → 2,05, pisteitä 126 → 122.
- **Koe** `P2 → P`, 0,4 ms. 4 polkua, 126 pistettä. Z-koe 2/4.
- **Jatkokoe.** Simplifyn jälkeen 11 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 2 kynää, piirto 747 mm, siirtymät 434 mm.

<a id="ryhma-distort"></a>
### Heijastus (1)

[ripple](#node-ripple)

<a id="node-ripple"></a>
#### [Ripple](../src/defs/nodes/ripple.js#L49) · `ripple` · P1 · 2–4 htp

Palauta puuttuva distort-ryhmä tai liitä node muodonmuutoksiin. Lisää liikkuva heijastusraja ja vaiheeltaan lukittu paluuaalto. Näytä alkuperäinen vesiraja. Vertaa myös [Ripple Chain](#node-ripple_chain).

- **Ohjaus** (9/14). [`amp`](../src/defs/nodes/ripple.js#L41) 2,5 → 3,3, jälki 942 → 946 mm.
- **Koe** `P → P`, 0,3 ms. 94 polkua, 504 pistettä. Z-koe 2/94.
- **Jatkokoe.** Simplifyn jälkeen 224 pistettä. Carven jälkeen 94 polkua.
- **Paperi.** 2 kynää, piirto 942 mm, siirtymät 875 mm.

<a id="ryhma-textimg"></a>
### Teksti ja kuvat (34)

[asciiart](#node-asciiart) · [braille](#node-braille) · [concrete](#node-concrete) · [crossstitch](#node-crossstitch) · [gcode_in](#node-gcode_in) · [glyphtone](#node-glyphtone) · [hersheytext](#node-hersheytext) · [image](#node-image) · [image_rasterise](#node-image_rasterise) · [image_underlay](#node-image_underlay) · [inkdecay](#node-inkdecay) · [lattice_type](#node-lattice_type) · [lettering](#node-lettering) · [lichen](#node-lichen) · [numerals](#node-numerals) · [photo_trace](#node-photo_trace) · [pointcloud](#node-pointcloud) · [portrait](#node-portrait) · [primitive_image](#node-primitive_image) · [receiptascii](#node-receiptascii) · [ribbontype](#node-ribbontype) · [runes](#node-runes) · [scribbletype](#node-scribbletype) · [signature](#node-signature) · [soundline](#node-soundline) · [stipple](#node-stipple) · [stitchtype](#node-stitchtype) · [svgimport](#node-svgimport) · [textpath](#node-textpath) · [traceimg](#node-traceimg) · [type_studio](#node-type_studio) · [typegrating](#node-typegrating) · [typerain](#node-typerain) · [viiva](#node-viiva)

<a id="node-asciiart"></a>
#### [ASCII Art](../src/defs/nodes/asciiart.js#L26) · `asciiart` · P2 · 0,5–1,5 htp

Järjestä oma merkkiramppi mitatun viivapituuden mukaan. Merkitse puuttuvat merkit ja näytä vaalein erotettava sävy. Vertaa myös [Glyph Halftone](#node-glyphtone).

- **Ohjaus** (11/12). [`aspect`](../src/defs/nodes/asciiart.js#L16) 1,7 → 1,8, polkuja 124 → 106.
- **Koe** `P T → P`, 0,3 ms. 124 polkua, 755 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 749 pistettä. Carven jälkeen 124 polkua.
- **Paperi.** 1 kynä, piirto 1 682 mm, siirtymät 3 043 mm.

<a id="node-braille"></a>
#### [Braille](../src/defs/nodes/braille.js#L91) · `braille` · P2 · 2–4 htp

Lisää solukohtainen esikatselu puuttuville merkeille ja keskipistelähtö. Tarkista peilaus pistotyön kääntöpuolelta. Vertaa myös [Numerals](#node-numerals).

- **Ohjaus** (9/9). [`scale`](../src/defs/nodes/braille.js#L15) 1 → 1,3, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,1 ms. 21 polkua, 168 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 105 pistettä. Carven jälkeen 21 polkua.
- **Paperi.** 1 kynä, piirto 77 mm, siirtymät 148 mm.

<a id="node-concrete"></a>
#### [Concrete Poetry](../src/defs/nodes/concrete.js#L189) · `concrete` · P1 · 0,5–1,5 htp

Suojaa myös liikkeetön sommittelu nollakokoiselta riviaskeleelta. Lisää perusrivien opaste ja kokonaisen rivin paljastus. Vertaa myös [Type Studio](#node-type_studio).

- **Ohjaus** (9/30). [`size`](../src/defs/nodes/concrete.js#L28) 7 → 10,5, polkuja 155 → 70.
- **Koe** `P T → P`, 0,2 ms. 155 polkua, 782 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 608 pistettä. Carven jälkeen 155 polkua.
- **Paperi.** 1 kynä, piirto 2 302 mm, siirtymät 2 023 mm.

<a id="node-crossstitch"></a>
#### [Cross Stitch](../src/defs/nodes/crossstitch.js#L29) · `crossstitch` · P2 · 2–4 htp

Lisää nurjan puolen siirtymien esikatselu. Erota pistokeskukset ristien ääriviivoista omalla vientivalinnalla. Vertaa myös [Stitch Type](#node-stitchtype).

- **Ohjaus** (14/15). [`pitch`](../src/defs/nodes/crossstitch.js#L14) 4 → 5, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P2`, 0,3 ms. 212 polkua, 1 696 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 060 pistettä. Carven jälkeen 212 polkua.
- **Paperi.** 1 kynä, piirto 519 mm, siirtymät 2 217 mm.

<a id="node-gcode_in"></a>
#### [G-code In](../src/defs/nodes/gcode_in.js#L94) · `gcode_in` · P1 · 2–4 htp

Näytä tunnistettu yksikkö, kynälogiikka ja ohitetut rivit. Lisää tuonnin vaiheittainen toisto alkuperäisessä järjestyksessä. Vertaa myös [Import SVG](#node-svgimport).

- **Ohjaus** (9/12). [`offx`](../src/defs/nodes/gcode_in.js#L22) 0 → 80, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, alle 0,1 ms. 1 polku, 3 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 64 mm, siirtymät 51 mm.

<a id="node-glyphtone"></a>
#### [Glyph Halftone](../src/defs/nodes/glyphtone.js#L34) · `glyphtone` · P2 · 2–4 htp

Lisää merkkikohtainen mustemittaus ja näytä sävyrajojen vaikutus valittujen symbolien jakaumaan. Vertaa myös [ASCII Art](#node-asciiart).

- **Ohjaus** (20/20). [`nscale`](../src/defs/nodes/glyphtone.js#L27) 0,012 → 0,016, polkuja 4 306 → 4 255.
- **Koe** `T → P`, 1,2 ms. 4 306 polkua, 24 282 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 16 605 pistettä. Carven jälkeen 4 306 polkua. Simplify supisti alle kolmeen pisteeseen 16 suljettua polkua.
- **Paperi.** 1 kynä, piirto 18 199 mm, siirtymät 22 073 mm. 168 alle 0,1 mm pisteväliä.

<a id="node-hersheytext"></a>
#### [Text](../src/defs/nodes/hersheytext.js#L17) · `hersheytext` · P2 · 2–4 htp

Lisää puuttuvien merkkien luettelo ja kynännostot minimoiva kirjainvälin liitos esikatselulla. Vertaa myös [Lettering](#node-lettering).

- **Ohjaus** (7/9). [`size`](../src/defs/nodes/hersheytext.js#L8) 20 → 27,5, jälki 310 → 426 mm.
- **Koe** `T → P`, alle 0,1 ms. 7 polkua, 36 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 36 pistettä. Carven jälkeen 7 polkua.
- **Paperi.** 1 kynä, piirto 310 mm, siirtymät 246 mm.

<a id="node-image"></a>
#### [Image](../src/defs/nodes/image.js#L414) · `image` · P1 · 2–4 htp

Nolla-askel toisti Scanline-rivin. Yhtenäistä cell-alaraja kaikissa renderöinneissä. Näytä käytetty lähde ja rasterikoko sekä tarjoa saman rajauksen rinnakkaisvertailu. Vertaa myös [Trace Image](#node-traceimg).

- **Ohjaus** (13/38). [`drawingWidth`](../src/defs/nodes/image.js#L12) 1,8 → 2,9, pisteitä 1 820 → 2 717.
- **Koe** `T P → P`, 9,4 ms. 117 polkua, 1 820 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 357 pistettä. Carven jälkeen 117 polkua.
- **Paperi.** 1 kynä, piirto 1 162 mm, siirtymät 9 572 mm.

<a id="node-image_rasterise"></a>
#### [Image Rasterise](../src/defs/nodes/image_rasterise.js#L99) · `image_rasterise` · P2 · 2–4 htp

Lisää painovärikohtainen peittokäyrä ja päällekkäisten rasterikulmien varoitus. Esikatsele levy kerrallaan. Vertaa myös [Halftone](#node-halftone).

- **Ohjaus** (20/24). [`scale`](../src/defs/nodes/image_rasterise.js#L17) 1,05 → 0,95, pisteitä 27 841 → 26 174.
- **Koe** `T → P`, 4,1 ms. 2 092 polkua, 27 841 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 17 571 pistettä. Carven jälkeen 2 092 polkua.
- **Paperi.** 1 kynä, piirto 21 646 mm, siirtymät 18 410 mm.

<a id="node-image_underlay"></a>
#### [Image Underlay](../src/defs/nodes/image_underlay.js#L119) · `image_underlay` · P2 · 0,5–1,5 htp

Kokoa kulmien jäännösvirheistä yhteinen millimetrilukema ja erota taustakuva vietävästä kehyksestä värillä. Vertaa myös [Photo Trace](#node-photo_trace).

- **Ohjaus** (19/19). Vertaa kalibrointia opacity-säädöllä. Muutos koskee taustaa, ei vietyä kehystä.
- **Koe** `– → P`, alle 0,1 ms. 1 polku, 4 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 887 mm, siirtymät 24 mm.

<a id="node-inkdecay"></a>
#### [Stamp / Ink Decay](../src/defs/nodes/inkdecay.js#L64) · `inkdecay` · P1 · 2–4 htp

Näytä muuttuneen leimajärjestyksen syy ja toista operaatiot aikajanalla. Pidä purku, lataus ja leimaus samassa suunnitelmassa. Vertaa myös [Stipple](#node-stipple).

- **Ohjaus** (41/48). Toista suunnitellut leimat aikajärjestyksessä. stampZ muutti tulostietoa, ensimmäisen lähdön polut säilyivät.
- **Koe** `P → P`, 1,7 ms. 690 polkua, 16 560 pistettä.
- **Paperi.** 690 esikatselupolkua. Käytä vain leimasuunnitelman omaa järjestystä ja aikamallia.

<a id="node-lattice_type"></a>
#### [Lattice Type](../src/defs/nodes/lattice_type.js#L176) · `lattice_type` · P3 · 2–4 htp

Lisää kirjainten läpi jatkuva tankojako ja merkitse tukkeutuvat sisäaukot ennen viivoitusta. Vertaa myös [Type Grating](#node-typegrating).

- **Ohjaus** (15/17). [`radius`](../src/defs/nodes/lattice_type.js#L14) 0,16 → 0,19, polkuja 1 756 → 2 124.
- **Koe** `T → P`, 2,9 ms. 1 756 polkua, 9 235 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 919 pistettä. Carven jälkeen 1 756 polkua.
- **Paperi.** 1 kynä, piirto 7 587 mm, siirtymät 16 194 mm.

<a id="node-lettering"></a>
#### [Lettering](../src/defs/nodes/lettering.js#L34) · `lettering` · P2 · 2–4 htp

Lisää kärjen kulman mukainen optinen kirjainväli ja pienimmän sisäaukon mitta ennen täyttöä. Vertaa myös [Text](#node-hersheytext).

- **Ohjaus** (17/20). [`depth`](../src/defs/nodes/lettering.js#L21) 7 → 11, polkuja 103 → 100.
- **Koe** `T → P`, 45,9 ms. 103 polkua, 17 725 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 286 pistettä. Carven jälkeen 103 polkua.
- **Paperi.** 1 kynä, piirto 5 461 mm, siirtymät 5 770 mm. 75 nollaväliä, 2 003 alle 0,1 mm pisteväliä.

<a id="node-lichen"></a>
#### [Lichen](../src/defs/nodes/lichen.js#L22) · `lichen` · P3 · 2–4 htp

Lisää askelittainen laikkujen yhdistyminen ja anna halkeamille oma esikatselutaso. Vertaa myös [Cracked Paint](#node-cracked_paint).

- **Ohjaus** (9/9). [`scale`](../src/defs/nodes/lichen.js#L14) 14 → 17, polkuja 4 509 → 3 373.
- **Koe** `T → P`, 19,2 ms. 4 509 polkua, 20 243 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 17 921 pistettä. Carven jälkeen 4 509 polkua.
- **Paperi.** 3 kynää, piirto 16 545 mm, siirtymät 71 450 mm.

<a id="node-numerals"></a>
#### [Numerals](../src/defs/nodes/numerals.js#L27) · `numerals` · P2 · 0,5–1,5 htp

Näytä tulkittu luku ennen muunnosta ja tarjoa rinnakkaiset numerojärjestelmät saman perusviivan päällä. Vertaa myös [Braille](#node-braille).

- **Ohjaus** (9/11). [`size`](../src/defs/nodes/numerals.js#L14) 30 → 41, jälki 61 → 83 mm.
- **Koe** `T → P`, 0,2 ms. 4 polkua, 8 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 8 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 1 kynä, piirto 61 mm, siirtymät 232 mm.

<a id="node-photo_trace"></a>
#### [Photo Trace](../src/defs/nodes/photo_trace.js#L52) · `photo_trace` · P1 · 2–4 htp

Ilmoita minkä kohdistusmerkin tunnistus puuttui ja lisää kulmien käsikorjaus. Lukitse muunnos kuvasarjalle. Vertaa myös [Image Underlay](#node-image_underlay).

- **Ohjaus** (11/11). Pidä arkin tunnistus paikallaan ja paljasta onnistunut jälki Carvella.
- **Koe** `T → P`, 0,7 ms. Testiliu’usta puuttuivat kohdistusmerkit, joten ääriviivaa ei syntynyt.
- **Paperi.** Mittaa tunnettu sivu merkkikuvasta ennen mittatarkkaa piirtoa.

<a id="node-pointcloud"></a>
#### [Point Cloud](../src/defs/nodes/pointcloud.js#L64) · `pointcloud` · P2 · 2–4 htp

Lisää syvyysikkuna ja näytä harvennuksen jälkeinen pistemäärä. Pidä otos samana kameraa kierrettäessä. Vertaa myös [Delaunay](#node-delaunay).

- **Ohjaus** (15/19). [`depthPens`](../src/defs/nodes/pointcloud.js#L30) 1 → 2, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 3,9 ms. 2 000 polkua, 10 000 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 10 000 pistettä. Carven jälkeen 2 000 polkua.
- **Paperi.** 1 kynä, piirto 4 702 mm, siirtymät 262 030 mm.

<a id="node-portrait"></a>
#### [Portrait](../src/defs/nodes/portrait.js#L117) · `portrait` · P2 · 5–9 htp

Lisää kierrosten erillinen kustannus- ja peittomittari. Jatka lankakuvan ratkaisua aiemmin lasketuista vedoista vain lähtötietojen täsmätessä. Vertaa myös [Primitive Image](#node-primitive_image).

- **Ohjaus** (18/28). [`nerve`](../src/defs/nodes/portrait.js#L37) 0 → 0,1, polkuja 1 385 → 1 165.
- **Koe** `T → P`, 91,2 ms. 1 385 polkua, 96 789 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 061 pistettä. Carven jälkeen 1 385 polkua.
- **Paperi.** 4 kynää, piirto 42 932 mm, siirtymät 125 858 mm.

<a id="node-primitive_image"></a>
#### [Primitive Image](../src/defs/nodes/primitive_image.js#L145) · `primitive_image` · P2 · 2–4 htp

Näytä approksimaatiovirhe lisättyä vetoa kohden. Lisää pysäytys kun uusi muoto ei enää paranna sävyä riittävästi. Vertaa myös [Stipple](#node-stipple).

- **Ohjaus** (16/21). [`scale`](../src/defs/nodes/primitive_image.js#L16) 65 → 60, polkuja 3 528 → 3 699.
- **Koe** `T → P`, 0,6 ms. 3 528 polkua, 7 056 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 7 056 pistettä. Carven jälkeen 3 528 polkua.
- **Paperi.** 1 kynä, piirto 165 745 mm, siirtymät 175 718 mm. 27 lyhyttä vetoa.

<a id="node-receiptascii"></a>
#### [Receipt ASCII](../src/defs/nodes/receiptascii.js#L25) · `receiptascii` · P1 · 2–4 htp

Ilmaise tekstilähtö jo liittimessä. Lisää merkkirivien vaiheistettu esikatselu ja erillinen muunnos kynävedoiksi. Vertaa myös [ASCII Art](#node-asciiart).

- **Ohjaus** (12/12). wave 3 → 4,1 muutti tekstimuotoista tulosta. Selaa rivejä esikatselussa.
- **Koe** `– → P`, 0,2 ms. Teksti tallentui erilliseen receiptText-kenttään, kynäjako jäi tyhjäksi.
- **Paperi.** Natiivi kuittiteksti, ei kynänostoja. Tarkista rivileveys valitun fontin mukaan.

<a id="node-ribbontype"></a>
#### [Ribbon Type](../src/defs/nodes/ribbontype.js#L174) · `ribbontype` · P3 · 2–4 htp

Lisää vierekkäisten kirjainten yhteinen nauhaliitos ja merkitse liian ahtaat taitokset. Vertaa myös [Ribbon](#node-ribbon).

- **Ohjaus** (18/20). [`width`](../src/defs/nodes/ribbontype.js#L24) 0,5 → 0,63, polkuja 252 → 315.
- **Koe** `T → P`, 2,5 ms. 252 polkua, 11 844 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 991 pistettä. Carven jälkeen 252 polkua.
- **Paperi.** 1 kynä, piirto 17 032 mm, siirtymät 684 mm.

<a id="node-runes"></a>
#### [Runes](../src/defs/nodes/runes.js#L20) · `runes` · P3 · 0,5–1,5 htp

Lisää samaan kirjaimeen sidottu toistuva riimu ja näytä käytetty avainkartta satunnaisen aakkoston rinnalla. Vertaa myös [Scribble Type](#node-scribbletype).

- **Ohjaus** (7/7). [`size`](../src/defs/nodes/runes.js#L12) 7 → 8,5, polkuja 1 362 → 875.
- **Koe** `T → P`, 0,2 ms. 1 362 polkua, 3 107 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 045 pistettä. Carven jälkeen 1 362 polkua.
- **Paperi.** 1 kynä, piirto 7 575 mm, siirtymät 9 956 mm.

<a id="node-scribbletype"></a>
#### [Scribble Type](../src/defs/nodes/scribbletype.js#L46) · `scribbletype` · P3 · 0,5–1,5 htp

Lisää kirjaimesta riippuva, toistuva sotkuisuus ja korosta kohdat joissa peräkkäiset häntäviivat kohtaavat. Vertaa myös [Hand Drawn](#node-handdrawn).

- **Ohjaus** (14/14). [`mess`](../src/defs/nodes/scribbletype.js#L17) 0,6 → 0,5, jälki 1 476 → 1 490 mm.
- **Koe** `T → P`, 0,8 ms. 6 polkua, 1 240 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 938 pistettä. Carven jälkeen 6 polkua.
- **Paperi.** 1 kynä, piirto 1 476 mm, siirtymät 627 mm.

<a id="node-signature"></a>
#### [Signature](../src/defs/nodes/signature.js#L101) · `signature` · P2 · 0,5–1,5 htp

Lisää painoserän automaattinen numerointi ruudusta ja varoitus kun num ylittää total-arvon. Vertaa myös [Numerals](#node-numerals).

- **Ohjaus** (18/24). [`rot`](../src/defs/nodes/signature.js#L32) 0 → 36, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,1 ms. 25 polkua, 103 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 102 pistettä. Carven jälkeen 25 polkua.
- **Paperi.** 1 kynä, piirto 179 mm, siirtymät 365 mm.

<a id="node-soundline"></a>
#### [Sound Line](../src/defs/nodes/soundline.js#L116) · `soundline` · P2 · 2–4 htp

Lisää kanavien erottelu ja nollakohdan haku silmukan saumalle. Näytä näyteikkuna myös sekunteina. Vertaa myös [Seismic](#node-scan).

- **Ohjaus** (12/13). [`amp`](../src/defs/nodes/soundline.js#L18) 5 → 8,5, jälki 1 714 → 2 246 mm.
- **Koe** `P T → P`, 1,1 ms. 3 polkua, 3 278 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 322 pistettä. Carven jälkeen 3 polkua. Simplify supisti alle kolmeen pisteeseen 1 suljetun polun.
- **Paperi.** 1 kynä, piirto 1 714 mm, siirtymät 101 mm. 2 nollaväliä.

<a id="node-stipple"></a>
#### [Stipple](../src/defs/nodes/stipple.js#L28) · `stipple` · P2 · 2–4 htp

Lisää testikaista sävystä mitattuun peittoon ja näytä toteutuneet pistevälit. Ohjaa tummuus nostobudjettiin. Vertaa myös [Image](#node-image).

- **Ohjaus** (14/14). [`dotMin`](../src/defs/nodes/stipple.js#L14) 0,35 → 0,6, polkuja 3 188 → 3 265.
- **Koe** `T → P`, 35,3 ms. 3 188 polkua, 50 207 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 23 737 pistettä. Carven jälkeen 3 188 polkua.
- **Paperi.** 1 kynä, piirto 22 347 mm, siirtymät 120 176 mm.

<a id="node-stitchtype"></a>
#### [Stitch Type](../src/defs/nodes/stitchtype.js#L279) · `stitchtype` · P2 · 2–4 htp

Lisää pistojen järjestysnumerot ja lävistyspisteiden lähtö. Näytä toistuvat pistot samassa reiässä. Vertaa myös [Cross Stitch](#node-crossstitch).

- **Ohjaus** (29/34). [`motifAngle`](../src/defs/nodes/stitchtype.js#L41) 0 → 36, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T P → P`, 1,9 ms. 2 847 polkua, 8 238 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 8 238 pistettä. Carven jälkeen 2 847 polkua.
- **Paperi.** 5 kynää, piirto 9 787 mm, siirtymät 34 818 mm.

<a id="node-svgimport"></a>
#### [Import SVG](../src/defs/nodes/svgimport.js#L18) · `svgimport` · P1 · 2–4 htp

Näytä ohitetut elementit, lähdemitat ja värien kynäkartta. Lisää ryhmittäinen paljastus alkuperäisillä tunnisteilla. Vertaa myös [G-code In](#node-gcode_in).

- **Ohjaus** (7/9). [`offx`](../src/defs/nodes/svgimport.js#L11) 0 → 40, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, alle 0,1 ms. 2 polkua, 7 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 1 kynä, piirto 884 mm, siirtymät 99 mm.

<a id="node-textpath"></a>
#### [Text on Path](../src/defs/nodes/textpath.js#L23) · `textpath` · P2 · 2–4 htp

Lisää kirjainten automaattinen harvennus sisäkaarteessa ja merkitse sauman yli menevä viimeinen merkki. Vertaa myös [Lettering](#node-lettering).

- **Ohjaus** (10/11). [`size`](../src/defs/nodes/textpath.js#L12) 10 → 15,5, jälki 310 → 480 mm.
- **Koe** `P T → P`, 0,1 ms. 14 polkua, 72 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 72 pistettä. Carven jälkeen 14 polkua.
- **Paperi.** 1 kynä, piirto 310 mm, siirtymät 377 mm.

<a id="node-traceimg"></a>
#### [Trace Image](../src/defs/nodes/traceimg.js#L23) · `traceimg` · P2 · 0,5–1,5 htp

Jaa ääriviivalaskenta Image-noden kanssa. Säilytä vanha asteikko ja vertaa rinnakkain kynnysarvosarjalla ennen muunnosta. Vertaa myös [Image](#node-image).

- **Ohjaus** (9/9). [`low`](../src/defs/nodes/traceimg.js#L15) 0,25 → 0,3, pisteitä 885 → 893.
- **Koe** `T → P`, 6,5 ms. 3 polkua, 885 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 35 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 1 kynä, piirto 1 400 mm, siirtymät 326 mm.

<a id="node-type_studio"></a>
#### [Type Studio](../src/defs/nodes/type_studio.js#L10) · `type_studio` · P2 · 5–9 htp

Lisää reseptin avaaminen muokattavaksi ketjuksi ja vaihekohtainen pistelaskuri. Vertaile tiivistettyä ja avattua tulosta. Vertaa myös [Lettering](#node-lettering).

- **Ohjaus** (13/72). `scale` 100 → 91, jälki 4 294 → 3 908 mm.
- **Koe** `T P → P`, 187,1 ms. 14 polkua, 4 512 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 710 pistettä. Carven jälkeen 14 polkua.
- **Paperi.** 1 kynä, piirto 4 294 mm, siirtymät 884 mm. 26 nollaväliä, 96 alle 0,1 mm pisteväliä.

<a id="node-typegrating"></a>
#### [Type Grating](../src/defs/nodes/typegrating.js#L44) · `typegrating` · P3 · 2–4 htp

Lisää koko sanan yhteinen rasterivaihe ja esikatsele merkkien välisten katkoksien leveys. Vertaa myös [Lattice Type](#node-lattice_type).

- **Ohjaus** (16/17). [`pitch`](../src/defs/nodes/typegrating.js#L16) 1,4 → 1,9, polkuja 196 → 144.
- **Koe** `T → P`, 9 ms. 196 polkua, 956 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 956 pistettä. Carven jälkeen 196 polkua.
- **Paperi.** 1 kynä, piirto 36 653 mm, siirtymät 290 mm.

<a id="node-typerain"></a>
#### [Typewriter Rain](../src/defs/nodes/typerain.js#L63) · `typerain` · P3 · 2–4 htp

Lisää sarakekohtainen putoamisnopeus ja silmukan saumakoe. Näytä päällekkäin osuvat rivit. Vertaa myös [Scribble Type](#node-scribbletype).

- **Ohjaus** (17/17). [`size`](../src/defs/nodes/typerain.js#L19) 3 → 4, polkuja 288 → 177.
- **Koe** `P T → P`, 0,7 ms. 288 polkua, 795 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 795 pistettä. Carven jälkeen 288 polkua.
- **Paperi.** 5 kynää, piirto 1 604 mm, siirtymät 3 960 mm.

<a id="node-viiva"></a>
#### [Stroke](../src/defs/nodes/viiva.js#L14) · `viiva` · P1 · 2–4 htp

Tee 0,14 mm pistevedosta säädettävä ja näytä katkorytmin vaihe. Varoita pitkän viivan katkaisusta ennen vientiä. Vertaa myös [Apply Style](#node-tyylita).

- **Ohjaus** (6/6). [`phase`](../src/defs/nodes/viiva.js#L11) 0 → 3 muutti lähtötietoa.
- **Koe** `– → T`, alle 0,1 ms. Apply Style tuotti kahdesta lähdepolusta 94 vetoa.
- **Paperi.** Piste on 0,14 mm veto. Lyhyt rytmi moninkertaistaa nostot.

<a id="ryhma-geometric"></a>
### Geometria (50)

[bg_fill](#node-bg_fill) · [broken_grid](#node-broken_grid) · [chain](#node-chain) · [circpack](#node-circpack) · [clockface](#node-clockface) · [color_mesh](#node-color_mesh) · [conformal](#node-conformal) · [dazzle](#node-dazzle) · [delaunay](#node-delaunay) · [dice_pips](#node-dice_pips) · [fmrose](#node-fmrose) · [girih](#node-girih) · [gravity](#node-gravity) · [grid](#node-grid) · [gyroid](#node-gyroid) · [hyperbolic_truchet](#node-hyperbolic_truchet) · [julia](#node-julia) · [knottube](#node-knottube) · [kolam](#node-kolam) · [linezones](#node-linezones) · [lissajous](#node-lissajous) · [mathknot](#node-mathknot) · [mesh](#node-mesh) · [mini_squares](#node-mini_squares) · [mm_paper](#node-mm_paper) · [moire_disc](#node-moire_disc) · [nested_circles](#node-nested_circles) · [op_tunnel](#node-op_tunnel) · [parallel_lines](#node-parallel_lines) · [perfmesh](#node-perfmesh) · [phyllo](#node-phyllo) · [pins](#node-pins) · [plaid](#node-plaid) · [pleat](#node-pleat) · [polkadots](#node-polkadots) · [radat](#node-radat) · [retromesh](#node-retromesh) · [ribbon](#node-ribbon) · [sand_line_hatch](#node-sand_line_hatch) · [spiro](#node-spiro) · [superformula](#node-superformula) · [sweep3d](#node-sweep3d) · [tiles](#node-tiles) · [truchet](#node-truchet) · [truchet_multi](#node-truchet_multi) · [turtle](#node-turtle) · [volcano](#node-volcano) · [voronoi](#node-voronoi) · [wave_hatch](#node-wave_hatch) · [zigzag](#node-zigzag)

<a id="node-bg_fill"></a>
#### [BG Fill](../src/defs/nodes/bg_fill.js#L101) · `bg_fill` · P2 · 2–4 htp

Lisää taustan tiheyskartta sekä aukkojen peitto prosentteina. Salli hidas liuku kahden tiheyden välillä. Vertaa myös [Empty Fill](#node-empty_fill).

- **Ohjaus** (13/41). [`wscale`](../src/defs/nodes/bg_fill.js#L28) 90 → 108, pisteitä 25 830 → 25 806.
- **Koe** `T P → P`, 13 ms. 424 polkua, 25 830 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 294 pistettä. Carven jälkeen 424 polkua.
- **Paperi.** 1 kynä, piirto 37 357 mm, siirtymät 29 154 mm.

<a id="node-broken_grid"></a>
#### [Broken Grid](../src/defs/nodes/broken_grid.js#L35) · `broken_grid` · P3 · 2–4 htp

Lisää vyöhykkeittäin etenevä murtuma ja ehjien solujen osuus. Näytä kaksinkertaisten viivojen väli. Vertaa myös [Grid](#node-grid).

- **Ohjaus** (12/12). [`shift`](../src/defs/nodes/broken_grid.js#L24) 0,3 → 0,4, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 1 ms. 574 polkua, 2 617 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 148 pistettä. Carven jälkeen 574 polkua.
- **Paperi.** 1 kynä, piirto 3 485 mm, siirtymät 11 488 mm.

<a id="node-chain"></a>
#### [Chain](../src/defs/nodes/chain.js#L319) · `chain` · P3 · 2–4 htp

Lisää vaihteleva lenkkisarja ja merkitse kohdat joissa limitys sulkee aukon. Vertaa myös [Belt Drive](#node-belt).

- **Ohjaus** (20/21). [`tilt`](../src/defs/nodes/chain.js#L39) 40 → 49, polkuja 557 → 549.
- **Koe** `P T → P`, 12,2 ms. 557 polkua, 7 101 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 725 pistettä. Carven jälkeen 557 polkua.
- **Paperi.** 1 kynä, piirto 8 278 mm, siirtymät 5 192 mm. 4 lyhyttä vetoa.

<a id="node-circpack"></a>
#### [Circle Packing](../src/defs/nodes/circpack.js#L14) · `circpack` · P2 · 2–4 htp

Lukitse minR ≤ maxR ja lisää kynävara ympyröiden väliin. Korvaa kaikkien hyväksyttyjen kehien läpikäynti aluehaulla. Vertaa myös [Polka Dots](#node-polkadots).

- **Ohjaus** (6/6). [`minR`](../src/defs/nodes/circpack.js#L8) 1,5 → 2,75, polkuja 212 → 147.
- **Koe** `T → P`, 1,9 ms. 212 polkua, 3 659 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 387 pistettä. Carven jälkeen 212 polkua.
- **Paperi.** 1 kynä, piirto 7 438 mm, siirtymät 27 075 mm.

<a id="node-clockface"></a>
#### [Clock Face](../src/defs/nodes/clockface.js#L43) · `clockface` · P3 · 0,5–1,5 htp

Lisää kiertävä korostus yhdelle tuntivälille ja esikatsele pienin minuuttimerkki todellisessa koossa. Vertaa myös [Chronophoto](#node-chrono).

- **Ohjaus** (18/20). [`quarterScale`](../src/defs/nodes/clockface.js#L21) 1 → 1,1, jälki 536 → 549 mm.
- **Koe** `T → P`, 0,1 ms. 61 polkua, 205 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 157 pistettä. Carven jälkeen 61 polkua.
- **Paperi.** 1 kynä, piirto 536 mm, siirtymät 975 mm.

<a id="node-color_mesh"></a>
#### [Color Mesh](../src/defs/nodes/color_mesh.js#L33) · `color_mesh` · P2 · 2–4 htp

Näytä värialueiden viivapituudet ja tasaa kuormaa vaihtamalla kynää vain alueiden rajoilla. Vertaa myös [Mesh](#node-mesh).

- **Ohjaus** (14/16). [`angle`](../src/defs/nodes/color_mesh.js#L17) 30 → 48, polkuja 3 094 → 3 212.
- **Koe** `T → P`, 1,2 ms. 3 094 polkua, 6 188 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 6 188 pistettä. Carven jälkeen 3 094 polkua.
- **Paperi.** 3 kynää, piirto 100 026 mm, siirtymät 7 135 mm.

<a id="node-conformal"></a>
#### [Conformal Grid](../src/defs/nodes/conformal.js#L96) · `conformal` · P2 · 2–4 htp

Lisää vääristymän mukaan tihentyvä näytteenotto ja merkitse kartan epäjatkuvuudet jotka pitää katkaista. Vertaa myös [Grid](#node-grid).

- **Ohjaus** (18/22). [`depth`](../src/defs/nodes/conformal.js#L45) 2 → 1, polkuja 1 498 → 1 490.
- **Koe** `P T → P`, 45,9 ms. 1 498 polkua, 46 180 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 6 636 pistettä. Carven jälkeen 1 498 polkua.
- **Paperi.** 3 kynää, piirto 25 752 mm, siirtymät 18 571 mm. 506 alle 0,1 mm pisteväliä.

<a id="node-dazzle"></a>
#### [Dazzle Camouflage](../src/defs/nodes/dazzle.js#L22) · `dazzle` · P3 · 2–4 htp

Lisää yhteinen kielletty kulmaväli vierekkäisille kentille. Korosta liian lähekkäiset viivoitussuunnat. Vertaa myös [Color Mesh](#node-color_mesh).

- **Ohjaus** (10/10). [`jitter`](../src/defs/nodes/dazzle.js#L13) 0,4 → 0,5, pisteitä 1 931 → 1 933.
- **Koe** `T → P`, 0,5 ms. 376 polkua, 1 931 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 759 pistettä. Carven jälkeen 376 polkua.
- **Paperi.** 1 kynä, piirto 19 039 mm, siirtymät 3 104 mm.

<a id="node-delaunay"></a>
#### [Delaunay](../src/defs/nodes/delaunay.js#L17) · `delaunay` · P2 · 2–4 htp

Näytä toteutunut näyteväli 600 pisteen tavoitteen jälkeen. Lisää reunojen pituusraja ja animoi sitä kiinteillä pisteillä. Vertaa myös [Voronoi](#node-voronoi).

- **Ohjaus** (5/5). Kasvata syöttöpistejoukkoa askelittain ja tarkkaile vaihtuvia naapureita.
- **Koe** `P T → P`, 1,8 ms. 140 polkua, 280 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 280 pistettä. Carven jälkeen 140 polkua.
- **Paperi.** 1 kynä, piirto 3 658 mm, siirtymät 2 740 mm.

<a id="node-dice_pips"></a>
#### [Dice Pips](../src/defs/nodes/dice_pips.js#L29) · `dice_pips` · P3 · 0,5–1,5 htp

Lisää raahattava pistesommitelma ja tarkista täyttöväli suhteessa pisteen halkaisijaan. Vertaa myös [Polka Dots](#node-polkadots).

- **Ohjaus** (13/16). [`fillPitch`](../src/defs/nodes/dice_pips.js#L24) 0,45 → 0,6, polkuja 174 → 132.
- **Koe** `T → P`, 0,3 ms. 174 polkua, 3 282 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 485 pistettä. Carven jälkeen 174 polkua.
- **Paperi.** 1 kynä, piirto 2 404 mm, siirtymät 968 mm.

<a id="node-fmrose"></a>
#### [FM Rose](../src/defs/nodes/fmrose.js#L22) · `fmrose` · P3 · 0,5–1,5 htp

Lisää taajuussuhteen lukitus ja näytä ensimmäinen sulkeutumiskohta päälleajon vähentämiseksi. Vertaa myös [Lissajous](#node-lissajous).

- **Ohjaus** (9/9). [`depth`](../src/defs/nodes/fmrose.js#L15) 0,5 → 0,6, jälki 810 → 868 mm.
- **Koe** `T → P`, 0,1 ms. 1 polku, 720 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 143 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 810 mm, siirtymät 233 mm.

<a id="node-girih"></a>
#### [Girih](../src/defs/nodes/girih.js#L19) · `girih` · P3 · 2–4 htp

Lisää erillinen punoslähtö ja väritä katkenneet liitokset kulmaa muutettaessa. Vertaa myös [Tiles](#node-tiles).

- **Ohjaus** (6/6). [`angle`](../src/defs/nodes/girih.js#L14) 54 → 47, jälki 8 532 → 8 150 mm.
- **Koe** `T → P`, 0,5 ms. 125 polkua, 1 500 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 500 pistettä. Carven jälkeen 125 polkua.
- **Paperi.** 1 kynä, piirto 8 532 mm, siirtymät 4 591 mm.

<a id="node-gravity"></a>
#### [Gravity](../src/defs/nodes/gravity.js#L151) · `gravity` · P2 · 2–4 htp

Lisää pysäytys valittuun törmäykseen ja kuvaaja kasan korkeudesta suhteessa vapautettujen merkkien määrään. Vertaa myös [Gravity Cascade](#node-gravity_cascade).

- **Ohjaus** (24/24). [`stampSize`](../src/defs/nodes/gravity.js#L30) 0,5 → 0,59, jälki 6 968 → 8 222 mm.
- **Koe** `P T → P`, 0,4 ms. 768 polkua, 2 688 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 688 pistettä. Carven jälkeen 768 polkua.
- **Paperi.** 4 kynää, piirto 6 968 mm, siirtymät 30 175 mm.

<a id="node-grid"></a>
#### [Grid](../src/defs/nodes/grid.js#L13) · `grid` · P1 · 0,5–1,5 htp

Nolla tuottaa äärettömän jakomäärän. Estä res ≤ 0 myös johdosta ja näytä pistearvio. Lisää rivien aaltoileva välitys vakioidulla rivimäärällä. Vertaa myös [Millimeter Paper](#node-mm_paper).

- **Ohjaus** (5/5). [`vlines`](../src/defs/nodes/grid.js#L7) 13 → 19, polkuja 23 → 29.
- **Koe** `T → P`, 0,2 ms. 23 polkua, 2 533 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 46 pistettä. Carven jälkeen 23 polkua.
- **Paperi.** 1 kynä, piirto 5 010 mm, siirtymät 4 929 mm.

<a id="node-gyroid"></a>
#### [Gyroid](../src/defs/nodes/gyroid.js#L27) · `gyroid` · P2 · 2–4 htp

Anna leikkaus per lähtö valitulle tasolle ja näytä pienimmät aukot ennen viivojen yhdistymistä. Vertaa myös [Mesh Slice](#node-meshslice).

- **Ohjaus** (13/14). [`cells`](../src/defs/nodes/gyroid.js#L17) 2 → 2,5, polkuja 48 → 66.
- **Koe** `T → P`, 6,3 ms. 48 polkua, 2 223 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 839 pistettä. Carven jälkeen 48 polkua.
- **Paperi.** 1 kynä, piirto 4 120 mm, siirtymät 4 516 mm. 31 nollaväliä.

<a id="node-hyperbolic_truchet"></a>
#### [Hyperbolic Truchet Maze](../src/defs/nodes/hyperbolic_truchet.js#L21) · `hyperbolic_truchet` · P2 · 2–4 htp

Lisää pienimmän tulostuvan kaaren suodatin ja näytä pois jäävät ulkokehät. Vertaa myös [Truchet](#node-truchet).

- **Ohjaus** (7/8). [`curvature`](../src/defs/nodes/hyperbolic_truchet.js#L15) -0,5 → -0,3, pisteitä 14 784 → 14 352.
- **Koe** `T → P`, 1,2 ms. 1 728 polkua, 14 784 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 6 561 pistettä. Carven jälkeen 1 728 polkua.
- **Paperi.** 1 kynä, piirto 9 272 mm, siirtymät 4 810 mm.

<a id="node-julia"></a>
#### [Julia](../src/defs/nodes/julia.js#L22) · `julia` · P2 · 2–4 htp

Lisää kompleksitason poiminta ja suljettu rata c:lle. Esikatsele solukoon vaikutus pienimpiin saariin. Vertaa myös [SDF Contours](#node-sdfcontours).

- **Ohjaus** (10/10). [`cre`](../src/defs/nodes/julia.js#L12) -0,7 → -0,4, polkuja 33 → 3.
- **Koe** `T → P`, 12,4 ms. 33 polkua, 4 157 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 572 pistettä. Carven jälkeen 33 polkua.
- **Paperi.** 1 kynä, piirto 5 180 mm, siirtymät 1 412 mm. Pisin veto 2 003 mm, 2 nollaväliä, 95 alle 0,1 mm pisteväliä.

<a id="node-knottube"></a>
#### [Knot Tube](../src/defs/nodes/knottube.js#L363) · `knottube` · P2 · 2–4 htp

Lisää väritys säikeen mukaan ja näytä itseleikkaukset putken sädettä kasvatettaessa. Vertaa myös [Knot](#node-mathknot).

- **Ohjaus** (15/21). [`radius`](../src/defs/nodes/knottube.js#L47) 13 → 16,5, polkuja 712 → 686.
- **Koe** `T → P`, 30 ms. 712 polkua, 7 747 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 5 427 pistettä. Carven jälkeen 711 polkua.
- **Paperi.** 1 kynä, piirto 24 376 mm, siirtymät 33 644 mm. 2 lyhyttä vetoa, 377 alle 0,1 mm pisteväliä.

<a id="node-kolam"></a>
#### [Kolam](../src/defs/nodes/kolam.js#L256) · `kolam` · P2 · 2–4 htp

Näytä pyydetty ja saavutettu säiemäärä sekä haun keskeytyminen. Lisää säie kerrallaan etenevä piirto. Vertaa myös [Truchet Multiscale](#node-truchet_multi).

- **Ohjaus** (19/28). [`turnSize`](../src/defs/nodes/kolam.js#L46) 0,9 → 0,8, jälki 2 065 → 2 055 mm.
- **Koe** `P T → P`, 0,7 ms. 32 polkua, 1 008 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 529 pistettä. Carven jälkeen 32 polkua.
- **Paperi.** 2 kynää, piirto 2 065 mm, siirtymät 1 146 mm.

<a id="node-linezones"></a>
#### [Line Zones](../src/defs/nodes/linezones.js#L26) · `linezones` · P3 · 0,5–1,5 htp

Lisää vyöhykkeiden yhteinen vaiheankkuri ja tiheyslegenda, jotta katkoviivoitus jatkuu rajan yli. Vertaa myös [Dazzle Camouflage](#node-dazzle).

- **Ohjaus** (13/13). [`phase`](../src/defs/nodes/linezones.js#L20) 1 → 0,9, polkuja 1 400 → 1 393.
- **Koe** `T → P`, 0,2 ms. 1 400 polkua, 2 822 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 822 pistettä. Carven jälkeen 1 400 polkua.
- **Paperi.** 1 kynä, piirto 53 743 mm, siirtymät 5 386 mm.

<a id="node-lissajous"></a>
#### [Lissajous](../src/defs/nodes/lissajous.js#L15) · `lissajous` · P2 · 0,5–1,5 htp

Lisää automaattinen pienin jakso kokonaislukutaajuuksille ja varoita identtisten kierrosten toistosta. Vertaa myös [FM Rose](#node-fmrose).

- **Ohjaus** (7/7). [`phase`](../src/defs/nodes/lissajous.js#L9) 1,57 → 2,19, jälki 18 345 → 18 331 mm.
- **Koe** `T → P`, 0,2 ms. 1 polku, 1 761 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 617 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 18 345 mm, siirtymät 301 mm. Pisin veto 18 345 mm.

<a id="node-mathknot"></a>
#### [Knot](../src/defs/nodes/mathknot.js#L21) · `mathknot` · P2 · 0,5–1,5 htp

Näytä yhteisten tekijöiden vaikutus solmun kierroksiin ja lisää erilliset kynät osakäyrille. Vertaa myös [Knot Tube](#node-knottube).

- **Ohjaus** (8/8). [`rot`](../src/defs/nodes/mathknot.js#L17) 0 → 36, jälki 898 → 929 mm.
- **Koe** `T → P`, 3,4 ms. 3 polkua, 894 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 120 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 1 kynä, piirto 898 mm, siirtymät 134 mm.

<a id="node-mesh"></a>
#### [Mesh](../src/defs/nodes/mesh.js#L15) · `mesh` · P2 · 0,5–1,5 htp

Rajoita haluttaessa jit paikalliseen solukokoon. Näytä kääntyneet kolmiot ja diagonaalien määrä. Vertaa myös [Grid](#node-grid).

- **Ohjaus** (7/7). [`jit`](../src/defs/nodes/mesh.js#L9) 4 → 6, jälki 9 400 → 9 518 mm.
- **Koe** `T → P`, alle 0,1 ms. 166 polkua, 610 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 552 pistettä. Carven jälkeen 166 polkua.
- **Paperi.** 1 kynä, piirto 9 400 mm, siirtymät 11 511 mm.

<a id="node-mini_squares"></a>
#### [Mini Squares](../src/defs/nodes/mini_squares.js#L30) · `mini_squares` · P3 · 2–4 htp

Lisää sukupolvittainen sisäkkäisyys ja peittomittari. Lopeta ennen kuin kahden kehän väli alittaa kynävaran. Vertaa myös [Tiles](#node-tiles).

- **Ohjaus** (13/13). [`cell`](../src/defs/nodes/mini_squares.js#L12) 4 → 5, polkuja 1 182 → 800.
- **Koe** `T → P`, 2,2 ms. 1 182 polkua, 4 728 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 728 pistettä. Carven jälkeen 1 182 polkua.
- **Paperi.** 1 kynä, piirto 21 277 mm, siirtymät 81 960 mm.

<a id="node-mm_paper"></a>
#### [Millimeter Paper](../src/defs/nodes/mm_paper.js#L35) · `mm_paper` · P2 · 0,5–1,5 htp

Lisää nollapistepaperi negatiivisin koordinaatein. Näytä jakojen yhteensattumat ja tulostettava mittatarkiste. Vertaa myös [Grid](#node-grid).

- **Ohjaus** (10/10). [`fine`](../src/defs/nodes/mm_paper.js#L12) 1 → 1,5, polkuja 462 → 302.
- **Koe** `T → P`, 0,1 ms. 462 polkua, 924 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 924 pistettä. Carven jälkeen 462 polkua.
- **Paperi.** 3 kynää, piirto 103 060 mm, siirtymät 2 472 mm.

<a id="node-moire_disc"></a>
#### [Moire Disc](../src/defs/nodes/moire_disc.js#L42) · `moire_disc` · P2 · 2–4 htp

Lisää parikiekko ja yhteinen taajuuseron säätö. Näytä ennustettu lyöntiväli millimetreinä. Vertaa myös [Contours](#node-interference).

- **Ohjaus** (9/14). [`radius`](../src/defs/nodes/moire_disc.js#L14) 60 → 73,5, polkuja 20 → 25.
- **Koe** `T → P`, 0,3 ms. 20 polkua, 3 430 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 814 pistettä. Carven jälkeen 20 polkua.
- **Paperi.** 1 kynä, piirto 3 958 mm, siirtymät 290 mm.

<a id="node-nested_circles"></a>
#### [Nested Circles](../src/defs/nodes/nested_circles.js#L40) · `nested_circles` · P3 · 2–4 htp

Lisää säteittäin muuttuva välistys ja näytä täytön sekä kehän pienin etäisyys. Vertaa myös [Tracks](#node-radat).

- **Ohjaus** (14/15). [`radius`](../src/defs/nodes/nested_circles.js#L13) 45 → 53, polkuja 28 → 34.
- **Koe** `T → P`, 1 ms. 28 polkua, 4 586 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 805 pistettä. Carven jälkeen 28 polkua.
- **Paperi.** 2 kynää, piirto 3 640 mm, siirtymät 771 mm.

<a id="node-op_tunnel"></a>
#### [Op Tunnel](../src/defs/nodes/op_tunnel.js#L55) · `op_tunnel` · P3 · 2–4 htp

Lisää askellus kerros kerrallaan ja pysäytä täyttö kun projisoitu rako käy kärkeä kapeammaksi. Vertaa myös [Perspective Hall](#node-persp_hall).

- **Ohjaus** (13/13). [`depth`](../src/defs/nodes/op_tunnel.js#L20) 1 → 2,9, polkuja 822 → 658.
- **Koe** `T → P`, 0,3 ms. 822 polkua, 1 644 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 644 pistettä. Carven jälkeen 822 polkua.
- **Paperi.** 1 kynä, piirto 16 324 mm, siirtymät 16 966 mm.

<a id="node-parallel_lines"></a>
#### [Parallel Lines](../src/defs/nodes/parallel_lines.js#L28) · `parallel_lines` · P2 · 0,5–1,5 htp

Lisää jatkuva edestakainen reitti ja näytä reunaliitosten aiheuttama lisämuste. Vertaa myös [Wave Hatch](#node-wave_hatch).

- **Ohjaus** (11/11). [`relief`](../src/defs/nodes/parallel_lines.js#L17) 0,6 → 0,5, pisteitä 19 077 → 20 061.
- **Koe** `T → P`, 1,7 ms. 252 polkua, 19 077 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 420 pistettä. Carven jälkeen 252 polkua.
- **Paperi.** 1 kynä, piirto 33 796 mm, siirtymät 27 994 mm. 40 nollaväliä.

<a id="node-perfmesh"></a>
#### [Perforated Mesh](../src/defs/nodes/perfmesh.js#L27) · `perfmesh` · P2 · 2–4 htp

Lisää aukkojen koon ohjaus korkeudesta ja väritys liian ohuille kannaksille. Vertaa myös [Gyroid](#node-gyroid).

- **Ohjaus** (14/14). [`depth`](../src/defs/nodes/perfmesh.js#L20) 0,65 → 0,55, polkuja 609 → 595.
- **Koe** `T → P`, 31,1 ms. 609 polkua, 6 604 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 014 pistettä. Carven jälkeen 609 polkua.
- **Paperi.** 1 kynä, piirto 12 320 mm, siirtymät 16 254 mm. 4 lyhyttä vetoa.

<a id="node-phyllo"></a>
#### [Phyllotaxis](../src/defs/nodes/phyllo.js#L14) · `phyllo` · P2 · 0,5–1,5 htp

Näytä toteutunut pisteiden määrä säderajan jälkeen. Lisää siemenkeskuksesta alkava harvennus ja nimeä dotR halkaisijaksi. Vertaa myös [Polka Dots](#node-polkadots).

- **Ohjaus** (6/6). [`angle`](../src/defs/nodes/phyllo.js#L9) 137,5 → 145,5, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,4 ms. 400 polkua, 4 000 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 000 pistettä. Carven jälkeen 400 polkua.
- **Paperi.** 1 kynä, piirto 1 236 mm, siirtymät 24 942 mm.

<a id="node-pins"></a>
#### [Pins](../src/defs/nodes/pins.js#L31) · `pins` · P3 · 0,5–1,5 htp

Lisää päiden värijärjestys pituuden mukaan ja esikatsele päällekkäiset nuppien täytöt. Vertaa myös [Single Marker](#node-singlemarker).

- **Ohjaus** (14/14). [`bend`](../src/defs/nodes/pins.js#L19) 0 → 0,1, pisteitä 3 917 → 4 357.
- **Koe** `T → P`, 0,7 ms. 120 polkua, 3 917 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 182 pistettä. Carven jälkeen 120 polkua.
- **Paperi.** 2 kynää, piirto 1 904 mm, siirtymät 6 777 mm. 960 alle 0,1 mm pisteväliä.

<a id="node-plaid"></a>
#### [Plaid Grids 3D](../src/defs/nodes/plaid.js#L93) · `plaid` · P3 · 2–4 htp

Lisää lankojen vuorottainen katkos ja oma rako kuteelle. Näytä tihein kohta perspektiivissä. Vertaa myös [Mesh](#node-mesh).

- **Ohjaus** (19/19). [`phase`](../src/defs/nodes/plaid.js#L31) 0 → 0,1, jälki 12 828 → 10 435 mm.
- **Koe** `T → P`, 1,8 ms. 136 polkua, 5 615 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 434 pistettä. Carven jälkeen 136 polkua.
- **Paperi.** 1 kynä, piirto 12 828 mm, siirtymät 13 250 mm.

<a id="node-pleat"></a>
#### [Pleat](../src/defs/nodes/pleat.js#L108) · `pleat` · P2 · 2–4 htp

Korosta aktiivinen ohjelmamerkki esikatselussa ja lisää taitos kerrallaan etenevä purku. Vertaa myös [Fold](#node-fold).

- **Ohjaus** (15/17). [`shift`](../src/defs/nodes/pleat.js#L28) 10 → 16, jälki 17 337 → 20 361 mm.
- **Koe** `T → P`, 0,2 ms. 76 polkua, 632 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 630 pistettä. Carven jälkeen 76 polkua.
- **Paperi.** 2 kynää, piirto 17 337 mm, siirtymät 15 610 mm.

<a id="node-polkadots"></a>
#### [Polka Dots](../src/defs/nodes/polkadots.js#L20) · `polkadots` · P2 · 0,5–1,5 htp

Lisää heksaruudukon paikallinen tiheyssiirtymä ja näytä suurin limittämätön koko vaihtelu huomioiden. Vertaa myös [Circle Packing](#node-circpack).

- **Ohjaus** (7/7). [`size`](../src/defs/nodes/polkadots.js#L14) 3 → 5, pisteitä 4 536 → 5 670.
- **Koe** `T → P`, 0,6 ms. 567 polkua, 4 536 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 536 pistettä. Carven jälkeen 567 polkua.
- **Paperi.** 1 kynä, piirto 5 208 mm, siirtymät 10 688 mm.

<a id="node-radat"></a>
#### [Tracks](../src/defs/nodes/radat.js#L14) · `radat` · P2 · 0,5–1,5 htp

Näytä montako rataa mahtuu ennen 3 mm sisärajaa ja tarjoa risteämätön kohinatila. Vertaa myös [Organic Rings](#node-organicrings).

- **Ohjaus** (6/6). [`gap`](../src/defs/nodes/radat.js#L8) 6 → 7,5, pisteitä 836 → 755.
- **Koe** `T → P`, 0,2 ms. 10 polkua, 836 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 647 pistettä. Carven jälkeen 10 polkua.
- **Paperi.** 1 kynä, piirto 4 921 mm, siirtymät 361 mm.

<a id="node-retromesh"></a>
#### [Retro Mesh](../src/defs/nodes/retromesh.js#L27) · `retromesh` · P3 · 2–4 htp

Lisää liikkuva horisontin leikkaustaso ja havainnollista sen taakse jäävien viivojen osuus. Vertaa myös [Perspective Hall](#node-persp_hall).

- **Ohjaus** (11/14). [`flare`](../src/defs/nodes/retromesh.js#L16) 2 → 2,3, jälki 5 938 → 5 830 mm.
- **Koe** `T → P`, 1,1 ms. 52 polkua, 3 488 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 798 pistettä. Carven jälkeen 52 polkua.
- **Paperi.** 1 kynä, piirto 5 938 mm, siirtymät 2 643 mm.

<a id="node-ribbon"></a>
#### [Ribbon](../src/defs/nodes/ribbon.js#L312) · `ribbon` · P2 · 5–9 htp

Lisää pitkän nauhan sivusaumojen vertailu ja jatkuva pituuskoordinaatti. Merkitse taitekohtien pienin väli. Vertaa myös [Woven Ribbon](#node-woven_ribbon).

- **Ohjaus** (10/43). [`wscale`](../src/defs/nodes/ribbon.js#L43) 1 → 1,3, jälki 6 938 → 7 098 mm.
- **Koe** `T → P`, 0,3 ms. 24 polkua, 3 864 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 668 pistettä. Carven jälkeen 24 polkua.
- **Paperi.** 1 kynä, piirto 6 938 mm, siirtymät 6 613 mm.

<a id="node-sand_line_hatch"></a>
#### [Sand Line Hatch](../src/defs/nodes/sand_line_hatch.js#L19) · `sand_line_hatch` · P3 · 0,5–1,5 htp

Lisää jyvien pituusjakauma ja näytä arvio erillisistä kynän nostoista ennen tihennystä. Vertaa myös [Sand Painting](#node-sand_painting).

- **Ohjaus** (7/7). [`density`](../src/defs/nodes/sand_line_hatch.js#L13) 0,7 → 0,65, polkuja 3 565 → 3 473.
- **Koe** `T → P`, 1,6 ms. 3 565 polkua, 7 130 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 7 130 pistettä. Carven jälkeen 3 565 polkua.
- **Paperi.** 1 kynä, piirto 9 371 mm, siirtymät 12 728 mm. 3 lyhyttä vetoa.

<a id="node-spiro"></a>
#### [Spirograph](../src/defs/nodes/spiro.js#L15) · `spiro` · P2 · 0,5–1,5 htp

Lisää R/r-suhteesta laskettu kierrosmäärä ja merkitse sulkeutumatta jäävä loppuväli. Vertaa myös [Cycloid Machine](#node-cycloidm).

- **Ohjaus** (7/7). [`turns`](../src/defs/nodes/spiro.js#L11) 40 → 51, pisteitä 6 401 → 8 161.
- **Koe** `T → P`, 1,7 ms. 1 polku, 6 401 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 745 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 20 561 mm, siirtymät 261 mm. Pisin veto 20 561 mm.

<a id="node-superformula"></a>
#### [Superformula](../src/defs/nodes/superformula.js#L21) · `superformula` · P2 · 2–4 htp

Lisää kahden eksponenttisarjan sekoitus ja näytä kärkien paikallinen näytetiheys. Vertaa myös [Phyllotaxis](#node-phyllo).

- **Ohjaus** (9/9). [`n1`](../src/defs/nodes/superformula.js#L12) 3 → 6,9, jälki 614 → 550 mm.
- **Koe** `T → P`, 0,2 ms. 1 polku, 720 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 107 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 614 mm, siirtymät 231 mm.

<a id="node-sweep3d"></a>
#### [Sweep 3D](../src/defs/nodes/sweep3d.js#L81) · `sweep3d` · P2 · 2–4 htp

Lisää profiilin vaihto radan varrella ja kierron saumavirheen mitta sulkeutuvalle pyyhkäisylle. Vertaa myös [Knot Tube](#node-knottube).

- **Ohjaus** (21/22). [`turns`](../src/defs/nodes/sweep3d.js#L21) 1,5 → 2,45, jälki 43 507 → 43 662 mm.
- **Koe** `P T → P`, 0,9 ms. 864 polkua, 3 024 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 020 pistettä. Carven jälkeen 864 polkua. Simplify supisti alle kolmeen pisteeseen 2 suljettua polkua.
- **Paperi.** 1 kynä, piirto 43 507 mm, siirtymät 12 018 mm.

<a id="node-tiles"></a>
#### [Tiles](../src/defs/nodes/tiles.js#L28) · `tiles` · P3 · 2–4 htp

Lisää solukohtainen kuviovalitsin ja korosta naapurisoluun ulottuvat kärjet. Vertaa myös [Truchet](#node-truchet).

- **Ohjaus** (13/15). [`rot`](../src/defs/nodes/tiles.js#L22) 0 → 36, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,1 ms. 70 polkua, 4 480 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 100 pistettä. Carven jälkeen 70 polkua.
- **Paperi.** 1 kynä, piirto 4 812 mm, siirtymät 3 247 mm.

<a id="node-truchet"></a>
#### [Truchet](../src/defs/nodes/truchet.js#L26) · `truchet` · P2 · 2–4 htp

Näytä jatkuvien reittien lukumäärä. Lisää lukittavat laatat joiden ympäriltä reitti ratkaistaan uudelleen. Vertaa myös [Truchet Multiscale](#node-truchet_multi).

- **Ohjaus** (11/13). [`scale`](../src/defs/nodes/truchet.js#L17) 100 → 139, polkuja 432 → 208.
- **Koe** `T → P`, 0,4 ms. 432 polkua, 5 616 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 160 pistettä. Carven jälkeen 432 polkua.
- **Paperi.** 1 kynä, piirto 5 086 mm, siirtymät 8 690 mm.

<a id="node-truchet_multi"></a>
#### [Truchet Multiscale](../src/defs/nodes/truchet_multi.js#L32) · `truchet_multi` · P2 · 2–4 htp

Lisää vierekkäisten mittakaavojen liitoskartta ja jaa kynät yhtenäisille säikeille. Vertaa myös [Truchet](#node-truchet).

- **Ohjaus** (9/9). [`subdiv`](../src/defs/nodes/truchet_multi.js#L15) 0,35 → 0,45, polkuja 229 → 252.
- **Koe** `T → P`, 2,1 ms. 229 polkua, 19 478 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 5 015 pistettä. Carven jälkeen 229 polkua.
- **Paperi.** 1 kynä, piirto 11 473 mm, siirtymät 10 059 mm.

<a id="node-turtle"></a>
#### [Turtle](../src/defs/nodes/turtle.js#L30) · `turtle` · P2 · 2–4 htp

Lisää komento kerrallaan eteneminen ja näytä syntaksivirheen paikka sekä laajennettu askelmäärä. Vertaa myös [L-System](#node-lsystem).

- **Ohjaus** (6/6). [`startAng`](../src/defs/nodes/turtle.js#L25) 0 → 36, jälki 3 240 → 3 258 mm.
- **Koe** `T → P`, 0,1 ms. 1 polku, 73 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 73 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 3 240 mm, siirtymät 182 mm. Pisin veto 3 240 mm.

<a id="node-volcano"></a>
#### [Volcano](../src/defs/nodes/volcano.js#L50) · `volcano` · P3 · 2–4 htp

Lisää kraatterin epäkeskisyys ja korosta projektiossa yhteen sulautuvat korkeusviivat. Vertaa myös [Retro Mesh](#node-retromesh).

- **Ohjaus** (16/20). [`flDepth`](../src/defs/nodes/volcano.js#L25) 0,35 → 0,45, polkuja 117 → 120.
- **Koe** `T → P`, 4,5 ms. 117 polkua, 10 264 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 052 pistettä. Carven jälkeen 117 polkua.
- **Paperi.** 1 kynä, piirto 8 805 mm, siirtymät 11 350 mm.

<a id="node-voronoi"></a>
#### [Voronoi](../src/defs/nodes/voronoi.js#L18) · `voronoi` · P2 · 2–4 htp

Anna sama pistelähde molempiin näkymiin ja lisää solun pinta-alasta riippuva sisennys. Vertaa myös [Delaunay](#node-delaunay).

- **Ohjaus** (6/6). [`cells`](../src/defs/nodes/voronoi.js#L11) 40 → 69, polkuja 121 → 208.
- **Koe** `T → P`, 1,2 ms. 121 polkua, 242 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 242 pistettä. Carven jälkeen 121 polkua.
- **Paperi.** 1 kynä, piirto 3 296 mm, siirtymät 5 399 mm.

<a id="node-wave_hatch"></a>
#### [Wave Hatch](../src/defs/nodes/wave_hatch.js#L27) · `wave_hatch` · P2 · 0,5–1,5 htp

Lisää kaistojen vaihe-ero ja näytä aaltojen pienin etäisyys ääriasennoissa. Vertaa myös [Parallel Lines](#node-parallel_lines).

- **Ohjaus** (10/10). [`amp`](../src/defs/nodes/wave_hatch.js#L14) 0,55 → 0,45, pisteitä 33 454 → 33 324.
- **Koe** `T → P`, 10,9 ms. 1 288 polkua, 33 454 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 682 pistettä. Carven jälkeen 1 288 polkua.
- **Paperi.** 1 kynä, piirto 31 598 mm, siirtymät 3 609 mm.

<a id="node-zigzag"></a>
#### [Zigzag](../src/defs/nodes/zigzag.js#L24) · `zigzag` · P1 · 0,5–1,5 htp

Näytä verhokäyrän ylitys ja tarjoa amplitudin sovitus reunimmaisilla riveillä ilman rivivälin muutosta. Vertaa myös [Zigzag Path](#node-zigzag_path).

- **Ohjaus** (10/11). [`amp`](../src/defs/nodes/zigzag.js#L14) 6 → 9,5, jälki 12 755 → 18 963 mm.
- **Koe** `P T → P`, 0,6 ms. 16 polkua, 7 496 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 455 pistettä. Carven jälkeen 16 polkua.
- **Paperi.** 1 kynä, piirto 12 755 mm, siirtymät 1 679 mm. 91 pistettä arkin ulkopuolella.

<a id="ryhma-scientific"></a>
### Tieteelliset kuviot (21)

[attractor](#node-attractor) · [barcode](#node-barcode) · [chrono](#node-chrono) · [cmyk_registration](#node-cmyk_registration) · [contour_field](#node-contour_field) · [conway](#node-conway) · [datachart](#node-datachart) · [double_pendulum](#node-double_pendulum) · [galaxy](#node-galaxy) · [gravity_cascade](#node-gravity_cascade) · [halftone](#node-halftone) · [harmonograph](#node-harmonograph) · [nanotubes](#node-nanotubes) · [randlines](#node-randlines) · [ruler](#node-ruler) · [scan](#node-scan) · [sliderule](#node-sliderule) · [starchart](#node-starchart) · [tvnoise](#node-tvnoise) · [videotest](#node-videotest) · [vision_chart](#node-vision_chart)

<a id="node-attractor"></a>
#### [Attractor](../src/defs/nodes/attractor.js#L25) · `attractor` · P1 · 2–4 htp

Oletuspolku on lähes 892 m. Lisää jaettava pituusraja ja korjaa Dashes-tilan ylitys. Tee nykyisin kiinteästä alkujakson ohituksesta säädettävä ja lukitse sovitus sarjalle. Vertaa myös [Gravity Cascade](#node-gravity_cascade).

- **Ohjaus** (10/12). [`a`](../src/defs/nodes/attractor.js#L14) -1,4 → -0,8, jälki 891 763 → 1 066 304 mm.
- **Koe** `T → P`, 3,1 ms. 1 polku, 8 000 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 8 000 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 891 763 mm, siirtymät 188 mm. Pisin veto 891 763 mm.

<a id="node-barcode"></a>
#### [Barcode](../src/defs/nodes/barcode.js#L18) · `barcode` · P3 · 0,5–1,5 htp

Lisää toistettava leveyskoodi ja näytä kapein vaalea väli täytön jälkeen. Merkitse kuvio koristeelliseksi. Vertaa myös [Millimeter Paper](#node-mm_paper).

- **Ohjaus** (10/10). [`barMin`](../src/defs/nodes/barcode.js#L8) 0,8 → 2,7, polkuja 297 → 319.
- **Koe** `T → P`, alle 0,1 ms. 297 polkua, 594 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 594 pistettä. Carven jälkeen 297 polkua.
- **Paperi.** 1 kynä, piirto 55 242 mm, siirtymät 289 mm.

<a id="node-chrono"></a>
#### [Chronophoto](../src/defs/nodes/chrono.js#L322) · `chrono` · P2 · 2–4 htp

Lisää askelkontaktien yhteinen aikajana ja merkitse liikeradan sekä haamukuvien päälleajot. Vertaa myös [Avatar 3D](#node-avatar3d).

- **Ohjaus** (24/28). [`dash`](../src/defs/nodes/chrono.js#L35) 1,6 → 2,1, polkuja 1 447 → 1 156.
- **Koe** `P T → P`, 3,7 ms. 1 447 polkua, 4 116 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 339 pistettä. Carven jälkeen 1 433 polkua.
- **Paperi.** 1 kynä, piirto 3 596 mm, siirtymät 7 889 mm. 22 lyhyttä vetoa, 14 nollaväliä, 68 alle 0,1 mm pisteväliä.

<a id="node-cmyk_registration"></a>
#### [CMYK Registration](../src/defs/nodes/cmyk_registration.js#L356) · `cmyk_registration` · P2 · 2–4 htp

Lisää havaittujen poikkeamien kirjaus per kynä ja vastakkainen korjauskoe. Pidä koearkin perusristit muuttumattomina. Vertaa myös [Reg Marks](#node-regmarks).

- **Ohjaus** (27/28). [`size`](../src/defs/nodes/cmyk_registration.js#L27) 12 → 15,5, polkuja 972 → 1 168.
- **Koe** `T → P`, 0,5 ms. 972 polkua, 5 092 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 936 pistettä. Carven jälkeen 972 polkua.
- **Paperi.** 4 kynää, piirto 12 127 mm, siirtymät 9 612 mm.

<a id="node-contour_field"></a>
#### [Contour Field](../src/defs/nodes/contour_field.js#L23) · `contour_field` · P2 · 2–4 htp

Varaa katkos korkeuslukemien alle ja anna pääkäyrille oma tasoväli. Näytä pienimmät suljetut saaret. Vertaa myös [SDF Contours](#node-sdfcontours).

- **Ohjaus** (10/10). [`rough`](../src/defs/nodes/contour_field.js#L14) 0,55 → 0,45, polkuja 99 → 90.
- **Koe** `T → P`, 0,4 ms. 99 polkua, 500 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 473 pistettä. Carven jälkeen 99 polkua.
- **Paperi.** 1 kynä, piirto 6 480 mm, siirtymät 12 540 mm.

<a id="node-conway"></a>
#### [Conway](../src/defs/nodes/conway.js#L20) · `conway` · P2 · 2–4 htp

Lisää syntymä- ja säilymissääntö sekä periodin tunnistus. Toista löydetty jakso ilman vakaiden tilojen uudelleenlaskentaa. Vertaa myös [Growth](#node-growth).

- **Ohjaus** (8/8). [`fill`](../src/defs/nodes/conway.js#L12) 0,35 → 0,4, polkuja 228 → 234.
- **Koe** `T → P`, 1,2 ms. 228 polkua, 912 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 912 pistettä. Carven jälkeen 228 polkua.
- **Paperi.** 1 kynä, piirto 4 731 mm, siirtymät 10 005 mm.

<a id="node-datachart"></a>
#### [Data Chart](../src/defs/nodes/datachart.js#L91) · `datachart` · P2 · 2–4 htp

Näytä tuonnissa ohitetut rivit ja lisää puuttuvan arvon katkos. Lukitse akselit sarjojen paljastuksen ajaksi. Vertaa myös [Diagram](#node-diagram).

- **Ohjaus** (18/20). [`labelSize`](../src/defs/nodes/datachart.js#L26) 3,5 → 4,25, polkuja 623 → 615.
- **Koe** `T → P`, 0,8 ms. 623 polkua, 1 455 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 399 pistettä. Carven jälkeen 623 polkua.
- **Paperi.** 4 kynää, piirto 11 972 mm, siirtymät 6 407 mm.

<a id="node-double_pendulum"></a>
#### [Double Pendulum](../src/defs/nodes/double_pendulum.js#L38) · `double_pendulum` · P2 · 2–4 htp

Näytä vierekkäisten ratojen ero ajan funktiona. Lisää tarkkuusvertailu puolitetulla aika-askeleella. Vertaa myös [Pendulum](#node-pendulum).

- **Ohjaus** (15/16). [`damp`](../src/defs/nodes/double_pendulum.js#L22) 0,04 → 0,09, pisteitä 6 119 → 6 055.
- **Koe** `T → P`, 6 ms. 1 polku, 6 119 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 532 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 15 582 mm, siirtymät 189 mm. Pisin veto 15 582 mm.

<a id="node-galaxy"></a>
#### [Galaxy](../src/defs/nodes/galaxy.js#L52) · `galaxy` · P3 · 2–4 htp

Lisää käsivarsien eritahtinen kierto ja kirkkaiden ytimien peittoraja. Näytä keskialueen nostotiheys. Vertaa myös [Starfield](#node-starfield).

- **Ohjaus** (22/27). [`twist`](../src/defs/nodes/galaxy.js#L26) 2,2 → 2,5, pisteitä 7 048 → 7 042.
- **Koe** `T → P`, 2,4 ms. 1 400 polkua, 7 048 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 6 238 pistettä. Carven jälkeen 1 400 polkua.
- **Paperi.** 3 kynää, piirto 2 760 mm, siirtymät 58 790 mm.

<a id="node-gravity_cascade"></a>
#### [Gravity Cascade](../src/defs/nodes/gravity_cascade.js#L23) · `gravity_cascade` · P3 · 2–4 htp

Lisää oma kaivokohtainen voimakkuus ja näytä pakenevat radat eri värillä ennen rajausta. Vertaa myös [Attractor](#node-attractor).

- **Ohjaus** (9/10). [`damping`](../src/defs/nodes/gravity_cascade.js#L19) 0,003 → 0,005, pisteitä 8 017 → 8 023.
- **Koe** `T → P`, 2,8 ms. 35 polkua, 8 017 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 125 pistettä. Carven jälkeen 35 polkua.
- **Paperi.** 1 kynä, piirto 4 168 mm, siirtymät 3 973 mm.

<a id="node-halftone"></a>
#### [Halftone](../src/defs/nodes/halftone.js#L16) · `halftone` · P2 · 0,5–1,5 htp

Lisää solun peittoprosentti ja rajoita maxK paikalliseen pistekokoon. Merkitse yhteen kasvavat pisteet. Vertaa myös [Image Rasterise](#node-image_rasterise).

- **Ohjaus** (8/8). [`scale`](../src/defs/nodes/halftone.js#L10) 0,012 → 0,016, polkuja 2 281 → 2 573.
- **Koe** `T → P`, 1,1 ms. 2 281 polkua, 13 686 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 9 124 pistettä. Carven jälkeen 2 281 polkua.
- **Paperi.** 1 kynä, piirto 4 790 mm, siirtymät 17 466 mm.

<a id="node-harmonograph"></a>
#### [Harmonograph](../src/defs/nodes/harmonograph.js#L21) · `harmonograph` · P2 · 0,5–1,5 htp

Lisää vaimenemisen puolittumisaika ja näytä loppukierrosten väli, jotta keskusta ei tukkeudu. Vertaa myös [Lissajous](#node-lissajous).

- **Ohjaus** (9/9). [`damp`](../src/defs/nodes/harmonograph.js#L14) 0,015 → 0,024, pisteitä 15 983 → 15 970.
- **Koe** `T → P`, 2,5 ms. 1 polku, 15 983 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 201 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 43 807 mm, siirtymät 144 mm. Pisin veto 43 807 mm.

<a id="node-nanotubes"></a>
#### [Nanotubes](../src/defs/nodes/nanotubes.js#L26) · `nanotubes` · P3 · 2–4 htp

Lisää saumaviivan korostus ja kuorikohtainen erottelu. Näytä pienin projisoitu atomiväli. Vertaa myös [Mesh](#node-mesh).

- **Ohjaus** (10/13). [`persp`](../src/defs/nodes/nanotubes.js#L18) 0,35 → 0,45, jälki 1 734 → 1 726 mm.
- **Koe** `T → P`, 0,2 ms. 90 polkua, 180 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 180 pistettä. Carven jälkeen 90 polkua.
- **Paperi.** 1 kynä, piirto 1 734 mm, siirtymät 3 494 mm.

<a id="node-randlines"></a>
#### [Random Lines](../src/defs/nodes/randlines.js#L16) · `randlines` · P3 · 0,5–1,5 htp

Lisää painotettu kulmalista ja suuntajakauman esikatselu. Säilytä aloituspisteet pituutta muutettaessa. Vertaa myös [Parallel Lines](#node-parallel_lines).

- **Ohjaus** (8/8). [`lenVar`](../src/defs/nodes/randlines.js#L10) 0,4 → 0,5, jälki 1 894 → 1 778 mm.
- **Koe** `T → P`, 0,1 ms. 80 polkua, 160 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 160 pistettä. Carven jälkeen 80 polkua.
- **Paperi.** 1 kynä, piirto 1 894 mm, siirtymät 9 915 mm.

<a id="node-ruler"></a>
#### [Ruler](../src/defs/nodes/ruler.js#L20) · `ruler` · P2 · 0,5–1,5 htp

Lisää mittauksen nollakohdan siirto ja kahden pisteen tarkistusjana. Pidä mittakaava lukittuna viennissä. Vertaa myös [Slide Rule](#node-sliderule).

- **Ohjaus** (11/12). [`minor`](../src/defs/nodes/ruler.js#L10) 3 → 4,75, jälki 2 384 → 2 870 mm.
- **Koe** `P T → P`, 0,4 ms. 402 polkua, 2 122 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 966 pistettä. Carven jälkeen 402 polkua.
- **Paperi.** 3 kynää, piirto 2 384 mm, siirtymät 2 063 mm.

<a id="node-scan"></a>
#### [Seismic](../src/defs/nodes/scan.js#L17) · `scan` · P3 · 2–4 htp

Lisää ulkoiseen sarjaan sidottu pyyhkäisy sekä erillinen asteikkolähtö. Näytä signaalin leikkautuminen. Vertaa myös [Sound Line](#node-soundline).

- **Ohjaus** (8/8). [`size`](../src/defs/nodes/scan.js#L8) 150 → 177, pisteitä 4 283 → 5 033.
- **Koe** `T → P`, 1,6 ms. 38 polkua, 4 283 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 767 pistettä. Carven jälkeen 38 polkua.
- **Paperi.** 1 kynä, piirto 6 210 mm, siirtymät 2 799 mm.

<a id="node-sliderule"></a>
#### [Slide Rule](../src/defs/nodes/sliderule.js#L40) · `sliderule` · P2 · 2–4 htp

Lisää kahden asteikon suhteellinen liuku ja näytä osoittimen molemmat lukemat. Piilota törmäävät numerot. Vertaa myös [Ruler](#node-ruler).

- **Ohjaus** (23/23). [`tickH`](../src/defs/nodes/sliderule.js#L22) 4 → 4,8, jälki 4 525 → 4 827 mm.
- **Koe** `T → P`, 1,1 ms. 997 polkua, 2 403 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 390 pistettä. Carven jälkeen 997 polkua.
- **Paperi.** 3 kynää, piirto 4 525 mm, siirtymät 8 098 mm.

<a id="node-starchart"></a>
#### [Star Chart](../src/defs/nodes/starchart.js#L48) · `starchart` · P3 · 2–4 htp

Lisää havaintojen kertymä ja näytä ruudukkoon osuvien pisteiden osuus. Pidä koordinaattitaso paikallaan. Vertaa myös [Galaxy](#node-galaxy).

- **Ohjaus** (18/18). [`bandgap`](../src/defs/nodes/starchart.js#L20) 0,7 → 0,85, pisteitä 18 358 → 18 361.
- **Koe** `T → P`, 2,2 ms. 2 566 polkua, 18 358 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 14 809 pistettä. Carven jälkeen 2 566 polkua.
- **Paperi.** 1 kynä, piirto 18 808 mm, siirtymät 191 448 mm.

<a id="node-tvnoise"></a>
#### [Noise](../src/defs/nodes/tvnoise.js#L95) · `tvnoise` · P3 · 2–4 htp

Lisää ruutujen välinen korrelaatio sekä pysyvä viallisten pisteiden taso. Näytä muuttuneiden solujen osuus. Vertaa myös [Glitch](#node-glitch).

- **Ohjaus** (11/12). [`cell`](../src/defs/nodes/tvnoise.js#L86) 3 → 4,4, polkuja 1 457 → 690.
- **Koe** `T → P`, 0,3 ms. 1 457 polkua, 5 828 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 5 828 pistettä. Carven jälkeen 1 457 polkua.
- **Paperi.** 1 kynä, piirto 11 226 mm, siirtymät 32 229 mm.

<a id="node-videotest"></a>
#### [Video Test Card](../src/defs/nodes/videotest.js#L45) · `videotest` · P2 · 0,5–1,5 htp

Lisää testiruudun tunniste ja vaakasuuntainen mittajana joka paljastaa vääristyneen kuvasuhteen. Vertaa myös [Test Card](#node-testcard).

- **Ohjaus** (12/17). [`ink`](../src/defs/nodes/videotest.js#L20) 1,2 → 1,5, polkuja 400 → 333.
- **Koe** `T → P`, 0,3 ms. 400 polkua, 1 818 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 091 pistettä. Carven jälkeen 400 polkua.
- **Paperi.** 8 kynää, piirto 17 540 mm, siirtymät 10 254 mm.

<a id="node-vision_chart"></a>
#### [Vision Chart](../src/defs/nodes/vision_chart.js#L30) · `vision_chart` · P1 · 0,5–1,5 htp

Piilotetun inkPitch-arvon muutos kasvatti polkumäärän 361:stä 616:een. Näytä inkPitch myös Landolt C:lle ja lisää vierekkäinen viivavälikoe samalla merkkikoolla. Vertaa myös [Calibration Sheet](#node-calib_sheet).

- **Ohjaus** (10/17). [`scale`](../src/defs/nodes/vision_chart.js#L16) 100 → 119, polkuja 361 → 396.
- **Koe** `T → P`, 0,6 ms. 361 polkua, 7 951 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 584 pistettä. Carven jälkeen 361 polkua.
- **Paperi.** 1 kynä, piirto 5 963 mm, siirtymät 7 452 mm.

<a id="ryhma-structural"></a>
### Rakenteet ja testikuvat (32)

[aggregate](#node-aggregate) · [antenna](#node-antenna) · [blobmesh](#node-blobmesh) · [cagedipole](#node-cagedipole) · [calib_sheet](#node-calib_sheet) · [chipdie](#node-chipdie) · [circuit](#node-circuit) · [diagram](#node-diagram) · [drape](#node-drape) · [duga](#node-duga) · [flow_traces](#node-flow_traces) · [himmeli](#node-himmeli) · [lathe](#node-lathe) · [loom](#node-loom) · [map_import](#node-map_import) · [meshslice](#node-meshslice) · [needletest](#node-needletest) · [net](#node-net) · [network](#node-network) · [origami](#node-origami) · [pcbtracks](#node-pcbtracks) · [persp_hall](#node-persp_hall) · [powerpole](#node-powerpole) · [regmarks](#node-regmarks) · [roadmap](#node-roadmap) · [scaffolding](#node-scaffolding) · [singlemarker](#node-singlemarker) · [spikes3d](#node-spikes3d) · [subway](#node-subway) · [testcard](#node-testcard) · [tubes](#node-tubes) · [woven_ribbon](#node-woven_ribbon)

<a id="node-aggregate"></a>
#### [Aggregate](../src/defs/nodes/aggregate.js#L20) · `aggregate` · P2 · 2–4 htp

Lisää käyttäjän osoittamat liitospisteet rajalaatikon rinnalle. Näytä törmäyksiin hylätyt kasvusuunnat. Vertaa myös [Copy to Points](#node-copypoints).

- **Ohjaus** (7/7). [`scale`](../src/defs/nodes/aggregate.js#L13) 100 → 125, jälki 654 → 818 mm.
- **Koe** `P T → P`, alle 0,1 ms. 2 polkua, 7 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 7 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 2 kynää, piirto 654 mm, siirtymät 120 mm.

<a id="node-antenna"></a>
#### [TV Antennas](../src/defs/nodes/antenna.js#L66) · `antenna` · P3 · 2–4 htp

Lisää mastojen yhteinen tuulivaihe ja näytä katon reunalla pienennetyt tai hylätyt yksilöt. Vertaa myös [Power Pole](#node-powerpole).

- **Ohjaus** (17/18). [`tilt`](../src/defs/nodes/antenna.js#L56) 0 → 5, polkuja 423 → 425.
- **Koe** `P T → P`, 0,4 ms. 423 polkua, 1 182 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 005 pistettä. Carven jälkeen 423 polkua.
- **Paperi.** 1 kynä, piirto 4 715 mm, siirtymät 4 172 mm.

<a id="node-blobmesh"></a>
#### [Blob Mesh](../src/defs/nodes/blobmesh.js#L70) · `blobmesh` · P2 · 5–9 htp

Lisää pallojen avainasennot yhteiselle aikajanalle ja näytä milloin yhdistyminen muuttaa pinnan osien määrää. Vertaa myös [Metaballs](#node-metaballs).

- **Ohjaus** (26/50). [`noiseScale`](../src/defs/nodes/blobmesh.js#L52) 2,2 → 2,9, jälki 5 888 → 5 834 mm.
- **Koe** `P T → P2 V`, 15,6 ms. 33 polkua, 1 563 pistettä. Mesh Slice sai verkosta 26 polkua.
- **Jatkokoe.** Simplifyn jälkeen 912 pistettä. Carven jälkeen 32 polkua. Simplify supisti alle kolmeen pisteeseen 1 suljetun polun.
- **Paperi.** 1 kynä, piirto 5 888 mm, siirtymät 2 907 mm. 1 lyhyt veto, 56 nollaväliä.

<a id="node-cagedipole"></a>
#### [Cage Dipoles](../src/defs/nodes/cagedipole.js#L44) · `cagedipole` · P3 · 0,5–1,5 htp

Lisää rivien vaiheittainen kierto ja havainnollista perspektiivissä yhteen sulautuvat rakenteen viivat. Vertaa myös [Duga Array](#node-duga).

- **Ohjaus** (19/19). [`rowGap`](../src/defs/nodes/cagedipole.js#L21) 1,1 → 1,35, jälki 16 521 → 16 283 mm.
- **Koe** `T → P`, 0,9 ms. 736 polkua, 3 904 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 159 pistettä. Carven jälkeen 736 polkua. Simplify supisti alle kolmeen pisteeseen 5 suljettua polkua.
- **Paperi.** 2 kynää, piirto 16 521 mm, siirtymät 6 672 mm.

<a id="node-calib_sheet"></a>
#### [Calibration Sheet](../src/defs/nodes/calib_sheet.js#L47) · `calib_sheet` · P1 · 2–4 htp

Lisää mitattujen lävistäjien syöttö ja poikkeamien raportti. Säilytä nimellismitat ja numeroi toistot. Vertaa myös [Ruler](#node-ruler).

- **Ohjaus** (16/18). [`tickLen`](../src/defs/nodes/calib_sheet.js#L22) 4 → 5, jälki 1 777 → 1 792 mm.
- **Koe** `T → P`, 0,1 ms. 51 polkua, 138 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 124 pistettä. Carven jälkeen 51 polkua.
- **Paperi.** 2 kynää, piirto 1 777 mm, siirtymät 3 231 mm.

<a id="node-chipdie"></a>
#### [Chip Die](../src/defs/nodes/chipdie.js#L31) · `chipdie` · P3 · 2–4 htp

Lisää lohkoittainen suurennus ja erillinen johdinvälin tarkistus. Värjää kontaktit piirtovuoron mukaan. Vertaa myös [Circuit](#node-circuit).

- **Ohjaus** (15/17). [`gutter`](../src/defs/nodes/chipdie.js#L19) 3 → 3,7, polkuja 2 341 → 2 292.
- **Koe** `T → P2`, 0,5 ms. 2 341 polkua, 5 824 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 5 824 pistettä. Carven jälkeen 2 341 polkua.
- **Paperi.** 1 kynä, piirto 26 756 mm, siirtymät 21 219 mm.

<a id="node-circuit"></a>
#### [Circuit](../src/defs/nodes/circuit.js#L116) · `circuit` · P2 · 2–4 htp

Lisää johtonippujen ankkurointi ulkoiseen pistejoukkoon ja näytä toteutuneet vähimmäisvälit mutkissa. Vertaa myös [PCB Tracks](#node-pcbtracks).

- **Ohjaus** (19/20). [`bpitch`](../src/defs/nodes/circuit.js#L40) 2 → 2,7, jälki 18 067 → 18 071 mm.
- **Koe** `T → P`, 0,3 ms. 715 polkua, 1 472 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 472 pistettä. Carven jälkeen 715 polkua.
- **Paperi.** 1 kynä, piirto 18 067 mm, siirtymät 18 338 mm.

<a id="node-diagram"></a>
#### [Diagram](../src/defs/nodes/diagram.js#L36) · `diagram` · P2 · 5–9 htp

Lisää nimetty solmu- ja yhteysluettelo sekä vakaa paikoitus vaiheittain paljastettaville yhteyksille. Korosta kiertotiet. Vertaa myös [Network](#node-network).

- **Ohjaus** (19/19). [`nodeSize`](../src/defs/nodes/diagram.js#L14) 13 → 15,5, jälki 7 489 → 7 163 mm.
- **Koe** `T → P`, 0,5 ms. 82 polkua, 772 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 515 pistettä. Carven jälkeen 82 polkua.
- **Paperi.** 1 kynä, piirto 7 489 mm, siirtymät 1 224 mm.

<a id="node-drape"></a>
#### [Drape](../src/defs/nodes/drape.js#L32) · `drape` · P2 · 5–9 htp

Lisää käsin merkittävät kiinnityskohdat pinnalle ja tarkista lävistykset kankaan laskeutuessa. Vertaa myös [Fabric](#node-fabric).

- **Ohjaus** (17/18). [`persp`](../src/defs/nodes/drape.js#L23) 0,35 → 0,45, polkuja 82 → 83.
- **Koe** `T P V → P`, 7,9 ms. 82 polkua, 1 567 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 767 pistettä. Carven jälkeen 82 polkua.
- **Paperi.** 1 kynä, piirto 5 930 mm, siirtymät 6 677 mm.

<a id="node-duga"></a>
#### [Duga Array](../src/defs/nodes/duga.js#L53) · `duga` · P3 · 2–4 htp

Lisää syvyystasojen erillinen esikatselu ja poista valinnaisesti projektiossa toistuvat tukiviivat. Vertaa myös [Scaffolding](#node-scaffolding).

- **Ohjaus** (28/28). [`towerW`](../src/defs/nodes/duga.js#L26) 5 → 6, polkuja 4 197 → 4 062.
- **Koe** `T → P`, 5,7 ms. 4 197 polkua, 20 178 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 14 762 pistettä. Carven jälkeen 4 197 polkua. Simplify supisti alle kolmeen pisteeseen 13 suljettua polkua.
- **Paperi.** 2 kynää, piirto 35 155 mm, siirtymät 20 183 mm. 44 lyhyttä vetoa, 64 alle 0,1 mm pisteväliä.

<a id="node-flow_traces"></a>
#### [Flow Traces](../src/defs/nodes/flow_traces.js#L36) · `flow_traces` · P2 · 2–4 htp

Lisää reitityksen etenemä ja osoita pysähtymiskohdat. Näytä vapaa tila liitinympyröiden ympärillä. Vertaa myös [PCB Tracks](#node-pcbtracks).

- **Ohjaus** (14/14). [`tRadius`](../src/defs/nodes/flow_traces.js#L23) 0,75 → 1, pisteitä 5 897 → 6 041.
- **Koe** `T → P`, 1,2 ms. 120 polkua, 5 897 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 401 pistettä. Carven jälkeen 120 polkua.
- **Paperi.** 1 kynä, piirto 3 569 mm, siirtymät 5 235 mm.

<a id="node-himmeli"></a>
#### [Himmeli](../src/defs/nodes/himmeli.js#L25) · `himmeli` · P3 · 2–4 htp

Lisää riippuville osille yhteinen heiluri ja näytä lankojen solmut joista kynän voisi jatkaa. Vertaa myös [Solids](#node-solids).

- **Ohjaus** (12/12). [`elong`](../src/defs/nodes/himmeli.js#L14) 1,35 → 1,45, jälki 4 757 → 4 756 mm.
- **Koe** `T → P`, 0,4 ms. 209 polkua, 418 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 418 pistettä. Carven jälkeen 209 polkua.
- **Paperi.** 1 kynä, piirto 4 757 mm, siirtymät 5 496 mm.

<a id="node-lathe"></a>
#### [Lathe](../src/defs/nodes/lathe.js#L19) · `lathe` · P2 · 2–4 htp

Lisää profiili polkutulosta ja näytä vierekkäisten renkaiden etäisyys kallistuksen jälkeen. Vertaa myös [Sweep 3D](#node-sweep3d).

- **Ohjaus** (11/11). [`depth`](../src/defs/nodes/lathe.js#L8) 16 → 21, jälki 10 663 → 12 047 mm.
- **Koe** `T → P`, 0,6 ms. 111 polkua, 5 328 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 508 pistettä. Carven jälkeen 111 polkua.
- **Paperi.** 1 kynä, piirto 10 663 mm, siirtymät 413 mm.

<a id="node-loom"></a>
#### [Loom](../src/defs/nodes/loom.js#L34) · `loom` · P1 · 0,5–1,5 htp

Näytä kankaan todellinen ulottuma ja tarjoa säikeiden rajaus. Lisää loimen ja kuteen itsenäinen ajautuminen. Vertaa myös [Fabric](#node-fabric).

- **Ohjaus** (8/10). [`density`](../src/defs/nodes/loom.js#L13) 2,2 → 2,8, polkuja 211 → 166.
- **Koe** `T → P`, 1,7 ms. 211 polkua, 21 500 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 600 pistettä. Carven jälkeen 211 polkua.
- **Paperi.** 1 kynä, piirto 46 679 mm, siirtymät 46 095 mm. 22 pistettä arkin ulkopuolella.

<a id="node-map_import"></a>
#### [Map Import](../src/defs/nodes/map_import.js#L90) · `map_import` · P2 · 2–4 htp

Näytä tuodut ja ohitetut kohdetyypit sekä mittakaava. Lisää karttatasojen vaiheittainen paljastus samalla rajauksella. Vertaa myös [Road Map](#node-roadmap).

- **Ohjaus** (13/14). [`rotate`](../src/defs/nodes/map_import.js#L16) 0 → 36, jälki 934 → 569 mm.
- **Koe** `T → P`, alle 0,1 ms. 2 polkua, 6 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 6 pistettä. Carven jälkeen 2 polkua.
- **Paperi.** 1 kynä, piirto 934 mm, siirtymät 474 mm.

<a id="node-meshslice"></a>
#### [Mesh Slice](../src/defs/nodes/meshslice.js#L212) · `meshslice` · P2 · 5–9 htp

Lisää leikkaussarjan välimuisti ja avoimien ääriviivojen luettelo. Korosta reiät jotka estävät täytön. Vertaa myös [2D to 3D](#node-inflate3d).

- **Ohjaus** (12/54). [`rotX`](../src/defs/nodes/meshslice.js#L29) 0 → 36, pisteitä 14 326 → 13 966.
- **Koe** `T V → P`, 0,7 ms. 24 polkua, 14 326 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 284 pistettä. Carven jälkeen 24 polkua.
- **Paperi.** 1 kynä, piirto 8 584 mm, siirtymät 363 mm.

<a id="node-needletest"></a>
#### [Needle Test](../src/defs/nodes/needletest.js#L57) · `needletest` · P1 · 2–4 htp

Lisää koeruutujen tunnisteet erilliselle paperikartalle ja tulosten tallennus profiiliin. Selaa syvyysrivejä vain esikatselussa. Vertaa myös [Needle Punch](#node-needlepunch).

- **Ohjaus** (9/9). Selaa syvyysrivejä esikatselussa. Pidä itse koearkki ja syvyysasteikko muuttumattomana.
- **Koe** `– → P`, 0,1 ms. 500 polkua, 1 000 pistettä.
- **Jatkokoe.** Carve poisti kaikki pistot, koska niillä ei ole XY-pituutta.
- **Paperi.** 500 paikallaan tehtävää koepistoa. Tarkista että työalueeseen mahtuu koko sarja.

<a id="node-net"></a>
#### [Net](../src/defs/nodes/net.js#L18) · `net` · P3 · 2–4 htp

Lisää ripustuspisteiden poiminta ja näytä painuman aiheuttamat ristikkäiset silmät. Vertaa myös [Mesh](#node-mesh).

- **Ohjaus** (7/7). [`cell`](../src/defs/nodes/net.js#L11) 14 → 19,5, polkuja 94 → 68.
- **Koe** `T → P`, 0,2 ms. 94 polkua, 470 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 335 pistettä. Carven jälkeen 94 polkua.
- **Paperi.** 1 kynä, piirto 20 501 mm, siirtymät 20 047 mm.

<a id="node-network"></a>
#### [Network](../src/defs/nodes/network.js#L22) · `network` · P2 · 2–4 htp

Lisää kiinnitetyt solmut ja näyttö pisimmille yhteyksille. Säilytä edellisen iteraation sijainnit toiston aikana. Vertaa myös [Diagram](#node-diagram).

- **Ohjaus** (9/9). [`longp`](../src/defs/nodes/network.js#L14) 0,06 → 0,09, polkuja 99 → 101.
- **Koe** `T → P`, 2,3 ms. 99 polkua, 678 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 608 pistettä. Carven jälkeen 99 polkua.
- **Paperi.** 1 kynä, piirto 2 681 mm, siirtymät 11 325 mm.

<a id="node-origami"></a>
#### [Origami](../src/defs/nodes/origami.js#L12) · `origami` · P3 · 2–4 htp

Lisää vuori- ja laaksotaitosten erottelu kynille ja näytä syntyjärjestys sekä pienin pala. Vertaa myös [Pleat](#node-pleat).

- **Ohjaus** (4/4). [`splits`](../src/defs/nodes/origami.js#L7) 16 → 23, polkuja 17 → 24.
- **Koe** `T → P`, alle 0,1 ms. 17 polkua, 68 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 68 pistettä. Carven jälkeen 17 polkua.
- **Paperi.** 1 kynä, piirto 2 868 mm, siirtymät 1 759 mm.

<a id="node-pcbtracks"></a>
#### [PCB Tracks](../src/defs/nodes/pcbtracks.js#L21) · `pcbtracks` · P2 · 2–4 htp

Näytä kesken jääneet reitit ja lisää rinnakkainen johtopari vakioetäisyydellä. Merkitse ahtaat käännökset. Vertaa myös [Circuit](#node-circuit).

- **Ohjaus** (8/8). [`grid`](../src/defs/nodes/pcbtracks.js#L14) 3 → 3,5, polkuja 155 → 143.
- **Koe** `T → P`, 1,2 ms. 155 polkua, 1 762 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 947 pistettä. Carven jälkeen 155 polkua.
- **Paperi.** 1 kynä, piirto 3 195 mm, siirtymät 4 284 mm.

<a id="node-persp_hall"></a>
#### [Perspective Hall](../src/defs/nodes/persp_hall.js#L67) · `persp_hall` · P2 · 2–4 htp

Lisää kameran siirto käytävää pitkin. Näytä missä syvyydessä laudoituksen väli alittaa sovitun rajan. Vertaa myös [Op Tunnel](#node-op_tunnel).

- **Ohjaus** (24/25). [`vpx`](../src/defs/nodes/persp_hall.js#L22) 50 → 59, polkuja 1 390 → 1 520.
- **Koe** `T → P`, 16 ms. 1 390 polkua, 34 176 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 228 pistettä. Carven jälkeen 1 390 polkua.
- **Paperi.** 1 kynä, piirto 64 049 mm, siirtymät 64 496 mm.

<a id="node-powerpole"></a>
#### [Power Pole](../src/defs/nodes/powerpole.js#L23) · `powerpole` · P3 · 2–4 htp

Lisää pylväsjonon yhteinen korkeuskäyrä ja merkitse johdinten alimmat kohdat sivukuvassa. Vertaa myös [Cables](#node-cables).

- **Ohjaus** (10/10). [`sag`](../src/defs/nodes/powerpole.js#L15) 0,1 → 0,12, jälki 1 018 → 1 032 mm.
- **Koe** `T → P`, 0,1 ms. 21 polkua, 150 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 136 pistettä. Carven jälkeen 21 polkua.
- **Paperi.** 1 kynä, piirto 1 018 mm, siirtymät 1 289 mm.

<a id="node-regmarks"></a>
#### [Reg Marks](../src/defs/nodes/regmarks.js#L21) · `regmarks` · P2 · 0,5–1,5 htp

Lisää samaan paperikoordinaattiin lukittu merkkitaso jokaiselle kynäajolle ja näytä todellinen etäisyys leikkuureunaan. Vertaa myös [CMYK Registration](#node-cmyk_registration).

- **Ohjaus** (10/10). [`size`](../src/defs/nodes/regmarks.js#L11) 8 → 10,5, jälki 64 → 84 mm.
- **Koe** `T → P`, alle 0,1 ms. 8 polkua, 16 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 16 pistettä. Carven jälkeen 8 polkua.
- **Paperi.** 1 kynä, piirto 64 mm, siirtymät 917 mm.

<a id="node-roadmap"></a>
#### [Road Map](../src/defs/nodes/roadmap.js#L41) · `roadmap` · P3 · 5–9 htp

Lisää korttelin valintaan sidottu kasvu ja merkitse tieosuudet joista puuttuu yhteys lähiverkkoon. Vertaa myös [Map Import](#node-map_import).

- **Ohjaus** (23/23). [`hwBend`](../src/defs/nodes/roadmap.js#L25) 0,3 → 0,4, polkuja 610 → 609.
- **Koe** `T → P`, 20,4 ms. 610 polkua, 9 235 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 272 pistettä. Carven jälkeen 610 polkua.
- **Paperi.** 3 kynää, piirto 11 674 mm, siirtymät 15 134 mm.

<a id="node-scaffolding"></a>
#### [Scaffolding](../src/defs/nodes/scaffolding.js#L39) · `scaffolding` · P3 · 2–4 htp

Lisää pystytysjärjestys kerroksittain ja näytä liitoskohtien päällekkäiset ääriviivat. Vertaa myös [Duga Array](#node-duga).

- **Ohjaus** (21/21). [`depthR`](../src/defs/nodes/scaffolding.js#L16) 0,35 → 0,4, jälki 16 254 → 16 391 mm.
- **Koe** `T → P`, 0,3 ms. 534 polkua, 1 508 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 420 pistettä. Carven jälkeen 534 polkua.
- **Paperi.** 2 kynää, piirto 16 254 mm, siirtymät 16 333 mm.

<a id="node-singlemarker"></a>
#### [Single Marker](../src/defs/nodes/singlemarker.js#L34) · `singlemarker` · P2 · 0,5–1,5 htp

Lisää toisen pisteen suhteellinen siirtymä ja pisteparin etäisyyslukema. Pidä keskipiste erillään koristeviivoista. Vertaa myös [Reg Marks](#node-regmarks).

- **Ohjaus** (6/6). [`x`](../src/defs/nodes/singlemarker.js#L12) 105 → 185, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, alle 0,1 ms. 1 polku, 91 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 23 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 18 mm, siirtymät 183 mm.

<a id="node-spikes3d"></a>
#### [3D Spikes](../src/defs/nodes/spikes3d.js#L106) · `spikes3d` · P2 · 2–4 htp

Näytä projisoitu piikkitiheys ja lisää pinnan kaarevuudesta riippuva pituus. Lukitse lähtöpisteet pulssin aikana. Vertaa myös [Blob Mesh](#node-blobmesh).

- **Ohjaus** (18/30). [`length`](../src/defs/nodes/spikes3d.js#L22) 34 → 44, polkuja 1 190 → 1 227.
- **Koe** `V T → P`, 24,7 ms. 1 190 polkua, 2 380 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 380 pistettä. Carven jälkeen 1 189 polkua.
- **Paperi.** 1 kynä, piirto 16 348 mm, siirtymät 73 443 mm. 4 lyhyttä vetoa.

<a id="node-subway"></a>
#### [Subway Map](../src/defs/nodes/subway.js#L23) · `subway` · P1 · 0,5–1,5 htp

Nolla-askel jätti aseman paikalleen. Estä statEvery ≤ 0 asemien sijoituksessa. Lisää asemien numerointi matkan mukaan ja näytä toteutunut väli. Vertaa myös [Road Map](#node-roadmap).

- **Ohjaus** (10/10). [`bend`](../src/defs/nodes/subway.js#L16) 0,4 → 0,45, polkuja 98 → 89.
- **Koe** `T → P`, 0,7 ms. 98 polkua, 1 357 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 722 pistettä. Carven jälkeen 98 polkua.
- **Paperi.** 5 kynää, piirto 3 281 mm, siirtymät 5 879 mm.

<a id="node-testcard"></a>
#### [Test Card](../src/defs/nodes/testcard.js#L22) · `testcard` · P2 · 2–4 htp

Lisää testien viereen asetustunniste ja täytettävä tulosruutu. Vakioi ruutujen paikat vertailusarjaan. Vertaa myös [Calibration Sheet](#node-calib_sheet).

- **Ohjaus** (9/9). [`labelSize`](../src/defs/nodes/testcard.js#L18) 2,2 → 3,2, polkuja 577 → 558.
- **Koe** `T → P`, 0,3 ms. 577 polkua, 1 955 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 630 pistettä. Carven jälkeen 577 polkua.
- **Paperi.** 1 kynä, piirto 6 291 mm, siirtymät 6 497 mm.

<a id="node-tubes"></a>
#### [Tubes](../src/defs/nodes/tubes.js#L27) · `tubes` · P3 · 2–4 htp

Lisää haarautuva keskilinja ja näytä putkien risteysten peittojärjestys värikoodilla. Vertaa myös [Knot Tube](#node-knottube).

- **Ohjaus** (13/14). [`radius`](../src/defs/nodes/tubes.js#L13) 8 → 9,5, polkuja 228 → 215.
- **Koe** `T → P`, 4,6 ms. 228 polkua, 1 187 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 143 pistettä. Carven jälkeen 228 polkua.
- **Paperi.** 1 kynä, piirto 5 477 mm, siirtymät 4 931 mm.

<a id="node-woven_ribbon"></a>
#### [Woven Ribbon](../src/defs/nodes/woven_ribbon.js#L34) · `woven_ribbon` · P2 · 2–4 htp

Lisää punoksen jatkuvuuden tarkistus ja merkitse katkenneet yli–ali-jaksot. Esikatsele nauha kerrallaan. Vertaa myös [Ribbon](#node-ribbon).

- **Ohjaus** (12/17). [`straight`](../src/defs/nodes/woven_ribbon.js#L15) 0,55 → 0,45, polkuja 71 → 87.
- **Koe** `T → P`, 5 ms. 71 polkua, 18 699 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 424 pistettä. Carven jälkeen 71 polkua.
- **Paperi.** 1 kynä, piirto 8 180 mm, siirtymät 2 486 mm. 680 alle 0,1 mm pisteväliä.

<a id="ryhma-organic"></a>
### Orgaaniset muodot ja virtaus (28)

[arc_mounds](#node-arc_mounds) · [blobrings](#node-blobrings) · [cables](#node-cables) · [colour_scribble](#node-colour_scribble) · [cracked_paint](#node-cracked_paint) · [diffgrowth](#node-diffgrowth) · [fabric](#node-fabric) · [fingerprint](#node-fingerprint) · [flow](#node-flow) · [followlines](#node-followlines) · [grid_hairs](#node-grid_hairs) · [growth](#node-growth) · [hairs](#node-hairs) · [hairweb](#node-hairweb) · [ink_burst](#node-ink_burst) · [interference](#node-interference) · [lace](#node-lace) · [metaballs](#node-metaballs) · [mold](#node-mold) · [moving_lines](#node-moving_lines) · [myco_net](#node-myco_net) · [orbit_scribble](#node-orbit_scribble) · [organicrings](#node-organicrings) · [radial_burst](#node-radial_burst) · [sand_painting](#node-sand_painting) · [smoke](#node-smoke) · [smoke_mesh](#node-smoke_mesh) · [snarl](#node-snarl)

<a id="node-arc_mounds"></a>
#### [Arc Mounds](../src/defs/nodes/arc_mounds.js#L232) · `arc_mounds` · P2 · 2–4 htp

Lisää kaartuvien harjanteiden väliin vähimmäisrako ja näytä varjostuksen peitto mättäittäin. Vertaa myös [Parallel Lines](#node-parallel_lines).

- **Ohjaus** (17/22). [`curveScale`](../src/defs/nodes/arc_mounds.js#L20) 180 → 214, jälki 51 088 → 51 463 mm.
- **Koe** `T → P`, 68 ms. 826 polkua, 52 251 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 9 137 pistettä. Carven jälkeen 826 polkua.
- **Paperi.** 1 kynä, piirto 51 088 mm, siirtymät 45 210 mm. 4 lyhyttä vetoa, 120 alle 0,1 mm pisteväliä.

<a id="node-blobrings"></a>
#### [Blob Rings](../src/defs/nodes/blobrings.js#L30) · `blobrings` · P3 · 2–4 htp

Lisää renkaille ja yhdysviivoille omat lähdöt. Näytä pienin aukko painotetun viivan jälkeen. Vertaa myös [Organic Rings](#node-organicrings).

- **Ohjaus** (17/17). [`angle`](../src/defs/nodes/blobrings.js#L16) 0 → 18, pisteitä 10 944 → 10 941.
- **Koe** `T → P`, 1,1 ms. 214 polkua, 10 944 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 038 pistettä. Carven jälkeen 214 polkua. Simplify supisti alle kolmeen pisteeseen 29 suljettua polkua.
- **Paperi.** 1 kynä, piirto 8 240 mm, siirtymät 3 054 mm. 58 nollaväliä.

<a id="node-cables"></a>
#### [Cables](../src/defs/nodes/cables.js#L17) · `cables` · P3 · 2–4 htp

Lisää alku- ja loppupisteiden paritus reunojen välillä ja näytä risteyskartta tiheistä kohdista. Vertaa myös [Snarled Line](#node-snarl).

- **Ohjaus** (9/9). [`wscale`](../src/defs/nodes/cables.js#L10) 1,5 → 1,9, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,9 ms. 9 polkua, 4 509 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 265 pistettä. Carven jälkeen 9 polkua.
- **Paperi.** 1 kynä, piirto 5 400 mm, siirtymät 1 283 mm.

<a id="node-colour_scribble"></a>
#### [Colour Scribble](../src/defs/nodes/colour_scribble.js#L69) · `colour_scribble` · P3 · 0,5–1,5 htp

Lisää elekohtainen kynäjärjestys sekä väriparien päällekkäisyyskartta. Pidä eleiden keskipisteet lukittuina. Vertaa myös [Orbit Scribble](#node-orbit_scribble).

- **Ohjaus** (23/23). [`rotation`](../src/defs/nodes/colour_scribble.js#L23) 0 → 36, pisteitä 29 618 → 29 623.
- **Koe** `T → P`, 10,7 ms. 1 455 polkua, 29 618 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 8 420 pistettä. Carven jälkeen 1 455 polkua.
- **Paperi.** 6 kynää, piirto 52 640 mm, siirtymät 9 065 mm.

<a id="node-cracked_paint"></a>
#### [Cracked Paint](../src/defs/nodes/cracked_paint.js#L30) · `cracked_paint` · P2 · 2–4 htp

Lisää halkeamien paljastus syntyjärjestyksessä ja raportoi liian pienet erilliset lastut. Vertaa myös [Lichen](#node-lichen).

- **Ohjaus** (13/13). [`flake`](../src/defs/nodes/cracked_paint.js#L13) 22 → 27, polkuja 844 → 639.
- **Koe** `T → P`, 10,3 ms. 844 polkua, 24 213 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 547 pistettä. Carven jälkeen 844 polkua. Simplify supisti alle kolmeen pisteeseen 34 suljettua polkua.
- **Paperi.** 1 kynä, piirto 23 817 mm, siirtymät 9 272 mm. 37 nollaväliä.

<a id="node-diffgrowth"></a>
#### [Differential Growth](../src/defs/nodes/diffgrowth.js#L20) · `diffgrowth` · P2 · 2–4 htp

Näytä 2 600 pisteen rajan lähestyminen ja tarjoa kasvuvaiheiden vertailu samalla lähtökehällä. Vertaa myös [Growth](#node-growth).

- **Ohjaus** (8/8). [`repel`](../src/defs/nodes/diffgrowth.js#L12) 6 → 7, pisteitä 962 → 2 248.
- **Koe** `T → P`, 81,6 ms. 1 polku, 962 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 686 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 2 001 mm, siirtymät 202 mm. Pisin veto 2 001 mm.

<a id="node-fabric"></a>
#### [Fabric](../src/defs/nodes/fabric.js#L19) · `fabric` · P2 · 2–4 htp

Lisää eri jousto loimelle ja kuteelle. Näytä kankaan puristuminen taitteiden pohjalla. Vertaa myös [Loom](#node-loom).

- **Ohjaus** (11/11). [`depth`](../src/defs/nodes/fabric.js#L11) 12 → 16, jälki 11 575 → 11 892 mm.
- **Koe** `T → P`, 1 ms. 54 polkua, 4 914 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 880 pistettä. Carven jälkeen 54 polkua.
- **Paperi.** 1 kynä, piirto 11 575 mm, siirtymät 11 302 mm.

<a id="node-fingerprint"></a>
#### [Fingerprint](../src/defs/nodes/fingerprint.js#L43) · `fingerprint` · P1 · 2–4 htp

Erottele pisteet ja katkenneet harjanteet pituusjakaumassa. Tarjoa lyhyiden jälkien yhdistely vain saman harjanteen sisällä. Vertaa myös [Organic Rings](#node-organicrings).

- **Ohjaus** (10/10). [`gap`](../src/defs/nodes/fingerprint.js#L13) 2,2 → 2,8, polkuja 2 879 → 2 255.
- **Koe** `T → P`, 70 ms. 2 879 polkua, 50 378 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 9 270 pistettä. Carven jälkeen 2 879 polkua.
- **Paperi.** 1 kynä, piirto 20 746 mm, siirtymät 35 232 mm. 1 487 lyhyttä vetoa, 1 507 alle 0,1 mm pisteväliä.

<a id="node-flow"></a>
#### [Flow Field](../src/defs/nodes/flow.js#L15) · `flow` · P2 · 2–4 htp

Lisää pysäytys aiemman virtausviivan lähellä. Näytä reunaan päättyneiden ja täyden askelmäärän kulkeneiden osuudet. Vertaa myös [Wind Tunnel](#node-windtunnel).

- **Ohjaus** (7/7). [`scale`](../src/defs/nodes/flow.js#L9) 0,02 → 0,025, polkuja 77 → 78.
- **Koe** `T → P`, 0,8 ms. 77 polkua, 5 384 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 494 pistettä. Carven jälkeen 77 polkua.
- **Paperi.** 1 kynä, piirto 8 491 mm, siirtymät 9 691 mm.

<a id="node-followlines"></a>
#### [Follow Lines](../src/defs/nodes/followlines.js#L24) · `followlines` · P2 · 2–4 htp

Lisää kaarevuudesta riippuva etäisyys ja merkitse viereisen viivan läpi kääntyvät seuraajat. Vertaa myös [Offset](#node-offset).

- **Ohjaus** (13/13). [`dscale`](../src/defs/nodes/followlines.js#L14) 1,2 → 1,6, pisteitä 33 077 → 31 240.
- **Koe** `P T → P`, 7,6 ms. 100 polkua, 33 077 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 452 pistettä. Carven jälkeen 100 polkua.
- **Paperi.** 1 kynä, piirto 40 293 mm, siirtymät 14 402 mm.

<a id="node-grid_hairs"></a>
#### [Grid Hairs](../src/defs/nodes/grid_hairs.js#L59) · `grid_hairs` · P3 · 2–4 htp

Lisää solujen välillä jatkuva kampaus ja näytä reunaväli taivutetun karvan kärkeen. Vertaa myös [Hairs](#node-hairs).

- **Ohjaus** (16/23). [`bend`](../src/defs/nodes/grid_hairs.js#L22) 0 → 0,1, pisteitä 7 190 → 57 520.
- **Koe** `T → P`, 1,2 ms. 3 595 polkua, 7 190 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 7 190 pistettä. Carven jälkeen 3 595 polkua.
- **Paperi.** 1 kynä, piirto 26 041 mm, siirtymät 28 475 mm.

<a id="node-growth"></a>
#### [Growth](../src/defs/nodes/growth.js#L30) · `growth` · P2 · 2–4 htp

Näytä lisättyjen reunapisteiden määrä kierroksittain. Jaa kasvun välitilat renkaiden ja animaation kesken. Vertaa myös [Differential Growth](#node-diffgrowth).

- **Ohjaus** (16/16). [`repelR`](../src/defs/nodes/growth.js#L9) 4 → 5,25, pisteitä 4 679 → 4 683.
- **Koe** `T → P`, 84 ms. 10 polkua, 4 679 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 457 pistettä. Carven jälkeen 10 polkua.
- **Paperi.** 1 kynä, piirto 4 751 mm, siirtymät 206 mm.

<a id="node-hairs"></a>
#### [Hairs](../src/defs/nodes/hairs.js#L19) · `hairs` · P3 · 2–4 htp

Lisää kammattava suunta-alue ja tee päiden kasaumista näkyviä ennen vedon pidentämistä. Vertaa myös [Fur](#node-fur).

- **Ohjaus** (10/11). [`fscale`](../src/defs/nodes/hairs.js#L13) 0,01 → 0,014, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P T → P`, 0,9 ms. 700 polkua, 4 900 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 454 pistettä. Carven jälkeen 700 polkua.
- **Paperi.** 1 kynä, piirto 3 703 mm, siirtymät 38 275 mm.

<a id="node-hairweb"></a>
#### [Hair Web](../src/defs/nodes/hairweb.js#L82) · `hairweb` · P2 · 2–4 htp

Lisää solmukohtainen säiekatto ja pienimpien silmukoiden suodatin. Näytä eniten kuormitetut navat. Vertaa myös [Network](#node-network).

- **Ohjaus** (17/18). [`jitter`](../src/defs/nodes/hairweb.js#L23) 0,06 → 0,11, pisteitä 43 398 → 43 266.
- **Koe** `T → P`, 4 ms. 1 800 polkua, 43 398 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 26 289 pistettä. Carven jälkeen 1 800 polkua.
- **Paperi.** 2 kynää, piirto 183 527 mm, siirtymät 199 509 mm.

<a id="node-ink_burst"></a>
#### [Ink Burst](../src/defs/nodes/ink_burst.js#L63) · `ink_burst` · P3 · 2–4 htp

Lisää pisaroiden viivästetty irtoaminen ja pienimpien helmien yhdistely. Näytä hajonnan ulkoraja. Vertaa myös [Burr Cluster](#node-burr_cluster).

- **Ohjaus** (16/16). [`aspect`](../src/defs/nodes/ink_burst.js#L13) 0,85 → 0,95, polkuja 552 → 553.
- **Koe** `T → P`, 2,5 ms. 552 polkua, 14 963 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 558 pistettä. Carven jälkeen 552 polkua.
- **Paperi.** 1 kynä, piirto 11 066 mm, siirtymät 16 297 mm.

<a id="node-interference"></a>
#### [Contours](../src/defs/nodes/interference.js#L18) · `interference` · P2 · 2–4 htp

Lisää lähdekohtainen vaihe ja näytä kaista jossa aallonpituuteen nähden harva näytteenotto hukkaa huippuja. Vertaa myös [Caustics](#node-caustics).

- **Ohjaus** (8/10). [`scale`](../src/defs/nodes/interference.js#L8) 0,012 → 0,016, polkuja 940 → 876.
- **Koe** `T → P`, 11,5 ms. 940 polkua, 5 717 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 720 pistettä. Carven jälkeen 931 polkua.
- **Paperi.** 1 kynä, piirto 7 517 mm, siirtymät 38 914 mm. 45 lyhyttä vetoa, 1 nollaväli, 102 alle 0,1 mm pisteväliä.

<a id="node-lace"></a>
#### [Lace](../src/defs/nodes/lace.js#L21) · `lace` · P3 · 2–4 htp

Lisää yksittäisen sektorin esikatselu ja säilytä pitsin liitoskohdat kehien määrää vaihdettaessa. Vertaa myös [Snowflake](#node-snowflake).

- **Ohjaus** (8/9). [`rings`](../src/defs/nodes/lace.js#L12) 5 → 6, polkuja 334 → 336.
- **Koe** `T → P`, 0,2 ms. 334 polkua, 1 740 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 389 pistettä. Carven jälkeen 334 polkua.
- **Paperi.** 1 kynä, piirto 5 964 mm, siirtymät 4 307 mm.

<a id="node-metaballs"></a>
#### [Metaballs](../src/defs/nodes/metaballs.js#L20) · `metaballs` · P2 · 2–4 htp

Lisää siirtyvät vetokeskukset ja korosta kynnysarvot joilla kaksi silmukkaa yhdistyy. Vertaa myös [Blob Mesh](#node-blobmesh).

- **Ohjaus** (8/8). [`spread`](../src/defs/nodes/metaballs.js#L13) 0,55 → 0,6, pisteitä 562 → 607.
- **Koe** `T → P`, 2,8 ms. 3 polkua, 562 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 192 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 1 kynä, piirto 1 117 mm, siirtymät 226 mm.

<a id="node-mold"></a>
#### [Mold](../src/defs/nodes/mold.js#L45) · `mold` · P3 · 2–4 htp

Lisää pesäkkeiden kohtaamisen pysäyttävä kasvutila ja näytä kokonaan peittyvät itiöt. Vertaa myös [Root Web](#node-myco_net).

- **Ohjaus** (14/18). [`roughness`](../src/defs/nodes/mold.js#L14) 0,65 → 0,55, jälki 33 → 34 mm.
- **Koe** `T → P`, 12,2 ms. 4 polkua, 30 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 24 pistettä. Carven jälkeen 4 polkua.
- **Paperi.** 1 kynä, piirto 33 mm, siirtymät 256 mm.

<a id="node-moving_lines"></a>
#### [Moving Lines](../src/defs/nodes/moving_lines.js#L32) · `moving_lines` · P2 · 0,5–1,5 htp

Lisää rivikohtainen tahdin lukitus ja esikatsele etenevän aallon ensimmäisen ja viimeisen ruudun väli. Vertaa myös [Zigzag](#node-zigzag).

- **Ohjaus** (15/17). [`amplitude`](../src/defs/nodes/moving_lines.js#L15) 0 → 3, polkuja 460 → 467.
- **Koe** `– → P`, 0,6 ms. 460 polkua, 920 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 920 pistettä. Carven jälkeen 460 polkua.
- **Paperi.** 1 kynä, piirto 16 952 mm, siirtymät 30 027 mm. 1 lyhyt veto.

<a id="node-myco_net"></a>
#### [Root Web](../src/defs/nodes/myco_net.js#L21) · `myco_net` · P3 · 2–4 htp

Lisää yhtyminen lähimpään rihmaan ja erota uudet haarat vanhoista ikävärityksellä. Vertaa myös [Mycelium Fill](#node-myceliumfill).

- **Ohjaus** (9/9). [`branching`](../src/defs/nodes/myco_net.js#L14) 0,06 → 0,08, pisteitä 6 900 → 7 422.
- **Koe** `T → P`, 1,5 ms. 146 polkua, 6 900 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 5 171 pistettä. Carven jälkeen 146 polkua.
- **Paperi.** 1 kynä, piirto 13 508 mm, siirtymät 3 523 mm.

<a id="node-orbit_scribble"></a>
#### [Orbit Scribble](../src/defs/nodes/orbit_scribble.js#L36) · `orbit_scribble` · P2 · 2–4 htp

Lisää kierrosten välinen vaihe-ero ja helmitiheyden katto. Näytä pisin yhtäjaksoinen veto. Vertaa myös [Snarled Line](#node-snarl).

- **Ohjaus** (14/14). [`radius`](../src/defs/nodes/orbit_scribble.js#L14) 22 → 29, polkuja 2 083 → 2 666.
- **Koe** `T → P`, 12,1 ms. 2 083 polkua, 54 226 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 14 380 pistettä. Carven jälkeen 2 083 polkua.
- **Paperi.** 2 kynää, piirto 19 586 mm, siirtymät 15 636 mm. Pisin veto 2 662 mm, 15 032 alle 0,1 mm pisteväliä.

<a id="node-organicrings"></a>
#### [Organic Rings](../src/defs/nodes/organicrings.js#L27) · `organicrings` · P2 · 2–4 htp

Lisää säteittäinen välimittari ja valinta joka jättää vain käsin merkityt sulautumakohdat. Vertaa myös [Tracks](#node-radat).

- **Ohjaus** (14/14). [`hole`](../src/defs/nodes/organicrings.js#L13) 0,3 → 0,38, polkuja 3 585 → 3 748.
- **Koe** `T → P`, 3,8 ms. 3 585 polkua, 32 102 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 11 864 pistettä. Carven jälkeen 3 585 polkua.
- **Paperi.** 4 kynää, piirto 11 211 mm, siirtymät 58 533 mm.

<a id="node-radial_burst"></a>
#### [Radial Burst](../src/defs/nodes/radial_burst.js#L39) · `radial_burst` · P3 · 0,5–1,5 htp

Lisää sektorikohtainen voimakkuus ja näytä sisäkehällä saavutettava säteiden väli. Vertaa myös [Ray Fill](#node-rayfill).

- **Ohjaus** (13/13). [`waveLen`](../src/defs/nodes/radial_burst.js#L13) 2,4 → 3,3, jälki 21 518 → 18 914 mm.
- **Koe** `T → P`, 5,5 ms. 298 polkua, 31 940 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 15 884 pistettä. Carven jälkeen 298 polkua.
- **Paperi.** 1 kynä, piirto 21 518 mm, siirtymät 14 802 mm.

<a id="node-sand_painting"></a>
#### [Sand Painting](../src/defs/nodes/sand_painting.js#L34) · `sand_painting` · P2 · 2–4 htp

Lisää kiven ympärille syntyvien renkaiden vaihe ja näytä haravointiviivan lähin etäisyys kiveen. Vertaa myös [Zen Garden](#node-zen_garden).

- **Ohjaus** (19/21). [`wave`](../src/defs/nodes/sand_painting.js#L15) 1,4 → 2,9, polkuja 218 → 231.
- **Koe** `T → P`, 25,8 ms. 218 polkua, 24 527 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 743 pistettä. Carven jälkeen 218 polkua.
- **Paperi.** 2 kynää, piirto 24 003 mm, siirtymät 28 550 mm.

<a id="node-smoke"></a>
#### [Smoke](../src/defs/nodes/smoke.js#L27) · `smoke` · P3 · 2–4 htp

Lisää säikeiden ikään sidottu harvennus ja piirrä laminaarisen virtauksen vaihtumiskohta apukuvana. Vertaa myös [Smoke Mesh](#node-smoke_mesh).

- **Ohjaus** (14/14). [`wind`](../src/defs/nodes/smoke.js#L18) 0,25 → 0,35, jälki 943 → 957 mm.
- **Koe** `T → P`, 0,6 ms. 5 polkua, 910 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 117 pistettä. Carven jälkeen 5 polkua.
- **Paperi.** 1 kynä, piirto 943 mm, siirtymät 966 mm.

<a id="node-smoke_mesh"></a>
#### [Smoke Mesh](../src/defs/nodes/smoke_mesh.js#L28) · `smoke_mesh` · P2 · 2–4 htp

Lisää poikkileikkausten selaus ja merkitse projisoinnissa lähes identtiset vierekkäiset säikeet. Vertaa myös [Smoke](#node-smoke).

- **Ohjaus** (15/15). [`twist`](../src/defs/nodes/smoke_mesh.js#L17) 1,2 → 1,6, jälki 74 037 → 83 852 mm.
- **Koe** `T → P`, 6,4 ms. 280 polkua, 45 080 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 12 184 pistettä. Carven jälkeen 280 polkua.
- **Paperi.** 1 kynä, piirto 74 037 mm, siirtymät 34 954 mm. 198 alle 0,1 mm pisteväliä.

<a id="node-snarl"></a>
#### [Snarled Line](../src/defs/nodes/snarl.js#L78) · `snarl` · P3 · 2–4 htp

Lisää solmun kiristys valitusta päästä ja esikatsele kasautumat ennen viimeistä kiristystä. Vertaa myös [Cables](#node-cables).

- **Ohjaus** (14/16). [`coil`](../src/defs/nodes/snarl.js#L38) 26 → 31,5, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `P T → P`, 4,1 ms. 10 polkua, 10 010 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 526 pistettä. Carven jälkeen 10 polkua.
- **Paperi.** 1 kynä, piirto 9 000 mm, siirtymät 1 866 mm.

<a id="ryhma-machines"></a>
### Piirtokoneet (4)

[belt](#node-belt) · [cycloidm](#node-cycloidm) · [lsystem](#node-lsystem) · [pendulum](#node-pendulum)

<a id="node-belt"></a>
#### [Belt Drive](../src/defs/nodes/belt.js#L146) · `belt` · P2 · 2–4 htp

Näytä hylätyt tangenttiparit ja lisää nauhan kulkusuunnan merkit. Animoi nauhaa pitkin kulkevaa kohdistusviivaa. Vertaa myös [Chain](#node-chain).

- **Ohjaus** (18/21). Kuljeta merkkipistettä nauhan kaaripituutta pitkin Carvella.
- **Koe** `T P → P2`, 0,3 ms. 60 polkua, 11 453 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 383 pistettä. Carven jälkeen 60 polkua.
- **Paperi.** 1 kynä, piirto 11 408 mm, siirtymät 262 mm.

<a id="node-cycloidm"></a>
#### [Cycloid Machine](../src/defs/nodes/cycloidm.js#L21) · `cycloidm` · P2 · 2–4 htp

Näytä tankojen saavuttamaton alue ja katkaise viiva ratkaisun puuttuessa. Lisää nivelten liikkeen apunäkymä. Vertaa myös [Pendulum](#node-pendulum).

- **Ohjaus** (13/13). [`phase`](../src/defs/nodes/cycloidm.js#L15) 0,8 → 1,42, jälki 34 681 → 34 776 mm.
- **Koe** `T → P`, 5,1 ms. 1 polku, 16 801 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 998 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 34 681 mm, siirtymät 244 mm. Pisin veto 34 681 mm.

<a id="node-lsystem"></a>
#### [L-System](../src/defs/nodes/lsystem.js#L18) · `lsystem` · P1 · 0,5–1,5 htp

Näytä toteutunut sukupolvi kun 200 000 merkin ehto pysäyttää laajennuksen. Lisää välisukupolvien selaus. Vertaa myös [Turtle](#node-turtle).

- **Ohjaus** (7/10). [`jitter`](../src/defs/nodes/lsystem.js#L12) 0 → 0,1, jälki 1 671 → 1 683 mm.
- **Koe** `T → P`, 0,3 ms. 128 polkua, 488 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 362 pistettä. Carven jälkeen 128 polkua.
- **Paperi.** 1 kynä, piirto 1 671 mm, siirtymät 1 752 mm.

<a id="node-pendulum"></a>
#### [Pendulum](../src/defs/nodes/pendulum.js#L22) · `pendulum` · P2 · 2–4 htp

Lisää suhteiden lukitus yksinkertaisiin murtolukuihin ja näytä kärjen sekä pöydän jäljet erikseen. Vertaa myös [Double Pendulum](#node-double_pendulum).

- **Ohjaus** (14/14). [`phase`](../src/defs/nodes/pendulum.js#L14) 1,2 → 1,82, jälki 5 236 → 5 021 mm.
- **Koe** `T → P`, 1,7 ms. 1 polku, 12 001 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 450 pistettä. Carven jälkeen 1 polku.
- **Paperi.** 1 kynä, piirto 5 236 mm, siirtymät 279 mm. Pisin veto 5 236 mm, 6 688 alle 0,1 mm pisteväliä.

<a id="ryhma-nature"></a>
### Luonto (25)

[bluesprig](#node-bluesprig) · [burr_cluster](#node-burr_cluster) · [caustics](#node-caustics) · [clouds](#node-clouds) · [comets](#node-comets) · [coral](#node-coral) · [fruits](#node-fruits) · [iris](#node-iris) · [kaisla](#node-kaisla) · [mooncraters](#node-mooncraters) · [mountains](#node-mountains) · [mushroom](#node-mushroom) · [pebble](#node-pebble) · [potato](#node-potato) · [reedsnow](#node-reedsnow) · [river](#node-river) · [rootveg](#node-rootveg) · [shan_shui](#node-shan_shui) · [skyline](#node-skyline) · [snowflake](#node-snowflake) · [spore_print](#node-spore_print) · [stone](#node-stone) · [trunks](#node-trunks) · [water](#node-water) · [wood](#node-wood)

<a id="node-bluesprig"></a>
#### [Blueberry Sprig](../src/defs/nodes/bluesprig.js#L22) · `bluesprig` · P3 · 0,5–1,5 htp

Lisää järjestetty silmujen avautuminen ja näytä oksien sekä lehtien yhteiset lähtöpisteet. Vertaa myös [Kaisla](#node-kaisla).

- **Ohjaus** (9/9). [`tipMix`](../src/defs/nodes/bluesprig.js#L15) 0,4 → 0,5, polkuja 17 → 19.
- **Koe** `T → P`, 0,2 ms. 17 polkua, 244 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 112 pistettä. Carven jälkeen 17 polkua.
- **Paperi.** 1 kynä, piirto 350 mm, siirtymät 468 mm.

<a id="node-burr_cluster"></a>
#### [Burr Cluster](../src/defs/nodes/burr_cluster.js#L36) · `burr_cluster` · P3 · 2–4 htp

Lisää piikkien suuntaan sidottu vyöhyke ja merkitse tummentuvat lohkojen saumat. Vertaa myös [Ink Burst](#node-ink_burst).

- **Ohjaus** (16/16). [`size`](../src/defs/nodes/burr_cluster.js#L14) 26 → 30,5, polkuja 1 204 → 1 404.
- **Koe** `T → P`, 45,4 ms. 1 204 polkua, 10 495 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 028 pistettä. Carven jälkeen 1 204 polkua.
- **Paperi.** 1 kynä, piirto 10 849 mm, siirtymät 15 861 mm.

<a id="node-caustics"></a>
#### [Caustics](../src/defs/nodes/caustics.js#L23) · `caustics` · P2 · 2–4 htp

Lisää vaiheohjattu aaltojen eteneminen ja näytä minlen-suodattimen poistamat irtoviivat. Vertaa myös [Contours](#node-interference).

- **Ohjaus** (11/11). [`scale`](../src/defs/nodes/caustics.js#L12) 0,045 → 0,055, polkuja 578 → 651.
- **Koe** `T → P`, 10,5 ms. 578 polkua, 5 578 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 479 pistettä. Carven jälkeen 578 polkua.
- **Paperi.** 1 kynä, piirto 11 420 mm, siirtymät 37 834 mm. 61 alle 0,1 mm pisteväliä.

<a id="node-clouds"></a>
#### [Clouds](../src/defs/nodes/clouds.js#L25) · `clouds` · P3 · 2–4 htp

Lisää pilvien kerroskohtainen ajautuminen ja yhteinen valosuunta. Näytä ääriviivan ja varjon risteykset. Vertaa myös [Water](#node-water).

- **Ohjaus** (12/12). [`sizeVar`](../src/defs/nodes/clouds.js#L14) 0,35 → 0,45, polkuja 117 → 163.
- **Koe** `T → P`, 0,9 ms. 117 polkua, 675 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 324 pistettä. Carven jälkeen 117 polkua.
- **Paperi.** 1 kynä, piirto 1 458 mm, siirtymät 2 527 mm.

<a id="node-comets"></a>
#### [Comets](../src/defs/nodes/comets.js#L24) · `comets` · P3 · 0,5–1,5 htp

Lisää ratakaaren mukana kääntyvä pyrstö ja näytä reunan katkaisemat säikeet. Vertaa myös [Galaxy](#node-galaxy).

- **Ohjaus** (11/11). [`size`](../src/defs/nodes/comets.js#L14) 6 → 7,5, pisteitä 435 → 443.
- **Koe** `T → P`, 0,1 ms. 24 polkua, 435 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 143 pistettä. Carven jälkeen 24 polkua.
- **Paperi.** 2 kynää, piirto 798 mm, siirtymät 1 311 mm.

<a id="node-coral"></a>
#### [Coral](../src/defs/nodes/coral.js#L144) · `coral` · P2 · 5–9 htp

Tallenna reaktio-diffuusion välitiloja ja tarjoa kasvun aikajana myös soluversiolle. Merkitse umpeutuvat kanavat. Vertaa myös [Differential Growth](#node-diffgrowth).

- **Ohjaus** (16/21). [`rotation`](../src/defs/nodes/coral.js#L28) 0 → 36, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 13,5 ms. 54 polkua, 9 972 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 994 pistettä. Carven jälkeen 54 polkua.
- **Paperi.** 1 kynä, piirto 5 208 mm, siirtymät 3 709 mm. 348 alle 0,1 mm pisteväliä.

<a id="node-fruits"></a>
#### [Fruits](../src/defs/nodes/fruits.js#L51) · `fruits` · P3 · 2–4 htp

Lisää sarja kokonaisesta poikkileikkaukseen ja erillinen siemenlähtö. Näytä pienin täytetty lohko. Vertaa myös [Root Vegetables](#node-rootveg).

- **Ohjaus** (21/21). [`tilt`](../src/defs/nodes/fruits.js#L34) 20 → 26, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 9,4 ms. 554 polkua, 3 498 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 772 pistettä. Carven jälkeen 554 polkua. Simplify supisti alle kolmeen pisteeseen 13 suljettua polkua.
- **Paperi.** 4 kynää, piirto 4 699 mm, siirtymät 10 170 mm. 13 nollaväliä.

<a id="node-iris"></a>
#### [Iris](../src/defs/nodes/iris.js#L78) · `iris` · P2 · 2–4 htp

Lisää pupillin supistukseen sidottu säikeiden lyheneminen. Näytä tihein säieväli pupillin reunalla. Vertaa myös [Radial Burst](#node-radial_burst).

- **Ohjaus** (18/23). [`rotation`](../src/defs/nodes/iris.js#L30) 0 → 36, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 10,2 ms. 1 341 polkua, 63 728 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 8 251 pistettä. Carven jälkeen 1 341 polkua.
- **Paperi.** 1 kynä, piirto 65 174 mm, siirtymät 60 983 mm.

<a id="node-kaisla"></a>
#### [Kaisla](../src/defs/nodes/kaisla.js#L45) · `kaisla` · P3 · 2–4 htp

Lisää yhteisen tuulen viive korsien korkeuden mukaan ja merkitse korren nivelissä toistuvat vedot. Vertaa myös [Reeds in Snow](#node-reedsnow).

- **Ohjaus** (25/25). [`lengthVar`](../src/defs/nodes/kaisla.js#L18) 0,28 → 0,33, pisteitä 4 233 → 4 149.
- **Koe** `T → P`, 0,7 ms. 532 polkua, 4 233 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 403 pistettä. Carven jälkeen 532 polkua.
- **Paperi.** 1 kynä, piirto 5 684 mm, siirtymät 3 477 mm.

<a id="node-mooncraters"></a>
#### [Moon Craters](../src/defs/nodes/mooncraters.js#L24) · `mooncraters` · P3 · 2–4 htp

Lisää valon kiertoon sidottu varjopuoli ja merkitse reunalla litistyvät kraatterit. Vertaa myös [Pebble](#node-pebble).

- **Ohjaus** (9/11). [`depth`](../src/defs/nodes/mooncraters.js#L16) 0,7 → 0,8, jälki 24 365 → 24 590 mm.
- **Koe** `T → P`, 7,1 ms. 106 polkua, 5 618 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 461 pistettä. Carven jälkeen 106 polkua.
- **Paperi.** 1 kynä, piirto 24 365 mm, siirtymät 23 595 mm.

<a id="node-mountains"></a>
#### [Mountains](../src/defs/nodes/mountains.js#L21) · `mountains` · P2 · 2–4 htp

Lisää kerroskohtainen parallaksi ja näytä horisontissa yhteen sulautuvat korkeusviivat. Vertaa myös [Shan Shui Landscape](#node-shan_shui).

- **Ohjaus** (13/13). [`scale`](../src/defs/nodes/mountains.js#L10) 0,015 → 0,02, polkuja 480 → 526.
- **Koe** `T → P`, 2,6 ms. 480 polkua, 6 946 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 241 pistettä. Carven jälkeen 480 polkua.
- **Paperi.** 1 kynä, piirto 6 646 mm, siirtymät 11 649 mm.

<a id="node-mushroom"></a>
#### [Mushroom](../src/defs/nodes/mushroom.js#L86) · `mushroom` · P3 · 2–4 htp

Lisää helttojen tiheys lakin kaaren mukaan ja näytä leikkaustasot samalla ruumiin asennolla. Vertaa myös [Mesh Slice](#node-meshslice).

- **Ohjaus** (15/17). [`gillsp`](../src/defs/nodes/mushroom.js#L27) 2,6 → 3,2, polkuja 82 → 67.
- **Koe** `T → P V`, 6,6 ms. 82 polkua, 1 435 pistettä. Mesh Slice sai verkosta 32 polkua.
- **Jatkokoe.** Simplifyn jälkeen 375 pistettä. Carven jälkeen 82 polkua.
- **Paperi.** 1 kynä, piirto 1 987 mm, siirtymät 2 408 mm.

<a id="node-pebble"></a>
#### [Pebble](../src/defs/nodes/pebble.js#L30) · `pebble` · P3 · 2–4 htp

Lisää spiraalisilmien sijoittelu vetämällä ja näytä kierrosten väli ahtaissa kohdissa. Vertaa myös [Stone](#node-stone).

- **Ohjaus** (15/17). [`turns`](../src/defs/nodes/pebble.js#L19) 45 → 56, pisteitä 14 762 → 18 282.
- **Koe** `T → P`, 2,9 ms. 3 polkua, 14 762 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 062 pistettä. Carven jälkeen 3 polkua.
- **Paperi.** 1 kynä, piirto 26 641 mm, siirtymät 274 mm. Pisin veto 13 083 mm, 287 alle 0,1 mm pisteväliä.

<a id="node-potato"></a>
#### [Potato](../src/defs/nodes/potato.js#L22) · `potato` · P3 · 0,5–1,5 htp

Lisää silmujen kasvu ja koon mukaan porrastettu sijoittelu. Näytä kuoren ulkopuolelle joutuvat silmät. Vertaa myös [Root Vegetables](#node-rootveg).

- **Ohjaus** (9/10). [`sizeVar`](../src/defs/nodes/potato.js#L13) 0,45 → 0,55, jälki 838 → 793 mm.
- **Koe** `T → P`, 0,2 ms. 9 polkua, 648 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 254 pistettä. Carven jälkeen 9 polkua.
- **Paperi.** 1 kynä, piirto 838 mm, siirtymät 1 059 mm.

<a id="node-reedsnow"></a>
#### [Reeds in Snow](../src/defs/nodes/reedsnow.js#L49) · `reedsnow` · P3 · 2–4 htp

Lisää lumikuorman vähittäinen irtoaminen ja aseta katkeamakohta korren pituusosuutena näkyville. Vertaa myös [Kaisla](#node-kaisla).

- **Ohjaus** (21/21). [`bend`](../src/defs/nodes/reedsnow.js#L21) 0,3 → 0,4, jälki 3 453 → 3 450 mm.
- **Koe** `T → P`, 0,4 ms. 66 polkua, 1 603 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 392 pistettä. Carven jälkeen 66 polkua.
- **Paperi.** 2 kynää, piirto 3 453 mm, siirtymät 3 549 mm.

<a id="node-river"></a>
#### [River](../src/defs/nodes/river.js#L32) · `river` · P2 · 5–9 htp

Näytä katkaistujen meanderien syntyhetket ja anna vanhoille uomille oma lähtö. Tallenna simulaation välitilat. Vertaa myös [Flow Field](#node-flow).

- **Ohjaus** (15/15). [`rate`](../src/defs/nodes/river.js#L15) 0,8 → 1,05, polkuja 48 → 64.
- **Koe** `T → P`, 46,8 ms. 48 polkua, 8 052 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 3 766 pistettä. Carven jälkeen 48 polkua.
- **Paperi.** 3 kynää, piirto 15 915 mm, siirtymät 11 864 mm.

<a id="node-rootveg"></a>
#### [Root Vegetables](../src/defs/nodes/rootveg.js#L48) · `rootveg` · P3 · 2–4 htp

Lisää mukulan ja naattien erillinen kasvuvaihe ja pienimpien juurten katkaisuraja. Vertaa myös [Fruits](#node-fruits).

- **Ohjaus** (19/19). [`tilt`](../src/defs/nodes/rootveg.js#L26) 18 → 24, polkuja 268 → 271.
- **Koe** `T → P`, 5,4 ms. 268 polkua, 3 479 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 317 pistettä. Carven jälkeen 268 polkua. Simplify supisti alle kolmeen pisteeseen 5 suljettua polkua.
- **Paperi.** 4 kynää, piirto 4 460 mm, siirtymät 5 759 mm. 5 nollaväliä.

<a id="node-shan_shui"></a>
#### [Shan Shui Landscape](../src/defs/nodes/shan_shui.js#L109) · `shan_shui` · P2 · 5–9 htp

Lisää maiseman syvyystasot erillisiin lähtöihin ja liu'uta katselupistettä. Merkitse piiloviivojen lyhyet jäänteet. Vertaa myös [Mountains](#node-mountains).

- **Ohjaus** (15/20). [`mountains`](../src/defs/nodes/shan_shui.js#L9) 4 → 5, pisteitä 12 188 → 12 511.
- **Koe** `T → P`, 0,3 ms. 1 408 polkua, 12 188 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 7 516 pistettä. Carven jälkeen 1 407 polkua.
- **Paperi.** 1 kynä, piirto 15 449 mm, siirtymät 23 511 mm. 40 lyhyttä vetoa, 101 nollaväliä, 223 alle 0,1 mm pisteväliä.

<a id="node-skyline"></a>
#### [Skyline](../src/defs/nodes/skyline.js#L21) · `skyline` · P3 · 2–4 htp

Lisää valaistujen ikkunoiden ajallinen kuvio ja näytä rakennusten kattoraja erillisenä lähtönä. Vertaa myös [Mountains](#node-mountains).

- **Ohjaus** (10/10). [`rough`](../src/defs/nodes/skyline.js#L14) 0,5 → 0,6, jälki 2 519 → 2 536 mm.
- **Koe** `T → P`, 0,1 ms. 48 polkua, 1 067 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 760 pistettä. Carven jälkeen 48 polkua.
- **Paperi.** 1 kynä, piirto 2 519 mm, siirtymät 4 040 mm. 88 alle 0,1 mm pisteväliä.

<a id="node-snowflake"></a>
#### [Snowflake](../src/defs/nodes/snowflake.js#L36) · `snowflake` · P3 · 2–4 htp

Lisää haarautuminen sukupolvi kerrallaan ja näytä pienin säilyvä sakara suhteessa kynään. Vertaa myös [Lace](#node-lace).

- **Ohjaus** (20/22). [`depth`](../src/defs/nodes/snowflake.js#L15) 2 → 3, polkuja 2 298 → 3 582.
- **Koe** `T → P`, 1 ms. 2 298 polkua, 4 764 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 764 pistettä. Carven jälkeen 2 298 polkua.
- **Paperi.** 1 kynä, piirto 6 294 mm, siirtymät 7 886 mm.

<a id="node-spore_print"></a>
#### [Spore Print](../src/defs/nodes/spore_print.js#L44) · `spore_print` · P3 · 2–4 htp

Lisää itiöiden kertymä sektoreittain ja erillinen pölylähtö. Näytä tiheimmät helttojen tyvet. Vertaa myös [Mushroom](#node-mushroom).

- **Ohjaus** (17/17). [`hole`](../src/defs/nodes/spore_print.js#L14) 7 → 9,5, polkuja 347 → 340.
- **Koe** `T → P`, 0,8 ms. 347 polkua, 3 636 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 028 pistettä. Carven jälkeen 347 polkua.
- **Paperi.** 1 kynä, piirto 2 706 mm, siirtymät 11 726 mm.

<a id="node-stone"></a>
#### [Stone](../src/defs/nodes/stone.js#L21) · `stone` · P3 · 2–4 htp

Lisää viereisten särmien yhdistely kulman perusteella ja näytä kunkin tahkon varjostuspituus. Vertaa myös [Pebble](#node-pebble).

- **Ohjaus** (12/12). [`sizeVar`](../src/defs/nodes/stone.js#L10) 0,5 → 0,6, jälki 902 → 836 mm.
- **Koe** `T → P`, alle 0,1 ms. 75 polkua, 222 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 217 pistettä. Carven jälkeen 75 polkua.
- **Paperi.** 1 kynä, piirto 902 mm, siirtymät 1 496 mm.

<a id="node-trunks"></a>
#### [Trunks](../src/defs/nodes/trunks.js#L23) · `trunks` · P3 · 2–4 htp

Lisää vuodenaikaan sidottu kaarnakuvio ja merkitse rungon kapenevassa päässä kohtaavat tekstuurit. Vertaa myös [Wood Rings](#node-wood).

- **Ohjaus** (11/12). [`width`](../src/defs/nodes/trunks.js#L11) 16 → 21,5, jälki 3 335 → 3 550 mm.
- **Koe** `T → P`, 0,2 ms. 136 polkua, 1 920 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 463 pistettä. Carven jälkeen 136 polkua.
- **Paperi.** 1 kynä, piirto 3 335 mm, siirtymät 8 973 mm.

<a id="node-water"></a>
#### [Water](../src/defs/nodes/water.js#L21) · `water` · P2 · 2–4 htp

Lisää aaltojen vaihe-ero syvyyden mukaan ja näyttö horisontissa menetetyille viivaväleille. Vertaa myös [Ripple](#node-ripple).

- **Ohjaus** (10/10). [`amp`](../src/defs/nodes/water.js#L12) 1,6 → 2,7, jälki 9 925 → 10 320 mm.
- **Koe** `T → P`, 1,1 ms. 956 polkua, 11 689 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 294 pistettä. Carven jälkeen 956 polkua.
- **Paperi.** 1 kynä, piirto 9 925 mm, siirtymät 20 249 mm.

<a id="node-wood"></a>
#### [Wood Rings](../src/defs/nodes/wood.js#L25) · `wood` · P3 · 2–4 htp

Lisää kasvuvuosiin sidotut kuivuusjaksot ja näytä tiheimmät vuosirenkaat ennen tekstuurin lisäystä. Vertaa myös [Organic Rings](#node-organicrings).

- **Ohjaus** (13/14). [`yearVar`](../src/defs/nodes/wood.js#L13) 0,55 → 0,45, pisteitä 2 592 → 2 715.
- **Koe** `T → P`, 0,4 ms. 39 polkua, 2 592 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 436 pistettä. Carven jälkeen 39 polkua.
- **Paperi.** 1 kynä, piirto 6 885 mm, siirtymät 556 mm.

<a id="ryhma-creatures"></a>
### Hahmot ja eliöt (8)

[avatar3d](#node-avatar3d) · [fish](#node-fish) · [gull_tracks](#node-gull_tracks) · [hands](#node-hands) · [microbes](#node-microbes) · [murmuration](#node-murmuration) · [whale](#node-whale) · [worm](#node-worm)

<a id="node-avatar3d"></a>
#### [Avatar 3D](../src/defs/nodes/avatar3d.js#L105) · `avatar3d` · P2 · 5–9 htp

Lisää asennon avainruudut ja jalkakontaktien opaste. Säilytä näkymän mittakaava sarjassa ja merkitse muissa kehon osissa tehdyt muutokset. Vertaa myös [Chronophoto](#node-chrono).

- **Ohjaus** (38/144). `poseA_torsoBend` 0 → 21, pisteitä 296 → 240.
- **Koe** `T → P2 V`, 133,7 ms. 14 polkua, 296 pistettä. Mesh Slice sai verkosta 61 polkua.
- **Jatkokoe.** Simplifyn jälkeen 138 pistettä. Carven jälkeen 14 polkua.
- **Paperi.** 1 kynä, piirto 695 mm, siirtymät 1 170 mm.

<a id="node-fish"></a>
#### [Fish](../src/defs/nodes/fish.js#L35) · `fish` · P3 · 2–4 htp

Lisää pyrstöliikkeen viive suhteessa uintirataan ja korosta päällekkäiset yksilöt. Jaa parven sijoittelulogiikka. Vertaa myös [Whale](#node-whale).

- **Ohjaus** (17/21). [`vary`](../src/defs/nodes/fish.js#L20) 0,3 → 0,4, jälki 6 419 → 6 258 mm.
- **Koe** `T P → P2`, 5,2 ms. 1 175 polkua, 7 701 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 4 365 pistettä. Carven jälkeen 1 175 polkua. Jo lähtökuvassa oli 25 alle kolmen pisteen suljettua polkua.
- **Paperi.** 1 kynä, piirto 6 419 mm, siirtymät 8 284 mm. 3 lyhyttä vetoa.

<a id="node-gull_tracks"></a>
#### [Gull Tracks](../src/defs/nodes/gull_tracks.js#L31) · `gull_tracks` · P3 · 0,5–1,5 htp

Lisää askelrytmin tauot ja jalanvaihdon väritys. Pidä jalanjäljet paikallaan seuraavan askeleen syntyessä. Vertaa myös [Worm](#node-worm).

- **Ohjaus** (14/14). [`stride`](../src/defs/nodes/gull_tracks.js#L14) 18 → 23,5, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,2 ms. 270 polkua, 2 250 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 423 pistettä. Carven jälkeen 270 polkua.
- **Paperi.** 1 kynä, piirto 4 098 mm, siirtymät 4 018 mm.

<a id="node-hands"></a>
#### [Hands](../src/defs/nodes/hands.js#L61) · `hands` · P3 · 2–4 htp

Lisää sormien eritahtinen sulkeminen ja asennon pienoiskuvat. Korosta päällekkäin projisoituvat sormenpäät. Vertaa myös [Avatar 3D](#node-avatar3d).

- **Ohjaus** (18/21). [`size`](../src/defs/nodes/hands.js#L17) 42 → 56, pisteitä 1 270 → 1 510.
- **Koe** `T P → P`, 0,5 ms. 35 polkua, 1 270 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 592 pistettä. Carven jälkeen 35 polkua.
- **Paperi.** 1 kynä, piirto 2 166 mm, siirtymät 1 340 mm.

<a id="node-microbes"></a>
#### [Microbes](../src/defs/nodes/microbes.js#L74) · `microbes` · P3 · 2–4 htp

Lisää jakautuminen kahdeksi samalla siemenellä ja näytä pienimmän solukalvon sekä sisäkuvion väli. Vertaa myös [Mold](#node-mold).

- **Ohjaus** (15/21). [`variation`](../src/defs/nodes/microbes.js#L15) 0,45 → 0,55, pisteitä 6 566 → 6 466.
- **Koe** `T → P`, 1,2 ms. 297 polkua, 6 566 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 2 055 pistettä. Carven jälkeen 297 polkua.
- **Paperi.** 1 kynä, piirto 3 403 mm, siirtymät 3 783 mm.

<a id="node-murmuration"></a>
#### [Murmuration](../src/defs/nodes/murmuration.js#L47) · `murmuration` · P2 · 5–9 htp

Lisää parven tavoitepisteiden aikajana ja lähimpien lintujen välimittari. Säilytä yksilöiden tunnisteet suunnanvaihdossa. Vertaa myös [Flow Field](#node-flow).

- **Ohjaus** (20/29). [`time`](../src/defs/nodes/murmuration.js#L16) 0 → 0,1, polkutieto muuttui pisteiden määrän pysyessä samana.
- **Koe** `T → P`, 0,5 ms. 220 polkua, 660 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 660 pistettä. Carven jälkeen 220 polkua.
- **Paperi.** 1 kynä, piirto 779 mm, siirtymät 9 475 mm.

<a id="node-whale"></a>
#### [Whale](../src/defs/nodes/whale.js#L35) · `whale` · P3 · 2–4 htp

Lisää hengitysjaksoon sidottu suihku ja erillinen pintaviivan leikkaus. Näytä vartalon ja suihkun yhteinen rajaus. Vertaa myös [Fish](#node-fish).

- **Ohjaus** (17/21). [`vary`](../src/defs/nodes/whale.js#L20) 0,3 → 0,4, jälki 3 538 → 3 437 mm.
- **Koe** `T P → P2`, 1,4 ms. 321 polkua, 2 562 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 354 pistettä. Carven jälkeen 321 polkua. Jo lähtökuvassa oli 53 alle kolmen pisteen suljettua polkua.
- **Paperi.** 1 kynä, piirto 3 538 mm, siirtymät 5 248 mm. 7 lyhyttä vetoa.

<a id="node-worm"></a>
#### [Worm](../src/defs/nodes/worm.js#L23) · `worm` · P3 · 2–4 htp

Lisää vaiheeltaan siirtyvä jalkapari ja korosta mutkassa päällekkäin osuvat askelmerkit. Vertaa myös [Gull Tracks](#node-gull_tracks).

- **Ohjaus** (12/12). [`width`](../src/defs/nodes/worm.js#L12) 9 → 11,5, jälki 2 131 → 2 486 mm.
- **Koe** `T → P`, 0,3 ms. 216 polkua, 1 788 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 1 140 pistettä. Carven jälkeen 216 polkua.
- **Paperi.** 1 kynä, piirto 2 131 mm, siirtymät 2 167 mm.

<a id="ryhma-space"></a>
### Avaruus (4)

[asteroids](#node-asteroids) · [polystudio](#node-polystudio) · [solids](#node-solids) · [starfield](#node-starfield)

<a id="node-asteroids"></a>
#### [Asteroids](../src/defs/nodes/asteroids.js#L19) · `asteroids` · P3 · 0,5–1,5 htp

Lisää kappalekohtainen pyörimisnopeus ja merkitse reunasta toiselle siirtyvät kappaleet ennen leikkausta. Vertaa myös [Starfield](#node-starfield).

- **Ohjaus** (10/10). [`sizeVar`](../src/defs/nodes/asteroids.js#L10) 0,55 → 0,45, jälki 690 → 756 mm.
- **Koe** `T → P`, alle 0,1 ms. 15 polkua, 113 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 110 pistettä. Carven jälkeen 15 polkua. Simplify supisti alle kolmeen pisteeseen 1 suljetun polun.
- **Paperi.** 1 kynä, piirto 690 mm, siirtymät 1 351 mm. 1 nollaväli.

<a id="node-polystudio"></a>
#### [Polyhedron Studio](../src/defs/nodes/polystudio.js#L42) · `polystudio` · P2 · 2–4 htp

Lisää sivukohtainen näkyvyysmaski ja erillinen taitereunatilasto. Näytä räjäytyksen ääriasentojen yhteinen rajaus. Vertaa myös [Solids](#node-solids).

- **Ohjaus** (19/23). [`depthCue`](../src/defs/nodes/polystudio.js#L31) 0 → 0,1, polkuja 45 → 44.
- **Koe** `T → P2 V`, 0,2 ms. 45 polkua, 135 pistettä. Mesh Slice sai verkosta 24 polkua.
- **Jatkokoe.** Simplifyn jälkeen 135 pistettä. Carven jälkeen 45 polkua.
- **Paperi.** 1 kynä, piirto 6 223 mm, siirtymät 1 457 mm.

<a id="node-solids"></a>
#### [Solids](../src/defs/nodes/solids.js#L20) · `solids` · P2 · 2–4 htp

Lisää pinnan normaalien esikatselu ja projisoidun viivavälin perusteella harveneva napaverkko. Vertaa myös [Polyhedron Studio](#node-polystudio).

- **Ohjaus** (12/12). [`persp`](../src/defs/nodes/solids.js#L12) 0,4 → 0,5, jälki 2 895 → 2 939 mm.
- **Koe** `T → P`, 0,5 ms. 20 polkua, 778 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 527 pistettä. Carven jälkeen 20 polkua.
- **Paperi.** 1 kynä, piirto 2 895 mm, siirtymät 2 219 mm.

<a id="node-starfield"></a>
#### [Starfield](../src/defs/nodes/starfield.js#L20) · `starfield` · P2 · 2–4 htp

Lisää kirkkausraja yhteyksien päätepisteille ja näytä yritysrajan jälkeen saavutettu tähtimäärä. Vertaa myös [Galaxy](#node-galaxy).

- **Ohjaus** (12/12). [`starSize`](../src/defs/nodes/starfield.js#L10) 0,8 → 1,2, jälki 1 624 → 1 760 mm.
- **Koe** `T → P`, 1 ms. 195 polkua, 1 433 pistettä.
- **Jatkokoe.** Simplifyn jälkeen 781 pistettä. Carven jälkeen 195 polkua.
- **Paperi.** 2 kynää, piirto 1 624 mm, siirtymät 26 141 mm.
