# MUUSIA Surface Composer arkkitehtuuri ja toteutussuunnitelma

Päiväys: 13.11.2026. Versio 2.185 tarkentaa mitattujen alku- ja katkaisuvarojen perusteella Epsonin päätylapun lisävaraksi noin 17 mm. Aiempi 2.184 lisäsi paperien reunakohtiin kulmakaaret ja asteet esikatselussa ja kokoamis-PDF:ssä. Aiempi 2.183 lisäsi Independent Content -tilan kaikille paperiperheille, Surface Context -solmun, kokoamis-PDF:n sekä valinnaiset päätylaput pienellä vasemman reunan kiinnikkeellä. Mittatarkat viennit ja yhden suikaleen tulostusoletus säilyvät. Versio 2.185 on julkaistu ja tarkistettu julkisessa Muusiassa 13.11.2026. Käyttäjä vahvisti lyhyen USB-testin päätylapun jääneen vasemmalta kiinni. Lapun leikkauksen jälkeinen 18 mm:n tekstiväli ja kuvan jälkeinen 2 mm:n loppuvara on nyt mitattu.

Surface Composer laajentaa Muusian nykyistä millimetripohjaista teospintaa. Mega Canvasin ja Roll Moden nykyiset arkit, vientimuodot ja projektit säilytetään. Uusi osa on fyysisten suikaleiden sijainti, rotaatio ja tulostusalue sekä yhteinen muunnos teospinnan ja suikaleen välillä. Sama muunnos ohjaa esikatselua ja vientiä.

## Katselmuksen lähtötilanne

Katselmus perustuu käyttäjän 12.11.2026 toimittamaan Surface Composer & Freeform Strips -ohjeeseen ja lähdekoodiin. Työhakemiston HEAD on `6f5c0dff60c65765b2ae340446eafabe339c3250`, ja paikallinen App.jsx ilmoittaa version 2.131. Työhakemistossa on runsaasti aiempia muutoksia. Haettu `origin/main` on `73118d335153e76fb051fc75f99eee44866c2ac7`, jonka App.jsx ilmoittaa version 2.177.

Toteutus aloitetaan ajantasaisesta erillisestä `codex/surface-composer`-työhaarasta ja työhakemistosta. Vanhan ensisijaisen työhakemiston koko diffiä ei siirretä siihen. Tämä katselmus muuttaa vain tätä suunnitelmaa sekä yhteisiä työtilan ja jatkamisen muistiinpanoja.

## Nykyiset osat ja niiden käyttö

| Osa | Toteutus | Surface Composerin ratkaisu |
| --- | --- | --- |
| Teoksen mitat | [App.jsx](../src/App.jsx): `megaW`, `megaH` ja yhteinen `ctx.W/H` | Käytä samaa graafin arviointia. Suikaleiden liikuttaminen ei muuta teoksen mittoja eikä generoi koko kuvaa uudelleen. |
| Arkkijako | App.jsx: `sliceMega` | Säilytä nykyinen arkkipolku. Leikkaus käyttää akselien suuntaisia suorakulmioita ja palauttaa arkkikohtaiset paikalliskoordinaatit. |
| Rullajako | App.jsx: `sliceRoll`, `megaTiles`, `tileTag` | Säilytä nykyinen rullapolku ja hyödynnä sen osakohtaisia W/H-mittoja, numerointia ja vientijärjestelyä. Rulla koostuu fyysisestä suikaleesta ja piirturin työalueelle sopivista osista; nämä ovat eri käsitteitä. |
| Viivojen rajaus | [preview-crop.js](../src/preview-crop.js): `cropTestPiece` | Käytä suikaleen paikalliseen koordinaatistoon muunnettujen viivojen leikkaukseen. Funktio hyväksyy vapaat suorakulmion mitat, säilyttää polun lisäkentät ja pisteiden syvyyden sekä käsittelee katkenneen suljetun polun. |
| Esikatselu | App.jsx: `PathsSVG`, `ZoomBox`, suuri esikatselu | Hyödynnä nykyisiä kynävärejä ja esikatselun kuvapiirtoa. Lisää suikaleiden paperi- ja tulostusalueet sekä valinta omana kerroksenaan. Nykyinen zoomauksen raahaus on sovitettava yhteen suikaleiden raahauksen kanssa. |
| Vektorivienti | App.jsx: `toSVG`, `toDXF`, `toGcodeGated` | Anna olemassa oleville viejille suikaleen paikalliset viivat ja oikeat fyysiset W/H-mitat. Säilytä koneprofiilien vientirajat. Rasterikuva ei muutu automaattisesti piirrettäviksi viivoiksi. |
| Pakkaus | App.jsx: `buildZip`; projektin `fflate`-riippuvuus | Nykyinen ZIP-rakentaja koodaa vain `file.text`-sisällön UTF-8:ksi. PNG-paketti tehdään jo mukana olevalla `fflate`-kirjastolla, jotta binääridata säilyy. Nykyistä ZIP-polkua ei tarvitse muuttaa prototyyppiä varten. |
| Kuvan lataus | [analyze.js](../src/analyze.js): `intakeImage`; App.jsx:n kuvalataus | Käytä olemassa olevaa kuvan lukemista soveltuvin osin. Alkuperäinen lähdekuva säilytetään rasterivientiä varten; analyysiin pienennetty kuva ei yksin riitä suuren teoksen lähteeksi. |
| Projektit | App.jsx: `buildPatchJSON`, `loadPatch`, autosave | Lisää versioitu `surface`-kenttä. Säilytä vanha `mega`-kenttä ja vanhojen projektien tulkinta. |
| Kuittitulostus | [thermal-print.js](../src/thermal-print.js), [server.py](../print-server/server.py) | Käytä jatkossa nykyistä palvelinta ja jonon periaatetta. Pitkien töiden sopimus laajennetaan erikseen; nykyinen kuittivienti ei ole mittatarkka suikalevienti. |

`sliceMega`, `sliceRoll`, `buildZip`, `toSVG`, `toDXF` ja `ZoomBox` ovat katselmuksessa paikallisesti samat kuin haetussa origin/main-versiossa. `PathsSVG` ja kuittitulostuksen ympäristö ovat muuttuneet, joten niiden toteutuksessa käytetään uusinta lähdettä.

Mega Canvasin ja Roll Moden leikkausfunktioissa on keskenään toistuvaa suorakulmioleikkausta. Niitä ei ensimmäisessä prototyypissä tarvitse purkaa tai korvata: uudelle suikaleelle riittää koordinaattimuunnos ja olemassa oleva `cropTestPiece`. Yhteinen leikkausydin voidaan myöhemmin irrottaa erillisessä muutoksessa, jos sille syntyy todellinen tarve. Vanhojen leikkainten nykyinen polkumetadatan käsittely ei myöskään ole uuden toiminnon malliksi yhtä kattava kuin `cropTestPiece`.

## Tulostusmitat ja nykyiset rajat

Paperin fyysinen leveys, tulostusalue ja paperien välinen rako tallennetaan erikseen. Prototyypin sommitteluoletukset ovat 80 mm paperi, alustava 72 mm tulostusalue ja 8 mm fyysinen rako. Tulostusalueella on erillinen vasemman reunan offset; sitä ei oleteta kaikissa laitteissa keskelle.

Ohjeen tulostinarvot eivät sellaisinaan muodosta yhtenäistä mittakaavaa:

- 512 pistettä 203 dpi:n tarkkuudella vastaa noin 64,06 mm:ä.
- 512 pistettä 72 mm:n alueella vastaa noin 180,62 dpi:tä.
- Siksi 512 pistettä, 72 mm ja 203 dpi eivät voi kaikki ohjata samaa akselia samanaikaisesti.

Nämä ovat annettujen lukujen välisiä laskelmia. Laitteen todellinen pistejako, tulostusleveys ja reuna-offset varmistetaan asetuksista ja fyysisestä kalibrointitulosteesta ennen mittatarkkaa ESC/POS-tuotantoa. Sommittelun 72 mm pysyy muokattavana alustavana arvona. Rasterivienti käyttää omaa ilmoitettua pikselitiheyttään, eikä sitä esitetä valmiiksi kalibroituna Epson-profiilina.

Nykyinen `renderReceipt` sovittaa koko teoksen kiinteään 512 pisteen leveyteen ja laskee korkeuden kuvasuhteesta. Se sallii enintään 4096 riviä ja piirtää viivat mustina. Tulostuspalvelin hyväksyy saman 512 × 4096 rajan. Uusin palvelin jo pilkkoo rasterin 256 rivin ESC/POS-lohkoihin, mutta tämä ei poista koko työn 4096 rivin rajaa.

Kahden metrin suikale ei mahdu tähän sopimukseen. Pituutta ei ratkaista rajaamalla suikale A4/A3-kokoon tai skaalaamalla sen sisältöä pienemmäksi. Fyysinen suikale, rasteroinnin muistilohko, ESC/POS-komentolohko ja piirturin työstöosa pidetään eri asioina. Paperin syöttö, leikkaus ja tunnistealueet kuuluvat tuotantovaiheeseen.

## Yhteinen tietomalli

Surface Composer on sovelluksen tuotantonäkymä, kuten nykyinen Mega Canvas, eikä uusi graafin pin-tyyppi. Käyttöliittymän kokonaisuus on **Surface Composer → Mega Canvas / Roll Mode / Strip Tiling / Freeform Strips**. Nykyiset kaksi tilaa voivat aluksi säilyttää nykyiset ohjaimensa uuden otsikon alla.

Uuden `surface`-tilan pääosat ovat:

- `version` ja `mode` sekä teospinnan `widthMm` ja `heightMm`.
- Sisältölähde: valitun graafisolmun arvioitu viivageometria tai erikseen valittu rasterikuva. Rasterille tallennetaan yksi sijoitus teospinnalle, kuvasuhde säilyttäen.
- Materiaalin ja laitteen mitat: `physicalWidthMm`, `printableWidthMm`, `printableOffsetMm`, `dotsPerMmX`, `dotsPerMmY` ja tuotannon pituusraja. Laitetietojen kalibrointitila näkyy käyttäjälle.
- Suikaleet: pysyvä `id`, `centerXmm`, `centerYmm`, `rotationDeg`, fyysinen leveys, tulostusalueen leveys ja offset, `lengthMm`, `zIndex`, `visible`, `printOrder` ja `contentMode`.
- Generoinnin lähtöasetukset: suunta, väli, määrä, pituus ja myöhemmin presetin siemen. Luodut suikaleobjektit ovat muokkauksen lähde; asetusten muuttuminen ei huomaamatta korvaa käsin tehtyjä muutoksia.

Suikaleen tunniste, näkyvä numero, päällekkäisyysjärjestys, tulostusjärjestys ja viivojen kynäkerros ovat erillisiä asioita. `visible: false` sulkee suikaleen myös oletusvientilistasta ja paperilaskennasta. Mahdollinen kaikkien suikaleiden materiaalimäärä näytetään erikseen. Uudelleenluonti on oma nimetty toiminto, ja siirtyminen Manual Freeformiin säilyttää objektien mitat ja sijainnit.

Projektin lataus ilman `surface`-kenttää palauttaa uuden tilan oletuksiin ja pois päältä. Näin uuden projektin suikaleet eivät jää vahingossa näkyviin vanhan projektin päälle. Uuden projektin save/load sekä autosave säilyttävät myös lähdekuvan, manuaaliset muutokset ja järjestykset.

## Suikaleiden geometria ja Image Mapping

Teospinnan origo on vasemmassa yläkulmassa, X oikealle ja Y alas. Suikaleen paikallinen `(u, v)` alkaa koko paperin vasemmasta yläkulmasta; leveys on X-akselilla ja pituus Y-akselilla. Suikaleen tallennettu sijainti tarkoittaa paperin keskipistettä. Nollakulma on pystysuikale ja positiivinen kulma kiertyy näytöllä myötäpäivään.

Olkoon paperin leveys `w`, pituus `l`, keskipiste `c` ja rotaatiomatriisi `R`. Paikallisen pisteen sijainti teospinnalla on `global = c + R × (local − [w/2, l/2])`. Käänteinen muunnos on `local = R⁻¹ × (global − c) + [w/2, l/2]`. Muunnokseen ei kuulu skaalausta.

Viivasisältö muunnetaan suikaleen paikalliskoordinaateiksi ja rajataan nykyisellä `cropTestPiece`-funktiolla tulostusalueeseen: suorakulmio `(printableOffsetMm, 0, printableWidthMm, lengthMm)`, marginaali 0. Rajatun funktion tuloksesta palautetaan tulostusalueen offset paperin koordinaatteihin vektorivientiä varten. Pisteiden mahdollinen Z ja polkujen lisäkentät säilyvät.

Rasterikuvan jokainen tulostuspikseli kulkee saman local → global -muunnoksen ja kuvan yhteisen global → image -muunnoksen läpi. Esikatselussa käytetään samaa lähdekuvan sijoitusta ja suikalekohtaista leikkausta. Kuvaa ei soviteta jokaiseen suikaleeseen uudelleen. Teospinnan ja lähdekuvan ulkopuoli jää valkoiseksi. Päällekkäisten suikaleiden viennissä kumpikin saa oman vastaavan kuva-alueensa; alemman suikaleen kuvaa ei poisteta ylemmän alta.

Suoran kuvan lähde valitaan nimenomaisesti. Nykyinen Image Underlay on esikatselun referenssi, eikä sen näkyminen muuta sitä automaattisesti tulostettavaksi sisällöksi. Myöskään generatiivisen Image-solmun viivoittama kuva ja alkuperäisen rasterin suora tulostus eivät ole sama sisältövalinta.

Strip Tiling tuottaa samoja itsenäisiä objekteja kuin Freeform Strips. Yhdensuuntaisten suikaleiden keskilinjojen väli on `physicalWidthMm + gapMm`. Pysty-, vaaka- ja diagonaalijako ovat saman generaattorin eri kulmia. Diagonaalijakoa varten teospinnan kulmat projisoidaan suikaleen akseleille; tästä saadaan tarvittava määrä ja pituus. Teoksen ulkopuolelle ulottuva paperi esitetään ja lasketaan mukaan materiaalimäärään.

Esimerkiksi 23 kappaletta 80 mm paperia ja niiden 22 kappaletta 8 mm rakoja vievät poikittaissuunnassa 2016 mm. Käyttöliittymän on erotettava kiinteä 2000 mm teospinta ja tämän asettelun todellinen paperin ulkomitta. Tulostumattomat reunat kasvattavat näkyvää kuvatonta aluetta paperien välissä, mutta eivät fyysistä `gapMm`-arvoa.

## Ensimmäisen prototyypin toteutusjärjestys

| Askel | Tulos | Suunniteltu tiedostoraja |
| --- | --- | --- |
| 1. Geometria | Validoidut suikaleobjektit, local/global-muunnokset, paperin ja tulostusalueen kulmat, todelliset ulkomitat sekä pysty-, vaaka- ja diagonaaligeneraattori. | Uusi `src/surface-composer.js` ja `tools/validate-surface-composer.mjs`; nykyinen `preview-crop.js` käytössä sellaisenaan. |
| 2. Sisällön rajaus | Nykyinen arvioitu viivageometria ja suora rasterikuva kohdistuvat teospinnalle ja samoihin suikaleisiin. | Uusi `src/surface-render.js`; olemassa olevat kuvan lukemisen osat ja viejät soveltuvin osin. |
| 3. Visuaalinen editori | Suuri esikatselu, Physical Width / Printable Width / Gap erikseen, valinta, siirto, kierto sekä numeeriset sijainti- ja pituuskentät. | Uusi `src/surface-composer.jsx` ja rajattu kytkentä uusimpaan `src/App.jsx`:ään. |
| 4. Tallennus ja rasterivienti | Suikaleet säilyvät projektissa. Yksittäinen PNG ja kaikki PNG:t ZIP-pakettina sekä mitat ja järjestyksen sisältävä manifesti. | Uusi `src/surface-export.js`, `fflate` ja rajatut projektin save/load-muutokset. |

Askeleet 1–3 ja projektitallennus ovat valmiit. Yhteensä 44 kohdennettua testiä, lint, katalogi, tuotantokäännös ja Learnin 37 914 tarkistusta läpäisivät. Oikea selainkoe vahvisti siirron myös zoomattuna, kierto- ja pituuskahvat, numeeriset kentät, Undo/Redo-perustan, kuvalatauksen, vanhat projektit ja Roll Modeen siirtymisen. Save/Load/Save palautti koko 34 suikaleen sommitelman täsmälleen; alkuperäisen PNG:n tavut ja taustagraafi säilyivät. Seuraava vaihe on yksittäinen PNG-vienti ja PNG ZIP -paketti manifestilla. Fyysisesti vahvistetut 4,6 mm:n sivumarginaalit pysyvät tulostinkohtaisen toteutuksen pohjana.

Rasterivienti tehdään yksi suikale kerrallaan ja tarvittaessa riveittäin lohkoissa. Koko kahden metrin teosta ei rasteroida ensin täydellä tulostustarkkuudella yhdeksi valtavaksi kuvaksi. Esikatselun tarkkuus on erillinen viennin tarkkuudesta. PNG:n pikselitiheys ja fyysiset mitat kirjataan manifestiin; PNG:n tulostajan on käytettävä näitä mittoja, jotta oletusarvoinen sovitus sivulle ei muuta kokoa. Suuren työn vienti voidaan perua, ja resurssirajan ylittyminen ilmoitetaan muuttamatta fyysisiä mittoja.

## Hyväksymiskriteerit

1. 2000 × 2000 mm teospinta, 80 mm paperi, muokattava 72 mm tulostusalue ja 8 mm paperiväli toimivat yli A3-pituuksilla. Arvoja ei yhdistetä yhdeksi leveydeksi.
2. Pysty-, vaaka- ja diagonaalijaot tuottavat samoilla asetuksilla samat sijainnit. Kulmat 0, 45, 90, 137 ja 360 astetta sekä local/global-edestakainen muunnos säilyttävät mitat numeerisella toleranssilla.
3. Koordinaatistoruudukko, diagonaali ja ympyrä näkyvät samoissa globaaleissa kohdissa sekä esikatselussa että takaisin sommitelluissa suikalevienneissä. Sisältö ei veny eikä keskity suikalekohtaisesti uudelleen.
4. Rako, epäkeskinen tulostusalue, peitetty suikale, päällekkäisyys ja teoksen ulkopuolelle ulottuva paperi toimivat. Suljetut polut, kynäkerrokset ja pisteiden syvyys säilyvät rajauksessa.
5. Generoidun asettelun manuaalinen siirto, kierto ja pituusmuutos säilyvät myös projektin tallennuksen ja uudelleenlatauksen jälkeen. Vanha Mega Canvas- tai Roll-projekti avautuu aiemmalla tavalla.
6. PNG-paketin tiedostot avautuvat, vastaavat näkyviä suikaleita ja sisältävät ilmoitetun pikselimäärän. Vakaa tunniste, tulostusjärjestys ja tiedostonimi täsmäävät manifestiin. Paperimetrit perustuvat fyysisiin pituuksiin.
7. Sovelluskytkennän jälkeen testataan oikeassa selaimessa valinta, raahaus zoomattuna, kierto, numeeriset kentät, save/load ja oikeat viennit. Pelkkä geometriatesti ei korvaa näitä tarkistuksia.

## Seuraavat vaiheet

Geometrian, editorin ja rasteriviennin jälkeen lisätään Fan, Radial, Progressive Rotation ja seeded Random. Presetit tuottavat samoja muokattavia suikaleobjekteja. Independent Content arvioi sisältöä paikallisissa mitoissa suikaleen sijainnin, kulman ja tunnisteen perusteella; Image Mapping pysyy koko teoksen yhteisenä sisältönä.

Tuotantovaiheessa lisätään asennuskartta, käyttäjän säädettävä tulostusjärjestys, laitekohtainen pituusraja sekä pitkien ESC/POS-töiden laajennus nykyiseen palvelimeen. Nykyisiä 256 rivin komentolohkoja voidaan hyödyntää, mutta työraja, tiedonsiirto, jonotus ja keskeytys suunnitellaan koko pitkälle suikaleelle. Leikkaus tehdään vasta fyysisen suikaleen lopussa, ei jokaisen rasterilohkon välissä. Asennuskartta käyttää täsmälleen samoja paperikulmia ja z-järjestystä kuin editori.

Materiaalimäärä on valittujen suikaleiden fyysisten pituuksien summa. Tuotannon tunniste-, syöttö- ja leikkuuvarat lisätään erikseen. Tulostusaika näytetään vasta, kun laiteprofiilissa on perusteltu nopeusarvio; grafiikka ja lämpö vaikuttavat siihen. G-code sallitaan vain viivasisällölle sopivalla koneprofiililla ja työalueella; pitkä lämpöpaperisuikale ei yksin tarkoita, että piirturi voi ajaa sen yhdessä osassa.

## Tehdyt tarkistukset ja jatkaminen

Nykyiset `validate-mega-roll.mjs`, `validate-slicemega.mjs` ja `validate-preview-crop.mjs` ajettiin sekä paikalliselle koodille että haetun origin/mainin lähteistä eristetylle tilapäiskopiolle. Kaikki läpäisivät. Roll-tarkistus kattoi 14 tapausta, mukaan lukien 2000 mm jatkuvuuden, lyhyen viimeisen osan, Gap/Overlap-erot ja suljettujen polkujen leikkauksen. Nämä osoittavat nykyisen perustan; uusia suikaleominaisuuksia ne eivät vielä testaa.

Tässä vaiheessa ei muutettu sovelluskoodia, ajettu selainprototyyppiä tai tehty fyysistä tulostetta. Dokumentaatiomuutokselle tarkistetaan linkit, työtilatietojen JSON ja diffi. Sovellustoteutuksen integraatiossa ajetaan rajattujen tarkistusten jälkeen [MUUSIA-AGENTS.md](MUUSIA-AGENTS.md):n yhteinen portti. `sliceMega`, `sliceRoll`, viennit ja useat tilamuuttujat kuuluvat [Learn-vientitodennuksen](../learn/lib/export-provenance.mjs) seuraamiin lähdealueisiin: niiden muutos edellyttää aitoja uusia selainvientejä ja tarvittaessa lähdevalitsinten päivitystä samassa integraatiossa.

## Independent Content ja kokoamisohje (2.183)

Paper content -valinta toimii Mega Canvasissa, Rollissa ja Stripsissä, myös sekoitettuna saman asettelun sisällä. Image Mapping käyttää aiempaa yhteistä teospintaa. Independent Content arvioi saman solmukaavion jokaisen alkuperäisen paperin leveydellä ja pituudella. Kuvanlähde sovitetaan kuvasuhde säilyttäen erikseen kullekin paperille. Surface Context antaa paperin pysyvän numeron, näkyvän tulostusjärjestyksen, määrän, sijainnin, kulman, mitat, etäisyyden teospinnan keskipisteestä sekä tunnisteeseen ja Content seediin sidotun uint32-siemenen. Konteksti kulkee nykyisen moottorin ja ryhmäkytkentöjen kautta; uutta arviointimoottoria ei ole. Keskeltä jatkettu tuloste rajaa alkuperäistä sisältöä ja kontekstia.

Assembly & end labels -osiosta saa kokoamis-PDF:n: skaalattu yleiskuva oikealla viiva- tai kuvasisällöllä ja kerrosjärjestyksellä; paperien sijaintitaulukko; paperikohtaiset A/B/C/D-kulmat, mitat ja kulmat; kaikkien näkyvien paperiparien dX/dY, keskipisteiden etäisyys, lähin reunaväli tai päällekkäisyys, suuntakulma ja suhteellinen kierto. Rollissa on lisäksi jokaisen koneen työpalan numero, alku/loppu ja aloituskulmien koordinaatit. Konepalat ovat jatkuvan paperin työalueita. Yleiskuvan numerot ja kohdistukset sekä mitta-, paritaulukko- ja taidekerros ovat erikseen valittavissa. PDF rajoittuu 128 näkyvään paperiin, miljoonaan taidepisteeseen ja 128 MiB:n tiedostoon.

End label: Off (oletus), Attached panel tai Tear-off. Numero, kohdistus ja sijaintiteksti ovat erikseen pois kytkettävissä. Lappu lisätään alkuperäisen kuvan perään; kuvan mitat, origopiste ja pikselitiheys säilyvät. Lappu sisältyy PNG- ja paperin vektorivienteihin; Rollin viimeinen työpala voi pidentyä tai saada yhden lyhyen lisäpalan. Leikkuuohje on erillinen SVG, joka jättää säädetyn levyisen kiinnikkeen paikalliseen vasempaan reunaan. Sitä ei lisätä piirtävän G-koodin liikkeiksi. Paperikulutus sisältää laput sekä lämpötulostimen erillisen, säädettävän leikkurisyötön arvion. Arkkien tiedostoille ei lasketa rullasyöttöä.

TM-T88V:n osittainen katkaisu jättää valmistajan mukaan yhden kiinnikkeen vasemmalle. Sen leveyttä ei voi säätää ohjelmasta. Print-palvelun /api/strip-jobs hyväksyy valinnaisen tearAtRow-rivin: yksi jonotyö lähettää kuvan, GS V 66 0 -osakatkaisun, lapun ja lopullisen katkaisun. Leikkurin siirtymä aiheuttaa tyhjää paperia ennen lapun painatusta. Cut guide bridge vaikuttaa erilliseen SVG-ohjeeseen; Extra cutter feed on materiaalivara, ei laitteeseen lähetettävä etäisyys. Vanha palvelu hylätään ennen uuden päätylappupyynnön lähettämistä. Yksi suikale ja käyttäjän käynnistämä seuraava suikale ovat yhä oletus.

Valmistajan lähteet: [TM-T88V Technical Reference Guide](https://download4.epson.biz/sec_pubs/bs/pdf/TM-T88V_trg_en_revG.pdf) ja [GS V -komento](https://download4.epson.biz/sec_pubs/pos/reference_en/escpos/gs_cv.html).

Toistettava esimerkki: [surface-context-assembly.muusia.json](examples/surface-context-assembly.muusia.json). Surface Contextin Paper # ohjaa Gridin pystyviivoja: neljä paperia tuottavat 1/2/3/4 viivaa. Uudet tarkistukset: validate-surface-context, validate-surface-content ja validate-surface-assembly; myös ryhmien oikea moottorikonteksti sekä leikkurijonon virhetilanteet tarkistetaan.

## Reunojen väliset kulmamerkinnät (2.184)

Kokoamis-PDF:n yleiskuvaan sekä editorin esikatseluun on lisätty kulmakaaret ja asteet suoraan paperien näkyviin reunakohtaamisiin. Valinta on **Edge angle arcs + degrees · preview / PDF**. Se tallentuu projektiin, on oletuksena käytössä ja toimii yhteisessä editorissa kaikille paperiperheille.

Kulmakaari mittaa kaaren osoittamien kahden paperireunan välistä näkyvää avautumiskulmaa. Se voi olla eri kuin paperien rotaatioiden erotus, sillä kohtaamisessa voi olla pitkittäinen ja poikittainen reuna. J-tunniste sekä paperinumerot yhdistävät kaaren selitteen reunatunnuksiin AB/BC/CD/DA. Kuvakaappauksen asettelussa merkinnät ovat 87,4°, 97,1°, 28,9°, 92,6°, 61,1° ja 144°. Paperien rotaatioiden etumerkillinen erotus on edelleen paritaulukossa.

Geometria huomioi näkyvyyden ja kerrosjärjestyksen: päällimmäinen paperi peittää taakse jäävät reunat, alempi taustapaperi ei peitä näkyviä saumoja. Erillisten tai yhdensuuntaisten paperien väliin ei keksitä leikkauspistettä, eikä tasaiselle 180 asteen reunalle piirretä kulmaa. Merkinnät päivittyvät muokkauksen päätyttyä. PDF:n kulmalapuissa on johtoviivat ja törmäyksiä välttävä sijoittelu; yli kuusi kohtaa saa lisäksi täydellisen kulmapistetaulukon. Fyysiset tulostus-/vektoritiedostot säilyvät merkinnöistä riippumattomina.

Uusi laskentatiedosto: `src/surface-angles.js`. Kuusi kohdennettua testiä sekä runsaan kulmamäärän PDF-testi sisältyvät 93 läpäisseen testin kokonaisuuteen. Oikeassa selaimessa tarkistettiin kulmien poiskytkentä, rotaation vaikutus, Undo ja täsmällinen projektin Save/Load/Save. Päivitetyn PDF:n kaikki seitsemän sivua renderöitiin ja tarkistettiin.

## Mitattu päätylapun lisäsyöttö (2.185)

Käyttäjän 13.11.2026 toimittamassa IMG_3525.jpeg-kuvassa alun paperireunasta viivan alkuun on 23 mm, viivan lopusta osakatkaisuun 2 mm (vihreä väli), ja osakatkaisusta lapun ensimmäisen tekstin yläreunaan 18 mm. Koetulosteen viiva alkaa asettelussa 8 mm:n kohdalta ja lapun teksti 3 mm:n kohdalta. Molemmat havainnot antavat siksi noin 15 mm tyhjää syöttöä ennen seuraavan rasterin alkua.

Sisäisen repäisykatkaisun lisäpaperiksi saadaan noin **2 + (18 − 3) = 17 mm**. Uusi Extra cutter feed -oletus on 17 mm. Se on kuvasta johdettu arvio kyseiselle Epsonille; lapun pituus ja tavallinen suikalekohtainen 20 mm:n alku-/loppukatkaisuvara lasketaan erikseen. Tallennetun projektin omaa arvoa ei ohiteta automaattisesti. Aktiivisen Strips-koeprojektin arvoksi asetettiin käyttöliittymässä 17 mm. Mittaustiedot ja laskut ovat tiedostossa `docs/MUUSIA-EPSON-END-LABEL-CALIBRATION.json`.

Fyysinen alkuvara (noin 15 mm) ja kuvan jälkeinen 2 mm:n katkaisuvara jäävät varsinaisen teosrasterin mittojen ulkopuolelle. Kokoamisessa ylimääräinen syöttöpaperi siistitään teoksen mittoihin. Graafin, kuvan tai kokoamiskulmien mittakaavaa ei muutettu. Päätylapun vasemman reunan kiinnike on aiemmin vahvistettu; kiinnikkeen tarkkaa leveyttä tai koko paperipalan kokonaispituutta ei tästä mitattu.

## Julkinen julkaisu 13.11.2026

Versio 2.185 on käytössä osoitteessa https://bambi8000.github.io/Muusia/ . Lähdecommit `9d5624e4146c330a21fc24b2e9e12ebee462ae22`, onnistunut Pages-ajo `43397200074`. Julkisesta sovelluksesta kokeiltiin kaikkia kolmea paperiperhettä, paperikohtaista sisältöä, kuutta kulmamerkintää, 17 mm:n lisäsyöttöasetusta ja oletusta tulostaa vain yksi suikale. Oikeat kokoamis-PDF- ja PNG-viennit tarkistettiin. Julkisen sovelluksen sisältö vastaa tavulleen paikallista tarkistettua tuotantoversiota. Uutta fyysistä tulostetta ei lähetetty.
