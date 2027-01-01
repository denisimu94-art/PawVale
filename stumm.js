// Ein Schalter für jeden Ton im Spiel (Nisi, 1.1.): Radio, Wettkampf, Hund und alles, was noch kommt. Der Knopf (#tonknopf) ist zu Hause, beim Wettkampf und draußen an derselben Stelle.
// Läuft schon vor spiel.js (radioton.js holt es), darum nichts aus three. Wer Ton macht, geht über ausgang(ac) statt ac.destination, sonst hört ihn der Schalter nicht.
const MERKE='pawvale_ton', regler=new Map(); let still=false; try{ still=localStorage.getItem(MERKE)==='aus'; }catch{}

export function ausgang(ac){ let g=regler.get(ac); if(!g){ g=ac.createGain(); g.gain.value=still?0:1; g.connect(ac.destination); regler.set(ac,g); } return g; }

const knopf=document.getElementById('tonknopf');
function zeig(){ knopf?.setAttribute('aria-pressed',still); knopf?.setAttribute('aria-label',still?'Ton einschalten':'Ton ausschalten'); }
/* weich in gut 0,1 s, damit es nicht knackt */
export function stumm(ja=!still){ if(ja===still) return; still=ja; try{ localStorage.setItem(MERKE,still?'aus':'an'); }catch{} zeig();
  for(const [ac,g] of regler){ g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(still?0:1,ac.currentTime,0.03); } }
export const istStumm=()=>still, reglerStand=()=>[...regler.values()].map(g=>g.gain.value);      // zweites für die Tests
knopf?.addEventListener('click',()=>stumm()); zeig();
