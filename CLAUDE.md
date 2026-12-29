# PawVale

Hunde-Spiel im Browser (three.js r160), die kleine Schwester von DreamVale (Repo Eierklau). Besitzerin: Nisi. Sprache: Deutsch, locker, kurz, ehrlich.
Live (sobald GitHub Pages an ist): https://denisimu94-art.github.io/PawVale/
Das Repo ist die Quelle, die Seite „Hunde-Wohnzimmer“ auf claude.ai ist alt.

Diese Datei wird bei jedem Start geladen und kostet Limit: kurz halten (unter 20.000 Zeichen).

## Regeln
1. **Nichts überschreiben.** Erst `git pull`, nur auf dem aktuellen `main` bauen. Nie `push --force`.
2. **IMMER erst Bilder, dann fragen, dann erst pushen.** Ein früheres OK gilt nicht für Neues.
3. **Schlank bauen:** neue Räume, Figuren und Tiere immer in der schlanksten Version, die genauso aussieht.
4. **Sparsam arbeiten:** `figur/`, `hund/`, `stoffe/` und `sounds/` sind Binärdaten, Bilder und Töne, nie als Text lesen. Sonst greppen und Ausschnitte lesen.

## Spielidee (Nisi, 24.12.)
- Man kauft sich einen Hund (viele Rassen, verschiedene Stats).
- Kümmern: Wasser, Futter, Baden, Bürsten, Kuscheln, Spielen.
- Trainieren: Hindernisparcours, Tricks. Dann Wettkämpfe, die Geld bringen.
- Vom Geld: Klamotten für den Avatar, Accessoires für die Hunde, Deko fürs Zuhause.
- Der Avatar aus DreamVale muss rein. Anfangs langweilige Haare und Klamotten, schöne muss man sich verdienen.
- Pokale muss man sich verdienen (Regal im Schlafzimmer startet leer).
- **Nichts zu leicht** (Nisi, 28.12.): Das Spiel soll eine Herausforderung sein und lange Spaß machen. Bei allem, was etwas einbringt (Bindung, Laune, Münzen, Tricks, Pokale), gleich Grenzen einbauen, damit man es nicht durch Wiederholen oder Danebensitzen voll bekommt, und ausrechnen, wie viele Tage es dauert.
- Mechaniken: `docs/plan.md` (zuerst lesen) und `docs/spezifikation.md` (Nisis Gemini-Prompt, nur die Abschnitte des Pakets).

## Stil
Gemütlich und cute: rund, weich, warmes Holz, Pfirsich, Salbei, Leinen, wie Nisis Wohnzimmerbild (27.12.). Stoff muss wie Stoff aussehen, Holz wie Holz. Räume nicht vollstellen: Deko und mehr Spielzeug soll man später kaufen.
Hund: Labrador-Welpe, gebaut aus Nisis Zielbildern (27.12.). Aussehen nicht ohne Wunsch ändern.
Avatar: Mädchen mit braunem Bob, Hoodie, Jeans, gebaut aus Nisis Zielbildern (27. und 28.12.). Hände sind Knubbel mit Daumen, Haare matt mit runden Spitzen, die Augen liegen auf einer flachen Partie. Sie winkt nicht (Nisi will es nicht). Aussehen nicht ohne Wunsch ändern.
App-Icon: Nisis eigenes Bild (27.12.), nicht ohne Wunsch ändern.

Knöpfe im Bild (Nisi, 28.12.): cremefarbener Kreis, ein schlichtes braunes SVG-Symbol (`--tinte`, 32er Raster), keine Emojis, Name nur als `aria-label`. Was noch nicht geht, ist blass (`bald`).

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Seite, Münzen (`#muenzen`), Pinsel-Modus (`#pinsel`, `#lager`), Pfoten-Menü (`#pfoten`), Hund-Menü (`#hundmenu`), Napf-Menü (`#napfmenu`), Katalog (`#laden`), Spielzeug-Menü (`#kiste`), importmap |
| `stand.js` | Spielstand: Haushalt und Hunde getrennt, Sicherungsdatei, was passiert, während die App zu war (`vergeht`) |
| `pfote.js` | Münzanzeige und Pfoten-Menü: Zustände, Rufen, Sichern, Einspielen |
| `waren.js`, `laden.js` | Waren mit Preis, Wirkung und Symbol, Vorrat, Kaufen · Katalog (Shop) und Napf-Menü |
| `napf.js` | was in den Näpfen liegt, Füllen mit Schaufel, Dose, Topf, Krug |
| `leckerli.js` | Leckerli einstecken und geben, Fleck, Wischmopp, Zzz |
| `spiel.js`, `blick.js` | Renderer, Steuerung, Antippen, Kamera, Türwechsel · Kamera weicht beim Ansehen Möbeln aus (`koerper`, `hoch`) |
| `bau.js` | Formen und Oberflächen (`MAT`), Relief, `weben()` für eigene Muster, `zeit` |
| `stoffe/` | Bilder für Holz, Leinen, Teppichflor, Korb, Putz, Paneel; gemalt von `tools/stoffe.py` |
| `moebel.js` | alle Stücke: `lage`, Anstoßen (`frei`, `zu`), Wegekarte, Hundeplätze, Antippen, was wohin passt (`passt`, `naechste`) |
| `pinsel.js`, `foto.js` | Umstellen und Lager; kleine Bilder fürs Lager |
| `werk.js` | `werk()` baut die Hülle (Wände, Fenster, Durchgänge, Boden), darunter die Helfer für Möbel, die in die Gruppe `G` bauen |
| `garten.js` | Blick aus Fenstern und Durchgängen, Garten rund ums Haus (`draussen()`) |
| `licht.js`, `lichter.js` | weiches Raumlicht (beim Laden berechnet, steckt in den Eckfarben), Sonne |
| `raum.js`, `bad.js`, `kueche.js`, `schlaf.js` | je Zimmer die Hülle und `STUECKE` (Möbel) |
| `hund.js`, `hund/` | Welpe: Netz, Fellbild, Knochen, Haltungen (`HALTUNG`), Bewegung |
| `aktion.js` | Eigenleben: jedes Verhalten ist ein `function*` in `T`, `wahl()` entscheidet nach `lust` |
| `streicheln.js` | Streicheln in der Ego-Ansicht: Zonen, Abneigungen, Finger, Herzen, `haltung()` |
| `baden.js`, `buersten.js`, `ego.js` | Baden: Ablauf, Schwamm, Brause · Bürsten · Finger und Blick in der Ego-Ansicht |
| `fell.js` | Fell Stelle für Stelle (Schaum, nass, sauber, gebürstet), Blasen, Tropfen, Staub; gemalt in `hund.js` |
| `wanne.js` | Badewanne: Wasser, Strahl, Schaum, Ente, Stöpsel |
| `stuhl.js` | Stuhl am Tisch: zurückziehen, setzen, aufstehen, wieder heranschieben |
| `radio.js` | Radio: Songs (`SONGS`), Menü, Lautstärke je Zimmer, Noten |
| `sounds/` | alle Töne: drei Radio-Songs von Nisi, später Hunde-Laute (`hund_….mp3`) |
| `spielzeug.js` | Spielzeug, Kiste, Werfen, Wegräumen |
| `figur.js`, `figur/` | Avatar (Mädchen): Netz, Bilder, Knochen, Bewegung |
| `manifest.webmanifest`, `icon/` | App auf dem Home-Bildschirm |
| `tools/` | Prüfen und Bilder; `tools/welpe/` baut den Hund aus Bildern (siehe `LIES_MICH.md` dort), `tools/maedchen/` ebenso den Avatar |

## Stolperfallen
- **Möbel (Paket 3, Nisi: nichts hat einen festen Platz außer Türen, Fenstern, Haustür):** Jedes Stück ist ein Eintrag in `STUECKE` seines Zimmers und baut sich um den eigenen Ursprung, vorne ist +z. Alle Felder stehen oben in `moebel.js`. **Nie wieder feste Zimmerkoordinaten im Spielcode:** `moebel.alle.radio`, `moebel.ortVon(s)`, `moebel.bei(z,s)`, `z.punkt(x,z,such)` (nächste freie, erreichbare Stelle), `z.plaetze`, `z.tipp`. Neues Möbel = neuer Eintrag.
- Nach jedem Umstellen: `moebel.setze(s)`, `moebel.ordne(z)` (Hindernisse, Plätze, Teppichhöhen, Wegekarte), `neuesLicht(z)` (im Hintergrund). Was sich bewegt (Spielzeug, Kistendeckel), braucht `userData.backen=false`, sonst wird es dunkel eingebrannt.
- Abgelehnt wird: auf anderen Möbeln, vor Türen, wenn eine Tür oder die Näpfe nicht mehr erreichbar wären. Näpfe dürfen nicht ins Lager (`bleibt`).
- Gespeichert wird in `haus.zimmer.moebel` nur, was nicht am Anfangsplatz (`start`) steht. IDs in `STUECKE` darum nie umbenennen.
- Raum-Builder gibt zurück: `{...W, fest, spawn, spawns?, tueren:[{x,z,n,nach}]}`, `fest` sind Hundeplätze, die zum Zimmer gehören (Fenster, Sonne). `n` zeigt durch die Tür nach draußen. Ein Spawn gibt mit `sw` nur die Blickrichtung vor: Zoom und Neigung bleiben beim Türwechsel, wie Nisi sie eingestellt hat (28.12.). Neuer Raum → in `BAUER` (`spiel.js`).
- Erst alle `fenster()` und `tuer()` aufrufen, dann `W.schliessen()`: das mauert die Wände um die Öffnungen.
- **Haustür** (`haustuer()` in `werk.js`, Rückwand Wohnzimmer): nie weglassen, Nisi braucht sie für draußen. Gibt im Moment nur eine Meldung (`spiel.js`).
- `plaetze` sagt dem Hund, was es im Zimmer gibt (`sofa`, `bett`, `koerbchen`, `teppich`, `sonne`, `fenster`, `fressen`, `trinken`). `seite` 1/-1: wohin beim Schlafen der Bauch zeigt. Im Stück stehen sie in dessen eigenen Koordinaten, `moebel.js` rechnet sie um und sucht ein freies `vor`.
- Fressen/Trinken: Haltung `frisst` (`hund.js`), `nah` und Napfgröße (`kueche.js`) gehören zusammen, sonst steckt die Schnauze in der Napfwand.
- Holzboden ist y=0, Teppiche liegen höher (`z.hoeheBei(x,z)`, kleine auf großen), `untergrund()` (`aktion.js`) stellt jede Pfote einzeln auf die richtige Höhe. `HUND.y` bleibt 0.022 = „unten“. Der Hund ist im Spiel 1,5-fach (`GR`).
- Laufen/Anstoßen geht nur über `koerper` (gedrehte Kästen und Kreise). Der Hund läuft nur, wo die Wegekarte frei ist (`weg()`).
- `teil()` wird erst bei `fertig()` verschmolzen; jedes eigene `Mesh` kostet einen Draw Call. Eigene Netze mit `netz()` anlegen, sonst fehlt ihnen das weiche Licht.
- Der Blick durch die Tür (`durchblick`) ist gemalt, der Hund darin ist echt (`zeige()` in `aktion.js`). `renderOrder`: Zimmer 0, Garten 0.5, Türblick 1, Hund und Spielzeug im Maul 2.
- Farben aus `HOLZ…` bekommen automatisch Maserung.
- Wände werfen keine Schatten; größere Räume als ±6,6 × ±6,2 passen nicht in die Schattenkamera.
- **Avatar-Haltungen:** `figur.animiere(dt,tempo,richtung,{haelt,haltung:'sitzt'|'liegt',sitz,knie,schlaf})`. `sitz` = Höhe der Sitz- oder Liegefläche in Metern, `knie` 1 = Beine hängen über die Kante, 0 = ausgestreckt. Sie muss vorn an der Kante sitzen, sonst hängen die Beine nicht. Geprüfte Stellen (`tipp.sitze`): Sofa z 0.33, `sitz` 0.51; Bett x ∓0.40, z 0.25, `sitz` 0.60 (Kopf auf dem Kissen der freien Seite). **Sie setzt sich auf alles, was zum Sitzen da ist** (Nisi, 28.12.): Sofa, Sessel, Stühle, Klodeckel, Bett. Neues Sitzmöbel braucht `tipp` mit `sitze`; Stühle mit Lehne zusätzlich `ziehen:{b,y,z,vorn}` (Maße der Lehne): Steht vorne der Tisch, zieht sie ihn erst zurück (`stuhl.js`). Hocker und Bänke ohne Lehne: `offen:<halbe Breite>`, dann setzt sie sich von der Seite. Der Test probiert jedes davon von selbst aus. `greif` in `animiere` legt Hände an einen Weltpunkt, `rueck` lässt sie rückwärts gehen. Hoodie, Hose, Schuhe, Haut und Haare sind eigene Gruppen mit eigenem Bild (zum Tauschen).
- **Ins Bett** (Nisi, 28.12.: nie direkt hinwerfen): `kante` in `tipp.sitze` ist der Platz auf der Bettkante. Steht das Bett an der Wand, steigt sie auf der anderen Seite ein. Der Ablauf `hin` in `spiel.js` gibt `setzen` und `legen` (0..1) an `figur.animiere`: hinsetzen, kurz sitzen, Beine hoch, zurücklehnen. Aufstehen läuft rückwärts.
- **Schlafzimmer am Anfang** hat Nisi so bestimmt (28.12.), die Plätze stehen als `start` in `schlaf.js`: nicht ohne Wunsch ändern.
- **Ansehen** hört nur mit „Zurück“ auf (Nisi, 29.12.): solange `schaut()` gilt, dreht jeder Finger, antippbar ist nur der Hund, und geht er aus dem Zimmer, geht sie mit.
- **Sie schaut den Hund an**, wenn er näher als 2 m ist und nicht hinter ihr: `schau` in `spiel.js` ist der Punkt zwischen seinen Augen. In `figur.animiere` dreht der Kopf den größten Teil, die Pupillen zielen den Rest (Nisi, 28.12.: direkt anschauen, nicht drüber weg).
- **Notfall:** ab Durst oder Hunger 0.9 geht der Hund sicher selbst zum Napf (`wahl()` in `aktion.js`). Das gilt immer: auch bei leeren Näpfen, beim Kuscheln und solange sie Spielzeug in der Hand hält (`inNot`).
- **Füttern** (Paket 5): `fuelle()` in `spiel.js`: sie geht hin, schüttet ein, macht Platz, dann ruft `hunde.napfVoll()` ihn. Ist er satt (Hunger unter 0.25), frisst er später von selbst. `frisst`/`trinkt` in `stand.js` rechnen Bild für Bild, bei Störung bleibt der Rest in `haus.napf`. Ganz leer gibt es nicht: Der kleine Rest hilft nur im Notfall (bis 0.5, kostet Laune). Tempo von Hunger und Durst nur in `ZEHRT`, Preise und Wirkung nur in `waren.js`. Danach `pruefen.py laden` rechnen lassen.
- **Leckerli** (Paket 5): Glas auf dem Futterschränkchen antippen: sie steckt alle ein, bis zu 10, gemischt (`haus.tasche`, Nisi, 29.12.), Gekaufte gehen direkt in die Tasche. Geben geht überall über das Hund-Menü, Knopf nur, wenn sie welche hat. `zustand.magen`: ab 0.6 flau, ab 0.95 wird er 1 = übel, leert sich 0.5 je Stunde. Bei 1 übergibt er sich (`T.uebel`) und bleibt krank, bis Nisi den Fleck (`haus.fleck`) wegwischt. Mopp: `GRIFF` in `leckerli.js` ist ausgemessen, sonst stecken die Ärmel im Hoodie (Nisi, 28.12.).
- **Schlaf** (Nisi, 28.12.: 10 bis 15 Minuten echte Zeit, 45 sind ihr zu lang): `hund.schlaf` läuft nach der Uhr (`SCHLAF` in `stand.js`), auch wenn die App zu ist; `T.tief` zeigt ihn nur. Unter Energie 0.1 geht er von selbst, unter 0.45 übers Körbchen. Wecken über das Hund-Menü kostet Laune. Solange `traum.an`, lässt `mach()` fast nichts durch. Nickerchen (`T.schlafen`) hängen an `lust.nick`, nicht an der Energie. Müde nach etwa 13 Minuten Dauerwerfen.
- **Fell** (Nisi, 29.12.): Im Spiel gibt es keine Tage, nur echte Stunden. `zustand.fell` ändert nur `stand.js`: `zehrt` (zu Hause langsam, bis `FELL.zuhause`), `schmutzig(hund,was)` für draußen (`SCHMUTZ`; nach jedem Spaziergang ist er schmutzig), `gebadet()`. Schmutzig sinkt die Laune schnell, Streicheln und Leckerli helfen kaum (`zaeh`), und mit schlechter Laune geht er nicht raus (`keineLust()`, für Paket 8). Am Hund nur dezent (`uDreck` in `hund.js`).
- **Baden** (Paket 6): `bade.phase`: `ein` (er kommt, sie lässt Wasser ein) → `da` (Schwamm, dann Brause) → `raus` → aus. `T.baden` liest nur `haltung()`. Schaum entsteht an den Tastpunkten unterm Finger, nie im Gesicht. Ist eine Seite fertig, dreht er sich um; die letzten unerreichbaren Stellen zählen nicht (`still`). Lohn nur, soweit er es nötig hatte (`badLohn`), Aufhören bringt nichts. Das Wasser (`haus.wanne`) lässt Nisi immer selbst ab (Wanne antippen), in benutztem (`benutzt`) wird nicht noch einmal gebadet.
- **Bürsten** (Paket 6): Pflegeschrank antippen. Phasen `ruf` → `hin` → `da` → `fertig`, `vorIhn()` in `spiel.js` sucht den Platz. `zustand.glanz` 0..1 vergeht nach Stunden; Lohn nur, soweit er nicht mehr glänzt (`buerstLohn`). Ab „Schmutzig“ erst baden. Shampoos und Bürsten: `PFLEGE` in `waren.js`; Auswahl an Wanne und Schrank nur mit gekauften (`auswahl()`). Danach `pruefen.py buersten`.
- **Katalog:** steht auf dem Bücherregal, antippen öffnet den Shop. Neues Fach oder neue Ware = Eintrag in `waren.js`; `bald` macht das Fach blass.
- **Avatar-Gang:** `gangart(v)` und `schritt(p,g)` in `figur.js` geben jedem Fuß seinen Weg (Ferse, Abrollen, Zehen, Schwung), Hüfte und Knie werden daraus gerechnet. Der stehende Fuß wandert genau mit dem Tempo, darum rutscht nichts: Lauftempo nur über `tempo` ändern. Bis 1,35 m/s geht sie, ab 1,75 läuft sie. **Hüfthöhe** (`g.H`): Das Standbein ist in der Mitte fast gestreckt (4° beim Gehen, 9° beim Laufen), tiefer nur, soweit es die Schrittlänge braucht (`wippt`). Nie fest nach unten setzen, dauerhaft gebeugte Knie mag Nisi nicht. In Kurven bleibt das Becken gerade, nur der Oberkörper lehnt sich, sonst knickt ein Bein ein. Knie zeigen immer nach vorne (`VZ`). Tempo in `spiel.js`: leicht gedrückt geht sie, ab 85 % Druck läuft sie 3,5 m/s (langsamer mag Nisi nicht); `folgen` in `aktion.js` muss mithalten. Die Beine sind 38 Einheiten länger als im Zielbild, das macht `strecke()` erst beim Export.
- **Steuerung** (`spiel.js`): kein Joystick. Links ziehen = laufen (Stick entsteht unter dem Daumen, 10 px tot, 48 px voll), rechts = Kamera. Zoom über Zwicken (`entscheide()`): leicht zu treffen, nicht aus Versehen, keine Knöpfe (Nisi, 29.12.: möglichst wenig Menüpunkte).
- **Spielzeug in der Hand** (Nisi, 28.12.: kein Menü): schnell nach oben wischen wirft (`werfen` in `spiel.js`, Weite = Wischlänge), auf den Boden tippen legt dort hin (`ablegen`). Ein Zug nach oben läuft/dreht darum erst nach 220 ms (`WARTEN`).
- **Antippen:** zeigt einen weichen hellen Kreis (`funke`), nie Emojis (mag Nisi nicht, 28.12.). `tipp` im Stück, `box` in dessen eigenen Koordinaten. Wo sie sitzt/liegt, geht er nicht drauf (`besetzt`, `weiche()`).
- Hecheln: `o.hecheln=1, o.froh=1` in einem Verhalten setzen. Beim Streicheln hechelt er, sobald `freude` über 0.3 ist (Nisi, 28.12.), bei einer Abneigung sofort nicht mehr.
- **Streicheln** (Paket 4): Ablauf über `streichel.phase`: `ruf` (er bleibt stehen) → `hin` (sie geht zu ihm) → `da` → `jubel` → aus. `T.streicheln` in `aktion.js` liest nur `haltung()`. Zonen kommen aus Knochen und Lage im Netz (`tastpunkte`), gelten also in jeder Haltung und für neue Rassen mit denselben Knochen. Abneigungen: `hund.petDislikeZones`. **Nirgends hinschreiben, was er mag oder nicht** (Nisi, 28.12.), auch nicht nach dem Entdecken: man sieht es nur an seiner Reaktion (Ohren zurück, wegdrehen, schütteln, Hecheln hört auf). `discoveredPetDislikeZones` bleibt darum leer. Ab halbem Herz legt er sich auf die Seite, außer er mag es am Bauch nicht; mag er im Liegen etwas nicht, setzt er sich wieder auf. Finger daneben dreht, zwei Finger zoomen. Weiche Kameraschwenks: `schwenk({w,h,d})` in `spiel.js`; `sicht` springt dabei sofort aufs Ziel, nur das Bild kommt nach.
- **Bindung** nur über `binde(hund,was,wert)` in `stand.js` (in `aktion.js`: `freut(laune,was,wert)`), nie direkt hochzählen. Grenzen je Tag in `BINDUNG`: jede Beschäftigung hat ihre eigene, zusammen höchstens 5 Punkte; je mehr da ist, desto zäher (10 auf 100 % mindestens vier Wochen). Neue Beschäftigung = neuer Eintrag dort, `ganz` bleibt. Gestreichelt werden will er zweimal hintereinander (das zweite Mal zählt halb), dann hat er genug (`T.genug`, Hand im Menü blass), alle drei Stunden geht es wieder (`schmusesatt`). Fasst man ihn beim Streicheln dreimal an, wo er es nicht mag, reicht es ihm auch, ohne Belohnung.
- **Kuscheln:** sie sitzt auf dem Sofa oder liegt im Bett; **Rufen** im Pfoten-Menü (Nisi, 28.12.), Möbel nochmal oder den Hund antippen → `T.kuscheln`: er springt hoch und legt sich zu ihr, auch aus anderen Zimmern. Liegt er schon bei ihr, öffnet Antippen das Hund-Menü. Wo er liegt, steht als `kuschel` im `tipp` von Sofa und Bett, passend zu den Haltungen `kuschelt` und `kuschelbett`; ihre Hand macht `kraulen()` in `spiel.js` (ihr Arm reicht nur 33 cm weit). Von selbst springt er weiter nicht zu ihr hoch.
- **Der Hund ist fest** (Nisi, 28.12.: nicht wegschieben): `gehe()` in `spiel.js` macht jeden Schritt von ihr, auch wenn sie von selbst läuft. Trifft sie auf ihn, bleibt sie kurz stehen und läuft um ihn herum; kommt sie nicht vorbei, steht er auf und geht selbst zur Seite (`T.platz`). Steht sie und er kommt ihr zu nah, tritt er zurück. Abstand misst `vomHund()` in `aktion.js` (länglich, kein Kreis). Neue Bewegungen von ihr immer über `gehe()`.
- **Zustände:** `hund.zustand` (in `stand.js`) ist die einzige Quelle, `lust.durst/hunger/muede` in `aktion.js` lesen und schreiben sie nur. hunger, durst, fell: 0 = gut; energie, laune, bindung: 1 = gut. Was neu gemerkt werden soll: Muster in `stand.js`, speichern in `merke()`, zurückholen in `zurueck()` (`spiel.js`).
- **Hundename** (Nisi, 28.12.): wird beim Abholen vergeben (erster Welpe: Frage beim ersten Start, `hund.name` leer), ändern über den Stift im Pfoten-Menü. „Spielstand“ dort ist eingeklappt.
- Derselbe Fingertipp löst noch ein `click` aus: Menüs, die beim Antippen aufgehen, brauchen die Sperre wie in `oeffne()`.
- **Spielstände:** DreamVale und PawVale liegen auf derselben Adresse `denisimu94-art.github.io`. Schlüssel immer mit `pawvale_` beginnen, nie `localStorage.clear()` (nur der Test darf, in seinem eigenen Browser). Feld umbauen = `VERSION` und Umzug in `stand.js`, sonst gehen Nisis Stände verloren.

## Testen
- Einmalig: `cd tools && npm i`, `pip install playwright`, `playwright install chromium`.
- `python3 tools/pruefen.py` testet alles: muss `fehler: []` melden. Einzeln: `… finger` (Steuerung, Antippen, Laufen gegen den Hund), `… streicheln` (auch Kuscheln), `… laden` (Shop, Näpfe, Münz-Rechnung), `… leckerli` (auch Übelkeit, Schlaf), `… baden` und `… buersten` (Fell, Pflege, wie oft es nötig ist), `… umstellen` (Pinsel-Modus, jedes Mal zufällig anders, `saat` steht im Ergebnis).
- `python3 tools/pruefen.py bilder` legt je Zimmer ein Übersichtsbild in `tools/bilder/`. Für Details eigene Winkel rendern.
- Am Handy kann Claude nicht testen, das sagen.

## Offen
- Haustür öffnen: draußen kommt noch.
- Trainieren (Paket 7): Knopf im Hund-Menü ist noch blass. Sitz und Pfötchen (`sitz`, `druck('pfote')` in `aktion.js`) dann anschließen.
- Shop: Spielzeug und Deko sind noch blass.
- Tunnel und Hürde aus dem alten Wohnzimmer: kommen als kaufbares Spielzeug oder Parcours zurück.
- **Reihenfolge** (Nisi, 29.12.): Paket 1 bis 6 sind fertig, als Nächstes 7, danach die kaufbaren Sachen (Spielzeug und Deko), dann weiter mit 8.
