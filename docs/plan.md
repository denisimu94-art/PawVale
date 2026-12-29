# PawVale – Paketplan (27.12.)

Grundlage: `spezifikation.md` (Nisis Prompt aus Gemini, unverändert). Sie ist lang: pro Paket nur die genannten Abschnitte lesen.
Jedes Paket ist für sich spielbar. Erst Bilder, dann Nisis OK, dann pushen. Abschnitt 10 der Spezifikation (Reihenfolge) ist durch diesen Plan ersetzt, weil Schritt 1 dort viel zu groß ist.

## Schon da (Stand 28.12.)
Paket 5: Shop über den Katalog auf dem Bücherregal (Futter und Leckerli, Rest noch blass), Futternapf antippen und Futter aussuchen, Wassernapf auffüllen, Hunger und Durst wachsen jetzt über Stunden statt Minuten. Leckerli aus dem Glas auf dem Futterschränkchen einstecken (bis zu 10 von einer Sorte) und überall in der Wohnung geben (Nisi, 29.12.), bei zu vielen wird ihm schlecht und Nisi wischt den Fleck weg. Tiefschlaf 10 bis 15 Minuten in echter Zeit (Nisi, 28.12., kürzer als in der Spezifikation), auch wenn die App zu ist, früher wecken kostet Laune.
Paket 4: Streicheln in der Ego-Ansicht (9 Zonen, 1 bis 3 Abneigungen pro Hund, nur an seiner Reaktion zu erkennen, Hecheln, Bauch zeigen, Freudensprung) und Kuscheln auf dem Sofa und im Bett (auch über Rufen). Beides hebt Laune und Bindung, aber begrenzt (höchstens 5 Punkte Bindung am Tag, nach zweimal Streicheln hat er drei Stunden genug). Der Hund lässt sich nicht mehr wegschieben. Abneigungen werden noch rein zufällig verteilt, die Persönlichkeit kommt mit Paket 9 dazu.
Paket 3: Pinsel-Knopf oben neben der Pfote. Jedes Möbel, jeder Teppich und alles an der Wand lässt sich verschieben und drehen, Kleinigkeiten auch auf Tische, Regale und Fensterbänke stellen. In andere Zimmer geht es übers Lager. Für den Shop (Paket 5): neue Möbel sind Einträge in `STUECKE`, gekauft heißt „liegt im Lager“ (`lage={lager:true}`). Noch offen: mehrere Stücke derselben Sorte, Tapeten und Böden tauschen (Abschnitt 7).
Hund-Menü (Nisi, 28.12.): nur **Streicheln, Trainieren, Ansehen**, dazu **Leckerli**, solange sie welche dabeihat. Sitz- und Pfötchen-Animation bleiben fürs Trainieren.
Paket 2: Speichern mit Sicherung/Einspielen, Münzanzeige, Pfoten-Menü (Name, Zustände, Rassen-Werte, Rufen, Spielstand). Fell und Magen werden schon gespeichert, aber erst mit Paket 6 bzw. 5 angezeigt und verändert; Persönlichkeit ist noch leer (Paket 9).
4 Zimmer mit Durchgängen und Garten · Sofa, Sessel, Tisch, Regal, Körbchen, Spielzeugkiste (Ball, Tau, Knochen), Leine am Haken, Badewanne, Pflegeschrank, Näpfe, Bett, Kleiderschrank, leeres Pokalregal · Labrador-Welpe mit Eigenleben (Abschnitt 4 größtenteils), Hecheln vorbereitet · neuer Avatar (Mädchen, ersetzt den DreamVale-Avatar) · Paket 1: unsichtbare Split-Steuerung, Antippen (Hund-Menü mit Sitz/Pfote/Ansehen, Sofa, Bett, Näpfe, Körbchen, Radio) · Kamera drehen, Wände blenden sich aus (Kamera-Grenzen aus Abschnitt 2 damit nicht nötig).

Fehlt komplett: Ego-Ansichten fürs Baden, Bürsten und Trainieren, Spaziergang, Wettkämpfe, Tierheim.

## Pakete
| # | Inhalt | Abschnitte |
|---|---|---|
| 1 ✓ | Unsichtbare Split-Steuerung, Joystick und Knopfspalte weg, Möbel/Hund antippen, Hund-Menü, Radio. Sitz und Pfote wandern ins Hund-Menü, nichts geht verloren | 2, 3 |
| 2 ✓ | Speichern **mit Sicherung/Export**, Haushalt und Hund getrennt, Zustände (an `lust` in `aktion.js` anschließen), Pfoten-Menü, Münzanzeige | 3, 5, 6 |
| 3 ✓ | Umdekorieren: **alle** Gegenstände frei verschieben und drehen, auch in andere Zimmer (Lager). Jedes Möbel wird ein eigenes Objekt mit eigener Klickbox; Hundeplätze (`plaetze`), `block()` und feste Orte im Code (`napf()` → Küche, Spielzeugkiste → Wohnzimmer) wandern mit, Licht nach dem Umstellen neu backen. Kamera 360° und Zoom (gibt es schon). Fest bleiben nur Türen, Fenster, Haustür | 2, 7 |
| 4 ✓ | Streicheln (Ego, Zonen, Abneigungen, Freudensprung, Hecheln), Kuscheln auf dem Sofa | 3, 5 |
| 5 ✓ | Füttern, Leckerli, Shop über den Katalog auf dem Bücherregal (Nisi, 28.12.; kein Buch auf dem Couchtisch), Übelkeit und Wegputzen, Schlaf | 3, 6 |
| 6 | Baden und Bürsten (Ego). Wanne füllen, Schaum und Ablassen sind fertig (`wanne.js`), Schaum kommt erst beim Einseifen | 1, 3 |
| 7 | Tricks, Holzbühne, Gehorsams-Wettkampf, **Pokale** (erste Einnahmequelle) | 3, 6, 9 |
| 8 | Karte, Spaziergang, Boutique, Kleiderschrank, Fundstücke | 3, 8 |
| 9 | Tierheim (beim Adoptieren gleich den Namen vergeben), 4 weitere Rassen, Fellfarben, Persönlichkeit (auch fürs Eigenleben), Halterlevel | 1, 4, 5, 6, 8 |
| 10 | Frisbee-Wiese | 9 |
| 11 | Agility-Park und Mini-Hindernis im Wohnzimmer | 3, 9 |

Die Trennung „feste Clickbox / freie Deko“ aus Abschnitt 3 und 7 gilt nicht: nichts hat einen festen Platz (Nisi, 27.12.).

## Kaufbare Sachen (Nisi, 28.12.)
Neues Spielzeug und neue Deko werden gemeinsam mit Nisi designt. Vorschlag: als eigener Schritt direkt nach Paket 5. **Jedes Stück steht einzeln im Katalog** (eigenes Bild, eigener Preis), keine Sets. Kaufen lohnt sich ab Paket 7, wenn es Münzen gibt. Pflege-Sachen kommen mit Paket 6.

## Nisis Stand gilt vor der Spezifikation
Gemini kannte nur den ersten Prototyp. Solange Nisi nichts anderes sagt:
- Welpe (aus ihren Zielbildern), App-Icon und Look des Wohnzimmers (nach ihrem Bild) bleiben. Die Look-Vorgaben dazu in Abschnitt 1 und 3 nicht umsetzen, kein TV dazubauen.
- Avatar startet langweilig (ihre Regel). Das Waldmädchen-Outfit aus Abschnitt 1 wird zum Verdienen.
- Pokale stehen nicht in der Spezifikation, gehören aber dazu (Paket 7).

## Lücke in der Spezifikation (entschieden, Nisi 28.12.)
Münzen gibt es nur aus Wettkämpfen und Funden, beides gesperrt bei starkem Hunger. Darum: **Basis-Futter ist immer gratis**, Startgeld **100 Münzen**.

## Bilder, die Nisi noch schicken muss
„Referenz liegt vor“ heißt nicht, dass sie im Repo ist. Je Paket anfragen: Rassen (Paket 9, pro Rasse Körper- und Kopfansichten wie in `tools/welpe/LIES_MICH.md`), Avatar-Outfit, Bühne, Tierheim, Frisbee-Wiese, Agility-Park (je Training und Wettkampf).
