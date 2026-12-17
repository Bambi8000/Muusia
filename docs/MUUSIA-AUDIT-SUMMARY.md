# Muusia · Mitä muuttui P1–P4.6 ja mitä kannattaa kokeilla

17.12.2026 · Versio 2.233 · [Alkuperäinen 323 noden auditointi](MUUSIA-NODE-AUDIT.md) · [Esimerkit ja portit nodeittain](node-example-coverage.json)

**Aloita ruudulla.** Avaa Helpistä *Join breathing islands*, *Build a threaded moon* ja *Budget two pen passes*. Näillä näet erilliset kynät, laskennan jatkamisen sekä tauot. Klipperiä ei tarvita. [Visuaalinen tarkistuslista](#ruutu) ja [myöhemmät paperikokeet](#paperi) ovat erillisiä.

P4.6 päättää V2-auditin suunnitellun kuuden toteutusvaiheen sarjan. Fyysiset tulokset puuttuvat edelleen. Myös alkuperäisten nodekorttien laajemmat ideat sisältävät jatkotyötä. P4.0 oli tilannekuva versiosta 2.227. Silloin alkuperäisistä 323 ehdotuksesta 132 arvioitiin valmiiksi, 136 osittaisiksi, 54 puuttuviksi ja yksi tarpeettomaksi. Koko arviota ei ole luokiteltu uudestaan P4.6:n jälkeen.

Nyt tiedostonodeja on 375. Helpissä on 419 ja Learnissa 303 projektia. Nämä ovat osittain samoja harjoituksia. Esimerkeissä esiintyy suoraan 258 eri tiedostonodea, joten 117:lle ei ole suoraa esimerkkiä. P3-sarjassa on 108 ja P4-sarjassa 37 harjoitusta.

## P1 · Perusta, tiedon säilyminen ja työn tarkistus

[Ohje ja viisi koetta vanhalla projektilla](MUUSIA-P1.md) · Ensimmäisen auditin TOP 30:n kohdat 1–17, 44 tiedostonodea ja sisäinen Route.

| Alue | Käytännön muutos |
|---|---|
| Parametrit ja johdotus | Syötteen rajaus ja virheen lähde näkyvät. Porttimäärien käsittely, Split, Fan, Merge ja Switch säilyttävät johdotuksen ennakoitavammin. |
| Polut | Crop erottaa säilyvän ja poistetun osan. Move / Scale, rajaus ja yksinkertaistus säilyttävät syvyystietoa. Vanhan Maskin tulosta voi verrata Containeriin ennen muunnosta. |
| Kynät ja reititys | Split Pens tunnistaa kynäpaikan. Travel Sortissa voi lukita järjestyksen. Travel Stop ottaa huomioon lopullisen piirtojärjestyksen. P4.5 tarkensi katkaistujen vetojen laskentaa. |
| Ruutujen kokoaminen | Frame Grid ja Collect Frames näyttävät käytetyt ruudut. Vajaa viimeinen arkki ja tyhjä solu voidaan erottaa virheestä. |
| Piirtojälki | Join Ends näyttää liitoksia, Carve käsittelee yhteistä matkaa ja Hatch huomioi reikiä. Stroke ja Apply Style auttavat arvioimaan lyhyitä merkkejä ja työmäärää. |
| Generaattorit ja tuonti | Esimerkiksi Grid, Zigzag, Loom, Attractor ja Fingerprint saivat omia säätöjä. Image-vertailu, Photo Tracen nelipistekohdistus, G-code Inin tiedostojärjestys ja SVG Importin lähdetiedot helpottavat tuontia. |
| Laitekohtaiset työt | Vision Chart ja Calibration Sheet tukevat mittausta. Needle Z tarkistaa profiilin syvyysrajan. Leiman ja musteen kulumisen työjärjestys pysyy erillisenä fyysisenä suunnitelmana. |

## P2 · Yhteiset työkalut ja 180 nodekohtaista kohdetta

[Kaikki 180 valintaa ja niiden käyttötapa](MUUSIA-P2.md#nodekohtaiset-valinnat) · Versio 2.220 · Alkuperäisen TOP 30:n kohdat 18–30.

- 174 nodea sai erikseen valittavan toiminnon tai mittarin. Kuudessa muutos sisältyi kelloon, tallennukseen, kuviin, typografiaan tai kynäasetuksiin. Lisäksi käsiteltiin sisäistä Groupia.
- Ruutukeräys ja sarjavienti laskevat tarvittavan haaran. Ryhmien lähtöjen nimet ja portit säilyvät. Vienti ja Travel Sort käyttävät samaa reitityslogiikkaa.
- Plot check kokoaa kynäkohtaiset nostot, vedot ja siirtymät. Test Card ja CMYK Registration käyttävät samoja kynäpaikkamittauksia.
- Avainruutujen End, Loop, Saw ja Hold palvelevat erilaisia liikkeitä. Frame erottaa päättyvän ajan ja kiertävän vaiheen. Controller tallentaa ja toistaa ohjainoton.
- Raskaan esikatselun voi keskeyttää. Ääriviiva- ja STL-tuonnissa yhdistettiin aiemmin erillistä laskentaa. Type Studion reseptin voi avata muokattavaksi ketjuksi.
- Rekisteriä, ohjeita, tyhjiä syötteitä, reittejä, ryhmiä ja vientejä tarkistetaan automaattisesti. Fourierin erillinen lähtö ja Portraitin jatkaminen lisättiin myöhemmin P4.6:ssa.

## P3 · Luovat työkalut ja 108 harjoitusta

Vaiheen nimi vie suomenkieliseen ohjeeseen ja täydelliseen harjoituslistaan. Help-hakuun riittää englanninkielinen sarja tai harjoituksen nimi.

| Vaihe | Help ja määrä | Keskeiset muutokset |
|---|---|---|
| [P3.1 · 2.221](MUUSIA-P3.1.md) | Organic · 12 | Vector Field ohjaa karvoja, savua ja muita suuntia. Juuriverkot liittyvät, kasvua voi porrastaa, itiöpölyä kerätä ja pitsiä punoa. Blob Rings hengittää paikallaan. |
| [P3.2 · 2.222](MUUSIA-P3.2.md) | Glitch · 13 | Suojattu alue, kaistojen rytmi, loimen ja kuteen erottelu, mosaiikin siirrot, taitokset, repeämät ja viivan paikalliset vääristykset. |
| [P3.3 · 2.223](MUUSIA-P3.3.md) | Geometry · 17 | Laatoitus ja värijako, ketjut, ruudukot, kellotaulut, ruusukkeet, sisäkkäiset muodot, rengasvälit ja optinen liike. |
| [P3.4 · 2.224](MUUSIA-P3.4.md) | Nature · 24 | Kasvun vaiheet, tuuli ja viive, hedelmien ja sienten osat, maisema, pilvet, jäljet, eläinten liike ja solujen jakautuminen. |
| [P3.5 · 2.225](MUUSIA-P3.5.md) | Letterforms · 10 | Seitsemän tekstin ja kuvan nodea. Kirjainten rasteri, hajotus ja kokoaminen, nauhat, riimuavain, kirjoitussade, jäkälä ja sapluunat. |
| [P3.6 · 2.226](MUUSIA-P3.6.md) | Science · 20 | Radat, havaintopisteet, signaalit ja niiden leikkautuminen, antennit, sähkölinjat, rakenteet, verkot ja katujen kasvu. |
| [P3.7 · 2.227](MUUSIA-P3.7.md) | Composition · 12 | Kahdeksan nodea ja neljä yhdistelmäprojektia. Hajonta, paperikollaasi, kivien haravointikaaret, kaapelit, sotkuviiva, väriviivat, säteet ja aaltoketjut. |

## P4 · Uusi auditointi ja 37 harjoitusta

P4.0 tarkisti 375 tiedostonodea, vertasi aiemmat ehdotukset käytettävissä oleviin toimintoihin ja ryhmitteli uuden TOP 30:n. Vaiheessa ei muutettu sovelluskoodia.

| Vaihe ja V2-kohdat | Help ja määrä | Käytännön muutos |
|---|---|---|
| [P4.1 · 2.228](MUUSIA-P4.1.md) · 1–10 | Plot checks · 7 | Brush Z:n syvyys ja huoltosäännöt säilyvät ketjuissa. Empty, Reduced, Incomplete ja Skipped erottavat tyhjän, kevennetyn, vajaan ja ohitetun tuloksen. Vajaa haara estää viennin. |
| [P4.2 · 2.229](MUUSIA-P4.2.md) · 11–15 | Preview and routing · 7 | Taustalaskenta, muuttumattomien haarojen uudelleenkäyttö, peruminen ja reitityksen rajat. Check all frames etsii raskaimman ruudun ennen vientiä. |
| [P4.3 · 2.230](MUUSIA-P4.3.md) · 16–20 | Controls and sources · 6 | Säätimen lähde, rajaus ja näkyvyys selviävät kortilta. Esimerkki kertoo aloituskohdan. PDF-tuonti, erilliset arkit, suomenkielinen kuitti ja Lathe saivat tarkistettavat esimerkit. |
| [P4.4 · 2.231](MUUSIA-P4.4.md) · 21–23 | Animation checks · 7 | Jakson sauman, kynäjaon ja arkin tarkistus. Sarjan sovitus voi pitää paikan ja mittakaavan samoina. Manifesti varmistaa uudelleen viedyt tiedostot. |
| [P4.5 · 2.232](MUUSIA-P4.5.md) · 24–27 | Paper and timing · 7 | Keskilinja, mustejälki ja työalue tarkistetaan erikseen. Siirto ja rajaus lisäävät uuden noden. Aika-arvio sisältää taukoja ja paluun. Laite- ja aikahavainnot tallentuvat profiiliin. |
| [P4.6 · 2.233](MUUSIA-P4.6.md) · 28–30 | Creative studies · 3 | Fourierin apuympyröille ja Blob Ringsin renkaille sekä liitoksille omat lähdöt. Painotettujen renkaiden välin tarkistus. Portraitin Fine thread jatkaa valmiista laskentajaksosta. |

<a id="ruutu"></a>
## Sinulle · visuaaliset kokeet ilman plotteria

Käytä vanhasta projektista kopiota. Valitse Helpistä harjoitus, pysäytä haluttu ruutu ja tarkastele myös lähdöt erikseen. Merkitse havaintoon projekti, node, lähtöportti ja ruutu. Vertailukelpoinen kuvapari samassa mittakaavassa auttaa paikantamaan muutoksen.

### Kokeile ensin

- [ ] **Orbit a closed contour**. Vertaa vaiheita 0°, 90° ja 360°. Ääriviivan tulee pysyä paikallaan ja punaisten apuympyröiden palata lähtöön. Arvioi, erottuuko liike riittävästi.
- [ ] **Join breathing islands**. Vertaa ruutuja 1 ja 13. Näkyvätkö siniset liitokset mustien renkaiden välissä ilman häiritseviä irtopäitä? Kokeile kasvattaa Line width -arvoa ja katso, missä kohdassa aukkovaroitus tulee.
- [ ] **Build a threaded moon**. Vertaa ensimmäistä ja viimeistä ruutua. Erottuuko pieni kiekko sirpistä? Kokeile sitten omaa kuvaa ja [keskeytystä](MUUSIA-P4.6.md). Arvioi erityisesti vaaleiden kohtien tukkeutumista.
- [ ] **Keep a deliberate bleed**. Aseta leikkausvaraksi 3 mm ja palauta nollaan. Vertaa siirtoa ja rajausta. Tarkista alkuperäisen lähdön säilyminen.
- [ ] **Keep the orbit on paper**. Nosta Travel X arvoon 60 mm, tarkista sarja ja lukitse sovitus uudelleen. Tarkista pysyykö mittakaava rauhallisena.
- [ ] **Find a drifting take**. Vertaa 12 ja 10 ruutua. Jaksojen alkujen ero muuttuu 16 millimetristä nollaan. Katso näyttäisikö saumakohta luonnolliselta omassa työssäsi.
- [ ] **Vanha oma projekti**. Vertaa valittua lähtöä, ryhmien kytkentöjä, kynävärejä, rajausta ja viimeistä ruutua aiempaan SVG:hen tai kuvakaappaukseen. Vanha Mask kannattaa tarkistaa ennen muunnosta.

### Taiteellinen vertailukierros

| Valitse Helpistä | Mitä arvioida |
|---|---|
| Comb a vortex | Hairsin kärjet, päällekkäisyydet ja se, että opastemerkit jäävät pois SVG:stä. |
| Unpick the fabric | Fabric, Warp ja Weft erikseen. Ovatko lankojen katkokset tarkoituksenmukaisia? |
| Breathe between rings | Keskiaukon ja sisimmän renkaan väli liikkeen ääriasennoissa. |
| Divide a colony | Solukalvon jatkuvuus ja sisäkuvion luettavuus jakautumisen aikana. |
| Gather scattered strokes | Sanojen FALL ja RISE luettavuus ennen hajoamista ja liikkeen lopussa. |
| Accumulate observations | Uudet pisteet lisääntyvät. Aiemmat pysyvät samoilla paikoilla. |
| Release the stone halos | Vertaa Garden- ja Rings-lähtöä Scatterin syötteenä. Näkyvätkö vain haluamasi kaaret? |

### Vientitiedostot ilman laiteyhteyttä

- [ ] **Bend a two-pen weave**. Vertaa Servo- ja Bed Z -esikatseluja. Tarkista syvyystiedon säilyminen vain sitä käyttävillä lähdeviivoilla.
- [ ] **Budget two pen passes**. Tarkista yksi kynänvaihto ja neljä taukoa. Asetuksilla 15 s ja 5 s lisäaika on 35 s. Tarkista lisäksi omien taukoja käyttävien töiden uudet tiedostot, koska P4.5 korjasi kaksi laskentavirhettä.
- [ ] **Repeat two ink passes**. Tee sarja manifestin kanssa ja toista samalla projektilla. Varmista Replay verified ja tarkista kummankin kynän osuus.
- [ ] **Which value wins?**. Kiinnitä huomiota ruudun 6 syötettyyn ja rajattuun arvoon. Tarkista, onko säätimen lähde ymmärrettävä.
- [ ] **A nib and a bitmap** sekä **A receipt in Finnish**. Tarkista PDF:n vektori- ja bittikarttasivujen ero sekä ääkköset tiedostossa, jos käytät näitä työnkulkuja.

<a id="paperi"></a>
## Sinulle myöhemmin · fyysiset kokeet

**Kaikki alla olevat laitehavainnot ovat avoimia.** Rajaa kokeet käytössä oleviin laitteisiin ja materiaaleihin. Muusian tiedostotarkistus ei vahvista liikkeitä, makroja tai työkalun toimintaa laitteella. Käytä oman laitteesi jo varmennettua koe- ja kalibrointimenettelyä. Tämä lista kertoo, mitä tuloksesta kannattaa mitata.

| Koe | Kirjaa tulos | Missä tulosta käytetään |
|---|---|---|
| Arkin mittakaava ja sijainti | Vaaka- ja pystymitat, molemmat lävistäjät, reunapoikkeamat sekä origon ja Y-suunnan vastaavuus. | Calibration Sheet ja Plot check |
| Kynän jälki | Paperi, kynän tunnus ja paikka, todellinen viivan leveys, pienin erottuva väli sekä peitto. Mittaa leveys ja väli erikseen. | Test Card → Pen measurements |
| Kohdistus ja kuivuminen | Eri värien X/Y-poikkeama, liitosten osuminen, mahdollinen leviäminen ja tarvittava kuivumisaika. | CMYK Registration ja Join breathing islands |
| Servo | Toteutuivatko nostot ja kosketukset, jäikö siirtymäjälkiä tai katkesiko alku? | Machine Setup → Physical tests → Servo |
| Bed Z | Nosto, kosketus sekä Brush Z -jäljen muutos verrattuna esikatseluun. | Machine Setup → Physical tests → Bed Z |
| Kynänvaihto ja huolto | Tapahtumien lukumäärä, toteutunut odotus, jatkokohdan kohdistus ja huollon vaikutus viivaan. | Physical tests → Pen change ja ajoaikahavainto |
| Lyhyt ja pitkä työ | Check a short route ja Count the lifts samalla profiililla. Kirjaa arvio ja toteutuneet sekunnit erikseen. | Plot check → Record actual duration |
| Tiheät nostot ja useita kyniä | Vertaa nostojen ja taukojen vaikutusta kokonaisvirheeseen. Kirjaa, sisältyikö odotus mittaukseen. | Dense lifts ja Multiple pens |
| Needle Z, jos käytössä | Materiaali, pistojen näkyvyys, syvyys ja palautuminen. Testikuvassa on 80 paikallaan tehtävää Z-operaatiota. | Erillisen Needle Z -profiilin Physical tests |
| Muut käytössä olevat työkalut | Siveltimen kontaktin ja latauksen jälki, leiman musteen hiipuminen tai kuittitulosteen ääkköset. | Työkalukohtainen vertailu ja oma muistiinpano |

Kynäpaikan mittaukset säilyvät selaimessa. Koneprofiilin havaintojen säilyttämiseksi tallenna projekti tai vie profiili. Kirjaa testit erikseen kullekin laitteelle. Aikaeron etumerkki on arvio miinus toteuma, joten positiivinen luku merkitsee yliarviota. Jätä mittaamattomat arvot tyhjiksi.

### Kopioitava havaintopohja

| Päivä ja versio | Profiili ja asetukset | Materiaali, kynä ja paikka | Projekti, ruutu ja portti | Mitta tai arvio | Toteuma | Havainto ja tiedosto |
|---|---|---|---|---:|---:|---|
| | | | | | | |

Jos aikaa on vain yhteen paperikierrokseen, aloita käytössä olevan kynän leveydestä ja kohdistuksesta. Niiden jälkeen lyhyt ja pitkä reitti samalla profiililla kertovat, miten arvio muuttuu nostojen määrän kasvaessa.
