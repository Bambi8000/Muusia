# VIIVAIN – Monimateriaalisen plotterin roadmap

Lisätty 3.12.2026. Viivainta kehitetään modulaariseksi materiaalinkäsittelyn ja
generatiivisen taiteen alustaksi. Muusia suunnittelee työstöradat ja monivaiheiset
prosessit, joissa geometria, materiaali, energia, kemia ja aika vaikuttavat jälkeen.

Kehitysjärjestys on ehdotus ilman sovittuja toteutuspäiviä:

1. [Nesteiden käsittely](#phase-1--liquid-manipulation)
2. [Pintojen käsittely](#phase-2--surface-manipulation)
3. [Työkalujen edistynyt ohjaus](#phase-3--advanced-tool-control)
4. [Digitaalinen tulostus](#phase-4--digital-printing)
5. [Mukautuvat generatiiviset prosessit](#phase-5--adaptive-generative-processes)

## 1. Projektin visio

Viivaimen kehittäminen perinteisestä kynäplotterista modulaariseksi, CNC-ohjatuksi materiaalinkäsittely- ja generatiivisen taiteen alustaksi.

Koneen tarkoituksena ei ole ainoastaan piirtää, vaan myös lisätä, poistaa, siirtää, muokata ja aktivoida materiaaleja erilaisilla fysikaalisilla ja kemiallisilla menetelmillä.

Keskeinen ajatus on yhdistää digitaalisen ohjauksen tarkkuus materiaalien orgaaniseen ja osittain ennakoimattomaan käyttäytymiseen.

## 2. Nykyinen laitteisto

- X-Carve-pohjainen CNC-runko
- Klipper
- BTT Kraken -ohjainkortti
- XYZ-liikejärjestelmä
- Muusia generatiivisen sisällön ja G-coden tuottamiseen
- Vaihdettavat työkalupäät

## 3. Nykyiset ja kehitteillä olevat työkalut

| Työkalu | Toiminto | Status |
|---|---|---|
| Pen mode | Kynällä piirtäminen | Toteutettu |
| Needle mode | Neulalla pistely ja perforointi | Toteutettu |
| Stamp mode | Leimasimella kuviointi | Toteutettu |
| Drip mode | Nesteiden annostelu peristalttisella pumpulla | Kehitteillä |
| Brush mode | Pensselillä maalaaminen | Brush / Ink Decayn ohjelmisto-MVP julkaistu versiossa 2.218; fyysinen asennus sekä muste-, Z- ja kuivumiskalibrointi avoinna |

Nykyinen ohjelmistopohja sisältää myös pensselin kierron tukea, mutta
yleiskäyttöinen A-akselin työkalukiinnike ja sen käyttöönotto kuuluvat jatkokehitykseen.
[Stamp / Ink Decay](MUUSIA-INK-DECAY.md) sisältää ohjelmistotyönkulun ja
kalibrointityökalut; fyysiset sävymittaukset ja toistettavuuden mittaus ovat avoinna.
Brush / Ink Decayn julkaistu ohjelmistotila on kirjattu
[Muusian versiohistoriaan](MUUSIA-HANDOFF.md#version-history-condensed).

## 4. Uudet työkalukonseptit

### Mekaaninen materiaalinkäsittely

- **Scratch mode:** Akryylin, metallin, maalin, vahan ja muiden pintojen raaputtaminen.
- **Emboss mode:** Paperin ja muiden pehmeiden materiaalien kohokuviointi.
- **Perforation wheel:** Jatkuvien rei'itettyjen viivojen tuottaminen.
- **Knife mode:** Paperin, kartongin, teipin ja kalvojen leikkaaminen.
- **Abrasion mode:** Pintojen hiominen ja teksturointi.
- **Wire brush mode:** Metallipintojen harjaaminen ja heijastusominaisuuksien muuttaminen.

### Materiaalia lisäävät työkalut

- **Airbrush mode:** Musteen ja maalin hallittu sumuttaminen.
- **Extrusion mode:** Paksujen maalien, liimojen, vahojen, saven ja pigmenttipastojen annostelu.
- **Roller mode:** Muste- ja maalitelojen käyttäminen.
- **Powder mode:** Pigmenttien, hiekan, grafiitin ja muiden jauheiden annostelu.
- **Inkjet mode:** HP45- tai muun mustesuihkutulostuspään integrointi.
- **Conductive mode:** Sähköä johtavien musteiden käyttäminen toiminnallisten kuvioiden tuottamiseen.

### Lämpöön ja valoon perustuvat työkalut

- **Thermal mode:** Lämpöpaperille piirtäminen lämmitetyllä kärjellä.
- **Pyrography mode:** Puun polttopiirto.
- **Hot foil mode:** Metallinhohtoisten ja holografisten folioiden siirtäminen.
- **Exposure mode:** Valoherkkien materiaalien paikallinen valottaminen, esimerkiksi syanotypia.
- **Light painting mode:** Valokuvallisten teosten tuottaminen liikkuvalla RGB-valonlähteellä.

### Kemiallinen materiaalinkäsittely

- **Discharge mode:** Värin poistaminen kankaasta tai muusta materiaalista.
- **Oxidation mode:** Metallien hallittu ruostuttaminen ja patinoiminen.
- **Resist mode:** Kemialliselta käsittelyltä suojaavien kuvioiden piirtäminen.
- **Etching mode:** Metallipintojen valikoiva syövyttäminen.
- **Solvent mode:** Pigmenttien liuottaminen, siirtäminen ja hajottaminen.
- **Chemical drip mode:** Materiaalille soveltuvien reagenssien ajastettu annostelu.

### Kokeelliset työkalut

- **Magnet mode:** Magneettisten partikkeleiden liikuttaminen sähkömagneetilla.
- **Air manipulation mode:** Märän musteen ja maalin liikuttaminen ilmavirralla.
- **Passive tool mode:** Vapaasti heiluva, jousitettu tai värähtelevä piirustustyökalu.
- **Vibration mode:** Värähtelevän työkalun käyttäminen epäsäännöllisten jälkien ja tekstuurien tuottamiseen.

## 5. Materiaalit

Viivainta ei tule rajoittaa paperille piirtämiseen.

Mahdollisia työstettäviä materiaaleja:

- Paperi ja kartonki
- Lämpöpaperi
- Tekstiilit
- Akryyli
- Lasi
- Kupari ja messinki
- Teräs ja ruostumaton teräs
- Alumiini
- Puu
- Vaha
- Savi
- Maalatut ja lakatut pinnat
- Valoherkät materiaalit
- Monikerroksiset materiaalit

Erityisen kiinnostavia ovat materiaalit, joiden visuaaliset ominaisuudet muuttuvat ajan, kosteuden, lämpötilan, valon tai kemiallisten reaktioiden seurauksena.

## 6. Monivaiheiset materiaaliprosessit

Yksittäisten työkalujen lisäksi tavoitteena on yhdistellä eri tekniikoita saman teoksen valmistamisessa.

| Ensimmäinen vaihe | Toinen vaihe | Lopputulos |
|---|---|---|
| Musteen annostelu | Paineilma | Orgaaniset haarautumat |
| Pensseli | Liuotin | Pigmentin hajoaminen |
| Leimasin | Neula | Graafinen ja fyysinen tekstuuri |
| Liima | Pigmenttijauhe | Kohokuvioitu väripinta |
| Raaputus | Muste | Värjätyt kaiverrukset |
| Maalaaminen | Raaputus | Alempien värikerrosten paljastaminen |
| Suojakerros | Hapettaminen | Tarkat kuviot patinoituneella metallilla |
| Kohokuviointi | Mustetela | Kohokuvion huippujen värjääminen |
| Inkjet | Pensseli | Digitaalisen ja orgaanisen jäljen yhdistäminen |
| Suojakerros | Syövytys | Metalligrafiikka |
| Muste | Ajastettu liuotin | Kuivumisasteesta riippuvat kuviot |
| Perforointi | Nesteen annostelu | Kapillaariset kuviot |

### Esimerkkiprosessi: hallittu hapettuminen

1. Harjattu metallilevy asetetaan työskentelyalustalle.
2. Pinnalle piirretään suojaava kuvio soveltuvalla pinnoitteella.
3. Suojakerroksen annetaan kuivua.
4. Suojaamattomia alueita käsitellään paikallisesti hapettavalla aineella.
5. Käsittely toistetaan määritellyin aikavälein.
6. Prosessin eteneminen dokumentoidaan kameralla.
7. Reaktio pysäytetään materiaalille soveltuvalla menetelmällä.

Tavoitteena on yhdistää koneellisesti tuotettu tarkka geometria orgaaniseen, ajan myötä kehittyvään pintaan.

## 7. Yhteinen työkalujen parametrimalli

Muusiaan tulisi kehittää yhtenäinen, laajennettava parametrimalli eri työkaluille.

| Parametri | Merkitys |
|---|---|
| X, Y | Työkalun sijainti |
| Z | Korkeus tai työstösyvyys |
| F | Liikenopeus |
| A | Työkalun kiertokulma |
| Pressure | Kontaktipaine |
| Flow | Materiaalin virtaus |
| Volume | Annosteltava nestemäärä |
| Intensity | Valon, lämmön tai muun energian voimakkuus |
| Frequency | Värähtelyn tai pulssituksen taajuus |
| Dwell | Paikallaanoloaika |
| Overlap | Vetojen päällekkäisyys |
| Drying time | Kuivumisaika |
| Reaction time | Reaktioaika |
| Passes | Käsittelykierrosten määrä |
| Randomness | Hallittu satunnaisuus |
| Tool ID | Käytettävä työkalu |
| Material ID | Käsiteltävä materiaali |

Jokainen työkaluprofiili määrittelee käyttämänsä parametrit, niiden sallitut arvot ja tarvittavat kalibroinnit.

## 8. Laitteiston jatkokehitys

### A-akseli

Pystyakselin ympäri pyörivä työkalukiinnike.

Mahdollistaa:

- Litteän pensselin suunnan hallinnan
- Kalligrafiakynän kulman muuttamisen
- Epäsymmetristen leimasinten kiertämisen
- Telojen suuntaamisen
- Leikkuuterän ohjaamisen
- Suunnatun ilmavirran
- Raaputusjäljen suunnan hallinnan

### Nesteiden annostelujärjestelmä

- Useita itsenäisesti ohjattavia peristalttisia pumppuja
- Vaihdettavat suuttimet
- Virtausnopeuden kalibrointi
- Pisarakoon ja annostelumäärän hallinta
- Takaisinimu tiputtamisen estämiseksi
- Huuhtelu- ja puhdistusjärjestelmä
- Erilliset nestelinjat yhteensopimattomille aineille

### Kontaktipaineen hallinta

- Jousitetut työkalukiinnikkeet
- Voima-anturi
- Aktiivinen kontaktipaineen säätö
- Epätasaisten pintojen kompensointi

### Modulaarinen työkalujärjestelmä

- Standardoitu mekaaninen kiinnitys
- Standardoidut sähköliitännät
- Työkalukohtaiset Klipper-makrot
- Automaattinen työkaluntunnistus
- Työkalukohtaiset kalibrointiprofiilit
- Mahdollinen automaattinen työkalunvaihtaja

## 9. Muusian ohjelmistokehitys

Muusiaa kehitetään yksittäisten piirustusten generaattorista monivaiheisten materiaaliprosessien suunnittelutyökaluksi.

Mahdollisia uusia toiminnallisuuksia:

- Tool Library
- Material Library
- Tool Profiles
- Material Profiles
- Process Editor
- Multi-tool G-code Export
- Raster-to-toolpath
- Variable Pressure
- Variable Flow
- Variable Tool Angle
- Reaction Timeline
- Drying and Waiting Events
- Controlled Randomness
- Camera Feedback
- Calibration Patterns

Yksi teos voisi sisältää useita kerroksia, työkaluja, käsittelyvaiheita, odotusaikoja ja materiaalireaktioita.

## 10. Kamera ja palautesilmukka

Työskentelyalueen yläpuolelle asennetaan kamera, jolla voidaan dokumentoida materiaalin muutoksia ja hyödyntää niitä seuraavien käsittelyvaiheiden suunnittelussa.

**Prosessi:**

1. Muusia generoi ensimmäisen käsittelykierroksen.
2. Viivain toteuttaa sen.
3. Materiaalin annetaan reagoida.
4. Kamera kuvaa lopputuloksen.
5. Ohjelmisto analysoi syntyneen jäljen.
6. Muusia generoi seuraavan käsittelykierroksen.
7. Prosessi toistuu.

Analysoitavia ominaisuuksia voisivat olla:

- Musteen leviäminen
- Värien muuttuminen
- Hapettumisen eteneminen
- Reunojen muodostuminen
- Tyhjät alueet
- Tekstuurit
- Kontrasti
- Pigmenttien jakautuminen

Tällöin kone ei ainoastaan toteuta ennalta määriteltyä teosta, vaan reagoi omaan jälkeen ja materiaalin käyttäytymiseen.

## 11. Aika generatiivisena parametrina

Aika ei ole pelkästään koneen työskentelyn kesto, vaan itsenäinen taiteellinen muuttuja.

Samaa materiaalia voidaan käsitellä:

- Sekunnin välein
- Minuutin välein
- Tunnin välein
- Päivittäin
- Materiaalin kuivumisasteen perusteella
- Kameran havaitseman muutoksen perusteella

Teos voi kehittyä useiden tuntien, päivien tai viikkojen aikana.

## 12. Turvallisuus ja materiaalien yhteensopivuus

Kemialliset, termiset ja mekaaniset työkalut edellyttävät työkalukohtaisia turvallisuusratkaisuja.

Huomioitavia asioita:

- Ilmanvaihto ja kohdepoisto
- Kemikaalinkestävät letkut ja säiliöt
- Roiskeiden hallinta
- Yhteensopimattomien kemikaalien erottaminen
- Lämpötilarajoitukset
- Paloturvallisuus
- UV-suojaus
- Pölynpoisto
- Hätäpysäytys
- Työkalujen turvalliset lepoasennot

## 13. Ehdotettu kehitysjärjestys

Yhteinen parametrimalli, työkalu- ja materiaaliprofiilit sekä työkalukohtaiset
kalibroinnit kulkevat mukana kaikissa vaiheissa. Vaiheiden toteutuksessa
huomioidaan kohdan 12 turvallisuus- ja yhteensopivuusvaatimukset.

### Phase 1 – Liquid manipulation

- Brush / Ink Decay: fyysinen asennus, muste-, Z- ja kuivumiskalibrointi sekä puhallin ja ilmakanava
- Peristalttinen pumppu
- Pisara-annostelu
- Pensseli
- Liuotinkokeet
- Ilmavirran hyödyntäminen

### Phase 2 – Surface manipulation

- Raaputus
- Kohokuviointi
- Harjaus
- Suojakerrokset
- Hapettuminen

### Phase 3 – Advanced tool control

- A-akseli
- Kontaktipaineen mittaus
- Useita pumppuja
- Standardoitu työkalukiinnitys

### Phase 4 – Digital printing

- HP45-mustesuihkutulostuspää
- Rasteritulostus
- Lämpöpaperi
- Vektori- ja rasteritekniikoiden yhdistäminen

### Phase 5 – Adaptive generative processes

- Kamera
- Kuvantunnistus
- Palautesilmukka
- Ajastetut materiaaliprosessit
- Autonominen monivaiheinen teosten tuottaminen

## 14. Projektin ydinajatus

**Precision meets unpredictability.**

Viivain määrittelee, missä, milloin ja kuinka voimakkaasti materiaalia käsitellään. Materiaali puolestaan määrittelee osan lopputuloksesta.

Tavoitteena ei ole poistaa sattumaa, vaan tehdä siitä ohjelmoitava osa taiteellista prosessia.

Viivain on fyysinen generatiivisen taiteen alusta, jossa geometria, materiaali, energia, kemia ja aika toimivat rinnakkaisina luovina muuttujina.
