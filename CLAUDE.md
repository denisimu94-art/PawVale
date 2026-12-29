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
| `spiel.js` | Renderer, Steuerung, Antippen, Kamera, Türwechsel; baut Wohnzimmer sofort, andere Zimmer im Hintergrund |
| `bau.js` | Formen und Oberflächen (`MAT`: holz, stoff, korb, putz, paneel, blatt, vorhang), Relief, `weben()` für eigene Muster, `zeit` |
| `stoffe/` | Bilder für Holz, Leinen, Teppichflor, Korb, Putz, Paneel; gemalt von `tools/stoffe.py` |
| `moebel.js` | alle Stücke: wo sie stehen (`lage`), Anstoßen (`frei`, `zu`), Wegekarte, Hundeplätze, Antippen, was wohin passt (`passt`, `naechste`) |
| `pinsel.js`, `foto.js` | Umstellen: auswählen, ziehen, drehen, Lager, Zimmer wechseln, rückgängig; kleine Bilder fürs Lager |
| `werk.js` | Werkzeug: `werk()` baut die Hülle (Wände, Fenster, Durchgänge, Boden, Sonnenfleck), darunter die Helfer für Möbel (Teppich, Pflanzen, Sofa, Kissen, Lampen), die in die Gruppe `G` bauen |
| `garten.js` | Blick aus dem Fenster und durch die Durchgänge, Garten rund ums Haus (`draussen()`), Shader mit echter Tiefe |
| `licht.js`, `lichter.js` | weiches Raumlicht (beim Laden berechnet, steckt in den Eckfarben), Sonne |
| `raum.js`, `bad.js`, `kueche.js`, `schlaf.js` | je Zimmer oben die Hülle, unten `STUECKE`: jedes Möbel als eigener Eintrag |
| `hund.js`, `hund/` | Welpe: Netz, Fellbild, Knochen, Haltungen (`HALTUNG`), Gang, Hecheln, Augen |
| `aktion.js` | Eigenleben: jedes Verhalten ist ein `function*` in `T`, `wahl()` entscheidet nach `lust` |
| `streicheln.js` | Streicheln in der Ego-Ansicht: Zonen, Abneigungen, Finger, Fortschritt, Herzen, was der Hund dabei macht (`haltung()`) |
| `wanne.js` | Badewanne: Wasser, Strahl, Schaum, Ente, Stöpsel |
| `stuhl.js` | Stuhl am Tisch: zurückziehen, herumgehen, setzen, heranrutschen, aufstehen, wieder heranschieben |
| `radio.js` | Radio: Songs (`SONGS`), kleines Menü zum Aussuchen, Lautstärke je Zimmer, Noten |
| `sounds/` | alle Töne: drei Radio-Songs von Nisi, später Hunde-Laute (`hund_….mp3`) |
| `spielzeug.js` | Spielzeug, Kiste, Hand, Werfen, Wegräumen |
| `figur.js`, `figur/` | Avatar (Mädchen): Netz, Bilder, Knochen, Laufen, Halten, Sitzen, Liegen, Augen |
| `manifest.webmanifest`, `icon/` | App auf dem Home-Bildschirm |
| `tools/` | Prüfen und Bilder; `tools/welpe/` baut den Hund aus Bildern (siehe `LIES_MICH.md` dort), `tools/maedchen/` ebenso den Avatar |

## Stolperfallen
- **Möbel (Paket 3, Nisi: nichts hat einen festen Platz außer Türen, Fenstern, Haustür):** Jedes Stück ist ein Eintrag in `STUECKE` seines Zimmers und baut sich um den eigenen Ursprung, vorne ist +z. Alle Felder stehen oben in `moebel.js`. **Nie wieder feste Zimmerkoordinaten im Spielcode:** `moebel.alle.radio`, `moebel.ortVon(s)`, `moebel.bei(z,s)`, `z.punkt(x,z,such)` (nächste freie, erreichbare Stelle), `z.plaetze`, `z.tipp`. Neues Möbel = neuer Eintrag, mehr nicht.
- Nach jedem Umstellen: `moebel.setze(s)`, `moebel.ordne(z)` (Hindernisse, Plätze, Teppichhöhen, Wegekarte), `neuesLicht(z)` (rechnet im Hintergrund, etwa eine halbe Sekunde). Was sich bewegt (Spielzeug, Kistendeckel), braucht `userData.backen=false`, sonst wird es dunkel eingebrannt.
- Abgelehnt wird: auf anderen Möbeln, vor Türen, wenn eine Tür oder die Näpfe nicht mehr erreichbar wären. Näpfe dürfen nicht ins Lager (`bleibt`).
- Gespeichert wird in `haus.zimmer.moebel` nur, was nicht am Anfangsplatz (`start`) steht. IDs in `STUECKE` darum nie umbenennen.
- Raum-Builder gibt zurück: `{...W, fest, spawn, spawns?, tueren:[{x,z,n,nach}]}`, `fest` sind Hundeplätze, die zum Zimmer gehören (Fenster, Sonne). `n` zeigt durch die Tür nach draußen. Ein Spawn gibt mit `sw` nur die Blickrichtung vor: Zoom und Neigung bleiben beim Türwechsel, wie Nisi sie eingestellt hat (28.12.). Neuer Raum → in `BAUER` (`spiel.js`).
- Erst alle `fenster()` und `tuer()` aufrufen, dann `W.schliessen()`: das mauert die Wände um die Öffnungen.
- **Haustür** (`haustuer()` in `werk.js`, Rückwand Wohnzimmer): nie weglassen, Nisi braucht sie für draußen. Gibt im Moment nur eine Meldung (`spiel.js`).
- `plaetze` sagt dem Hund, was es im Zimmer gibt (`sofa`, `bett`, `koerbchen`, `teppich`, `sonne`, `fenster`, `fressen`, `trinken`). `seite` 1/-1: wohin beim Schlafen der Bauch zeigt. Im Stück stehen sie in dessen eigenen Koordinaten, `moebel.js` rechnet sie um und sucht ein freies `vor`.
- Fressen/Trinken: Haltung `frisst` (`hund.js`), `nah` und Napfgröße (`kueche.js`) gehören zusammen, sonst steckt die Schnauze in der Napfwand.
- Holzboden ist y=0, Teppiche liegen höher (`z.hoeheBei(x,z)`, kleine auf großen), `untergrund()` (`aktion.js`) stellt jede Pfote einzeln auf die richtige Höhe. `HUND.y` bleibt 0.022 = „unten“. Der Hund ist im Spiel 1,5-fach (`GR`).
- Laufen/Anstoßen geht nur über `koerper` (gedrehte Kästen und Kreise): bei neuen Möbeln nicht vergessen. Der Hund läuft nur, wo die Wegekarte frei ist (`weg()`), sonst klemmt er in Ecken fest.
- `teil()` wird gesammelt und erst bei `fertig()` verschmolzen; jedes eigene `Mesh` kostet einen Draw Call. Eigene Netze mit `netz()` anlegen, sonst bekommen sie kein weiches Licht.
- Der Blick durch die Tür (`durchblick`) ist gemalt, der Hund darin ist echt: `zeige()` in `aktion.js` legt die Zimmer Tür an Tür. Reihenfolge beim Malen: Zimmer 0, Garten 0.5, Türblick 1, Hund und Spielzeug im Maul 2 (`renderOrder`).
- Farben aus `HOLZ…` bekommen automatisch Maserung.
- Wände werfen keine Schatten; die Schattenkamera ist fest (±6,6 × ±6,2), größere Räume passen nicht rein.
- **Avatar-Haltungen:** `figur.animiere(dt,tempo,richtung,{haelt,haltung:'sitzt'|'liegt',sitz,knie,schlaf})`. `sitz` = Höhe der Sitz- oder Liegefläche in Metern, `knie` 1 = Beine hängen über die Kante, 0 = ausgestreckt. Sie muss vorn an der Kante sitzen, sonst hängen die Beine nicht. Geprüfte Stellen (eigene Koordinaten des Möbels, `tipp.sitze`): Sofa z 0.33, `sitz` 0.51; Bett x ∓0.40, z 0.25, `sitz` 0.60 (Kopf auf dem Kissen der freien Seite). Im Sitzen hängen die Arme locker neben dem Körper, im Liegen legt `greif()` die Hände ab. **Sie setzt sich auf alles, was zum Sitzen da ist** (Nisi, 28.12.): Sofa, Sessel, Stühle, Klodeckel, Bett. Neues Sitzmöbel braucht `tipp` mit `sitze`; Stühle mit Lehne zusätzlich `ziehen:{b,y,z,vorn}` (Maße der Lehne): Steht vorne der Tisch, zieht sie ihn erst zurück (`stuhl.js`). Hocker und Bänke ohne Lehne: `offen:<halbe Breite>`, dann setzt sie sich von der Seite. Der Test probiert jedes davon von selbst aus. `greif` in `animiere` legt Hände an einen Weltpunkt, `rueck` lässt sie rückwärts gehen. Hoodie, Hose, Schuhe, Haut und Haare sind eigene Gruppen mit eigenem Bild, damit man Kleidung und Frisur später tauschen kann.
- **Ins Bett** (Nisi, 28.12.: nie direkt hinwerfen): `kante` in `tipp.sitze` ist der Platz auf der Bettkante. Steht das Bett an der Wand, steigt sie auf der anderen Seite ein. Der Ablauf `hin` in `spiel.js` gibt `setzen` und `legen` (0..1) an `figur.animiere`: hinsetzen, kurz sitzen, Beine hoch, zurücklehnen. Aufstehen läuft rückwärts.
- **Schlafzimmer am Anfang** (Nisi, 28.12.): Kleiderschrank hinten rechts, Pokalregal niedrig unterm linken Fenster, zweiter Nachttisch (Wecker, Bild, Tasse) links vom Bett, zweites Hundebett (Holzbett mit Pfote, Platz `koerbchen`) in der vorderen linken Ecke statt Sitzsack.
- **Sie schaut den Hund an**, wenn er näher als 2 m ist und nicht hinter ihr: `schau` in `spiel.js` ist der Punkt zwischen seinen Augen. In `figur.animiere` dreht der Kopf den größten Teil, die Pupillen zielen den Rest (Nisi, 28.12.: direkt anschauen, nicht drüber weg).
- **Notfall:** ab Durst oder Hunger 0.9 geht der Hund sicher selbst zum Napf (`wahl()` in `aktion.js`). Das gilt immer: auch bei leeren Näpfen, beim Kuscheln und solange sie Spielzeug in der Hand hält (`inNot`).
- **Füttern** (Paket 5): `fuelle()` in `spiel.js`: sie geht hin, schüttet ein, macht Platz, dann ruft `hunde.napfVoll()` ihn. Ist er satt (Hunger unter 0.25), frisst er später von selbst. `frisst`/`trinkt` in `stand.js` rechnen Bild für Bild, wird er gestört, bleibt der Rest in `haus.napf`. Ganz leer gibt es nicht: Der kleine Rest hilft nur im Notfall (bis 0.5, kostet Laune). Tempo von Hunger und Durst nur in `ZEHRT`, Preise und Wirkung nur in `waren.js`. Danach `pruefen.py laden` rechnen lassen (100 Münzen: eine Dose am Tag 25 Tage).
- **Leckerli** (Paket 5): Glas auf dem Futterschränkchen antippen: sie steckt bis zu 10 von einer Sorte ein (`haus.tasche`, Nisi, 29.12.), geben geht überall über das Hund-Menü, der Knopf ist nur da, wenn sie welche hat. `zustand.magen`: ab 0.6 flau, ab 0.95 wird er 1 = übel (5 Kekse, 4 Käsewürfel, 7 Lachshappen kurz hintereinander), leert sich 0.5 je Stunde. Bei 1 übergibt er sich (`T.uebel`) und bleibt krank, bis Nisi den Fleck (`haus.fleck`) wegwischt. Mopp: `GRIFF` in `leckerli.js` ist ausgemessen, sonst stecken die Ärmel im Hoodie (Nisi, 28.12.).
- **Schlaf** (Nisi, 28.12.: 10 bis 15 Minuten echte Zeit, 45 sind ihr zu lang): `hund.schlaf` läuft nach der Uhr (`SCHLAF` in `stand.js`), auch wenn die App zu ist; `T.tief` zeigt ihn nur. Unter Energie 0.1 geht er von selbst, unter 0.45 übers Körbchen. Wecken über das Hund-Menü kostet Laune. Solange `traum.an`, lässt `mach()` fast nichts durch. Nickerchen (`T.schlafen`) hängen an `lust.nick`, nicht an der Energie. Müde nach etwa 13 Minuten Dauerwerfen, 30 mit Spielzeug im Zimmer, 65 ohne.
- **Badewanne** (Nisi, 28.12.): leer, solange nicht gebadet wird. Beim Baden (Paket 6) `wanne().fuelle()`, dann `schaum(0..1)`; danach muss Nisi das Wasser selbst ablassen (Wanne antippen, `ab()`), es verschwindet nie von allein. Zustand: `haus.wanne`. Leere Wanne antippen sagt noch „Baden kommt bald“.
- **Katalog:** steht auf dem Bücherregal, antippen öffnet den Shop. Neues Fach oder neue Ware = Eintrag in `waren.js`; `bald` macht das Fach blass.
- **Avatar-Gang:** `gangart(v)` und `schritt(p,g)` in `figur.js` geben jedem Fuß seinen Weg (Ferse, Abrollen, Zehen, Schwung), Hüfte und Knie werden daraus gerechnet. Der stehende Fuß wandert genau mit dem Tempo, darum rutscht nichts: Lauftempo ändern geht nur über `tempo`, nicht über die Schrittfrequenz. Bis 1,35 m/s geht sie, ab 1,75 läuft sie. **Hüfthöhe** (`g.H`): so hoch, dass das Standbein in der Mitte fast gestreckt ist (4° beim Gehen, 9° beim Laufen); tiefer geht es nur, soweit es die Schrittlänge braucht (`wippt`). Nie fest nach unten setzen, dauerhaft gebeugte Knie mag Nisi nicht: schon 6 Einheiten tiefer sind 20° im Knie. In Kurven bleibt das Becken gerade, nur der Oberkörper lehnt sich, sonst knickt ein Bein ein. Knie zeigen immer nach vorne (`VZ`). Tempo in `spiel.js`: leicht gedrückt geht sie, ab 85 % Druck läuft sie 3,5 m/s (langsamer mag Nisi nicht); `folgen` in `aktion.js` muss mithalten. Die Beine sind 38 Einheiten länger als im Zielbild, das macht `strecke()` erst beim Export.
- **Steuerung** (`spiel.js`): kein Joystick. Links ziehen = laufen (Stick entsteht unter dem Daumen, 10 px tot, 48 px voll), rechts = Kamera. Zoom nur bei echtem Zwicken (`entscheide()`), nie bei zwei spielenden Daumen und nicht über Knöpfe: möglichst wenig Menüpunkte (Nisi, 29.12.).
- **Spielzeug in der Hand** (Nisi, 28.12.: kein Menü): schnell nach oben wischen wirft (`werfen` in `spiel.js`, Weite = Wischlänge), auf den Boden tippen legt dort hin (`ablegen`). Ein Zug nach oben läuft/dreht darum erst nach 220 ms (`WARTEN`).
- **Antippen:** zeigt einen weichen hellen Kreis (`funke`), nie Emojis (mag Nisi nicht, 28.12.). `tipp` im Stück, `box` in dessen eigenen Koordinaten. Wo sie sitzt/liegt, geht der Hund nicht drauf (`besetzt`, `weiche()` in `aktion.js`).
- Hecheln: `o.hecheln=1, o.froh=1` in einem Verhalten setzen. Beim Streicheln hechelt er, sobald `freude` über 0.3 ist (Nisi, 28.12.), bei einer Abneigung sofort nicht mehr.
- **Streicheln** (Paket 4): Ablauf über `streichel.phase`: `ruf` (er bleibt stehen) → `hin` (sie geht zu ihm) → `da` → `jubel` → aus. `T.streicheln` in `aktion.js` liest nur `haltung()`. Zonen kommen aus Knochen und Lage im Netz (`tastpunkte`), gelten also in jeder Haltung und für neue Rassen mit denselben Knochen. Abneigungen: `hund.petDislikeZones`. **Nirgends hinschreiben, was er mag oder nicht** (Nisi, 28.12.), auch nicht nach dem Entdecken: man sieht es nur an seiner Reaktion (Ohren zurück, wegdrehen, schütteln, Hecheln hört auf). `discoveredPetDislikeZones` bleibt darum leer. Ab halbem Herz legt er sich auf die Seite, außer er mag es am Bauch nicht; mag er im Liegen etwas nicht, setzt er sich wieder auf. Finger daneben dreht, zwei Finger zoomen. Weiche Kameraschwenks: `schwenk({w,h,d})` in `spiel.js`; `sicht` springt dabei sofort aufs Ziel, nur das Bild kommt nach.
- **Bindung** nur über `binde(hund,was,wert)` in `stand.js` (in `aktion.js`: `freut(laune,was,wert)`), nie direkt hochzählen. Grenzen je Tag in `BINDUNG`: jede Beschäftigung hat ihre eigene, zusammen höchstens 5 Punkte; je mehr da ist, desto zäher (10 auf 100 % mindestens vier Wochen). Neue Beschäftigung = neuer Eintrag dort, `ganz` bleibt. Gestreichelt werden will er zweimal hintereinander (das zweite Mal zählt halb), dann hat er genug (`T.genug`, Hand im Menü blass), alle drei Stunden geht es wieder (`schmusesatt`). Fasst man ihn beim Streicheln dreimal an, wo er es nicht mag, reicht es ihm auch, ohne Belohnung.
- **Kuscheln:** sie sitzt auf dem Sofa oder liegt im Bett; **Rufen** im Pfoten-Menü (Nisi, 28.12.), Möbel nochmal oder den Hund antippen → `T.kuscheln`: er springt hoch und legt sich zu ihr, auch aus anderen Zimmern. Legt sie sich gerade erst hin, wartet er davor (`fest`). Liegt er schon bei ihr, öffnet Antippen das Hund-Menü. Wo er liegt, steht als `kuschel` im `tipp` von Sofa (`raum.js`) und Bett (`schlaf.js`), passend zu den Haltungen `kuschelt` (Kinn auf ihrem Bein) und `kuschelbett` (Kinn auf ihrem Bauch); ihre Hand macht `kraulen()` in `spiel.js` (ihr Arm reicht nur 33 cm weit). Von selbst springt er weiter nicht zu ihr hoch.
- **Der Hund ist fest** (Nisi, 28.12.: nicht wegschieben): `gehe()` in `spiel.js` macht jeden Schritt von ihr, auch wenn sie von selbst läuft. Trifft sie auf ihn, bleibt sie kurz stehen und läuft um ihn herum; kommt sie nicht vorbei, steht er auf und geht selbst zur Seite (`T.platz`). Nur wenn sie steht und er ihr zu nah kommt, tritt er zurück. Abstand misst `vomHund()` in `aktion.js` (länglich, kein Kreis). Neue Bewegungen von ihr immer über `gehe()`.
- **Zustände:** `hund.zustand` (in `stand.js`) ist die einzige Quelle, `lust.durst/hunger/muede` in `aktion.js` lesen und schreiben sie nur. hunger, durst, fell: 0 = gut; energie, laune, bindung: 1 = gut. Was neu gemerkt werden soll: Muster in `stand.js`, speichern in `merke()`, zurückholen in `zurueck()` (`spiel.js`).
- **Hundename** (Nisi, 28.12.): wird beim Abholen vergeben (erster Welpe: Frage beim ersten Start, `hund.name` leer), ändern über den Stift im Pfoten-Menü. „Spielstand“ dort ist eingeklappt.
- Derselbe Fingertipp löst danach noch ein `click` aus: Menüs, die beim Antippen aufgehen, brauchen die kurze Sperre wie in `oeffne()`.
- **Spielstände:** DreamVale und PawVale liegen auf derselben Adresse `denisimu94-art.github.io`. Schlüssel immer mit `pawvale_` beginnen, nie `localStorage.clear()` (nur der Test darf, in seinem eigenen Browser). Feld umbauen = `VERSION` und Umzug in `stand.js`, sonst gehen Nisis Stände verloren.

## Testen
- Einmalig: `cd tools && npm i`, `pip install playwright`, `playwright install chromium`.
- `python3 tools/pruefen.py` testet Türen, jedes Verhalten in jedem Zimmer, Knöpfe, Spielzeug und 20 Minuten Eigenleben: muss `fehler: []` melden. `python3 tools/pruefen.py finger` prüft nur Steuerung, Antippen und das Laufen gegen den Hund, `… streicheln` nur Streicheln und Kuscheln, `… laden` nur Shop, Näpfe und die Münz-Rechnung, `… leckerli` nur Leckerli, Übelkeit und Schlaf, `… umstellen` nur den Pinsel-Modus (alles zufällig durcheinander, jedes Mal anders, `saat` steht im Ergebnis).
- `python3 tools/pruefen.py bilder` legt je Zimmer ein Übersichtsbild in `tools/bilder/`. Für Details eigene Winkel rendern.
- Am Handy kann Claude nicht testen, das sagen.

## Offen
- Haustür öffnen: draußen kommt noch.
- Trainieren (Paket 7): Der Knopf im Hund-Menü sagt noch „kommt bald“. Sitz und Pfötchen (`sitz`, `druck('pfote')` in `aktion.js`) behalten und dann anschließen.
- Shop: Spielzeug, Pflege und Deko sind noch blass, siehe „Kaufbare Sachen“ in `docs/plan.md`.
- Tunnel und Hürde aus dem alten Wohnzimmer: kommen als kaufbares Spielzeug oder Parcours zurück.
- Spielmechaniken: nach `docs/plan.md`, Paket 1 bis 5 sind fertig, als Nächstes die kaufbaren Sachen (Vorschlag) oder Paket 6.
