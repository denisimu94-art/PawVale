# PawVale

Hunde-Spiel im Browser (three.js r160), die kleine Schwester von DreamVale (Repo Eierklau). Besitzerin: Nisi. Sprache: Deutsch, locker, kurz, ehrlich.
Live (sobald GitHub Pages an ist): https://denisimu94-art.github.io/PawVale/
Ab hier ist das Repo die Quelle. Die Seite „Hunde-Wohnzimmer“ auf claude.ai ist der Stand vom 27.12.

Diese Datei wird bei jedem Start geladen und kostet Limit: kurz halten (unter 20.000 Zeichen).

## Regeln
1. **Nichts überschreiben.** Erst `git pull`, nur auf dem aktuellen `main` bauen. Nie `push --force`.
2. **IMMER erst Bilder, dann fragen, dann erst pushen.** Ein früheres OK gilt nicht für Neues.
3. **Schlank bauen:** neue Räume, Figuren und Tiere immer in der schlanksten Version, die genauso aussieht.
4. **Sparsam arbeiten:** `avatar-daten.js` (1,2 MB) nie lesen, sonst greppen und Ausschnitte lesen.

## Spielidee (Nisi, 24.12.)
- Man kauft sich einen Hund (viele Rassen, verschiedene Stats).
- Kümmern: Wasser, Futter, Baden, Bürsten, Kuscheln, Spielen.
- Trainieren: Hindernisparcours, Tricks. Dann Wettkämpfe, die Geld bringen.
- Vom Geld: Klamotten für den Avatar, Accessoires für die Hunde, Deko fürs Zuhause.
- Der Avatar aus DreamVale muss rein. Anfangs langweilige Haare und Klamotten, schöne muss man sich verdienen.
- Pokale muss man sich verdienen (Regal im Schlafzimmer startet leer).
- Nisi hat mit Gemini einen langen Prompt zu den Mechaniken ausgearbeitet: kommt noch, dann nach `docs/`.

## Stil
Gemütlich und cute: rund, weich, warmes Holz, Pfirsich, Salbei. Neue Räume im Stil der bisherigen.
Hund: Labrador-Welpe. Kopf und Gesicht sind abgenommen (27.12.), nicht ohne Wunsch ändern.
App-Icon: Nisis eigenes Bild (27.12.), nicht ohne Wunsch ändern.

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Seite, Knöpfe (`#tun`), importmap |
| `spiel.js` | Renderer, Steuerung, Kamera, Türwechsel |
| `werk.js`, `bau.js` | Werkzeug für alle Räume (Wände, Fenster, Türen, Pflanzen, Formen) |
| `raum.js`, `bad.js`, `kueche.js`, `schlaf.js` | Wohnzimmer, Bad, Küche, Schlafzimmer |
| `hund.js`, `kopf.js`, `kopfform.js` | Hund: Körper und Bewegung, Kopf |
| `aktion.js` | was der Hund tut (Folgen, Sitz, Pfote, Ball, Fressen, Trinken, Körbchen) |
| `figur.js`, `avatar-daten.js` | Avatar aus DreamVale |
| `manifest.webmanifest`, `icon/` | App auf dem Home-Bildschirm |
| `tools/` | Prüfen und Bilder |

## Stolperfallen
- Raum-Builder gibt zurück: `{...W, spawn, spawns?, tueren:[{x,z,n,nach}], knoepfe:[…]}`. `n` zeigt durch die Tür nach draußen. Neuer Raum → in `zimmerAlle` (`spiel.js`).
- `PLATZ` in `aktion.js` sind feste Koordinaten: Näpfe (`kueche.js`) und Körbchen (`raum.js`) gemeinsam verschieben.
- Laufen/Anstoßen geht nur über `block()` (Kasten) und `rund()` (Kreis): bei neuen Möbeln nicht vergessen.
- `teil()` wird gesammelt und erst bei `fertig()` verschmolzen; jedes eigene `Mesh` kostet einen Draw Call.
- Wände werfen keine Schatten; die Schattenkamera ist fest (±8,5), größere Räume passen nicht rein.
- **Spielstände:** DreamVale und PawVale liegen auf derselben Adresse `denisimu94-art.github.io`. Schlüssel immer mit `pawvale_` beginnen, nie `localStorage.clear()`.

## Testen
- Einmalig: `cd tools && npm i`, `pip install playwright`, `playwright install chromium`.
- `python3 tools/pruefen.py` läuft durch alle Türen, drückt alle Hunde-Knöpfe und läuft zufällig herum: muss `'fehler': []` melden.
- `python3 tools/pruefen.py bilder` legt je Zimmer ein Übersichtsbild in `tools/bilder/`. Für Details eigene Winkel rendern.
- Am Handy kann Claude nicht testen, das sagen.

## Offen
- Vor den ersten Spielständen: Sicherung/Export (wird die App vom iPhone gelöscht, kann der Stand weg sein).
- Schlafender Hund liegt durch den Spielknochen im Körbchen.
- Spielmechaniken: warten auf den Prompt.
