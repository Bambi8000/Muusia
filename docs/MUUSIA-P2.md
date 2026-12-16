# Muusia 2.220 · P2:n tarkistusopas

[Alkuperäinen auditointi](MUUSIA-NODE-AUDIT.md) · [P1](MUUSIA-P1.md) · [P2-testit](../tools/validate-p2.mjs) · [Vientivertailu](p2-checks.json)

Auditin TOP 30:n kohdat 18–30 käsittelevät laskentaa, vientiä ja toistettavuutta. Nykyisessä versiossa on 374 tiedostonodea. Alkuperäisen auditin 180 P2-nodesta 174 sai valittavan toiminnon tai mittarin. Kuudessa muutos on osa kelloa, tallennusta, kuvankäsittelyä, typografiaa tai kynäasetuksia. Mukana on lisäksi sisäinen Group.

Nodekohtainen luettelo kertoo, mikä osa kunkin kortin ehdotuksista on käytössä. Kaikkia auditissa ideoituja lisätiloja ei ole toteutettu. Esimerkiksi Fourier ei vielä anna apuympyröitä omasta lähdöstä eikä Portrait jatka keskeytettyä lankakuvan laskentaa. Osa tarkistuksista käyttää usealle nodelle yhteistä geometriatietoa.

## Testitulokset 16.12.2026

Tuotantokoonti, 36 tarkistusajoa ja Learnin 37 933 tarkistusta menivät läpi. Voit tarkistaa P2:n erikseen komennolla `npm run test:p2`. Selaimessa kokeiltiin myös tallennusta, lähtöportin vaihtoa, reseptin avaamista, avainruutuja, kynämittauksia ja taustalaskennan keskeyttämistä sekä uudelleenkäynnistystä.

Seitsemän animaation kaikki 252 ruutua vastasivat vertailuversiota `f71699f`. XY-liikkeet säilyivät [30 G-koodiviennissä ilman reittioptimointia](p2-checks.json) sekä [Type Studion erillisessä vertailussa](type-studio/capture.json). Testit tehtiin ilman laiteyhteyttä. Kynänvaihto, kohdistus ja jäljen laatu on vielä tarkistettava fyysisellä plotterilla.

## Kokeile ensin

1. Avaa vanha projekti kopioksi. Valitse node ja katso esikatselun alapuolelle. Valintaruutu ottaa käyttöön kyseisen noden lisätoiminnon. Asetukset, valittu lähtö ja avainruudut tallentuvat projektiin. Aiempi Muusia-versio voi jättää ne huomiotta.
2. Valitse **Animate a parameter → Add keyframes**. Valitse säädin ja kaksi arvoa. End päättyy jälkimmäiseen arvoon, Loop palaa pehmeästi alkuun, Saw toistaa nousevan tai laskevan rampin ja Hold vaihtaa arvoa puolivälissä. Johdotettu arvo ohittaa avainruudut. Poista ohjaus painikkeella **Remove keyframes**.
3. Valitse **Frame** ja tarkista viimeinen ruutu. Aika t saavuttaa arvon 1, kun ruutuja on vähintään kaksi. Jaksollinen lähtö saavuttaa lähtövaiheensa seuraavan kierroksen alussa. Vertaa vaiheita 0, N−1 ja N sekä aallon arvojen eroa. Pariton määrä Bang-pulsseja jättää Togglen päälle ennen kierroksen vaihtoa.
4. Valitse **Controller** ja paina Record. Pidä node valittuna. Näytteet otetaan 170 ms välein. Finish päättää oton aikaisin. Replay lukee tallennetut lähtöarvot ruutuindeksillä ja toistaa lyhyen oton alusta. Laitetta ei tarvita avattaessa. Vaihda kanava-asettelua vasta toiston poistamisen jälkeen.
5. Valitse Type Studiossa **Open editable recipe**. Oikealle syntyy kopio, jossa on erikseen käsittely ja sijoittelu sekä soveltuvissa resepteissä kirjaimisto. Muokkaa vaiheita tai lisää niiden väliin polkumuunnos. Alkuperäisen noden lähtevät johdot säilyvät. Avaa ulkoisesti sidottu resepti ennen ryhmittelyä.
6. Valitse Test Cardin kynäversiossa **Pen measurements** ja **Compare tone, gap and registration**. Mittaa kortilta itse arvot ja tallenna ne kynäpaikkaan. CMYK Registration käyttää samoja mittauksia. Valitse seuraavassa työssä **Plot check** ja ota halutut korjaukset käyttöön. Kohdistus vähentää havaitun virheen. Mittaukset säilyvät selaimessa ja käytetty kohdistus kopioituu projektiin. Älä korjaa samaa virhettä toistamiseen myöhemmässä nodessa.

## Mitä yhteisissä kohdissa muuttui

| TOP | Käyttäjälle näkyvä tulos | Tarkistus ja rajaus |
|---|---|---|
| 18–19 | Sarjavienti ja ruutukeräys laskevat tarvittavan haaran. Ryhmän lähtöportit ja nimet säilyvät. | Tason johdot ja sidokset indeksoidaan yhden laskentapyynnön ajaksi. Esikatselussa avoimet kortit lasketaan edelleen. Ryhmän sisäinen ruutukeräys käyttää ulkosidosten senhetkisiä arvoja. |
| 20 | Travel Sort ja vienti käyttävät samaa lähimmän polun hakua. | Yli 3 000 polun lohko säilyttää järjestyksensä. Lukitukset ja erilliset työsuunnitelmat rajoittavat reititystä. |
| 21 | Plot check erittelee kynittäin nostot, lyhyet jäljet, pisimmän vedon, piirto- ja siirtymämatkan sekä ajan. | Koko piirroksen laskelma alkaa origosta. Aika sisältää syötöt ja kynän asettumisviiveet. Kiihdytys, huolto, kynänvaihdot ja paluu jäävät pois. Lyhyen jäljen vertailuraja on mitattu minimiväli tai 0,3 mm. |
| 22–23 | Koonti tarkistaa rekisterin ja korttiohjeet. | `npm run test:p2` tarkistaa lisäksi tyhjät, avoimet, suljetut, monikynäiset ja syvyystiedon sisältävät ketjut sekä vanhan ryhmämuodon. |
| 24–25 | Frame erottaa päättyvän ajan ja toistuvan vaiheen. Controller tallentaa otot. | Kynäjaon manifestissa on lähtöportti ja alkuperäiset nollasta alkavat ruutuindeksit. Tiedostonimet säilyttävät vanhan numeroinnin. |
| 26 | Raskaan esikatselun voi perua ja käynnistää uudelleen. Uusi säätö korvaa vanhan pyynnön. | Taustalaskenta on käytössä valituilla raskailla sisäänrakennetuilla nodeilla. Ladatut omat nodet, selaimet ilman Worker-tukea ja lopullinen sarjavienti käyttävät pääsäiettä. |
| 27–28 | Trace Image ja Image käyttävät samaa ääriviivalaskentaa. Kolme STL-lukijaa käyttää samaa tarkistusta. | Vanhan Trace Imagen pienin solukoko on 0,5 mm ja Imagen 0,8 mm. Mesh Slice -koe kattaa nykyiset 11 verkkolähtöä. Tarkistus ei takaa vesitiivistä pintaa. |
| 29–30 | Type Studio avaa reseptiketjut ja Test Card yhdistyy kynäpaikkoihin. | Kymmenen reseptin polut verrataan yhdistelmänodeen. Mittaukset syötetään käsin. Peittävyys on vertailuarvo. |

## Nodekohtaiset valinnat

Lisätoiminnot ovat oletuksena pois päältä. Avainruutujen ehdotukset perustuvat [auditissa kokeiltuihin arvoihin](../src/defs/motion-ranges.js). Jotkin moodit tarvitsevat sopivan syötteen. Esimerkiksi Jitterin päätylukitus vaikuttaa avoimiin viivoihin. Tyhjien solujen peittoarvio perustuu näytteistettyihin viivoihin. Se ei mittaa fyysistä mustepinta-alaa.

| Node | Valinta tai toteutettu työnkulku |
|---|---|
| [ADSR](MUUSIA-NODE-AUDIT.md#node-adsr) | Curved release |
| [Value](MUUSIA-NODE-AUDIT.md#node-arvo) | Named range |
| [Controller](MUUSIA-NODE-AUDIT.md#node-ctrl) | Record / Replay |
| [Frame](MUUSIA-NODE-AUDIT.md#node-frame) | Phase, Cycles, Bang delay |
| [LFO](MUUSIA-NODE-AUDIT.md#node-lfo) | Clock-locked cycles |
| [Random](MUUSIA-NODE-AUDIT.md#node-satunnainen) | Hold until next pulse |
| [Shaper](MUUSIA-NODE-AUDIT.md#node-shaper) | Custom linear curve |
| [Steps](MUUSIA-NODE-AUDIT.md#node-steps) | Weighted steps |
| [Array](MUUSIA-NODE-AUDIT.md#node-array) | Centre copies & show bounds |
| [Card Sheet](MUUSIA-NODE-AUDIT.md#node-cardsheet) | Show reverse side through sheet |
| [Copy to Points](MUUSIA-NODE-AUDIT.md#node-copypoints) | Shift motif anchor |
| [Diff Pens](MUUSIA-NODE-AUDIT.md#node-diffpens) | Ignore seam & orientation |
| [Frame Split](MUUSIA-NODE-AUDIT.md#node-frame_split) | Split by estimated time |
| [Mini Canvas](MUUSIA-NODE-AUDIT.md#node-minicanvas) | Try rotated cells |
| [Morph Layers](MUUSIA-NODE-AUDIT.md#node-morphlayers) | Single layer by phase |
| [Negative Space](MUUSIA-NODE-AUDIT.md#node-negspace) | Coverage & untouched cells |
| [Ray](MUUSIA-NODE-AUDIT.md#node-raydrape) | Last hit |
| [Sheets](MUUSIA-NODE-AUDIT.md#node-sheets) | Named sheet sequence |
| [Stencil](MUUSIA-NODE-AUDIT.md#node-stencil) | Show closed islands |
| [Wind Tunnel](MUUSIA-NODE-AUDIT.md#node-windtunnel) | Check page boundary |
| [Zine](MUUSIA-NODE-AUDIT.md#node-zine) | Preview opposite side |
| [Cull](MUUSIA-NODE-AUDIT.md#node-cull) | Length-weighted sample |
| [Fade Out](MUUSIA-NODE-AUDIT.md#node-fadeout) | Separate fade exponents |
| [Pen Cycle](MUUSIA-NODE-AUDIT.md#node-pencycle) | Pen slot sequence / mapping |
| [Set Pen](MUUSIA-NODE-AUDIT.md#node-setpen) | Pen slot sequence / mapping |
| [Bridges](MUUSIA-NODE-AUDIT.md#node-bridges) | Endpoint connectivity |
| [Offset](MUUSIA-NODE-AUDIT.md#node-offset) | Compare with source |
| [Reverse](MUUSIA-NODE-AUDIT.md#node-reverse) | Lock closed starts & show direction |
| [Shuffle Seams](MUUSIA-NODE-AUDIT.md#node-seams) | Avoid initial arc |
| [Smooth](MUUSIA-NODE-AUDIT.md#node-smooth) | Compare with source |
| [Trim/Extend](MUUSIA-NODE-AUDIT.md#node-trimext) | Exact independent ends |
| [Chop](MUUSIA-NODE-AUDIT.md#node-chop) | Equal arc-length pieces |
| [Eraser](MUUSIA-NODE-AUDIT.md#node-eraser) | Compare with source |
| [Explosion](MUUSIA-NODE-AUDIT.md#node-explosion) | Check page boundary |
| [Round Canvas](MUUSIA-NODE-AUDIT.md#node-roundcanvas) | Inner cutout |
| [Align](MUUSIA-NODE-AUDIT.md#node-align) | Align each pen |
| [Rotate](MUUSIA-NODE-AUDIT.md#node-kierto) | Reach final angle |
| [Mirror](MUUSIA-NODE-AUDIT.md#node-mirror8) | Remove duplicate strokes |
| [Skew](MUUSIA-NODE-AUDIT.md#node-skew) | Area-preserving shear |
| [Symmetry](MUUSIA-NODE-AUDIT.md#node-symmetry) | Remove duplicate strokes |
| [Empty Fill](MUUSIA-NODE-AUDIT.md#node-empty_fill) | Coverage & untouched cells |
| [Mosaic](MUUSIA-NODE-AUDIT.md#node-mosaic) | Show closed islands |
| [Pattern Fill](MUUSIA-NODE-AUDIT.md#node-patternfill) | Minimum stroke length |
| [Ray Fill](MUUSIA-NODE-AUDIT.md#node-rayfill) | Coverage & untouched cells |
| [Shade](MUUSIA-NODE-AUDIT.md#node-shade) | Isolate pen layer |
| [Coil](MUUSIA-NODE-AUDIT.md#node-coil) | Inspect segment spacing |
| [End Caps](MUUSIA-NODE-AUDIT.md#node-endcaps) | Inspect segment spacing |
| [Outline](MUUSIA-NODE-AUDIT.md#node-outline) | Inspect segment spacing |
| [Stamp](MUUSIA-NODE-AUDIT.md#node-stamp) | Relative motif spacing |
| [Wave](MUUSIA-NODE-AUDIT.md#node-aaltoilu) | Whole waves around closed paths |
| [Bitcrush](MUUSIA-NODE-AUDIT.md#node-bitcrush) | Grid origin |
| [Cage Warp](MUUSIA-NODE-AUDIT.md#node-cagewarp) | Inspect segment spacing |
| [Displace by Image](MUUSIA-NODE-AUDIT.md#node-displaceimg) | Gradient displacement |
| [Echo](MUUSIA-NODE-AUDIT.md#node-echo) | Thin later echoes |
| [Fold](MUUSIA-NODE-AUDIT.md#node-fold) | Inspect segment spacing |
| [Fourier](MUUSIA-NODE-AUDIT.md#node-fourier) | Inspect segment spacing |
| [Fray](MUUSIA-NODE-AUDIT.md#node-fray) | Limit host arc |
| [Granulate](MUUSIA-NODE-AUDIT.md#node-granulate) | Minimum stroke length |
| [Hand Drawn](MUUSIA-NODE-AUDIT.md#node-handdrawn) | Independent handwriting per pen |
| [2D to 3D](MUUSIA-NODE-AUDIT.md#node-inflate3d) | Mesh / drawing resolution |
| [Ink Relief](MUUSIA-NODE-AUDIT.md#node-ink_relief) | Hotspot count |
| [Jitter](MUUSIA-NODE-AUDIT.md#node-jitter) | Pin open endpoints |
| [Kaleidoscope](MUUSIA-NODE-AUDIT.md#node-kaleidoscope) | Join nearby endpoints |
| [Lens](MUUSIA-NODE-AUDIT.md#node-lens) | Elliptical field |
| [SDF Contours](MUUSIA-NODE-AUDIT.md#node-sdfcontours) | Inspect segment spacing |
| [Stretch](MUUSIA-NODE-AUDIT.md#node-stretch) | Inspect segment spacing |
| [Tile Shuffle](MUUSIA-NODE-AUDIT.md#node-tileshuffle) | Show closed islands |
| [To Polar](MUUSIA-NODE-AUDIT.md#node-topolar) | Join nearby endpoints |
| [3D View](MUUSIA-NODE-AUDIT.md#node-view3d) | Camera orbit |
| [Warp](MUUSIA-NODE-AUDIT.md#node-warp) | Guard crossed corners |
| [Wind](MUUSIA-NODE-AUDIT.md#node-wind) | Travelling gust |
| [Zigzag Path](MUUSIA-NODE-AUDIT.md#node-zigzag_path) | Minimum stroke length |
| [ASCII Art](MUUSIA-NODE-AUDIT.md#node-asciiart) | Order symbols by stroke length |
| [Braille](MUUSIA-NODE-AUDIT.md#node-braille) | Centre / puncture guides |
| [Cross Stitch](MUUSIA-NODE-AUDIT.md#node-crossstitch) | Centre / puncture guides |
| [Glyph Halftone](MUUSIA-NODE-AUDIT.md#node-glyphtone) | Per-stroke ink check |
| [Text](MUUSIA-NODE-AUDIT.md#node-hersheytext) | Join nearby endpoints |
| [Image Rasterise](MUUSIA-NODE-AUDIT.md#node-image_rasterise) | Screen angle check |
| [Image Underlay](MUUSIA-NODE-AUDIT.md#node-image_underlay) | Corner residuals |
| [Lettering](MUUSIA-NODE-AUDIT.md#node-lettering) | Per-stroke ink check |
| [Numerals](MUUSIA-NODE-AUDIT.md#node-numerals) | Per-stroke ink check |
| [Point Cloud](MUUSIA-NODE-AUDIT.md#node-pointcloud) | Depth window |
| [Portrait](MUUSIA-NODE-AUDIT.md#node-portrait) | Coverage & untouched cells |
| [Primitive Image](MUUSIA-NODE-AUDIT.md#node-primitive_image) | Coverage & untouched cells |
| [Signature](MUUSIA-NODE-AUDIT.md#node-signature) | Number from frame |
| [Sound Line](MUUSIA-NODE-AUDIT.md#node-soundline) | Snap start to nearby zero crossing |
| [Stipple](MUUSIA-NODE-AUDIT.md#node-stipple) | Coverage & untouched cells |
| [Stitch Type](MUUSIA-NODE-AUDIT.md#node-stitchtype) | Centre / puncture guides |
| [Text on Path](MUUSIA-NODE-AUDIT.md#node-textpath) | Per-stroke ink check |
| [Trace Image](MUUSIA-NODE-AUDIT.md#node-traceimg) | Yhteinen ääriviivalaskenta ja kuvan koko |
| [Type Studio](MUUSIA-NODE-AUDIT.md#node-type_studio) | Open editable recipe |
| [BG Fill](MUUSIA-NODE-AUDIT.md#node-bg_fill) | Coverage & untouched cells |
| [Circle Packing](MUUSIA-NODE-AUDIT.md#node-circpack) | Order radius limits |
| [Color Mesh](MUUSIA-NODE-AUDIT.md#node-color_mesh) | Isolate pen layer |
| [Conformal Grid](MUUSIA-NODE-AUDIT.md#node-conformal) | Break long edges |
| [Delaunay](MUUSIA-NODE-AUDIT.md#node-delaunay) | Break long edges |
| [Gravity](MUUSIA-NODE-AUDIT.md#node-gravity) | Stop after ink budget |
| [Gyroid](MUUSIA-NODE-AUDIT.md#node-gyroid) | Browse section by path |
| [Hyperbolic Truchet Maze](MUUSIA-NODE-AUDIT.md#node-hyperbolic_truchet) | Minimum stroke length |
| [Julia](MUUSIA-NODE-AUDIT.md#node-julia) | Closed c orbit |
| [Knot Tube](MUUSIA-NODE-AUDIT.md#node-knottube) | Alternate pens per strand |
| [Kolam](MUUSIA-NODE-AUDIT.md#node-kolam) | Progressive strokes |
| [Lissajous](MUUSIA-NODE-AUDIT.md#node-lissajous) | Shortest integer period |
| [Knot](MUUSIA-NODE-AUDIT.md#node-mathknot) | Alternate pens per strand |
| [Mesh](MUUSIA-NODE-AUDIT.md#node-mesh) | Cell-local jitter |
| [Millimeter Paper](MUUSIA-NODE-AUDIT.md#node-mm_paper) | Shift zero |
| [Moire Disc](MUUSIA-NODE-AUDIT.md#node-moire_disc) | Second disc |
| [Parallel Lines](MUUSIA-NODE-AUDIT.md#node-parallel_lines) | Join nearby endpoints |
| [Perforated Mesh](MUUSIA-NODE-AUDIT.md#node-perfmesh) | Inspect segment spacing |
| [Phyllotaxis](MUUSIA-NODE-AUDIT.md#node-phyllo) | Progressive strokes |
| [Pleat](MUUSIA-NODE-AUDIT.md#node-pleat) | Progressive strokes |
| [Polka Dots](MUUSIA-NODE-AUDIT.md#node-polkadots) | Measure closed contours |
| [Tracks](MUUSIA-NODE-AUDIT.md#node-radat) | Measure closed contours |
| [Ribbon](MUUSIA-NODE-AUDIT.md#node-ribbon) | Check page boundary |
| [Spirograph](MUUSIA-NODE-AUDIT.md#node-spiro) | Shortest integer period |
| [Superformula](MUUSIA-NODE-AUDIT.md#node-superformula) | Measure closed contours |
| [Sweep 3D](MUUSIA-NODE-AUDIT.md#node-sweep3d) | Mesh / drawing resolution |
| [Truchet](MUUSIA-NODE-AUDIT.md#node-truchet) | Endpoint connectivity |
| [Truchet Multiscale](MUUSIA-NODE-AUDIT.md#node-truchet_multi) | Alternate pens per strand |
| [Turtle](MUUSIA-NODE-AUDIT.md#node-turtle) | Step through commands |
| [Voronoi](MUUSIA-NODE-AUDIT.md#node-voronoi) | Small cell filter |
| [Wave Hatch](MUUSIA-NODE-AUDIT.md#node-wave_hatch) | Depth-dependent drift |
| [Chronophoto](MUUSIA-NODE-AUDIT.md#node-chrono) | Anchor at canvas point |
| [CMYK Registration](MUUSIA-NODE-AUDIT.md#node-cmyk_registration) | Pen measurements |
| [Contour Field](MUUSIA-NODE-AUDIT.md#node-contour_field) | Measure closed contours |
| [Conway](MUUSIA-NODE-AUDIT.md#node-conway) | Life rule |
| [Data Chart](MUUSIA-NODE-AUDIT.md#node-datachart) | Input and output counts |
| [Double Pendulum](MUUSIA-NODE-AUDIT.md#node-double_pendulum) | Stop after ink budget |
| [Halftone](MUUSIA-NODE-AUDIT.md#node-halftone) | Coverage & untouched cells |
| [Harmonograph](MUUSIA-NODE-AUDIT.md#node-harmonograph) | Damping half-life |
| [Ruler](MUUSIA-NODE-AUDIT.md#node-ruler) | Shift zero |
| [Slide Rule](MUUSIA-NODE-AUDIT.md#node-sliderule) | Reference offset |
| [Video Test Card](MUUSIA-NODE-AUDIT.md#node-videotest) | Frame identifier |
| [Aggregate](MUUSIA-NODE-AUDIT.md#node-aggregate) | Anchor at canvas point |
| [Blob Mesh](MUUSIA-NODE-AUDIT.md#node-blobmesh) | Camera orbit |
| [Circuit](MUUSIA-NODE-AUDIT.md#node-circuit) | Progressive strokes |
| [Diagram](MUUSIA-NODE-AUDIT.md#node-diagram) | Endpoint connectivity |
| [Drape](MUUSIA-NODE-AUDIT.md#node-drape) | Anchor at canvas point |
| [Flow Traces](MUUSIA-NODE-AUDIT.md#node-flow_traces) | Progressive strokes |
| [Lathe](MUUSIA-NODE-AUDIT.md#node-lathe) | Browse section by path |
| [Map Import](MUUSIA-NODE-AUDIT.md#node-map_import) | Input and output counts |
| [Mesh Slice](MUUSIA-NODE-AUDIT.md#node-meshslice) | Open edge check |
| [Network](MUUSIA-NODE-AUDIT.md#node-network) | Endpoint connectivity |
| [PCB Tracks](MUUSIA-NODE-AUDIT.md#node-pcbtracks) | Endpoint connectivity |
| [Perspective Hall](MUUSIA-NODE-AUDIT.md#node-persp_hall) | Anchor at canvas point |
| [Reg Marks](MUUSIA-NODE-AUDIT.md#node-regmarks) | Repeat on all pens |
| [Single Marker](MUUSIA-NODE-AUDIT.md#node-singlemarker) | Relative second mark |
| [3D Spikes](MUUSIA-NODE-AUDIT.md#node-spikes3d) | Camera orbit |
| [Test Card](MUUSIA-NODE-AUDIT.md#node-testcard) | Pen measurements |
| [Woven Ribbon](MUUSIA-NODE-AUDIT.md#node-woven_ribbon) | Minimum stroke length |
| [Arc Mounds](MUUSIA-NODE-AUDIT.md#node-arc_mounds) | Check page boundary |
| [Cracked Paint](MUUSIA-NODE-AUDIT.md#node-cracked_paint) | Small cell filter |
| [Differential Growth](MUUSIA-NODE-AUDIT.md#node-diffgrowth) | Compare previous growth step |
| [Fabric](MUUSIA-NODE-AUDIT.md#node-fabric) | Depth-dependent drift |
| [Flow Field](MUUSIA-NODE-AUDIT.md#node-flow) | Stop after ink budget |
| [Follow Lines](MUUSIA-NODE-AUDIT.md#node-followlines) | Depth-dependent drift |
| [Growth](MUUSIA-NODE-AUDIT.md#node-growth) | Compare previous growth step |
| [Hair Web](MUUSIA-NODE-AUDIT.md#node-hairweb) | Minimum stroke length |
| [Contours](MUUSIA-NODE-AUDIT.md#node-interference) | Depth-dependent drift |
| [Metaballs](MUUSIA-NODE-AUDIT.md#node-metaballs) | Orbit attraction centres |
| [Moving Lines](MUUSIA-NODE-AUDIT.md#node-moving_lines) | Depth-dependent drift |
| [Orbit Scribble](MUUSIA-NODE-AUDIT.md#node-orbit_scribble) | Stop after ink budget |
| [Organic Rings](MUUSIA-NODE-AUDIT.md#node-organicrings) | Minimum stroke length |
| [Sand Painting](MUUSIA-NODE-AUDIT.md#node-sand_painting) | Depth-dependent drift |
| [Smoke Mesh](MUUSIA-NODE-AUDIT.md#node-smoke_mesh) | Browse section by path |
| [Belt Drive](MUUSIA-NODE-AUDIT.md#node-belt) | Show closed islands |
| [Cycloid Machine](MUUSIA-NODE-AUDIT.md#node-cycloidm) | Break long edges |
| [Pendulum](MUUSIA-NODE-AUDIT.md#node-pendulum) | Lock arm ratios |
| [Caustics](MUUSIA-NODE-AUDIT.md#node-caustics) | Minimum stroke length |
| [Coral](MUUSIA-NODE-AUDIT.md#node-coral) | Compare previous growth step |
| [Iris](MUUSIA-NODE-AUDIT.md#node-iris) | Pupil pulse |
| [Mountains](MUUSIA-NODE-AUDIT.md#node-mountains) | Depth-dependent drift |
| [River](MUUSIA-NODE-AUDIT.md#node-river) | Isolate pen layer |
| [Shan Shui Landscape](MUUSIA-NODE-AUDIT.md#node-shan_shui) | Isolate pen layer |
| [Water](MUUSIA-NODE-AUDIT.md#node-water) | Depth-dependent drift |
| [Avatar 3D](MUUSIA-NODE-AUDIT.md#node-avatar3d) | Pose A → B keyframes |
| [Murmuration](MUUSIA-NODE-AUDIT.md#node-murmuration) | Flock timeline |
| [Polyhedron Studio](MUUSIA-NODE-AUDIT.md#node-polystudio) | Mesh / drawing resolution |
| [Solids](MUUSIA-NODE-AUDIT.md#node-solids) | Mesh / drawing resolution |
| [Starfield](MUUSIA-NODE-AUDIT.md#node-starfield) | Minimum link brightness |
