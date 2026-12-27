# Komplett-Spezifikation: PawVale — Cozy 3D-Hundepflege- & Wettkampfspiel (Three.js, Mobile-First)

> **Kontext / aktueller Stand:** Eine erste Wohnzimmer-3D-Szene existiert bereits. Behalte die warme Beleuchtung, die weiche Pastell-Optik ohne Outlines und die gemütliche Atmosphäre bei — gib Oberflächen aber etwas mehr **Textur und Tiefe** (nicht zu flach; dezente PBR-artige Stoff-, Holz-, Putz-, Leder- und Fell-Strukturen). Baue UI, Steuerung, 4-Zimmer-Wohnung, Hunde- und Avatar-Look, Hunde-Verhalten und alle Systeme exakt wie unten beschrieben modular Schritt für Schritt aus.

## 1. Stil, Kamera, Avatar & Hunde-Look
Die Perspektive teilt sich bewusst zwischen Alltag (mit Avatar) und direkter Pflege-/Action-Interaktion (Ego-Perspektive):

- **Im Haus (allgemeine Raumansicht) & beim Spaziergang → MIT Avatar (Third-Person / Diorama):**
  - Der überarbeitete Chibi-Avatar (Natur-Entdeckerin, **weiterhin ein süßes kleines Mädchen** — nicht zu erwachsen, nur mit etwas mehr Textur, weicheren Händen/Proportionen und Tiefe gemäß neuer Avatar-Referenz) ist sichtbar und interagiert aktiv mit Möbeln, Gegenständen und dem Hund.
  - *Wohnzimmer, Schlafzimmer, Küche & Bad:* Gemütliche 3D-Diorama-Perspektive; der Avatar bewegt sich im Raum, läuft zu angetippten Objekten und führt passende Aktionen aus (z. B. Hinsetzen, Hinknien, Füttern).
  - *Spaziergang:* Dritte-Person-Kamera leicht seitlich/hinter Avatar + Hund; der Avatar hält die Leine sichtbar in der Hand (weiche Kurve/Linie zum Halsbereich des Hundes).
- **Streicheln, Baden, Bürsten, Training & Wettkämpfe → Ego-Perspektive (OHNE Avatar):**
  - *Streicheln:* Weicher Kameraschwenk in eine nahe **Ego-Perspektive direkt auf den Hund** (Avatar ausgeblendet). Der Spieler streichelt per Tipp-/Wischbewegung über verschiedene Körperzonen des Hundes — Details zur **Zonen-Mechanik (Vorlieben & wenige Abneigungen pro Hund)** und zum **fröhlichen Aufspringen** siehe Abschnitt 3 & 5.
  - *Baden (Badewanne):* Nahansicht in Ego-Perspektive direkt auf den Hund in der Wanne (nur der Hund sichtbar). Zwei klare Phasen: zuerst mit dem **Schwamm** einseifen/schrubben (Schaum entsteht an den berührten Stellen), danach mit der **Duschbrause** den Schaum abspülen (Wasserstrahl + verschwindender Schaum).
  - *Bürsten:* Nahansicht in Ego-Perspektive direkt auf den Hund; per Wischen mit der **Bürste** übers Fell bürsten (löst Staub/Verfilzungen, steigert Fellglanz, Laune & Bindung).
  - *Tricks trainieren (zuhause):* Weicher Kameraschwenk in frontale, nahe Ego-Perspektive direkt auf den Hund (Avatar ausgeblendet). Schlanke Trick-Buttons am unteren Rand, nach erfolgreichem Trick ein kleiner **Leckerli-Button** zur Belohnung, schlanker *Zurück*-Button oben links zurück ins Wohnzimmer.
  - *Gehorsam & Tricks (Wettkampf):* Frontale Ego-Perspektive direkt auf den Hund auf einer **kleinen, gemütlichen Holzbühne**.
  - *Frisbee-Wurf (Frisbee-Wiese):* Ego-Perspektive vom Abwurfpunkt aufs Feld; Wurf per Wischbewegung direkt vom unteren Bildrand (Kamera folgt der Scheibe/dem Hund bei Bedarf sanft).
  - *Hindernisparcours (Agility-Park draußen):* Mitgehende/schwenkende Ego-Perspektive mit Blick auf den Hund und das nächste Hindernis.
- **Hunde-Look (WICHTIG – nicht zu puppenhaft!):**
  - Weiche matte Pastell-3D-Optik ohne Outlines (passend zu den **neuen Vorder-/Seitenansicht-Referenzen aller 5 Rassen** sowie der **Labrador-Rundumsicht**).
  - **Natürliches Welpengesicht statt Puppen-/Spielfigur-Look:** Augen eher mittelgroß (ca. **15–20 % kleiner** als im ersten Prototyp), leicht tiefer in den Kopf eingebettet (im Profil nicht kugelig abstehend), wenig sichtbares Augenweiß am Rand, weiche obere Lidlinie; **keine aufgemalten dünnen Cartoon-Augenbrauen** und **kein starkes rosa Wangen-Rouge**.
  - Weicherer Übergang zwischen Stirn und Schnauze (kein steiler Knick), Schnauze leicht breiter/natürlicher, Nase weich integriert, ruhige kleine Mundlinie.
  - **Rassen deutlich über Körperform & Felllänge unterscheidbar:** Insbesondere der **Golden Retriever** bekommt sichtbar **längeres, fluffigeres/befedertes Fell** (Brustkrause, Ohrenränder, Bauch, Beinrückseiten, buschige Rute), damit er sich klar vom kurzhaarigen gelben Labrador abhebt; **Corgi** mit kurzem Stummelschwanz und großen Stehohren; **Border Collie** schlank mit halb gekippten Ohren; **Tamaskan** wolfsähnlich-hochbeinig mit buschiger Rute.
- **Avatar-Look:**
  - Orientiert sich an der **überarbeiteten Avatar-Referenz**: kindlich-süßes Mädchen (Chibi-Charme bleibt erhalten, aber weniger klobig als im allerersten Prototyp), natürliche vereinfachte Hände, warmes Kastanienbraun mit zwei kleinen geflochtenen Dutts und langen Zöpfen (Blätter, Gänseblümchen, kleine Eichel-Perlen), cremefarbenes Leinenhemd, dunkelgrüne Latzhose mit Pilz-/Blatt-Stickerei, Ledergürtel, Wanderstiefel und kleiner Rucksack.
- **Branding / Icon:** Schlichtes, warmes **PawVale**-App-Icon (Welpe auf sonniger Wiese, Pfoten bleiben komplett *innerhalb* des abgerundeten Icon-Rahmens).
- **Performance:** Mobilfreundliche Low-/Mid-Poly-Geometrie für flüssiges Spielen im Handy-Browser; Texturen sparsam/clever (z. B. prozedural oder kleine Atlanten), damit es trotzdem plastisch und nicht flach wirkt.

## 2. Touch-Steuerung (Unsichtbarer Split-Screen, kein Joystick-UI!)
Entferne den sichtbaren **Joystick unten links** komplett (er überlappte das Hundebett) und nutze stattdessen zwei unsichtbare Multi-Touch-Zonen:

- **Keine sichtbaren Steuerungs-Overlays** im Ruhemodus (kein fester Joystick-Kreis, kein Kamera-Pad). Optional darf während des Laufens ein ganz dezenter, halbtransparenter Ring temporär unter dem linken Daumen erscheinen, der beim Loslassen sofort verschwindet.
- **Linke Bildschirmhälfte (`clientX < innerWidth / 2`) = Laufen (Floating Virtual Stick):**
  - Aufsetzen des linken Daumens merkt sich den Startpunkt dynamisch.
  - Bewegt den Avatar **relativ zur aktuellen Kamerarichtung** auf der Bodenebene (Kollisionen mit Möbeln beachten, kein Steckenbleiben).
  - Start-Schwelle / Deadzone: ca. **8–12 px**.
- **Rechte Bildschirmhälfte (`clientX >= innerWidth / 2`) = Kamera drehen (Orbit):**
  - Horizontales Ziehen dreht die Kamera weich um den Raum bzw. Avatar (Yaw), optional leichtes vertikales Neigen (Pitch) in engen Grenzen.
  - **Kamera-Grenzen im Zimmer:** Bei der offenen Diorama-Ansicht die horizontale Drehung begrenzen (z. B. ca. **±35° bis ±45°**), damit man nicht hinter die Wände blickt (oder 4 Wände mit automatischem Cutaway der vorderen Wände verwenden). Vertikale Neigung ebenfalls begrenzen.
- **Tipp-vs-Drag-Erkennung fürs Raycasting:** Auf *beiden* Bildschirmhälften gilt: Löst sich der Finger wieder, bevor ca. **8–12 px** Bewegung (und eine kurze Tipp-Dauer) überschritten wurden, wird ein normales **Raycasting-Tippen** auf 3D-Objekte/Hund/Boden ausgelöst.
- **Multi-Touch & Browser-Verhalten:** Jede Berührung eindeutig per `pointerId` verfolgen (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`), damit gleichzeitiges Laufen links und Kamera drehen rechts flüssig klappt. Auf dem Canvas `touch-action: none` setzen (verhindert Scrollen/Zoomen im Mobile Browser).
- **Pausieren in Spezial-Modi:** Sobald ein Menü offen ist (Shop, Pinsel, Pfote, Schrank, Haustür, 2D-Map, Tierheim, Boutique) oder ein Ego-Perspektive-Modus läuft (**Streicheln**, Baden, Bürsten, Trick-Training, Frisbee, Agility), sind beide Zonen automatisch deaktiviert.

## 3. UI-Aufbau, 4-Zimmer-Wohnung & direkte Objekt-Interaktionen
Entferne die alte rechte Button-Spalte (`Sitz`, `Ball`, `Futter`, `Wasser`, `Körbchen`, `Ansehen`) komplett. Der Bildschirm bleibt im Alltag maximal aufgeräumt:

- **Minimal-HUD (nur oben in den Ecken):**
  - *Oben links:* dezente **Münzanzeige**.
  - *Oben rechts:* genau **zwei kleine runde Icons direkt nebeneinander**:
    - **Pinsel-Icon** → Öffnet den **Umgestalten-/Einrichtungs-Modus** (mit klarem *Fertig/Speichern*-Button).
    - **Pfoten-Icon** → Öffnet die **Hunde-Übersicht** (Name, Rasse, Fellfarbe, **Persönlichkeit**, Pflege-Zustände, Laune, Bindung, die 5 Rassen-Stats, gelernte Tricks, Halterlevel, **Hund wechseln** zwischen allen eigenen/adoptierten Hunden sowie Audio-/Speicher-Optionen).
- **4 Zimmer (modular, luftig, nicht überladen!):**
  1. **Wohnzimmer (Hauptraum, großzügig gemäß neuer Referenz):** Genug Platz und **mehrere Fenster** (z. B. Erker-/Doppelfenster), nichts gequetscht und **noch nicht mit Deko überladen** (zusätzliche Deko wird erst erspielt/gekauft). **Sofa sauber zum TV ausgerichtet**, Couchtisch mit **Shop-Buch**, Bücherregal logisch an einer freien Wand, **Hundekissen/-bett**, **Spielzeugkiste**, ein paar Pflanzen, Radio, kleines Wohnzimmer-Hindernis, **Haustür mit Leinen-Haken**. Türen zu den anderen Räumen sinnvoll in den Ecken verteilt (nicht mitten in den Stellwänden, sodass kein Sofa mitten im Raum schwebt).
  2. **Schlafzimmer:** Gemütliches Bett, **Kleiderschrank** (für Avatar & Hund), Nachttisch/Teppich, optional zusätzlicher Schlafplatz.
  3. **Küche:** Gemütliche Küchenzeile, kleiner Tisch, sowie logisch platzierbare **Futter- und Wassernäpfe** und das **Leckerli-Glas** *(Hinweis: Näpfe/Leckerli-Glas können zu Beginn bis zur Küchen-Fertigstellung auch im Wohnzimmer stehen und später sauber in die Küche umziehen).*
  4. **Bad:** **Badewanne**, Waschbecken, **Bürste / Pflege-Ecke**, Badematte & Fliesen.
  - **Fixe Clickbox-Objekte vs. verstellbare Deko:** Alle **Gegenstände mit fester Clickbox / Kern-Interaktion** behalten ihre feste Position bzw. ihren festen Anker (damit Raycasting, Laufwege & Hunde-KI verlässlich funktionieren). **Alles andere** (reine Deko, Pflanzen, Teppiche, Bilder, Lampen, Hocker usw.) soll frei **verstell-, dreh- und austauschbar** sein (wie in *Die Sims*, Details in Abschnitt 7).

- **Diegetische Steuerung per Touch-Raycasting** (dezentes Feedback wie kurzes Aufleuchten, Hüpfen oder kleines Kontext-Icon; steht der Avatar woanders, läuft er kurz hin):
  - **Hund direkt antippen** → Kleines, luftiges **Kontext-Menü direkt über/neben dem Hund** (nur 2 schlanke runde Icons):
    1. **Streicheln (Ego-Perspektive mit Zonen-System!):**
       - Kamera schwenkt weich in eine nahe **Ego-Perspektive direkt auf den Hund** (Avatar ausgeblendet), schlanker *Zurück*-Button oben links.
       - Der Hund besitzt mehrere **Körperzonen / Hit-Areas** (z. B. *Kopf/Stirn, Ohren, Kinn/Hals, Brust, Rücken, Bauch, Flanken/Hinterteil, Pfoten, Rutenansatz*).
       - **Pro Hund individuell unterschiedlich (nicht nur 1 Lieblingsstelle!):** Der Hund mag **die meisten Stellen** — statt einer einzelnen guten Stelle gibt es pro Hund **bestimmte wenige Stellen, die er *nicht* mag** (z. B. ca. **1–3 Abneigungs-Zonen**, zufällig bzw. leicht passend zur Persönlichkeit festgelegt und pro Hund gespeichert).
       - **Selbst herausfinden:** Es wird nicht vorher angezeigt, welche Stellen er nicht mag. Streichelt/wischt der Spieler über eine **gemochte Stelle**, zeigt der Hund klares positives Feedback (entspannte/geschlossene glückliche Augen, leichtes Hinlehnen, sanftes Schwanzwedeln, dezente Herz-/Glanz-Partikel) und ein dezenter **Streicheln-Fortschritt** füllt sich. Erwischt man eine **nicht gemochte Stelle**, reagiert der Hund ablehnend (Ohren anlegen, leichtes Wegdrehen/Zurückziehen, kurzes Schütteln oder kleines Unwohlsein-Icon) und der Fortschritt steigt dort nicht (oder sinkt minimal). Optional kann eine einmal entdeckte Abneigungs-Stelle danach im Datenmodell vermerkt werden (z. B. für die Pfoten-Übersicht — erst *nach* dem Entdecken).
       - **Abschluss durch fröhliches Aufspringen:** Man streichelt den Hund über seine gemochten Stellen **so lange, bis der Fortschritt voll ist** → dann **springt der Hund kurz fröhlich auf** (kleine Jubel-/Hüpf-Animation mit Schwanzwedeln & Herz-Partikeln), danach geht die Belohnung ein (**Punkte für Laune & Bindung**), und es folgt die Rückkehr in die Raumansicht (bzw. erneutes kurzes Streicheln/Zurück-Button).
    2. **Tricks trainieren** (weicher Kameraschwenk in die frontale **Ego-Perspektive ohne Avatar**).
  - **Haustür / Leinen-Haken** → Kompaktes Auswahl-Menü mit zwei Optionen:
    1. **Spaziergang planen** → öffnet die **2D-Karte zum Route-Einzeichnen** (zeigt ggf. die verbleibende **30-Minuten-Pause**).
    2. **Wettkämpfe** → öffnet das **Wettkampf-Menü** direkt von zuhause aus (3 Disziplinen, aktuelle Klasse *Anfänger → Champion*, Preisgeld, Teilnahmebedingungen, Tageszähler z. B. `2 / 3 übrig`, Zustands-Check; umgeht die 30-Minuten-Spaziergangspause).
  - **Buch / Katalog auf dem Couchtisch** → Öffnet den **Wohnungs-Shop** mit schlanken Tabs: **Futter** (billig bis teuer), **Leckerli** (billig bis teuer), **Standard-Spielzeug & Pflege** (z. B. Frisbee, Bürsten, Shampoo-Sorten, Bälle) und **normale Wohnungsdeko** (*keine* Klamotten und *keine* Hunde!).
  - **Futternapf** → Kompakte Auswahl der gekauften Futtersorten im Inventar inkl. kleinem **`+ Nachkaufen`-Shortcut** (springt direkt in den Futter-Tab des Wohnungs-Shops).
  - **Wassernapf** → Wasser auffüllen / Hund trinkt.
  - **Leckerli-Glas** → Leckerli direkt geben (Magen-/Übelkeitsgrenze beachten!) oder **Leckerli-Beutel für Training/unterwegs befüllen** (begrenzte Mitnahme-Anzahl, konfigurierbar ca. **5–8 Stück**) inkl. kleinem **`+ Nachkaufen`-Shortcut** (springt direkt in den Leckerli-Tab).
  - **Verbindungstüren** → Raumwechsel zwischen **Wohnzimmer, Schlafzimmer, Küche und Bad**.
  - **Badewanne (Bad)** → Ego-Perspektive (nur Hund sichtbar): erst **Schwamm**, dann **Duschbrause**.
  - **Bürste (Pflege-Ecke / Bad)** → Ego-Perspektive mit Wischgeste zum Bürsten.
  - **Schrank (Schlafzimmer / Flur-Ecke)** → **Kleiderschrank / Styling-Menü** für **Avatar und Hund** (zieht bereits **gekaufte und unterwegs gefundene** Outfits, Frisuren/Kopfbedeckungen, **Hundekleidung** wie Pullis/Mäntelchen/Kleidchen, Halstücher, Fliegen/Schleifen, Accessoires & Halsbänder/Geschirre an — *kein* Kauf hier!).
  - **Sofa** → Avatar läuft hin und setzt sich. Erneutes Tippen (oder Hund antippen) ruft den Hund dazu, sodass er sich neben den Avatar legt (Kuschel-Aktion → hebt **Laune & Bindung**).
  - **Hundebett / Hundekissen** → Hund legt sich schlafen (Echtzeit-Timer für Energie-Erholung).
  - **Spielzeugkiste / -korb** → Spielaktion (Ball, Zerrseil inkl. gefundener Spezial-Spielzeuge; hebt **Laune & Bindung**, kostet etwas Energie).
  - **Radio** → Gemütliche Musik ein-/ausschalten.
  - **Kleines Hindernis im Wohnzimmer** (1 einzelnes Objekt, z. B. Mini-Hürde oder Tunnel) → Leichtes Vorab-Training direkt im Raum (**spürbar langsamerer** Fortschritt als draußen im Agility-Park).
  - **Missgeschick-Pfütze (nach zu vielen Leckerli / Übelkeit)** → Direkt per Antippen/Wischen mit Tuch oder Schwamm wegputzen!
- **Klare Shop-/Orts-Trennung:**
  - **Wohnungs-Shop (Buch + `+`-Shortcuts):** Futter, Leckerli, Pflege, Standard-Spielzeug & normale Deko.
  - **Klamotten-Shop / Boutique (nur auf der 2D-Spaziergangs-Map):** Kleidung, Accessoires & Halsbänder für **Avatar und Hund**.
  - **Tierheim (nur auf der 2D-Spaziergangs-Map):** Neue Welpen adoptieren / kaufen (mit Tages-Shuffle, verschiedenen Fellfarben & Persönlichkeiten).
- **Training zuhause vs. draußen:** Tricks werden ausschließlich zuhause gelernt und frei geübt.

## 4. Eigenständiges Hundeverhalten (Autonomie-State-Machine)
Der Hund soll dem Avatar **nicht permanent wie ein Schatten folgen**, sondern sich in der Wohnung selbst beschäftigen, wenn der Spieler gerade nicht aktiv mit ihm interagiert:

- **Übergang & Dauer:** Nach Ende einer Spieler-Interaktion kurz warten (ca. **6–10 Sek.**), dann selbstständig in den freien Modus wechseln. Jede Aktion dauert ca. **8–25 Sek.**, danach flüssige Neuauswahl.
- **Autonomie-Zustände:**
  - `sofa_rest`: Läuft zum Sofa (oder Sessel), hüpft auf den Sitzflächen-Anker und legt sich entspannt hin.
  - `bed_chill`: Läuft ins Hundebett/-kissen und rollt sich ein (bei niedriger Energie Schlaf mit Echtzeit-Timer; sonst gemütliches Dösen).
  - `drink`: Läuft zum Wassernapf, senkt den Kopf und trinkt kurz (kleiner Schlabber-Effekt; senkt Durst leicht).
  - `sniff_food`: Schaut kurz am Futternapf vorbei (häufiger bei steigendem Hunger).
  - `play_toy`: Läuft zum Ball/Spielzeug, stupst ihn an, trägt/jagt ihn über die freie Teppichfläche oder knabbert kurz daran.
  - `window_look`: Geht zum Fenster, setzt sich davor hin und schaut raus.
  - `wander`: Gemütliches Schlendern zu einem freien Wegpunkt auf Teppich/Boden (Abstandskreis um Möbel & Avatar).
  - `idle_sit`: Ruhig sitzen, blinzeln, umsehen, Ohren wackeln.
- **Gewichtung nach Bedürfnissen & Persönlichkeit:** Durst niedrig → eher `drink`; Hunger niedrig → eher `sniff_food`; Energie niedrig → eher `bed_chill` / `sofa_rest`; Energie hoch / gute Laune → eher `play_toy` / `wander`. Die **Persönlichkeit** des Hundes färbt die Gewichtung leicht mit ein (z. B. *ruhig/verschmust* → öfter Sofa & Bett; *verspielt/energiegeladen* → öfter Spielzeug; *neugierig* → öfter Fenster & Schnüffeln).
- **Sauberes Unterbrechen (Interrupt):** Sobald der Spieler den Hund oder ein relevantes Objekt antippt oder ein Training/Streicheln startet, bricht die aktuelle Eigen-Aktion weich ab (z. B. kurzes Aufstehen/Herunterspringen vom Sofa), der Hund dreht sich zum Avatar/zur Kamera, wedelt und führt die neue Aktion aus.
- **Anker-Referenzen:** Alle Zielpunkte (`sofaSeatAnchor`, `waterBowlAnchor`, `foodBowlAnchor`, `bedAnchor`, `windowAnchor` usw.) über zentrale Anker-Objekte verwalten, damit beim Umdekorieren nichts in der Luft schwebt oder clippt.

## 5. Start-Rassen, Fellfarben, Persönlichkeiten, Stats & Mehrhunde-Datenstruktur
Start mit **5 Hunderassen** (neue Vorder-/Seitenansicht-Vorlagen im einheitlichen, nicht-puppenhaften 3D-Stil + Labrador-Rundumsicht liegen vor), jeweils mit **30 Basis-Startpunkten** auf Skala 1–10:

| Rasse | Tempo | Sprungkraft | Ausdauer | Lernfreude | Gelassenheit |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Labrador (Gelb) | 6 | 6 | 7 | 5 | 6 |
| Golden Retriever | 5 | 5 | 6 | 6 | 8 |
| Border Collie | 8 | 6 | 5 | 8 | 3 |
| Tamaskan | 7 | 8 | 8 | 4 | 3 |
| Pembroke Welsh Corgi | 5 | 3 | 7 | 8 | 7 |

- **Tempo:** Laufgeschwindigkeit im Agility-Park & Anlauf unter die Frisbee.
- **Sprungkraft:** Hürden-/Wippentempo & Fanghöhe bei der Frisbee (Sprungfang = Bonuspunkt).
- **Ausdauer:** Wie lange der Hund sein Tempo hält, wie langsam Energie sinkt und **wie lang die zeichnbare Spaziergangs-Route** sein darf.
- **Lernfreude:** Lerntempo für neue Tricks & Sauberkeit der Ausführung.
- **Gelassenheit:** Konzentration – verhindert Ablenkung, Vorbeischießen an Hindernissen oder Wegrennen mit der Frisbee.
- **Bindung (6. sichtbarer Stat, rassenunabhängig, 0–100 %):** Wächst langfristig durch **Streicheln an den gemochten Stellen bis zum fröhlichen Aufspringen**, **Leckerli (in Maßen), Kuscheln (inkl. Sofa), Bürsten, Spielen & Spazierengehen** sowie verlässliche Pflege. **Direkte Wirkung:** Höhere Bindung erhöht die Chancen in allen Wettbewerben (zuverlässigere Tricks, weniger Zögern, schnellere Reaktion, kleiner Wertungsbonus).

- **Fellfarben-/Varianten-System pro Rasse (für das Tierheim, leicht erweiterbar):**
  - Material-/Textur-Presets pro Rasse, damit derselbe Mesh sauber in verschiedenen Fellfarben erscheint (z. B. *Labrador:* Gelb, Schwarz, Schoko, Fox-Red; *Golden Retriever:* Creme-Hell, Honiggold, Dunkelgold; *Border Collie:* Schwarz-Weiß, Rot-Weiß, Blue-Merle, Tricolor; *Tamaskan:* Wolfsgrau, Silbergrau, Dunkelgrau/Schwarz-Weiß; *Corgi:* Rot-Weiß, Tricolor, Zobel/Sable, Fawn).
- **Persönlichkeits-Merkmale (pro Hund zufällig im Tierheim vergeben):**
  - Z. B. **Ruhig**, **Verspielt**, **Neugierig**, **Stur**, **Verschmust**, **Energiegeladen**, **Aufmerksam** — färben leicht das Autonomie-Verhalten, die Reaktionsgeschwindigkeit/Motivation beim Training und optional winzige Modifikatoren (z. B. *ca. ±1* Punkt beim Startwert oder leicht schnellerer Bindungs-/Lernzuwachs), damit sich jeder adoptierte Welpe wirklich eigen anfühlt.

- **Getrennte Speicherstruktur (für Hund-Wechsel im Pfoten-Menü):**
  - *Haushalt (geteilt):* Münzen, Halterpunkte/-level, **max. Hundeplätze** (z. B. erweiterbar über Halterlevel), Inventar (Futter, Leckerli, Spielzeug, Pflege), gekaufte & gefundene Kleidung/Accessoires (inkl. Preis-/Wertstufe bzw. `luxuryTier`), Deko-Besitz & **Layouts/Positionen aller 4 Zimmer**, Avatar-Outfit, tägliche Rotationen für **Boutique & Tierheim** (`YYYY-MM-DD`).
  - *Pro Hund (individuell):* `id`, Rasse, **Fellfarbe/Variante**, **Persönlichkeit**, **`petDislikeZones`** (Array der wenigen individuell nicht gemochten Streichel-Zonen, z. B. `['paws', 'belly']` — plus optional `discoveredPetDislikeZones` für bereits herausgefundene Stellen), Name, optional Herkunft/Adoptionsdatum, getragene Hundekleidung & Accessoires, Grund-Stats, Bindung, Laune, Hunger/Durst/Fell/Energie/Magen, Schlaf-Zeitstempel, gelernte Tricks & versteckte Trainingswerte, Wettkampf-Klassen & täglicher Wettkampf-Zähler (`YYYY-MM-DD`).

## 6. Verbrauchsitems, Pflege-Zustände, Übelkeit, Schlafen & Trainingsfreiheit
- **Futter (nachkaufbar im Wohnungs-Shop, billig bis teuer):**
  - *Günstig (Basis-Trockenfutter):* Normal satt, kaum Extra-Effekt.
  - *Mittel (Standard-Menü / Dose):* Etwas längere Sättigung + kleiner Laune-Bonus.
  - *Teuer (Premium-/Gourmet-Futter):* Spürbare Extra-Effekte – **deutlich länger satt**, Bonus auf **Laune/Bindung**, **Fellglanz** oder langsamere **Energie-Abnahme**.
- **Leckerli (nachkaufbar im Wohnungs-Shop, billig bis teuer + begrenzte Mitnahme):**
  - Einfache Kekse bis hochwertige Trainings-Snacks (stärkerer Bonus auf **Laune, Bindung & Trainingsmotivation**, ggf. magenschonender).
  - Für Training/unterwegs nur begrenzte Anzahl im Beutel mitnehmbar (konfigurierbar ca. **5–8 Stück**); Belohnung nach erfolgreichen Tricks per Tipp.
- **Überfütterung / Zu viele Leckerli hintereinander:**
  - Bei zu vielen Leckerli kurz hintereinander (gleitendes Zeitfenster / Zähler, konfigurierbar z. B. ab ca. **4–5 Stück** in kurzer Zeit) wird dem Hund **übel** (Unwohlsein-Icon, geduckte Animation) und er **übergibt sich**.
  - Sichtbarer Fleck landet auf Boden bzw. Wiese, Training pausiert kurz, Laune sinkt etwas, und der Spieler muss den Fleck **per Antippen/Wischen wegputzen**. Erst danach beruhigt sich der Magen wieder.
- **Sichtbare Zustände:**
  - **Hunger** (Satt / Normal / Hungrig / Ausgehungert)
  - **Durst** (Kein Durst / Normal / Durstig / Sehr durstig)
  - **Fell/Sauberkeit** (Glänzend / Sauber / Normal / Schmutzig / Sehr schmutzig)
  - **Energie / Müdigkeit** (Ausgeruht / Normal / Müde / Erschöpft)
  - **Laune / Zufriedenheit** (kurzfristig, 0–100 %): Steigt durch **Streicheln (bis zum fröhlichen Aufspringen)**, Leckerli, Kuscheln, Bürsten, Spielen, Ausruhen & Spazierengehen.
  - **Bindung** (langfristig, 0–100 %): Sinkt deutlich träger als Laune und verbessert Wettkampfchancen.
  - **Magen / Übelkeit:** Normal / Etwas flau (Warnung!) / Übel (Erbrechen-Event).
- **Schlaf-System (Echtzeit):**
  - Training, Spielen, Spaziergänge & Wettkämpfe verbrauchen Energie. Bei Müdigkeit/Erschöpfung schläft der Hund im Hundebett (bei totaler Erschöpfung automatisch).
  - Konfigurierbare Echtzeit-Dauer (ca. **20–45 Minuten** je nach Erschöpfung), per `Date.now()`-Zeitstempel offline weiterlaufend.
  - Während des Schlafens (ruhiges Atmen, „Zzz“-Partikel) keine Action/Spaziergänge/Wettkämpfe für diesen Hund – Wohnungs-Shop, Deko-Modus, Schrank & **Hund-Wechsel** gehen weiter. Vorzeitiges Wecken gibt nur anteilige Energie und senkt kurz die Laune.
- **Kein künstliches Trainings-Zeitlimit:** **Kein Tageslimit für neue Tricks** und **keine Trainings-Cooldowns** — Trainieren ist so lange möglich, bis **Hunger, Durst, Laune, Energie oder Übelkeit** eine Pause verlangen.
- **Versteckte Trainingswerte:** Spaziergänge steigern Ausdauer (längere Routen & geringerer Energieverbrauch); Frisbee-Training verbessert Bringen & Loslassen; Hindernis-Training baut Zögern ab (klein am Wohnzimmer-Hindernis, groß im Agility-Park); Trick-Üben verlängert Haltedauer und schaltet Kombo-Tricks frei (z. B. Männchen + Drehen = Tanzen).
- **Halter-Fortschritt:** Halterpunkte schalten neue **Rassen/seltene Fellfarben im Tierheim**, zusätzliche **Hundeplätze** sowie weitere Inhalte/Kategorien frei.

## 7. Dekoration & Komplett-Anpassung (alle 4 Zimmer)
- **Alles im Wohnungs-Shop (Buch) kaufbar & über das Pinsel-Icon austauschbar:** Tapeten/Wandbeläge (inkl. Bad- & Küchen-Fliesen), Böden (Dielen, Parkett, Fliesen, Holz-/Steintöne), Teppiche & Badematten, Möbel (Sofas, Tische, Regale, Schränke, Betten, Hundebetten, Näpfe, Badewannen, Waschbecken, Hocker, Küchen-Elemente), Lampen & Beleuchtung, Pflanzen, Sonstige Deko (Bilder, Kissen, Körbe, Vorhänge, Radio-Stile, Wohnzimmer-Hindernis-Stile).
- **Fixe Clickboxen vs. freies Umstellen:** Gegenstände mit fester Interaktions-Clickbox behalten ihren Platz/Anker (können aber im Stil/Skin ausgetauscht werden). Alle übrigen Deko-Objekte (Pflanzen, Bilder, Teppiche, Hocker, Lampen, Deko-Sachen) lassen sich im Pinsel-Modus **frei verschieben, drehen und umplatzieren**.
- **Exklusive Special-Deko (nicht im Shop!):** Nur als Fundstücke beim Spaziergang erhältlich (mit kleinem „Spezial/Exklusiv“-Tag im Inventar).
- **Three.js-Architektur von Anfang an:** Wände & Böden als leicht austauschbare Material-/Textur-Slots (mit leichter Struktur/Normal-/Roughness-Tiefe); Möbel, Teppiche, Lampen, Pflanzen & Wand-Deko über modulare Slots/Ankerpunkte bzw. Raster-Platzierung für freie Deko. Beim Stil-Wechsel fixer Möbel bleiben **Raycasting-Hitbox** und **sämtliche Interaktions- & Autonomie-Anker** automatisch erhalten. Alles vollständig speichern.

## 8. Spaziergang-System, 2D-Routenkarte, Boutique, Tierheim & Fundstücke
- **Zugang:** **Haustür → Spaziergang planen**.
- **2D-Karte mit selbst eingezeichneter Route:** Zeigt **4 Haupt-Stationen** (plus optionale Park-/Weg-Punkte):
  1. **Klamotten-Shop / Boutique** *(nur übers Spazierengehen erreichbar!)*
  2. **Tierheim** *(nur übers Spazierengehen erreichbar!)*
  3. **Frisbee-Wiese** *(freies Frisbee-Training & andere Hunde)*
  4. **Agility-Park draußen** *(vollständiges Parcours-Training)*
  - Der Spieler **zeichnet die Route per Touch direkt auf der Karte ein** (begrenzt durch die aktuelle **Ausdauer** des Hundes als Linienlänge/Energie-Balken) und entscheidet selbst, welche Stationen er auf dieser Runde besucht.

- **Klamotten-Shop / Boutique (nur auf der Map, nicht in der Wohnung!):**
  - **Avatar-Kleidung & Accessoires:** Outfits, Frisuren/Kopfbedeckungen, Accessoires.
  - **Hundekleidung & Accessoires (mehrere Preis-/Wertstufen!):** Pullis, Mäntelchen, Kleidchen, Halstücher, Fliegen, Schleifen, Mützen, Sonnenbrillen sowie Halsbänder/Geschirre — von **günstig/schlicht** bis **teuer/edel** (jedes Item speichert Preis/Wertstufe für den minimalen Bewertungsbonus bei Gehorsams-Wettkämpfen).
  - **Standard-Sortiment:** feste schlichte Basis-Auswahl, dauerhaft verfügbar.
  - **Wechselndes / Shuffelndes Sortiment (1× täglich):** ca. **3–6 rotierende Slots**, die **einmal pro Kalendertag um Mitternacht** per deterministischem Datums-Seed (`YYYY-MM-DD`, gespeichert — kein Neuwürfeln beim Reload) neu gemischt werden. Bereits gekaufte Teile sind für den Tag als „Besitzt“ markiert und werden am Folgetag bevorzugt durch noch nicht gekaufte Teile ersetzt.
  - Gekaufte Teile landen direkt im **Schrank** zuhause.

- **Tierheim (nur auf der Map, nicht in der Wohnung!):**
  - **Optik / Kulisse:** Gemütliches, sonniges Holzhäuschen im Creme-/Salbei-/Terrakotta-Stil mit kleinem Pfoten-Schild, Steinweg, überdachter Veranda und kleinen hölzernen Spielgehegen mit Hundehütten, Näpfen, Körbchen, Bällen und kleinem Tunnel *(Stilreferenz liegt als Bild vor)*.
  - **Funktion:** Hier können neue **Welpen gegen Münzen adoptiert/gekauft** werden (solange noch ein freier Hundeplatz im Haushalt vorhanden ist; Plätze z. B. erweiterbar über Halterpunkte).
  - **Tages-Shuffle (1× täglich um Mitternacht):** Eine begrenzte Auswahl (z. B. **~3–5 Welpen pro Tag**), erzeugt über einen **deterministischen Datums-Seed (`YYYY-MM-DD`, gespeichert — kein Neuwürfeln beim Reload)**.
  - **Vielfalt pro Welpe:** Unterschiedliche **Rassen** (orientiert am aktuellen Freischalt-Stand bzw. Basis-Pool), **Fellfarben/Muster**, **Persönlichkeits-Merkmale**, **individuelle Streichel-Abneigungen (`petDislikeZones`)**, leichte **Stat-Variationen** (z. B. ±1 um die Rassen-Basiswerte) und passende Adoptionspreise (seltenere Farben/Rassen etwas teurer).
  - **Steckbrief & Übernahme:** Antippen eines Welpen zeigt eine kompakte Info-Karte (Rasse, Fellfarbe, Persönlichkeit, 5 Stats, Preis, kurzer Kennenlern-Moment — Streichel-Abneigungen bleiben geheim!) + Namensvergabe bei Adoption. Der adoptierte Welpe zieht direkt ins Haus ein und ist über **Pfoten-Icon → Hund wechseln** auswählbar; sein Slot im Tierheim ist für den Rest des Tages als „Adoptiert“ markiert.

- **Modularer Landschafts-Korridor (kein Open-World-Terrain!):** Immer nur ein kleiner lokaler Ausschnitt um Avatar & Hund wird gerendert und recycelt (Gehweg, Grasstreifen, Zaun, Bäume, Blumen, gelegentliche Fassade).
- **Feste 30-Minuten-Pause:** Nach jedem Spaziergang läuft eine **30-Minuten-Echtzeit-Pause** (`Date.now()`, läuft offline weiter; Restzeit an Haustür/Karte sichtbar). Gesperrt auch bei starkem Hunger, Durst, Müdigkeit, Übelkeit oder während des Schlafens.
- **Weg-Events:**
  - **Geschenk-/Fragezeichen-Boxen:** Münzen, Leckerli oder **exklusive Special Items** (weder im Wohnungs-Shop noch im Klamotten-Shop kaufbar!): **Special-Deko**, **Special-Spielzeug** (für Spielzeugkiste) und **Special-Klamotten & Accessoires** (Avatar & Hund, exklusiv im Schrank). Bereits besessene Kleidung/Spielzeuge → Münzen oder aus Pool gefiltert (Special-Deko optional mehrfach platzierbar oder verkaufbar).
  - **Pfützen:** Machen das Fell schmutzig.
  - **Müll/Abfall:** Hund will hin und schnappen (per Tipp/Leine wegziehen, sonst kurze Übelkeit).
  - **Häufchen:** Per Tipp wegräumen, sonst Abzug bei Halterpunkten.
  - **Nachbarshunde:** Freundliche Begegnung bringt Halterpunkte, Laune & Bindung.

## 9. Trainingslandschaften, Wettkampf-Kulissen & Wettkämpfe (3 Disziplinen, Ego-Perspektive)
- **Zugang:** Direkt über **Haustür → Wettkämpfe** (kein Spaziergang nötig; danach zurück ins Wohnzimmer).
- **Tageslimit & Bedingungen:** Pro Hund max. **3 Wettkämpfe pro Kalendertag** (`YYYY-MM-DD`, Reset um Mitternacht). Start nur wenn Hunger, Durst, Laune, Energie & Magen im grünen Bereich sind; hohe Bindung erhöht die Chancen spürbar.
- **Progression:** Je Disziplin **5 Klassen** (*Anfänger → Offen → Profi → Meister → Champion*) mit steigendem Preisgeld (z. B. ca. **100 bis 1.000 Münzen**).

1. **Agility-Park draußen (Hindernisparcours):**
   - *Training:* Ruhige, weitläufige, **komplett offene Wiese ohne Zaun**, die nahtlos in sanfte Hügel übergeht, mit einzelnen Bäumen und Büschen weit am Rand/in der Ferne; Hindernisse in warmen Holz- und Pastellfarben stehen luftig direkt auf dem Gras (Hürden, Weitsprung, gebogener Stoff-Tunnel, Wippe, A-Wand/Rampe, Slalomstangen; *Stilreferenz liegt vor*).
   - *Wettkampf-Kulisse:* Dieselbe offene Wiesenfläche **ohne einengenden Zaun**, aber festlich geschmückt im Sommerfest-Look (Pastell-Wimpelketten und Lichterketten an schlanken Holzpfählen weit am Rand, kleiner creme-salbeifarbener Richter-Pavillon, zwei Holzbänke, Blumenkästen und ein beleuchteter Holzbogen am Parcours-Rand; *eigene Stilreferenz liegt vor*).
   - Start im Wettkampf erst nach mind. **1× Üben im Agility-Park**.
   - Zeitlimit als Wettkampfregel: ca. **40–70 Sek.** (je nach Klasse). Tipp/Wischen gibt Richtung & Signal aufs nächste Hindernis; Fehlerpunkte für falsche Reihenfolge oder gerissene Hürden (erlaubte Fehler sinken bis auf **0** in Champion). Untrainierte Hunde zögern anfangs kurz.

2. **Frisbee-Wiese (Frisbee-Wurf):**
   - *Training:* Große, ruhige, **komplett offene, unbegrenzte Graswiese ohne Zaun** — sanfte Hügel, einzelne Grasbüschel, verstreute kleine Wiesenblumen und nur wenige Bäume weit im Hintergrund (*Stilreferenz liegt vor*).
   - *Wettkampf-Kulisse:* Dieselbe offene Graswiese **ohne Zaun**, festlich erweitert durch dezente cremefarbene Distanz-Bögen auf dem Gras, schlanke Holzpfähle mit Pastell-Wimpelketten & Lichterketten weit an den Seitenrändern, zwei kleine creme-salbeifarbene Pavillons, Holzbänke und Blumenkästen an den unteren Ecken (*eigene Stilreferenz liegt vor*).
   - Zeitlimit: **60 Sek.** (eigene Frisbee im Inventar nötig). Wurfstärke/-winkel per Wischen vom unteren Bildrand; Punkte nach Fangdistanz (+1 Sprungfang). Anfänger-Hunde laufen anfangs manchmal weg oder lassen nicht sofort los (herlocken/loben).

3. **Gehorsam & Tricks (Zuhause gelernt, Wettkampf auf kleiner Bühne):**
   - *Bühnen-Kulisse:* Frontale Ego-Perspektive auf eine **kleine, gemütliche, leicht erhöhte Holzbühne** in einem hellen Holz-Pavillon mit creme-/salbeifarbener Vertäfelung, runder creme-/salbeifarbener Webmatte in der Bühnenmitte (komplett frei für gute Lesbarkeit der Tricks), zwei kleinen seitlichen Stufen, hellen gerafften Vorhängen, zarter Pastell-Wimpelkette, warmer Lichterkette, zwei kleinen Topfpflanzen und Blumenkasten am Bühnenrand *(Stilreferenz liegt als Bild vor)*.
   - *Training:* Komplett **zuhause im Wohnzimmer** (inkl. Leckerli-Belohnung).
   - *Ablauf in 2 Phasen:* (1) **Pflichtteil** (vorgegebene/zufällige Kommandos inkl. „ca. 15–20 Sek. halten“), (2) **Freie Kür** (ca. **30 Sek.** für eigene Tricks & Kombos).
   - *Wertung (3 Wertungsrichter, Dezimalnoten auf 2 Nachkommastellen):* Hauptgewicht liegt klar auf **Trick-Ausführung, Lernfreude, Gelassenheit und Bindung**.
   - **Minimale Zusatz-Boni (kleine, konfigurierbare Konstanten):**
     - **Pflege & Zufriedenheit:** Ist der Hund **sehr sauber (*Glänzend*)** und **sehr zufrieden (hohe Laune)**, gibt es **nur einen minimalen Bewertungsbonus** (z. B. zusammen ca. `+0,1` bis `+0,3` Punkte auf einer 10er-Skala).
     - **Teure Hundekleidung & Accessoires:** Trägt der Hund **teurere/edlere Kleidung oder Accessoires** (oder seltene Special-Teile aus dem Spaziergang), gibt es ebenfalls **nur einen minimalen Bewertungsbonus** (z. B. ca. `+0,05` bis `+0,25` Punkte je nach Preis-/Wertstufe, gedeckelt). Beide Boni bleiben bewusst klein, sodass Training und Bindung entscheidend bleiben.

## 10. Vorgeschlagene Umsetzungsreihenfolge (modular Schritt für Schritt)
1. **Wohnzimmer-Update, neuer Hunde- & Avatar-Look, Textur/Tiefe, Steuerung, Ego-Streicheln & Pflege:** Alte Button-Spalte & sichtbaren Joystick entfernen → unsichtbare **Split-Screen-Touch-Steuerung** (`pointerId`, Tipp vs. Drag, Kamera-Grenzen); **Labrador gemäß Rundumsicht-Referenz** (natürlicher/weniger puppenhaft) & **überarbeiteten süßen Mädchen-Avatar** einbauen; größeres Wohnzimmer (Sofa zum TV, mehrere Fenster, mehr Textur/Tiefe, 4 Türen logisch angelegt, noch nicht mit Deko überladen); **eigenständige Hunde-KI** (Anker-basiert + leichter Persönlichkeits-Einfluss); Minimal-HUD (Münzen, **Pinsel-Icon**, **Pfoten-Icon** mit Hund-Wechsel-Struktur inkl. Fellfarbe, Persönlichkeit & **`petDislikeZones`**); Raycasting auf Hund (**Ego-Streicheln mit Zonen-System + wenigen Abneigungen pro Hund + Jubel-Sprung** & Ego-Tricks), Näpfe/Leckerli-Glas (+ **`+ Nachkaufen`**), Bürste, Badewanne (**Ego-Baden: Schwamm → Duschbrause**), Hundebett (**Schlaf-Timer**), Sofa, Schrank (**nur Umziehen für Avatar & Hundekleidung**), Haustür-Menü; **Buch auf dem Tisch** als Wohnungs-Shop (Futter & Leckerli in Preisstufen, Standard-Spielzeug/Pflege); **Zustände inkl. Übelkeits-/Erbrechen-Mechanik + Wegputzen**; Bad-, Schlafzimmer- & Küchen-Grundstruktur anlegen + Speichern (Haushalt vs. Hund getrennt).
2. **Trick-System zuhause & Gehorsams-Wettkampf auf der Bühne:** Tricks zuhause ohne Tageslimit inkl. Leckerli-Belohnung; **kleine Holzbühnen-Szene**; **Haustür → Wettkämpfe** (Klassen, Preisgeld, `max. 3 Wettkämpfe/Tag`, Zustands-Check) & Gehorsams-Wettkampf (Ego-Perspektive inkl. der **minimalen Boni** für Sauberkeit/Zufriedenheit und teure Hunde-Accessoires).
3. **2D-Routenkarte, Spaziergang, Boutique & Tierheim:** **Haustür → Spaziergang planen** mit einzeichenbarer Route (begrenzt durch Ausdauer) zu **Boutique**, **Tierheim**, Frisbee-Wiese & Agility-Park; modularer Lauf-Korridor mit Avatar, **30-Minuten-Pause**, Weg-Events inkl. **exklusiver Special-Item-Funde** (Deko, Spielzeug, Avatar-/Hundekleidung); **Boutique** mit Standard- & täglich shuffelndem Sortiment (`YYYY-MM-DD`, Preis-/Wertstufen); **Tierheim** (Szene gemäß Referenz) mit **Tages-Shuffle (`YYYY-MM-DD`)**, verschiedenen Rassen, **Fellfarben/Varianten**, **Persönlichkeiten**, **individuellen Streichel-Abneigungen (`petDislikeZones`)**, leichten Stat-Variationen, Namensvergabe & Integration in **Pfoten-Icon → Hund wechseln**.
4. **Frisbee-Wiese (Ego-Perspektive):** Ruhige offene Trainingswiese + festliche offene Wettkampfwiese ohne Zaun, Wurf-Physik, Trainings-Verhalten & Wettkampf (an der Haustür freischalten).
5. **Agility-Park draußen (Ego-Perspektive) & Komplett-Ausbau:** Ruhiger offener Trainingspark + festliche offene Wettkampfkulisse ohne Zaun, Wohnzimmer-Mini-Hindernis, Klassen-Progression, komplettes **Umgestalten-System am Pinsel-Icon** über alle 4 Zimmer (fixe Clickboxen bleiben verankert, übrige Deko frei verstell-/drehbar; Wände/Böden/Möbel/Lampen/Pflanzen/Fund-Deko) & komplettes Styling am Schrank.
