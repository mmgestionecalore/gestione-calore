/* Novità: finestra «Cosa c'è di nuovo» dopo un aggiornamento. Le novità sono nel file novita.json (la più recente per prima). */
(function(){
try{
var K='gc_novita_vista',LISTA=null;
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var FD=function(s){var p=String(s||'').slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:''};
var rd=function(){try{var n=parseInt(localStorage.getItem(K),10);return isNaN(n)?null:n}catch(e){return null}};
var wr=function(n){try{localStorage.setItem(K,String(n))}catch(e){}};
var css=document.createElement('style');
css.textContent='.nv-ov{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}.nv-b{background:#2a190d;color:#fdebd3;border:1px solid #6b3d1c;border-radius:16px;max-width:520px;width:100%;max-height:82vh;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.5)}.nv-h{padding:14px 16px;border-bottom:1px solid #4a2c18;font-weight:700;font-size:17px;color:#ffc247}.nv-c{padding:10px 16px;overflow:auto}.nv-c h4{margin:12px 0 4px;font-size:15px}.nv-c .nv-d{font-size:12px;opacity:.7;margin-left:6px;font-weight:400}.nv-c ul{margin:4px 0 0;padding-left:20px}.nv-c li{margin:5px 0;font-size:14px;line-height:1.35}.nv-f{padding:12px 16px;border-top:1px solid #4a2c18;text-align:right}.nv-f button{background:#ff8a1f;color:#1b110b;border:0;border-radius:10px;padding:9px 18px;font-weight:700;cursor:pointer;font-size:14px}';
document.head.appendChild(css);
async function carica(){
if(LISTA)return LISTA;
var r=await fetch('novita.json',{cache:'no-store'});if(!r.ok)return [];
var j=await r.json();LISTA=Array.isArray(j)?j:[];return LISTA;
}
function mostra(voci,tutte){
if(!voci.length||document.getElementById('nv-ov'))return;
var o=document.createElement('div');o.className='nv-ov';o.id='nv-ov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Novità dell’app');
o.innerHTML='<div class="nv-b"><div class="nv-h">'+(tutte?'Tutte le novità':'Cosa c’è di nuovo')+'</div><div class="nv-c">'+voci.map(function(x){return '<h4>'+E(x.titolo)+'<span class="nv-d">'+E(FD(x.data))+'</span></h4><ul>'+(x.voci||[]).map(function(t){return '<li>'+E(t)+'</li>'}).join('')+'</ul>'}).join('')+'</div><div class="nv-f"><button type="button">Ho capito</button></div></div>';
document.body.appendChild(o);
var chiudi=function(){o.remove();document.removeEventListener('keydown',tasto)};
var tasto=function(e){if(e.key==='Escape')chiudi()};
document.addEventListener('keydown',tasto);
o.querySelector('button').onclick=chiudi;
o.onclick=function(e){if(e.target===o)chiudi()};
}
async function controlla(){
var l=await carica();if(!l.length)return;
var ult=l[0].id,vista=rd();
if(vista===null){mostra([l[0]]);wr(ult);return}
if(ult<=vista)return;
mostra(l.filter(function(x){return x.id>vista}).slice(0,4));wr(ult);
}
var n=0,t=setInterval(function(){
n++;if(n>40){clearInterval(t);return}
var nav=document.getElementById('nav');
var pw=document.querySelector('input[type=password]');
var lg=!!(pw&&pw.offsetParent);
if(!nav||!nav.offsetParent||lg)return;
clearInterval(t);
controlla().catch(function(){});
},1500);
window.gcNovita=function(){carica().then(function(l){mostra(l.slice(0,6),true)})};
}catch(e){try{console.error('novita',e)}catch(_){}}
})();
