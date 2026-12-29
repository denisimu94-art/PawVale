// Die Fellfarben, für die anderen Hunde und für den eigenen (`farbe` im Spielstand). ton: so wird sein gemaltes Fell eingefärbt (linear), ohne ton bleibt es gelb wie bei Bobby · bild: für das kleine Symbol auf der Karte · hoehe: so hoch bellt er
// Neue Farbe = neue Zeile, danach alle Zustände ansehen: schmutzig, nass, gebürstet (hund.js). Die Nachbarhunde dazu stehen in klassen.js.
export const FELLE={
  gelb:   {name:'Gelb',        ton:null,                bild:'#d9ae72', hoehe:1},
  honig:  {name:'Honig',       ton:[0.56,0.29,0.095],   bild:'#c98a3f', hoehe:0.96},
  fuchs:  {name:'Fuchsrot',    ton:[0.44,0.165,0.058],  bild:'#b8683a', hoehe:1.05},
  creme:  {name:'Creme',       ton:[0.80,0.68,0.52],    bild:'#e9d8b9', hoehe:1.12},
  milch:  {name:'Milchkaffee', ton:[0.33,0.205,0.125],  bild:'#a5805f', hoehe:1.02},
  silber: {name:'Silber',      ton:[0.27,0.245,0.225],  bild:'#9a928b', hoehe:0.93},
  schoko: {name:'Schoko',      ton:[0.150,0.066,0.034], bild:'#6d432c', hoehe:0.90},
  schwarz:{name:'Schwarz',     ton:[0.030,0.027,0.029], bild:'#3a3433', hoehe:0.86},
};
