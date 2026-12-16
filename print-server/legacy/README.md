# Muusia Print: ensimmäinen USB-tuloste

Tila 8.11.2026: Muusian valitun solmun viivat voidaan rasteroida 512 pisteen levyiseksi mustavalkoiseksi kuittikuvaksi. Erillinen Python-palvelin jonottaa tulosteet ja lähettää ne USB:n kautta Epson TM-T88V:lle. Laitetta ei ole vielä kytketty tai testattu; `PRINT RECEIPT` on valmis ensimmäiseen laitetestiin.

`DOWNLOAD RECEIPT FILE` tallentaa saman bittikuvan `*.muusia-receipt.json`-tiedostoksi ilman tulostinta. Tiedosto sisältää `format`, `version`, `width`, `height`, Base64-muotoisen 1-bittisen `data`-kentän ja `cut`-valinnan. Latu näyttää tiedoston kohdasta **Document → Open receipt preview…**. Latu voi myös avata tämän palvelimen tuottaman `.escpos`-tavuvirran esikatseluun; kumpaakaan muotoa ei tulkita G-codeksi tai muokattaviksi viivoiksi.

Animaation **Receipt JSON × frames** -vienti tallentaa jokaisen freimin omaksi kuittitiedostokseen ZIP-pakettiin. Uudessa kuitissa on 32 pisteen ulospäin osoittavat L-merkit, suurennettu `F001/012`-tyyppinen numero ja sen alla koneellisesti luettava 16-solun numeroraita. Liike tunnistaa nämä merkit ja numeron valokuvasta **Printed receipt frames** -tilassa. Rajatun alueen leveys–korkeus-suhde asetetaan Liikkeessä samaksi kuin Muusian canvas; vanhat pienimerkkiset kuitit voi kohdistaa ja numeroida käsin.

## ASCII kuitille

Valitse **Help → Receipt ASCII · Beautiful error**, tai lisää **Receipt ASCII**
Generators → Text & Image -ryhmästä. Node tuottaa pieniä merkkiryhmiä ja
vinoja aaltoilevia raitoja virhetulosteen tapaan. **Density**, **Drift per row**,
**Wave**, **Repeat columns** ja **Corruption** muuttavat rytmiä; **Characters**
valitsee merkit ja **Seed** toistaa saman kuvion. Font B:ssä on enintään 56
saraketta, Font A:ssa 42. Canvasin kuvasuhde määrää pituuden; 80 × 300 on lyhyt
kokeilu ja 80 × 1000 pitkä nauha. Tulostettava pituus pyöristyy täysiin riveihin.

Valitse node ja paina **PRINT ASCII RECEIPT**. Päivitä ensin Pi:n
`print-server/legacy/server.py`; `/health` ilmoittaa nyt tuetut `formats: ["image", "text"]`.
Tekstityö kulkee saman tunnistetun `/api/jobs`-jonon kautta kentillä `kind: "text"`,
`font`, `lineSpacing`, `left`, `lines` ja `cut`. Palvelin hyväksyy vain tulostuvan
ASCII:n (32–126) ja tarkistaa rivien leveyden sekä kokonaispituuden.
**DOWNLOAD ESCPOS** tallentaa saman tekstin tulostimen komentotiedostoksi.
Kumpikin reitti käyttää tulostimen omia merkkejä ilman rasterointia. Tulostus
alustaa fontin, merkkivälin, liikkeen yksiköt ja tulostusalueen, lähettää rivit,
leikkaa tarvittaessa kerran ja palauttaa oletusasetukset.

Esikatselussa on vastaava merkkijako korvaavalla tasalevyisellä fontilla.
Epsonin tarkka merkkimuoto näkyy vasta paperilla. Node tuottaa kuittitekstiä;
viivamuokkaimet, SVG/G-code ja animaation freimivienti eivät koske tätä ulostuloa.
LATU:n nykyinen `.escpos`-lukija tukee bittikuvia, ei tätä tekstimuotoa.
Komennot: [Epson TM-T88V](https://download4.epson.biz/sec_pubs/pos/reference_en/escpos/tmt88v.html),
[riviväli ESC 3](https://download4.epson.biz/sec_pubs/pos/reference_en/escpos/esc_3.html).

## Paperi ja tulostin

- Epsonin mukaan 80 mm:n paperin todellinen leveys on 79,5 ± 0,5 mm, rullan suurin halkaisija 83 mm ja hylsyn sisähalkaisija 12 mm. Tulostettava alue on 512 pistettä eli noin 72 mm. Tarkista rullan hylsy ja lämpöherkkä puoli ennen hankintaa. [TM-T88V Technical Reference Guide](https://download4.epson.biz/sec_pubs/bs/pdf/TM-T88V_trg_en_revG.pdf)
- Ohjelma käyttää ESC/POSin `GS v 0` -kuvakomentoa ja `GS V` -leikkauskomentoa. Epson merkitsee `GS v 0`:n vanhentuneeksi mutta TM-T88V:n tukemaksi; uudempi grafiikkakomento on jatkokehityksen vaihtoehto. [TM-T88V:n komennot](https://download4.epson.biz/sec_pubs/pos/reference_en/escpos/tmt88v.html)
- Lähtökohtana on 80 mm:n paperiasetus. Jos käytetty tulostin on vaihdettu 58 mm:n asetukseen, 512 pisteen kuva ei mahdu; varmista asetukset itsetestitulosteesta.

## Raspberry Pi -valmistelu

Pi:lle riittää Python 3:n vakiokirjasto. Palvelu on erillinen nykyisestä Klipperistä eikä koske sen USB-laitteisiin tai asetuksiin.

1. Kopioi `print-server/legacy/server.py` Pi:lle polkuun `~/muusia-print/server.py` ja halutessasi `print-server/legacy/muusia-print.service` polkuun `~/.config/systemd/user/muusia-print.service`.
2. Kytke tulostimen 24 V virtalähde ja USB-B-kaapeli. Tarkista Pi:llä `ls -l /dev/usb/lp*`. Palvelin käyttää USB Printer Class -laitetta; TM-T88V voi olla myös Vendor Class -tilassa, jolloin `/dev/usb/lp0` ei synny. Tarkista USB-luokka tulostimen asetuksista ennen kuin etsit vikaa palvelimesta. Varmista tarvittaessa, että käyttäjä kuuluu `lp`-ryhmään, ja kirjaudu uudelleen ryhmämuutoksen jälkeen. Älä muuta nykyisen piirturin laitepolkuja. [Epsonin USB-luokat](https://download4.epson.biz/sec_pubs/bs/pdf/TM-T88V_trg_en_revG.pdf)
3. Luo Pi:llä tunnus palvelulle:

   ```sh
   mkdir -p ~/.config
   python3 -c 'import secrets; print("MUUSIA_PRINT_TOKEN=" + secrets.token_urlsafe(32))' > ~/.config/muusia-print.env
   chmod 600 ~/.config/muusia-print.env
   ```

4. Käynnistä Pi:n käyttäjäpalvelu:

   ```sh
   systemctl --user daemon-reload
   systemctl --user enable --now muusia-print.service
   systemctl --user status muusia-print.service
   ```

Palvelin kuuntelee vain Pi:n `127.0.0.1:8631`-osoitteessa. Macilta yhteys muodostetaan SSH-tunnelilla:

```sh
ssh -N -L 8631:127.0.0.1:8631 viivain
```

Muusiassa käytetään osoitetta `http://127.0.0.1:8631` ja Pi:lle luotua tokenia. Token pidetään vain Muusian avoimen istunnon muistissa; sitä ei tallenneta projektiin. Paikallisen Vite-kehityspalvelimen ja `file://`-version pyynnöt sallitaan, muista verkkosivustoista tulevat pyynnöt estetään. SSH-tunneli pitää Pi:n tulostusportin pois lähiverkosta.

## Ensimmäinen laitetesti

1. Varmista tulostimen omalla itsetestillä paperi, USB-tila ja automaattileikkuri. Tässä vaiheessa ei oleteta tulostimen olevan jo ostettu.
2. Avaa Muusia, valitse pieni viivapiirros ja jätä Mega Canvas pois. Tulostus skaalautuu 72 mm:n tulostusleveyteen. Päivitetty vienti ja palvelin tukevat 65 535 riviä eli noin 9,2 metriä paperia; aloita paljon lyhyemmällä kuvalla.
3. Syötä palvelimen token ja paina `PRINT RECEIPT`. Halutessasi poista `Cut after print` -valinta ensimmäisessä testissä.
4. Jos palvelin ilmoittaa laitevirheestä, tarkista `journalctl --user -u muusia-print.service -n 50` ja `/dev/usb/lp0`. `/health` ja `/api/jobs/<id>` vaativat saman tokenin.

Kuivatesti ilman tulostinta: käynnistä palvelin muuttujalla `MUUSIA_PRINT_OUTPUT_FILE=/tmp/muusia-print.bin`. Komennot tallentuvat tiedostoon, eivätkä mene USB-laitteelle.

## Rajat ja seuraava vaihe

Tämä polku käsittelee viivat mustina riippumatta Muusian kynäväri- tai rasterikuvatasoista. Yksi työ on enintään 512 × 65 535 pistettä, jono enintään kahdeksan odottavaa työtä, ja valittu leikkaus tehdään kerran työn lopussa. Palvelin alustaa tulostimen kerran ja lähettää kuvan peräkkäisinä 256 rivin ESC/POS-lohkoina. Suuri kuva pysyy yhtenä jonotyönä. HTTP-pyynnön kokoraja kattaa enimmäiskuvan Base64-datan.

13.11.2026: Muusian kuittivienti, animaatiokuittivienti, tämän työkopion palvelin
ja LATU-lukija tukevat pitkiä kuitteja. Selain rasteroi pitkän kuvan 1024 rivin
kaistoina; LATU näyttää sen peräkkäisinä kaistoina. Lyhyiden, enintään 4096 rivin
kuittien rasterointi säilyy entisellään. Size preset **Receipt 80 mm × 1 m**
asettaa 80 × 1000 mm piirtoalueen. Help sisältää Ribbonin Long- ja Kaisla-esimerkit.

Tavallinen kuittireitti sovittaa piirtoalueen leveyden 512 pisteeseen. Siksi
80 × 1000 mm canvas tuottaa 6400 riviä eli noin 903 mm paperia 180 dpi:n
arviolla; tämä ei ole mittatarkka 1:1-suikalevienti. Kalibroitu Surface Composer
on erillinen polku. Pi:n käytössä oleva laajennettu palvelin sisältää myös
Surface Composerin ja loppulappujen tuen: siihen päivitetään vastaavat tavallisen
kuittireitin rajat säilyttäen nämä ominaisuudet, eikä sitä korvata tämän vanhemman
työkopion yksinkertaisella palvelintiedostolla. Tässä tehtiin paikallinen muutos
ja tiedostoon tulostava palvelintesti, ei palvelinasennusta tai fyysistä tulostusta.

Työn `done` tarkoittaa, että tavut on annettu USB-laitteelle; se ei vielä todista
tulosteen fyysistä onnistumista. Jatkokehitystä ovat valokuvien dithering,
peruutus ja tulostimen tilalukeminen.
