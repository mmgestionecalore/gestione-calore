(function(){
var P={
flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
rad:'<rect x="3" y="5" width="3" height="12" rx="1.3"/><rect x="8" y="5" width="3" height="12" rx="1.3"/><rect x="13" y="5" width="3" height="12" rx="1.3"/><rect x="18" y="5" width="3" height="12" rx="1.3"/><path d="M5 17v3M19 17v3M3 3h18"/>',
boiler:'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M12 9c.5 1.5 2.2 2.2 2.2 4a2.2 2.2 0 0 1-4.4 0c0-.9.4-1.6 1-2.2.2.6.5.9 1.2 1"/><path d="M6 7h12M9 21v1.5M15 21v1.5"/>',
drop:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
pipe:'<path d="M2 9h9a3 3 0 0 1 3 3 3 3 0 0 0 3 3h5"/><path d="M5 7v4M19 13v4"/>',
gauge:'<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 18a3 3 0 0 0 3-3c0-1.5-1.5-2.5-2-4-.5 1.5-1 2-2 2.5-.7.5-1 1.2-1 1.5a3 3 0 0 0 2 3z"/>',
bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
check:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
plan:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2A2.5 2.5 0 0 1 9.5 15M12 6v1.5M12 16.5V18"/>',
hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
up:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
zap:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
pin:'<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-6 3-6s2 3-1 5M14 12c4 0 6 1 6 3s-3 2-5-1M12 14c0 4-1 6-3 6s-2-3 1-5M10 12c-4 0-6-1-6-3s3-2 5 1"/>'
};
var R=[['scheda tecnica','boiler'],['attività correlate','check'],['ordini e manutenzione','wrench'],['segnalazioni','bell'],['scadenze','cal'],['programmazione','plan'],['documenti','folder'],['modifica impianto','wrench'],['da fare + rapida','flame'],['+ rapida','zap'],['scarica scadenze','cal'],['esporta tutto','table'],['budget dei contratti','coin'],['generatori a 15 anni','flame'],['cosa è cambiato','hist'],['backup e calendario','down'],['contenuto','folder'],['tutti i contatti','users'],['+ nuovo','flame'],['importa','up'],['esporta','down'],['schema per lotto','pipe'],['elenco impianti','rad'],['schede tecniche e confronto','gauge'],['confronto potenze','gauge'],['lotto tlr','pipe'],['lotto 1','flame'],['lotto 2','flame'],['teleriscaldamento','pipe'],['tlr','pipe'],['autonomi','rad'],['con criticità','alert'],['anomalie schemi','alert'],['con schema','doc'],['senza schema','doc'],['centrale rifatta','wrench'],['con acs','drop'],['legionella','drop'],['da verificare','alert'],['rischio idraulico','drop'],['antincendio','shield'],['rilevanza politica','bell'],['da rinnovare','wrench'],['grandi (','boiler'],['monotubo','pipe'],['occupazioni abusive','alert'],['amianto','alert'],['lavori in corso','wrench'],['satelliti','pin'],['sfitti','alert'],['pompe di calore','fan'],['superbonus','coin'],['da dismettere','alert'],['cruscotto','gauge'],['attività tecnico','wrench'],['canone','coin'],['extra-canone','coin'],['rubrica','users'],['municipio','pin'],['mostra anche le fatte','check']];
var SEL='h2,h3,h4,button:not(#dlgX):not(#logout),summary';
function pick(t){t=t.toLowerCase().replace(/\s+/g,' ').trim();if(!t||t.length>60)return null;for(var i=0;i<R.length;i++){if(t.indexOf(R[i][0])===0||(R[i][0].length>5&&t.indexOf(R[i][0])>-1))return R[i][1];}return null}
function mk(k,head){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','dco');s.setAttribute('aria-hidden','true');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.9');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');var big=head?1.15:1;s.style.cssText='width:'+big+'em;height:'+big+'em;margin-right:.45em;vertical-align:-.2em;flex:none;'+(head?'color:#ff9a3c;':'opacity:.9;');s.innerHTML=P[k];return s}
var busy=false;
function run(){if(busy)return;busy=true;try{var els=document.querySelectorAll(SEL);for(var i=0;i<els.length;i++){var e=els[i];if(e.querySelector(':scope > svg')||e.querySelector('svg.ic')||e.closest('#nav')||e.closest('header')||e.closest('.hero'))continue;var k=pick(e.textContent);if(!k)continue;var head=/^H[234]$|^SUMMARY$/.test(e.tagName);e.insertBefore(mk(k,head),e.firstChild);}}catch(x){}busy=false}
var q=0;function sched(){if(q)return;q=requestAnimationFrame(function(){q=0;run()})}
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
run();
})();
