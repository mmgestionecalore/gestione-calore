(function(){
'use strict';
var D=document;
function $(i){return D.getElementById(i)}
function P(){return window.P13}
function esc(s){return P().esc(s)}
function appVis(){var a=$('app');return !!(a&&a.offsetParent!==null)}
function iso(d){var m=d.getMonth()+1,g=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(g<10?'0':'')+g}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return iso(d)}

var css='.p15-nc a{color:var(--ac)}' +
'.p15-mv{position:absolute;top:6px;right:6px;display:flex;gap:4px;z-index:3}.p15-mv button{min-width:38px;min-height:38px;border-radius:8px;border:1px solid var(--bd);background:var(--card);color:var(--fg);font:inherit}' +
'#p15ct .p10-g{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;margin-top:12px}#p15ct .p10-g:after{content:"▾";color:var(--mut);transition:transform .15s}#p15ct .p10-g.p13-c:after{transform:rotate(-90deg)}#p15ct .p10-g.p13-c + *{display:none}' +
'.p15-c{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--bd);flex-wrap:wrap}.p15-c .p15-i{flex:1;min-width:150px}.p15-c small{display:block;color:var(--mut)}' +
'.p15-a{display:inline-block;padding:8px 12px;border:1px solid var(--bd);border-radius:10px;text-decoration:none;color:var(--fg);background:var(--card)}' +
'.p15-cl{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}.p15-op{cursor:pointer}' +
'.p15-pz{display:flex;flex-direction:column;gap:8px;margin:10px 0}.p15-pz button{width:100%}' +
'.p15-ch{display:flex;flex-wrap:wrap;gap:6px}.p13-pn .p13-on{background:var(--hov);border-color:var(--ac)}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* Ricorda dove ero (6) */
var restored=false;
addEventListener('hashchange',function(){try{localStorage.setItem('p15_h',location.hash)}catch(e){}});
function ripristina(){
 if(restored||!appVis())return;restored=true;
 var s='';try{s=localStorage.getItem('p15_h')||''}catch(e){}
 var c=location.hash;
 if((c===''||c==='#'||c==='#oggi')&&s&&s!=='#oggi'&&s.length>1&&s.indexOf('/')<0)location.hash=s;
}

/* Note: fissa e modifica (1, 3) */
function noteCtl(){
 var A=P(),NT=A.NOTE(),me=A.ME();
 [].forEach.call(D.querySelectorAll('.p13-n[data-id]'),function(r){
  if(r.querySelector('.p15-nc'))return;
  var n=NT[r.dataset.id];if(!n||n.autore!==me)return;
  var s=D.createElement('span');s.className='p15-nc';
  s.innerHTML=' · <a href="#" data-nf="'+n.id+'">'+(n.fissata?'stacca':'fissa')+'</a> · <a href="#" data-ne="'+n.id+'">modifica</a>';
  var sm=r.querySelector('small');if(sm)sm.appendChild(s);
 });
}
function nomeNote(){var w=$('p13nt');return w?w.dataset.n:''}
function fissa(id){
 var A=P(),n=A.NOTE()[id];if(!n)return;var nn=nomeNote();
 sb.from('note_impianto').update({fissata:!n.fissata}).eq('id',id).then(function(){if(nn)A.caricaNote(nn)});
}
function modificaNota(id){
 var A=P(),n=A.NOTE()[id];if(!n)return;
 A.apri('<h3>Modifica nota</h3><textarea id="p15t" rows="4" maxlength="600">'+esc(n.testo)+'</textarea><div class="p13-err" id="p15e"></div><div class="p13-act"><button class="ghost" data-p13x>Annulla</button><button class="p13-pri" id="p15ns" data-id="'+id+'" data-n="'+esc(nomeNote())+'">Salva</button></div>');
}
function salvaNota(b){
 var t=$('p15t').value.trim();if(!t){$('p15e').textContent='Il testo non può essere vuoto.';return}
 b.disabled=true;var nn=b.dataset.n;
 sb.from('note_impianto').update({testo:t}).eq('id',b.dataset.id).then(function(r){
  if(r.error){$('p15e').textContent='Errore: '+r.error.message;b.disabled=false;return}
  P().chiudi();if(nn)P().caricaNote(nn);P().toast('Nota modificata');
 });
}

/* Promemoria: modifica e rimanda (1, 2) */
function findPM(id){return P().PM().filter(function(p){return String(p.id)===String(id)})[0]}
function pmCtl(){
 [].forEach.call(D.querySelectorAll('[data-pd]'),function(b){
  if(b.dataset.p15)return;b.dataset.p15='1';
  var e=D.createElement('button');e.className='ghost mini';e.dataset.pe=b.dataset.pd;e.title='Modifica';e.textContent='✎';
  var z=D.createElement('button');z.className='ghost mini';z.dataset.pz=b.dataset.pd;z.title='Rimanda';z.textContent='⏱';
  b.parentNode.insertBefore(e,b);b.parentNode.insertBefore(z,b);
 });
}
function modificaPm(id){
 var p=findPM(id);if(!p)return;
 P().apri('<h3>Modifica promemoria</h3><label>Data</label><input type="date" id="p15d" value="'+p.data+'"><label>Cosa ricordare</label><textarea id="p15t" rows="3" maxlength="300">'+esc(p.testo)+'</textarea><div class="p13-err" id="p15e"></div><div class="p13-act"><button class="ghost" data-p13x>Annulla</button><button class="p13-pri" id="p15ps" data-id="'+id+'">Salva</button></div>');
}
function salvaPm(b){
 var d=$('p15d').value,t=$('p15t').value.trim();
 if(!d||!t){$('p15e').textContent='Inserisci data e testo.';return}
 b.disabled=true;
 sb.from('promemoria_impianto').update({data:d,testo:t}).eq('id',b.dataset.id).then(function(r){
  if(r.error){$('p15e').textContent='Errore: '+r.error.message;b.disabled=false;return}
  P().chiudi();P().carica();P().toast('Promemoria modificato');
 });
}
function rimanda(id){
 var p=findPM(id);if(!p)return;
 function bt(l,n){return '<button class="p13-pri" data-pzd="'+addDays(n)+'" data-id="'+id+'">'+l+'</button>'}
 P().apri('<h3>Rimanda</h3><p style="color:var(--mut);margin:0">'+esc(p.testo)+'</p><div class="p15-pz">'+bt('Domani',1)+bt('Tra una settimana',7)+bt('Tra un mese',30)+'</div><label>Oppure scegli una data</label><input type="date" id="p15d" value="'+p.data+'"><div class="p13-act"><button class="ghost" data-p13x>Annulla</button><button class="p13-pri" data-pzd="" data-id="'+id+'" id="p15zs">Salva data</button></div>');
}
function applicaPz(id,nuova){
 var p=findPM(id);if(!p||!nuova)return;var vecchia=p.data;
 sb.from('promemoria_impianto').update({data:nuova}).eq('id',id).then(function(){
  P().chiudi();P().carica();
  P().toast('Rimandato al '+P().fmt(nuova),function(){sb.from('promemoria_impianto').update({data:vecchia}).eq('id',id).then(P().carica)});
 });
}

/* Schede compatte su telefono (7) */
function clamp(){
 if(innerWidth>480)return;
 ['#p10b .p10-kv > span:nth-child(even)','#dlg dl.kv dd'].forEach(function(s){
  [].forEach.call(D.querySelectorAll(s),function(e){
   if(e.dataset.p15c)return;e.dataset.p15c='1';
   if(e.textContent.length>110)e.classList.add('p15-cl');
  });
 });
}

/* Colore per fornitore (9) */
function colori(){
 [].forEach.call(D.querySelectorAll('.p10-r[data-t="0"]'),function(r){
  if(r.dataset.p15)return;
  var m=r.children[1];if(!m)return;
  var f=(m.textContent.split('·')[1]||'').trim();if(!f)return;
  r.dataset.p15=f;
  var h=0;for(var i=0;i<f.length;i++)h=(h*31+f.charCodeAt(i))%360;
  r.style.borderLeft='4px solid hsl('+h+',55%,50%)';
 });
}

/* Chiama o scrivi (5) */
function ctxC(){
 var b=$('p10b');if(b&&b.querySelector('h3'))return {c:b,n:P().nome()};
 var dl=$('dlg'),f=$('p11f');
 if(dl&&dl.open&&f){var n=P().nome();if(n)return {c:f,n:n}}
 return null;
}
function san(s){return String(s).replace(/[,()%*]/g,' ').trim()}
function contatti(){
 var X=ctxC();if(!X||typeof sb==='undefined')return;
 var ex=$('p15ct');
 if(ex&&ex.dataset.n===X.n&&ex.parentNode===X.c)return;
 if(ex)ex.remove();
 var w=D.createElement('div');w.id='p15ct';w.dataset.n=X.n;w.style.display='none';
 var nt=$('p13nt');
 if(nt&&nt.parentNode===X.c)X.c.insertBefore(w,nt);else X.c.appendChild(w);
 sb.from('impianti').select('fornitore,building_manager').eq('indirizzo',X.n).limit(1).then(function(r){
  var i=(r.data||[])[0];if(!i)return;
  var cond=[];
  var f=san(i.fornitore||'');if(f.length>=3)cond.push('ente.ilike.%'+f+'%');
  var bm=san(String(i.building_manager||'').split(/[;\/]/)[0]);if(bm.length>=4)cond.push('nome.ilike.%'+bm+'%');
  if(!cond.length)return;
  sb.from('contatti').select('nome,ruolo,ente,email,telefono').or(cond.join(',')).limit(8).then(function(q){
   var l=q.data||[];var cur=$('p15ct');if(!l.length||!cur||cur.dataset.n!==X.n)return;
   cur.innerHTML='<div class="p10-g" data-p13="1">Contatti ('+l.length+')</div><div>'+l.map(function(c){
    var tel=String(c.telefono||'').split(/[;\/,]/)[0].replace(/[^\d+]/g,'');
    var em=String(c.email||'').split(/[;,\s]/)[0];
    return '<div class="p15-c"><div class="p15-i"><b>'+esc(c.nome||'')+'</b><small>'+esc([c.ruolo,c.ente].filter(Boolean).join(' · '))+'</small></div>'+
     (tel?'<a class="p15-a" href="tel:'+esc(tel)+'">Chiama</a>':'')+(em&&em.indexOf('@')>0?'<a class="p15-a" href="mailto:'+esc(em)+'">Scrivi</a>':'')+'</div>';
   }).join('')+'</div>';
   cur.style.display='';
  });
 });
}

/* Pagina Dati da completare (11) */
var COLS=[['lotto','Lotto'],['fornitore','Fornitore'],['tipologia','Tipologia'],['stato','Stato'],['sintesi','Sintesi'],['anni_caldaie','Anni caldaie'],['potenza_kw','Potenza (kW)'],['building_manager','Building manager'],['vie_servite','Vie servite'],['alloggi','Alloggi'],['accesso','Accesso'],['pdr','PDR gas'],['pod','POD']];
var IMP=null;
function vuoto(v){return v==null||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&!v.length)}
function vistaDati(col){
 var h='<h3>Dati da completare</h3><p style="color:var(--mut);margin:0 0 8px">Su '+IMP.length+' impianti. Tocca un campo per vedere quali mancano.</p><div class="p15-ch">';
 var lab='';
 COLS.forEach(function(c){
  var n=IMP.filter(function(x){return vuoto(x[c[0]])}).length;
  if(col===c[0])lab=c[1];
  h+='<button class="ghost mini'+(col===c[0]?' p13-on':'')+'" data-col="'+c[0]+'">'+c[1]+' · '+n+'</button>';
 });
 h+='</div>';
 if(col){
  var l=IMP.filter(function(x){return vuoto(x[col])}).sort(function(a,b){return String(a.indirizzo).localeCompare(String(b.indirizzo))});
  h+='<h4>'+esc(lab)+': mancano '+l.length+'</h4>'+l.slice(0,120).map(function(x){return '<div class="p13-r"><span class="p13-t"><a class="chip" href="#impianti/'+encodeURIComponent(x.indirizzo)+'">'+esc(x.indirizzo)+'</a></span></div>'}).join('')+(l.length>120?'<div style="color:var(--mut)">… e altri '+(l.length-120)+'</div>':'');
 }
 h+='<div class="p13-act"><button class="ghost" data-p13x>Chiudi</button></div>';
 P().apri(h,true);
}
function paginaDati(col){
 if(IMP){vistaDati(col);return}
 sb.from('impianti').select('indirizzo,'+COLS.map(function(c){return c[0]}).join(',')).limit(2000).then(function(r){
  if(r.error){P().apri('<h3>Dati da completare</h3><p>Errore: '+esc(r.error.message)+'</p><div class="p13-act"><button class="ghost" data-p13x>Chiudi</button></div>');return}
  IMP=r.data||[];vistaDati(col);
 });
}
function nav(){
 var n=D.querySelector('nav'),a=$('p14nv');
 if(!n||!a||$('p15nv'))return;
 var b=D.createElement('button');b.id='p15nv';b.type='button';b.className=a.className;
 b.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9"/></svg>Dati da completare';
 n.appendChild(b);
}

/* Pagina Oggi riordinabile (8) */
function ordOn(){return D.documentElement.classList.contains('p15-ord')}
function loadO(){try{return JSON.parse(localStorage.getItem('p15_ord')||'[]')}catch(e){return []}}
function saveO(a){try{localStorage.setItem('p15_ord',JSON.stringify(a))}catch(e){}}
function cands(){
 var h=$('home');if(!h)return [];
 return [].filter.call(h.children,function(e){
  if(e.id==='p13sal'||e.id==='apOggi'||e.tagName==='FOOTER'||/gx-prev/.test(e.className))return false;
  return /(^|\s)(card|kpis|grid)(\s|$)/.test(e.className)||e.id==='p13pm';
 });
}
function key(e){
 if(e.id)return e.id;
 var h=e.querySelector('h2,h3,h4,strong');
 var t=((h||e).textContent||'').trim().replace(/\s+/g,' ').slice(0,24);
 return 'k:'+t+':'+String(e.className).split(' ')[0];
}
function applica(){
 var S=loadO();if(!S.length)return;
 var c=cands();if(c.length<2)return;
 var cur=c.map(key);
 var res=S.filter(function(k){return cur.indexOf(k)>-1});
 cur.forEach(function(k,i){if(res.indexOf(k)<0)res.splice(Math.min(i,res.length),0,k)});
 var same=true;for(var i=0;i<cur.length;i++)if(res[i]!==cur[i])same=false;
 if(same)return;
 var h=$('home'),ft=h.querySelector('footer');
 res.forEach(function(k){h.insertBefore(c[cur.indexOf(k)],ft||null)});
}
function ctl(){
 var on=ordOn();
 cands().forEach(function(e){
  var c=e.querySelector(':scope > .p15-mv');
  if(on&&!c){c=D.createElement('div');c.className='p15-mv';c.innerHTML='<button data-mv="-1">↑</button><button data-mv="1">↓</button>';e.insertBefore(c,e.firstChild);if(getComputedStyle(e).position==='static')e.style.position='relative'}
  if(!on&&c)c.remove();
 });
}
function sposta(card,dir){
 var c=cands(),i=c.indexOf(card),j=i+dir;
 if(i<0||j<0||j>=c.length)return;
 var h=$('home');
 if(dir<0)h.insertBefore(card,c[j]);else h.insertBefore(c[j],card);
 saveO(cands().map(key));
}
function botRiord(){
 var s=$('p13sal');if(!s)return;
 var b=s.querySelector('.p13-b');if(!b)return;
 if(!$('p15ord')){var x=D.createElement('button');x.id='p15ord';x.className='ghost mini';x.textContent=ordOn()?'Fine riordino':'Riordina';b.appendChild(x)}
 var rs=$('p15rs');
 if(ordOn()&&!rs){var y=D.createElement('button');y.id='p15rs';y.className='ghost mini';y.textContent='Ripristina ordine';b.appendChild(y)}
 if(!ordOn()&&rs)rs.remove();
}

/* eventi */
D.addEventListener('click',function(e){
 var t=e.target;if(!t.closest||!P())return;
 var x;
 if(t.closest('#p15nv')){e.preventDefault();e.stopPropagation();paginaDati('');return}
 if((x=t.closest('[data-col]'))){paginaDati(x.dataset.col);return}
 if((x=t.closest('#p15ord'))){D.documentElement.classList.toggle('p15-ord');x.textContent=ordOn()?'Fine riordino':'Riordina';botRiord();ctl();return}
 if(t.closest('#p15rs')){try{localStorage.removeItem('p15_ord')}catch(er){}location.reload();return}
 if((x=t.closest('[data-mv]'))){sposta(x.closest('.p15-mv').parentNode,+x.dataset.mv);return}
 if(t.closest('#p15ct .p10-g')){t.closest('.p10-g').classList.toggle('p13-c');return}
 if((x=t.closest('.p15-cl,.p15-op'))&&!t.closest('a')){x.classList.toggle('p15-cl');x.classList.toggle('p15-op');return}
 if((x=t.closest('[data-nf]'))){e.preventDefault();fissa(x.dataset.nf);return}
 if((x=t.closest('[data-ne]'))){e.preventDefault();modificaNota(x.dataset.ne);return}
 if((x=t.closest('#p15ns'))){salvaNota(x);return}
 if((x=t.closest('[data-pe]'))){modificaPm(x.dataset.pe);return}
 if((x=t.closest('#p15ps'))){salvaPm(x);return}
 if((x=t.closest('[data-pz]'))){rimanda(x.dataset.pz);return}
 if((x=t.closest('#p15zs'))){applicaPz(x.dataset.id,$('p15d').value);return}
 if((x=t.closest('[data-pzd]'))){if(x.dataset.pzd)applicaPz(x.dataset.id,x.dataset.pzd);return}
},true);

var tm=null;
function passo(){
 if(!P())return;
 ripristina();botRiord();applica();ctl();pmCtl();noteCtl();clamp();colori();contatti();nav();
}
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(passo,200)}).observe(D.body,{childList:true,subtree:true});
passo();
})();
