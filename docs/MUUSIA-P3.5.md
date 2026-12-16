# Muusia 2.225 · Kirjaimet liikkeessä

[Nodeauditointi](MUUSIA-NODE-AUDIT.md) · [P3.4](MUUSIA-P3.4.md) · [Help-projektit](../src/letterforms-examples.js) · [Learn-ohjeet](../learn/letterforms/build.mjs)

P3.5 kattaa seitsemän Teksti ja kuvat -ryhmän nodea. Avaa Muusian Help-valikosta **Letterforms ·** -sarja tai lataa projekti Learnin **Letters in motion** -sivulta. Jokaisessa kymmenessä projektissa on 24 ruutua. Learnissa voit vertailla ruutuja 1, 7, 13, 19 ja 24. Muusiassa voit muokata tekstiä, kytkentöjä ja liikettä.

## Kokeile ensin

1. Avaa **Gather scattered strokes**. Vertaa ruutuja 1 ja 24. Vaihda **Scatter**-animaation alku- ja loppuarvot keskenään, niin sanat FALL ja RISE hajoavat vedoiksi. Kun pidät siemenen samana, palat kulkevat takaisin samoja reittejä.
2. Avaa **Write a secret score** ja siirry viimeiseen ruutuun. Valitse Runes ja vaihda esikatselun lähdöksi **Key**. Etsi A:n merkki kartalta ja katso, kuinka usein se toistuu **Writing**-lähdössä. Voit viedä avainkartan erikseen.
3. Avaa **Fill letters with cracks**. Valitse Lichen ja katso **Cracks**-lähtöä. Valitse sitten Stencil nähdäksesi samat halkeamat INK-sanan sisällä. Nosta **Join patches** sataan prosenttiin, niin sisärajat katoavat.

## Kymmenen projektia

| Node tai kytkentä | Help-esimerkki | Kokeile |
|---|---|---|
| Lattice Type | Align the crossbars | **Shared grid** kohdistaa poikkitangot rivien yli. Muuta jakoa ja vaihetta. **Check openings** merkitsee saman kirjaimen vastakkaisten tankojen ahtaat välit. |
| Ribbon Type | Bridge the letters | **Link letters** yhdistää vierekkäisten kirjainten reunat. Taivuta nauhaa **Link bend** -säätimellä. Välilyönti katkaisee liitoksen. **Check folds** merkitsee ahtaat liitokset ja kasaan painuvat kaaret. |
| Runes | Write a secret score | **Text** antaa kirjaimelle saman riimun myös rivinvaihdon jälkeen. Pystyviiva aloittaa uuden rivin. **Key** näyttää arkille mahtuneiden merkkien avaimet ensiesiintymän mukaisessa järjestyksessä. |
| Scribble Type | Repeat a signature | Vertaa ECHO-sanan kahta riviä. **Repeat by letter** toistaa käsialan. **Letter variation** säätää sotkuisuuden vaihtelua ja **Tail clearance** merkitsee peräkkäisten loppuvetojen lähikohdat. |
| Type Grating | Shift the whole screen | **Grid phase** siirtää rasteria yhden viivavälin kierroksessa. **Check gaps** arvioi kirjainvälit ennen rasterointia. Negatiivinen lukema kertoo, että leveyssuuntaiset projektiot osuvat päällekkäin. |
| Type Grating | Gather scattered strokes | Valitse **Fragments**. **Scatter** siirtää paloja millimetreissä. **Fragment keep** määrää, kuinka suuri osa kustakin vedosta säilyy. |
| Typewriter Rain | Set a rhythm for the rain | **Loop lanes** liikuttaa sarakkeita tai rivejä. Kokeile arvoa `1 2 0 -1`. Kolmas sarake pysyy paikallaan ja neljäs kulkee vastakkaiseen suuntaan. |
| Lichen | Erase a border | **Map** yhdistää naapurilaikkuja siemenpisteiden etäisyyden mukaan. Väri yhtenäistyy, tekstuuri pysyy paikallaan ja **Count patches** näyttää jäljellä olevien ryhmien määrän. |
| Lettering + Lichen → Stencil | Fill letters with cracks | Kytke Lettering tuloon **Regions** ja Lichenin **Cracks** tuloon **Content**. Kasvata **Edge inset** -arvoa erottaaksesi halkeamat kirjainten ääriviivoista. |
| Lettering → Typewriter Rain | Catch rain in a word | **Mask** pitää suuren sanan paikallaan pienempien kirjainten liikkuessa sen sisällä. Pienennä merkkikokoa, kun haluat tarkemman reunan. |

## Piirto ja rajat

- Lattice Type, Ribbon Type, Runes ja Scribble Type käyttävät samaa **Write (%)** -säädintä. Se mittaa piirretyn viivan pituutta ennen viivatyylin lisäämistä. Kynän siirrot eivät kuluta animaation aikaa. Keskeneräinen suljettu polku jää auki. Jos haluat säilyttää vetojen alkuperäisen järjestyksen viennissä, poista reittioptimointi käytöstä.
- Runes käsittelee enintään 4 096 merkkiä ja muuntaa kirjaimet suuraakkosiksi. Jos merkiltä puuttuu piirtofontin vastine, avainkarttaan tulee kysymysmerkki. **Random** jättää avainkartan tyhjäksi. Lichenin **Cracks** sisältää osan **Out**-lähdön vedoista. Niiden yhdistäminen sellaisinaan piirtää rajat kahdesti. **Rosettes** ja **Colony** jättävät halkeamalähdön tyhjäksi.
- **Laps per lane** hyväksyy 1–128 kokonaislukua väliltä −16…16. Lista toistuu. Vertaa **Fall**-arvoja 0° ja 360° animaatio pois kytkettynä. Toistossa viimeinen ruutu jää yhden askeleen päähän alusta. **Check seam** näyttää sauman ja merkitsee saman kaistan alle 0,35 mm:n merkkivälit.
- Sade käyttää maskissa solun keskipistettä, joten merkin reuna voi ulottua ääriviivan yli. Saumaan katkeavien vetojen osat tarkistetaan erikseen. Jos tarvitset tarkan rajauksen, käytä Stenciliä.
- Mittausmerkit näkyvät valitun noden esikatselussa ja jäävät pois viennistä. Ne eivät huomioi paperin imukykyä tai musteen leviämistä. Tarkista tihein kohta koevedoksella.

## Tarkistukset

- `npm run test:p3.5` vertaa seitsemää oletuspiirrosta versioon 2.224, tarkistaa toistot, saumat, maskit ja lisälähdöt sekä vertaa kymmenen projektin 240 SVG-ruutua [Chromen vientien tarkistussummiin](../learn/letterforms/browser-checks.json).
- P3.4-vertailussa 340 aiemman Help-projektin rakenne säilyi ennallaan. Transit lattice käytti päivittynyttä nodea ja sen piirros säilyi. Learnin 224 aiempaa projektitiedostoa ja 811 SVG-kuvaa olivat tavulleen samat. Chromessa verrattiin myös viiden aiemman projektin SVG-vientejä reittioptimointi pois käytöstä.
- Koko Learnin voi tarkistaa ajamalla `npm run build` ja `npm run check:learn`. Fyysistä plotteria ei käytetty testeissä.
