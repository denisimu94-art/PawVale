# Das Mädchen (Avatar) aus Bildern bauen

Vorlage: zwei Bilder von Nisi (27.12.): `koerper.jpg` (vorn, Seite, hinten) und `kopf.jpg` (vorn, schräg, Seite), je 2576×1449. Ein drittes (28.12.) zeigt Profil und Knubbelhände; danach sind in `gform.py` die Augenpartie (`_aug`), die Mundpartie (`_mund`), Nase, Profil (`kV`) und Hand gemessen, zum Bauen wird es nicht gebraucht. Sie liegen nicht im Repo, bei Bedarf bei Nisi anfragen und hier danebenlegen.

Reihenfolge: `python3 bau1.py && python3 netze.py && python3 klassen.py && python3 bau2.py && python3 back1.py && python3 augen.py && python3 export.py` (etwa 90 Sekunden). Schreibt nach `figur/`.

| Datei | macht |
|---|---|
| `gform.py` | Formen aus den gemessenen Umrissen: Hoodie, Jeans, Schuhe, Knubbelhände, Kopf, Ohren (Einheit: Bildpunkt vom Körperbild) |
| `haar.py`, `straehnen.py`, `bau2.py` | Hülle ums Haar, jede Strähne einzeln nachgezeichnet, runde Spitzen (`rund()`), mattes Haarbild (`matt()`) |
| `netze.py` | glätten, Verdecktes weg, auf Spielgröße verkleinern; merkt sich die feinen Normalen für weiches Licht |
| `klassen.py`, `backe.py` | welche Bildfläche zu welchem Teil gehört, Grundwerkzeug zum Auflegen |
| `malen.py`, `back1.py` | Stoffe und Haut sauber gemalt: eine Grundfarbe, Struktur aus Nisis Bild, Nähte, Bündchen, Falten und Schatten gerechnet |
| `extras.py` | Tasche, Ösen, Kordeln, Augenflächen (`k` = wie stark das Auge der Kopfwölbung folgt) |
| `linie.py` | prüft die Profillinie (Stirn, Nase, Kinn) gegen das Zielbild vom 28.12.: `python3 linie.py bild.png`, rot = Ziel, blau = Netz |
| `augen.py` | Augen gezeichnet: Augapfel, Iris, Wimpern, geschlossen |
| `export.py` | Knochen, Gewichte, packen |

Beinlänge: `BEINPLUS` in `gform.py`. Form und Bilder bleiben in den Maßen des Zielbilds, `strecke(y)` macht die Beine erst beim Export länger.

Neue Kleidung oder Frisur später: eigene Form und eigenes Bild bauen, in `export.py` als eigene Gruppe (`oben`, `hose`, `schuh`, `haar`) ausgeben. Die Knochen bleiben gleich.
Braucht `numpy numba scipy scikit-image opencv-python pymeshlab xatlas` und `raster.py`, `kam.py` aus `tools/welpe/`.
