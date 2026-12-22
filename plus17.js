(function(){
var D=document;function $(i){return D.getElementById(i)}
function P(){return window.P13||{}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var st=D.createElement('style');
st.textContent='#p17ct{margin:10px 0}#p17ct h4{margin:0 0 6px;font-size:15px}.p17-c{border:1px solid var(--bd);border-radius:10px;padding:8px 10px;margin:6px 0;background:var(--card)}.p17-c span{display:block;color:var(--mut);font-size:13px}.p17-c a,.p17-c button,#p17ad{display:inline-block;margin:6px 6px 0 0;padding:5px 11px;border:1px solid var(--bd);border-radius:999px;background:var(--card);color:var(--fg);font:inherit;font-size:13px;text-decoration:none;cursor:pointer}#p17ad{margin-top:4px}.p17-r{border-top:1px solid var(--bd);padding:8px 0}';
D.head.appendChild(st);
var CUR='';
function contenitore(){
 var b=$('p10b');if(b&&b.querySelector('h3'))return b;
 var dl=$('dlg'),f=$('p11f');if(dl&&dl.open&&f)return f;return null;
}
function tl(s){return String(s||'').split(/[;\/,]/)[0].replace(/[^0-9+]/g,'')}
function scheda(x,togli){
 return '<div class="p17-c"><b>'+esc(x.nome||'(senza nome)')+'</b><span>'+esc([x.ente,x.ruolo].filter(Boolean).join(' · '))+'</span>'+
  (x.telefono?'<a href="tel:'+esc(tl(x.telefono))+'">Chiama '+esc(x.telefono)+'</a>':'')+(x.email?'<a href="mailto:'+esc(x.email)+'">Scrivi</a>':'')+
  (togli?'<button type="button" data-p17d="'+esc(togli)+'">Togli</button>':'')+'</div>';
}
function carica(n,box){
 sb.from('contatti_impianto').select('id,contatto_id').eq('impianto',n).then(function(r){
  var L=r.data||[];var ids=L.map(function(x){return x.contatto_id});
  if(!ids.length){box.querySelector('.p17-l').innerHTML='<span class="muted" style="color:var(--mut);font-size:13px">Nessun contatto scelto.</span>';return}
  sb.from('contatti').select('id,nome,ruolo,ente,email,telefono').in('id',ids).then(function(q){
   var M={};(q.data||[]).forEach(function(c){M[c.id]=c});
   box.querySelector('.p17-l').innerHTML=L.map(function(x){return M[x.contatto_id]?scheda(M[x.contatto_id],x.id):''}).join('');
  });
 });
}
function sezione(){
 var c=contenitore();var A=P();var n=A.nome&&A.nome();
 if(!c||!n){return}
 var ex=$('p17ct');
 if(ex&&ex.dataset.n===n&&c.contains(ex))return;
 if(ex)ex.remove();
 var box=D.createElement('div');box.id='p17ct';box.dataset.n=n;
 box.innerHTML='<h4>Contatti scelti da te</h4><div class="p17-l"><span style="color:var(--mut);font-size:13px">Carico…</span></div><button type="button" id="p17ad">+ Aggiungi contatto</button>';
 var after=$('p15ct');if(after&&c.contains(after)&&after.parentNode)after.parentNode.insertBefore(box,after.nextSibling);else c.appendChild(box);
 carica(n,box);
}
function dlgAggiungi(n){
 var o=P().apri('<h3>Aggiungi contatto</h3><p class="muted">Cerca per nome o ente.</p><input id="p17q" type="search" placeholder="Cerca…" style="width:100%;box-sizing:border-box"><div id="p17rs"></div><p style="text-align:right"><button data-p13x="1">Chiudi</button></p>');
 if(!o)return;o.dataset.n=n;var q=$('p17q');q.focus();var tm=null;
 q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){
  var s=q.value.trim().replace(/[%,()]/g,' ');if(s.length<2){$('p17rs').innerHTML='';return}
  sb.from('contatti').select('id,nome,ruolo,ente').or('nome.ilike.%'+s+'%,ente.ilike.%'+s+'%').order('nome').limit(15).then(function(r){
   $('p17rs').innerHTML=(r.data||[]).map(function(x){return '<div class="p17-r"><b>'+esc(x.nome||'(senza nome)')+'</b><span style="display:block;color:var(--mut);font-size:13px">'+esc([x.ente,x.ruolo].filter(Boolean).join(' · '))+'</span><button type="button" data-p17a="'+esc(x.id)+'" style="margin-top:6px">Aggiungi</button></div>'}).join('')||'<p class="muted">Nessun risultato.</p>';
  });
 },300)});
}
D.addEventListener('click',function(e){
 var t=e.target,x;
 if(t.closest&&t.closest('#p17ad')){var n=$('p17ct')&&$('p17ct').dataset.n;if(n)dlgAggiungi(n);return}
 if((x=t.closest&&t.closest('[data-p17a]'))){var ov=$('p13ov');var n2=ov&&ov.dataset.n;if(!n2)return;
  sb.from('contatti_impianto').insert({impianto:n2,contatto_id:x.dataset.p17a}).then(function(r){
   if(r.error&&!/duplicate|unique/i.test(r.error.message)){P().toast&&P().toast('Non aggiunto: '+r.error.message);return}
   P().chiudi&&P().chiudi();var b=$('p17ct');if(b&&b.dataset.n===n2)carica(n2,b);P().toast&&P().toast('Contatto aggiunto');
  });return}
 if((x=t.closest&&t.closest('[data-p17d]'))){var b2=$('p17ct');if(!b2)return;
  sb.from('contatti_impianto').delete().eq('id',x.dataset.p17d).then(function(){carica(b2.dataset.n,b2);P().toast&&P().toast('Contatto tolto')});return}
 if(LP.fatto){LP.fatto=false;if(t.closest&&t.closest('a[href^="tel:"],a[href^="mailto:"],#main .tw td')){e.preventDefault();e.stopPropagation()}}
},true);
// 10: copia con tocco lungo
var LP={tm:null,fatto:false,x:0,y:0};
function copia(txt){
 var ok=function(){P().toast&&P().toast('Copiato: '+txt)};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(ok,function(){fb()})}else fb();
 function fb(){var a=D.createElement('textarea');a.value=txt;a.style.position='fixed';a.style.opacity='0';D.body.appendChild(a);a.select();try{D.execCommand('copy');ok()}catch(_){}a.remove()}
}
function testoDa(el){
 var a=el.closest('a[href^="tel:"],a[href^="mailto:"]');if(a){return a.getAttribute('href').replace(/^(tel:|mailto:)/,'').trim()}
 var td=el.closest('#main .tw td');if(td&&td.cellIndex>=3){var s=td.textContent.trim();return s}
 return '';
}
D.addEventListener('pointerdown',function(e){
 var s=testoDa(e.target);if(!s)return;LP.x=e.clientX;LP.y=e.clientY;clearTimeout(LP.tm);
 LP.tm=setTimeout(function(){LP.fatto=true;copia(s)},550);
},true);
['pointerup','pointercancel','scroll'].forEach(function(ev){D.addEventListener(ev,function(){clearTimeout(LP.tm)},true)});
D.addEventListener('pointermove',function(e){if(LP.tm&&(Math.abs(e.clientX-LP.x)>8||Math.abs(e.clientY-LP.y)>8))clearTimeout(LP.tm)},true);
var tm2=null;new MutationObserver(function(){clearTimeout(tm2);tm2=setTimeout(sezione,300)}).observe(D.body,{childList:true,subtree:true});
setTimeout(sezione,900);
})();
