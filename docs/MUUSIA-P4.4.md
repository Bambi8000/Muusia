# Muusia 2.231 · Animaation tarkistus ja toistettava vienti

17.12.2026 · Nodeauditoinnin V2 kohdat 21–23 · [Seitsemän harjoituksen tarkisteet](../learn/timeline/browser-checks.json) · [Vientivertailut](p4.4-checks.json) · [Esimerkkikattavuus](node-example-coverage.json)

## Aloita yhden silmukan tarkistuksesta

Avaa **Help → Animation checks → Find a drifting take**. Valitse **Animate → Check all frames**. Viiden näytteen Controller-otto ohjaa ruudukon vaakasiirtoa. Kun sarjassa on 12 ruutua, **First → next start** näyttää 16 mm. Vaihda ruutumääräksi 10 ja tarkista uudelleen. Kaksi kokonaista ottoa mahtuu jaksoon ja ero on 0 mm.

**Last → first** mittaa askelta, joka näkyy, kun viimeisen ruudun jälkeen näytetään ensimmäinen. Sulavaankin silmukkaan kuuluu yleensä liike tällä askeleella. **First → next start** näyttää, mihin piirros päätyisi, jos aikajanan vaihe alkaisi alusta, mutta tallennettu Controller-otto ja Framen Bang- ja Toggle-pulssit jatkaisivat laskentaa. **Last → next start** näyttää askeleen tähän simuloituun kohtaan. Tavallinen toisto ja vienti alkavat edelleen ensimmäisestä ruudusta.

- Mitta on suurin vastaavien XY-pisteiden etäisyys millimetreinä ennen reititystä. Polkujen, sulkeuman tai pistemäärän muutos voi estää vertailun. Silloin tuloksessa lukee **path layout changed**. Pistejärjestyksen muutos voi kasvattaa lukua, vaikka ääriviiva näyttäisi samalta.
- **Pen order and lifts** näyttää kynäpaikkojen järjestyksen, polkumäärät ja nostot. Tarkista myös kynän vaihto, vaikka XY-ero olisi nolla. Arkin ylitykset ilmoitetaan ruutunumeroina keskilinjojen perusteella. Kynän leveys ja koneen työalue tarkistetaan erikseen.
- **Check as → Auto** päättelee ajoituksen valitun tason käytössä olevista avainruuduista. End menee Holdin edelle. Jos käytät ryhmää, kytkettyä kelloa tai eri ajoituksia samassa piirroksessa, valitse tarkistukseen Loop, Hold tai End. Valinta vaikuttaa tulkintaan ja jättää piirroksen ennalleen.
- Loop varoittaa poikkeavasta seuraavan jakson alusta. Lisäksi paluuaskel merkitään epäilyttäväksi, jos sen pituus ylittää sarjan suurimman sisäisen askeleen yli 50 prosentilla ja pisteet vastaavat toisiaan. Raja on suuntaa antava. Hold sallii tarkoituksellisen hypyn. End sisältää pääteasennon. Yhden ruudun työssä ei arvioida saumaa.

## Lukitse paikka ja mittakaava

Valitse ketjun viimeiseksi **Fit to Canvas**. Aja **Check all frames** ja valitse **Lock series fit**. Muusia rajaa kaikkien laskettujen tuloruutujen yhteisen alueen, ottaa huomioon suurimman marginaalin ja sovittaa alueen keskikohdan arkin keskelle. Lukitus tallentaa projektiin lähteen ankkurin ja skaalauskertoimen. Sama lähdepiste päätyy samaan kohtaan jokaisessa ruudussa.

Kun liike, lähde, ruutumäärä, arkki tai marginaali muuttuu, tarkista sarja uudelleen. Lukitus säilyttää vanhan kertoimen, kunnes lasket uuden. Kortti näyttää marginaalin ylityksen nykyisessä ruudussa ja sarjatarkistus luettelee fyysisen arkin ylittävät ruudut. Aiemman sovitustavan saa takaisin Mode-valikosta. Pelkkä Series lock -valinta ilman tallennettua ankkuria käyttää väliaikaisesti ruutukohtaista sovitusta.

## Toista vienti manifestista

1. Tallenna projekti ja valitse piirrettävä kortti sekä lähtöportti. Aseta ruutumäärä, reititys ja vientijärjestys. **All frames by pen** tekee yhden kansion kynäpaikkaa kohden.
2. Valitse **Include replay manifest** ja vie SVG-, DXF- tai G-koodisarja. Myös yhden ruudun työstä syntyy tällöin ZIP. Pura siitä `manifest.json`.
3. Avaa sama projekti samassa Muusia-versiossa ja valitse sama kortti ja portti. Valitse **Replay from manifest** ja avaa purettu tiedosto. Muusia käyttää tallennettua vientimuotoa, reititystä ja järjestystä. Se ei asenna koneprofiilia tai lataa koodia manifestista.
4. Muusia tarkistaa projektin, arkin, ruutuindeksit, siemenet, Controller-ottojen tarkisteet, kynäpaletin ja koneasetukset. Sitten se laskee sarjan uudelleen ja vertaa tiedostojen nimiä, järjestystä ja SHA-256-tarkisteita. Ero pysäyttää latauksen. Säilytä myös alkuperäinen projekti, sillä manifesti ei sisällä ottojen näytteitä eikä kuvalähteitä.

Tarkistus on tiukka. Myös korttien siirtäminen voi muuttaa projektin tarkistetta. Merkintä **Replay verified** koskee tiedostoja, eikä vahvista niiden soveltuvuutta fyysiselle koneelle. Kuittisarjat käyttävät omaa vientiään.

## Help- ja Learn-harjoitukset

| Harjoitus | Odotettu tulos |
|---|---|
| Measure a return step | Viimeisestä ensimmäiseen on noin 6,29 mm. Jaksojen alkujen ero on 0 mm. Kokeile myös yhtä ruutua. |
| Hold two poses | Ruudukko siirtyy 36 mm ruutujen 6 ja 7 välissä. |
| Finish a movement | Viimeinen ruutu saavuttaa siirron +18 mm. |
| Keep the orbit on paper | Nosta Travel X arvoon 60 mm. Ruudut 1, 2, 6, 7, 8 ja 12 ylittävät arkin. Laske uusi lukitus ja tarkista uudelleen. |
| Find a drifting take | Viiden näytteen otosta tulee 12 ruudulla 16 mm:n ero, 10 ruudulla 0 mm. |
| Watch a pen change | Kolme pulssia 12 ruudussa vaihtaa kynäjakoa jakson rajalla. Neljä pulssia 16 ruudussa palauttaa alkuperäisen jaon. |
| Repeat two ink passes | Kaksi kynäpaikkaa, Jitterin siemen 72 ja kuuden näytteen otto tuottavat samat 24 SVG-tiedostoa uusinta-ajossa. |

## Tarkistukset

Aja `npm run build`, `npm run test:p4.4` ja `npm run check:learn`. Selainkoe `node tools/validate-p44-browser.cjs` edellyttää paikallista Chromea ja playwright-core-kirjastoa. Se vertaa 84 SVG-ruutua laskettuihin piirroksiin, tarkistaa sovituksen tallennuksen, toistaa SVG-, DXF- ja G-koodiviennin ja varmistaa, että muutettu tiedostotarkiste estää latauksen.

Kokeissa ei käytetty fyysistä ohjainta, Klipperiä tai plotteria. Testit eivät lähetä työtä koneelle.
