(function(){
'use strict';
var D=document;
function $(i){return D.getElementById(i)}
function P(){return window.P13}
function esc(s){return P().esc(s)}
var CNT={},RES=null,tq=null,last='',started=false;
function appVis(){var a=$('app');return !!(a&&a.offsetParent!==null)}

var st=D.createElement('style');
st.textContent='.p14-nv{display:inline-flex;align-items:center;gap:6px}.p14-nv svg{flex:none}';
D.head.appendChild(st);

/* conteggi per i badge */
function loadCnt(){
 if(typeof sb==='undefined'||D.hidden||!appVis())return;
 Promise.all([
  sb.from('note_impianto').select('impianto').limit(3000),
  sb.from('promemoria_impianto').select('impianto').eq('fatto',false).limit(3000)
 ]).then(function(a){
  var c={};
  (a[0].data||[]).forEach(function(x){if(x.impianto){(c[x.impianto]=c[x.impianto]||{n:0,p:0}).n++}});
  (a[1].data||[]).forEach(function(x){if(x.impianto){(c[x.impianto]=c[x.impianto]||{n:0,p:0}).p++}});
  CNT=c;badges();
 }).catch(function(){});
}
function badges(){
 var rs=D.querySelectorAll('.p10-r[data-t="0"]');
 for(var i=0;i<rs.length;i++){
  var r=rs[i],b=r.firstElementChild;if(!b)continue;
  var nm=b.textContent.replace(/\s+/g,' ').trim();
  var ex=r.querySelector('.p14-b');
  if(ex&&ex.dataset.nm)nm=ex.dataset.nm;
  var c=CNT[nm],tx='';
  if(c){var a=[];if(c.n)a.push(c.n+(c.n>1?' note':' nota'));if(c.p)a.push(c.p+(c.p>1?' promemoria':' promemoria'));tx=a.join(' · ')}
  if(!tx){if(ex)ex.remove();continue}
  if(ex){if(ex.textContent!==tx)ex.textContent=tx;continue}
  var s=D.createElement('span');s.className='p14-b';s.dataset.nm=nm;s.textContent=tx;b.appendChild(s);
 }
}

/* ricerca dentro note e promemoria */
D.addEventListener('input',function(e){
 if(e.target&&e.target.id==='p10q'){clearTimeout(tq);var q=e.target.value.trim();tq=setTimeout(function(){cerca(q)},450)}
},true);
function cerca(q){
 if(q.length<2||typeof sb==='undefined'){RES=null;mostra();return}
 var like='%'+q.replace(/[%_,()]/g,' ')+'%';
 Promise.all([
  sb.from('note_impianto').select('*').ilike('testo',like).order('creato',{ascending:false}).limit(15),
  sb.from('promemoria_impianto').select('*').ilike('testo',like).order('data',{ascending:false}).limit(15)
 ]).then(function(a){
  var rows=(a[0].data||[]).map(function(x){return {t:'Nota',imp:x.impianto,d:x.creato,tx:x.testo,au:x.autore}})
   .concat((a[1].data||[]).map(function(x){return {t:x.fatto?'Promemoria (fatto)':'Promemoria',imp:x.impianto,d:x.data,tx:x.testo}}));
  RES={q:q,rows:rows};mostra();
 }).catch(function(){});
}
function mostra(){
 var b=$('p10b'),q=$('p10q'),ex=$('p14r');
 if(!b||!q||b.querySelector('h3')){if(ex)ex.remove();return}
 var qq=q.value.trim();
 if(!RES||RES.q!==qq||!RES.rows.length){if(ex)ex.remove();return}
 if(ex&&ex.dataset.q===qq)return;
 if(ex)ex.remove();
 var w=D.createElement('div');w.id='p14r';w.dataset.q=qq;
 w.innerHTML='<div class="p10-g" data-p13="1">Note e promemoria ('+RES.rows.length+')</div><ul class="p8-l">'+RES.rows.map(function(r){
  var tx=r.tx.length>90?r.tx.slice(0,90)+'…':r.tx;
  return '<li class="p14-nr"'+(r.imp?' data-imp="'+esc(r.imp)+'"':'')+'><span class="p8-d">'+P().fmt(r.d)+'</span><span><b>'+esc(r.imp||'Generale')+'</b> · '+r.t+(r.au?' di '+esc(P().nomeU(r.au)):'')+': '+esc(tx)+'</span></li>';
 }).join('')+'</ul>';
 b.appendChild(w);
}
function apriImp(n){
 var q=$('p10q');if(!q)return;
 q.value=n;q.dispatchEvent(new Event('input'));
 var t=0,iv=setInterval(function(){
  var r=[].slice.call(D.querySelectorAll('.p10-r[data-t="0"]')).filter(function(e){return e.textContent.toLowerCase().indexOf(n.toLowerCase())>-1})[0];
  if(r){clearInterval(iv);r.click()}else if(++t>30)clearInterval(iv);
 },300);
}

/* copia scheda */
function testo(){
 var A=P(),c=A.cap(),n=A.nome(),L=[];
 if(c){
  L.push(c.n);
  c.kv.forEach(function(k){L.push(k[0]+': '+k[1])});
  c.sec.forEach(function(s){if(!s[1])return;L.push('');L.push(s[0]+' ('+s[1]+')');s[2].slice(0,5).forEach(function(r){L.push('- '+r)})});
 }else{
  L.push(n);
  var dl=D.querySelector('#dlg dl.kv');
  if(dl)[].forEach.call(dl.querySelectorAll('dt'),function(dt){var dd=dt.nextElementSibling;if(dd)L.push(dt.textContent.trim()+': '+dd.textContent.trim().replace(/\s+/g,' '))});
  var f=D.querySelectorAll('#p11f .f');
  if(f.length){L.push('');L.push('Forniture');[].forEach.call(f,function(x){L.push('- '+x.textContent.trim().replace(/\s+/g,' '))})}
 }
 var ns=D.querySelectorAll('#p13nl .p13-n');
 if(ns.length){L.push('');L.push('Note');[].forEach.call(ns,function(x){L.push('- '+x.textContent.trim().replace(/\s+/g,' '))})}
 var pm=A.PM().filter(function(p){return p.impianto===n});
 if(pm.length){L.push('');L.push('Promemoria');pm.forEach(function(p){L.push('- '+A.fmt(p.data)+': '+p.testo)})}
 L.push('');L.push('Da Gestione Calore, '+new Date().toLocaleDateString('it-IT'));
 return L.join('\n');
}
function copia(){
 var A=P(),t=testo();
 function ok(){A.toast('Scheda copiata')}
 function fb(){
  var ta=D.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0;top:0';
  var dl=$('dlg');(dl&&dl.open?dl:D.body).appendChild(ta);ta.select();
  try{D.execCommand('copy');ok()}catch(e){A.toast('Copia non riuscita')}
  ta.remove();
 }
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
}
function bottoni(){
 var p=null,b=$('p10b');
 if(b&&b.querySelector('h3'))p=b.querySelector('p');
 else{var pr=$('p11pr');if(pr)p=pr.parentElement}
 if(!p||p.querySelector('.p14-cp'))return;
 var x=D.createElement('button');x.className='ghost mini p14-cp';x.textContent='Copia';p.appendChild(x);
}

/* Le mie cose */
function recenti(){try{return JSON.parse(localStorage.getItem('p14_rec')||'[]')}catch(e){return []}}
function salvaRec(n){var l=recenti().filter(function(x){return x!==n});l.unshift(n);try{localStorage.setItem('p14_rec',JSON.stringify(l.slice(0,8)))}catch(e){}}
function lnk(n){return '<a class="chip" href="#impianti/'+encodeURIComponent(n)+'">'+esc(n)+'</a>'}
function pagina(){
 var A=P();
 Promise.all([
  sb.from('preferiti').select('impianto').order('creato',{ascending:false}),
  sb.from('note_impianto').select('*').order('creato',{ascending:false}).limit(10)
 ]).then(function(a){
  var pf=(a[0].data||[]).map(function(x){return x.impianto}),nt=a[1].data||[],pm=A.PM(),rc=recenti();
  var vuoto=function(t){return '<div style="color:var(--mut)">'+t+'</div>'};
  var h='<h3>Le mie cose</h3>';
  h+='<h4>Preferiti</h4>'+(pf.length?pf.map(lnk).join(' '):vuoto('Nessun preferito.'));
  h+='<h4>Promemoria ('+pm.length+')</h4>'+(pm.length?pm.map(function(p){return '<div class="p13-r"><span class="p13-d">'+A.fmt(p.data)+'</span><span class="p13-t">'+esc(p.testo)+(p.impianto?' · '+lnk(p.impianto):'')+'</span><button class="ghost mini" data-pd="'+p.id+'">✓</button></div>'}).join(''):vuoto('Nessun promemoria.'));
  h+='<h4>Note recenti</h4>'+(nt.length?nt.map(function(x){return '<div class="p13-n"><small>'+esc(A.nomeU(x.autore))+' · '+A.fmtF(x.creato)+' · '+lnk(x.impianto)+'</small><div>'+esc(x.testo)+'</div></div>'}).join(''):vuoto('Nessuna nota.'));
  h+='<h4>Ultimi impianti visti</h4>'+(rc.length?rc.map(lnk).join(' '):vuoto('Ancora nessuno su questo dispositivo.'));
  h+='<div class="p13-act"><button class="ghost" data-p13x>Chiudi</button></div>';
  A.apri(h,true);
 });
}
function nav(){
 var n=D.querySelector('nav');if(!n||$('p14nv')||!n.lastElementChild)return;
 var b=D.createElement('button');b.id='p14nv';b.type='button';b.className=n.lastElementChild.className+' p14-nv';
 b.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>Le mie cose';
 n.appendChild(b);
}

/* eventi */
D.addEventListener('click',function(e){
 var t=e.target;if(!t.closest||!P())return;
 if(t.closest('#p14nv')){e.preventDefault();e.stopPropagation();pagina();return}
 if(t.closest('#p14mc')){pagina();return}
 if(t.closest('.p14-cp')){copia();return}
 var r=t.closest('.p14-nr[data-imp]');if(r){apriImp(r.dataset.imp);return}
 if(t.closest('#p13ov a'))setTimeout(function(){P().chiudi()},0);
 if(t.closest('[data-pd],[data-pdel],[data-nd],#p13s,#p13na,#p13cy,#p13un'))setTimeout(loadCnt,3000);
},true);

var tm=null;
function passo(){
 if(!P())return;
 if(!started&&appVis()){started=true;loadCnt();setInterval(loadCnt,60000);D.addEventListener('visibilitychange',function(){if(!D.hidden)loadCnt()})}
 badges();bottoni();mostra();nav();
 if(!$('p13ov')){var n=P().nome();if(n&&n!==last){last=n;salvaRec(n)}if(!n)last=''}
}
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(passo,200)}).observe(D.body,{childList:true,subtree:true});
passo();
})();
