# Muusia 2.228 · Tarkista piirros ennen vientiä

17.12.2026 · Nodeauditoinnin V2 kohdat 1–10 · [Testit](../tools/validate-p4.mjs) · [Vanhat vertailuviennit](p4.1-checks.json) · [Uusien esimerkkien selainvertailut](../learn/reliability/browser-checks.json)

Avaa **Help → Plot checks** ja valitse esimerkki. Samat seitsemän muokattavaa projektia löytyvät Learnin etusivulta ja Tutorials-sivulta kohdasta **Plot checks**. Jokaisessa projektissa on 24 ruutua. Harjoitukset onnistuvat ilman Klipperiä tai plotteria.

## Mitä kortin viesti tarkoittaa?

| Ilmoitus | Tulkinta | Seuraava vaihe |
|---|---|---|
| Empty | Käsiteltävää piirrosta ei ole. Tyhjä ruutu voi olla tarkoituksellinen. | Tarkista kytkentä ja ruutunumero. Line Drape piirtää ilman lähdettä suoran kentän. |
| Reduced | Kokonainen tulos mahtuu rajaan harvemmilla näytteillä tai pienemmällä yksityiskohtien määrällä. L-Systemissä käytössä on viimeinen kokonainen sukupolvi. | Vertaa pyyntöä, rajaa ja toteumaa. Tarkista lähikuvassa kaaret ja tiheät reunat. Vienti on mahdollinen. |
| Incomplete | Työ jäisi kesken. Myös siitä riippuvan haaran vienti estyy. | Muuta ilmoitettua asetusta tai jaa syöte pienemmäksi. Yritä uudelleen, kun ilmoitus poistuu. |
| Skipped | Colour Neighbours ohitti analyysin ja säilytti lähdekynät. Ristiriitojen määrä on tuntematon. | Vähennä alueita tai kärkiä. Tyhjä Conflicts ei takaa toimivaa värijakoa. |

Nämä tilat koskevat tässä vaiheessa päivitettyjä laskentoja. Rajat ovat ohjelman työmäärärajoja. Kynän leveys, paperin koko ja koneen liikealue tarkistetaan erikseen.

## Seitsemän harjoitusta

| Help-esimerkki | Kokeile | Tarkista |
|---|---|---|
| Bend a two-pen weave | Seuraa toista Gridiä Brush Z:n kautta Mergeen. Vaihda Smoothin tilaa. | Vain pystysuorilta lähdeviivoilta periytyy paine. SVG näyttää muodon. Tarkista Z-liikkeet Bed Z -profiilin G-koodiesikatselusta. |
| Count pauses across echoes | Siirrä Travel Stop ennen Echoa ja sen jälkeen. Käytä samaa reititysasetusta kummassakin. | Kaikki kopiot noudattavat samaa huoltoväliä. Kynänvaihto aloittaa kertymän uudelleen. |
| Read a moving grid | Nosta molemmat viivamäärät 60:een. Aseta marginaali 0, Resolution 0,5 mm ja Scannerin Speed 6 tilassa Smooth. | Laskenta kertoo näyterajan ylityksestä. Palauta Speed arvoon 1 ja viivamäärät 14:ään. |
| Keep every piece | Poista Gutterin avainruudut, aseta väliksi 2 mm, Gridin määriksi 60 ja 60 sekä Cut stepiksi 0,3 mm. | Katso puuttuvien polkujen määrä. Nosta Cut step 1,2 mm:iin ja varmista myös alin pala. |
| Follow the last ring | Aseta 12 vaakaviivaa ja Ring gap 0,3 mm. Vertaa viimeistä ruutua ennen ja jälkeen. | Jokaisen ryppään ulkokehä pysyy mukana. Sisärenkaita voidaan jättää pois kokonaisina. |
| Find the last complete generation | Aseta Iterations arvoon 8 ja katso ruutua 9. | Raportissa näkyvät viimeinen valmis sukupolvi ja merkkiraja. |
| Check neighbouring colours | Vaihda Colored ja Conflicts -lähtöjen välillä. Kokeile Adaptive Gridissä arvoja Min cell 2 mm, Max cell 12 mm, Detail 100 % ja Influence radius 240 mm. | Tarkista analyysin tila. Suurenna vähimmäissolua, kunnes väritys toimii taas. |

## Vertailu auditin virhetapauksiin

**Päivitys 2.232.** [P4.5](MUUSIA-P4.5.md) korjasi katkaistun vedon loppuosan laskennan. Alla olevan Travel Stop → Echo -kokeen nykyinen tulos on 12 taukoa molemmilla reitityksillä. Taulukossa näkyvät alkuperäiset P4.1-tulokset.

Vientikokeissa käytettiin [testeissä määriteltyjä asetuksia](../tools/validate-p4.mjs) ja 297 × 210 mm:n arkkia. Learn-esimerkkien arkki on 210 × 160 mm, joten niiden taukojen lukumäärä voi erota alla olevasta.

| Koe | Ennen | Nyt |
|---|---|---|
| Grid ja Brush Z → Merge → Wind | 6 Z-riviä 1 833 piirtoliikkeessä | 1 221 Z-riviä, sama määrä kuin Mergessä |
| Sama syöte → Smooth, Relax | 6 Z-riviä 3 264 piirtoliikkeessä | 1 632 Z-riviä, kaikki kuusi syvyyspolkua kokonaisia |
| Travel Stop → Echo | 0 taukoa ilman optimointia, 1 reititettynä | 8 ja 9, sama G-koodi kuin käänteisessä nodejärjestyksessä |
| Rect Collage, 60 + 60 viivaa | 356 polkua ilman rajailmoitusta | Vienti estyy. 221 polkua 577:stä jäisi pois, pyyntö on 199 437 pistettä ja raja 120 000. |
| Snarled Line, 40 säiettä ja pituus 3 000 | 32 säiettä | 40 säiettä, 66 680 pistettä |
| Zen Garden, 4 piikkiä, väli 0,8 mm | Suurin Y 59,8 mm | Suurin Y 197,8 mm, 930 viivaa |
| Radial Burst, 594 × 420 mm, väli 1 mm | 475 sädettä | 1 165 sädettä, 64 966 pistettä |
| Ripple Chain, 60 vaakariviä | Suurin X 30 mm, pistekatto ylittyi | Suurin X 302 mm, 114 996 pistettä. Koe ylittää edelleen arkin, joten pienennä sädettä tai suurenna marginaalia ennen piirtoa. |
| L-System, F → kymmenen F:ää | Generation 6/6 vaikka laajennus pysähtyi | Generation 5/6 ja 200 000 merkin raja |

Scannerin lähdepolkuraja on 12 000, Path Bendin ja Marblingin 20 000 sekä Line Drapen 30 000. Kullakin lähdepisteraja on 120 000. Colour Neighbours tarkistaa enintään 2 200 aluetta ja 50 000 kärkeä. Esimerkkisyötteet löytyvät [P4.1:n rajakokeista](../tools/validate-p4.mjs).

## Vientisuoja ja testaus

[Tuloksen tarkistus](../src/export-check.js) tehdään valitulle lähdölle ennen vientiä. Alkuperäisen leima-, neula- tai sivellintyön voi säilyttää omassa haarassaan. Jos piirrosta pitää muuttaa, tee geometriamuutos ennen työvaihetta ja muodosta suunnitelma uudelleen. Tulosta alkuperäinen kuittiteksti kuittina tai valitse Receipt ASCII -nodesta vektorilähtö. Lisää Thermal Text vasta geometrian jälkeen.

- `npm run test:p4.1` tarkistaa syvyyden, tauot, työrajat, sivuhaarat, toissijaisen portin ja harjoituksissa muutettavat asetukset.
- `npm run build` ja `npm run check:learn` rakentavat oppaan ja vertaavat myös kaikkien seitsemän uuden projektin kaikkia SVG-ruutuja Chrome-vienteihin. Vertailu on tehty reittioptimointi pois päältä.
- Vanhojen 382 Help-esimerkin ja 266 Learn-tiedoston avauskokeessa ensimmäisen lähdön polkumäärät vastasivat auditointia. Tyhjä aloituspohja, kuvalähteitä tarvitsevat esimerkit, kasvuanimaatiot ja tekstikuitit tarkistettiin erikseen.
- Selaimessa tarkistettiin myös, että keskeneräinen Rect Collage → Crop ei tuota ladattavaa tiedostoa toisenkaan portin kautta. Vanhoissa vertailuvienneissä tarkistettiin muun muassa 252 SVG-ruutua, Stackin kynäkohtaiset tiedostot sekä 30 G-koodiviennin XY-liikkeet.

Testit tehtiin ilman laiteyhteyttä. Kynän fyysistä painetta, taukojen toimeenpanoa, kynänvaihtoa tai paperijälkeä ei mitattu.
