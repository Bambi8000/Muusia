# Muusia 2.232 · Arkki, kynän jälki ja ajoaika

17.12.2026 · Nodeauditoinnin V2 kohdat 24–27 · [Harjoitusten selaintestit](../learn/paper/browser-checks.json) · [Vientivertailut](p4.5-checks.json) · [Esimerkkikattavuus](node-example-coverage.json)

**Fyysiset kokeet ovat avoinna.** Servo, Bed Z, Needle Z ja kynänvaihto odottavat laitekoetta. Viivan leveyttä, kuivumista, kohdistusta tai toteutuneita ajoaikoja ei mitattu tässä vaiheessa. Ohjelmalliset testit eivät anna koneelle käyttöhyväksyntää.

## Kokeile ilman laitetta

Avaa **Help → Paper and timing** tai sama osio Learnissa. Avaa valitun noden **Plot check**. Ensimmäiset kuusi harjoitusta käyttävät tavallista kynäprofiilia. Arviot alla on laskettu oletusservolla ilman reittioptimointia tai käyttäjän lisäämää odotusaikaa.

| Harjoitus | Mitä tarkistaa |
|---|---|
| Keep a deliberate bleed | 76 keskilinjan pistettä ylittää oikean reunan enintään 2 mm. Kun viivan leveys on 0,3 mm, muste ulottuu 2,15 mm yli. Kokeile 3 mm leikkausvaraa. |
| Measure a fine stroke | Keskiviivan pituus on 0,4 mm. Sitä leveämpi mitattu jälki nostaa lyhyiden vetojen lukumäärän nollasta yhteen. |
| Trace a line twice | Paluu kulkee 60 mm edellisen viivan päällä. Valitse Mergessä Pen change per input ja vertaa saman kynän päällekkäisyyttä. |
| Check a short route | 100 mm veto. Arvio 10,478 s sisältää siirtymän, odotukset ja paluun. |
| Count the lifts | 40 viivaa. Arvio 309,287 s. Kokeile reittioptimointia ja vertaa siirtymää. |
| Budget two pen passes | Yksi kynänvaihto ja neljä huoltotaukoa. Lisää 15 s vaihtoon ja 5 s jokaiseen taukoon. Arvio kasvaa 35 s. |
| Read a stationary operation | 80 paikallaan tehtävää Z-operaatiota. Tarkista esikatselussa, että niitä käsitellään neulanpistoina. |

## Arkin reuna ja koneen työalue

**Sheet** tarkastaa tämän ruudun lähdepolkujen keskilinjat. **Ink footprint** lisää puoli viivan leveyttä kummallekin puolelle. Luvut kertovat pisteiden määrän ja suurimman ylityksen kultakin reunalta. Yksi kulmapiste voi ylittää kaksi reunaa. Pisteiden määrä riippuu näytteenotosta.

**Allowed bleed** tallentuu nodelle ja sallii tarkoituksellisen ylityksen paperilla. **Machine XY** vertaa keskilinjoja työalueeseen origon ja Y-käännön jälkeen. Leikkausvara ei muuta koneen rajoja. G-koodin omat vientitarkastukset koskevat myös tiedostoon tulevia alku- ja loppuliikkeitä. Ulkoisessa SVG-työnkulussa koneen rajoja ja ajoaikaa ei päätellä.

Kun ylitys on liian suuri, **Add Move / Scale** lisää siirron, jos kuva mahtuu arkille nykyisessä koossa. **Add Crop** rajaa leveimmän kynän mukaan. Molemmat lisäävät uuden noden valitun lähdön perään. Alkuperäinen säilyy. Tarkista muut animaatioruudut erikseen. Korjausta ei tarjota suojatuille työvaiheille, kuten neulanpistoille tai huoltotauoiksi ajoitetuille poluille.

[Oletuskokeessa](../tools/validate-p45.mjs) arkki on 297 × 210 mm ja työalue 300 × 220 mm. Viisi ylitystä toistuvat yhteensä 185 pisteessä.

| Node | Pisteitä arkin ulkopuolella | Suurin ylitys reunoittain |
|---|---:|---|
| Zigzag | 91 | yläreuna 6,4 mm |
| Copy to Points | 69 | vasen 67,5 mm ja oikea 45,5 mm |
| Loom | 22 | vasen 1,275 mm |
| Symmetry | 2 | ylä- ja alareuna kumpikin 15,794 mm |
| Explosion | 1 | vasen 27,984 mm |

## Kynän leveys ja päällekkäisyys

**Test Card** tai **CMYK Registration → Pen measurements → Measured line width** hyväksyy 0,01–20 mm. Tyhjä arvo käyttää 0,3 mm vertailuleveyttä. Mittaus tallentuu tämän selaimen kynäpaikkaan. Tarkista se, jos kynä, materiaali tai kone vaihtuu. **Minimum gap** on erillinen viivojen välimitan asetus.

Lyhyen vedon koko pituus alittaa viivan leveyden. Paikallaan tehty piste, paikallaan tehty Z-operaatio ja liikkuvan viivan sisällä toistuva XY ilmoitetaan erikseen. Tarkistus säilyttää geometrian. **Same-pen retracing** laskee saman kynäpaikan suorien, samalla suoralla kulkevien osien ylimääräisen piirron myös vastakkaiseen suuntaan. Risteyksestä tai vierekkäisten leveiden viivojen musteen leviämisestä ei kerry pituutta. Tarkistus käsittelee enintään 100 000 nollasta poikkeavaa osaväliä ja näyttää silloin alarajan. Reunat tarkistetaan koko piirroksesta.

## Ajoaika ja tauot

**Full drawing** arvioi valitun lähdön koko ruudun tavallisesta kynän tai neulan G-koodista. Mukana ovat piirto, siirtymät, Z-liike, asettumisviiveet, huolto ja paluun tunnetut liikkeet. Kynänvaihdon ja huoltotauon odotusajat annetaan sekunteina tapahtumaa kohden. Oletusarvo 0 jättää manuaalisen odotuksen pois. Arvojen muutos vaikuttaa arvioon. G-kooditiedoston otsikon vanha, pelkkiin XY-matkoihin perustuva karkea arvio voi olla eri suuruinen.

Lähtöoletus on koneen XY-nolla ja valmiiksi nostettu työkalu. Arvio jättää pois kiihtyvyyden, kotiutuksen, työkalun kierron ja makrojen keston. Mukautetut loppukomennot voivat jäädä osittain laskennan ulkopuolelle. Arvio ei kata erillisiä leima- ja sivellinsuunnitelmia, koepalan rajausta tai paloiteltua vientiä. Yli 250 000 lähdepisteen työssä aika-arvio ohitetaan.

Kaksi korjausta voi muuttaa uusia G-kooditiedostoja, kun tauot ovat käytössä.

- **Travel Stop → Split long strokes** laskee myös katkaistun vedon loppuosan seuraavaan väliin. [P4.1:n Echo-kokeessa](MUUSIA-P4.1.md) 6 105 mm tuottaa 500 mm välein 12 taukoa sekä reititettynä että ilman optimointia. Aiemmat tulokset olivat 9 ja 8.
- Koneprofiilin **Maintenance** laskee nyt myös tavalliset suorat osuudet. Huolto tehdään vasta ennen seuraavaa vetoa. Tarkista uuden tiedoston taukomerkit, jos käytät huoltoasetuksia.

## Myöhemmin tehtävät mittaukset

1. Avaa **Machine Setup → Physical tests**. Tarkista oikea profiili ja kynäpaikka. Oletustila on **Untested**. Kirjaa todellinen tulos vasta kokeen jälkeen valinnalla **Record a physical test**. Merkitse päivämäärä, materiaali, testipiirros, kynäpaikka, tulos ja havainto. Kirjaa kynänvaihto erikseen.
2. Käytä ajoajan mittaukseen **Plot check → Record actual duration**. Valitse lyhyt reitti, pitkä reitti, tiheät nostot tai useampi kynä. Tallenna toteutuneet sekunnit ja käytetty arvio samalle työlle. Virhe on arvio miinus toteuma. Prosentti lasketaan toteutuneesta ajasta. Positiivinen virhe merkitsee yliarviota.
3. Tallenna projekti tai vie laiteprofiili. Havainnon mukana säilyvät asetukset ja kynän tunnistetiedot. Muuttuneet asetukset tai kynän nimi tai väri erottavat vanhan tuloksen nykyisestä. Palautettu profiili voi sisältää aiempia käyttäjän kirjauksia. Tarkista laite ja materiaali ennen tulosten soveltamista. Kirjaukset eivät ohjaa konetta eivätkä muuta animaatioviennin laiteasetusten tarkistetta.

| Laitekoe | Tila | Avoin mittaus |
|---|---|---|
| Servo | Kokeilematta | nosto, kosketus ja viive |
| Bed Z | Kokeilematta | nostokorkeus, kosketus ja jälki |
| Needle Z | Kokeilematta | syvyys ja palautuminen |
| Kynänvaihto | Kokeilematta | kohdistus, kuivuminen ja vaihdon kesto |
| Lyhyt ja pitkä reitti | Mittaamatta | toteutunut aika ja arviointivirhe kummallekin |

## Ohjelmallinen tarkistus

Aja `npm run test:p4.5`, `npm run build` ja `npm run check:learn`. [Selainkoe](../tools/validate-p45-browser.cjs) tarvitsee Chromen ja playwright-core-paketin. Se käyttää väliaikaisia istuntoja, estää verkkopyynnöt ja testaa lomakkeita keinotekoisilla arvoilla. [Vientivertailussa](p4.5-checks.json) on 91 aiempaa vientiä. Vertailu kattaa SVG-tiedostot, ZIP-jäsenten sisällöt ja järjestyksen, 252 animaatioruutua sekä 30 G-kooditiedoston XY-liikkeet.
