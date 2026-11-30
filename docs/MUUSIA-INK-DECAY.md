# Stamp / Ink Decay — vaiheet 1–3 ja Ink Residue

**Stamp / Ink Decay** tekee yhdellä, vakiokokoisella leimasimella eri sävyjä.
Sävy syntyy saman mustelatauksen peräkkäisistä painalluksista: ensimmäinen
painallus voi olla tumma ja myöhemmät vaaleampia. Ohjelma seuraa painalluksen
indeksiä, lataa mustetta uudelleen ja tekee tarvittaessa ylimääräisiä painalluksia
erilliselle purge-alueelle.

Tämä node on eri työkalu kuin vanha **Stamp**-koristelija. Stamp-koristelija
toistaa viivamotiivia polulla; **Stamp / Ink Decay** tuottaa fyysisen
leimaustyön, jolla on määrätty suoritusjärjestys.

Toteutus sisältää digitaalisen työnkulun, fyysisen kalibroinnin työkalut ja
painallusjärjestyksen optimoinnin vertailutilastoineen sekä vaiheen 4 ensimmäisen
osan: Ink Residue -todisteen ja generatiiviset purge-asettelut.
Simuloitu käyrä on oletusmalli, ei mitattu kuvaus käytettävästä leimasimesta.
Fyysistä leimasinkoetta, todellista sävykäyrää tai tulostuksen toistettavuutta ei
ole tällä ohjelmistototeutuksella vielä mitattu. Vaiheen 2 fyysinen osuus tehdään
omalla koneella alla olevan menettelyn mukaan.

## Ensimmäinen digitaalinen kokeilu

Avaa **Help → Stamp / Ink Decay · Tone ramp → Load** ja valitse node.
Esimerkki käyttää pientä 148 × 105 mm:n kuva-aluetta ja suurempaa purge-aluetta,
joten koko suunniteltu sarja mahtuu siihen. Asetukset ovat esikatselua varten;
musteaseman ja alueiden sijainnit on tarkistettava ennen fyysistä ajoa.
**Help → Stamp / Ink Decay · Calibration** avaa valmiin 60 painalluksen
kalibrointiesimerkin.

1. Lisää **Stamp / Ink Decay** kohdasta Generators → Text & Image.
2. Valitse **Source → Tone ramp**. Näin ohjelmaa voi kokeilla ilman kuvatiedostoa.
3. Valitse **Ink curve → Simulated**, halkaisijaksi esimerkiksi 6 mm ja
   pisteväliksi 8 mm. **Simulated ink retention** määrää, kuinka suuri osa
   laskennallisesta tummuudesta säilyy seuraavaan painallukseen.
4. Muuta **Tone Steps** -faderia. Pisteiden halkaisija pysyy samana;
   käytettävien sävyjen määrä muuttuu. Valkoiset kohdat jätetään painamatta.
5. Tarkastele käyrää, valittuja sävyjä ja työn painallus- ja latausmääriä.
   Näyttö käyttää valitun käyrän ennustettua tummuutta.
6. Tallenna Muusia-projekti, jos haluat säilyttää asetukset ja mahdollisen
   ladatun kuvan. G-codea varten määritä vielä kone, musteasema, purge ja Z-arvot.

Sama lähde, kalibrointiprofiili ja samat asetukset tuottavat saman
pistegeometrian ja operaatiolistauksen. Ohjelman determinismi ei tarkoita,
että fyysinen muste tuottaisi joka kerta täsmälleen saman jäljen.

## Kuvasta tai pisteistä leimattavaksi työksi

**Source → Image** käyttää noden **Image (PNG/JPG)** -kenttään ladattua kuvaa.
Muusia lukee sen paikallisesti harmaasävyiseksi tummuuskuvaksi; kuvaa ei lähetetä
palvelimelle. Läpinäkyvä osa käsitellään valkoisena. Kuva sovitetaan taiteen
alueelle mittasuhteet säilyttäen, ja **Point spacing mm** määrittää näytteenoton
pistevälin. **Artwork margin mm** jättää reunaan tilaa.

**Source → Points** käyttää siniseen **Points**-tuloon kytkettyä geometriaa.
**Points from → Vertices** käyttää polkujen pisteitä;
**Path centers** tekee yhden painalluksen kunkin polun pisteiden keskipisteeseen.
Pisteet ovat artwork-koordinaatteja, millimetreissä. Ne eivät itsessään sisällä
mitattua mustekäyrää. Lähteestä muodostettu tummuus kvantisoidaan samojen
käyrän sävyjen avulla kuin kuvasta tuleva tummuus.

**Source → Tone ramp** tekee ohjelman oman tummasta vaaleaan kulkevan
testikuvan. Se on hyvä tapa tarkastella sävymäärää, latauksia ja purge-tarvetta
ennen oman kuvan käsittelyä.

**Gamma**, **Contrast**, **Invert** ja **White cutoff** muokkaavat lähteen
tummuuksia ennen sävyn valintaa. **Min density / Max density** rajaavat
käytettävää sävyaluetta. **Tone Steps** valitsee käyrästä sävyjä;
se ei tarkoita samaa kuin **Max stamps per load**. Esimerkiksi 20 fyysisen
painalluksen käyrästä voidaan käyttää vain kahdeksaa sävyä. Kaikki käyrän
indeksit säilyvät fyysisessä järjestyksessään, myös jos mitattu käyrä välillä
tummenee uudelleen.

## Mustetila, järjestys ja purge

`inkStep` tarkoittaa seuraavan fyysisen painalluksen indeksiä.

- `LOAD_INK` käy musteasemalla ja asettaa seuraavaksi indeksiksi 1.
- `STAMP_ARTWORK` tekee kuvaan yhden painalluksen ja kasvattaa indeksiä yhdellä.
- `STAMP_PURGE` tekee purge-alueelle yhden painalluksen ja kasvattaa indeksiä
  samalla tavalla.

Oletuksena työ etenee **Sequential**-järjestyksessä. Jos seuraavan kuvapisteen sävy
tarvitsee nykyistä myöhemmän indeksin, väliin tehdään purge-painalluksia. Jos
tarvittava indeksi on jo ohitettu, ohjelma lataa musteen uudelleen ja etenee
tarvittaessa purge-painalluksilla oikeaan tilaan. Myös kalibroidun käyrän
ei-monotoninen kohta käsitellään fyysisen indeksin kautta.

**Enable purge area** sallii ylimääräiset painallukset. Alueella on oma
pistelaskurinsa, eikä aiempaa paikkaa käytetä uudelleen saman työn aikana.
**Purge layout** tarjoaa tavallisen tai vuorottelevan ruudukon sekä Spiral-,
Random- ja Phyllotaxis-asettelut. Sekä
**Purge maximum stamps** että alueelle fyysisesti mahtuvien, toisistaan erillisten
leimasinpaikkojen määrä rajoittavat kapasiteettia. Leimasimen koko huomioidaan;
pelkkä keskipisteen mahtuminen ei riitä.

Jos purge on pois päältä mutta haluttu sävy tarvitsee sitä, tai kapasiteetti
loppuu, koko työn G-code-vienti estetään. Työtä ei lyhennetä huomaamatta eikä
purge-painalluksia sijoiteta kuvan päälle. Kasvata erillistä purge-aluetta,
muuta sävyvalintoja tai vähennä pisteitä ja laske työ uudelleen.

**Toolpath**-valinnan muut tilat voivat hakea seuraavaksi toisen kuvapisteen,
joka hyödyntää nykyistä mustetilaa tai säästää siirtymistä. Syntyvät
purge-painallukset voi tarkastella omana teoksenaan **INK RESIDUE** -paneelissa.

## Vaihe 4a: Ink Residue ja generatiivinen purge

Ink Residue näyttää alkuperäiseen leimaustyöhön jo kuuluvat purge-painallukset
omana teoksenaan. Jokaisen jäljen paikka, halkaisija, sävy, fyysinen `inkStep`
ja suoritusjärjestys tulevat valmiista operaatiolistasta. Todisteen avaaminen,
liukusäätimen käyttäminen tai tiedoston lataaminen ei lisää fyysisiä
painalluksia eikä muuta alkuperäistä työtä.

Tämä vaihe sisältää yksivärisen Ink Residuen ja purge-asettelut. Monivärit,
uudet leimasinmateriaalien mallit, skannauksen automaattinen kalibrointi ja
Print–Scan–Print eivät kuulu tähän toteutukseen.

### Oman kuvan ja purge-asettelun kokeilu

1. Valitse **Source → Image** ja lataa kuva **Image (PNG/JPG)** -kenttään.
   Säädä halkaisija, pisteväli ja **Tone Steps**. Myös **Tone ramp** ja
   **Points** toimivat samojen purge-asettelujen kanssa.
2. Ota **Enable purge area** käyttöön. Määritä **Purge X / Y** koneen
   absoluuttisina koordinaatteina sekä alueen leveys, korkeus ja pisteväli.
   Varaa alue kokonaan artwork-canvasin ja musteaseman ulkopuolelta.
3. Valitse **Purge layout** alla olevasta taulukosta. **Random** ja
   **Phyllotaxis** näyttävät **Purge seed** -asetuksen. Samat asetukset ja
   sama seed tuottavat saman asettelun.
4. Tarkista työn todellinen purge-kapasiteetti ja koko operaatiopreview.
   Avaa **INK RESIDUE** nähdäksesi syntyvän toisen teoksen.
5. Jos vaihdat asettelua tai seediä, tarkista työ uudelleen. Purgen paikat
   vaikuttavat XY-matkaan, joten myös optimoinnin valitsema painallusjärjestys
   ja lataus- tai purge-määrät voivat muuttua. Kuvan pisteiden sävyt säilyvät.

| Purge layout | Paikkojen muodostus |
| --- | --- |
| Sequential grid | Ruudukko riveittäin alkuperäisessä järjestyksessä |
| Serpentine grid | Sama ruudukko, joka toisen rivin kulkusuunta käännettynä |
| Spiral | Ruudukon keskeltä ulospäin kiertyvä suorakulmainen spiraali |
| Random | Seedillä valittu ja sekoitettu ruutujoukko; paikkoihin lisätään erilliset jäljet säilyttävää vaihtelua |
| Phyllotaxis | Keskeltä kasvava, auringonkukan siemenistöä muistuttava pistejakauma; seed vaikuttaa kiertovaiheeseen |

Pisteväli huomioi aina leimasimen koko jalanjäljen. Yhtä paikkaa ei käytetä
uudelleen saman työn aikana, eivätkä purge-jäljet saa mennä päällekkäin.
Myös G-coden koordinaattipyöristys huomioidaan. **Purge maximum stamps**
on yläraja: todellinen kapasiteetti on valitun asettelun käytettävissä olevien
paikkojen määrä, jos se on tätä pienempi. Erityisesti **Phyllotaxis** voi
tuottaa ruudukkoa pienemmän kapasiteetin; se ei lupaa alueen tiheintä
mahdollista pakkausta. Tarkista paneelin käyttämä kapasiteetti jokaisen
asettelu-, seed-, koko- tai pistevälimuutoksen jälkeen.

Jos koko työ tarvitsee enemmän purge-paikkoja kuin asettelussa on, työ
estetään kokonaan. Todiste ei täytä puuttuvia paikkoja omilla painalluksillaan.
Kasvata aluetta, vaihda asettelua tai säädä alkuperäistä leimaustyötä.

### Ink Residuen esikatselu ja tiedostot

**INK RESIDUE** näyttää vain purge-alueen, omissa paikallisissa
millimetrikoordinaateissaan. Sävy on saman simuloidun tai mitatun käyrän
ennuste kuin pääkuvassa. Myös käyrän täysin vaalea fyysinen painallus säilyy
lokissa, vaikka sen jälki ei erottuisi esikatselussa.

Esikatselun **Ink Residue reveal** -liukusäädin paljastaa jäljet niiden
todellisessa purge-järjestyksessä. **Show purge order** lisää näyttöön
painalluksia yhdistävän apuviivan. Apuviiva ei ole leimattavaa geometriaa,
eikä sitä sisällytetä SVG-tiedostoon. Lataukset sisältävät aina koko
residue-jäljen, vaikka liukusäädin näyttäisi vain sarjan alun.

**Download Ink Residue SVG** tallentaa purge-alueen kokoisen, millimetreissä
määritellyn SVG-todisteen. Jos alueen alku on koneessa esimerkiksi
`Purge X = 140, Purge Y = 30` ja painallus on koneen pisteessä `(143, 33)`,
todisteen paikallinen keskipiste on `(3, 3)`. SVG:n leveys ja korkeus ovat
**Purge width / height**. Artworkin origo ja **Flip Y** eivät siirrä tai peilaa
näitä konekoordinaateista erotettuja purge-pisteitä. SVG sisältää täytetyt
ympyrät niiden ennustetuilla tummuuksilla; siinä ei ole lisättyä taustapintaa.

**Download operation log** tallentaa version 1
`muusia-ink-residue`-JSON-tiedoston. Se sisältää kaikki residue-jäljen
purge-painallukset alkuperäisessä järjestyksessä: paikalliset ja absoluuttiset
konekoordinaatit, halkaisijan, tummuuden, `inkStep`-indeksin ja `opIndex`-viitteen
koko leimaustyön operaatiolistaan. `opIndex` alkaa nollasta ja laskee myös
välissä olleet lataukset ja artwork-painallukset. Mukana ovat alueen
koneorigo ja mitat, lähdetyön operaatiomäärät, valittu asettelu ja seed,
optimointitila sekä simuloitu käyrä tai kalibrointiprofiilin nimi ja käytetty
käyrä. Lokin painallusluettelo rajautuu purge-jälkeen; se ei sisällä
lähdekuvaa, kalibroinnin yksityisiä muistiinpanoja tai koneen verkko-osoitetta.

Jos työssä ei ole purge-painalluksia, paneeli näyttää tyhjän Ink Residuen
eikä tarjoa sen latauksia. Tämä on tavallinen tulos esimerkiksi
kalibrointisarjassa tai hyvin mustetta hyödyntävässä artwork-työssä.
Jos alkuperäinen työ on virheellinen tai sen operaatiot, mustetila tai
purge-jäljet ovat ristiriitaiset, koko todiste hylätään virheselityksellä.
Osittaista residue-jälkeä ei viedä.

Fyysinen Ink Residue syntyy vain alkuperäisen työn **G-code-ajon mukana**
määritetylle purge-alueelle. Sillä ei ole omaa erillistä G-code-vientiä.
SVG ja JSON ovat saman jo suunnitellun työn todiste ja loki; niiden
tallentaminen ei tee toista koneajoa.

## Vaihe 3: järjestyksen optimointi ja vertailu

Valitse artwork-tilassa **Toolpath**. Pisteiden sijainnit, halkaisijat ja niille
valitut sävyt pysyvät samoina; vain koneen fyysinen operaatiolista muuttuu.
Jokaiselle pisteelle säilyy sen alkuperäinen, täsmällinen `inkStep` ja käyrän
tummuus. Optimointi ei vaihda pisteelle helpommin saavutettavaa mutta väärää
sävyä.

Avaa **Help → Stamp / Ink Decay · Ink-efficient ramp → Load** nähdäksesi
valmiin **Ink Priority** -esimerkin. Sen sama 148 × 105 mm:n sävyramppi
löytyy myös **Tone ramp** -esimerkistä Sequential-järjestyksessä, joten
painallusmäärät ja järjestys on helppo vertailla.

| Toolpath | Tavoite |
| --- | --- |
| Sequential | Säilyttää lähteen pistejärjestyksen; sama oletus kuin ennen optimointia |
| Distance Priority | Vähentää koko XY-matkaa, myös tarvittavia musteasema- ja purge-käyntejä |
| Ink Priority | Vertailee ensin latausten määrää, sitten purge-painalluksia ja lopuksi XY-matkaa |
| Balanced | Vertailee siirtymiseen, lataussykleihin ja purge-sykleihin kuluvia sekunteja valituilla painoilla |

**Balanced** näyttää kolme painoa: matkalle, latauksille ja purgelle.
Kunkin asteikko on 0–10 ja oletus 1. Suurempi paino lisää kyseisen kustannuksen
merkitystä; 0 poistaa sen kustannusvertailusta. Paino ei muuta kontaktiaikoja,
mustekäyrää tai pisteen sävyä.

Ink Priority hyödyntää ensin nykyisen latauksen seuraavia mahdollisia fyysisiä
sävyportaita ennen uutta latausta. Balanced muodostaa oman painotetun reitin
sekä Ink Priority- ja Distance Priority -ehdokkaat. Jos Sequential mahtuu
rajoihin, se on myös mukana vertailussa. Näistä valitaan pienimmän
painotetun aikakustannuksen toteuttamiskelpoinen työ. Kuvan omien
kontaktien määrä ja kesto pysyvät samoina kaikille ehdokkaille.

Päällekkäisten leimasinjälkien keskinäinen alkuperäinen järjestys säilytetään.
Jos A ja B menevät päällekkäin ja A oli lähteessä ensin, B:tä ei paineta ennen
A:ta. Tämä rajoittaa märän musteen kerrosjärjestyksen muuttumista. Ohjelma ei
mallinna musteen kuivumisaikaa, ja muuttuva matka-aika voi silti vaikuttaa
fyysiseen jälkeen. **Calibration** käyttää aina alkuperäisiä sarjoja ja
painallusjärjestystä; artworkin Toolpath-valinta ei järjestele kalibrointia.

Algoritmit tekevät rajattua, determinististä hakua. Samat asetukset antavat
saman tuloksen, mutta maailman lyhintä reittiä tai pienintä mahdollista
latausmäärää ei luvata. Yhden mittarin paraneminen voi kasvattaa toista.
Tarkasta operaatiopreview'sta koko sarja ja varmista edelleen purge-kapasiteetti.
Sequential voidaan säilyttää, jos rajattu haku ei paranna kyseisen tilan
tavoitetta tai päällekkäisten jälkien määrä ylittää haun käsittelyrajan.
Kaikkien Balanced-painojen ollessa 0 käytetään Sequential-järjestystä.
Tarkista paneelista toteutunut tila ja mahdollinen selitys alkuperäisen
järjestyksen säilyttämiselle.

Tilastot näyttävät kuvan painallukset, purge-painallukset, lataukset,
XY-matkan millimetreinä, arvioidun ajan, sävyvirheen ja painallusten
hyödyntämisasteen. Hyödyntämisaste on
`artwork / (artwork + purge)`; se ei mittaa musteen tilavuutta.
Vertailu **Sequential**-työhön näyttää nykyisen järjestyksen muutoksen.
**Change** lasketaan `nykyinen työ − Sequential`: negatiivinen luku tarkoittaa
vähennystä ja positiivinen lisäystä. Jos Sequential ei mahdu purge-alueelle,
vertailu näyttää sen tarvitsemat painallus- ja latausmäärät, mutta matkaa ja
aikaa ei esitetä kelvollisina vertailuarvoina. Vertaa samoja pisteitä samoilla
mekaanisilla asetuksilla; sävyvirhe ei pienene pelkällä järjestyksen vaihdolla,
koska pisteiden sävyt ovat kiinteät.
Sävyvirhe on ennustetun tummuuden ja pisteelle halutun tummuuden välinen
absoluuttinen ero, ei paperilta mitattu virhe. Sävyjakauma näyttää kuvan
painallusten määrän kussakin käytetyssä fyysisessä sävyportaassa.

Aika-arvio käyttää asetettuja XY- ja Z-nopeuksia, kontaktiaikoja, latauksen
toistoja ja latauksen jälkeistä odotusta. Ensimmäinen musteasema on laskennan
lähtökohta: tuntemattomasta alkuasemasta tehtävä siirtymä ja ensimmäinen
Z-nosto eivät sisälly arvioon. Myöskään kiihtyvyydet, ohjaimen viiveet,
kotiutus, manuaaliset tauot tai kuivuminen eivät sisälly siihen. Preview'n
toistonopeus on erillinen näyttöasetus, ei koneen nopeus. Matka- ja aikalaskenta
käyttävät G-coden pyöristettyjä koordinaatteja ja odotuksia. Jos asetuksista
ei voi laskea kelvollista aikaa, arvio näytetään puuttuvana.

## Koneen ja koordinaattien määritys

Valitse Machine Setupista **Stamp Z** -profiili tai lisää kyseinen profiili
olemassa olevaan projektiin. Leimaus tarvitsee Z-akselilla nostettavan ja
laskettavan leimasimen (**Bed Z**). Node määrittää leimauksen kontaktisyvyydet,
ajat ja siirtonopeudet. Tarkista koneprofiilista koneen todellinen työalue,
artwork-origo ja **Flip Y**.

Koordinaateilla on kaksi erillistä merkitystä:

| Asetus tai piste | Koordinaatisto |
| --- | --- |
| Kuvan pisteet ja kalibrointirasteri | Artworkin paikalliset millimetrit; koneprofiilin origo ja Flip Y vaikuttavat |
| Ink station X / Y | Koneen absoluuttiset millimetrit; artworkin origo tai Flip Y eivät vaikuta |
| Purge X / Y | Purge-suorakulmion kulma koneen absoluuttisissa millimetreissä |
| Purge width / height | Purge-suorakulmion fyysiset mitat |

Musteaseman ja purge-alueen täytyy mahtua kokonaisina koneen työalueelle sekä
pysyä koko artwork-canvasin ulkopuolella. Musteasema ja purge eivät saa
päällekkäistyä. Tarkistus tehdään myös silloin, kun kuvan ulkoreunoilla on
valkoista. Varaa niille todellinen tila koneen laidalta: oletuskoordinaatit
eivät ole koneelta mitattuja asemia.

**Paper surface Z mm** ja **Ink pad surface Z mm** ovat pintojen Z-arvot.
Painalluksen kontaktikorkeus lasketaan vähentämällä vastaava syvyys pinnasta:

```
kuvan ja purgen kontaktikorkeus = Paper surface Z − Stamp depth
mustelatauksen kontaktikorkeus = Ink pad surface Z − Ink loading depth
```

**Travel Z mm** on siirtokorkeus. Sen täytyy olla molempien pintojen yläpuolella.
**Allowed minimum / maximum Z mm** rajaavat sallitun Z-liikkeen. Pintojen,
kontaktikorkeuksien ja siirtokorkeuden täytyy mahtua näihin rajoihin.
**Stamp dwell ms** on painalluksen kontaktiaika; **Ink loading dwell ms** ja
**Ink loading repetitions** määrittävät latauksen. **Wait after loading ms**
lisää vakioidun odotuksen mustelatauksen jälkeen.

Ohjelma tarkistaa asetetut rajat, ei todellista mekaanista liikevaraa,
leimasimen puristusvoimaa tai esteiden korkeutta. Mittaa ne käyttöönotossa.
Purgen kontaktikorkeus on sama kuin artworkin: purge-alustan yläpinnan pitää
siis olla paperin kanssa samassa korkeudessa.

## G-code ja paperille merkittävä kalibrointitunnus

Valitse **Stamp / Ink Decay** suoraan vientiin viimeisenä nodena. Sen
painallusjärjestystä ei saa järjestellä tavallisena viivapiirroksena tai
muuntaa jälkikäteen toisella nodella. Esikatselun ympyrät näyttävät leimasimen
jäljen; kone tekee paikallaan tapahtuvia painalluksia ympyrän piirtämisen sijaan.

Viennissä tarkistetaan koko operaatiojono ennen liikekomentojen muodostamista:
kuvan, musteaseman ja purgen rajat leimasimen koko huomioiden, mustetilan
eteneminen, käyrän ja painallusten vastaavuus, purge-kapasiteetti sekä asetetut
Z-rajat ja siirtokorkeus. Kielletty työ tuottaa virheselityksen, ei osittain
suoritettavaa työtä. Kierto-, kastelu-, huolto- ja canvas check -toiminnot eivät
kuulu tähän vientiin.

Leimausvienti muodostaa numeroidut `LOAD_INK`, `STAMP_ARTWORK` ja
`STAMP_PURGE` -kommentit sekä tavalliset numeeriset liike- ja odotuskomennot.
Se ei tee kotiajoa eikä suorita koneprofiilin omia alku-/loppumakroja.
Koneen akselien ja pintojen kalibroinnin täytyy olla tehtynä ennen ajoa.
Jokainen XY-siirtymä tehdään leimasin nostettuna määritettyyn Travel Z -korkeuteen.
Työ päättyy leimasin nostettuna viimeiseen paikkaansa.

Kalibrointirasterin numerointi on esikatselussa ja SVG-todisteessa. Numeroita
ei leimata G-codella pyöreällä leimasimella. Säilytä SVG tai paperinen tuloste
rasterin tunnistuskarttana ja merkitse fyysiseen koe-arkkiin sama profiilinimi,
toistotunnukset ja painallusten suunta käsin. SVG on visuaalinen todiste:
mustelatauksia, Z-korkeuksia ja odotuksia sisältävä koneajo tehdään G-codella.

## Kalibrointirasterin tulostus

1. Valmistele käytettävä leimasin, muste, tyyny ja paperi. Mittaa halkaisija ja
   pidä leimasimen pinta, kiinnitys ja paperialusta samoina koko kokeessa.
2. Valitse **Mode → Calibration**.
3. Aseta esimerkiksi **Calibration stamps / load → 20** ja
   **Calibration repeats → 3**. Aseta **Calibration columns** niin, että
   numeroitu rasteri mahtuu canvasille alkuperäisessä millimetrikoossa.
4. Valitse riittävä pisteväli, jolla yksittäiset painallukset voi mitata
   toisistaan erillään. Säilytä todelliset mitat; älä skaalaa valmista
   kalibrointityötä tulostusohjelmassa.
5. Tarkista numerot ja toistosuunnat esikatselusta. Tallenna SVG-todiste ja
   Muusia-projekti samalla koetunnuksella.
6. Tarkista koneen koordinaatit, mitatut pinnat, siirtokorkeus ja kontaktisyvyydet.
   Aloita pienellä erillisellä kontaktikokeella ennen täyttä rasteria.
7. Vie G-code ja tulosta. Jokainen toisto alkaa yhdellä mustelatauksella ja
   sisältää asetetun määrän peräkkäisiä painalluksia ilman uutta latausta.
8. Anna arkin kuivua vakioitu aika ennen kuvausta tai skannausta.

Jos koko rasteri ei mahdu, muuta canvasin kokoa, pisteväliä, sarjan pituutta
tai toistojen määrää. Säilytä sellainen numerointi, josta fyysinen
painallusindeksi ja toisto voidaan tunnistaa yksiselitteisesti.

Kalibroinnin esikatselun tummuudet perustuvat kulloinkin valittuun käyrään.
Ne ovat odotus, eivät paperilta tehty mittaustulos. Oikea LUT syntyy vasta
seuraavasta mittauksesta.

## Mittauksista LUT-profiiliksi

Skannaa tai kuvaa arkki tasaisesti valaistuna. Käytä samaa asetusta kaikille
toistoille ja myöhemmille vertailuille. Poista kameran automaattinen sävyjen
muuttuminen mahdollisuuksien mukaan. Mittaa kunkin jäljen keskimääräinen
tummuus samalla, ennalta määritellyllä tavalla: sama mittausalueen koko ja sama
menettely taustan huomioimiseen. Skannauskuvan automaattinen analyysi ei kuulu
tähän versioon; syötä mittaustulokset käsin profiilieditoriin.

Editorin prosentit tarkoittavat tummuutta: **0 = valkoinen paperi**, **100 =
musta vertailutaso**. Ne eivät tarkoita musteen tilavuutta tai peittoprosenttia.
Jos mittausohjelma antaa 0–255-harmausarvoja (0 musta, 255 valkoinen),
valitse editorista **Scanner gray 0–255** ja anna mitatut **Paper white**- ja
**Black reference** -vertailuarvot. Ohjelma muuntaa niiden välisen asteikon
tummuudeksi. Oletusvertailuilla 255 ja 0 normalisointi on
`tummuus % = 100 × (1 − harmausarvo / 255)`. Se on kuvan tummuusasteikko,
ei optisen densiteetin logaritminen mitta. Käytä kaikissa toistoissa samaa
valkoisen ja mustan määrittelyä. Alla oleva esimerkki on **Darkness %** -tilaan.

Syötä yksi toisto omalle rivilleen ja fyysiset painallusindeksit sarakkeisiin.
Esimerkiksi kolmessa kuuden painalluksen toistossa:

```
100 84 69 57 46 38
98 81 70 55 45 37
99 83 68 56 47 39
```

Käytä desimaalipistettä. Arvot voi erottaa välilyönnillä, pilkulla tai
puolipisteellä. Jokaisella rivillä täytyy olla yhtä monta painallusta.
Profiili tukee enintään 200 painallusta ja 50 toistoa.

Kalibrointitilan **Measurement CSV template** lataa tyhjän mittauspohjan.
Siinä ensimmäinen sarake tunnistaa toiston. Kun kopioit luvut editoriin,
kopioi vain painallusten mittaukset; otsikkorivi ja toistonumerot eivät ole
mitattuja tummuuksia.

Ohjelma laskee jokaiseen fyysiseen indeksiin toistojen keskiarvon sekä
minimin, maksimin ja otoskeskihajonnan (`n − 1`). Yksi toisto riittää LUT:n
muodostamiseen, mutta ei toistettavuuden arvioimiseen. Mitattua käyrää ei
lajitella tummuusjärjestykseen: jos viides jälki on neljättä tummempi, tämä
ominaisuus jää LUT:iin.

Prosenttiasteikon **SD** on tummuusasteikon hajontaa: esimerkiksi arvo 5 vastaa
viittä prosenttiyksikköä tummuusasteikolla, ei viiden prosentin suhteellista
virhettä keskiarvosta.

Anna profiilille kuvaava nimi ja kirjaa koejärjestely sen metatietoihin.
Paina **Apply measured values**. Tämä muodostaa LUT:n ja valitsee
**Ink curve → Calibration LUT**.
**Tone Steps** valitsee sävyt tästä käyrästä. Älä vaihda takaisin simulaatioon
vahingossa arvioidessasi mitattua työtä.

**Save named profile** tallentaa profiilin selaimen kirjastoon; valitse se
**Saved profiles…** -valikosta ja paina **Load** ladataksesi sen.
**Export profile / Import profile** vievät ja tuovat erillisen
`.muusia-ink.json`-profiilitiedoston. Valittu profiili kulkee myös tallennetun
Muusia-projektin mukana. Selaimen paikallinen kirjasto kuuluu kyseiseen
selaimeen; vie tärkeät profiilit tiedostoiksi myös varmuuskopiota varten.
Nimeä uusi versio erikseen, kun muste, leimasin tai painallusasetukset vaihtuvat.

## Pieni fyysinen koepöytäkirja

Täytä jokaisesta kokeesta vähintään nämä tiedot. Laitteen oletusarvot eivät
ole tulos ennen kuin ne on tarkistettu ja koe ajettu.

| Kirjattava asia | Oma havainto tai arvo |
| --- | --- |
| Koetunnus, päivä ja profiilinimi | |
| Leimasimen materiaali, halkaisija ja pinnan käsittely | |
| Kiinnitys ja mahdollinen jousitus | |
| Musteen nimi, väri ja mahdollinen laimennus | |
| Mustetyynyn materiaali ja kylläisyys | |
| Paperi / materiaali, alusta ja pintojen tasaisuus | |
| Paperin pinta Z, painallussyvyys ja kontaktiaika | |
| Mustetyynyn pinta Z, lataussyvyys, kontaktiaika ja toistot | |
| Odotus latauksen jälkeen ja liikkeiden nopeudet | |
| Painalluksia per lataus, toistoja ja pisteväli | |
| Kuivumisaika ja kuvaus-/skannausasetukset | |
| Tummuuden mittausalue, taustakorjaus ja vertailutasot | |
| Käyrän poikkeavat kohdat ja näkyvät painatusvirheet | |

Toistettavuuskokeessa aja ensin saman arkin riippumattomat lataussarjat.
Tulosta sitten toinen arkki samoilla asetuksilla, samaan tapaan valmistellulla
mustetyynyllä, ja vertaa samoja indeksejä. Pidä kuvauksen asetukset samoina.
Vertaa keskiarvoja ja hajontaa sekä katso jälkien muotoa: sama keskitummuus
voi peittää alleen epätasaisen kontaktin. Jos asetuksia muutetaan, tee uusi
koe yhdellä muutetulla tekijällä kerrallaan.

Suuri hajonta kertoo sävyn vaihtelusta mittausmenetelmässä ja fyysisessä
prosessissa yhteensä. Ohjelma ei päätä automaattisesti, että profiili on
riittävän toistettava taiteelliseen tarkoitukseen. Arvioi erottuvatko halutut
sävyt vaihtelusta; tarvittaessa vähennä **Tone Steps** -määrää tai vakioi
painallus ja lataus paremmin ennen uuden käyrän mittaamista.

## Ohjelmiston tarkistukset

Aja projektihakemistossa `npm run test:ink-decay`. Tarkistukset kattavat sävyjen
kvantisoinnin, ei-monotonisen LUT:n fyysiset indeksit, mustetilan, purge-kapasiteetin,
profiilit ja mittausten hajonnan sekä varsinaisen sovelluksen vientipolut.
Ink Residuen tarkistukset vertaavat todisteen jokaista jälkeä alkuperäiseen
purge-operaatioon ja varmistavat paikalliset millimetrikoordinaatit, sävyt,
SVG-/JSON-viennin sekä sen, ettei työhön synny lisäpainalluksia.
G-code-testit varmistavat rajat, koordinaattimuunnokset ja täyden noston ennen
XY-siirtymiä. Nämä tarkistukset eivät korvaa fyysistä koetta.

**Physical operation preview** -paneelin **Play / Pause**, **Reset** ja
liukusäädin näyttävät mustetilan sekä lataukset ja purge-painallukset.
Nopeus 10 operaatiota sekunnissa on
esikatselunopeus, ei arvio koneen tulostusajasta. Myös suuren preview'n ja
Focus-näkymän **Simulate** käyttää tätä fyysistä operaatiolistaa.
