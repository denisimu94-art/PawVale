# So ist der Welpe entstanden

Aus Nisis Zielbildern (vorn, schräg, Seite, schräg hinten, hinten und Nahaufnahmen vom Gesicht) wird ein 3D-Netz, das in allen Ansichten auf die Bilder passt. Danach werden die gemalten Farben auf das Netz projiziert. Für eine neue Rasse: gleiche Ansichten als Bilder, neue Umrisse in `maske.py`, `verform.py` (Ohren) und `kopfdaten.py`.

Hier hinein legen: `koerper.jpg` (fünf Ansichten nebeneinander) und `kopf.jpg` (sechs Nahaufnahmen). Die Bilder liegen nicht im Repo.

Braucht: `pip install numpy scipy numba scikit-image opencv-python pymeshlab xatlas matplotlib playwright` und `cd tools && npm i`.

| Schritt | Was passiert |
|---|---|
| `maske.py` | Hund aus den Bildern freistellen |
| `anpassen.py` | Grundform und Kameras an alle Umrisse anpassen |
| `bau_netz.py`, `schnauze.py` | Netz verfeinern, Ohren, Schnauze, eigene Nase |
| `pfote.py` | Hinterpfote nach Vorlage der Vorderpfote ansetzen, Ohren glätten (`fell.py` übernimmt dazu das gemalte Fell der Vorderpfote) |
| `schneiden.py` | Augen und Maul öffnen, Netz abspecken |
| `backen.py`, `fell.py` | Farben projizieren, Lücken füllen, feine Haare |
| `ballen.py` | Pfotenballen: ein Kissen und vier Zehenballen je Pfote (Form, Farbe), wird von `fell.py` und `rig.py` benutzt |
| `rig.py` | Knochen, Gewichte, Zunge, Lider, Büschel, schreibt `hund/welpe.bin` und `hund/fell.webp` |
| `ueberlagern.py` | echtes Modell über die Zielbilder legen |
| `posen.py`, `boden.py` | alle Haltungen als Bild; misst, ob etwas im Boden steckt |
