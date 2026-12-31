# PawVale – Technik und Stolperfallen

Ausgelagert aus `CLAUDE.md` (29.12.). **Nicht ganz lesen:** nur den Abschnitt zu dem, woran du gerade arbeitest (`grep -n "^## " docs/technik.md`, dann den Ausschnitt).
Neue Details kommen hierher, nicht in `CLAUDE.md`. Was mit „Nisi“ und Datum markiert ist, hat sie so bestimmt.

## Start und Ladebildschirm
Dateien: `start.js`, `start/`, `tools/ladeliste.py`, `index.html` (`#start`), `spiel.js` (`meldeStart`)

- **Nisis Bild** (29.12.): Text, Balken und Tipp sind aus dem Bild herausgenommen und die Wiese aufgefüllt, weil sie sich bewegen. `start/text.webp` ist der Schriftzug aus ihrem Bild, Balken, Pfote und Stern sind nachgebaut. Ist der Schirm kurz, fällt oben Himmel weg, nie das Logo.
- **Der Balken lügt nicht** (Nisi: nur, wenn er wirklich den Ladestand zeigt): 55 % für die Dateien, nach Größe gewichtet (`PerformanceObserver`), der Rest für die Schritte `code`, `raum`, `licht`, `figur`, `hund`, `bild`, die `spiel.js` meldet. Er bewegt sich nie von allein und nie rückwärts.
- **Neue oder gelöschte Datei: `python3 tools/ladeliste.py`**, sonst meckert `pruefen.py start`. Die Liste sorgt auch dafür, dass alles gleichzeitig lädt statt nacheinander. Die Art muss passen (`bild` ohne, `bild fremd` mit `crossorigin`), sonst lädt der Browser die Datei doppelt.
- **Erst das Bild, dann der Rest.** Solange geladen wird, malt das Spiel nichts. Der Ladebildschirm geht nach dem zweiten fertigen Bild weg, dann ist auch das Übersetzen der Shader vorbei.
- **Tipps** (`TIPPS` in `start.js`): Jeder muss im Spiel stimmen, höchstens 85 Zeichen. `pawvale_tipp` merkt sich, welcher dran war, so kommt jeder einmal, bevor sich einer wiederholt. Sie sind die einzige Ausnahme von „keine Erklärungen im Bild“.
- **Fehlt etwas** (kein Internet, Datei weg), steht es in der Karte, mit einem Knopf zum Neuladen.
- **Schnell halten:** Alles, was beim Einlesen einer Datei schon rechnet, verlängert den Start und hält den Balken an. `ctx.filter='blur'` nie vor vielen Formen setzen, sondern einmal auf das fertige Blatt (`garten.js`, das waren in Chrome 2,5 Sekunden).

## Speichern und Wartezeiten
Dateien: `stand.js`, `spiel.js` (`merke`, `frisch`)

- **Wartezeiten immer als Uhrzeit speichern** (`…bis` oder `am`), nie als Restzeit oder nur im Speicher: Sie gelten auch bei geschlossener App und laufen dann weiter (Nisi, 29.12.). Beim Laden begrenzen, damit ein kaputter Wert nicht ewig sperrt. Jede steht in `SPERREN` in `pruefen.py warten`.
- **Zwei Fenster:** Browser und App auf dem Home-Bildschirm teilen sich auf Android einen Stand. `pawvale_offen` merkt sich das zuletzt geöffnete Fenster, nur das darf speichern. Das ältere lädt neu, sobald es wieder nach vorn kommt oder angetippt wird. Vorher überschrieb es alles, was im neuen passiert war.

## Möbel und Räume
Dateien: `moebel.js`, `raum.js`, `bad.js`, `kueche.js`, `schlaf.js`, `werk.js`, `pinsel.js`

- **Möbel (Paket 3, Nisi: nichts hat einen festen Platz außer Türen, Fenstern, Haustür):** Jedes Stück ist ein Eintrag in `STUECKE` seines Zimmers und baut sich um den eigenen Ursprung, vorne ist +z. Alle Felder stehen oben in `moebel.js`. **Nie wieder feste Zimmerkoordinaten im Spielcode:** `moebel.alle.radio`, `moebel.ortVon(s)`, `moebel.bei(z,s)`, `z.punkt(x,z,such)` (nächste freie, erreichbare Stelle), `z.plaetze`, `z.tipp`. Neues Möbel = neuer Eintrag.
- Nach jedem Umstellen: `moebel.setze(s)`, `moebel.ordne(z)` (Hindernisse, Plätze, Teppichhöhen, Wegekarte), `neuesLicht(z)` (im Hintergrund). Was sich bewegt (Spielzeug, Kistendeckel), braucht `userData.backen=false`, sonst wird es dunkel eingebrannt.
- Abgelehnt wird: auf anderen Möbeln, vor Türen, wenn eine Tür oder die Näpfe nicht mehr erreichbar wären. Näpfe dürfen nicht ins Lager (`bleibt`). Das entscheiden `passt` und `naechste` in `moebel.js`.
- Gespeichert wird in `haus.zimmer.moebel` nur, was nicht am Anfangsplatz (`start`) steht. IDs in `STUECKE` darum nie umbenennen.
- Raum-Builder gibt zurück: `{...W, fest, spawn, spawns?, tueren:[{x,z,n,nach}]}`, `fest` sind Hundeplätze, die zum Zimmer gehören (Fenster, Sonne). `n` zeigt durch die Tür nach draußen. Ein Spawn gibt mit `sw` nur die Blickrichtung vor: Zoom und Neigung bleiben beim Türwechsel, wie Nisi sie eingestellt hat (28.12.). Neuer Raum → in `BAUER` (`spiel.js`).
- Erst alle `fenster()` und `tuer()` aufrufen, dann `W.schliessen()`: das mauert die Wände um die Öffnungen.
- **Haustür** (`haustuer()` in `werk.js`, Rückwand Wohnzimmer): nie weglassen, Nisi braucht sie für draußen. Gibt im Moment nur eine Meldung (`spiel.js`).
- **Schlafzimmer am Anfang** hat Nisi so bestimmt (28.12.), die Plätze stehen als `start` in `schlaf.js`: nicht ohne Wunsch ändern.
- `plaetze` sagt dem Hund, was es im Zimmer gibt (`sofa`, `bett`, `koerbchen`, `teppich`, `sonne`, `fenster`, `fressen`, `trinken`). `seite` 1/-1: wohin beim Schlafen der Bauch zeigt. Im Stück stehen sie in dessen eigenen Koordinaten, `moebel.js` rechnet sie um und sucht ein freies `vor`.
- Fressen/Trinken: Haltung `frisst` (`hund.js`), `nah` und Napfgröße (`kueche.js`) gehören zusammen, sonst steckt die Schnauze in der Napfwand.
- Laufen/Anstoßen geht nur über `koerper` (gedrehte Kästen und Kreise). Der Hund läuft nur, wo die Wegekarte frei ist (`weg()`).

## Zeichnen und Licht
Dateien: `bau.js`, `werk.js`, `licht.js`, `garten.js`

- `teil()` wird erst bei `fertig()` verschmolzen; jedes eigene `Mesh` kostet einen Draw Call. Eigene Netze mit `netz()` anlegen, sonst fehlt ihnen das weiche Licht.
- Der Blick durch die Tür (`durchblick`) ist gemalt, der Hund darin ist echt (`zeige()` in `aktion.js`). `renderOrder`: Zimmer 0, Garten 0.5, Türblick 1, Hund und Spielzeug im Maul 2.
- Farben aus `HOLZ…` bekommen automatisch Maserung.
- Wände werfen keine Schatten; größere Räume als ±6,6 × ±6,2 passen nicht in die Schattenkamera.

## Avatar: Haltungen und Gang
Dateien: `figur.js`, `stuhl.js`, `spiel.js`

- **Avatar-Haltungen:** `figur.animiere(dt,tempo,richtung,{haelt,haltung:'sitzt'|'liegt',sitz,knie,schlaf})`. `sitz` = Höhe der Sitz- oder Liegefläche in Metern, `knie` 1 = Beine hängen über die Kante, 0 = ausgestreckt. Sie muss vorn an der Kante sitzen, sonst hängen die Beine nicht. Geprüfte Stellen (`tipp.sitze`): Sofa z 0.33, `sitz` 0.51; Bett x ∓0.40, z 0.25, `sitz` 0.60 (Kopf auf dem Kissen der freien Seite). **Sie setzt sich auf alles, was zum Sitzen da ist** (Nisi, 28.12.): Sofa, Sessel, Stühle, Klodeckel, Bett. Neues Sitzmöbel braucht `tipp` mit `sitze`; Stühle mit Lehne zusätzlich `ziehen:{b,y,z,vorn}` (Maße der Lehne): Steht vorne der Tisch, zieht sie ihn erst zurück (`stuhl.js`). Hocker und Bänke ohne Lehne: `offen:<halbe Breite>`, dann setzt sie sich von der Seite. Der Test probiert jedes davon von selbst aus. `greif` in `animiere` legt Hände an einen Weltpunkt, `rueck` lässt sie rückwärts gehen. Hoodie, Hose, Schuhe, Haut und Haare sind eigene Gruppen mit eigenem Bild (zum Tauschen).
- **Farben** (`kleiderschrank.js`, Nisi, 31.12.): `figur.farbe({haut,haar,auge})` färbt im Shader, gespeichert in `haus.figur`. Der erste Eintrag jeder Reihe lässt die gemalten Bilder unverändert. Die Augenbrauen sind auf das Hautbild gemalt (`BRAUEN` in `figur.js` sagt, wo) und bekommen die Haarfarbe. Solange die Karte offen ist, rückt `setViewOffset` das Bild nach oben.
- **Ins Bett** (Nisi, 28.12.: nie direkt hinwerfen): `kante` in `tipp.sitze` ist der Platz auf der Bettkante. Steht das Bett an der Wand, steigt sie auf der anderen Seite ein. Der Ablauf `hin` in `spiel.js` gibt `setzen` und `legen` (0..1) an `figur.animiere`: hinsetzen, kurz sitzen, Beine hoch, zurücklehnen. Aufstehen läuft rückwärts.
- **Avatar-Gang:** `gangart(v)` und `schritt(p,g)` in `figur.js` geben jedem Fuß seinen Weg (Ferse, Abrollen, Zehen, Schwung), Hüfte und Knie werden daraus gerechnet. Der stehende Fuß wandert genau mit dem Tempo, darum rutscht nichts: Lauftempo nur über `tempo` ändern. Bis 1,35 m/s geht sie, ab 1,75 läuft sie. **Hüfthöhe** (`g.H`): Das Standbein ist in der Mitte fast gestreckt (4° beim Gehen, 9° beim Laufen), tiefer nur, soweit es die Schrittlänge braucht (`wippt`). Nie fest nach unten setzen, dauerhaft gebeugte Knie mag Nisi nicht. In Kurven bleibt das Becken gerade, nur der Oberkörper lehnt sich, sonst knickt ein Bein ein. Knie zeigen immer nach vorne (`VZ`). Tempo in `spiel.js`: leicht gedrückt geht sie, ab 85 % Druck läuft sie 3,5 m/s (langsamer mag Nisi nicht); `folgen` in `aktion.js` muss mithalten. Die Beine sind 38 Einheiten länger als im Zielbild, das macht `strecke()` erst beim Export.
- **Sie schaut den Hund an**, wenn er näher als 2 m ist und nicht hinter ihr: `schau` in `spiel.js` ist der Punkt zwischen seinen Augen. In `figur.animiere` dreht der Kopf den größten Teil, die Pupillen zielen den Rest (Nisi, 28.12.: direkt anschauen, nicht drüber weg).

## Steuerung, Antippen, Kamera
Dateien: `spiel.js`, `blick.js`, `ego.js`

- **Steuerung** (`spiel.js`): kein Joystick. Links ziehen = laufen (Stick entsteht unter dem Daumen, 10 px tot, 48 px voll), rechts = Kamera. Zoom über Zwicken (`entscheide()`): leicht zu treffen, nicht aus Versehen, keine Knöpfe (Nisi, 29.12.: möglichst wenig Menüpunkte).
- **Antippen:** zeigt einen weichen hellen Kreis (`funke`), nie Emojis (mag Nisi nicht, 28.12.). `tipp` im Stück, `box` in dessen eigenen Koordinaten. Wo sie sitzt/liegt, geht er nicht drauf (`besetzt`, `weiche()`).
- **Spielzeug in der Hand** (Nisi, 28.12.: kein Menü): schnell nach oben wischen wirft (`werfen` in `spiel.js`, Weite = Wischlänge). Auf den Boden tippen wirft genau dahin (Nisi, 31.12.: `wurfNach`, höchstens 5,5 m, `genau` = rollt nach dem Aufkommen kaum weiter, `zielring` zeigt die Stelle), näher als 1 m legt sie es hin (`ablegen`). Ein Zug nach oben läuft/dreht darum erst nach 220 ms (`WARTEN`).
- **Ansehen** hört nur mit „Zurück“ auf (Nisi, 29.12.): solange `schaut()` gilt, dreht jeder Finger, antippbar ist nur der Hund, und geht er aus dem Zimmer, geht sie mit.
- Derselbe Fingertipp löst noch ein `click` aus: Menüs, die beim Antippen aufgehen, brauchen die Sperre wie in `oeffne()`.
- **Ego-Ansichten** (Streicheln, Baden, Bürsten): `ego()` in `spiel.js` findet die, die gerade offen ist (`an`), und gibt ihr alle Finger: `runter`, `zieh`, `hoch`, `zoom`. Der Hund liest dabei nur `haltung()`, der Ablauf steht in `phase`. Eine neue Ansicht bekommt dieselben Funktionen und kommt in die Liste in `ego()`.
- Kamera beim Ansehen (`blick.js`): rückt an Möbeln näher heran, notfalls verschwindet das Möbel, solange es stört. Rechnet mit `koerper` und `hoch`, neue Möbel brauchen darum beides.
- **Erklärt wird nur beim Fragezeichen** (Nisi, 29.12.: keine Erklärungen direkt im Bild): `hilfe.js`, zu öffnen im Pfoten-Menü neben „Spielstand“. Im Bild stehen nur kurze Meldungen, was gerade passiert oder warum etwas nicht geht. **Alles Neue bekommt dort eine Zeile**, und ändert sich etwas, ändert sich der Text mit.

## Hund: Eigenleben und Zustände
Dateien: `aktion.js`, `hund.js`, `stand.js`

- **Zustände:** `hund.zustand` (in `stand.js`) ist die einzige Quelle, `lust.durst/hunger/muede` in `aktion.js` lesen und schreiben sie nur. hunger, durst, fell: 0 = gut; energie, laune, bindung: 1 = gut. Was neu gemerkt werden soll: Muster in `stand.js`, speichern in `merke()`, zurückholen in `zurueck()` (`spiel.js`).
- **Jede Schleife in einem Verhalten muss in jeder Runde ein `yield` erreichen**, auch wenn `laufe()` oder `inZimmer()` sofort zurückkommt, weil es keinen Weg gibt. Sonst rechnet `bildschritt()` ewig und das ganze Spiel friert ein (so war es bei `folgen`, 29.12.).
- **Achtung:** `weg()` in `aktion.js` benutzt auch das Mädchen (`geheZu`). Wer dort etwas ändert, ändert ihre Laufwege mit: danach `pruefen.py finger`. Kommt sie 1,6 Sekunden nicht näher und er steht im Weg, macht er Platz (`gang.fest`).
- **Tempo:** Will Nisi etwas von ihm (Rufen, Napf gefüllt, Baden, Bürsten) oder ist es ein Notfall, rennt er (`eile()`, `RENNT`; Nisi, 29.12.). Von selbst geht er gemütlich.
- **Festhängen:** `laufe()` merkt nach 1,2 Sekunden, dass er nicht vorankommt, nimmt dann den genauen Weg Feld für Feld (`weg(…,true)`) und gibt nach dem dritten Mal auf. Vorher rannte er bei ungünstig liegendem Spielzeug endlos gegen eine Möbelecke.
- **Notfall:** ab Durst oder Hunger 0.9 geht der Hund sicher selbst zum Napf (`wahl()` in `aktion.js`). Das gilt immer: auch bei leeren Näpfen, beim Kuscheln und solange sie Spielzeug in der Hand hält (`inNot`).
- **Der Hund ist fest** (Nisi, 28.12.: nicht wegschieben): `gehe()` in `spiel.js` macht jeden Schritt von ihr, auch wenn sie von selbst läuft. Trifft sie auf ihn, bleibt sie kurz stehen und läuft um ihn herum; kommt sie nicht vorbei, steht er auf und geht selbst zur Seite (`T.platz`). Steht sie und er kommt ihr zu nah, tritt er zurück. Abstand misst `vomHund()` in `aktion.js` (länglich, kein Kreis). Neue Bewegungen von ihr immer über `gehe()`.
- Holzboden ist y=0, Teppiche liegen höher (`z.hoeheBei(x,z)`, kleine auf großen), `untergrund()` (`aktion.js`) stellt jede Pfote einzeln auf die richtige Höhe. `HUND.y` bleibt 0.022 = „unten“. Der Hund ist im Spiel 1,5-fach (`GR`).
- Hecheln: `o.hecheln=1, o.froh=1` in einem Verhalten setzen. Beim Streicheln hechelt er, sobald `freude` über 0.3 ist (Nisi, 28.12.), bei einer Abneigung sofort nicht mehr.
- **Schlaf** (Nisi, 28.12.: 10 bis 15 Minuten echte Zeit, 45 sind ihr zu lang): `hund.schlaf` läuft nach der Uhr (`SCHLAF` in `stand.js`), auch wenn die App zu ist; `T.tief` zeigt ihn nur. Unter Energie 0.1 geht er von selbst, unter 0.45 übers Körbchen. Wecken über das Hund-Menü kostet Laune. Solange `traum.an`, lässt `mach()` fast nichts durch. Nickerchen (`T.schlafen`) hängen an `lust.nick`, nicht an der Energie, füllen sie aber (Nisi, 30.12.): `NICKERCHEN` in `stand.js`, Minuten von leer bis voll je nach Platz (Körbchen 18, Sofa und Bett 27, Teppich und Sonne 40); müde schläft er länger (bis knapp 3 Minuten). `doest` (Ruhen, Kuscheln) gibt weiter fast nichts, nie über die Hälfte. Müde nach etwa 13 Minuten Dauerwerfen.
- **Hundename** (Nisi, 28.12.): wird beim Abholen vergeben (erster Welpe: Frage beim ersten Start, `hund.name` leer), ändern über den Stift im Pfoten-Menü. „Spielstand“ dort ist eingeklappt.
- **Von allein aufs Sofa oder Bett** (Nisi, 30.12.): erst ab Bindung 0,3 (bei voller Pflege frühestens am 5. Tag), darunter nur gerufen oder angetippt. `traut` in `aktion.js` ist eine Chance je Sekunde, kein Würfeln beim Hinsetzen: Aufstehen und neu Hinsetzen bringt nichts.

## Mehrere Hunde
Dateien: `rudel.js`, `hundwahl.js`, `spiel.js` (`rudel`, `dran`), `aktion.js`, `stand.js` (`RUDEL`, `teileStarts`), `tools/hunde.py`

- **Bis zu 3** (Nisi, 30.12.). Im Spiel bekommt man noch keinen zweiten, das kommt mit dem Tierheim. Zum Ausprobieren setzt `tools/hunde.py` Labradore in anderen Farben in den Spielstand.
- **`rudel`** in `spiel.js`: je Hund ein Eintrag mit `tier` (sein Teil vom Stand), `HUND` (wo er ist), `welpe`, `hunde` (Eigenleben), `stimme`, `streichel`, `fell`, `bade`, `buerste`, `training`. **`dran`** ist der, um den es gerade geht; `meinHund`, `HUND`, `welpe`, `hunde` und so weiter zeigen immer auf ihn. Gewechselt wird nur mit `nimmDran(q)`, das beendet, was sie mit dem anderen angefangen hat (`nimmDran(q,true)` wechselt nur, wenn da nichts ist). Gespeichert als `hunde.aktiv`.
- **Neuer Code in `spiel.js`:** Betrifft es alle Hunde (im Weg stehen, Zeit vergeht, speichern), über `rudel` gehen. Läuft etwas erst später weiter (`geheZu(…, dann)`), den Hund vorher festhalten, sonst trifft es den falschen.
- **Mit einem Hund ist alles wie vorher:** In `aktion.js` hängt jede Regel für mehrere an `allein`. Kein zusätzliches `Math.random()` außerhalb davon: Der Vergleich alt gegen neu lief 100 Minuten Bild für Bild gleich, inklusive Spielstand.
- **Wer was beansprucht**, steht am `HUND` (oben in `rudel.js`): `platz`, `will`, `stelle`, `spot`, `spielt`, `tuer`, `wartet`. Neues Verhalten, das einen Ort belegt: vorher `vergeben(P)` fragen, dann `M_.nimm(P)`. Freigegeben wird in `mach()` und `leben()` von selbst.
- **Ausweichen:** `ausweichen()` sucht beim Laufen eine freie Richtung, `haltAbstand()` lässt keinen in einen anderen hinein, `trennen()` schiebt sanft auseinander, `wegDa()` führt um stehende Hunde herum. Steht einer dauerhaft im Weg, wird er gebeten (`bitte`, `weicht`, `T.beiseite`), außer er schläft, frisst oder ist mit ihr beschäftigt. `hinZu()` sagt, ob er wirklich angekommen ist: vor jedem Sprung auf ein Möbel prüfen.
- **Türen:** Immer nur einer, die anderen warten davor (`anTuer`).
- **Näpfe:** Eine Portion macht einen satt. Der Hungrigste kommt zuerst (`durstig()`), gerufene und Notfälle stehen an (`anstehen`), wer nur Appetit hat, macht etwas anderes. Fiepen tut nur der, der es am nötigsten hat.
- **Kuscheln:** Auf dem Sofa zwei (sie sitzt in der Mitte), im Bett einer. Der Nächste kommt und bleibt unten. Links liegt sonst das Kissen mit den Kreuzen im Weg, der Po steckte darin und das Hinterbein sah abgerissen aus (Nisi, 30.12.): Es ist eine eigene Gruppe und rutscht hinter sie, solange dort ein Hund liegt (`LOSE` in `raum.js`, `kissenPlatz()` in `spiel.js`, ausgemessen). Neue Kuschel- oder Kissenplätze immer mit Hund und von allen Seiten ansehen.
- **Beim Streicheln, Bürsten, Trainieren** laufen die anderen nicht durchs Bild (`tabu`).
- **Wettkampf-Starts für alle zusammen** (Nisi, 30.12., vorerst): `teileStarts()` lässt alle dasselbe `wettkampf` benutzen, das mit den wenigsten Starts. Am Spielstand ist dafür nichts umgebaut.
- **Menüs:** `hundeReihe()` (Pfoten-Menü, Haustür), `werMenue()` (Karte über Wanne und Pflegeschrank). Mit einem Hund ist nichts davon zu sehen.
- Lautstärke je Hund geteilt durch die Wurzel aus der Anzahl, sonst sind drei hechelnde Hunde zu laut.

## Shop, Futter, Leckerli
Dateien: `waren.js`, `laden.js`, `napf.js`, `leckerli.js`

- **Katalog:** steht auf dem Bücherregal, antippen öffnet den Shop. Neues Fach oder neue Ware = Eintrag in `waren.js`; `bald` macht das Fach blass.
- **Füttern** (Paket 5): `fuelle()` in `spiel.js`: sie geht hin, schüttet ein, macht Platz, dann ruft `hunde.napfVoll()` ihn. Ist er satt (Hunger unter 0.25), frisst er später von selbst. Ein voller Napf, angetippt, füllt nichts: `napfVoll()` ruft ihn gleich (ab Hunger/Durst 0.25, Nisi, 30.12.). Ist er satt, sagt der Wassernapf das, der Futternapf zeigt die Sorten. `frisst`/`trinkt` in `stand.js` rechnen Bild für Bild, bei Störung bleibt der Rest in `haus.napf`. Ganz leer gibt es nicht: Der kleine Rest hilft nur im Notfall (bis 0.5, kostet Laune). Tempo von Hunger und Durst nur in `ZEHRT`, Preise und Wirkung nur in `waren.js`. Danach `pruefen.py laden` rechnen lassen.
- **Leckerli** (Paket 5): Glas auf dem Futterschränkchen antippen: sie steckt alle ein, bis zu 10, gemischt (`haus.tasche`, Nisi, 29.12.), Gekaufte gehen direkt in die Tasche. Geben geht überall über das Hund-Menü, Knopf nur, wenn sie welche hat. `zustand.magen` (Grenzen in `MAGEN`): Zehn Leckerli verträgt er immer (Nisi, 29.12.), ab dem achten Keks ist ihm flau, höchstens etwa zehn Minuten lang. Ab 0.95 wird der Magen 1 = übel: Er übergibt sich (`T.uebel`) und bleibt krank, bis Nisi den Fleck (`haus.fleck`) wegwischt, längstens zehn Minuten nach der Uhr (`hund.uebelBis`). Mopp: `GRIFF` in `leckerli.js` ist ausgemessen, sonst stecken die Ärmel im Hoodie (Nisi, 28.12.).
- **Selten:** Beim Fleckwischen kommt sie manchmal auch beim zweiten Antippen nicht hin („Da komme ich gerade nicht hin“). Ursache unbekannt, gezielt nachgestellt klappt es 100 von 100 Mal. Falls Nisi es sieht: fragen, wo Fleck und Hund waren.

## Spielzeug, Matte, Röhre
Dateien: `waren.js` (`SPIELZEUG`), `spielbau.js`, `spielzeug.js`, `hindernis.js`, `aktion.js` (`T.spielen`, `T.bringen`, `T.kong`, `T.matte`, `T.roehre`), `spiel.js`, `tools/spielsachen.py`

- **Neues Spielzeug:** Eintrag in `SPIELZEUG` (Name, Satzteil `mit`, Preis, `spass`), Form in `BAU` und Maße in `FORM` (`spielbau.js`): `r` ist die halbe Höhe, `weit` die halbe Breite, `art` sagt, wie er damit spielt, `hand`/`handDreh`, wie sie es hält, `biss`, wie er es im Maul hat. Danach Bilder in Maul und Hand machen, das Maul von vorn, schräg und von der Seite. **Richtig im Maul** (Nisi, 30.12.: nicht davor hängend): Langes quer durch die Mundwinkel, Scheiben am Rand, Bälle weit offen, Plüsch am Nacken gepackt. `biss.auf` hält den Kiefer genau so weit offen (`schritt()` in `aktion.js`). Dunkle Punkte auf dem Spielzeug heißen: Der Unterkiefer schaut hindurch, dann `auf` größer oder `p` weiter vor. Ein Netz je Stück, alle Teile in derselben Oberfläche (`gummi`, `pluesch`, `stoff`, `matt`).
- **Formen:** `gitter()` und `platte()` in `bau.js`, `seil()` in `spielbau.js` (Stränge als Farbstreifen einer einzigen gedrehten Röhre, darum schlank). **`innen`** bei `gitter()` dreht die Fläche um: Stimmt es nicht, sieht man das Stück nur von manchen Seiten (so war es bei vier Sachen), der Test schaut danach. Muster auf Kugeln malt `kugelBild()` nach der Richtung, an den Polen ist nichts verzerrt.
- **Besitz:** `haus.inventar.spielzeug` ist eine Liste von ids, kein Objekt wie die anderen Fächer: So kommt auch eine alte Fassung der Seite damit zurecht. `spielzeug.D` enthält nur, was ihr gehört.
- **Kaufbare Möbel** (`ware:true` in `STUECKE`, id wie in `waren.js`): `s.fehlt`, bis es gekauft ist, dann `hinstellen()` in `spiel.js`. `start` ist das Lager.
- **Flug:** Die drei vom Anfang (`ALT`) bewegen sich genau wie immer. Neues taumelt nur in der Luft und landet richtig herum, Scheiben haben weniger Schwerkraft (`s.g`).
- **In der Röhre** ist `HUND.innen` gesetzt (der Punkt, an dem er herauskommt): Er weicht nicht aus, keiner schiebt ihn, und `mach()` wartet, bis er draußen ist, sonst käme er durch den Stoff. `pause()` stellt ihn gleich ans Ende. `userData.beule()` wölbt den Stoff.
- **Röhre üben:** Zahlen in `hindernis.js` (`UEBEN`), Können in `hund.agility.roehre`. Danach `pruefen.py spielzeug`, das rechnet die Tage.
- **Schnüffelmatte:** Verstecktes steht in `haus.matte = {sorte, n}`, sofort beim Verstecken, damit nichts verloren geht. Bei flauem Magen hört er auf, der Rest bleibt für später.
- **Kong:** `D.kong.voll` ist die Sorte, gespeichert in `haus.wo.spielzeug.kong.voll`.
- **Fotos im Katalog** entstehen eins je Bild (`fotos()` in `laden.js`), sonst stockt das Handy beim Öffnen.

### Sofas und Deko
Dateien: `waren.js` (`DEKO`, `STILE`), `sofas.js`, `dekobau.js`, `gruen.js`, je Zimmer `wald.js` `botanisch.js` `skandi.js` `retro.js` `kuenstler.js` `strand.js` `gamer.js` `boho.js`, `look.js`, `spiel.js` (`stelleHin`, `tausche`), `tools/sofas.py`, `tools/deko.py`
- **Besitz:** `haus.deko` ist eine Liste von ids (`besitz()` in `waren.js`). Ältere Fassungen der Seite lassen sie in Ruhe.
- **Beliebig oft** (`oft` in `DEKO`): Das erste Stück heißt wie die Ware, jedes weitere `sofa_boho~2`, `~3` … `sorte(id)` gibt die Ware dazu. Jede Kopie ist ein eigenes Stück in `moebel.alle` mit demselben Bauplan, eigenem Platz, Sitz und Hundeplatz (`moebel.dazu(id)`). Darum nie eine feste Liste aus `moebel.liste` anlegen, sondern `moebel.sammle(f)`, die wächst mit. `STUECKE[id]` geht nur mit der Sorte, sonst `moebel.alle[id].d`.
- **Knöpfe im Katalog** (`dekoTaten()` in `spiel.js`): tauschen, dazustellen, hinstellen, noch eins. Nach jedem Tipp steht kurz „Gekauft“ oder „Fertig“, damit ein zweiter nicht gleich noch eins kauft.
- **Neues Sofa:** Funktion in `sofas.js`, Eintrag in `SOFAS` (Maße, Sitze, wo der Hund liegt) und in `DEKO`, gleiche id mit `sofa_`. Sitzhöhe 0,505 und Vorderkante z 0,47 müssen bleiben, sonst passen ihre Haltung und die vom Hund nicht. Kein eigener Code für Sitzen, Kuscheln und Schlafen: Das hängt an `art:'sofa'`.
- **Schlank:** höchstens acht Netze und 20.000 Dreiecke, gemessen nicht mehr als das erste Sofa. `polster()`, `lehne()`, `saum()`, `kissen()` sind die Bausteine. Muster sind gemalte Leinwände, Flicken legt `tuch()` gerade auf jede Seite.
- **Ecksofas** (Strandhaus, Gamer, Boho) gehen rechts (+x) nach vorn. `eckrahmen()` und `eckpolster()` geben jedem Teil eine Nummer `k`, so bekommt jedes Modul seine Farbe. `RE()` dreht ein Teil auf die rechte Seite, `ECKE` sind Maße, Sitze und Hundeplatz.
- **Lange Seite links oder rechts** (Nisi, 31.12.: bei allen Ecksofas, auch bei künftigen): Gebaut wird immer mit der langen Seite rechts. Gespiegelt wird die Gruppe (`s.spiegel`, `moebel.spiegle()`, gespeichert in `haus.spiegel`), alle Maße laufen über `mit()`. Jedes Sofa mit zwei `koerper` kann das von selbst. Steht etwas Lesbares darauf (Controller-Kissen), beim Bauen `G.userData.spiegel` beachten.
- **Kissen** haben Zipfel (`kissenform()`), nicht die Form von `kissen()` in `werk.js`. `lose()`: Sie rutschen hinter den Hund, wenn er dort liegt.
- **Neues Dekostück:** bauen in der Datei seines Zimmers mit den Helfern aus `dekobau.js` (`boden`, `klein`, `wand`, `matte`, `nest`, `sessel`), Preis in `waren.js`, gleiche id. Mehr braucht es nicht: Katalog, Foto, Kaufen, Platz suchen, Lager und Test gehen über die Einträge. `hoehe` = wie hoch etwas an der Wand hängt, `ablage` = darauf kann Kleines stehen, `musik` = spielt die Songs.
- **Schlank:** höchstens neun Netze und 32.000 Dreiecke (`pruefen.py deko` passt auf). Ein volles Wohnzimmer hat etwa 100 bis 155 Zeichenaufträge und 240.000 bis 310.000 Dreiecke. Was nicht gekauft ist, wird nicht gebaut, Fotos im Katalog geben ihren Speicher wieder frei (`vergiss()`). Für ruhiges Holz `MAT.weich` nehmen, `MAT.holz` ist auf großen Flächen zu streifig.
- **Tauschen** (`statt`: sofa, sessel, tisch, lampe, teppich, koerbchen; `tausche` in `spiel.js`): Das neue kommt an den Platz vom alten, Sachen auf dem Tisch ziehen mit.
- **Kein Platz:** `freierPlatz()` sucht im Wohnzimmer, für Kamine schiebt `zurSeite()` ein niedriges Möbel weg, sonst Lager.
- **Näpfe und Spielzeugkiste** sind keine neuen Stücke, sondern Aussehen (`haus.look`, `look.js`). `moebel.umbauen(s)` baut das Stück neu, Teile mit `userData.bleibt` (Deckel, Inhalt) bleiben.
- **Neues immer im Zimmer ansehen, nah und neben Altem**, nicht nur als Katalogfoto: Erst das eingebrannte Licht zeigt, ob eine Fläche auf links liegt (dann wird sie fleckig dunkel).
- **Kissen in Körben** immer mit `sitzkissen()` und `lehnkissen()`: Sie folgen der runden Form und lassen Luft zum Geflecht. Eckige Kissen stecken in den Stäben (Nisi, 30.12.). `luftig` am Eintrag, damit das Raumlicht lockeres Geflecht nicht für eine dichte Wand hält.
- **Kamin:** Flammen und flackernder Schein sind eigene Shader (`feuer()`, Kerze `kerzenM`), sie laufen über `zeit`, der Schornstein (`userData.oben`) verschwindet, wenn die Kamera dahinter steht (`KAMINE` in `spiel.js`), sonst verdeckt er das Zimmer. Hundeplatz `kamin`.
- **Sofas tauschen:** Das neue kommt an den Platz vom alten. Wer darauf sitzt oder liegt, steht auf, und `platzMachen()` räumt alles aus dem Weg, wie nach dem Pinsel. Kommt sie nicht hin, rückt der Couchtisch.
- **Passt ein Sofa nicht an den Platz vom alten**, rückt zuerst der Couchtisch weg (bis 1,4 m), erst dann das Sofa. Sonst landet ein Ecksofa hinter einem tiefen Tisch woanders als zweites.
- **Mehrere Muster auf einem Bild** (`MUSTER` in `boho.js`): Alle Kissen zusammen sind ein Netz.
- **LED** (`led()` in `dekobau.js`): Leiste und Schein laufen über `zeit`. Der Schein färbt die Wand, statt sie nur aufzuhellen, sonst sieht man ihn auf der hellen nicht. Steht das Möbel frei, blendet `setze()` ihn aus (`userData.wandschein`). `neon()` für Leuchtschrift.
- **Weiß lackiertes Holz:** `LACK` und `lackieren()`, `MAT.weich` ist in Weiß zu streifig.
- **Eigener Zufall** (`wurf()`) beim Malen, damit jedes Sofa immer gleich aussieht.

## Fell, Baden, Bürsten
Dateien: `stand.js`, `fell.js`, `baden.js`, `buersten.js`, `wanne.js`

- **Fell** (Nisi, 29.12.): Im Spiel gibt es keine Tage, nur echte Stunden. `zustand.fell` ändert nur `stand.js`: `zehrt` (zu Hause langsam, bis `FELL.zuhause`), `schmutzig(hund,was)` für draußen (`SCHMUTZ`; nach jedem Spaziergang ist er schmutzig), `gebadet()`. Schmutzig sinkt die Laune schnell, Streicheln und Leckerli helfen kaum (`zaeh`), und mit schlechter Laune geht er nicht raus (`keineLust()`, für Paket 8). Am Hund nur dezent (`uDreck` in `hund.js`).
- **Baden** (Paket 6): `bade.phase`: `ein` (er kommt, sie lässt Wasser ein) → `da` (Schwamm, dann Brause) → `raus` → aus. `T.baden` liest nur `haltung()`. Schaum entsteht an den Tastpunkten unterm Finger, nie im Gesicht. Ist eine Seite fertig, dreht er sich um; die letzten unerreichbaren Stellen zählen nicht (`still`). Lohn nur, soweit er es nötig hatte (`badLohn`), Aufhören bringt nichts. Das Wasser (`haus.wanne`) lässt Nisi immer selbst ab (Wanne antippen), in benutztem (`benutzt`) wird nicht noch einmal gebadet.
- **Bürsten** (Paket 6): Pflegeschrank antippen. Phasen `ruf` → `hin` → `da` → `fertig`, `vorIhn()` in `spiel.js` sucht den Platz. `zustand.glanz` 0..1 vergeht nach Stunden; Lohn nur, soweit er nicht mehr glänzt (`buerstLohn`). Ab „Schmutzig“ erst baden. Shampoos und Bürsten: `PFLEGE` in `waren.js`; Auswahl an Wanne und Schrank nur mit gekauften (`auswahl()`). Danach `pruefen.py buersten`.

## Streicheln, Kuscheln, Bindung
Dateien: `streicheln.js`, `aktion.js`, `stand.js`

- **Bindung** nur über `binde(hund,was,wert)` in `stand.js` (in `aktion.js`: `freut(laune,was,wert)`), nie direkt hochzählen. Grenzen je Tag in `BINDUNG`: jede Beschäftigung hat ihre eigene, zusammen höchstens 5 Punkte; je mehr da ist, desto zäher (10 auf 100 % mindestens vier Wochen). Neue Beschäftigung = neuer Eintrag dort, `ganz` bleibt. Gestreichelt werden will er zweimal hintereinander (das zweite Mal zählt halb), dann hat er genug (`T.genug`, Hand im Menü blass), alle drei Stunden geht es wieder (`schmusesatt`). Fasst man ihn beim Streicheln dreimal an, wo er es nicht mag, reicht es ihm auch, ohne Belohnung.
- **Streicheln** (Paket 4): Ablauf über `streichel.phase`: `ruf` (er bleibt stehen) → `hin` (sie geht zu ihm) → `da` → `jubel` → aus. `T.streicheln` in `aktion.js` liest nur `haltung()`. Zonen kommen aus Knochen und Lage im Netz (`tastpunkte`), gelten also in jeder Haltung und für neue Rassen mit denselben Knochen. Abneigungen: `hund.petDislikeZones`. **Nirgends hinschreiben, was er mag oder nicht** (Nisi, 28.12.), auch nicht nach dem Entdecken: man sieht es nur an seiner Reaktion (Ohren zurück, wegdrehen, schütteln, Hecheln hört auf). `discoveredPetDislikeZones` bleibt darum leer. Ab halbem Herz legt er sich auf die Seite, außer er mag es am Bauch nicht; mag er im Liegen etwas nicht, setzt er sich wieder auf. Finger daneben dreht, zwei Finger zoomen. Weiche Kameraschwenks: `schwenk({w,h,d})` in `spiel.js`; `sicht` springt dabei sofort aufs Ziel, nur das Bild kommt nach.
- **Kuscheln:** sie sitzt auf dem Sofa oder liegt im Bett; **Rufen** im Pfoten-Menü (Nisi, 28.12.), Möbel nochmal oder den Hund antippen → `T.kuscheln`: er springt hoch und legt sich zu ihr, auch aus anderen Zimmern. Liegt er schon bei ihr, öffnet Antippen das Hund-Menü. Wo er liegt, steht als `kuschel` im `tipp` von Sofa und Bett, passend zu den Haltungen `kuschelt` und `kuschelbett`; ihre Hand macht `kraulen()` in `spiel.js` (ihr Arm reicht nur 33 cm weit). Von selbst springt er weiter nicht zu ihr hoch.
- **Kurz loben** (Nisi, 30.12.): in der normalen Ansicht über ihn wischen (`lobe()` in `spiel.js`, `lob()` in `aktion.js`), nur wenn er höchstens 2,2 m weg und wach ist. So ein Finger läuft und dreht nicht; bleibt er nach 0,3 s nicht auf ihm, steuert er ganz normal. Mit Spielzeug in der Hand bleibt der Wisch nach oben ein Wurf. Er macht weiter, was er gerade tat. Zählt einmal in der Minute, höchstens viermal am Tag (`BINDUNG.lob`).

## Tricks und Trainieren
Dateien: `tricks.js`, `kunst.js`, `training.js`, `trickbild.js`, `aktion.js` (`T.trainieren`), `hund.js`

- **Aufteilung:** `tricks.js` rechnet nur (welche Tricks, Lernen, Chance, Freischalten), `kunst.js` macht die Bewegungen, `training.js` ist die Ego-Ansicht mit Knöpfen. Der Wettkampf benutzt `kunst.js` und `tricks.js` mit. Neuer Trick = Eintrag in `TRICKS`, Ablauf in `K` (`kunst.js`), Symbol in `TRICKBILD`; der Test nimmt ihn von selbst mit, wenn er in `ALLE` steht.
- **Lernen** (Nisi, 29.12.: Champion nach 3 bis 4 Wochen, 6 bis 8 sind ihr zu lang): `hund.training[id] = {k: Können 0..1, f: Frische, am, bis, n, gut}`. Jede Übung kostet Frische, nach sieben muss der Trick sacken: Knopf blass, dreieinhalb Stunden lang (`bis`, eine Uhrzeit), so lange übt er ihn nicht, beim Antippen steht da, wie lange noch (Nisi, 29.12.: Die Pause muss wirklich gelten. Vorher war der Knopf schon nach 18 Minuten wieder frei). Lob gleich nach dem **gelungenen** Trick hilft beim Lernen, nach 4,5 Sekunden nicht mehr: Leckerli viel (`lernt` in `waren.js`), Streicheln wenig (`LERNEN.lob`, ab 20 cm Fell, nicht an Stellen, die er nicht mag). Beides zählt je Trick einmal, auch zusammen. Über 0.9 (`sitzt`) kommt nur noch langsamer Feinschliff. Alle Zahlen in `LERNEN`, danach `pruefen.py tricks`.
- **Ablauf:** `trainPlatz()` in `spiel.js` sucht eine Stelle, an der er sich drehen und wälzen kann. `training.phase`: `ruf` (beide gehen hin) → `da`. Der Hund holt sich das Kommando mit `auftrag()` (da fällt die Entscheidung, ob es klappt), danach `gezeigt()`. Tippt man schneller, zählt nur das letzte.
- **Er steht schräg** (`SCHRAEG`), den Kopf zu dir gedreht: Genau von vorne sehen Sitz und Stehen gleich aus. `q.schau` in `kunst.js` ist der Winkel vom Körper zu dir.
- **Notfall:** Durst, Hunger, Übelkeit und Erschöpfung beenden das Training sofort, auch mitten im Trick (`muss()` in `T.trainieren`).
- **Neue Bewegungen in `hund.js`:** Haltung `maennchen` (Vorderbeine frei, Winkel in `ARM`), `waelz` 0..1 in der Haltung `seite` (über den Rücken auf die andere Seite, danach dreht sich `seite` von selbst um), `bellt`, `paddeln`, `trippeln`. Beim Wälzen hebt `WAELZ.hoch` ihn so weit an, dass Kopf und Ohren nicht im Boden stecken (ausgemessen).
- **Symbole** in `trickbild.js` sind seine echten Umrisse von der Seite, nicht gezeichnet.
- **Gib Laut** bellt bei jedem `bellt:1` in `kunst.js`, den Ton macht `laute.js` von selbst.
- **Trainieren blass** (Nisi, 30.12.): `ohneTraining()` in `spiel.js` sagt, warum es gerade nicht geht (braucht etwas, zu müde, keine Lust, alle Tricks müssen sacken). Derselbe Satz kommt beim Antippen. Neuer Grund gehört dort hinein.

## Spaziergang und Spielwiese
- **Aufteilung:** `gassi.js` hat alle Regeln und Zahlen und kennt kein three (läuft auch in node, zum Rechnen). `karte.js` zeichnet die Karte und nimmt den Finger, `spaziergang.js` ist der Ablauf (Zustand `stand`: `weg`, `tor`, `wiese`, `da`, `karte`), `spielwiese.js` nur das, was auf der Wiese passiert.
- **Eigene Szene** wie bei der Bühne: `gassiHin`/`gassiHeim` in `spiel.js` hängen Mädchen und Hund um. Es sind dieselben Objekte wie zu Hause, darum gelten Kleiderschrank-Farben und Schmutz von selbst. Zu Hause steht solange alles still (`gassi.laeuft`).
- **Weg:** `wegAus(P)` macht aus der Zeichnung alle Meter einen Punkt (`W.x`, `W.z`, `W.w`, `W.karte`). Gerechnet wird in `s` (Meter auf dem Weg) und `q` (quer dazu, rechts ist plus): `stelle(W,s,q)` und zurück `woAuf(W,p,ungefähr)`. In Kurven ist innen kürzer, deshalb teilt `woAuf` durch `1+Kurve·q`, sonst bleibt sie dort hängen.
- **Schlank:** `landschaft.js` baut nur die Felder um die beiden, jede Sorte ist ein `InstancedMesh` mit fester Zahl (`V`), Felder werden aus der `saat` immer gleich neu gewürfelt. Alles sinkt in der Ferne weg (`BIEGE` im Shader). Einzelne Dinge (Kiste, Hunde) müssen sich selbst um `senke(Abstand)` tiefer setzen. Rund 25 Draw Calls, die Wohnung hat über 100.
- **Meter für Meter:** `laeuftWeiter()` zieht Energie, Durst und Hunger ab und macht ihn schmutzig, die Pause steht ab dem ersten Meter in `hund.gassi.bis`. Geht die App unterwegs zu, ist man danach zu Hause, und alles stimmt trotzdem. `merke()` speichert solange den Platz und den Blick von zu Hause (`sichtWar`), und Spielzeug auf der Wiese als „in der Kiste“.
- **Leine:** Verlet-Seil von der Hand zur Schlaufe an `K.brust`. Walzen um den Hund halten es draußen. Er bleibt bei `LEINE.lang`, versperrt er ihr den Weg, wechselt er die Seite (`seite`, `stoss`).
- **Dinge am Weg** sind Einträge in `liste` (`art`, `s`, `q`), das Netz (`ding`) kommt erst, wenn sie in der Nähe sind. Im Test eigene Einträge hineinlegen, nie einen vorhandenen verschieben (Platz ist schon ausgerechnet).
- **Spielwiese:** `spielzeugKiste` arbeitet draußen mit, weil `spiel.js` ihr dort einen Raum `wiese` und als Mädchen `gassi.sie` gibt (`wiese_()`, `ichHier`). Jeder andere Hund ist ein `darsteller()` mit einem Ablauf (`bummelt`, `jagt`, `klaut`). Läuft ein Ablauf aus, fängt `schritt()` ihn mit `bummelt` neu an, sonst bliebe der Hund stehen. `belegt` heißt: spielt gerade mit jemandem.
- **Aussehen der Spielwiese** (`wiesenbau.js`): gebaut mit denselben Werkzeugen und Oberflächen wie die Möbel, je Oberfläche ein Netz, dazu Kopien für Gras, Blumen und Steine. Entsteht einmal, hinter dem Vorhang beim Losgehen, wenn die Route daran vorbeiführt. Die Plätze stehen in `ORTE`, Beete und Wege in `BEETE` und `WEGE`. Wo Erde, Sand und Schatten sind, malt `bodenkarte()` in ein Bild, daraus rechnet der Wiesen-Shader den Boden. Der Boden ist dort eben (`uAb`), sonst würden die Möbel-Oberflächen in der Ferne schweben. Rund 85 bis 127 Draw Calls. Schatten werfen nur die großen Sachen.
- **Durchlässig:** Dach, Stamm, Krone und Sonnenschirm haben je einen Wert `weg`, der hochgeht, sobald sie zwischen Kamera und Mädchen geraten (`SPERRT`). Neue hohe Sachen brauchen dort einen Eintrag.
- **Nichts läuft hindurch** (Nisi, 31.12.): `feste` sind Kreise, an denen alle abprallen. Neues Ding = neuer `fest(x,z,r)`. Für die Hunde macht das `drumrum()` (darsteller.js, sein ganzer Körper zählt, nicht nur die Mitte), auch am Weg: `hindernisse()` in `spaziergang.js` nimmt Laternen, Bänke und Geschenkboxen, offen auch den Deckel. `huellen` sind die großen Sachen, um die sie in einem Bogen laufen (`lenk()`), sonst rutschen sie daran entlang oder bleiben hängen.
- **Fundstücke:** `flug` in `FORM` ändert Schwerkraft und Zeit, `bogen` fliegt eine feste Schleife (`s.bahn`), `reicht` wirft weiter. Solange etwas mit `flug` noch in der Luft ist, wartet er darunter und schnappt es im Sprung (`springtHoch`, auf der Wiese in `greift`). `blasen` wird nicht geworfen, `wurf()` und `wurfNach()` geben dann `null` zurück.
- **Fliegendes Spielzeug** wird erst unter 60 cm von Möbeln weggeschoben (31.12.). Vorher trieben alle Frisbees über Tisch und Sofa zur Seite ab und landeten nicht da, wo man hintippt.
- **Abend:** `stimmung(0..1)` stellt Himmel, Licht, Dunst und Laub zusammen um. Fenster und Laternen erkennt der Shader an ihrer Farbe. Die Hunde haben eigenes Licht und bekommen es über `ton`. Zum Anschauen `window.__abend=1` setzen.

## Wettkampf und Bühne
Dateien: `klassen.js`, `wettkampf.js`, `darsteller.js`, `buehne.js`, `musik.js`, `garten.js` (`park()`), `hund.js` (`FELLE`)

- **Aufteilung:** `klassen.js` rechnet nur (Klassen, Starts, Noten, Gegner, Preisgeld, Aufstieg). `wettkampf.js` ist das Menü an der Haustür und der ganze Ablauf als ein `function*` (`spielen()`, `ehrung()`). `darsteller.js` steuert einen Hund auf der Bühne, ohne Möbel und ohne eigenen Willen. Frisbee und Agility können `darsteller`, `musik` und die Karte mitbenutzen.
- **Aufstieg:** `WETTKAMPF.siege` erste Plätze in der höchsten Klasse (`gehorsam.s`). Stände mit Punkten (`p`, VERSION 1) rechnet `klassenAus` in Siege um.
- **Eigene Szene:** Die Bühne wird beim ersten Wettkampf gebaut. Solange er läuft, kehrt `bildschritt()` gleich nach `wett.schritt(dt)` zurück: Zu Hause steht alles still, `welpe.objekt` hängt so lange in der Bühnenszene. `wettHin()` und `wettHeim()` in `spiel.js` räumen vorher und nachher auf, danach steht er neben ihr.
- **`stand`** sagt, wo der Ablauf ist: `hin`, `kommando`, `zeigt`, `bleib`, `kuer`, `noten`, `ehrung`, `karte`. Die Tests richten sich danach.
- **Abgerechnet wird, sobald die Noten feststehen**, noch vor der Siegerehrung, und gleich gespeichert. Der Start zählt schon beim Losgehen: Abbrechen oder App schließen kostet ihn.
- **Noten:** Pflicht, Bleib, Kür und Herz (Bindung, Gelassenheit, Lernfreude) je 0 bis 10, jeder Richter gewichtet anders (`RICHTER.g`). In der Kür zählt Abwechslung, die vierte Wiederholung bringt nichts mehr. Nach Änderungen an Zahlen `pruefen.py wettkampf` rechnen lassen, Ziel sind 3 bis 4 Wochen bis zum Champion.
- **Kamera:** feste Einstellungen (`TOTAL`, `NAH`, `PODIUM`, `SIEGER`), `fahr(ziel, sekunden)` fährt weich hin. `passt(breite, höhe)` rechnet den Abstand aus, damit es hoch und quer ins Bild passt.
- **Andere Fellfarben:** `felle.js` (Name, Ton, Farbe des Symbols, Höhe der Stimme). Gilt auch für den eigenen Hund: `hund.farbe` im Spielstand färbt Fell, Stimme, Podest und den Text im Pfoten-Menü, aussuchen kann man sie erst im Tierheim (Paket 9). Schmutz und Glanz richten sich nach der Farbe (`dunkel`, `tief` im Fell-Shader in `hund.js`), sonst wird ein schwarzer Hund grau. Bei Gelb rechnet der Shader genau wie vorher. Benutzen: `ladeHund('schoko')` oder später `faerbe('schoko')`, Strähnen und Schatten bleiben. Auf dem Podest färben sich höchstens drei geladene Hunde für jeden Nachbarn um (`wird()` in `darsteller.js`). `uFell` muss für Gelb überall 0 sein, sonst wird Bobby schwarz. Die fünf Gegner haben immer fünf verschiedene Farben, nie die des eigenen Hundes. `gehorsam.zuletzt` merkt sich, wer in den letzten vier Wettkämpfen da war.
- **Musik:** `wecke()` muss direkt beim Tipp auf „Los geht’s“ laufen und spielt beide Songs kurz stumm an, sonst bleibt der zweite auf dem iPhone still. Das Radio setzt danach wieder ein. Der Bühnen-Song beginnt mit 6,7 leisen Sekunden, die genau so lang sind wie der Auftritt: Wird der Auftritt länger oder kürzer, `ab` und `vorspiel` in `LIEDER` prüfen (der Test meckert).
- **Bühne:** Boden ist y=0, vorne ist +z, `hoehe(x,z)` kennt Matte, Stufe, Wiese und Podest. Eigenes Holz `MAT.brett`, Farben an Nisis Bild ausgemessen. 13 bis 18 Draw Calls, mit drei Hunden 31.

## Pokale
- `pokale.js` hat nur Regeln (`POKALE`: Name, Grund, Platz im Regal) und läuft ohne three, `pokalbau.js` baut sie. Neuer Pokal = Eintrag in `POKALE`, Form in `FORM`, Bedingung in `nachWettkampf` oder `zuHause`, Zeile in `hilfe.js`.
- Stand: `haus.pokale = {id:{am,hund}}`. `null` = Stand von vor den Pokalen, dann trägt `nachtragen()` ein, was schon geschafft ist (`am:0`, das Schild zeigt kein Datum). Sie gehören dem Haushalt, nicht dem Hund.
- Metall ist ein einziges Matcap-Material (`glanz()`), die Farbe steckt in den Ecken: 2 bis 3 Draw Calls je Pokal. `backen=false`, darum muss beim Dazustellen kein Licht neu gebacken werden.
- Der goldene Welpe ist das echte Netz vom Hund in Männchen-Haltung, vergröbert. Er wird erst gebaut, wenn er gebraucht wird (`g.wartet`).
- Fächer innen: etwa 0,28 m hoch, höher darf nur, was oben steht (der Test prüft das).
- `foto()` macht die kleinen Bilder für Karte, Lager und Spielzeugkiste. Das Bildziel ist schon sRGB: nicht noch einmal umrechnen, sonst werden sie blass (so war es bis 30.12.).

## Töne
Dateien: `laute.js`, `klang.js`, `tools/laute.py`, `sounds/HERKUNFT.md`, `radio.js`, `radioton.js`, `musik.js`, `nahtlos.js`

- **Radio von allein an** (Nisi 29.12.): `radioton.js` ist ein eigenes Modul vor `spiel.js` und spielt schon beim Laden, wo der Browser es erlaubt, sonst ab dem ersten Fingertipp. Aus oder ein anderer Song wird in `pawvale_radio` gemerkt. Kein three importieren, sonst wartet die Musik darauf.

- **Musik nie über `<audio>` oder `new Audio()`** (Nisi 29.12.: ihr Handy gab beim Öffnen ständig Benachrichtigungstöne von sich): Chrome auf Android legt dafür eine „Medienwiedergabe“-Benachrichtigung an. `nahtlos.js` holt den ganzen Song, entpackt ihn (32 kHz, gut 40 MB je drei Minuten) und spielt ihn über Web Audio, das meldet nichts.
- **Songs ohne Naht** (`nahtlos.js`, Nisi 29.12.): ab `raus` setzt der nächste bei `ab` ein, 4 Sekunden Überblendung. `raus` liegt auf einem Taktschlag kurz bevor der Song selbst ausklingt, `ab` auf dem ersten. Neuer Song ohne die Werte: 8 Sekunden vor Schluss, dann nachmessen. Im Radio spielt „Alle nacheinander“ die `SONGS` (in `radioton.js`) der Reihe nach.

- **Die Stimme schaut nur zu:** `stimme.hoer(o, dt, hier)` bekommt jedes Bild dasselbe `o` wie `hund.js` und merkt selbst, was zu hören ist: `bellt`, `heult`, `winselt` (1 kurz, 2 bittend, 3 dringend), `gaehnen` einmal, `hecheln`, `kauen`, `trinken`, `schlaf` und die Haltung `schnueffelt`, solange es dauert. Neues Verhalten braucht darum keinen eigenen Tonaufruf. In `aktion.js` lässt `bell(n)` ihn nebenbei bellen, egal was er gerade tut.
- **Nicht nerven:** Hecheln wird nach fünf Sekunden leiser, beim Schnarchen gibt es lange Pausen, mit Spielzeug in der Hand bellt er immer seltener, Heulen höchstens alle fünf Minuten. Ein gewöhnlicher Nachmittag wird in `pruefen.py toene` gezählt.
- **Nebenan** ist er leiser und dumpfer (`NEBENAN`). Das Heulen ist etwas hallig und kommt nur, wenn er allein in einem anderen Zimmer ist (`T.zuDir`).
- **Fiepen** bei leerem Napf ab Hunger oder Durst 0.6, alle halbe bis ganze Minute, bis jemand etwas hineintut. Welches Streicheln er nicht mag, verrät kein Ton.
- **Selbst gerechnet** (`klang.js`): `schlag(nass)` je Schlag beim Schütteln. Schritte sind auf allen Böden still: Holz, Fliesen, Wassertropfen und später auch das Trappeln auf dem Teppich wollte Nisi nicht (29.12.). Der Anschluss ist noch da: `hund.js` zählt in `bewege.tritte`, wie viele Pfoten in diesem Bild aufsetzen, den Boden sagen `boden()` in `aktion.js` und `darsteller.js`. Neuer Boden = Eintrag in `KLANG.tritt` und Töne in `G` (`laute.js`). Handylautsprecher geben unter 400 Hz fast nichts wieder.
- **Zuschneiden:** Zeiten, Tempo und Entrauschen stehen in `SCHNITTE` (`tools/laute.py`), die Originale liegen nicht im Repo. Hecheln und Trinken sind auf das Tempo von Kiefer und Zunge in `hund.js` gezogen. Lautstärken stehen in `LAUTE`.
- **iPhone:** Der Ton geht erst nach dem ersten Fingertipp an, und der Stummschalter an der Seite macht die Hundetöne stumm.
- Für Tests und Film rechnet `laute.nimm(offlineContext, uhr)` alles ohne Lautsprecher in einen Tonspeicher.

## Testen: worauf achten
- Mehrere Hunde: `tools/hunde.py`. `stell(ort, ich, [[x,z,w,was], …])` setzt alle hin, `lauf(n)` passt dabei auf, dass keiner springt, in Möbeln oder in einem anderen Hund steckt.
- `mach("sitz")` gibt es nur in den Tests (`main()` in `pruefen.py`): Er bleibt stehen, wo er ist.
- Vor der Spielzeugkiste trifft der Finger die Kiste statt den Hund.
- Läuft sie im Test gegen die Haustür, geht das Wettkampf-Menü auf und liegt über allen Knöpfen: vorher `tuerMenue.zu()`.
- Ausgabe nie mit `cut` oder `tail` kürzen, ohne auch den Rückgabewert anzusehen: So sah ein Abbruch schon zweimal wie „keine Ausgabe“ aus.
- Vor `hundTipp()` das Spielzeug wegräumen: Liegt etwas vor ihm, trifft der Finger das statt ihn (so war es beim Tau, 29.12.).
- Meckert ein Test nur manchmal: nicht einfach lockern, sondern die Stelle oft wiederholen und den Zustand mitschreiben, bis die Ursache klar ist.
- Hängt ein Lauf (Browser bei 100 % CPU), steckt eine Endlosschleife im Spiel, nicht im Test: in einer Kopie Wächter einbauen, die nach 400 Runden im selben Bild einen Fehler mit Zustand werfen, und lange laufen lassen.
- **Neues Menü oder neuer Text:** in `passt()` eine Zeile mit `schau('Name')` ergänzen. Der Test öffnet alles auf 320 bis 852 px Breite, mit langem Hundenamen und vielen Münzen, und meldet Text, der hinausragt, abgeschnitten, halb verdeckt oder übereinander ist.
- Mit `window.__ohneBild=1` rechnet `__spiel.bildschritt(dt)`, ohne zu zeichnen: So lassen sich zehn Minuten Spielzeit in Sekunden durchspielen.
