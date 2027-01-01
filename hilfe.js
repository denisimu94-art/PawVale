// „So geht das Spiel“: das Fragezeichen neben dem Spielstand im Pfoten-Menü. Nur hier wird erklärt, nie direkt im Bild (Nisi, 29.12.).
// Neues im Spiel bekommt hier eine Zeile. Was er beim Streicheln mag, wird auch hier nicht verraten.
import {symbol} from './waren.js';
import {TRICKBILD} from './trickbild.js';
import {TRAUMNOTE} from './pokale.js';

const $ = id => document.getElementById(id), bild = d => `<svg viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`, vom = wo => () => $('hundmenu').parentNode.querySelector(wo+' svg').outerHTML;      // dieselben Symbole wie auf den echten Knöpfen
const FINGER='<path d="M12.300 17.500V6.200a2.300 2.300 0 0 1 4.600 0v7.600l6.900 1.500c2 .4 3.300 2.200 3 4.200l-.8 5.300c-.4 2.700-2.700 4.700-5.500 4.700h-3.700c-1.800 0-3.500-.8-4.600-2.200l-6-7.600c-1.600-2.100.7-4.700 3-3.500z"/>',
  BUCH='<path d="M16 8.200C13.200 6 9.300 5 4.600 5c-.9 0-1.600.7-1.600 1.600v16.300c0 .9.7 1.600 1.600 1.600 4.300 0 7.600.8 10.200 2.500V9.300zM17.200 9.300V27c2.600-1.700 5.900-2.500 10.200-2.500.9 0 1.600-.7 1.600-1.600V6.600c0-.9-.7-1.600-1.600-1.600-4.700 0-8.600 1-11.400 3.200z"/>',
  HAUS='<path d="M14.500 4.200 3.700 13.400c-1.200 1-.5 2.900 1 2.900h1.500v9.500c0 1.200.9 2.100 2.100 2.100h4.300v-7.300c0-.8.6-1.400 1.400-1.400h4c.8 0 1.400.6 1.400 1.400v7.300h4.300c1.200 0 2.100-.9 2.100-2.100v-9.500h1.500c1.500 0 2.200-1.900 1-2.900L17.500 4.200a2.300 2.300 0 0 0-3 0z"/>',
  HERZ='<path d="M16 27.500C3 18.500 3 5.500 10 5.500c3 0 5 2 6 4.200 1-2.200 3-4.200 6-4.200 7 0 7 13-6 22z"/>',
  POKAL='<path d="M10 4.500h12v8.300c0 4-2.500 6.800-6 6.800s-6-2.800-6-6.800zM14.300 19h3.400v4.500h-3.400zM10 23.500h12v4H10z"/><path d="M10 7H5.300c0 4.600 1.800 7.300 5.400 7.900M22 7h4.700c0 4.600-1.800 7.300-5.400 7.900" fill="none" stroke="currentColor" stroke-width="2.300"/>',
  DISKETTE='<path fill-rule="evenodd" d="M7 4.500h15.500l5 5V25a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 25V7A2.500 2.500 0 0 1 7 4.500zM10 6.800v6h11v-6zM16 16.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>';

const ROUTE='<path d="M7 27C5 20 12 19 16 16.500S22 9 16 6.500" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-dasharray=".1 5.600"/><path d="M24 3.500c-3.100 0-5.500 2.400-5.500 5.400 0 3.700 5.500 9.100 5.500 9.100s5.500-5.400 5.500-9.100c0-3-2.400-5.400-5.500-5.400zm0 7.400a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/>';

/* [Symbol, Überschrift, [[Wort, Erklärung], …]] */
const THEMEN = [
  [()=>bild(FINGER), 'Laufen und schauen', [
    ['Laufen','Zieh links auf dem Bildschirm mit dem Finger. Je weiter, desto schneller. In ein anderes Zimmer geht es einfach durch die Tür.'],
    ['Umschauen','Wisch rechts. Mit zwei Fingern kommst du näher heran oder weiter weg.'],
    ['Antippen','Fast alles kannst du antippen: deinen Hund, Möbel, Näpfe. Sie geht dann von selbst hin.']]],
  [()=>bild(HAUS), 'Was ist was in der Wohnung', [
    ['Buch auf dem Bücherregal','Der Katalog. Hier kaufst du Futter, Leckerli, Spielzeug, Pflege und Deko.'],
    ['Haustür','Hier geht es zum Spaziergang und zu den Wettkämpfen.'],
    ['Näpfe in der Küche','Futter aussuchen und Wasser auffüllen.'],
    ['Glas auf dem Futterschränkchen','Hier steckst du Leckerli in die Tasche.'],
    ['Badewanne','Baden. Tippst du sie danach noch einmal an, läuft das Wasser ab.'],
    ['Pflegeschrank im Bad','Bürsten.'],
    ['Spielzeugkiste','Spielzeug herausnehmen und wieder wegräumen.'],
    ['Ton aus','Der Lautsprecher oben links macht alles still: Musik, Hund und Wettkampf. Noch mal tippen, und der Ton ist wieder da.'],
    ['Radio und Plattenspieler','Einen Song oder alle nacheinander hören. Falls die Musik stört: hier ausmachen.'],
    ['Regal im Schlafzimmer','Hier kommen eure Pokale hin.'],
    ['Kleiderschrank','Hautfarbe, Haarfarbe und Augenfarbe ändern, so oft du willst und immer gratis.'],
    ['Sofa, Sessel, Stühle, Bett','Hinsetzen und hinlegen. Zum Aufstehen einfach loslaufen.'],
    ['Körbchen','Schickt ihn in sein Körbchen.']]],
  [vom('#pfotenknopf'), 'Die Knöpfe oben', [
    ['Münzen','So viel hast du gerade.'],
    ['Tasche','Was du dabeihast. Die Zahl zeigt, wie viele Leckerli es sind. Hier packst du auch Spielzeug für unterwegs ein.'],
    ['Pinsel','Das Zimmer umstellen.'],
    ['Pfote','Wie es ihm geht, seine Freunde, ihn rufen, seinen Namen ändern, Spielstand sichern.']]],
  [()=>bild(TRICKBILD.sitz), 'Dein Hund', [
    ['Antippen','Dann kannst du ihn streicheln, mit ihm trainieren, ihn ansehen oder ihm ein Leckerli geben, wenn du welche dabeihast.'],
    ['Ansehen','Die Kamera bleibt nah bei ihm, auch wenn er in ein anderes Zimmer läuft, bis du auf „Zurück“ tippst.'],
    ['Rufen','Im Pfoten-Menü. Er kommt aus der ganzen Wohnung angerannt.'],
    ['Er hat seinen eigenen Kopf','Er spielt, schnüffelt, frisst und schläft, wann er will. Oben steht, was er gerade macht.'],
    ['Tiefschlaf','Dauert 10 bis 15 Minuten. Du kannst ihn antippen und wecken, aber das findet er nicht so toll.']]],
  [()=>bild(HERZ), 'Wie geht es ihm?', [
    ['Balken im Pfoten-Menü','Je voller, desto besser. Ist einer orange, solltest du dich kümmern.'],
    ['Energie','Sinkt beim Spielen und Trainieren und steigt, wenn er schläft: im Körbchen am schnellsten, auf Sofa oder Bett langsamer, auf dem Teppich am langsamsten. Ist das Spiel zu, ruht er sich aus: Nach spätestens 2 Stunden ist sie voll.'],
    ['Laune','Steigt, wenn ihr etwas zusammen macht. Hungrig, durstig oder schmutzig hat er schlechte Laune.'],
    ['Bindung','Wächst langsam über viele Tage, durch alles, was ihr zusammen macht. Sie hilft euch auch im Wettkampf.'],
    ['In Echtzeit, wenn das Spiel zu ist','<ul><li>Pause beim Tricklernen: etwa 3½ Stunden</li><li>Streichel-Pause nach zweimal: 3 Stunden</li><li>Neue Starts im Wettkampf: alle 8 Stunden zwei</li><li>Pause nach dem Spaziergang: 30 Minuten</li><li>Schlaf: 10 bis 15 Minuten</li><li>Übelkeit: höchstens 10 Minuten</li><li>Leckerli verdauen</li></ul>'],
    ['Langsamer, wenn das Spiel zu ist','<ul><li>Hunger und Durst: dreimal so langsam, höchstens bis „hungrig“ und „durstig“</li><li>Schmutz: fünfmal so langsam</li><li>Glanz: hält dreimal so lang</li><li>Laune: ändert sich gemächlicher, außer er ist schmutzig</li></ul>'],
    ['Gar nicht, wenn das Spiel zu ist','Er frisst und trinkt nicht, auch wenn der Napf voll ist. Tricks und Bindung gehen dabei nicht verloren.']]],
  [()=>symbol('futter'), 'Futter und Wasser', [
    ['Füttern','Napf antippen und Futter aussuchen. Ist der Napf voll und er hat Hunger, kommt er gleich zum Fressen. Trockenfutter ist immer gratis. Das gute aus dem Katalog hält länger satt.'],
    ['Trinken','Wassernapf antippen, dann füllt sie ihn auf. Ist er schon voll, kommt er zum Trinken, wenn er Durst hat.'],
    ['Wenn er fiept','Dann hat er Hunger oder Durst, und der Napf ist leer.']]],
  [()=>symbol('leckerli'), 'Leckerli', [
    ['Einstecken','Tipp das Glas an. In die Tasche passen 10, gekaufte landen gleich darin.'],
    ['Geben','Tipp ihn an und dann auf das Leckerli.'],
    ['Nicht zu viele','Zehn verträgt er. Bekommt er schnell noch mehr, wird ihm schlecht. Den Fleck tippst du an, dann wischt sie ihn weg und es geht ihm besser.']]],
  [()=>symbol('schwamm'), 'Baden und Bürsten', [
    ['Baden','Tipp die Wanne an, er kommt dazu. Erst seifst du ihn mit dem Schwamm ein, dann spülst du ihn mit der Brause ab. Wischst du neben ihm, dreht sich das Bild.'],
    ['Bürsten','Tipp den Pflegeschrank an und streich mit der Bürste über sein Fell, bis es glänzt. Ist er schmutzig, muss er vorher baden.'],
    ['Shampoos und Bürsten','Die einfachen hast du immer. Bessere gibt es im Katalog.']]],
  [vom('#hundmenu [data-tun=streicheln]'), 'Streicheln und Kuscheln', [
    ['Streicheln','Streich mit dem Finger über sein Fell. Schau ihn dabei gut an, er zeigt dir, wie er es findet. Oben füllt sich ein Herz. Dein Handy vibriert dabei ganz leicht, wenn es das kann.'],
    ['Hand ist blass','Dann hat er gerade genug. Später mag er wieder.'],
    ['Kurz loben','Ist er bei dir, wisch einfach kurz über ihn, zum Beispiel wenn er das Spielzeug bringt. Er freut sich, auch auf der Spielwiese. Für die Bindung zählt das nur ein klitzekleines bisschen.'],
    ['Kuscheln','Setz dich aufs Sofa oder leg dich ins Bett. Dann ruf ihn oder tipp ihn an. Am Anfang ist er schüchtern. Je mehr er an dir hängt, desto eher kommt er von allein.']]],
  [()=>symbol('spielzeug'), 'Spielen', [
    ['Spielzeug holen','Aus der Kiste, oder du tippst an, was herumliegt. Neues gibt es im Katalog auf dem Bücherregal.'],
    ['Werfen','Tipp auf den Boden, wo es landen soll. Oder wisch schnell nach oben: je länger, desto weiter. Er bringt es dir zurück.'],
    ['Hinlegen','Tipp direkt vor deine Füße.'],
    ['Abwechslung','Ein neues Spielzeug macht ihm mehr Spaß, wenn er eine Weile nicht damit gespielt hat.'],
    ['Kong','Nimm ihn aus der Kiste und such ein Leckerli aus deiner Tasche aus. Dann wirf ihn oder leg ihn hin. Er nagt, bis es herauskommt.'],
    ['Schnüffelmatte','Tipp sie an, dann versteckst du bis zu drei Leckerli aus deiner Tasche darin. Er sucht sie.'],
    ['Stoffröhre','Tipp sie an, dann gehst du ans andere Ende und er läuft durch. Am Anfang traut er sich nicht immer. Nach ein paar Mal muss es sacken, toben darf er trotzdem. Zu Hause lernt er es nur bis zur Hälfte, der Rest kommt später im Agility-Park.']]],
  [vom('#hundmenu [data-tun=trainieren]'), 'Trainieren', [
    ['Üben','Tipp ihn an, dann auf das Trainieren-Symbol, dann auf einen Trick. Am Anfang klappt es noch nicht jedes Mal.'],
    ['Loben','Hat es geklappt, gib ihm gleich ein Leckerli oder streichle ihn. Mit Leckerli lernt er schneller.'],
    ['Ring um den Trick','So gut kann er ihn schon. Ist er grün, sitzt der Trick.'],
    ['Trick ist blass','Davon hat er genug geübt, das muss jetzt sacken. Tipp ihn an, dann steht da, wie lange noch. Die Zeit läuft auch, wenn das Spiel zu ist.'],
    ['Trainieren ist blass','Gerade geht es nicht: Alle Tricks müssen sacken, oder er ist müde, hat keine Lust oder braucht erst etwas. Tipp trotzdem drauf, dann steht da, warum.'],
    ['Neue Tricks','Kommen dazu, wenn die leichteren gut klappen.']]],
  [()=>bild(ROUTE), 'Spaziergang', [
    ['Route einzeichnen','Tipp die Haustür an und zieh auf der Karte mit dem Finger los, vom Haus weg. Den Heimweg findet ihr von selbst. Wie weit es gehen kann, hängt von seiner Ausdauer und seiner Energie ab.'],
    ['Laufen','Wie zu Hause: links ziehen. Er läuft an der Leine mit. Bleibst du stehen, schnüffelt er herum.'],
    ['Geschenkboxen','Tipp sie an. Meistens sind Münzen oder Leckerli darin. Alle fünf Stunden kommt eine neue dazu, höchstens drei warten auf euch. Ganz selten steckt etwas darin, das es im Katalog nicht gibt.'],
    ['Pfützen','Er liebt sie. Danach ist er richtig schmutzig. Willst du das nicht, zieh ihn vorbei.'],
    ['Müll','Schnüffelt er daran, tipp den Müll an oder lauf schnell weiter. Frisst er ihn, wird ihm flau.'],
    ['Häufchen','Tipp es an, dann räumt sie es weg. Lässt du es liegen, kostet das 5 Münzen.'],
    ['Andere Hunde','Bleib stehen, dann lernen sie sich kennen.'],
    ['Pause','Danach ist er eine halbe Stunde müde. Schmutzig ist er auch.'],
    ['Abends','Wird es bei dir Abend, wird es draußen auch Abend.']]],
  [()=>bild(HERZ), 'Spielwiese und Freunde', [
    ['Hinkommen','Zeichne die Route über die Hundespielwiese. Ihr geht dann von selbst durchs Tor.'],
    ['Spielzeug mitnehmen','Tipp vorher auf die Tasche und such bis zu drei Spielsachen aus. Auf der Wiese liegen sie unten im Bild. Danach sind sie wieder in der Kiste.'],
    ['Mit wem er spielt','Jeden Tag sind andere Hunde da. Tipp einen an, dann läuft er hin.'],
    ['Freundschaft','Wächst langsam, jeden Tag nur ein Stück. Ein Hund, den er schon kennt, kommt öfter wieder. Seine Freunde siehst du im Pfoten-Menü.'],
    ['Hinsetzen, schaukeln, buddeln','Tipp auf Bank, Schaukel oder Picknickdecke, dann setzt sie sich. Lauf los, dann steht sie auf. Tipp auf Sand oder Teich, dann buddelt oder planscht er.'],
    ['Weiterlaufen','Der Knopf unten links, oder du läufst einfach durchs Tor.']]],
  [()=>bild(TRICKBILD.maennchen), 'Wettkampf', [
    ['Mitmachen','Tipp die Haustür an. Er startet nur, wenn es ihm gut geht und er alle Tricks der Klasse schon geübt hat. Jede Disziplin hat höchstens drei Starts, alle acht Stunden kommen zwei dazu.'],
    ['Pflicht','Oben steht ein Trick. Tipp ihn unten so schnell wie möglich an.'],
    ['Bleib','Er soll still sitzen. Schaut er weg, ruf ihn mit der Hand.'],
    ['Kür','30 Sekunden, in denen ihr zeigt, was ihr wollt. Abwechslung zählt am meisten.'],
    ['Gewinnen','Platz 1 bis 3 bringen Münzen. In die nächste Klasse dürft ihr erst nach drei ersten Plätzen.']]],
  [()=>bild(POKAL), 'Pokale', [
    ['Wo sie stehen','Im Regal im Schlafzimmer. Tipp einen an, dann siehst du, wofür es ihn gab und wann.'],
    ['Für die Klassen','Euer erster Sieg in jeder Klasse bringt einen Pokal, vom Holzpokal bis zum großen Champion-Pokal. Fehlt dir einer, könnt ihr in der Klasse jederzeit noch einmal starten.'],
    ['Goldener Welpe','Wenn er alle Tricks perfekt kann.'],
    ['Traumnote','Für einen Sieg bei den Champions mit mindestens '+String(TRAUMNOTE).replace('.',',')+' Punkten.'],
    ['Krone','Wenn ihr den Titel zehnmal verteidigt habt.'],
    ['Beste Freunde','Bei 100 % Bindung.']]],
  [()=>bild(BUCH), 'Münzen und Katalog', [
    ['Verdienen','Vor allem mit Wettkämpfen. Ein paar Münzen stecken auch in den Geschenkboxen beim Spaziergang.'],
    ['Ausgeben','Tipp das Buch auf dem Bücherregal an, such dir ein Fach und etwas daraus aus.']]],
  [vom('#pinselknopf'), 'Zimmer umstellen', [
    ['Verschieben','Tipp auf den Pinsel, dann auf ein Möbel, und zieh es dahin, wo du es haben willst.'],
    ['Drehen','Einmal tippen dreht ein Stück, gedrückt halten dreht frei.'],
    ['Ecksofa','Tipp es im Pinsel-Modus an, dann wechselst du mit „Lange Seite wechseln“ von links nach rechts und zurück.'],
    ['Lager','Was du ins Lager legst, kannst du in jedem Zimmer wieder aufstellen.'],
    ['Neue Möbel und Deko','Gibt es im Katalog unter Deko, oben suchst du dir einen Stil aus. Von jedem Stück kannst du so viele kaufen, wie du willst.'],
    ['Tauschen oder dazustellen','Steht schon ein Sofa da, suchst du beim Kaufen aus: Entweder kommt das neue an seinen Platz und das alte ins Lager, oder beide bleiben stehen. Genauso bei Sessel, Tisch, Stehlampe, Teppich und Körbchen.'],
    ['Kein Platz','Findet ein neues Stück keinen Platz, liegt es im Lager. Räum eine Ecke frei, dann kannst du es hinstellen.'],
    ['Näpfe und Spielzeugkiste','Hast du mehrere, suchst du im Katalog aus, welche du benutzen willst.'],
    ['Pfeil zurück','Macht den letzten Schritt rückgängig.']]],
  [()=>bild(DISKETTE), 'Spielstand', [
    ['Speichern','Macht das Spiel von selbst, alle paar Sekunden und wenn du es schließt.'],
    ['Wo er liegt','Nur auf diesem Gerät, in dem Browser, in dem du spielst. Auf dem iPhone haben Safari und die App auf dem Home-Bildschirm jeweils einen eigenen Stand.'],
    ['Sichern','Legt alles in eine Datei: Hund, Tricks, Münzen, Vorräte und Möbel. Mach das ab und zu, und immer, bevor du das Handy wechselst oder die App oder Browserdaten löschst. In Safari kann das iPhone den Stand auch löschen, wenn du eine Woche lang nicht spielst.'],
    ['Einspielen','Holt alles aus der Datei zurück. Der jetzige Stand ist danach weg.']]],
];

/* gibt es erst, wenn mehr als ein Hund da ist */
const MEHRERE = [()=>bild(TRICKBILD.sitz), 'Mehrere Hunde', [
  ['Um wen geht es?','Tipp den Hund an, mit dem du etwas machen willst. Oder such ihn im Pfoten-Menü aus, dort siehst du auch, wie es jedem geht, und rufst ihn. Oben steht, was er gerade macht.'],
  ['Jeder für sich','Zustände, Tricks, Bindung und Klassen hat jeder Hund selbst. Münzen, Futter, Leckerli und Pokale gehören euch allen.'],
  ['Füttern','Ein voller Napf reicht für einen. Wer am meisten Hunger hat, kommt zuerst, dann füllst du nach.'],
  ['Baden und Bürsten','Tipp Wanne oder Pflegeschrank an und such aus, wer drankommt.'],
  ['Spaziergang','Einer kommt mit. Wer, suchst du über der Karte aus. Jeder hat seine eigene Pause und seine eigenen Freunde.'],
  ['Wettkampf','An der Haustür suchst du aus, wer antritt. Die Starts gelten für alle zusammen.'],
  ['Kuscheln','Setzt du dich in die Mitte vom Sofa, haben zwei neben dir Platz.']]];
export function hilfe({auf, mehrere=false}){ const huelle=$('hilfe'), karte=huelle.querySelector('.karte'), liste=$('hilfeliste'); let seit=0;
  /* immer nur ein Thema offen, sonst wird es ein langer Text */
  function baue(){ if(liste.childElementCount) return; liste.innerHTML=(mehrere?[...THEMEN.slice(0,4),MEHRERE,...THEMEN.slice(4)]:THEMEN).map(([s,t,p])=>`<details><summary><i>${s()}</i>${t}</summary><dl>${p.map(([w,x])=>`<dt>${w}</dt><dd>${x}</dd>`).join('')}</dl></details>`).join('');
    liste.addEventListener('toggle',e=>{ if(!e.target.open) return; for(const d of liste.children) if(d!==e.target) d.open=false; const a=e.target.getBoundingClientRect(), k=karte.getBoundingClientRect(); if(a.bottom>k.bottom-12||a.top<k.top+64) karte.scrollTop+=Math.min(a.bottom-k.bottom+12, a.top-k.top-64); },true); }
  const zu=()=>{ huelle.hidden=true; };
  $('hilfeknopf').addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); auf?.(); baue(); for(const d of liste.children) d.open=false; huelle.hidden=false; karte.scrollTop=0; seit=performance.now(); });      // preventDefault: sonst klappt derselbe Tipp den Spielstand auf
  huelle.addEventListener('click',e=>{ if(e.isTrusted&&performance.now()-seit<350) return; if(e.target===huelle||e.target.closest('[data-zu]')) zu(); });
  return {zu, get offen(){ return !huelle.hidden; }}; }
export {THEMEN};
