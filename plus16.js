(function(){
var D=document;function $(i){return D.getElementById(i)}
function P(){return window.P13||{}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var st=D.createElement('style');
st.textContent='#p16ch{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#p16ch button{border:1px solid var(--bd);background:var(--card);color:var(--fg);border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;cursor:pointer}#p16ch button.on{background:var(--ac);color:var(--onbtn);border-color:var(--ac)}#p16ch b{opacity:.65;font-weight:600;margin-left:4px}'+
'.p16-d{border:1px solid var(--bd);border-radius:10px;margin:8px 0;background:var(--card)}.p16-d summary{cursor:pointer;padding:10px 12px;font-weight:700}.p16-d>div{padding:0 12px 10px}.p16-g{border-top:1px solid var(--bd);padding:8px 0;font-size:14px}.p16-g span{display:block;color:var(--mut);font-size:13px}'+
'#main tr[hidden]{display:none!important}#p16pr{display:none}@media print{body.p16-pr>*:not(#p16pr){display:none!important}body.p16-pr dialog{display:none!important}body.p16-pr #p16pr{display:block!important;color:#000;background:#fff;padding:12mm;font:13px/1.45 Arial,sans-serif}#p16pr h2{margin:0 0 4px}#p16pr h3{margin:16px 0 4px;border-bottom:1px solid #999}#p16pr .n{margin:6px 0;page-break-inside:avoid}#p16pr .m{color:#555;font-size:11px}}';
D.head.appendChild(st);
var ENTE='',ROLE='',SIG='',DBC=null,DBR=null,LOADING=false;
var RK=[['DEC',/\bDEC\b/],['RUP',/\bRUP\b/],['CSE / CSP',/\bCS[EP]\b/],['Direttore',/diret/i],['Ispettore',/ispettor/i],['Referente',/referent/i],['Manager',/manager/i],['Amministratore',/amministrat/i],['Procuratore',/procurator/i]];
function rkTest(name,s){var k=RK.filter(function(x){return x[0]===name})[0];return !!(k&&k[1].test(s||''))}
function load(){if(LOADING)return;LOADING=true;sb.from('contatti').select('ente,ruolo').limit(5000).then(function(r){var c={},q={};(r.data||[]).forEach(function(x){if(x.ente)c[x.ente]=(c[x.ente]||0)+1;RK.forEach(function(k){if(k[1].test(x.ruolo||''))q[k[0]]=(q[k[0]]||0)+1})});DBC=c;DBR=q;SIG='';elenco()})}
function elenco(){
 var m=$('main'),old=$('p16ch');
 var tw=m&&location.hash.indexOf('#contatti')===0?m.querySelector('.tw'):null;var t=tw&&tw.querySelector('table');
 if(!t){if(old)old.remove();return}
 var rows=[].slice.call(t.rows,1),cnt={};
 rows.forEach(function(r){var e=r.cells[2]?r.cells[2].textContent.trim():'';if(e)cnt[e]=(cnt[e]||0)+1});
 if(DBC)cnt=DBC;else load();
 var tot=Object.keys(cnt).reduce(function(s,k){return s+cnt[k]},0);
 var keys=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]});
 var rc=DBR||{};var rk=RK.filter(function(k){return rc[k[0]]});
 var sig=keys.join('|')+'#'+rk.map(function(k){return k[0]+rc[k[0]]}).join('|');
 if(!old||old.nextElementSibling!==tw||sig!==SIG){
  SIG=sig;if(old)old.remove();
  var c=D.createElement('div');c.id='p16ch';
  var h='<button data-p16c="" class="'+(ENTE?'':'on')+'">Tutti<b>'+(DBC?tot:rows.length)+'</b></button>'+keys.slice(0,14).map(function(k){return '<button data-p16c="'+esc(k)+'" class="'+(k===ENTE?'on':'')+'">'+esc(k)+'<b>'+cnt[k]+'</b></button>'}).join('');
  if(rk.length)h+='<div style="flex-basis:100%;height:0"></div><span class="muted" style="align-self:center;font-size:13px">Ruolo:</span>'+rk.map(function(k){return '<button data-p16r="'+esc(k[0])+'" class="'+(k[0]===ROLE?'on':'')+'">'+esc(k[0])+'<b>'+rc[k[0]]+'</b></button>'}).join('');
  c.innerHTML=h;tw.parentNode.insertBefore(c,tw);
 }
 if(ENTE||ROLE){var mb=[].slice.call(m.querySelectorAll('button')).filter(function(b){return /^Mostra altri/.test(b.textContent.trim())})[0];if(mb)mb.click()}
 rows.forEach(function(r){var e=r.cells[2]?r.cells[2].textContent.trim():'';var ru=r.cells[1]?r.cells[1].textContent:'';var h=(ENTE&&e!==ENTE)||(ROLE&&!rkTest(ROLE,ru));if(r.hidden!==!!h)r.hidden=!!h});
 var fb=m.querySelector('.chips.fb');if(fb&&!$('p16q')){var b=D.createElement('button');b.id='p16q';b.className='chip';b.textContent='Qualità rubrica';fb.appendChild(b)}
 if(fb&&!$('p16ex')){var b2=D.createElement('button');b2.id='p16ex';b2.className='chip';b2.textContent='Esporta CSV';fb.appendChild(b2)}
}
function csv(){
 var q=sb.from('contatti').select('nome,ruolo,ente,email,telefono,note').order('nome').limit(5000);if(ENTE)q=q.eq('ente',ENTE);
 q.then(function(r){var L=(r.data||[]).filter(function(x){return !ROLE||rkTest(ROLE,x.ruolo)});
  if(!L.length){P().toast&&P().toast('Nessun contatto da esportare');return}
  var f=function(v){var t=String(v==null?'':v);if(/^(=|@|[+\-]\s*[A-Za-z(])/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""').replace(/\r?\n/g,' ')+'"'};
  var s='Nome;Ruolo;Ente;Email;Telefono;Note\r\n'+L.map(function(x){return [x.nome,x.ruolo,x.ente,x.email,x.telefono,x.note].map(f).join(';')}).join('\r\n');
  var bl=new Blob(['\ufeff'+s],{type:'text/csv;charset=utf-8'});var a=D.createElement('a');a.href=URL.createObjectURL(bl);
  a.download='contatti'+(ENTE?'-'+ENTE.replace(/[^A-Za-z0-9]+/g,'_'):'')+(ROLE?'-'+ROLE.replace(/[^A-Za-z0-9]+/g,'_'):'')+'.csv';D.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
  P().toast&&P().toast(L.length+' contatti esportati');
 });
}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-zàèéìòù ]/g,' ').split(/\s+/).filter(Boolean).sort().join(' ')}
function tel(s){var d=String(s||'').replace(/\D/g,'');d=d.replace(/^0039/,'').replace(/^39(?=\d{8,})/,'');return d.length>=6?d:''}
function gruppi(list,fk){var g={};list.forEach(function(x){var k=fk(x);if(k){(g[k]=g[k]||[]).push(x)}});return Object.keys(g).map(function(k){return g[k]}).filter(function(a){return a.length>1})}
function riga(x){return esc(x.nome||'(senza nome)')+' <span>'+esc([x.ente,x.ruolo,x.telefono,x.email].filter(Boolean).join(' · '))+'</span>'}
var QL=[];
function btn(a,t){return '<button type="button" '+a+' style="margin-top:6px">'+t+'</button>'}
function qualita(){
 var o=P().apri&&P().apri('<h3>Qualità rubrica</h3><p class="muted">Controllo in corso…</p>',true);if(!o)return;
 sb.from('contatti').select('id,nome,ruolo,ente,email,telefono,note').limit(3000).then(function(r){
  var L=r.data||[];QL=L;var gt=gruppi(L,function(x){return tel(x.telefono)});
  var gn=gruppi(L,function(x){var n=norm(x.nome);return n.length>=5?n:''});
  var inc=L.filter(function(x){return !(x.telefono&&String(x.telefono).trim())&&!(x.email&&String(x.email).trim())});
  var blocco=function(gs){return gs.length?gs.map(function(a){return '<div class="p16-g">'+a.map(riga).join('')+btn('data-p16m="'+a.map(function(x){return x.id}).join(',')+'"','Unisci')+'</div>'}).join(''):'<p class="muted">Nessuno trovato.</p>'};
  var h='<h3>Qualità rubrica</h3><p class="muted">'+L.length+' contatti controllati.</p>'+
   '<details class="p16-d" open><summary>Stesso telefono ('+gt.length+')</summary><div>'+blocco(gt)+'</div></details>'+
   '<details class="p16-d"><summary>Stesso nome ('+gn.length+')</summary><div>'+blocco(gn)+'</div></details>'+
   '<details class="p16-d" '+(inc.length?'open':'')+'><summary>Senza telefono né mail ('+inc.length+')</summary><div>'+(inc.length?inc.slice(0,200).map(function(x){return '<div class="p16-g">'+riga(x)+btn('data-p16e="'+x.id+'"','Completa')+'</div>'}).join(''):'<p class="muted">Nessuno.</p>')+(inc.length>200?'<p class="muted">… e altri '+(inc.length-200)+'</p>':'')+'</div></details>'+
   '<p style="text-align:right"><button data-p13x="1">Chiudi</button></p>';
  var pn=$('p13ov')&&$('p13ov').querySelector('.p13-pn');if(pn)pn.innerHTML=h;
 });
}
function completa(id){
 var x=QL.filter(function(c){return c.id===id})[0];var pn=$('p13ov')&&$('p13ov').querySelector('.p13-pn');if(!x||!pn)return;
 pn.innerHTML='<h3>Completa contatto</h3><p><b>'+esc(x.nome||'(senza nome)')+'</b><br><span class="muted">'+esc([x.ente,x.ruolo].filter(Boolean).join(' · '))+'</span></p>'+
  '<label>Telefono<br><input id="p16t" type="tel" style="width:100%;box-sizing:border-box" value="'+esc(x.telefono||'')+'"></label><br><br>'+
  '<label>Email<br><input id="p16e2" type="email" style="width:100%;box-sizing:border-box" value="'+esc(x.email||'')+'"></label>'+
  '<p style="text-align:right"><button type="button" id="p16no">Indietro</button> <button type="button" id="p16sv" data-id="'+esc(id)+'">Salva</button></p>';
}
function salvaC(id){
 var t=($('p16t').value||'').trim(),e=($('p16e2').value||'').trim();
 if(!t&&!e){P().toast&&P().toast('Inserisci almeno telefono o email');return}
 sb.from('contatti').update({telefono:t||null,email:e||null}).eq('id',id).then(function(r){
  if(r.error){P().toast&&P().toast('Non salvato: '+r.error.message);return}
  P().toast&&P().toast('Contatto aggiornato');DBC=null;qualita();
 });
}
function unisci(ids,bt){
 if(!bt.dataset.ok){bt.dataset.ok='1';bt.textContent='Conferma: unisci ed elimina i doppi';return}
 var A=ids.map(function(i){return QL.filter(function(c){return c.id===i})[0]}).filter(Boolean);if(A.length<2)return;
 var fill=function(x){return ['nome','ruolo','ente','email','telefono','note'].filter(function(f){return x[f]&&String(x[f]).trim()}).length};
 A.sort(function(a,b){return fill(b)-fill(a)});var keep=A[0],oth=A.slice(1),up={};
 ['nome','ruolo','ente','email','telefono','note'].forEach(function(f){if(!(keep[f]&&String(keep[f]).trim())){var s=oth.filter(function(x){return x[f]&&String(x[f]).trim()})[0];if(s)up[f]=s[f]}});
 var oid=oth.map(function(x){return x.id});
 var p1=Object.keys(up).length?sb.from('contatti').update(up).eq('id',keep.id):Promise.resolve({});
 p1.then(function(){return sb.from('contatti_impianto').delete().in('contatto_id',oid)}).then(function(){return sb.from('contatti').delete().in('id',oid)}).then(function(r){
  if(r&&r.error){P().toast&&P().toast('Errore: '+r.error.message);return}
  P().toast&&P().toast('Contatti uniti');DBC=null;qualita();
 });
}
function pdfNote(imp){
 var q=sb.from('note_impianto').select('impianto,testo,autore,creato,fissata').order('impianto').order('creato');if(imp)q=q.eq('impianto',imp);
 q.then(function(r){
  var L=r.data||[];if(!L.length){P().toast&&P().toast('Nessuna nota da stampare');return}
  L.sort(function(a,b){return a.impianto<b.impianto?-1:a.impianto>b.impianto?1:(b.fissata?1:0)-(a.fissata?1:0)});
  var old=$('p16pr');if(old)old.remove();
  var p=D.createElement('div');p.id='p16pr';
  var h='<h2>'+(imp?'Note · '+esc(imp):'Note di tutti gli impianti')+'</h2><div class="m">Gestione Calore · '+new Date().toLocaleDateString('it-IT')+' · '+L.length+' note</div>';
  var cur=null;L.forEach(function(n){if(!imp&&n.impianto!==cur){cur=n.impianto;h+='<h3>'+esc(cur)+'</h3>'}
   h+='<div class="n">'+(n.fissata?'★ ':'')+esc(n.testo).replace(/\n/g,'<br>')+'<div class="m">'+esc(String(n.autore||'').split('@')[0])+' · '+new Date(n.creato).toLocaleDateString('it-IT')+'</div></div>'});
  p.innerHTML=h;D.body.appendChild(p);D.body.classList.add('p16-pr');
  var fine=function(){D.body.classList.remove('p16-pr');window.removeEventListener('afterprint',fine)};
  window.addEventListener('afterprint',fine);setTimeout(function(){window.print()},150);
 });
}
function bottoni(){
 var A=P();var nome=A.nome&&A.nome();
 if(nome&&!D.querySelector('.p16-np')){
  var row=null;var b=$('p10b');
  if(b&&b.querySelector('h3')&&$('p10pr'))row=$('p10pr').parentNode;
  else if($('p11pr'))row=$('p11pr').parentNode;
  if(row){var x=D.createElement('button');x.className='p16-np';x.type='button';x.textContent='Note PDF';x.dataset.n=nome;row.appendChild(x)}
 }
 var sb2=D.querySelector('#p13sal .p13-b');if(sb2&&!$('p16na')){var y=D.createElement('button');y.id='p16na';y.type='button';y.textContent='Tutte le note PDF';sb2.appendChild(y)}
}
D.addEventListener('click',function(e){
 var t=e.target,x;
 if((x=t.closest&&t.closest('[data-p16c]'))){ENTE=x.dataset.p16c;SIG='';elenco();return}
 if(t.closest&&t.closest('#p16q')){qualita();return}
 if((x=t.closest&&t.closest('[data-p16r]'))){ROLE=ROLE===x.dataset.p16r?'':x.dataset.p16r;SIG='';elenco();return}
 if(t.closest&&t.closest('#p16ex')){csv();return}
 if((x=t.closest&&t.closest('[data-p16e]'))){completa(x.dataset.p16e);return}
 if(t.closest&&t.closest('#p16no')){qualita();return}
 if((x=t.closest&&t.closest('#p16sv'))){salvaC(x.dataset.id);return}
 if((x=t.closest&&t.closest('[data-p16m]'))){unisci(x.dataset.p16m.split(','),x);return}
 if((x=t.closest&&t.closest('.p16-np'))){e.preventDefault();pdfNote(x.dataset.n);return}
 if(t.closest&&t.closest('#p16na')){pdfNote('');return}
},true);
var tm=null;function passo(){elenco();bottoni()}
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(passo,250)}).observe(D.body,{childList:true,subtree:true});
setTimeout(passo,800);
})();
