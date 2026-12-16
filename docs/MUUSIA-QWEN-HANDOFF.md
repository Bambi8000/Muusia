# Muusia projektin handoff Qwen 3.8 mallille

Päivitetty 21.11.2026. Omistaja ja tilaaja on Daniel, Helsinki. Keskustele Danielin kanssa suomeksi. Kirjoita sovelluksen käyttöliittymätekstit, koodin tunnisteet ja käyttöohjeiden julkaistavat tekstit englanniksi. Tämä handoff kattaa Muusian, sen lähdekoodin ja julkaisemisen sekä Viivain-plotterin, Print-kuittitulostuksen, Latun, Liikkeen ja Learn-sivuston.

**Aloita julkaistun version ajantasaisesta lähdekoodista.** `/Users/daniel/plotter-patcher` sisältää vanhan, paljon muokatun työkopion. Julkinen Muusia on 2.208; tämän kansion `src/App.jsx` on 2.131. Paikallisen kansion päälle ei saa vetää uusinta versiota eikä sen koko sisältöä julkaista uutena versiona.

## 1 Mitä tehdään

Muusia on selaimessa toimiva generatiivisen grafiikan node-editori. Generaattorit tuottavat viivoja, modifierit muuttavat niitä ja vienti muuntaa lopputuloksen kynäplotterin G-codeksi, SVG:ksi tai DXF:ksi. Parametreja voi ohjata toisilla nodeilla ja animaation freimikellolla. Sama teos voidaan piirtää fyysisenä animaationa paperille, kuvata ja koota takaisin liikkuvaksi kuvaksi.

Tavoitteena on tehdä fyysistä, kokeellista generatiivista taidetta: kynäviivoja, useita kyniä, isoja arkkikokonaisuuksia, pitkiä paperinauhoja, lämpökuittitulosteita ja myöhemmin mahdollisesti muitakin tulostuspäitä. Muusia on olemassa oleva laaja sovellus. Jatka sen nykyisiä toimintatapoja ja tee Danielin pyytämä rajattu muutos.

| Osa | Tehtävä |
| --- | --- |
| Muusia | Grafiikan node-editori, esikatselu, animaatio ja vienti. |
| Viivain | X-Carve-rungosta rakennettu Klipper-ohjattu fyysinen plotteri. |
| Print | Erillisen Raspberry Pi:n palvelu ja tulostussivu Epson TM-T88V -kuittitulostimelle. |
| Surface Composer | Suuren teospinnan sommittelu arkeille, rullille ja vapaasti sijoitettaville suikaleille sekä vienti ja tuotannon seuranta. |
| LATU | G-coden lukija, muokkain ja simulaattori sekä kuittitiedostojen esikatselu. |
| Liike | Paperille piirrettyjen tai kuittinauhalle tulostettujen animaatiofreimien kuvaus, kohdistus, säätö ja animaatiovienti. |
| Learn | Englanninkielinen julkinen opassivusto, oikeat esimerkkiprojektit, kuvakaappaukset ja viiteviennit. |

Muusian ydin toimii paikallisesti ja rakentuu yhdeksi HTML-tiedostoksi. Laitteisiin yhdistävät ominaisuudet käyttävät erillisiä paikallisia palveluja. Muusian aiempi nimi on Plotter Patcher, mikä näkyy yhä hakemistossa, npm-paketissa ja osassa sisäisiä avaimia.

## 2 Nykytila ja oikea lähtöversio

Tilanne on tarkistettu 21.11.2026 GitHubin API:sta ja lataamalla julkinen HTML. Julkaisutiedot löytyvät myös ajantasaisen lähdekoodin `docs/MUUSIA-WORKSTATE.json`- ja `docs/gif-gcode-release-checks.json`-tiedostoista.

| Asia | Arvo |
| --- | --- |
| GitHub | [Bambi8000/Muusia](https://github.com/Bambi8000/Muusia) |
| Julkinen sovellus | [Muusia](https://bambi8000.github.io/Muusia/) |
| Julkiset ohjeet | [Learn](https://bambi8000.github.io/Muusia/learn/) |
| Julkinen LATU | [LATU](https://bambi8000.github.io/Muusia/latu/) |
| Julkinen Liike | [Liike](https://bambi8000.github.io/Muusia/liike/) |
| Julkinen sovellusversio | 2.208 |
| GitHub main ja paikallinen origin/main | `38aa43d7d9980040107ca542ff65395ec9f34d1d` |
| Varsinainen 2.208 julkaisucommit | `d489b1dfd6b8a14be568a3fdb619bd8a0a6c4dbb` |
| Viimeisin main-commit | Julkaisun vahvistavat dokumentit, viesti `Record verified Muusia 2.208 GIF G-code publication [skip ci]`. |
| Vahvistettu Pages-ajo | [44505089489](https://github.com/Bambi8000/Muusia/actions/runs/44505089489), `completed / success`, yllä oleva julkaisucommit. |
| Julkisen HTML:n SHA-256 | `dd9ea39db67d3c0d529125f77562a00071ac03db9d4bbafabfe7d33738bebd18` |
| HTML:n koko tarkistuksessa | 5 634 776 tavua |
| Julkaistun lähteen nodet | 369 nodemoduulia, 371 rekisterimerkintää, joista 236 generaattoreita. |

### Paikalliset työkopiot

| Polku | Tila ja käyttö |
| --- | --- |
| `/Users/daniel/plotter-patcher` | Historiallinen päätyökopio. Haara `main`, HEAD `6f5c0dff60c65765b2ae340446eafabe339c3250`, lähteen APP_VERSION 2.131. Tarkistushetkellä 5 omaa committia ja 178 origin/mainista puuttuvaa committia sekä paljon muutoksia ja uusia tiedostoja. Säilytä työ. |
| `/private/tmp/muusia-gif-to-gcode-20261119` | Puhdas 2.208 lähde, haara `codex/gif-to-gcode`, HEAD sama kuin origin/main. Hyvä nykyisen julkaisun lukemiseen ja uuden työhaaran lähtökohdaksi. |
| `/private/tmp/muusia-remove-eyelashes-20261119` | Puhdas haara `codex/remove-eyelashes`, yksi paikallinen commit origin/mainin edellä. Käyttäjän tilaama Eyelashes-poisto on toteutettu mutta julkaisematta. |
| `/Users/daniel/.codex/worktrees/frayed-bundles/plotter-patcher` | Viivaimen Prepare-konfiguraation erillinen työhaara `codex/klipper-prepare`, HEAD `d25193b40bc0ebb8bc976629b200d1588b9aa2c6`. |
| `/Users/daniel/.codex/worktrees/pen-rack-docs/plotter-patcher` | Kynätelineen dokumentaatio ja koneen muutoksia, detached HEAD `64da2a9abe2782eda9c33ab700e611aee7b144b6`. |

`/private/tmp`-hakemistot ovat väliaikaisia ja voivat kadota. Tarkista olemassaolo. Gitin worktree-listassa on myös jo kadonneita hakemistoja, jotka on merkitty `prunable`. Vanha polku dokumentissa ei todista, että tiedostot ovat yhä siellä.

Tämän historiallisen kansion README näyttää version 2.129 ja sen WORKSTATE:n `lastPublished` version 2.201. Ajantasaisen 2.208 lähteenkin käsin kirjoitetuissa alkuluvuissa on vanhoja node- ja testimääriä. **Lue nykyinen APP_VERSION koodista ja julkaisutiedot uusimmista merkinnöistä.**

### Valmis paikallinen Eyelashes poisto

Commit `092979114720eac688b4482bcaf408ce2234737b` poistaa Silmäripsi / Eyelashes -noden kokonaan, kuusi Help-esimerkkiä, omat työkalut ja katalogiviittaukset. Daniel vahvisti, ettei vanhojen Eyelashes-projektien tukea tarvita. Yhteinen GIF-esikatselurenderöijä erotettiin tiedostoon `tools/preview-path-gallery.mjs`, joten GIF-työkalut toimivat edelleen.

Muutos on **vain paikallinen**. Julkisessa 2.208:ssa Eyelashes on edelleen mukana. Poistohaarassa APP_VERSION on edelleen 2.208, mutta määrät ovat 368 moduulia / 370 rekisterimerkintää / 235 generaattoria ja 243 Help-esimerkkiä. Testit on kirjattu tiedostoon `docs/remove-eyelashes-checks.json`. Seuraavassa sovellusjulkaisussa huomioi tämä valmis muutos ja versionnosto; älä palauta poistettua nodea vahingossa. Handoffin tekeminen ei julkaise poistoa.

## 3 Mistä tiedostot löytyvät

Alla olevat suhteelliset polut tarkoittavat **valitun ajantasaisen työkopion juurta**, esimerkiksi `/private/tmp/muusia-gif-to-gcode-20261119`. Saman polun sisältö vanhassa `/Users/daniel/plotter-patcher`-kansiossa voi olla paljon vanhempi tai erilainen.

### Sovelluksen ydin ja nodet

| Polku | Sisältö |
| --- | --- |
| `src/App.jsx` | Graafin evaluointi, node-editori, käyttöliittymä, valittu ulostulo, preview, vientien kokoaminen, animaatio, koneasetukset ja APP_VERSION. Myös engineen sidotut `group` ja `reititys`. |
| `src/main.jsx`, `src/index.css` | Reactin käynnistys ja perusulkoasu. |
| `src/defs/nodes/*.js` | Yksi ESM-moduuli per sisäänrakennettu node. Uusi tavallinen node ei edellytä App.jsx-muutosta. |
| `src/defs/index.js` | Automaattinen noderekisteri, `import.meta.glob`, tiedostonimijärjestys. |
| `src/defs/helpers.js` | Geometria, seedattu satunnaisuus, tyylit, kynät, SVG- ja fonttiapuja. |
| `src/defs/` muut moduulit | Nimenomaisiin nodeihin liittyvät jaetut laskenta-apurit. Tarkista noden importit ennen muutosta. |
| `src/examples.js` | Sovelluksen Help-esimerkkien oikeat nodegraafit. |
| `src/defs/catalog.js` | Generoitu katalogi. |
| `src/defs/node-recency-data.js` | Generoitu Latest nodes -tieto ja lähdehashit. |
| `src/catalog-browser.jsx`, `src/node-recency.js` | Katalogihaku ja uusimpien nodejen näkymä. |
| `src/muusia-guide.js`, `src/muusia-guide.jsx` | Paikallinen Guide-haku ja ohjeet. Ei kielimallipalvelua. |
| `src/machine.js` | Koneprofiilien ja koneviennin yhteisiä sopimuksia. Lue toteutus ennen profiili- tai G-code-muutosta. |
| `src/frame-export.js`, `src/direction-pass-export.js` | Animaatio- ja suuntapassiviennin apuja. |
| `src/stack-view.jsx` | Kerrosten 3D-esikatselu ja fyysisten kerrosten vienti. |
| `src/dro.jsx` | Moonrakerin vain lukuun käytettävä tilanäyttö. Ei lähetä koneelle G-codea. |
| `src/live-input.jsx`, `src/drawn-path-editor.jsx` | Elävä ohjaussyöte ja piirrettyjen polkujen muokkaus. |
| `nodes-lab/` | Kokeelliset Node ⇣ -tuontitiedostot. Eivät sisälly sovellukseen ennen bake-vaihetta. |

### Kuittitulostus ja Surface Composer

| Polku | Sisältö |
| --- | --- |
| `src/thermal-print.js` | Print-yhteys ja kuittitulostuksen selaintoiminnot. |
| `src/receipt-format.js`, `src/receipt-raster.js` | Kuittitiedoston sopimus ja bittikuvan muodostaminen. |
| `src/receipt-animation.js`, `src/receipt-ascii.js` | Animaation rekisteröidyt kuittifreimit ja natiiviteksti. |
| `src/surface-composer.jsx`, `src/surface-composer.js`, `src/surface-composer.css` | Surface Composerin editori ja geometria. |
| `src/surface-session.js`, `src/surface-layouts.js`, `src/surface-arrangements.js` | Istunnot sekä Sheets-, Roll- ja Strips-asettelut. |
| `src/surface-source.js`, `src/surface-content.js`, `src/surface-render.js` | Graafi- ja kuvasisältö, koordinaatistot ja lohkoissa rasterointi. |
| `src/surface-export.js`, `src/surface-vector-export.js` | PNG/ZIP ja vektoriviennit. |
| `src/surface-production.js`, `src/surface-print.js`, `src/surface-print-package.js` | Tuotannon eteneminen ja tulostuspaketit. |
| `src/surface-assembly.js`, `src/surface-assembly-pdf.js`, `src/surface-angles.js`, `src/surface-trim.js` | Kokoamisohjeet, PDF, kulmat ja päätyjen käsittely. |
| `print-server/server.py` | Print-palvelin ja työjono. |
| `print-server/usb_transport.py` | Jatkuva kuitattava USB-siirto; säilytä pitkien tulosteiden toimiva kuljetus. |
| `print-server/ascii_receipt.py`, `native_fonts.py`, `receipt_limits.py`, `print_package.py` | Natiivitekstit, rajat ja paketit. |
| `print-server/dashboard.html`, `dashboard.js`, `dashboard.css` | Pi:n Print-sivu. |
| `print-server/setup-pi.sh`, `muusia-print.service` | Asennus ja käyttäjän systemd-palvelu. |

### LATU ja Liike

| Polku | Sisältö |
| --- | --- |
| `latu/src/app.jsx` | LATUn pääkäyttöliittymä. |
| `latu/src/parser.js`, `model.js`, `emitter.js`, `dialect.js` | G-code, rivit säilyttävä tietomalli ja kirjoitus. |
| `latu/src/canvas-view.jsx`, `text-view.jsx`, `editor-controls.jsx`, `outline.jsx` | Visuaalinen ja tekstimuokkaus. |
| `latu/src/sim.js`, `playback-panel.jsx` | Simulaatio ja toisto. |
| `latu/src/resume.js`, `resume-panel.jsx` | Pysähtyneen piirron jatkokopion luonti valitusta kohdasta. |
| `latu/src/profile.js`, `profile-manager.jsx`, `events.js`, `events-palette.jsx` | Koneprofiilit ja tapahtumat. |
| `latu/src/receipt.js`, `receipt-preview.jsx`, `latu/tests/` | Kuittiesikatselu ja testit. |
| `liike/src/App.tsx`, `PhotosStep.tsx`, `RegistrationStep.tsx`, `AdjustStep.tsx`, `SequenceStep.tsx`, `ExportStep.tsx` | Liikkeen TypeScript/React-työvaiheet. |
| `liike/src/CameraCapture.tsx`, `ReceiptStudio.tsx`, `receipt-detection.ts` | Kuittifreimien kuvaus ja tunnistus. |
| `liike/src/detection*.ts`, `homography.ts`, `layout.ts`, `frames.ts`, `sampling.ts` | Tunnistus, perspektiivikorjaus ja freimien poiminta. |
| `liike/src/adjustments.ts`, `sharpen.ts`, `stabilization.ts` | Paperin sävyjen ja kuvien käsittely. |
| `liike/src/*worker*`, `export-*.ts`, `project*.ts` | Taustatyöt, vienti ja projektin tallennus. |
| `liike/test/` | Testit ja todelliset kuva-/SVG-vertailuaineistot. |
| `public/latu/index.html`, `public/liike/index.html` | Versionhallittavat, erikseen rakennetut alisovellukset. |

Liike-nimi on nykyinen sovellusnimi. Juuren `KELA-HANDOFF.md` ja `liike/KELA-HANDOFF.md` ovat taustamateriaalia; tarkista nykyinen toteutus ja `liike/README.md`.

### Learn ja dokumentaatio

| Polku | Sisältö |
| --- | --- |
| `learn/README.md` | Learnin ylläpito, esimerkit, oikeat kuvakaappaukset ja vientien provenance. |
| `learn/content.mjs`, `learn/build.mjs`, `learn/generate-assets.mjs`, `learn/validate.mjs` | Sisältö, rakentaminen, kuvat ja tarkistukset. |
| `learn/examples/` | Käyttäjän ladattavat `.muusia.json`-projektit ja viiteviennit. |
| `learn/assets/screenshots/` | Oikeat kuvakaappaukset ja niiden alkuperätiedot. |
| `learn/lib/export-provenance.mjs` | Rajatut lähderiippuvuudet viitevientien tarkistamiseen. |
| `learn/generated/manifest.json` | Generoitu aineistomanifesti. |
| `learn/animation/`, `learn/typography/`, `learn/murmuration/`, `learn/microbes/` | Erikoisoppaat, generaattorit ja selaimessa toimivat esimerkit. Muut oppaiden osiot näkyvät learn-hakemistossa. |
| `docs/MUUSIA-AGENTS.md` | Yhteinen työnkulku, työalueiden kirjaus ja julkaisun tarkistusjärjestys. |
| `docs/MUUSIA-WORKSTATE.json` | Työvaraukset ja uusimpien töiden tilat. Tyhjä `active` ei takaa, ettei muissa haaroissa ole valmista julkaisematonta työtä. |
| `docs/MUUSIA-HANDOFF.md` | Pitkä kehitys- ja julkaisuhistoria. Lue erityisesti loppuosa. |
| `docs/MUUSIA-NODE-API.md`, `docs/MUUSIA-NODES.md` | Nodejen tekninen sopimus ja viiteohje. |
| `docs/MUUSIA-NODES-SRC.md` | Kaikkien nodemoduulien generoitu lähdekooste. |
| `docs/MUUSIA-TAGS.json` | Katalogin ylläpidettävät tagit. |
| `docs/MUUSIA-PRINT.md`, `docs/MUUSIA-SURFACE-COMPOSER.md` | Kuittipolku ja Surface Composer. Sisältävät myös historiallisia vaiheita; käytä uusimpia rajoja. |
| `docs/MUUSIA-PLOTTER-MECH-HANDOFF.md`, `klipper/README.md` | Viivaimen mekaniikka ja koneasetukset. |
| `docs/MUUSIA-PORTRAIT-MANUAL.md`, `docs/MUUSIA-PORTRAIT-SPEC.md` | Portraitin työnkulut ja tausta. |
| `docs/*NOTICE.md` | Käytettyjen tai sovitettujen algoritmien tekijänoikeus- ja lisenssitiedot. Säilytä myös koonnissa. |
| `tools/` | Nykyiset validaattorit, lähdekoosteet, bake ja esikatselutyökalut. |
| `tools/era/` | Vanhoja kertaluonteisia muokkausskriptejä. Älä suorita niitä uudelleen rutiinina. |
| `output/`, `exports/` | Paikallisia tuotoksia ja todisteita; osa on versionhallinnan ulkopuolella. |
| `dist/` | Rakentamisen tulos. Ei lähdekoodi, eikä kuulu committiin. |

## 4 Aloita Qwenillä näin

Lue ensin tämä handoff ja ajantasaisen työkopion `docs/MUUSIA-AGENTS.md`, WORKSTATE sekä HANDOFFin viimeiset merkinnät. Lue node-työssä lisäksi NODE-API ja `nodes-lab/README.md`; Learn-työssä `learn/README.md` ja LEARN-PLAN. Vanhoissa ohjeissa esiintyvät Claude ja Astra tarkoittavat aiempia toteuttajia. Qwen jatkaa samoja lähdesopimuksia ja dokumentoi oman työnsä selvästi.

Jos Qwenillä on paikalliset työkalut, aloita vain lukevilla tarkistuksilla:

```sh
cd /Users/daniel/plotter-patcher
git status --short --branch
git rev-parse HEAD
git log -5 --oneline
git worktree list
git log -5 --oneline origin/main
```

Lue sitten oikea lähde esimerkiksi näin:

```sh
cd /private/tmp/muusia-gif-to-gcode-20261119
git status --short --branch
rg 'const APP_VERSION' src/App.jsx
cat docs/MUUSIA-AGENTS.md
cat docs/MUUSIA-WORKSTATE.json
tail -180 docs/MUUSIA-HANDOFF.md
```

Tee uusi toteutus omaan pysyvään työkopioon. Seuraavat komennot ovat malli seuraavaa tehtävää varten; valitse uusi, vapaa hakemisto ja haara ja varmista ensin verkkoyhteys sekä oikea remote:

```sh
cd /Users/daniel/plotter-patcher
git fetch origin
git worktree add -b codex/qwen-next /Users/daniel/muusia-qwen origin/main
cd /Users/daniel/muusia-qwen
npm ci
npm run dev -- --host 127.0.0.1 --port 5195
```

Kirjoitusoikeus uuteen hakemistoon riippuu Qwenin työympäristöstä. Jos oikeus kattaa vain projektikansion tai /tmp:n, käytä sille sallittua erillistä hakemistoa. `git worktree add` ei yhdistä historiallisen pääkansion muutoksia uuteen lähteeseen. Eyelashes-poiston saa mukaan erikseen tarkastamalla ja integroimalla yllä mainitun commitin, kun tehtävä sitä edellyttää.

Jos git-historia ei ole käytettävissä, pura mukana toimitettu lähde-ZIP. Sen `muusia/` on 2.208:n main-lähde commitista `38aa43d…`. ZIP ei sisällä `.git`-hakemistoa; luo myöhempää oikeaa julkaisua varten GitHubista klooni tai käytä olemassa olevaa git-työkopiota.

## 5 Arkkitehtuurin sopimukset

1. **Geometria on millimetreissä.** Tavallinen data on `{ paths: [{ pts: [[x,y], ...], closed, layer }] }`. Osassa polkuja on myös Z- tai viivanleveysmetadataa. Säilytä merkityksellinen metadata muunnoksissa.
2. **Pistejärjestys on piirtosuunta.** Reititys, siveltimen suunta ja Reverse käyttävät sitä. Älä käännä polkuja optimoinnin nimissä, kun Preserve direction on käytössä.
3. **Kynät ovat tasoja.** Kynäindeksit ovat 0–11. Käytä nykyisiä PENS-apuja, älä kovakoodaa väreistä eri semantiikkaa. SVG-kerrokset ja G-coden kynänvaihdot riippuvat tästä.
4. **Johdot ovat tyypitettyjä.** `paths`, `value`, `style`, `mesh`; käytä nykyisiä porttisopimuksia. Numeroparametrin johdotettava portti on `p:paramKey`. Uusi porttityyppi on engine-muutos.
5. **Satunnaisuus on seedattua.** Käytä `mulberry32`, `hash2` ja `noise2`. Sama projekti ja freimi tuottavat saman geometrian.
6. **Noden compute on synkroninen laskenta.** `compute(ins, params, ctx, node)` käyttää Node API:n sopimusta. Älä muuta syötteitä paikan päällä. Tiedostonluku ja muut asynkroniset valmistelut kuuluvat niitä varten oleviin callbackeihin.
7. **Samat oikeat viivat palvelevat esikatselua ja vientiä.** Pelkkä esikatselun näköinen korvike ei riitä. Varmista lopullinen SVG/G-code ja koko animaatio, jos niitä muutetaan.
8. **Älä katkaise yhdistettyä geometriaa hiljaa.** Generaattoreilla saa olla perustellut työrajat. Yhdistävän enginen aiempi 120 000 pisteen prefix-katkaisu on korjattu; älä palauta sitä.
9. **Viimeisen geometrian ja koneen tarvitsevat toiminnot kuuluvat vientiin.** Esimerkiksi arkkijako, magneettijigi ja kohdistusmerkit eivät yleensä ole tavallisen noden vastuulla.
10. **Säilytä sisäiset nodeavaimet.** Esimerkiksi `viiva`, `radat`, `arvo`, `matem`, `satunnainen`, `tyylita`, `aaltoilu` ovat tallennusmuodon tunnisteita, vaikka näkyvät nimet ovat englanniksi. Tarkoituksellinen kokonaispoisto sovitaan tehtäväkohtaisesti, kuten Eyelashes.

Projektit tallentuvat `.muusia.json`-tiedostoina; vanhoja Plotter Patcher -muotoja ladataan edelleen. Käyttäjän custom-nodejen lähteet kulkevat projektin mukana. Vakioprojektin localStorage-avain on historiallinen `plotterpatcher-default`. Koneprofiilit ja kynäasetukset voivat olla selaimen omassa tallennustilassa, joten lähde-ZIP ei siirrä käyttäjän selaintilaa.

## 6 Uuden noden toteutus

Kirjaa ennen toteutusta WORKSTATEen tehtävä, omistaja, lähtöcommit, rajatut tiedostot, tila ja tavoite. Yksi kirjoittaja muokkaa yhtä työkopiota kerrallaan. Uusi node tehdään tavallisesti näin:

1. Määritä haluttu visuaalinen tulos, syötteet, parametrit, seed ja pieni esimerkki.
2. Prototypoi `nodes-lab/<key>.plotternode.js` ja testaa oikean sovelluksen **Node ⇣** -tuonnilla. Built-in-avainta ei tuoda kilpailevana custom-nodena.
3. Toteuta `tools/validate-<key>.mjs` oikeilla helper-funktioilla. Tarkista determinismi, äärelliset koordinaatit, rakenne, kynät, olennaisten parametrien vaikutus, rajatapaukset ja noden lupaamat geometriaehdot.
4. Siirrä sisäänrakennetuksi komennolla `node tools/bake.mjs <key>`. Tarkista tiedosto ja validaattori uudelleen. Poista vanha lab-versio vasta toimivan sisäänrakennetun version varmistuksen jälkeen.
5. Lisää Help-esimerkki, ohjeteksti ja tagit. Generoi recency, katalogi ja lähdekooste niiden omilla työkaluilla. Käytä tarvittaessa työkalun olemassa olevia argumentteja.
6. Kokeile tuoreessa sovelluksessa, säädä parametreja ja vie oikeat tuotostiedostot. Varmista, etteivät oppaiden riippuvuudet muutu vahingossa.

Keskeiset generointikomennot:

```sh
node tools/make-node-recency.mjs
node tools/make-catalog.mjs
node tools/make-src-bundle.mjs
node tools/validate-examples.mjs
```

Generoidut `catalog.js`, `node-recency-data.js`, `MUUSIA-NODES-SRC.md` ja Learn-manifesti eivät ole käsin ylläpidettävää dataa. APP_VERSION nostetaan kerran lopullisen julkaisun yhteydessä nykyisestä oikeasta lähteestä.

## 7 Kehitys ja tarkistukset

Käytä `package-lock.json`-tiedostoa ja `npm ci` -asennusta. CI määrittelee Node 20:n; valitse käytössä olevien Vite-riippuvuuksien tukema riittävän uusi Node-versio ja tarkista asennuksen mahdollinen engines-ilmoitus. Vanhan READMEn Node 18 -maininta ei ole riittävä riippuvuuksien yhteensopivuustarkistus.

| Komento | Tarkoitus |
| --- | --- |
| `npm run dev` | Muusian kehityspalvelin. |
| `npm run build` | Muusian tuotantoversio ja Learnin rakentaminen. |
| `npm run check:learn` | Valmiin Learn-koonnin sisältö, linkit, aineistot ja vientien lähderiippuvuudet. |
| `npm run preview:learn` | Paikallinen valmis sivusto, oletusportti 5183. |
| `npm run dev:latu`, `npm run test:latu`, `npm run build:latu` | LATUn kehitys, testit ja erillinen single-file-koonti. |
| `npm run dev:liike`, `npm run test:liike`, `npm run check:liike`, `npm run build:liike` | Liikkeen kehitys, testit, tiukka TypeScript/lint ja koonti. |
| `node tools/validate-machine.mjs` | Koneprofiili- ja vientimuutokset. |
| `node tools/validate-examples.mjs` | Help-esimerkkien graafit. |
| `node tools/validate-gif-gcode.mjs` | Viimeisimmän GIF → plotterigeometria -noden tarkistukset. |
| `node tools/validate-gif-receipt.mjs` | GIF → kuitti -regressiot. |
| `node tools/validate-receipt-50m.mjs` | Pitkän kuitin rajat. |
| `python3 -m unittest discover -s print-server -p 'test_*.py'` | Print-palvelimen testit. |

Valitse muutoksen mukaiset kohdennetut tarkistukset ensin. Ennen sovellus-/Learn-/riippuvuus-/workflow-muutoksen committia yhteinen portti suoritetaan tässä järjestyksessä:

```sh
node tools/validate-catalog.mjs
npm run build
npm run check:learn
```

Viimeisimmän 2.208 julkaisun kirjattu näyttö: 1 604 GIF G-code -tarkistusta / 120 demofreimiä, 304 selainproben tarkistusta / 145 tuotua freimiä, 1 373 GIF Receipt -regressiotarkistusta, 249 Help-graafia sekä katalogi/build/37 914 Learn-tarkistusta. Oikeat 24 freimin SVG- ja G-code-erät vastasivat koko tuotettua geometriaa. Tämä on kyseisen julkaisun testihistoria; aja muuttunutta työtä koskevat tarkistukset itse ennen uutta julkaisua.

Learn tarkistaa valikoituja evaluointi-/vientialueita sekä niiden helper- ja nodetiedostoja. Se ei hashää koko App.jsx:ää. Jos seurattu vientikäyttäytyminen tai lähdealue muuttuu, tuota kyseinen viitevienti oikean selaimen kautta ja päivitä todelliset alkuperätiedot. Pelkkä hashin vaihtaminen tai tarkistuksen löysentäminen ei ole korjaus. Kuvakaappauksen on oltava oikeasta sovelluksesta ja oikeasta esimerkistä; vanhan kuvan metadataa muuttamalla ei synny uutta kuvakaappausta.

## 8 Julkaiseminen

Muusia julkaistaan GitHub Pagesiin. Reitti on:

`rajattu muutos → testit → versio ja dokumentit → commit → main-push → GitHub Actions → dist → Pages → julkisen tuloksen tarkistus`.

`.github/workflows/deploy.yml` käynnistyy `main`-pushista tai käsin. Se asentaa riippuvuudet, suorittaa `npm run build` ja `npm run check:learn`, lataa `dist`-hakemiston Pages-artefaktiksi ja tekee deployn. **CI ei rakenna LATUa tai Liikettä erikseen.** Niiden lähdemuutosten jälkeen rakenna vastaava alisovellus ja sisällytä päivitetty `public/latu/index.html` tai `public/liike/index.html` committiin ennen pääkoontia. Vite kopioi public-sisällön distiin.

### Julkaisun työjärjestys

1. Tarkista uusin origin/main, keskeneräiset työt ja oma lähtöcommit. Sovita muutos nykyiseen julkaistuun lähteeseen. Pidä historiallisen pääkansion vanhat ja mahdollisesti jo julkaistut muutokset erillään.
2. Jos mukaan tulee Eyelashes-poisto, integroi juuri sen tarkistettu commit. Tarkista määrät ja esimerkit sen jälkeisestä lähteestä.
3. Nosta `src/App.jsx`-tiedoston yksi `APP_VERSION`. Package.jsonin `0.0.0` ei ole Muusian näkyvä versio. Seuraava numero olisi tämän tilannekuvan perusteella 2.209, jos mitään muuta ei ole sitä ennen julkaistu.
4. Generoi tarvittavat tiedostot. Lisää HANDOFFin historiaan lopullinen käyttäytyminen, tiedostoalueet, tehdyt tarkistukset ja seuraava toimenpide. Päivitä WORKSTATE tehtävän todellista tilaa vastaavaksi.
5. Suorita kohdennetut tarkistukset ja järjestetty yhteinen portti. Tarkista oikea sovellus selaimessa ja tarvittavat viennit.
6. Tarkista `git diff` ja stagea vain tämän tehtävän tiedostot nimeltä. Älä käytä koko historialliseen kansioon kohdistuvaa `git add .` -komentoa. Älä commitoi `dist/`, node_modulesia, salaisuuksia tai tilapäisiä varmuuskopioita.
7. Kun julkaiseminen sisältyy Danielin kyseiselle työlle antamaan toimeksiantoon, vie tarkistettu julkaisucommitti mainiin. Tämä handoff-pyyntö ei itsessään ole sovellusjulkaisu.
8. Tallenna julkaistavan commitin täysi SHA. Etsi juuri sen workflow-ajo ja seuraa sitä loppuun. Pelkkä viimeisin vihreä ajo tai paikallinen build ei todista tämän muutoksen julkaisua.
9. Lataa julkinen HTML, varmista versio, vertaile sen SHA-256 testattuun `dist/index.html`-tiedostoon ja kokeile muutettua toimintoa julkisessa sovelluksessa. Tarkista myös muuttunut Learn-/LATU-/Liike-URL.
10. Kirjaa WORKSTATEen julkaisucommit, Pages-ajon ID, julkinen SHA, päivämäärä ja testauksen rajat. Valmista sen jälkeen uusi lähdesnapshot seuraavaa mallia varten.

GitHub CLI:n lukukomentoja, jos CLI on asennettu ja kirjautunut:

```sh
gh run list --repo Bambi8000/Muusia --workflow deploy.yml --commit JULKAISUCOMMIT --json databaseId,headSha,status,conclusion,url
gh run watch AJON_ID --repo Bambi8000/Muusia --exit-status
shasum -a 256 dist/index.html
```

Korvaa isot paikkamerkit oikeilla arvoilla. CDN voi palvella vanhaa sisältöä hetken; tarkista haetut tavut ja versio ennen julkaistu-väitettä. `[skip ci]` -dokumentointicommit voi olla mainin kärki, vaikka viimeisin varsinainen onnistunut deploy kuuluu sitä edeltävään sovelluscommittiin, kuten nykyisessä 2.208:ssa.

### Offline jakelu

`npm run build` tuottaa `dist/index.html`-tiedoston, jonka voi avata suoraan selaimessa ja kopioida esimerkiksi nimellä `Muusia-v2.208.html`. Koko sivuston ja alisovellusten jakaminen tarvitsee muutkin dist-tiedostot. `file://`-tilassa selainkohtainen tallennustila ja leikepöytä voivat toimia eri tavoin kuin paikallisella palvelimella.

Repo-`docs/` ei tule automaattisesti Pagesiin. Julkisesti tarvittavat aineistot sijoitetaan Learnin rakennuspolkuun tai `public/`-hakemistoon.

## 9 Viivain plotteri

Viivain perustuu Inventables X-Carven runkoon. Dokumentoitu kokoonpano on Cartesian-kinematiikka, kaksi Y-moottoria, BIGTREETECH Kraken ja Klipper sekä Raspberry Pi 4 -host. Koneessa on Z-akseli ja useita työkaluihin liittyviä makroja. Säilytä nykyinen mekaniikka ja ohjaus lähtökohtana.

Tiedostoissa esiintyvä koneen liikealue on X=793 / Y=813 mm. Paperin nollakohta vähentää käytettävissä olevaa aluetta: vanhassa dokumentissa on myös 42/20 mm nolla ja 751 × 793 mm tavoitettava alue. Myöhemmässä työssä on käsitelty X783/Y813-rajaa ja X10/Y20-paperinollaa. Älä yhdistä näitä eri vaiheiden lukuja uudeksi kalibroiduksi profiiliksi. Tarkista nykyinen tiedosto, valittu profiili ja tarvittaessa laitteen tila ennen koneelle menevää muutosta.

| Polku | Tehtävä |
| --- | --- |
| `klipper/printer.cfg` | Koneen asetusten lähde ja perusmakrot. |
| `klipper/prepare.cfg`, `klipper/canvas-check.cfg` | Paperin ja työalueen valmistelu. |
| `klipper/pen-change.cfg`, `pen-manager.cfg`, `pen-manager.html`, `pen-cal.cfg` | Kynämoduulit, hallinta ja offsetit. `pen-change.cfg` on historiallisessa pääkansiossa; se ei sisälly julkaistun 2.208:n lähdepuuhun. |
| `klipper/viivain-screen.conf`, `klipper/klipperscreen-viivain/` | Kosketusnäytön työnkulut ja paikalliset paneelit. Jälkimmäinen hakemisto on historiallisessa pääkansiossa ja erillisissä laitetöissä; se ei sisälly julkaistun 2.208:n lähdepuuhun. |
| `tools/bed-marks.mjs`, `tools/speed-ladder.mjs` | Kohdistus- ja nopeustestien G-code. |
| `docs/needle/`, `tools/validate-needle-*.py`, `tools/validate-needle-export.mjs` | Neulatilan tausta, makro- ja vientitarkistuksia; saatavuus riippuu työkopiosta. |

WORKSTATEen kirjattu 12.11. laitepäivitys: neulasyvyys 3 mm, nosto 5 mm, noston F300 mm/min, neulatila käynnistyksessä ja uudelleenkalibrointi uudelleenkäynnistyksen jälkeen. Kynät ovat manuaaliset ja tallennetut offsetit on säilytetty. Tämä on kirjattu asennustilanne, ei 21.11. tehty koneen tarkistus.

Paperin nolla, plot height, kynän offset, servo ja bed-Z eivät ole sama asia. G-code-jatkokopion on säilytettävä valitun koneen startup-/homing-semanttiikka; LATUn `resume.js` ja testit sisältävät tätä koskevat ehdot. Älä käynnistä laitetta tai asenna Klipper-konfiguraatiota pelkän sovelluskäännöksen osana.

## 10 Print ja kuittitulostin

Print toimii erillisellä Raspberry Pi 3:lla ja Epson TM-T88V:llä. Se on eri laite kuin Viivaimen Klipper-host. Todellisia kuvia, tekstiä, leikkauksia ja pitkiä nauhoja on tulostettu; historiallisen pääkansion alkuvaiheen "ei vielä kytketty" -ohje on vanhentunut.

Nykyinen dokumentoitu yhteys:

```sh
ssh -N -L 8633:127.0.0.1:8631 print@print.local
```

Avaa [Print paikallisesti](http://127.0.0.1:8633/). Palvelin kuuntelee Pi:n loopback-osoitteessa portissa 8631; Macin portti on 8633, koska 8631 on ollut toisen ohjelman käytössä. Nykyinen työnkulku ei käytä tulostustokenia. Vanhan työkopion `ssh viivain`, paikallinen 8631 ja token-ohje eivät kuvaa tätä Print-asennusta.

Pi:n ohjelma on `/home/print/muusia-print/`, ympäristöasetukset `/home/print/.config/muusia-print.env` ja käyttäjäpalvelu `muusia-print.service`. USB-laite on dokumentoidusti `/dev/usb/lp0`. Paikallinen koodi ei automaattisesti ole sama kuin Pi:lle asennettu koodi. Asennuksessa tarvitaan koko palvelun moduulit ja dashboard-aineistot; älä korvaa toimivaa palvelinta vanhan pääkansion yhdellä `server.py`-tiedostolla.

Keskeiset nykyiset sopimukset:

- Kuva on 512 pisteen levyinen pakattu 1-bittinen rasteri. `.muusia-receipt.json` ja `.escpos` ovat kuittimuotoja, eivät G-codea.
- Tavallinen kuittivienti sovittaa canvasin leveyden 512 pisteeseen. Canvasin nimellinen mm-mitta ei yksin takaa fyysistä 1:1-mittaa.
- Surface Composer käyttää laitekohtaisesti mitattua 400 pisteen / 56,6 mm X/Y-skaalaa, noin 7,067 pistettä/mm. Turvallisten sarakkeiden 1…499 sivumarginaaleiksi on vahvistettu 4,6 mm. Paperin tarkka kokonaisleveys on yhä arvio.
- Päivitetyn tavallisen rasteri- ja suikalereitin raja on 353 357 riviä eli noin 50 m. Vanhojen dokumenttien 4 096 ja 65 535 riviä kuvaavat aiempia vaiheita; Print-sivun omissa kuva-/tekstieditoreissa on edelleen erillisiä pienempiä rajoja.
- `/api/jobs` on tavallinen jono. `/api/strip-capabilities` ja `/api/strip-jobs` palvelevat pitkää yhtä suikaletta; se edellyttää tyhjää aktiivijonoa ja pysäytettyä Clock-tilaa.
- Receipt ASCII käyttää omia `/api/ascii-jobs`, `/api/ascii-bin` ja `/api/ascii-preview` -reittejä. Thermal Text ja natiivifontit säilytetään rasterin rinnalla niitä tukevissa reiteissä.
- USB käyttää kuitattavaa jatkuvaa siirtoa. Aiemmat vaakasaumat korjattiin; noin 44,7 m tulostui käyttäjän vahvistamana hyvänä paperin loppumiseen asti. Täyttä 50 m:ä ja sen loppuleikkausta ei vahvistettu fyysisesti.
- Työn `done` kuvaa palvelun siirron päättymistä, ei käyttäjän hyväksymää paperin laatua. Rullan jäljellä olevat metrit ja jäähtyminen eivät tule automaattisesti tulostimelta.

Palvelimen kuivatesti käyttää `MUUSIA_PRINT_OUTPUT_FILE`-asetusta. `setup-pi.sh` käynnistää/asentaa palvelua ja muuttaa Pi:n asetuksia; se ei ole tavallinen paikallinen tarkistus. Handoffissa ei avattu SSH-yhteyttä, lähetetty tulosteita tai muutettu kumpaakaan Pi:tä.

## 11 Viimeisimmät ominaisuudet ja seuraava työ

2.208 toi **GIF to G-code** -generaattorin Text & Image -ryhmään. Se tuo kaikki GIF-freimit, tuottaa oikeita suljettuja ääriviivoja ja aukkoja, hatch/crosshatch-viivoitusta tai fyysisiä stipple-ympyröitä ja vie ne nykyisillä koneprofiileilla. Drawing, Contours ja Shading ovat erillisiä ulostuloja. Viisi 24 freimin Help-esimerkkiä on mukana. Tallennettu projekti säilyttää tuodun RGB-aineiston ja animaation freimimäärän.

2.207 toi **GIF to Receipt** -noden ja yhden jatkuvan numeroidun kuittinauhan viennin. `Receipt strip × N` yhdistää täydet rekisteröidyt freimit ilman välisyöttöä tai välileikkauksia; loppuleikkaus on valittava. Thermal Text hylätään tässä jatkuvassa reitissä, jos sitä ei voida säilyttää.

Muita viimeaikaisia alueita ovat Scanner, rajattu Voronoi ja Differential Growth aukkoineen, Portraitin string art, Double Pendulum Full disc/Bounce sekä tekstin, kuvien ja kankaiden nodeja. Etsi niiden lopullinen tila ajantasaisen HANDOFFin lopusta ja nodejen lähteistä.

Danielin 20.11. keskustelussa **Suunnittele vaihdettavat tulostuspäät** tutkittiin Muusia × Viivain -laajennusta. Kiinnostavat vaihtoehdot ovat HP45/TIJ, Paintress/piezo ja neulamatriisi sekä myöhemmin muita kokeellisia päitä. Tavoite on yhdistää nykyinen XY-alusta, vaihdettavat työkalut, rasteri ja kynäviivat sekä print–scan–print. Tämä on konseptointi- ja tutkimusvaihe, ei toteutettu inkjet-ohjain.

Seuraava tutkimus lähtee todellisesta saatavuudesta, ajurielektroniikasta, pään kiinnityksestä ja tulostuksen sijaintisynkronoinnista. Tarkista hankinta- ja firmwaretilanne uudelleen ennen suunnittelupäätöstä. Aiemman keskustelun HP45-, Paintress- ja neulamatriisiarviot eivät ole laitevalinta tai hankintalupa. Pelkkä Moonrakerin DRO ei tarjoa tulostuspään reaaliaikaista pisara-ajoitusta.

Tässä handoff-pyynnössä ei tilattu uutta nodea tai laiteasennusta. Käytännön jatko on Danielin seuraava rajattu tehtävä. Valmis Eyelashes-poisto odottaa mahdollista julkaisutoimeksiantoa. Vanhoja bed origin-, kellolähdekoodi- ja KlipperScreen-ulkoasutöitä ei pidä avata uudelleen: WORKSTATEssa on Danielin 17.11. vahvistus niiden valmistumisesta.

## 12 Handoff paketin käyttö ja päivitys

Tämän handoffin pysyvä paikallinen tiedosto on `/Users/daniel/plotter-patcher/docs/MUUSIA-QWEN-HANDOFF.md`.

Samassa luovutuksessa tehty ZIP sisältää julkaistun 2.208:n koko versionhallittavan lähdepuun `muusia/`-hakemistossa, tämän handoffin, lyhyen Qwen-aloitusviestin, lähdetiedostojen SHA-256-manifestin, paikallisten työhaarojen kartan ja julkaisemattoman Eyelashes-poiston erillisen patchin. Patch ei ole valmiiksi sovellettu julkaistuun lähdepuuhun. Historiallisesta pääkansiosta mukana on tilaraportti, ei kaikkien sen muuttuneiden tai uusien tiedostojen varmuuskopio.

Lähdepuu ei sisällä `.git`-historiaa, node_modulesia, sivuston `dist`-koontia, selaimen tallennustilaa tai koneiden nykyisiä live-asetuksia. Versionhallittavat alisovellusten HTML:t, opaskuvat ja testiaineistot kuuluvat lähteeseen. Koko lähdettä ei tarvitse liittää yhtenä viestinä mallin kontekstiin: aloita aloitusviestistä ja tästä tiedostosta ja lue tehtävän mukaiset tiedostot.

Projektin olemassa oleva `tools/project-files.sh /absoluuttinen/ulkoinen/hakemisto` tuottaa litteän malliprojektisnapshotin ja `MUUSIA-SOURCE-SNAPSHOT.json`-manifestin. Aja se aina oikeasta ajantasaisesta työkopiosta. Se sisällyttää ylimmän tason sovellusmoduulit ja nodekoosteen, mutta ei ole koko repon tai kaikkien alisovellusten varmuuskopio. Komento valmistelee tiedostot paikallisesti; se ei lataa niitä Qwenille tai mihinkään keskusteluun.

Kun Qwen toimittaa muutoksen ilman paikallisia työkaluja, sen on annettava lähtöcommit, muuttuneet polut, täydet tiedostot tai täsmällinen patch, haluttu käyttäytyminen sekä oikeasti tehdyt ja vielä tarvittavat tarkistukset. Integroija vertaa toimitusta nykyiseen lähteeseen ennen soveltamista. Älä korvaa uusinta App.jsx:ää vanhan snapshotin koko tiedostolla.

## 13 Tämän handoffin tarkistukset

21.11.2026 tarkistettiin paikallinen git-tila, työpuut, ajantasainen 2.208 lähde, julkaisemattoman Eyelashes-poiston commit ja sen dokumentit sekä GitHubin main-SHA, Pages-ajon onnistuminen ja julkisen HTML:n täydellinen SHA-256. Julkiset tavut täsmäävät aiemmin testatun 2.208 julkaisun tallennettuun hashiin.

Luovutuspaketin lähdetiedostot tarkistetaan manifestin ja git-commitin sisältöä vasten. Tässä dokumentointityössä ei rakennettu sovellusta uudelleen, ajettu uudelleen aiempien julkaisujen testisarjoja, tehty uutta committia/pushia tai asennettu laitteita. Sovelluksen lähteeseen ei tehdä tämän handoffin vuoksi toimintamuutoksia.
