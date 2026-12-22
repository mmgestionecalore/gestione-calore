(function(){
var D=document;function $(i){return D.getElementById(i)}
function P(){return window.P13||{}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tl(s){return String(s||'').split(/[;\/,]/)[0].replace(/[^0-9+]/g,'')}
var st=D.createElement('style');
st.textContent='.p18-st{background:none;border:0;cursor:pointer;font-size:17px;line-height:1;padding:0 6px 0 0;color:var(--mut)}.p18-st.on{color:#e0a800}tr.p18-nf{display:none!important}html.p18-pe #main .tw,html.p18-pe #main .rb,html.p18-pe #p16ch,html.p18-pe #main .tw~p{display:none!important}#p18pe{margin:8px 0}#p18pe input{width:100%;box-sizing:border-box;margin-bottom:8px}.p18-l a{display:inline-block;margin:6px 6px 0 0;padding:4px 10px;border:1px solid var(--bd);border-radius:999px;color:var(--fg);text-decoration:none;font-size:13px}.p18-f label{display:block;margin:8px 0}.p18-f input{width:100%;box-sizing:border-box}';
D.head.appendChild(st);
var FAV=null,LF=false,FV=false,PE=false;
function carFav(cb){sb.from('contatti_preferiti').select('contatto_id').then(function(r){FAV={};(r.data||[]).forEach(function(x){FAV[x.contatto_id]=1});cb&&cb()})}
function altri(){var m=$('main');var mb=m&&[].slice.call(m.querySelectorAll('button')).filter(function(b){return /^Mostra altri/.test(b.textContent.trim())})[0];if(mb)mb.click()}
function stelle(){
 var m=$('main');var t=m&&location.hash.indexOf('#contatti')===0?m.querySelector('.tw table'):null;
 if(!t)return;
 if(!FAV){if(!LF){LF=true;carFav(stelle)}return}
 if(FV)altri();
 [].slice.call(t.rows,1).forEach(function(r){
  var id=r.dataset.id;if(!id||!r.cells[0])return;var c=r.cells[0];
  var b=c.querySelector('.p18-st');var on=!!FAV[id];
  if(!b){b=D.createElement('button');b.type='button';b.className='p18-st';b.dataset.p18s=id;c.insertBefore(b,c.firstChild)}
  var tx=on?'★':'☆';if(b.textContent!==tx){b.textContent=tx;b.classList.toggle('on',on)}
  var hide=FV&&!on;if(r.classList.contains('p18-nf')!==hide)r.classList.toggle('p18-nf',hide);
 });
}
function chip(id,txt,fb){if($(id))return;var b=D.createElement('button');b.id=id;b.type='button';b.className='chip';b.textContent=txt;fb.appendChild(b)}
function vistaEnte(){
 var m=$('main'),fb=m&&m.querySelector('.chips.fb');if(!fb)return;
 var old=$('p18pe');if(old)old.remove();
 var box=D.createElement('div');box.id='p18pe';box.innerHTML='<p class="muted">Carico…</p>';fb.parentNode.insertBefore(box,fb.nextSibling);D.documentElement.classList.add('p18-pe');PE=true;
 sb.from('contatti').select('id,nome,ruolo,ente,email,telefono').order('ente').order('nome').limit(5000).then(function(r){
  var L=r.data||[],g={};L.forEach(function(x){var k=(x.ente||'(senza ente)');(g[k]=g[k]||[]).push(x)});
  var keys=Object.keys(g).sort(function(a,b){return g[b].length-g[a].length});
  var h='<input id="p18s" type="search" placeholder="Cerca in tutti gli enti…">'+keys.map(function(k){
   return '<details class="p16-d"><summary>'+esc(k)+' ('+g[k].length+')</summary><div class="p18-l">'+g[k].map(function(x){
    return '<div class="p16-g" data-q="'+esc(((x.nome||'')+' '+(x.ruolo||'')+' '+(x.email||'')+' '+(x.telefono||'')).toLowerCase())+'"><b>'+esc(x.nome||'(senza nome)')+'</b>'+(x.ruolo?'<span>'+esc(x.ruolo)+'</span>':'')+(x.telefono?'<a href="tel:'+esc(tl(x.telefono))+'">'+esc(x.telefono)+'</a>':'')+(x.email?'<a href="mailto:'+esc(x.email)+'">Scrivi</a>':'')+'</div>'}).join('')+'</div></details>'}).join('');
  var b=$('p18pe');if(b)b.innerHTML=h;
 });
}
function chiudiEnte(){var o=$('p18pe');if(o)o.remove();D.documentElement.classList.remove('p18-pe');PE=false;var b=$('p18v');b&&b.classList.remove('on')}
function filtra(q){
 q=q.trim().toLowerCase();var bx=$('p18pe');if(!bx)return;
 [].slice.call(bx.querySelectorAll('details')).forEach(function(d){var n=0;
  [].slice.call(d.querySelectorAll('.p16-g')).forEach(function(g){var s=!q||g.dataset.q.indexOf(q)>-1;g.style.display=s?'':'none';if(s)n++});
  d.style.display=n?'':'none';d.open=!!q&&n>0});
}
var ENTI=null;
function dlgVeloce(){
 var o=P().apri&&P().apri('<h3>Nuovo contatto veloce</h3><div class="p18-f"><label>Nome *<input id="p18n" type="text"></label><label>Ente<input id="p18e" type="text" list="p18dl"></label><datalist id="p18dl"></datalist><label>Telefono<input id="p18t" type="tel"></label><label>Email<input id="p18m" type="email"></label></div><p style="text-align:right"><button type="button" data-p13x="1">Annulla</button> <button type="button" id="p18sv">Salva</button></p>');
 if(!o)return;$('p18n').focus();
 var fill=function(){var dl=$('p18dl');if(dl&&ENTI)dl.innerHTML=ENTI.map(function(e){return '<option value="'+esc(e)+'">'}).join('')};
 if(ENTI)fill();else sb.from('contatti').select('ente').limit(5000).then(function(r){var s={};(r.data||[]).forEach(function(x){if(x.ente)s[x.ente]=1});ENTI=Object.keys(s).sort();fill()});
}
function salvaV(){
 var n=($('p18n').value||'').trim();if(!n){P().toast&&P().toast('Inserisci il nome');return}
 var rec={nome:n,ente:($('p18e').value||'').trim()||null,telefono:($('p18t').value||'').trim()||null,email:($('p18m').value||'').trim()||null};
 sb.from('contatti').insert(rec).then(function(r){
  if(r.error){P().toast&&P().toast('Non salvato: '+r.error.message);return}
  P().chiudi&&P().chiudi();P().toast&&P().toast('Contatto aggiunto');setTimeout(function(){location.reload()},900);
 });
}
function passo(){
 var m=$('main');var onC=m&&location.hash.indexOf('#contatti')===0;
 if(!onC){if(PE)chiudiEnte();return}
 var fb=m.querySelector('.chips.fb');
 if(fb){chip('p18fv','★ Preferiti',fb);chip('p18v','Per ente',fb)}
 var g=m.querySelector('.grp');if(g&&!$('p18nv')&&$('nuovo')){var b=D.createElement('button');b.id='p18nv';b.type='button';b.className=$('nuovo').className;b.textContent='+ Veloce';g.insertBefore(b,$('nuovo').nextSibling)}
 if(PE&&!$('p18pe')){D.documentElement.classList.remove('p18-pe');PE=false}
 var fv=$('p18fv');if(fv)fv.classList.toggle('on',FV);var v=$('p18v');if(v)v.classList.toggle('on',PE);
 stelle();
}
D.addEventListener('click',function(e){
 var t=e.target,x;if(!t.closest)return;
 if((x=t.closest('[data-p18s]'))){e.preventDefault();e.stopPropagation();var id=x.dataset.p18s;if(!FAV)return;
  if(FAV[id]){delete FAV[id];stelle();sb.from('contatti_preferiti').delete().eq('contatto_id',id).then(function(){})}
  else{FAV[id]=1;stelle();sb.from('contatti_preferiti').insert({contatto_id:id}).then(function(r){if(r.error&&!/duplicate|unique/i.test(r.error.message)){delete FAV[id];stelle()}})}
  return}
 if(t.closest('#p18fv')){e.preventDefault();FV=!FV;if(PE)chiudiEnte();passo();return}
 if(t.closest('#p18v')){e.preventDefault();if(PE){chiudiEnte();return}FV=false;vistaEnte();passo();return}
 if(t.closest('#p18nv')){e.preventDefault();dlgVeloce();return}
 if(t.closest('#p18sv')){salvaV();return}
 if(PE&&t.closest('.chips.fb button')&&!t.closest('#p18v')&&!t.closest('#p16q')&&!t.closest('#p16ex'))chiudiEnte();
},true);
D.addEventListener('input',function(e){if(e.target&&e.target.id==='p18s')filtra(e.target.value)},true);
var tm=null;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(passo,250)}).observe(D.body,{childList:true,subtree:true});
window.addEventListener('hashchange',function(){setTimeout(passo,300)});
setTimeout(passo,900);
})();
