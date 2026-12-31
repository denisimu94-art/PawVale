# PawVale

Hunde-Spiel im Browser (three.js r160), die kleine Schwester von DreamVale (Repo Eierklau). Besitzerin: Nisi. Sprache: Deutsch, locker, kurz, ehrlich.
Live: https://denisimu94-art.github.io/PawVale/
Das Repo ist die Quelle, die Seite „Hunde-Wohnzimmer“ auf claude.ai ist alt.

Diese Datei wird bei jedem Start geladen und kostet Limit: unter 12.000 Zeichen halten. Hier steht nur, was immer gilt. Details gehören nach `docs/technik.md`.

## Was du wann liest
1. `docs/plan.md` zuerst: was da ist, was als Nächstes kommt.
2. `docs/spezifikation.md` (Nisis Gemini-Prompt, lang): nur die Abschnitte des Pakets. CLAUDE.md und plan.md gelten vor ihr.
3. `docs/technik.md`: **bevor** du an etwas davon arbeitest, den passenden Abschnitt (`grep -n "^## " docs/technik.md`), nie die ganze Datei:

| Du arbeitest an | Abschnitt |
|---|---|
| Ladebildschirm, neuen Dateien | Start und Ladebildschirm |
| Spielstand, Wartezeiten | Speichern und Wartezeiten |
| Möbeln, Zimmern, Türen, Hundeplätzen | Möbel und Räume |
| Formen, Farben, Schatten, Draw Calls | Zeichnen und Licht |
| Bewegung und Sitzen des Mädchens | Avatar: Haltungen und Gang |
| Fingern, Antippen, Zoom, Ego-Ansichten | Steuerung, Antippen, Kamera |
| Verhalten, Zuständen, Schlaf des Hundes | Hund: Eigenleben und Zustände |
| allem, was mehr als einen Hund betrifft | Mehrere Hunde |
| Waren, Preisen, Näpfen, Leckerli | Shop, Futter, Leckerli |
| Spielzeug, Kong, Schnüffelmatte, Stoffröhre, Sofas und Deko | Spielzeug, Matte, Röhre |
| Schmutz, Glanz, Wanne, Bürste | Fell, Baden, Bürsten |
| Laune und Bindung, Streicheln, Kuscheln | Streicheln, Kuscheln, Bindung |
| Tricks, Lernen | Tricks und Trainieren |
| Karte, Spaziergang, Spielwiese, Freunden, Fundstücken | Spaziergang und Spielwiese |
| Wettkampf, Bühne, Siegerehrung, Gegnern | Wettkampf und Bühne |
| Pokalen, Pokalregal | Pokale |
| Hundetönen, Musik | Töne |
| Tests | Testen: worauf achten |

## Regeln
1. **Nichts überschreiben.** Erst `git pull`, nur auf dem aktuellen `main` bauen. Nie `push --force`. Vor dem Pushen noch einmal `git fetch`: Oft arbeitet ein zweiter Chat am Repo.
2. **IMMER erst Bilder, dann fragen, dann erst pushen.** Ein früheres OK gilt nicht für Neues.
3. **Schlank bauen:** neue Räume, Figuren und Tiere immer in der schlanksten Version, die genauso aussieht.
4. **Sparsam arbeiten:** `figur/`, `hund/`, `stoffe/` und `sounds/` sind Binärdaten, Bilder und Töne, nie als Text lesen. Sonst greppen und Ausschnitte lesen.

## Spielidee (Nisi, 24.12.)
- Man kauft sich einen Hund (viele Rassen, verschiedene Stats).
- Jeder Hund bekommt Persönlichkeit, Lieblingsplätze und -spielzeuge (Nisi, 30.12.; später).
- **Bis zu 3 Hunde** in der Wohnung (Nisi, 30.12.): Der Code kann es, einen zweiten bekommt man erst im Tierheim. Jeder neue fängt bei null an.
- Kümmern: Wasser, Futter, Baden, Bürsten, Kuscheln, Spielen.
- Trainieren: Hindernisparcours, Tricks. Dann Wettkämpfe, die Geld bringen.
- Vom Geld: Klamotten für den Avatar, Accessoires für die Hunde, Deko fürs Zuhause.
- Anfangs langweilige Haare und Klamotten, schöne muss man sich verdienen. Pokale auch (das Regal ist am Anfang leer).
- **Nichts zu leicht** (Nisi, 28.12.): Das Spiel soll eine Herausforderung sein und lange Spaß machen. Bei allem, was etwas einbringt (Bindung, Laune, Münzen, Tricks, Pokale), gleich Grenzen einbauen, damit man es nicht durch Wiederholen oder Danebensitzen voll bekommt, und ausrechnen, wie viele Tage es dauert.
- **Aufstieg im Wettkampf** (Nisi, 30.12.): in jeder Disziplin erst nach drei ersten Plätzen in der Klasse (`WETTKAMPF.siege`), Platz 2 und 3 zählen dafür nicht.
- **Keine Spieltage** (Nisi, 29.12.): Alles läuft in echter Zeit, auch wenn die App zu ist. Sperren genau so schnell; nur Hunger, Durst und Schmutz wachsen dann absichtlich langsamer (Nisi: so lassen).

## Stil
Gemütlich und cute: rund, weich, warmes Holz, Pfirsich, Salbei, Leinen, wie Nisis Wohnzimmerbild (27.12.). Stoff muss wie Stoff aussehen, Holz wie Holz. Räume nicht vollstellen: Deko und mehr Spielzeug soll man später kaufen.
Hund: Labrador-Welpe, gebaut aus Nisis Zielbildern (27.12.). Avatar: Mädchen mit braunem Bob, Hoodie, Jeans, gebaut aus Nisis Zielbildern (27. und 28.12.). Hände sind Knubbel mit Daumen, Haare matt mit runden Spitzen, die Augen liegen auf einer flachen Partie. App-Icon: Nisis eigenes Bild (27.12.). **Aussehen von allen dreien nicht ohne Wunsch ändern.**
Knöpfe im Bild (Nisi, 28.12.): cremefarbener Kreis, ein schlichtes braunes SVG-Symbol (`--tinte`, 32er Raster), keine Emojis, Name nur als `aria-label`. Was noch nicht geht, ist blass (`bald`).

**Das will Nisi nicht:**
- Joystick, Zoom-Knöpfe, viele Menüpunkte, Emojis beim Antippen
- Erklärungen direkt im Bild: Alles steht beim Fragezeichen (`hilfe.js`), Neues bekommt dort eine Zeile (Tipps nur auf dem Ladebildschirm)
- dass das Mädchen winkt, dauerhaft gebeugte Knie hat, langsamer rennt als jetzt (3,5 m/s) oder sich direkt ins Bett wirft
- dass man den Hund wegschieben kann
- dass irgendwo steht, welches Streicheln er mag oder nicht mag (auch nicht nach dem Entdecken)
- mehr als 10 bis 15 Minuten Tiefschlaf
- dass „Ansehen“ durch etwas anderes als „Zurück“ aufhört
- eine Wohnung ohne Haustür oder ein anders eingerichtetes Schlafzimmer am Anfang

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Seite, CSS und alle Menüs (`#pfoten`, `#hundmenu`, `#laden`, `#tuer`, `#gassi` …), importmap |
| `start.js`, `start/` | Ladebildschirm: echter Ladestand, Tipps · Nisis Bild dazu |
| `spiel.js`, `blick.js` | Renderer, Steuerung, Antippen, Kamera, Türwechsel · Kamera weicht beim Ansehen Möbeln aus |
| `stand.js` | Spielstand: Haushalt und Hunde getrennt, Sicherungsdatei, was passiert, während die App zu war (`vergeht`) |
| `pfote.js` | Münzanzeige und Pfoten-Menü: Zustände, Rufen, Sichern, Einspielen |
| `tasche.js` | Tasche neben dem Pinsel: Leckerli, Spielzeug für unterwegs |
| `hilfe.js` | das Fragezeichen: so geht das Spiel (`THEMEN`) |
| `waren.js`, `laden.js` | Waren mit Preis, Wirkung und Symbol, Vorrat, Kaufen · Katalog (Shop) und Napf-Menü |
| `napf.js`, `leckerli.js` | Näpfe füllen · Leckerli einstecken und geben, Fleck, Wischmopp, Zzz |
| `aktion.js` | Eigenleben: jedes Verhalten ist ein `function*` in `T`, `wahl()` entscheidet nach `lust` |
| `hund.js`, `hund/` | Welpe: Netz, Fellbild, Knochen, Haltungen (`HALTUNG`), Bewegung |
| `felle.js` | Fellfarben für alle Hunde, auch den eigenen |
| `rudel.js`, `hundwahl.js` | mehrere Hunde: Abstand, Ausweichen, wem ein Platz gehört · Reihe und Karte zum Aussuchen |
| `figur.js`, `figur/`, `stuhl.js`, `kleiderschrank.js` | Avatar (Mädchen): Netz, Bilder, Bewegung · Stuhl am Tisch · Farben |
| `streicheln.js`, `baden.js`, `buersten.js`, `training.js`, `ego.js` | die Ego-Ansichten · Finger und Blick darin |
| `tricks.js`, `kunst.js`, `trickbild.js` | Tricks: Lernregeln und Zahlen · Bewegungen · Symbole für die Knöpfe |
| `gassi.js`, `karte.js` | Spaziergang: alle Regeln und Zahlen (Strecke, Kisten, Funde, Freundschaft) · Karte zum Einzeichnen |
| `spaziergang.js`, `landschaft.js`, `unterwegs.js`, `leine.js` | Ablauf (`#gassi`) · Weg, Bäume, Häuser, Abendlicht · Kiste, Müll, Häufchen, Pfütze · Leine |
| `spielwiese.js`, `wiesenbau.js`, `zauber.js` | die anderen Hunde, holen und toben · Aussehen der Wiese · Seifenblasen, Glitzer |
| `klassen.js`, `wettkampf.js` | Wettkampf: Regeln, Noten, Preisgeld, Gegner · Menü an der Haustür (`#tuer`) und Ablauf (`#wett`) |
| `pokale.js`, `pokalbau.js` | Pokale: Regeln und Plätze · Aussehen, Regal füllen |
| `buehne.js`, `darsteller.js`, `musik.js` | Holzbühne und Podest · ein Hund darauf · die zwei Songs |
| `fell.js`, `wanne.js` | Fell Stelle für Stelle, Schaum, Tropfen, Staub · Badewanne |
| `spielbau.js`, `hindernis.js` | Aussehen und Maße vom Spielzeug, Matte, Röhre · Üben an der Röhre |
| `spielzeug.js`, `radio.js`, `radioton.js`, `nahtlos.js`, `sounds/` | Spielzeug, Kiste, Werfen · Radio und Menü · Songs (`SONGS`) und Ton, läuft schon beim Laden · Übergänge ohne Naht · alle Töne, Herkunft in `HERKUNFT.md` |
| `laute.js`, `klang.js` | was man vom Hund hört (`hund_….mp3`), geschnitten mit `tools/laute.py` · gerechnetes Geräusch: Schütteln |
| `raum.js`, `bad.js`, `kueche.js`, `schlaf.js` | je Zimmer die Hülle und `STUECKE` (Möbel) |
| `sofas.js`, `wald.js`, `botanisch.js`, `skandi.js`, `retro.js`, `kuenstler.js`, `strand.js`, `gamer.js`, `boho.js` | Deko aus dem Katalog, je Stil |
| `dekobau.js`, `gruen.js`, `look.js` | Helfer dafür, Feuer · Pflanzen · Aussehen von Näpfen und Kiste |
| `moebel.js`, `werk.js` | alle Stücke, Anstoßen, Wegekarte, Plätze, was wohin passt · `werk()` baut Wände, Fenster, Durchgänge, Boden |
| `pinsel.js`, `foto.js` | Umstellen und Lager; kleine Bilder fürs Lager |
| `bau.js`, `stoffe/` | Formen und Oberflächen (`MAT`), `weben()` für eigene Muster, `zeit` · Bilder dazu, gemalt von `tools/stoffe.py` |
| `garten.js`, `licht.js`, `lichter.js` | Garten rund ums Haus (`draussen()`) · weiches Raumlicht (in den Eckfarben), Sonne |
| `manifest.webmanifest`, `icon/` | App auf dem Home-Bildschirm |
| `tools/` | Prüfen und Bilder; `tools/welpe/` (siehe `LIES_MICH.md` dort) baut den Hund aus Bildern, `tools/maedchen/` den Avatar |

## Gilt immer
- **Möbel haben keinen festen Platz** (außer Türen, Fenstern, Haustür): nie feste Zimmerkoordinaten im Spielcode, sondern `moebel.alle.…`, `z.punkt()`, `z.plaetze`. Neues Möbel = Eintrag in `STUECKE`, IDs nie umbenennen.
- **Bewegungen des Mädchens** immer über `gehe()`, der Hund ist fest.
- **Zustände** stehen nur in `hund.zustand` (`stand.js`). hunger, durst, fell: 0 = gut; energie, laune, bindung: 1 = gut. **Bindung** nur über `binde()` bzw. `freut()`, neue Beschäftigung = neuer Eintrag in `BINDUNG`.
- **Notfall:** Ab Durst oder Hunger 0.9 geht der Hund immer selbst zum Napf, egal was gerade läuft.
- Preise und Wirkung nur in `waren.js`, Tempo von Hunger, Durst und Fell nur in `stand.js`.
- **Wartezeiten** gelten auch bei geschlossener App und laufen dann weiter (Nisi, 29.12.): als Uhrzeit speichern, in `SPERREN` (`pruefen.py`) eintragen.
- **Datei neu oder gelöscht:** `python3 tools/ladeliste.py`, sonst stimmt der Ladebalken nicht.
- Eigene Netze mit `netz()` anlegen; jedes `Mesh` kostet einen Draw Call.
- Menüs, die beim Antippen aufgehen, brauchen die Sperre wie in `oeffne()`, sonst trifft derselbe Tipp gleich einen Knopf.
- **Spielstände:** DreamVale und PawVale liegen auf derselben Adresse `denisimu94-art.github.io`. Schlüssel immer mit `pawvale_` beginnen, nie `localStorage.clear()` (nur der Test darf, in seinem eigenen Browser). Feld umbauen = `VERSION` und Umzug in `stand.js`, sonst gehen Nisis Stände verloren.

## Testen
- Einmalig: `cd tools && npm i`, `pip install playwright && playwright install chromium`.
- `python3 tools/pruefen.py` testet alles (20 Minuten, im Hintergrund): muss `fehler: []` melden. Einzeln, `python3 tools/pruefen.py …`: `start`, `warten`, `finger`, `streicheln`, `laden`, `leckerli`, `baden`, `buersten`, `tricks`, `wettkampf`, `pokale`, `spaziergang`, `passt` (Texte in allen Menüs auf fünf Bildschirmgrößen, neues Menü dort eintragen), `toene`, `hunde` (drei Hunde, alter Spielstand), `spielzeug`, `sofas`, `deko`, `umkleide`, `umstellen` (Pinsel-Modus, jedes Mal zufällig anders, `saat` steht im Ergebnis). Was jeder prüft, steht oben in `pruefen.py`.
- `python3 tools/pruefen.py bilder` legt je Zimmer ein Übersichtsbild in `tools/bilder/`. Für Details eigene Winkel rendern.
- Neues bekommt eigene Tests. Am Handy kann Claude nicht testen, das sagen. Nisi spielt auf Android.

## Offen
- **Reihenfolge** (Nisi, 29.12.): Paket 1 bis 8 (ohne Boutique), Spielzeug, Sofas und Deko sind fertig. Landhaus-Zimmer, Vorhänge, Wände, Böden später.
- Auf der Karte blass, bis sie gebaut sind: Boutique, Tierheim, Frisbee-Wiese, Agility-Park. Halterpunkte kommen mit Paket 9.
- **Spezial-Spielzeug** (Nisi, 30.12., `fund:true` in `waren.js`) gibt es nie im Shop, nur in Geschenkboxen.
