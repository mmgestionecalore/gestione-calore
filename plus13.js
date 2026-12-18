(function(){
'use strict';
var D=document;
function $(i){return D.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function fmt(s){var p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]}
function fmtF(s){var p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function nome(e){e=e||'';if(/lampignani/i.test(e))return 'Andrea';if(/sardo/i.test(e))return 'Gianluca';return e.split('@')[0]}
var NOTE={},ME='',PM=[],NR=[],ok=false,started=false;

var css='' +
'@keyframes p13in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
'@keyframes p13fade{from{opacity:0}to{opacity:1}}' +
'.p10-ov{animation:p13fade .18s ease-out}' +
'.p10-pn{animation:p13in .22s ease-out}' +
'#p12ov,.p13-ov{animation:p13fade .18s ease-out}' +
'.p13-pn{animation:p13in .22s ease-out}' +
'.p13-boot #home>*{animation:p13in .3s ease-out both}' +
'.p13-boot #home>*:nth-child(2){animation-delay:.04s}.p13-boot #home>*:nth-child(3){animation-delay:.08s}.p13-boot #home>*:nth-child(4){animation-delay:.12s}.p13-boot #home>*:nth-child(5){animation-delay:.16s}' +
'button{transition:transform .08s ease,background-color .15s ease,opacity .15s ease}button:active{transform:scale(.97)}' +
'@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}' +
'#p10b .p10-g{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;-webkit-user-select:none;user-select:none}' +
'#p10b .p10-g:after{content:"▾";font-size:.9em;color:var(--mut);transition:transform .15s}' +
'#p10b .p10-g.p13-c:after{transform:rotate(-90deg)}' +
'#p10b .p10-g.p13-c + *{display:none}' +
'#p13nt .p10-g{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;margin-top:12px}#p13nt .p10-g:after{content:"▾";color:var(--mut);transition:transform .15s}#p13nt .p10-g.p13-c:after{transform:rotate(-90deg)}#p13nt .p10-g.p13-c + *{display:none}' +
'.p13sal{padding:14px 16px}.p13sal h2{margin:0 0 4px;font-size:1.25rem}.p13sal .p13-s{color:var(--mut);font-size:.92rem;margin:0 0 8px}.p13sal .p13-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
'.p13-r{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--bd)}.p13-r:first-of-type{border-top:0}.p13-r .p13-t{flex:1;min-width:0;overflow-wrap:anywhere}' +
'.p13-d{font-weight:700;font-size:.82rem;padding:2px 8px;border-radius:99px;background:var(--bg2);white-space:nowrap}.p13-d.sc{background:var(--ko);color:#fff}.p13-d.og{background:var(--wa);color:#fff}' +
'.p13-ov{position:fixed;inset:0;z-index:100000;background:rgba(20,10,5,.55);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}' +
'.p13-pn{background:var(--card);color:var(--fg);border:1px solid var(--bd);border-radius:var(--r);box-shadow:var(--sh);width:min(560px,100%);padding:16px;box-sizing:border-box}' +
'.p13-pn.w{width:min(760px,100%)}' +
'.p13-pn h3{margin:0 0 10px}.p13-pn label{display:block;margin:10px 0 4px;font-size:.85rem;color:var(--mut)}' +
'.p13-pn input,.p13-pn textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 10px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--fg)}' +
'.p13-act{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}' +
'.p13-pri{background:linear-gradient(var(--btn2),var(--btn1));color:var(--onbtn);border:0;border-radius:10px;padding:10px 16px;font:inherit;font-weight:600;min-height:40px}' +
'.p13-err{color:var(--ko);font-size:.88rem;margin-top:8px}' +
'.p13-nb{padding:4px 0 8px}.p13-nb textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 10px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--fg)}' +
'.p13-n{padding:8px 0;border-top:1px solid var(--bd)}.p13-n small{color:var(--mut);display:block;margin-bottom:2px}.p13-n div{white-space:pre-wrap;overflow-wrap:anywhere}' +
'.p13-tb{width:100%;border-collapse:collapse;font-size:.92rem}.p13-tb th,.p13-tb td{padding:7px 8px;border-top:1px solid var(--bd);text-align:left;vertical-align:top;overflow-wrap:anywhere}.p13-tb th{color:var(--mut);font-weight:600;width:26%}.p13-tb tr.df td{background:var(--hov)}.p13-tb small{display:block;color:var(--mut)}' +
'.p13-sec td{font-weight:700;background:var(--bg2)}' +
'#p13pr{display:none}' +
'#p13to{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:100001;background:var(--fg);color:var(--bg);padding:10px 14px;border-radius:12px;box-shadow:var(--sh);display:flex;gap:12px;align-items:center;max-width:92vw;animation:p13in .2s ease-out}#p13to button{background:transparent;border:1px solid currentColor;color:inherit;border-radius:8px;padding:6px 12px;font:inherit;min-height:36px}' +
'.p13-pn h4{margin:14px 0 6px;color:var(--mut);font-size:.82rem;text-transform:uppercase;letter-spacing:.04em}.p14-b{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:99px;background:var(--bg2);color:var(--mut);font-size:.75rem;font-weight:600;white-space:nowrap}.p14-nr{cursor:pointer}' +
'@media(max-width:480px){.p13-ov{padding:2vh 8px}.p13-pn{padding:14px}.p13-pri,.p13-pn .ghost,.p13sal .ghost{min-height:40px}.p13-tb{font-size:.84rem}.p13-tb th,.p13-tb td{padding:6px 5px}}' +
'@media print{body.p13-pm>*:not(#p13pr){display:none!important}body.p13-pm #p13pr{display:block!important;color:#000;background:#fff;padding:0}#p13pr h2{margin:0 0 2px}#p13pr .p13-sub{color:#444;margin-bottom:10px}#p13pr *{color:#000!important;background:none!important;box-shadow:none!important;animation:none!important}#p13pr .card,#p13pr .kpis{border:1px solid #999;border-radius:6px;margin:0 0 8px;padding:8px;break-inside:avoid}}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* animazione di avvio */
function boot(ms){var r=D.documentElement;r.classList.add('p13-boot');setTimeout(function(){r.classList.remove('p13-boot')},ms)}
boot(2500);addEventListener('hashchange',function(){boot(900);carica()});

/* dati */
function appVisibile(){var a=$('app');return !!(a&&a.offsetParent!==null)}
function carica(){
 if(typeof sb==='undefined'||!appVisibile())return Promise.resolve();
 return sb.auth.getSession().then(function(r){
  ME=(r&&r.data&&r.data.session&&r.data.session.user&&r.data.session.user.email)||'';
  if(!ME)return;
  return Promise.all([
   sb.from('promemoria_impianto').select('*').eq('fatto',false).order('data'),
   sb.from('note_impianto').select('*').gte('creato',new Date(Date.now()-7*864e5).toISOString()).neq('autore',ME).order('creato',{ascending:false})
  ]).then(function(a){PM=a[0].data||[];NR=a[1].data||[];ok=true;render()});
 }).catch(function(){});
}

/* saluto e promemoria in Oggi */
function dataLunga(){return new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function render(){
 var h=$('home');if(!h||!ok)return;
 var hr=new Date().getHours();var g=hr<13?'Buongiorno':(hr<18?'Buon pomeriggio':'Buonasera');
 var n=nome(ME);var oggi=iso(new Date());
 var sc=PM.filter(function(p){return p.data<oggi}).length,og=PM.filter(function(p){return p.data===oggi}).length;
 var righe=[];
 if(sc)righe.push(sc+(sc===1?' promemoria scaduto':' promemoria scaduti'));
 if(og)righe.push(og+(og===1?' promemoria per oggi':' promemoria per oggi'));
 if(NR.length){var au=nome(NR[0].autore);righe.push(NR.length+(NR.length===1?' nuova nota':' nuove note')+' di '+esc(au)+' negli ultimi 7 giorni')}
 var sub=righe.length?righe.join(' · '):'Nessun promemoria in scadenza.';
 var s=$('p13sal');
 if(!s){s=D.createElement('div');s.id='p13sal';s.className='card p13sal';h.insertBefore(s,$('apOggi')||h.firstChild)}
 var hs='<h2>'+g+(n?', '+esc(n):'')+'</h2><p class="p13-s">'+esc(dataLunga())+'</p><div>'+sub+'</div><div class="p13-b"><button class="ghost mini" id="p13np">+ Promemoria</button><button class="ghost mini" id="p14mc">Le mie cose</button><button class="ghost mini" id="p13pdf">Riepilogo PDF</button></div>';
 if(s.dataset.h!==hs){s.dataset.h=hs;s.innerHTML=hs}
 var lim=iso(new Date(Date.now()+14*864e5));
 var vis=PM.filter(function(p){return p.data<=lim});
 var c=$('p13pm');
 if(!vis.length){if(c)c.remove();return}
 if(!c){c=D.createElement('div');c.id='p13pm';c.className='card';h.insertBefore(c,s.nextSibling)}
 var hc='<h3 style="margin:0 0 6px">Promemoria ('+vis.length+')</h3>'+vis.slice(0,10).map(function(p){
  var cl=p.data<oggi?'sc':(p.data===oggi?'og':'');var lb=p.data<oggi?'Scaduto '+fmt(p.data):(p.data===oggi?'Oggi':fmt(p.data));
  return '<div class="p13-r"><span class="p13-d '+cl+'">'+lb+'</span><span class="p13-t">'+esc(p.testo)+(p.impianto?' · <a class="chip" href="#impianti/'+encodeURIComponent(p.impianto)+'">'+esc(p.impianto)+'</a>':'')+'</span><button class="ghost mini" data-pd="'+p.id+'" title="Fatto">✓</button></div>';
 }).join('');
 if(c.dataset.h!==hc){c.dataset.h=hc;c.innerHTML=hc}
}

/* finestre */
function chiudi(){var o=$('p13ov');if(o)o.remove()}
function apri(html,wide){chiudi();var o=D.createElement('div');o.id='p13ov';o.className='p13-ov';o.innerHTML='<div class="p13-pn'+(wide?' w':'')+'">'+html+'</div>';var dl=$('dlg');(dl&&dl.open?dl:D.body).appendChild(o);return o}
function nomeScheda(){var h=D.querySelector('#p10b h3');if(h)return h.textContent.trim();var dl=$('dlg');if(dl&&dl.open){h=dl.querySelector('h3.gc-sec');if(h)return h.textContent.trim()}return ''}
function ctx(){var b=$('p10b');if(b&&b.querySelector('h3'))return {c:b,n:nomeScheda()};var dl=$('dlg'),f=$('p11f');if(dl&&dl.open&&f){var n=nomeScheda();if(n)return {c:f,n:n}}return null}

function dlgPm(n){
 var dom=iso(new Date(Date.now()+864e5));
 var h='<h3>Promemoria'+(n?' · '+esc(n):'')+'</h3><label>Data</label><input type="date" id="p13d" value="'+dom+'"><label>Cosa ricordare</label><textarea id="p13t" rows="3" maxlength="300"></textarea>';
 if(!n)h+='<label>Impianto (facoltativo)</label><input id="p13i" maxlength="80">';
 h+='<div class="p13-err" id="p13e"></div><div class="p13-act"><button class="ghost" data-p13x>Annulla</button><button class="p13-pri" id="p13s">Salva</button></div>';
 var l=n?PM.filter(function(p){return p.impianto===n}):[];
 if(l.length)h+='<h3 style="margin-top:16px">Già impostati</h3>'+l.map(function(p){return '<div class="p13-r"><span class="p13-d">'+fmt(p.data)+'</span><span class="p13-t">'+esc(p.testo)+'</span><button class="ghost mini" data-pd="'+p.id+'">✓</button><button class="ghost mini" data-pdel="'+p.id+'">✕</button></div>'}).join('');
 var o=apri(h);o.dataset.n=n||'';
}
function salvaPm(){
 var o=$('p13ov');var n=o.dataset.n||($('p13i')&&$('p13i').value.trim())||null;
 var d=$('p13d').value,t=$('p13t').value.trim(),e=$('p13e');
 if(!d||!t){e.textContent='Inserisci data e testo.';return}
 $('p13s').disabled=true;
 sb.from('promemoria_impianto').insert({impianto:n,data:d,testo:t}).then(function(r){
  if(r.error){e.textContent='Errore: '+r.error.message;$('p13s').disabled=false;return}
  chiudi();carica();
 });
}

/* sezioni comprimibili + bottoni + note */
function sezioni(){
 var b=$('p10b');if(!b)return;
 var gs=b.querySelectorAll('.p10-g');var mob=innerWidth<=480;
 for(var i=0;i<gs.length;i++){var g=gs[i];if(g.dataset.p13)continue;g.dataset.p13='1';
  if(mob&&i>0)g.classList.add('p13-c');}
}
function mkBtn(cl,txt){var b=D.createElement('button');b.className='ghost mini '+cl;b.textContent=txt;return b}
function bottoni(){
 var b=$('p10b');var p=(b&&b.querySelector('h3'))?b.querySelector('p'):null;
 if(!p){var pr=$('p11pr');if(pr)p=pr.parentElement}
 if(!p)return;
 if(!p.querySelector('.p13-pmb'))p.appendChild(mkBtn('p13-pmb','Promemoria'));
 if(!p.querySelector('.p13-cf'))p.appendChild(mkBtn('p13-cf','Confronta'));
}
function autoreN(a){return nome(a)}
function noteSez(){
 var X=ctx();if(!X||typeof sb==='undefined')return;
 var b=X.c,n=X.n;
 var ex=$('p13nt');
 if(ex&&ex.dataset.n===n&&ex.parentNode===b)return;
 if(ex)ex.remove();
 var w=D.createElement('div');w.id='p13nt';w.dataset.n=n;
 w.innerHTML='<div class="p10-g" data-p13="1">Note condivise</div><div class="p13-nb"><textarea id="p13nx" rows="2" maxlength="600" placeholder="Scrivi una nota visibile ad Andrea e Gianluca"></textarea><div style="margin:6px 0"><button class="ghost mini" id="p13na">Aggiungi nota</button></div><div id="p13nl"></div></div>';
 b.appendChild(w);
 caricaNote(n);
}
function caricaNote(n){
 sb.from('note_impianto').select('*').eq('impianto',n).order('creato',{ascending:false}).limit(50).then(function(r){
  var w=$('p13nt');if(!w||w.dataset.n!==n)return;
  var l=r.data||[];l.sort(function(a,b){return (b.fissata?1:0)-(a.fissata?1:0)});NOTE={};l.forEach(function(x){NOTE[x.id]=x});
  w.querySelector('.p10-g').textContent='Note condivise ('+l.length+')';
  $('p13nl').innerHTML=l.map(function(x){
   return '<div class="p13-n" data-id="'+x.id+'"><small>'+(x.fissata?'★ ':'')+esc(autoreN(x.autore))+' · '+fmtF(x.creato)+(x.autore===ME?' · <a href="#" data-nd="'+x.id+'">elimina</a>':'')+'</small><div>'+esc(x.testo)+'</div></div>';
  }).join('')||'<div style="color:var(--mut)">Nessuna nota.</div>';
 });
}
function aggiungiNota(){
 var n=$('p13nt').dataset.n;var t=$('p13nx').value.trim();if(!t||!n)return;
 $('p13na').disabled=true;
 sb.from('note_impianto').insert({impianto:n,testo:t}).then(function(r){
  $('p13na').disabled=false;
  if(r.error){alert('Errore: '+r.error.message);return}
  $('p13nx').value='';caricaNote(n);
 });
}

/* confronto */
function cap(){
 var b=$('p10b');if(!b)return null;var h=b.querySelector('h3');
 var o={n:h?h.textContent.trim():'',kv:[],sec:[]};
 var kv=b.querySelector('.p10-kv');
 if(kv){var s=kv.children;for(var i=0;i+1<s.length;i+=2)o.kv.push([s[i].textContent.trim(),s[i+1].textContent.trim()])}
 var gs=b.querySelectorAll(':scope > .p10-g');
 for(var j=0;j<gs.length;j++){var g=gs[j];var t=g.textContent.trim();var m=t.match(/^(.*?)\s*\((\d+)\)$/);var ul=g.nextElementSibling;var r=[];
  if(ul){var li=ul.querySelectorAll('li');for(var k=0;k<li.length;k++)r.push(li[k].textContent.trim().replace(/\s+/g,' '))}
  o.sec.push([m?m[1]:t,m?+m[2]:r.length,r]);}
 return o;
}
function vai(nome,cond,cb){
 var bk=$('p10bk');if(bk)bk.click();
 setTimeout(function(){
  var q=$('p10q');if(!q){cb(null);return}
  q.value=nome;q.dispatchEvent(new Event('input'));
  var t=0,last=0,iv=setInterval(function(){
   t++;var cur=nomeScheda();
   if(cur&&cond(cur)){clearInterval(iv);setTimeout(function(){cb(cap())},700);return}
   if(t>70){clearInterval(iv);cb(null);return}
   if(Date.now()-last<1500)return;
   var r=[].slice.call(D.querySelectorAll('.p10-r[data-t="0"]'));
   var x=r.filter(function(e){return e.textContent.toLowerCase().indexOf(nome.toLowerCase())>-1})[0];
   if(x){last=Date.now();x.click()}
  },300);
 },400);
}
function dlgCf(){
 var A=cap();if(!A){var n0=nomeScheda();if(!n0)return;A={n:n0,dlg:true}}
 var o=apri('<h3>Confronta con…</h3><p style="color:var(--mut);margin:0 0 8px">'+esc(A.n)+' contro:</p><input id="p13b" list="p13l" placeholder="Scrivi l\'indirizzo dell\'altro impianto" autocomplete="off"><datalist id="p13l"></datalist><div class="p13-err" id="p13e"></div><div class="p13-act"><button class="ghost" data-p13x>Annulla</button><button class="p13-pri" id="p13go">Confronta</button></div>');
 o.dataset.a=A.n;window.__p13A=A;
 sb.from('impianti').select('indirizzo').order('indirizzo').limit(1000).then(function(r){
  var dl=$('p13l');if(!dl||!r.data)return;
  dl.innerHTML=r.data.map(function(x){return '<option value="'+esc(x.indirizzo)+'">'}).join('');
 });
}
function eseguiCf(){
 var A=window.__p13A;var v=$('p13b').value.trim();var e=$('p13e');
 if(!v){e.textContent='Scrivi il nome dell\'altro impianto.';return}
 if(v.toLowerCase()===A.n.toLowerCase()){e.textContent='Scegli un impianto diverso.';return}
 if(A.dlg){var dl=$('dlg');chiudi();if(dl&&dl.open)dl.close();apri('<h3>Confronto in corso…</h3><p style="color:var(--mut)">Ci vogliono alcuni secondi.</p>');if(!$('p10q')){var fb=D.querySelector('.p10-fab');if(fb)fb.click()}
  var ko=function(){var x=$('p10x');if(x)x.click();apri('<h3>Confronto</h3><p>Impianto non trovato.</p><div class="p13-act"><button class="ghost" data-p13x>Chiudi</button></div>')};
  setTimeout(function(){vai(A.n,function(c){return c.toLowerCase()===A.n.toLowerCase()},function(a){if(!a){ko();return}vai(v,function(c){return c.toLowerCase()!==A.n.toLowerCase()},function(B){var x=$('p10x');if(x)x.click();if(!B){ko();return}mostraCf(a,B)})})},700);return}
 $('p13go').disabled=true;e.style.color='var(--mut)';e.textContent='Confronto in corso… ci vogliono alcuni secondi.';
 vai(v,function(c){return c.toLowerCase()!==A.n.toLowerCase()},function(B){
  if(!B){e.style.color='';e.textContent='Impianto non trovato.';$('p13go').disabled=false;return}
  vai(A.n,function(c){return c.toLowerCase()===A.n.toLowerCase()},function(){mostraCf(A,B)});
 });
}
function mostraCf(A,B){
 function tr(l,a,b,extra){var d=String(a)!==String(b);return '<tr class="'+(d?'df':'')+'"><th>'+esc(l)+'</th><td>'+a+'</td><td>'+b+'</td></tr>'}
 var rows='';var done={};
 A.kv.forEach(function(p){var bv='—';B.kv.forEach(function(q){if(q[0]===p[0])bv=q[1]});done[p[0]]=1;rows+=tr(p[0],esc(p[1]),esc(bv))});
 B.kv.forEach(function(q){if(!done[q[0]])rows+=tr(q[0],'—',esc(q[1]))});
 rows+='<tr class="p13-sec"><td colspan="3">Dati collegati</td></tr>';
 var tit=[];A.sec.concat(B.sec).forEach(function(s){if(tit.indexOf(s[0])<0)tit.push(s[0])});
 function get(X,t){for(var i=0;i<X.sec.length;i++)if(X.sec[i][0]===t)return X.sec[i];return null}
 function cell(s){if(!s)return '0';var x='<b>'+s[1]+'</b>';s[2].slice(0,2).forEach(function(r){x+='<small>'+esc(r.slice(0,80))+'</small>'});return x}
 tit.forEach(function(t){var a=get(A,t),b=get(B,t);rows+='<tr class="'+(((a?a[1]:0)!==(b?b[1]:0))?'df':'')+'"><th>'+esc(t)+'</th><td>'+cell(a)+'</td><td>'+cell(b)+'</td></tr>'});
 apri('<h3>Confronto</h3><table class="p13-tb"><tr><th></th><td><b>'+esc(A.n)+'</b></td><td><b>'+esc(B.n)+'</b></td></tr>'+rows+'</table><div class="p13-act"><button class="ghost" data-p13x>Chiudi</button></div>',true);
}

/* riepilogo PDF */
function pdf(){
 var h=$('home');if(!h)return;
 var p=D.createElement('div');p.id='p13pr';
 p.innerHTML='<h2>Riepilogo del '+esc(dataLunga())+'</h2><div class="p13-sub">Gestione Calore · '+esc(nome(ME))+'</div>';
 var parts=[];var k=h.querySelector('.kpis');if(k)parts.push(k);
 ['p8s','p8l','p9b','p10p','p10c','p10s','p13pm'].forEach(function(i){var e=$(i);if(e&&e.textContent.trim())parts.push(e)});
 parts.forEach(function(e){var c=e.cloneNode(true);c.removeAttribute('id');
  [].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});
  [].forEach.call(c.querySelectorAll('button,input,textarea,select'),function(x){x.remove()});
  p.appendChild(c)});
 D.body.appendChild(p);D.body.classList.add('p13-pm');
 function fin(){D.body.classList.remove('p13-pm');if(p.parentNode)p.remove();removeEventListener('afterprint',fin)}
 addEventListener('afterprint',fin);
 setTimeout(function(){window.print()},150);
}

/* avvisi e conferme */
function toast(msg,undo){
 var t=$('p13to');if(t)t.remove();
 t=D.createElement('div');t.id='p13to';
 t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button id="p13un">Annulla</button>':'');
 var dl=$('dlg');(dl&&dl.open?dl:D.body).appendChild(t);
 var tm=setTimeout(function(){t.remove()},3000);
 if(undo)t.querySelector('#p13un').onclick=function(){clearTimeout(tm);t.remove();undo()};
}
function conferma(msg,si){
 apri('<h3>'+esc(msg)+'</h3><div class="p13-act"><button class="ghost" data-p13x>Annulla</button><button class="p13-pri" id="p13cy">Elimina</button></div>');
 $('p13cy').onclick=function(){chiudi();si()};
}

/* eventi */
D.addEventListener('click',function(e){
 var t=e.target;if(!t.closest)return;
 var g=t.closest('#p10b .p10-g,#p13nt .p10-g');
 if(g&&!t.closest('button,a')){g.classList.toggle('p13-c');return}
 if(t.closest('[data-p13x]')){chiudi();return}
 if(t.id==='p13ov'){chiudi();return}
 var x;
 if(t.closest('#p13np')){dlgPm(null);return}
 if(t.closest('#p13pdf')){pdf();return}
 if(t.closest('.p13-pmb')){dlgPm(nomeScheda());return}
 if(t.closest('.p13-cf')){dlgCf();return}
 if(t.closest('#p13s')){salvaPm();return}
 if(t.closest('#p13go')){eseguiCf();return}
 if(t.closest('#p13na')){aggiungiNota();return}
 if((x=t.closest('[data-pd]'))){var id=x.dataset.pd;sb.from('promemoria_impianto').update({fatto:true}).eq('id',id).then(function(){chiudi();carica();toast('Promemoria completato',function(){sb.from('promemoria_impianto').update({fatto:false}).eq('id',id).then(carica)})});return}
 if((x=t.closest('[data-pdel]'))){var id2=x.dataset.pdel;var row=PM.filter(function(p){return String(p.id)===id2})[0];sb.from('promemoria_impianto').delete().eq('id',id2).then(function(){chiudi();carica();toast('Promemoria eliminato',row?function(){sb.from('promemoria_impianto').insert({impianto:row.impianto,data:row.data,testo:row.testo}).then(carica)}:null)});return}
 if((x=t.closest('[data-nd]'))){e.preventDefault();var nid=x.dataset.nd;var nt=NOTE[nid];conferma('Eliminare questa nota?',function(){var nn=$('p13nt')?$('p13nt').dataset.n:'';sb.from('note_impianto').delete().eq('id',nid).then(function(){if(nn)caricaNote(nn);toast('Nota eliminata',nt?function(){sb.from('note_impianto').insert({impianto:nt.impianto,testo:nt.testo,creato:nt.creato}).then(function(){if(nn)caricaNote(nn)})}:null)})});return}
},true);
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('p13ov')){chiudi();e.stopPropagation();e.preventDefault()}},true);
D.addEventListener('visibilitychange',function(){if(!D.hidden)carica()});

window.P13={NOTE:function(){return NOTE},ME:function(){return ME},carica:carica,caricaNote:caricaNote,cap:cap,nome:nomeScheda,apri:apri,chiudi:chiudi,toast:toast,PM:function(){return PM},esc:esc,fmt:fmt,fmtF:fmtF,nomeU:nome};
var tm=null;
function passo(){
 sezioni();bottoni();noteSez();
 if(!started&&appVisibile()){started=true;carica()}
 if(ok)render();
}
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(passo,200)}).observe(D.body,{childList:true,subtree:true});
passo();
})();
