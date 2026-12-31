// Was es im Katalog gibt, was es kostet und was es bewirkt. Preise und Wirkung stehen nur hier.
// Münzen verdient man erst ab Paket 7, bis dahin müssen die 100 vom Anfang reichen (Rechnung: python3 tools/pruefen.py laden).
/* satt: so schnell wird er danach wieder hungrig (1 = wie nach Trockenfutter) · laune: Bonus, wenn er richtig Hunger hatte · bindung: zählt nur bis zur Tagesgrenze (`fuettern` in stand.js) · fit: so schnell wird er danach müde */
export const FUTTER = {
  basis:   {name:'Trockenfutter', text:'Macht ganz normal satt',                      preis:0,  satt:1,    laune:0,    bindung:0,     fit:1},
  dose:    {name:'Dosenfutter',   text:'Schmeckt besser, hält länger satt',            preis:4,  satt:0.8,  laune:0.06, bindung:0,     fit:1},
  festmahl:{name:'Festmahl',      text:'Hält lange satt, macht glücklich',             preis:10, satt:0.6,  laune:0.12, bindung:0.002, fit:0.85},
};
/* laune, bindung: beim ersten; je voller der Magen, desto weniger · magen: so sehr füllt es ihn. Ab 0.95 wird ihm schlecht (MAGEN in stand.js). Zehn verträgt er immer (Nisi, 29.12.), auch gemischt, vom leichten Lachs sogar 14 */
export const LECKERLI = {
  keks:  {name:'Hundekeks',   text:'Knusprig und einfach',            preis:2, laune:0.04, bindung:0.0008, magen:0.09, lernt:2.2},
  kaese: {name:'Käsewürfel',  text:'Die Freude ist größer',           preis:4, laune:0.07, bindung:0.0014, magen:0.09, lernt:2.6},
  lachs: {name:'Lachshappen', text:'Das Beste, leicht für den Magen', preis:6, laune:0.10, bindung:0.0020, magen:0.065, lernt:3.2},
};
/* Pflege: Shampoo reicht je Stück für ein Bad, Bürsten kauft man einmal (`einmal`). Die einfachen hat man immer.
   staub: so schnell staubt er danach zu Hause ein · glanz: so sehr glänzt er gleich nach dem Bad · laune: beim Bürsten, nur soweit er es nötig hatte · matt: so schnell vergeht der Glanz · weit: so viel schafft ein Strich */
export const PFLEGE = {
  seife:  {art:'shampoo', name:'Einfaches Shampoo', text:'Macht ihn sauber',                          preis:0,  staub:1,   glanz:0,   schaum:0xffffff},
  hafer:  {art:'shampoo', name:'Hafershampoo',      text:'Er staubt nur halb so schnell ein',        preis:5,  staub:0.5, glanz:0,   schaum:0xfff1d6},
  glanz:  {art:'shampoo', name:'Glanzshampoo',      text:'Glänzt danach auch ohne Bürsten',           preis:8,  staub:1,   glanz:0.9, schaum:0xffe6ee},
  buerste:{art:'buerste', name:'Einfache Bürste',   text:'Löst Staub, das Fell glänzt',               preis:0,  einmal:true, laune:0.08, matt:1,   weit:1},
  weich:  {art:'buerste', name:'Weiche Bürste',     text:'Mag er lieber, macht mehr Laune',           preis:25, einmal:true, laune:0.12, matt:1,   weit:1},
  profi:  {art:'buerste', name:'Profi-Bürste',      text:'Das Fell glänzt doppelt so lange',          preis:60, einmal:true, laune:0.08, matt:0.5, weit:1.35},
};
/* Spielzeug (Nisis Bild vom 30.12.): jedes kauft man einmal, es liegt dann in der Kiste. Tennisball, Knotentau und Kauknochen hat man immer. Aussehen: spielbau.js.
   mit: so heißt es im Satz „spielt mit …“ · nagt: „nagt an …“ · spass: so viel mehr Laune macht es, wenn er länger nicht damit gespielt hat (`spass()` in stand.js), Abwechslung lohnt sich also · moebel: steht oder liegt in der Wohnung (raum.js)
   Zusammen kostet alles 1.155 Münzen, das sind gut zwei Fünftel von dem, was bis zum Champion hereinkommt */
export const SPIELZEUG = {
  ball:        {gruppe:'Bälle und Frisbees', name:'Tennisball',     mit:'dem Tennisball',     text:'Zum Werfen und Jagen',          preis:0,  einmal:true, spass:0},
  wollball:    {gruppe:'Bälle und Frisbees', name:'Wollball',       mit:'dem Wollball',       text:'Gestrickt und ganz weich',      preis:15, einmal:true, spass:0.3},
  seilball:    {gruppe:'Bälle und Frisbees', name:'Seilball',       mit:'dem Seilball',       text:'Dick geknotet, gut zu packen', preis:25, einmal:true, spass:0.35},
  macaron:     {gruppe:'Bälle und Frisbees', name:'Macaron',        mit:'dem Macaron',        text:'Süß, aber nicht zum Essen',     preis:35, einmal:true, spass:0.4},
  klecksball:  {gruppe:'Bälle und Frisbees', name:'Klecksball',     mit:'dem Klecksball',     text:'Hüpft besonders hoch',          preis:20, einmal:true, spass:0.35},
  herz:        {gruppe:'Bälle und Frisbees', name:'Herz-Frisbee',   mit:'der Herz-Frisbee',   text:'Fliegt flach und weit',         preis:40, einmal:true, spass:0.45},
  schallplatte:{gruppe:'Bälle und Frisbees', name:'Schallplatte',   mit:'der Schallplatte',   text:'Eine Frisbee für Musikfans',    preis:50, einmal:true, spass:0.45},
  blatt:       {gruppe:'Bälle und Frisbees', name:'Blatt-Frisbee',  mit:'der Blatt-Frisbee',  text:'Segelt durchs Zimmer',          preis:40, einmal:true, spass:0.45},
  ast:         {gruppe:'Bälle und Frisbees', name:'Ast',            mit:'dem Ast',  nagt:'am Ast', text:'Zum Bringen und Nagen',  preis:10, einmal:true, spass:0.3},
  gummiknochen:{gruppe:'Bälle und Frisbees', name:'Gummiknochen',   mit:'dem Gummiknochen',   text:'Federt, wenn er aufkommt',      preis:20, einmal:true, spass:0.35},
  ente:        {gruppe:'Plüsch und Quietsch', name:'Ente',          mit:'der Ente',           text:'Flauschig und immer müde',      preis:45, einmal:true, spass:0.5},
  hase:        {gruppe:'Plüsch und Quietsch', name:'Schlappohr-Hase', mit:'dem Hasen',        text:'Zum Tragen und Kuscheln',       preis:60, einmal:true, spass:0.5},
  fuchs:       {gruppe:'Plüsch und Quietsch', name:'Fuchs',         mit:'dem Fuchs',          text:'Sein kleiner Freund',           preis:75, einmal:true, spass:0.55},
  frosch:      {gruppe:'Plüsch und Quietsch', name:'Frosch',        mit:'dem Frosch',         text:'Grinst den ganzen Tag',         preis:60, einmal:true, spass:0.5},
  erdbeere:    {gruppe:'Plüsch und Quietsch', name:'Erdbeere',      mit:'der Erdbeere',       text:'Rund, rot und gut gelaunt',     preis:50, einmal:true, spass:0.45},
  pilz:        {gruppe:'Plüsch und Quietsch', name:'Pilz',          mit:'dem Pilz',           text:'Der einzige, den er haben darf', preis:50, einmal:true, spass:0.45},
  kassette:    {gruppe:'Plüsch und Quietsch', name:'Kassette',      mit:'der Kassette',       text:'Weich, ohne Bandsalat',         preis:65, einmal:true, spass:0.5},
  donut:       {gruppe:'Plüsch und Quietsch', name:'Donut',         mit:'dem Donut',          text:'Mit extra vielen Streuseln',    preis:55, einmal:true, spass:0.45},
  tau:         {gruppe:'Zerren und Kauen',   name:'Knotentau',      mit:'dem Knotentau',      text:'Zum Schütteln und Zerren',      preis:0,  einmal:true, spass:0},
  knochen:     {gruppe:'Zerren und Kauen',   name:'Kauknochen',     mit:'dem Kauknochen', nagt:'am Knochen', text:'Zum gemütlichen Nagen', preis:0, einmal:true, spass:0},
  doppeltau:   {gruppe:'Zerren und Kauen',   name:'Doppel-Tau',     mit:'dem Doppel-Tau',     text:'Mit zwei Schlaufen',            preis:30, einmal:true, spass:0.4},
  regenbogentau:{gruppe:'Zerren und Kauen',  name:'Regenbogen-Tau', mit:'dem Regenbogen-Tau', text:'Das bunteste von allen',        preis:45, einmal:true, spass:0.45},
  zerrring:    {gruppe:'Zerren und Kauen',   name:'Zerr-Ring',      mit:'dem Zerr-Ring',      text:'Geflochten und schön griffig',  preis:35, einmal:true, spass:0.4},
  schnueffelmatte:{gruppe:'Beschäftigung',   name:'Schnüffelmatte', mit:'der Schnüffelmatte', text:'Leckerli verstecken, er sucht', preis:110, einmal:true, spass:0, moebel:true},
  kong:        {gruppe:'Beschäftigung',      name:'Leckerli-Kong',  mit:'dem Kong', nagt:'am Kong', text:'Füll ein Leckerli hinein',  preis:80, einmal:true, spass:0.3},
  roehre:      {gruppe:'Beschäftigung',      name:'Stoffröhre',     mit:'der Stoffröhre',     text:'Durchlaufen und Agility üben', preis:140, einmal:true, spass:0, moebel:true},
  /* Fundstücke (Nisi, 30.12., Reihe 5): kein Preis, nie im Katalog, nur ganz selten in einer Geschenkbox beim Spaziergang (spezialChance in gassi.js) */
  blasenstab:  {gruppe:'Fundstücke', fund:true, name:'Seifenblasen-Stab',    mit:'dem Seifenblasen-Stab',    text:'Pustet Blasen, die er fangen will', einmal:true, spass:0.6},
  aeroring:    {gruppe:'Fundstücke', fund:true, name:'Aero-Profi-Ring',      mit:'dem Aero-Ring',            text:'Pfeilschnell und extrem weit',      einmal:true, spass:0.55},
  bumerang:    {gruppe:'Fundstücke', fund:true, name:'Bumerang-Scheibe',     mit:'dem Bumerang',             text:'Fliegt eine Kurve und kommt zurück', einmal:true, spass:0.55},
  leuchtscheibe:{gruppe:'Fundstücke', fund:true, name:'Nacht-Leucht-Frisbee', mit:'der Leucht-Frisbee',      text:'Glüht abends draußen',              einmal:true, spass:0.55},
  prisma:      {gruppe:'Fundstücke', fund:true, name:'Regenbogen-Prisma',    mit:'dem Regenbogen-Prisma',    text:'Schwebt lange und glitzert Münzen', einmal:true, spass:0.65},
};
/* Deko (Nisis Bilder vom 30.12.): kauft man einmal. Keins kann mehr als das andere, man kauft es, weil es schön ist. Aussehen: sofas.js, wald.js, botanisch.js, skandi.js, retro.js, kuenstler.js, look.js
   stil: zu welchem Zimmer es gehört, danach filtert der Katalog · look: Näpfe und Spielzeugkiste bekommen nur ein anderes Aussehen (look.js), davon benutzt man immer eins */
export const STILE = {alle:'Alles', wald:'Waldhütte', landhaus:'Landhaus', botanisch:'Botanisch', skandi:'Skandi', retro:'Retro', kuenstler:'Künstler', strand:'Strandhaus', gamer:'Gamer', boho:'Boho'};
export const DEKO = {};
const deko = (gruppe,l) => { for(const id in l){ const [stil,name,text,preis,look]=l[id]; DEKO[id]={gruppe, stil, name, text, preis, moebel:true, ...(look?{look,einmal:true}:{oft:true})}; } };
deko('Sofas',{
  sofa_skandi:    ['skandi','Skandi','Schlichtes Leinen auf heller Eiche',220],
  sofa_waldhuette:['wald','Waldhütte','Mit Strickdecke und Pilzkissen',320],
  sofa_landhaus:  ['landhaus','Landhaus','Bunte Flicken, von Hand genäht',380],
  sofa_botanisch: ['botanisch','Botanisch','Geflochtenes Rattan und viel Grün',420],
  sofa_kuenstler: ['kuenstler','Künstler','Wie mit dem Pinsel gemalt',460],
  sofa_strand:    ['strand','Strandhaus','Ein großes Ecksofa wie am Meer',540],
  sofa_retro:     ['retro','Retro','Runder Samt, mit Insel zum Lümmeln',550],
  sofa_gamer:     ['gamer','Gamer','Dicke Module in Mint und Flieder',580],
  sofa_boho:      ['boho','Boho','Jeder Streifen ein anderes Muster',620]});
deko('Sessel',{
  wa_sessel:      ['wald','Leinensessel','Passt genau zum Waldhütten-Sofa',180],
  wa_korbsessel:  ['wald','Korbsessel','Mit weicher Decke über der Lehne',210],
  re_haengesessel:['retro','Hängesessel','Ein Ei aus Rattan, nur für dich',340],
  st_haengesessel:['strand','Hängesessel am Seil','Helles Rattan, weißer Ständer',350],
  ga_stuhl:       ['gamer','Gaming-Stuhl','Rosa, mit hohen Seiten',290],
  bh_pouf:        ['boho','Leder-Pouf','Zwölf Farben, handgenäht',110],
  bh_bodenkissen: ['boho','Zwei Bodenkissen','Für Besuch, der bleibt',70]});
deko('Tische',{
  wa_baumtisch:   ['wald','Bauerntisch','Dicke Platte auf schrägen Beinen',140],
  wa_rundtisch:   ['wald','Runder Holztisch','Helles Kiefernholz',130],
  wa_beistell:    ['wald','Beistelltisch','Mit Schublade und Büchern',90],
  bo_tisch:       ['botanisch','Couchtisch mit Ablage','Dunkles Holz, unten Korb und Bücher',160],
  sk_klotztisch:  ['skandi','Klotztisch','Vier dicke Beine, sonst nichts',150],
  re_tisch:       ['retro','Nussbaum-Tisch','Schlanke Beine, runde Platte',170],
  ku_maltisch:    ['kuenstler','Maltisch','Mit ein paar Farbklecksen',160],
  st_tisch:       ['strand','Treibholz-Tisch','Vom Meer ausgeblichen',170],
  ga_tisch:       ['gamer','Zocker-Tisch','Mit Fächern für die Konsole',180],
  bh_tisch:       ['boho','Geschnitzter Tisch','Mit Gitter und Blüten',210]});
deko('Regale und Schränke',{
  wa_regal:       ['wald','Holzregal','Bücher, Körbe und eine Ranke',190],
  bo_regal:       ['botanisch','Pflanzenregal','Ein ganzer Dschungel',240],
  sk_sideboard:   ['skandi','Niedriges Sideboard','Oben ist Platz zum Dekorieren',170],
  re_plattenspieler:['retro','Plattenspieler','Spielt deine Songs wie das Radio',320],
  ku_rohrregal:   ['kuenstler','Rohrregal','Bücher, Pinsel und Kisten',240],
  st_kommode:     ['strand','Weiße Kommode','Oben ist Platz zum Dekorieren',200],
  ga_schreibtisch:['gamer','Schreibtisch mit LED','Platz für alles, was leuchtet',310],
  bh_plattenspieler:['boho','Koffer-Plattenspieler','Spielt deine Songs wie das Radio',280]});
deko('Kamine',{
  wa_kamin:       ['wald','Steinkamin','Flusssteine und offenes Feuer',480],
  wa_kaminofen:   ['wald','Kaminofen','Feuer hinter Glas, mit Lichterkette',450]});
deko('Lampen',{
  wa_tischlampe:  ['wald','Tischlampe','Warmes Licht für den Beistelltisch',60],
  wa_wandlampe:   ['wald','Wandlampe','Mit kleinem Stoffschirm',55],
  wa_laterne:     ['wald','Laterne','Innen brennt eine Kerze',45],
  wa_birnen:      ['wald boho','Glühbirnen-Kette','Über die ganze Wand',80],
  sk_papierlampe: ['skandi','Papierlampe','Leuchtet ganz sanft',65],
  sk_papierkugel: ['skandi boho','Papierkugel','Hängt an einem Holzarm',85],
  re_kugellampe:  ['retro','Kugel-Stehlampe','Ein Mond auf Messing',120],
  re_messinglampe:['retro','Messing-Wandlampe','Rund und golden',70],
  st_rattanlampe: ['strand boho','Rattanlampe','Geflochten, an einem Holzarm',95],
  ga_led:         ['gamer','LED-Leiste','Pastellfarben über die ganze Wand',130],
  ga_wolke:       ['gamer','Neon-Wolke','Leuchtet und lächelt',150],
  ga_ringlicht:   ['gamer','Ringlicht','Für den perfekten Auftritt',70],
  bh_laterne:     ['boho','Mosaik-Laterne','Buntes Glas an einem Eisenarm',140],
  bh_salzlampe:   ['boho','Salzlampe','Glüht warm vor sich hin',60]});
deko('Teppiche',{
  wa_flechtteppich:['wald','Flechtteppich','Oval und von Hand geflochten',110],
  wa_wollteppich: ['wald','Wollteppich','Dicke Maschen in Creme',130],
  bo_juteteppich: ['botanisch','Juteteppich','Mit Fransen an den Seiten',110],
  sk_teppich:     ['skandi','Brauner Teppich','Schlicht und warm',100],
  re_flokati:     ['retro','Flokati','So flauschig!',150],
  st_teppich:     ['strand','Runder Juteteppich','Runde um Runde geflochten',130],
  ga_teppich:     ['gamer','Pastell-Flauschteppich','Jeder Fleck eine andere Farbe',190],
  bh_teppich:     ['boho','Orientteppich','Mit Medaillon und Fransen',210]});
deko('Hundebetten',{
  wa_karobett:    ['wald','Karo-Hundebett','Innen kuschelig wie ein Lamm',130],
  bo_rattanbett:  ['botanisch','Rattankörbchen','Mit zwei Blätterkissen',150],
  sk_bambusbett:  ['skandi','Bambus-Hundebett','Ein richtiges kleines Bett',160],
  re_samtkissen:  ['retro','Samt-Hundekissen','Dick, rund und senfgelb',150],
  ku_flickenbett: ['kuenstler','Patchwork-Hundebett','Lauter bunte Flicken',150],
  st_hundekorb:   ['strand','Weiden-Hundekorb','Mit gestreiftem Matrosenkissen',160],
  ga_hundebett:   ['gamer','Kuschelbett','Eckig, dick und weich',150],
  bh_hundebett:   ['boho','Flicken-Körbchen','Kein Flicken wie der andere',160]});
deko('Näpfe und Spielzeugkisten',{
  naepfe_einfach: ['alle','Knochen-Näpfe','Die vom Anfang',0,'naepfe'],
  wa_naepfe:      ['wald','Keramik-Näpfe','Mit Pfoten und Blumen',60,'naepfe'],
  bo_naepfe:      ['botanisch','Napfständer','Schwarzes Metall mit Holz',75,'naepfe'],
  sk_naepfe:      ['skandi','Napfblock','Aus einem Stück Eiche',65,'naepfe'],
  re_naepfe:      ['retro','Näpfe mit Matte','Salbei und Creme auf Jute',70,'naepfe'],
  ku_naepfe:      ['kuenstler','Napfbank','Bunt angemalt',80,'naepfe'],
  st_naepfe:      ['strand','Muschel-Näpfe','Weiß und Meergrün',65,'naepfe'],
  ga_naepfe:      ['gamer','Pastell-Näpfe','Mit Herzen und Pfoten',65,'naepfe'],
  bh_naepfe:      ['boho','Ton-Näpfe','Mit kleinen Vögeln',70,'naepfe'],
  kiste_einfach:  ['alle','Holzkiste','Die vom Anfang',0,'kiste'],
  bo_kiste:       ['botanisch','Spielzeugkorb','Rattan, oben offen',110,'kiste'],
  ku_kiste:       ['kuenstler','Bemalte Kiste','Jedes Brett eine andere Farbe',120,'kiste']});
deko('Pflanzen',{
  bo_strelitzie:  ['botanisch retro gamer','Strelitzie','Riesige Paddelblätter',90],
  bo_monstera:    ['botanisch retro boho','Monstera','Die mit den Schlitzen',85],
  bo_drachenbaum: ['botanisch retro','Drachenbaum','Drei wilde Schöpfe',90],
  bo_feige:       ['botanisch wald','Geigenfeige','Hoch und dicht belaubt',95],
  bo_farn:        ['botanisch wald boho','Großer Farn','Hängt weit über den Topf',70],
  bo_ampel:       ['botanisch boho','Makramee-Ampel','Geknüpft und voller Ranken',65],
  bo_efeu:        ['botanisch','Efeuranke','Wächst über die ganze Wand',75],
  bo_kleinfarn:   ['botanisch wald boho','Farn im Tontopf','Für Tisch und Regal',35],
  bo_aloe:        ['botanisch kuenstler boho','Aloe','Braucht fast kein Wasser',25],
  bo_sukkulente:  ['botanisch','Sukkulente','Klein und dick',20],
  sk_bonsai:      ['skandi','Bonsai','Ein ganzer Baum im Kleinen',110],
  st_palme:       ['strand','Palme im Seegraskorb','Fast wie Urlaub',95],
  ga_ranke:       ['gamer','Rankpflanze','Klettert über den Topfrand',35]});
deko('Für die Wand',{
  wa_geschirr:    ['wald','Geschirrregal','Voll mit altem Porzellan',160],
  wa_bord:        ['wald boho','Wandbord mit Konsolen','Oben ist Platz zum Dekorieren',60],
  sk_bord:        ['skandi','Schlichtes Wandbord','Oben ist Platz zum Dekorieren',55],
  wa_blumenbild:  ['wald','Blumenbild','Ein Strauß, der nie verwelkt',50],
  wa_ovalbild:    ['wald','Ovales Bild','Wie bei Oma',40],
  wa_trockenblumen:['wald','Trockenblumen','Zwei Sträuße zum Trocknen',35],
  sk_rollbild:    ['skandi','Rollbild','Ein Vogel aus Tusche',60],
  re_wandbehang:  ['retro','Kreise-Wandbehang','Orange, Senf und Olive',90],
  ku_klecks:      ['kuenstler','Farbkleckse','Ups. Bleibt so!',45],
  ku_bild:        ['kuenstler','Abstraktes Bild','Kann alles bedeuten',70],
  st_bord:        ['strand','Weißes Wandbord','Oben ist Platz zum Dekorieren',55],
  st_segelbild:   ['strand','Segelboote','Zwei Boote vor Anker',75],
  st_meerbild:    ['strand','Dünen und Meer','Man hört fast die Wellen',65],
  ga_bord:        ['gamer','LED-Wandbord','Leuchtet nach unten',90],
  ga_poster:      ['gamer','Pastell-Hügel','Eine Landschaft zum Träumen',60],
  bh_mandala:     ['boho','Mandala-Tuch','Riesig und bunt',130],
  bh_makramee:    ['boho','Makramee','Von Hand geknüpft',90],
  bh_traumfaenger:['boho','Großer Traumfänger','Mit bunten Federn',75],
  bh_traumfaenger2:['boho','Kleiner Traumfänger','Mit hellen Federn',45],
  bh_peace:       ['boho','Peace-Zeichen','Aus Weide gewickelt',40],
  bh_perlen:      ['boho','Perlenketten','Jede Perle anders',30],
  bh_gluecksbringer:['boho','Glücksbringer','Mit Mosaik und Quasten',35]});
deko('Zum Hinstellen',{
  wa_holzkorb:    ['wald','Korb mit Brennholz','Gehört neben den Kamin',50],
  wa_holzstapel:  ['wald','Holzstapel','Vorrat für den Winter',35],
  wa_deckenkorb:  ['wald','Korb mit Decke','Für kalte Abende',55],
  ku_staffelei:   ['kuenstler','Staffelei','Das Bild ist fast fertig',130],
  ku_leinwaende:  ['kuenstler','Leinwände','Warten auf eine Idee',60],
  ku_leiter:      ['kuenstler','Holzleiter','Lehnt an der Wand',70],
  ku_pinseleimer: ['kuenstler','Pinseleimer','Die großen Pinsel',40],
  st_surfbrett:   ['strand','Surfbrett','Lehnt an der Wand',140],
  st_korb:        ['strand','Hoher Korb','Für alle Kuschelkissen',55],
  st_bauchkorb:   ['strand','Bauchiger Korb','Seegras, unten weiß',60],
  ga_kratzbaum:   ['gamer','Kratzbaum','Falls mal eine Katze zu Besuch ist',85],
  bh_gitarre:     ['boho','Gitarre','Steht auf ihrem Ständer',160],
  bh_bongos:      ['boho','Bongos','Zwei Trommeln aus Holz',95],
  bh_platten:     ['boho','Schallplatten','Die beste steht vorn',50]});
deko('Kleinigkeiten',{
  wa_teeservice:  ['wald','Teeservice','Kanne und zwei Tassen',50],
  wa_kessel:      ['wald','Teekessel mit Bechern','Pfeift gleich',45],
  wa_kekse:       ['wald','Keksteller','Nur für dich, nicht für ihn',20],
  wa_blumenkrug:  ['wald','Wiesenblumen','Frisch gepflückt',30],
  wa_holztiere:   ['wald','Holztiere','Eine kleine Hirschfamilie',55],
  wa_pilze:       ['wald','Fliegenpilze','Zwei Dosen mit Punkten',40],
  sk_zweige:      ['skandi','Vase mit Zweigen','Die ersten Knospen',35],
  sk_vasen:       ['skandi','Tonvasen','Schlicht und handgemacht',40],
  sk_teetablett:  ['skandi','Teetablett','Grüner Tee für zwei',45],
  re_vasen:       ['retro','Retro-Vasen','Senfgelb und Rost',40],
  re_buchschale:  ['retro','Bücher mit Schale','Drei Kugeln, kein Eis',30],
  ku_pinselglas:  ['kuenstler','Pinselglas','Das Wasser ist schon trüb',25],
  ku_farben:      ['kuenstler','Farbgläser','Beim Umrühren ging was daneben',25],
  ku_skizzenbuch: ['kuenstler','Skizzenbuch','Die erste Skizze ist schon drin',25],
  st_glaeser:     ['strand','Gläser vom Strand','Voller Steine und Muscheln',45],
  st_koralle:     ['strand','Koralle auf Büchern','Nur eine Nachbildung',50],
  st_muscheln:    ['strand','Muscheln','Alle selbst gefunden',35],
  st_pampas:      ['strand boho','Pampasgras','In türkisem Glas',40],
  st_tablett:     ['strand','Schale mit Kerzen','Mit Seeigeln und Muscheln',45],
  st_kerze:       ['strand','Kerze im Glas','Auf zwei Büchern',30],
  ga_pc:          ['gamer','Gaming-PC','Die Lüfter wechseln die Farbe',240],
  ga_monitore:    ['gamer','Zwei Monitore','Links die Stadt, rechts die Stube',180],
  ga_monitor:     ['gamer','Monitor mit Webcam','Hallo, Chat!',110],
  ga_tastatur:    ['gamer','Tastatur und Maus','Auf einer Matte in Flieder',60],
  ga_kopfhoerer:  ['gamer','Kopfhörer mit Öhrchen','Mit Mikro und Ständer',75],
  ga_controller:  ['gamer','Zwei Controller','Einer für dich, einer für Besuch',40],
  ga_snacks:      ['gamer','Snacks','Popcorn, Chips und Kakao',30],
  ga_stifte:      ['gamer','Stifte und Cupcake','Der Cupcake ist zum Drücken',25],
  ga_teddy:       ['gamer','Rosa Teddy','Mit Schleife',50],
  ga_pluesch:     ['gamer','Plüschfreunde','Bär, Hase und Katze',65],
  ga_figuren:     ['gamer','Sammelfiguren','Raumfahrerin, Zauberer und Frosch',55],
  ga_manga:       ['gamer','Manga-Reihe','Mit einem kleinen Hasen am Ende',40],
  bh_tablett:     ['boho','Teetablett','Mit Kanne und Kerzen',55],
  bh_buecher:     ['boho','Bücher und Tontopf','Und ein Bilderbuch dazwischen',35]});
export const FAECHER = {futter:{name:'Futter', waren:FUTTER}, leckerli:{name:'Leckerli', waren:LECKERLI}, spielzeug:{name:'Spielzeug', waren:SPIELZEUG}, pflege:{name:'Pflege', waren:PFLEGE}, deko:{name:'Deko', waren:DEKO}};

/* Vorrat: was nichts kostet, ist immer da */
/* Spielzeug und Deko stehen als Liste im Spielstand (['ball','tau',…]), alles andere mit Anzahl */
const besitz = (haus,fach) => fach==='deko' ? haus.deko : haus.inventar[fach];
/* Möbel und Deko (`oft`) kann man so oft kaufen, wie man will (Nisi, 31.12.). Das erste heißt wie die Ware, jedes weitere mit Nummer: 'sofa_boho', 'sofa_boho~2', … Jedes ist ein eigenes Möbel mit eigenem Platz */
export const sorte = id => id.split('~')[0];
const naechsteId = (l,id) => l.includes(id) ? id+'~'+(1+Math.max(1,...l.filter(x=>sorte(x)===id&&x!==id).map(x=>parseInt(x.split('~')[1])||1))) : id;
export const vorrat = (haus,fach,id) => { const l=besitz(haus,fach); if(fach==='deko'&&DEKO[id]?.oft) return l.filter(x=>sorte(x)===id).length; return FAECHER[fach]?.waren?.[id]?.preis===0 ? Infinity : Array.isArray(l) ? (l.includes(id)?1:0) : l?.[id]||0; };
/* hat sie außer dem einfachen noch etwas zur Auswahl? art: shampoo oder buerste */
export const auswahl = (haus,art) => Object.keys(PFLEGE).some(id=>PFLEGE[id].art===art&&PFLEGE[id].preis&&vorrat(haus,'pflege',id)>0);
export function nimm(haus,fach,id){ if(vorrat(haus,fach,id)<1) return false; if(vorrat(haus,fach,id)!==Infinity) haus.inventar[fach][id]--; return true; }
export function gibZurueck(haus,fach,id){ if(vorrat(haus,fach,id)!==Infinity) haus.inventar[fach][id]=vorrat(haus,fach,id)+1; }
export const HOECHSTENS = 99;
/* Leckerli-Tasche (Nisi, 29.12.: alle sollen direkt hinein): bis zu TASCHE Stück hat sie dabei, die Sorten gemischt. haus.tasche = {keks:3, lachs:2} */
export const TASCHE = 10;
export const dabei = (haus,id) => { const t=haus.tasche||{}; return id===undefined ? Object.values(t).reduce((s,n)=>s+n,0) : t[id]||0; };
export const imGlas = haus => Object.keys(LECKERLI).reduce((s,id)=>s+vorrat(haus,'leckerli',id),0);
/* steckt alles ein, was passt. id: diese Sorte zuerst, dann was vorher in der Tasche war, dann der Rest */
export function packe(haus,id){ const t=haus.tasche, l=haus.inventar.leckerli, alt={...t}, rein=(k,n)=>{ n=Math.min(n, TASCHE-dabei(haus), l[k]||0); if(n>0){ l[k]-=n; t[k]=(t[k]||0)+n; } };
  if(id&&imGlas(haus)+dabei(haus)>TASCHE){ for(const k in t){ l[k]=(l[k]||0)+t[k]; delete t[k]; } rein(id,TASCHE); for(const k in alt) if(k!==id) rein(k,alt[k]); }
  for(const k in LECKERLI) rein(k,TASCHE); return dabei(haus); }
/* so viele Stück gehen gerade höchstens */
export const kaufbar = (haus,fach,id) => { const w=FAECHER[fach]?.waren?.[id], p=w?.preis; if(w?.oft) return haus.muenzen>=p?1:0; return p>0 ? Math.max(0, Math.min((w.einmal?1:HOECHSTENS)-vorrat(haus,fach,id)-(fach==='leckerli'?dabei(haus,id):0), Math.floor(haus.muenzen/p))) : 0; };
export function kaufe(haus,fach,id,zahl=1){ if(!Number.isInteger(zahl)||zahl<1||zahl>kaufbar(haus,fach,id)) return false; haus.muenzen-=FAECHER[fach].waren[id].preis*zahl; if(Array.isArray(besitz(haus,fach))) besitz(haus,fach).push(FAECHER[fach].waren[id].oft?naechsteId(haus.deko,id):id); else haus.inventar[fach][id]=vorrat(haus,fach,id)+zahl;
  if(fach==='leckerli'){ const n=Math.min(zahl,TASCHE-dabei(haus)); if(n>0){ haus.inventar[fach][id]-=n; haus.tasche[id]=dabei(haus,id)+n; } }      // Gekauftes geht direkt in die Tasche, nur was nicht passt, ins Glas
  return true; }

/* ---------- Symbole: 32er Raster, eine Farbe (--tinte), Aussparungen in der Farbe des Kreises dahinter (--loch) ---------- */
const PFOTE=(x,y,g=1)=>`<g class="loch" transform="translate(${x} ${y}) scale(${g})"><ellipse cx="-3.900" cy="-1" rx="1.250" ry="1.650" transform="rotate(-20 -3.900 -1)"/><ellipse cx="-1.450" cy="-3.300" rx="1.250" ry="1.700"/><ellipse cx="1.450" cy="-3.300" rx="1.250" ry="1.700"/><ellipse cx="3.900" cy="-1" rx="1.250" ry="1.650" transform="rotate(20 3.900 -1)"/><path d="M0-.6c1.900 0 3.500 2.100 3.500 3.600 0 1.200-.9 1.700-1.900 1.700-.6 0-1-.3-1.600-.3s-1 .3-1.600.3c-1 0-1.900-.5-1.900-1.700C-3.500 1.500-1.900-.6 0-.6z"/></g>`;
const KNOCHEN=(x,y,g=1,w=0,k='')=>`<path class="${k}" transform="translate(${x} ${y}) rotate(${w}) scale(${g})" d="M-5.500-2.200h11c-.6-2.300.8-4 2.700-4 1.700 0 2.900 1.300 2.800 2.900 1.500.1 2.700 1.200 2.700 2.800S12.500 2.300 11 2.400c.1 1.600-1.100 2.900-2.800 2.900-1.900 0-3.300-1.700-2.700-3.500h-11c.6 1.800-.8 3.500-2.700 3.500-1.700 0-2.900-1.300-2.800-2.900-1.500-.1-2.700-1.300-2.700-2.900s1.200-2.700 2.700-2.800c-.1-1.600 1.100-2.900 2.800-2.900 1.900 0 3.300 1.700 2.700 4z"/>`;
const BILDER = {
  basis:`<path d="M9.200 3.200h13.600c.8 0 1.300.7 1.100 1.400l-.9 3.200H9l-.9-3.200c-.2-.7.3-1.400 1.100-1.400z"/><path d="M8.700 9.600h14.600c2.300 4.300 3.200 9.300 2.700 15.900-.2 2-1.500 3.300-3.500 3.300h-13C7.500 28.800 6.200 27.500 6 25.500c-.5-6.600.4-11.600 2.700-15.900z"/>${PFOTE(16,19.700,1.120)}`,
  dose:`<ellipse cx="16" cy="7.300" rx="10" ry="3.900"/><path d="M6 10.600c2 1.700 5.700 2.600 10 2.600s8-.9 10-2.600v14c0 2.400-4.500 4.300-10 4.300S6 27 6 24.600z"/><path class="linie" d="M13.200 7.400c0-1.200 5.600-1.200 5.600 0s-5.600 1.200-5.600 0z" stroke-width="1.300"/>${PFOTE(16,21.300,0.980)}`,
  festmahl:`<path d="M21.300 9.300c2.300 4.200 1.500 8.300-1.800 10.900-1.500 1.200-3 1.500-4.600 2.300-3.600 1.800-7.500 1.200-9.900-1.600C1.500 17 2 10.300 6.500 6.200c4.900-4.500 12-3.200 14.800 3.100z"/><path d="M18.200 21.900l2.700-2.700 3.900 3.700c1.300-.8 2.800-.6 3.600.5.900 1.200.5 2.800-.8 3.500-.4 1.500-1.900 2.300-3.300 1.700-1.300-.5-1.800-2-1.200-3.300z"/><path class="linie" d="M6.300 15.700c-.5-3.200.8-6 3.600-7.500" stroke-width="2"/>`,
  keks:`${KNOCHEN(16,16.300,1.060,-38)}<path transform="rotate(-38 16 16.3)" d="M9.500 13h13v6.600h-13z"/><g class="loch"><circle cx="16" cy="16" r="1.150"/><circle cx="12.500" cy="18.900" r="1.150"/><circle cx="19.500" cy="13.300" r="1.150"/></g>`,
  kaese:`<path d="M4.200 15.700 18.900 6.300c.5-.3 1-.5 1.600-.4 4.800.5 8.300 4.400 8.400 9.800z"/><path d="M3.200 17.500h25.700v7.300c0 1.200-.9 2.100-2.100 2.100H5.300c-1.200 0-2.100-.9-2.100-2.100z"/><g class="loch"><circle cx="10" cy="22.500" r="2.300"/><circle cx="18.300" cy="20.900" r="1.500"/><circle cx="23.900" cy="23.600" r="1.900"/><circle cx="20.800" cy="11.800" r="1.700"/></g>`,
  lachs:`<path d="M2.300 16C5.500 9.900 10.900 7 16 7.700c3.700.5 6.500 2.600 8.600 5.300l3.700-3.300c.9-.8 2.100-.1 1.900 1-.6 3.600-.6 7 0 10.600.2 1.100-1 1.800-1.900 1L24.600 19c-2.100 2.700-4.900 4.800-8.600 5.300C10.900 25 5.500 22.100 2.300 16z"/><circle class="loch" cx="8.900" cy="14.300" r="1.450"/><path class="linie" d="M13.500 11.200c1.900 3 1.900 6.600 0 9.600M18.300 13.200c1 1.800 1 3.800 0 5.600" stroke-width="1.700"/>`,
  futter:`<path d="M7.600 13.600c.6-4.400 4-7.500 8.400-7.500s7.800 3.100 8.400 7.500z"/><path d="M5.600 15.300h20.800c.8 0 1.500.5 1.700 1.300l1.900 7.700c.4 1.500-.7 2.900-2.200 2.900H4.200c-1.500 0-2.600-1.400-2.200-2.900l1.900-7.700c.2-.8.9-1.300 1.700-1.300z"/>${KNOCHEN(16,21.300,0.580,0,'loch')}`,
  leckerli:`<rect x="8.300" y="3" width="15.400" height="4.900" rx="1.900"/><path d="M9.700 9.400h12.600c2.700 1.600 4.200 4.200 4.200 7.300v8.200c0 2.400-1.600 4-4 4h-13c-2.400 0-4-1.600-4-4v-8.200c0-3.100 1.500-5.700 4.200-7.300z"/>${KNOCHEN(16,19.300,0.580,-28,'loch')}`,
  spielzeug:`<circle cx="16" cy="16" r="12.600"/><path class="linie" d="M6.500 7.700c4.800 3.700 6.700 10.400 4.300 19.200M25.500 24.300c-4.800-3.700-6.700-10.400-4.300-19.200" stroke-width="2"/>`,
  pflege:`<path d="M12.800 2.800h6.400v2.900h-6.400zM10.700 7h10.600v2.800H10.700z"/><path d="M10.800 11.200h10.400c2.700 1 4.300 3.300 4.300 6.300v7.700c0 2.200-1.500 3.700-3.700 3.700H10.200c-2.200 0-3.700-1.500-3.700-3.700v-7.700c0-3 1.600-5.300 4.300-6.300z"/><path class="loch" d="M16 14.800c2.300 2.700 3.500 4.600 3.500 6.300a3.500 3.500 0 0 1-7 0c0-1.700 1.200-3.600 3.500-6.300z"/>`,
  deko:`<path d="M8.200 19.300h15.600c.8 0 1.300.7 1.200 1.400l-1.500 6.600c-.2 1-1 1.600-2 1.600h-11c-1 0-1.800-.6-2-1.600L7 20.700c-.1-.7.4-1.400 1.200-1.400z"/><path d="M15 17.800C14.600 9.600 12 4.700 5.300 4.300c-.6 7.300 2.800 11.900 9.700 13.500zM17 17.800c.2-6.200 3.100-10.200 9.900-10.400.3 6.100-3.200 9.900-9.900 10.400z"/>`,
  seife:`<path d="M13.200 2.600h5.600c.6 0 1 .4 1 1v3.200h-7.600V3.600c0-.6.4-1 1-1z"/><path d="M11 8.300h10c3 1.300 4.700 3.800 4.700 7.100v10.200c0 2.200-1.500 3.700-3.700 3.700H10c-2.200 0-3.700-1.500-3.700-3.700V15.400c0-3.300 1.700-5.800 4.700-7.100z"/>${PFOTE(16,19.600,1.050)}`,
  hafer:`<path d="M13.200 2.600h5.600c.6 0 1 .4 1 1v3.200h-7.600V3.600c0-.6.4-1 1-1z"/><path d="M11 8.300h10c3 1.300 4.700 3.800 4.700 7.100v10.200c0 2.200-1.500 3.700-3.700 3.700H10c-2.200 0-3.700-1.500-3.700-3.700V15.400c0-3.300 1.700-5.800 4.700-7.100z"/><g class="loch"><path d="M15.300 13.200h1.400v13.200h-1.400z"/><ellipse cx="16" cy="12.900" rx="1.450" ry="2.200"/><ellipse cx="12.900" cy="16.600" rx="1.350" ry="2.300" transform="rotate(-38 12.900 16.600)"/><ellipse cx="19.100" cy="16.600" rx="1.350" ry="2.300" transform="rotate(38 19.100 16.600)"/><ellipse cx="12.900" cy="21.100" rx="1.350" ry="2.300" transform="rotate(-38 12.900 21.100)"/><ellipse cx="19.100" cy="21.100" rx="1.350" ry="2.300" transform="rotate(38 19.100 21.100)"/></g>`,
  glanz:`<path d="M10.300 2.600h11.400c.7 0 1.200.6 1 1.300l-.8 3.300H10.100l-.8-3.300c-.2-.7.300-1.300 1-1.300z"/><path d="M9.700 8.800h12.600c1.900 3 2.800 6.400 2.800 10.200 0 2.600-.4 5-1.200 7.600-.6 1.800-1.800 2.700-3.700 2.700h-8.400c-1.900 0-3.100-.9-3.700-2.700-.8-2.600-1.200-5-1.200-7.600 0-3.800.9-7.200 2.800-10.200z"/><path class="loch" d="M16 12.300c.7 4.100 2.100 5.600 6 6.500-3.900.9-5.300 2.400-6 6.500-.7-4.100-2.100-5.600-6-6.500 3.900-.9 5.300-2.400 6-6.500z"/>`,
  buerste:`<g transform="rotate(-38 16 16)"><path d="M1.800 11.200h9.600v4H1.800a2 2 0 0 1 0-4zM12 8.800h15.600c1.600 0 2.800 1.200 2.800 2.800v3.200c0 1.200-.8 2-2 2H12c-1.200 0-2-.8-2-2v-4c0-1.200.8-2 2-2z"/><path d="M12.700 18.400v5M16.300 18.400v5M19.900 18.400v5M23.500 18.400v5M27.100 18.400v5" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></g>`,
  weich:`<g transform="rotate(-40 16 16)"><path d="M1.700 14.100h9.600v3.800H1.700a1.900 1.900 0 0 1 0-3.800z"/><ellipse cx="20.500" cy="16" rx="10.300" ry="7.600"/><g class="loch"><circle cx="14.6" cy="16" r="1.150"/><circle cx="18.2" cy="13.6" r="1.150"/><circle cx="18.2" cy="18.4" r="1.150"/><circle cx="21.8" cy="16" r="1.150"/><circle cx="21.8" cy="11.9" r="1.150"/><circle cx="21.8" cy="20.1" r="1.150"/><circle cx="25.4" cy="13.6" r="1.150"/><circle cx="25.4" cy="18.4" r="1.150"/></g></g>`,
  profi:`<g transform="translate(16.500 16.500) rotate(-45) scale(.86) translate(-16 -15)"><path d="M14 15.400h4v12.200a2 2 0 0 1-4 0z"/><path d="M6.200 3.600h19.600c1.300 0 2.200.9 2.200 2.200V9c0 3.300-2.300 5.300-5.600 5.300H9.600C6.300 14.300 4 12.300 4 9V5.800c0-1.300.9-2.200 2.200-2.200z"/><path d="M7.200 3.900V.200M11.600 3.900V.200M16 3.900V.200M20.400 3.900V.200M24.800 3.900V.200" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round"/><g class="loch"><circle cx="16" cy="9" r="1.700"/><circle cx="10.200" cy="8.600" r="1.100"/><circle cx="21.800" cy="8.600" r="1.100"/></g></g>`,
  schwamm:`<path fill-rule="evenodd" d="M8.300 12.300c2.200-1.800 5-.9 7.700-1 2.700.1 5.500-.8 7.700 1 1.500 1.200 3.600 2 4.300 4 .7 2.200-.6 4.100-.8 6.200-.3 2.700-1.800 4.900-4.700 5.200-2.200.2-4.300-.5-6.500-.5s-4.300.7-6.500.5c-2.900-.3-4.400-2.500-4.700-5.200-.2-2.100-1.500-4-.8-6.200.7-2 2.800-2.800 4.300-4z"/><g class="loch"><ellipse cx="11" cy="17" rx="2.100" ry="1.700"/><ellipse cx="18.300" cy="16" rx="1.500" ry="1.200"/><ellipse cx="15.700" cy="22" rx="1.800" ry="1.500"/><ellipse cx="22.800" cy="20.300" rx="2" ry="1.700"/><circle cx="9.600" cy="22.400" r="1.100"/></g><circle cx="11.200" cy="6.200" r="2.900"/><circle cx="17.700" cy="4.700" r="1.900"/><circle cx="22.200" cy="7.600" r="2.200"/>`,
  brause:`<path d="M5.300 6.300c-.8-.8-.8-1.900 0-2.600 3.700-3.200 9.200-3 12.700.4s3.700 9 .5 12.700c-.7.800-1.800.800-2.600 0z"/><path d="M17.200 6.500c4.300-1.300 9.800.6 10.500 6.300v14.400" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/><path d="M6.200 12.200l-2.200 2.200M10.200 16.200l-2.200 2.200M14.200 20.200l-2.200 2.200M5.600 18.200l-1.700 1.700M9.600 22.200l-1.700 1.700" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>`,
  mehr:`<path d="M16 6.500v19M6.500 16h19" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/>`,
};
export const symbol = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${BILDER[n]}</svg>`;
