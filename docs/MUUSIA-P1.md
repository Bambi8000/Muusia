# Muusia · P1:n tarkistusopas

16.12.2026 · [Alkuperäinen arvio](MUUSIA-NODE-AUDIT.md) · [P1-testit](../tools/validate-p1.mjs)

Rajaus kattaa auditoinnin TOP 30:n kohdat 1–17, 44 P1-tiedostonodea ja vanhan sisäisen Route-noden. Auditoinnin mittaukset kuvaavat tilannetta ennen muutoksia. Tämän sivun kokeet voi tehdä esikatselussa ja vientitiedostoja tutkimalla ilman konetta.

## Viisi koetta vanhalla projektilla

1. **Ensimmäinen ruutu.** Kytke Frame-noden nollasta alkava arvo Gridin Resolution-tuloon. Kortilla näkyy korjaus arvoon 0,5 mm. Vaihda syötteeksi Math, operaatioksi A ^ B ja arvoiksi −1 sekä 0,5. Virheen mukana kulkevat lähde ja ruutu. Kelvollinen tyhjä piirros ei aiheuta samaa virhettä.
2. **Syvyys ja leikkaus.** Kokeile ketjua Grid → Brush Z → Move / Scale → Crop. Valitse Brush Z nähdäksesi syvyyskäyrän ja haamureunat. Vertaa Cropin kahta lähtöä. Bed Z käyttää syvyyttä. Servo säilyttää aiemman tasaisen piirron ja ilmoittaa paineen sivuuttamisesta.
3. **Huolto.** Valitse Attractor → Travel Stop ja ota käyttöön *Split long strokes*. Tarkista G-koodista tauot. Laskenta käyttää lopullista kynäjärjestystä ja alkaa alusta kynän vaihtuessa. Ilman jakoa yksittäinen pitkä veto saa ylittää asetetun välin. Kortti näyttää pisimmän vedon.
4. **Ruutujen keruu.** Aseta Frame Gridin ruudukoksi 2 × 2 ja kokonaismääräksi viisi. Toinen arkki tarvitsee vain ruudun 5. Kolme solua jää tyhjäksi. Collect Frames näyttää kerättävän välin ja ryhmän ulkopuolelta tulevat jäätyvät tulot. Sisäkkäinen keruu ilmoittaa virheen.
5. **Vanha Mask.** Avaa projekti, jonka maskissa on kaksi sisäkkäistä rengasta. Alkuperäinen tulkinta säilyy. Katkoviiva näyttää Containerin tuloksen ennen muunnosta. *Convert to Container* valitsee parillisuussäännön. Valitse *Union* vain, jos haluat täyttää myös sisärenkaan.

## Muuttuneet valinnat

| Työvaihe | Mitä voi kokeilla |
|---|---|
| Johdotus | Aseta portit ennen johdotusta. Vanha count-johto säilyy irrotettavana. Fan hajottaa symmetrisesti, Split animoi aktiivisia kopioita ja Merge lomittaa haarat. Switchin kiinteät A/B/C-paikat säilyttävät tyhjät ruudut. |
| Kynät ja reitti | Split Pens tallentaa kynäpaikan ja osaa vaihtaa esikatselua ruuduittain. Samannimisten vanhojen kynien ensimmäinen osuma vaatii tarkistuksen. Travel Sortin lukko säilyttää syötejärjestyksen. Vienti tunnistaa myös sisäisen Routen jo käsittelemän tuloksen. Direction Passes näyttää luokkien pituudet. |
| Polut | Join Ends merkitsee liitokset ja ilmoittaa kynän vaihtumisesta. Simplify säilyttää suljetut renkaat ja kaikki syvyysnäytteet. Carve voi käyttää koko piirroksen yhteistä matkaa ja näyttää siirtymät. Fit Canvasin kiinteä kerroin lukitsee mittakaavan. Move / Scale käyttää haluttaessa ensimmäistä mittauspistettä kiintopisteenä. |
| Pinta ja liike | Hatch yhdistää vierekkäisiä rivejä ja tarkistaa reiät. Fresnel näyttää taittoprofiilin. Stroke säätää pistevedon pituutta ja Apply Style näyttää vetomäärän. Occlude järjestää peiton kynittäin. Ripple liikuttaa vesirajaa ja aaltoa samalla vaiheella. |
| Generaattorit | Grid aaltoilee rivimäärää muuttamatta. Zigzag sovittaa amplitudia ja Loom rajaa säikeet. Attractor jakaa vedot ja rajoittaa katkoviivat. Subway numeroi asemat, Fingerprint yhdistää lyhyitä välejä samalla harjanteella ja L-System selaa sukupolvia. Concrete paljastaa rivejä. |
| Tuonti | Image vertailee kahta renderöintiä. Photo Trace hyväksyy neljä kuvapisteparia järjestyksessä TL TR BR BL. G-code In paljastaa polut tiedostojärjestyksessä. SVG Import näyttää lähdemitat, ohitetut elementit, ryhmät ja värikartan. Receipt ASCII tarjoaa erillisen kynäpolkutilan yksiviivafontilla. |
| Kalibrointi | Vision Chartin Landolt C näyttää viivavälin ja vertailuparin. Calibration Sheet vertaa mitattuja lävistäjiä nimellisarvoon. Needle Z -oletusprofiilin vientiraja on 2 mm. Erikseen päivitetty profiili sallii 3 mm:n syvyyden ja käyttää 5 mm:n nostoa. Needle Testin paperikartta on erillinen SVG. Muistiinpanot tallentuvat neulaprofiilin mukana. |
| Leimat | Stamp / Ink Decay näyttää järjestyksen valintaperusteen. Aiempi operaationäkymä toistaa lataukset, purut ja leimat samasta suunnitelmasta. Piirrosta muuttavan jatkon jälkeen suunnitelma on muodostettava uudelleen. |

## Tarkistukset ja rajat

- Aja projektin juuressa `node tools/validate-p1.mjs`. Testi lataa nykyiset nodet ja käyttää sovelluksen laskenta- ja vientifunktioita. Se tarkistaa myös ryhmitellyn valikon kattavuuden.
- Työmäärän ylittyminen voi johtaa varoitukseen, harvennukseen tai laskennan keskeytykseen. Esimerkiksi G-code In näyttää budjettiin mahtuneen osan. Frame Grid estää vajaan työn viennin. Tarkista ilmoitus ennen tuloksen käyttöä.
- Crop ja koepalan leikkaus käyttävät tarkkoja segmenttirajoja. Mask ja vapaamuotoiset Container-alueet käyttävät edelleen näytteistystä. Opasteiden määrä on rajattu. Apuviivat eivät päädy piirtoon.
- Työalue tarkistetaan konekoordinaateissa. Paperin ylitys näkyy erikseen. Tarkistus ei simuloi laiteohjelmiston omia makroja tai koneen mekaniikkaa.
- Tarkistukset kattavat ohjelmallisen laskennan, React-renderöinnin ja vientiaineistoja. Fyysistä plotteria ei käytetty.
