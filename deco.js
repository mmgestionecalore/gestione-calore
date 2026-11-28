(function(){
var P={
flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
rad:'<rect x="3" y="5" width="3" height="12" rx="1.3"/><rect x="8" y="5" width="3" height="12" rx="1.3"/><rect x="13" y="5" width="3" height="12" rx="1.3"/><rect x="18" y="5" width="3" height="12" rx="1.3"/><path d="M5 17v3M19 17v3M3 3h18"/>',
boiler:'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M12 9c.5 1.5 2.2 2.2 2.2 4a2.2 2.2 0 0 1-4.4 0c0-.9.4-1.6 1-2.2.2.6.5.9 1.2 1"/><path d="M6 7h12M9 21v1.5M15 21v1.5"/>',
thermo:'<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>',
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
euro:'<path d="M18 7a6 6 0 0 0-10.5 2.5M7.5 14.5A6 6 0 0 0 18 17M4 10h9M4 14h9"/>',
hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
up:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
zap:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
pin:'<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-6 3-6s2 3-1 5M14 12c4 0 6 1 6 3s-3 2-5-1M12 14c0 4-1 6-3 6s-2-3 1-5M10 12c-4 0-6-1-6-3s3-2 5 1"/>',
x:'<path d="M18 6L6 18M6 6l12 12"/>',
trash:'<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
print:'<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
pencil:'<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3M18 5l3 3"/>',
truck:'<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
route:'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
scale:'<path d="M12 3v18M5 21h14M5 7h14M5 7l-3 8a4 4 0 0 0 6 0zM19 7l-3 8a4 4 0 0 0 6 0z"/>',
build:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
repeat:'<path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/>',
ok:'<circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
compass:'<circle cx="12" cy="12" r="10"/><path d="M16.2 7.8l-2 6.3-6.4 2.1 2-6.3z"/>',
book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
chart:'<path d="M3 3v18h18"/><path d="M7 15v3M12 9v9M17 5v13"/>'
};
var R=[
['scheda tecnica','boiler'],['schede tecniche e confronto','gauge'],['attività correlate','check'],['ordini e manutenzione','wrench'],['segnalazioni','bell'],['scadenze','cal'],['programmazione','plan'],['documenti','folder'],
['modifica impianto','pencil'],['+ aggiungi','plus'],['nuovo –','flame'],['da fare + rapida','flame'],['+ rapida','zap'],['scarica scadenze','cal'],['esporta tutto','table'],
['budget dei contratti','coin'],['generatori a 15','flame'],['cosa è cambiato','hist'],['backup e calendario','down'],['contenuto','folder'],['tutti i contatti','users'],
['stampa','print'],['salva','save'],['annulla','x'],['chiudi','x'],['elimina','trash'],['cancella','trash'],['svuota','x'],['modifica','pencil'],['aggiungi','plus'],['nuovo','flame'],['+ nuovo','flame'],['importa','up'],['esporta','down'],['scarica','down'],
['entra','flame'],['inviami un link','mail'],['cambia email','mail'],['mostra elenco','list'],['mostra anche','check'],['nascondi','x'],
['schema per lotto','pipe'],['elenco impianti','rad'],['confronto potenze','gauge'],['lotto tlr','pipe'],['lotto 1','flame'],['lotto 2','flame'],['teleriscaldamento','pipe'],['tlr','pipe'],['autonomi','rad'],
['con criticità','alert'],['anomalie schemi','alert'],['con schema','doc'],['senza schema','doc'],['centrale rifatta','wrench'],['con acs','drop'],['legionella','drop'],['da verificare','alert'],['rischio idraulico','drop'],
['antincendio','shield'],['rilevanza politica','bell'],['da rinnovare','wrench'],['grandi (','boiler'],['monotubo','pipe'],['occupazioni abusive','alert'],['amianto','alert'],['lavori in corso','wrench'],['satelliti','pin'],['sfitti','alert'],
['pompe di calore','fan'],['superbonus','coin'],['da dismettere','alert'],['aperti di recente','hist'],
['cruscotto','gauge'],['elenco','list'],['tutti','list'],['attività tecnico','wrench'],['att. tecnico','wrench'],['extra-canone','coin'],['canone','coin'],['affidamento ponte','flame'],['contratto quadro','doc'],['primo triennio','cal'],['rinnovo','repeat'],
['totale con iva','euro'],['totale','euro'],['netto','euro'],['importo','euro'],['sal','chart'],['anno','cal'],['emissione','cal'],['riferimento','link'],['progressivo','list'],['rubrica','users'],
['attività','check'],['priorità','flag'],['stato','ok'],['scadenza','cal'],['data','cal'],['ricorrenza','repeat'],['impianto (indirizzo)','pin'],['impianto','boiler'],['fatto','ok'],['titolo','doc'],['categoria','tag'],['tag','tag'],
['trova indirizzo','search'],['calcola le posizioni','pin'],['calcola il giro','route'],['tutti i municipi','pin'],['municipio','pin'],
['consulente normativo','book'],['esercizio e orari','clock'],['contabilizzazione','gauge'],['appalti e contratti','doc'],['iva','euro'],['tubazioni','pipe'],['gas e sicurezza','shield'],['incentivi','zap'],
['corrispondenza','mail'],['linee guida','compass'],['norma tecnica','gauge'],['normativa europea','globe'],['normativa regionale','pin'],['normativa nazionale','scale'],['nota interna','doc'],['ordinanza','scale'],['piano','plan'],
['tutte','list'],['prassi fiscale','euro'],['prassi','doc'],['webinar','users'],['esecuzione e dec','wrench'],['contabilità e pagamenti','euro'],['revisione prezzi','repeat'],['digitalizzazione','zap'],['formazione','book'],['sicurezza cantieri','shield'],['sostenibilità','drop'],['leggi tutto','book'],['mostra testo integrale','doc'],['mostra altri','plus'],['riduci','x'],['quando','clock'],['chi','user'],['azione','zap'],['dove','pin'],['elemento','tag'],['tipo','tag'],['indirizzo','pin'],['lotto','flame'],['fornitore','truck'],['building manager','users'],['anni dei generatori','hist'],['potenza','zap'],['vie servite','pipe'],['chiavi per trovare','key'],['tipologia','boiler'],['sintesi','doc'],['note','doc'],
['email','mail'],['password','lock'],['telefono','phone'],['cellulare','phone'],['referente','user'],['ruolo','user'],['nome','user'],['cognome','user'],['società','build'],['ditta','build'],['descrizione','doc'],['costo','euro'],['periodo','cal']
];
var SEL='h2,h3,h4,button:not(#dlgX):not(#logout),summary,th,label,dt';
var TILE={'impianti':'boiler','scadenze aperte':'cal','attività aperte':'check','segnalazioni aperte':'bell'};
function norm(t){return t.toLowerCase().replace(/\s+/g,' ').trim()}
function pick(t){t=norm(t).replace(/^\d+\s*/,'').replace(/\s*\d+$/,'');if(!t||t.length>48)return null;
for(var i=0;i<R.length;i++){var r=R[i][0];if(t===r||(t.indexOf(r)===0&&!/[a-zà-ù]/.test(t.charAt(r.length)))||(r.length>5&&t.indexOf(r)>-1))return R[i][1];}return null}
function mk(k,big){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','dco');s.setAttribute('aria-hidden','true');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.9');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');var z=big===2?1.15:(big===3?.95:1);s.style.cssText='width:'+z+'em;height:'+z+'em;margin-right:.45em;vertical-align:-.2em;flex:none;'+(big===2?'color:#ff9a3c;':'opacity:.85;');s.innerHTML=P[k];return s}
var busy=false;
function run(){if(busy)return;busy=true;try{
var els=document.querySelectorAll(SEL);
for(var i=0;i<els.length;i++){var e=els[i];
if(e.querySelector(':scope > svg')||e.querySelector('svg.ic')||e.closest('#nav')||e.closest('header'))continue;
if(e.tagName==='LABEL'&&e.querySelector('input[type=checkbox],input[type=radio]'))continue;
var txt='';for(var c=e.firstChild;c;c=c.nextSibling){if(c.nodeType===3)txt+=c.textContent;else if(c.nodeType===1&&!/^(INPUT|SELECT|TEXTAREA|SVG)$/i.test(c.tagName)&&c.children.length===0)txt+=c.textContent;else break}
var k=pick(txt||e.textContent);if(!k)continue;
var tn=e.tagName;e.insertBefore(mk(k,/^H[234]$|^SUMMARY$/.test(tn)?2:(tn==='TH'||tn==='LABEL'||tn==='DT'?3:1)),e.firstChild);}
var l=document.querySelectorAll('div,span,small,p');
for(var j=0;j<l.length;j++){var d=l[j];if(d.children.length||d.querySelector('svg'))continue;var t=norm(d.textContent);if(TILE[t]&&!d.closest('#nav')&&!d.closest('header'))d.insertBefore(mk(TILE[t],3),d.firstChild)}
}catch(x){}busy=false}
var q=0;function sched(){if(q)return;q=requestAnimationFrame(function(){q=0;run()})}
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
run();
})();
