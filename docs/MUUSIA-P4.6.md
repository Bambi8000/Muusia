# Muusia 2.233 · Ympyrät, liitokset ja lankakuvan jatkaminen

17.12.2026 · V2-auditin kohdat 28–30 · [Kolme Help-projektia](../src/creative-examples.js) · [Learn-ohjeet](../learn/creative/build.mjs) · [Testit](../tools/validate-p46.mjs)

Avaa **Help → Creative studies**. Samat projektit ovat Learnin sivulla **Circles, links and thread**. Jokaisessa on 24 ruutua ja 210 × 160 mm:n arkki. Kaikki toimivat ilman laitetta ja ulkoista kuvatiedostoa.

## 28 · Fourier — Orbit a closed contour

Valitse Fourier. **Drawing** näyttää rekonstruoidun viivan ja **Epicycles** apuympyrät. Esimerkissä Merge kokoaa mustan ääriviivan ja punaiset ympyrät. Vaihda **Epicycles output pen** ja tarkista molemmat lähdöt.

- **Epicycle phase** kiertää kutakin harmonista sen taajuuden ja suunnan mukaan. Vertaa vaiheita 0°, 90° ja 360°. Ensimmäinen ja viimeinen asento täsmäävät. Liikkuvan ketjun erottamiseen tarvitaan useampi kuin yksi näkyvä ympyrä.
- **Include epicycles in Drawing** säilyttää vanhan tavan piirtää ympyrät ääriviivan kynällä. Poista valinta, kun yhdistät molemmat lähdöt. Muuten ympyrät piirretään kahdesti.
- **Harmonics** muuttaa yksityiskohtia. RMS-virhe on keskineliövirheen neliöjuuri millimetreinä saman indeksin lähde- ja tulospisteistä. Mitta kattaa käsitellyt suljetut ääriviivat. Se ei arvioi kynän jälkeä.
- Laskenta käyttää 256 näytettä ääriviivaa kohti. Muistissa pysyvät enintään 64 viimeisimmän näytejoukon lasketut kertoimet. Apuympyröihin valitaan enintään kymmenen voimakkainta termiä, joiden säde on vähintään 0,5 mm. Avoimet polut kuuluvat vain Drawing-lähtöön, jos läpivienti on käytössä.

## 29 · Portrait — Build a threaded moon

Kuun sirppi ja pieni kiekko syntyvät projektin mukana tulevasta sävykartasta. **String art → Fine thread** sovittaa yhtenäistä lankaa naulojen väliin. Esikatselu näyttää näkyvät vedot, aiemmasta laskennasta käytetyt vedot ja uudet laskentajaksot. Peittoprosentti kertoo, kuinka suuri osuus tavoitekuvan tummuudesta sijaitsee langan koskettamissa soluissa. Sävy voi vielä poiketa tavoitteesta, vaikka peitto olisi 100 %.

1. Pysäytä animaatio ja poista Thread lines -avainruudut. Aseta ensin 100 vetoa ja nosta määrä 600:aan. Yksi jakso viimeistelee enintään 128 vetoa kerrallaan, joten ensimmäisen sadan jälkeen voi olla käytettävissä 128 valmista vetoa.
2. Jos laskenta valmistuu liian nopeasti, kokeile 320 naulaa, 2 400 vetoa, 0,012 mm lankaa, Detail-arvoa 0,5 ja Quality-arvoa 4. Odota, että tilarivi kertoo tallennetuista vedoista. Valitse **Cancel → Resume thread**. Ennen ensimmäisen jakson valmistumista tarjolla on tavallinen **Recalculate**.
3. Vaihda kuva tai siemen. Seuraavan laskennan tulee alkaa alusta. Myös esimerkiksi rajaus, langan leveys, painotus, tarkkuus ja naulojen sijainnit voivat muuttaa sovitusta.

Muistissa on yksi esikatselun välitulos kerrallaan. Valittu aktiivisen tason Fine thread -node on etusijalla. Jatkaminen edellyttää sisäänrakennettua taustalaskentaa. Tilan vaihtaminen, sivun uudelleenlataus tai uuden projektin avaaminen voi vapauttaa välituloksen. Classic käyttää omaa laskentaansa. Tallennettu projekti sisältää kuvan ja asetukset. Vienti laskee reitin uudelleen. Käyttäjä ei voi viedä kesken jäänyttä laskentaa valmiina piirroksena.

## 30 · Blob Rings — Join breathing islands

**Combined** säilyttää alkuperäisen piirtojärjestyksen. **Rings** sisältää renkaat, pienet satelliitit ja vahvistusvedot. **Connectors** sisältää liitokset. Esimerkissä Set Pen vaihtaa liitokset sinisiksi ennen Mergeä. Vaihda ruutua ja katso, kuinka liitokset seuraavat supistuvia muotoja. Erillisten lähtöjen yhdistäminen voi vaihtaa vetojärjestystä.

**Check ring gaps** mittaa vierekkäisten rengasryhmien pienimmän janavälin saman muodon sisällä. Mukana ovat vahvistusvedot ja hengitysliike. Mitta vähentää yhden **Line width** -arvon ja vertaa vapaata väliä **Minimum gap** -tavoitteeseen. Asetus on varoitusraja. Kokeile kasvattaa Ring pitch -arvoa tai pienentää Weight vary -arvoa, kunnes ilmoitus muuttuu. Tarkistus tehdään ennen katkoviivoitusta. Se ei mittaa liitoksia, kahden eri muodon väliä tai musteen leviämistä. Käytä todelliselle kynälle mitattua leveyttä, jos se on tiedossa.

## Miten tulos varmistettiin

Neljä ennen muutosta talletettua tarkistetta kattaa vanhat Fourier- ja Blob Rings -piirrokset myös apuympyröillä ja siemenellisellä katkoviivalla. Automaattikoe keskeyttää lankalaskennan kahden jakson kohdalla ja vertaa jatkoa uuteen laskentaan. [Selainkoe](../tools/validate-p46-browser.cjs) käyttää todellisia Cancel- ja Resume thread -painikkeita, vertaa jatketun työn SVG:tä alusta laskettuun kuvaan ja tarkistaa kolmen projektin kaikki [72 SVG-ruutua](../learn/creative/browser-checks.json). Kynäjako tarkistettiin G-koodista muistissa. Fyysistä piirtoa ei tehty.
