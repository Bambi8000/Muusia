# Muusia 2.223 · Geometria ja kuviot

[Nodeauditointi](MUUSIA-NODE-AUDIT.md) · [P3.2](MUUSIA-P3.2.md) · [Help-projektit](../src/geometry-examples.js) · [Learn-ohjeet](../learn/geometry/build.mjs) · [Selainvertailut](../learn/geometry/browser-checks.json)

P3.3 laajentaa auditin Geometria-ryhmän 17 P3-nodea. Löydät esimerkit sovelluksen Help-valikosta etuliitteellä **Geometry ·** ja Learnista kohdasta **Tutorials → Geometry studies**. Jokaisessa projektissa on 24 animaatioruutua ja 210 × 160 mm:n paperi. Learnissa voit vertailla ruutuja 1, 7, 13, 19 ja 24 ennen projektin lataamista.

## Kokeile ensin

1. **Girih · Follow a woven star**. Valitse ensimmäinen ruutu. Kytke **Draw braid** pois ja takaisin päälle. Vertaa vetojen määrää, kun samoista tähdistä muodostuu pitkiä yhtenäisiä säikeitä. Siirry ruutuun 13 nähdäksesi alitukset. Kytke **Draw tile edges** päälle ja valitse esikatselun lähdöksi **Braid**, jos haluat viedä pelkän punoksen.
2. **Tiles · Paint a second shape**. Maalaa hiirellä ruutuja **Shape map** -karttaan. Maalatuissa soluissa käytetään **Painted shape** -kuviota, muissa **Shape**-kuviota. Toista animaatio ja katso, kuinka sama muutos siirtyy jokaisen toiston mukana. Kokeile kartan kooksi 3 ja tee vinoraita.
3. **Plaid Grids 3D · Weave in perspective**. Vertaa ruutuja 1 ja 13 suurennettuna. Aseta **Weft gap** ensin nollaan ja sitten kolmeen millimetriin. Loimen raot säilyvät ennallaan. Risteykset lasketaan kullekin tasolle erikseen ja raot mitataan paperilla perspektiivimuunnoksen jälkeen.

## Kaikki 17 esimerkkiä

| Node | Help-esimerkin nimi | Kokeiltava ominaisuus |
|---|---|---|
| Girih | Follow a woven star | Valitse neliöt tai kuusikulmiot. **Check joins** erottaa ulkoreunan avoimet päät epäonnistuneista liitoksista. Nollaraolla säikeet jatkuvat laattarajojen yli. |
| Tiles | Paint a second shape | Maalaa toistuva 3–16 solun neliökartta. **Show overhangs** näyttää solurajan ylitykset ennen mahdollista leikkausta. |
| Plaid Grids 3D | Weave in perspective | **Check density** merkitsee kunkin tason lähimmät peräkkäiset alitukset. Pienennä rakoja, jos viivat katoavat kallistuksessa. |
| Line Zones | Carry a dash across zones | **Paper phase** kohdistaa viivat ja katkoviivojen rytmin paperiin. Yksi **Paper offset** -kierros kattaa vuorottelevan kuvion molemmat puoliskot. |
| Broken Grid | Break a grid in waves | **Fracture** määrää murtuman etenemän. **Intact cells** suojaa osan soluista. Vierekkäiset ehjät solut jakavat reunaviivan. |
| Chain | Repeat three link sizes | Kirjoita **Link sizes** -kenttään esimerkiksi `1 0.6 1.2`. Arvot ovat kokokertoimia väliltä 0,4–1,5. Käytä desimaalipistettä. Tarkistus merkitsee toisen lenkin peittämät keskipisteet. |
| Dazzle Camouflage | Separate stripe directions | **Minimum angle** erottaa yhteisen reunan jakavien alueiden pääviivoitukset. Kuudella suunnalla kaikkia rajoja ei aina voi toteuttaa. **Check angles** näyttää poikkeamat. |
| Dice Pips | Arrange a custom face | Valitse **Custom**. Lisää piste napsauttamalla tai siirrä sitä vetämällä. Voit syöttää myös prosenttikoordinaatit. **Check fill** näyttää halkaisijan ja täyttövälien suhteen. |
| Clock Face | Pass the accent pen | Tuntimerkki ja seuraavat minuuttimerkit siirtyvät korostuskynälle. **Check minutes** mittaa merkin koon paperisovituksen jälkeen. |
| FM Rose | Keep a frequency ratio | **Multiples** kertoo molemmat taajuudet samalla kokonaisluvulla. Kokeile lisäksi Maurer-tilassa arvoja 5 ja 71°. **First cycle** poistaa toisen kierroksen, jolloin jäljelle jää 180 askelta. |
| Mini Squares | Grow nested generations | **Generations** tuo sisäkkäiset neliöt näkyviin vaiheittain. **Pen clearance** keskeyttää liian tiheän haaran. Peitto ilmaisee varattujen ruutujen osuuden. |
| Nested Circles | Breathe between rings | **Inner spacing** muuttaa säteittäistä väliä asteittain kohti keskustaa. Tarkista viimeisen renkaan etäisyys keskiaukon kehään. |
| Op Tunnel | Build a tunnel in layers | **Layer limit** lisää kerroksia ulkoreunasta alkaen. Nolla näyttää koko tunnelin. Kynävara karsii täyttöviivoja kaistan projisoidun leveyden mukaan ennen paikallisia häiriöitä. |
| Pins | Sort colours by length | **Order pens by length** jakaa päät pituusjärjestyksessä eri kynille. **Show overlaps** yhdistää päällekkäisten päiden keskipisteet esikatselussa. |
| Retro Mesh | Lower the horizon | **Horizon cut** leikkaa piirrosta ylhäältä ilman uutta skaalausta. Luettu prosentti kertoo leikkauksessa piiloon jääneen viivapituuden osuuden. |
| Sand Line Hatch | Bias the grains | Vertaa lyhyitä ja pitkiä jälkiä suosivia jakaumia samalla siemenellä. Nostojen arvio lasketaan vetojen väleistä ennen reittioptimointia. |
| Volcano | Move the crater | **Crater offset** siirtää kraatteria pohjan pysyessä paikallaan. **Yaw** kääntää siirtymissuuntaa. **Check contours** etsii lähekkäisiä näytepisteitä eri vedoista. |

## Piirto ja tarkistukset

- Esikatselun apuviivat eivät siirry vientiin. Girihin **Drawing** on ensisijainen lähtö. **Braid** antaa punoksen ilman laattarajoja ja Style-käsittelyä.
- Tiheys-, väli- ja peittomittarit ovat suunnittelun apuja. Esimerkiksi Volcanon tarkistus perustuu näytepisteisiin ja Chainin tarkistus lenkkien keskipisteisiin. Tarkista valittu ruutu käyttämälläsi kynällä ennen koko sarjan piirtämistä.
- **npm run test:p3.3** vertaa 17 oletuspiirrosta versioon 2.222 ja 408 SVG-ruutua Chromesta ladattujen vientien tarkistussummiin. Selainvertailussa reittioptimointi oli pois päältä.
- Vanhoista Learn-esimerkeistä vertailtiin myös Tiles Fieldin peruskuva ja 12 ruutua, Packed Rectangles, Disarray Field, Maurer Rose sekä Glitch-sarjan Stitch neighbouring cells -projektin 24 ruutua. Vanhat lataustiedostot säilyvät ennallaan. Muusia täydentää uudet oletusarvot ladatessaan projektin.
- Koko Learnin voi tarkistaa ajamalla ensin **npm run build** ja sitten **npm run check:learn**. Testeissä ei käytetty fyysistä plotteria.
