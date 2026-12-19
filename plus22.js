/* plus22.js - segnali leggibili anche senza colore.
   Ogni colore di stato ha anche un simbolo (e, dove serve, una lettera o un tratteggio).
   Solo presentazione: non legge e non scrive dati. */
(function(){
'use strict';
if(window.__ad22)return;window.__ad22=1;
var D=document,NS='http://www.w3.org/2000/svg';

function U(p){return 'url("data:image/svg+xml,'+encodeURIComponent("<svg xmlns='"+NS+"' viewBox='0 0 24 24'>"+p+"</svg>")+'")'}
function B(s){return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'}
var EO="fill-rule='evenodd' d='",CI='M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21z';
var IC={
 w:U("<path "+EO+"M12 2 23.3 21.6H.7zM10.9 9h2.2v6h-2.2zM10.9 16.8h2.2V19h-2.2z'/>"),
 a:U("<path "+EO+CI+"M10.9 6.2h2.2v7.4h-2.2zM10.9 15.4h2.2v2.4h-2.2z'/>"),
 c:U("<path "+EO+CI+"m0 2.4a8.1 8.1 0 1 1 0 16.2 8.1 8.1 0 0 1 0-16.2zM11 6.5h2v5.6l3.6 2.1-1 1.7-4.6-2.7z'/>"),
 k:U("<path "+EO+CI+"M10.5 16.6 6 12.1l1.5-1.5 3 3 6-6 1.5 1.5z'/>"),
 m:U("<path "+EO+CI+"M6.5 10.9h11v2.2h-11z'/>"),
 i:U("<path "+EO+CI+"M10.9 10h2.2v7.4h-2.2zM10.9 6.4h2.2v2.2h-2.2z'/>"),
 cal:U("<path d='M3 4h18v18H3zM5 10v10h14V10zM7 2h2v4H7zM15 2h2v4h-2z'/>"),
 chk:U("<path d='M3 3h18v18H3zM5 5v14h14V5zM10.3 16.2 6.9 12.8l1.4-1.4 2 2 5.4-5.4 1.4 1.4z'/>"),
 bel:U("<path d='M12 2.5a1.6 1.6 0 0 1 1.6 1.6v.6c2.5.7 4.4 3 4.4 5.7v4.4l2 2.5V18H4v-1.2l2-2.5V10.4c0-2.7 1.9-5 4.4-5.7v-.6A1.6 1.6 0 0 1 12 2.5zM9.6 19.5h4.8a2.4 2.4 0 0 1-4.8 0z'/>"),
 gk:U("<path d='M4.5 12.8 9.6 18 19.5 6' fill='none' stroke='#000' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/>"),
 gm:U("<path d='M5 12h14' fill='none' stroke='#000' stroke-width='3.8' stroke-linecap='round'/>"),
 ga:U("<path d='M12 4.5v9' fill='none' stroke='#000' stroke-width='3.6' stroke-linecap='round'/><circle cx='12' cy='19' r='2.1'/>"),
 gw:U("<path d='M12 4 21 19.5H3z' stroke='#000' stroke-width='2.4' stroke-linejoin='round'/>")
};
var BK="<svg xmlns='"+NS+"' viewBox='0 0 24 24'><path d='M12 2.5 22.6 21H1.4z' fill='#fff' stroke='#1b110b' stroke-width='2' stroke-linejoin='round'/><path d='M12 9v6' stroke='#1b110b' stroke-width='2.4' stroke-linecap='round'/><circle cx='12' cy='17.8' r='1.3' fill='#1b110b'/></svg>";
var BW="<svg xmlns='"+NS+"' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='#fff' stroke='#1b110b' stroke-width='2'/><path d='M12 6.5v6' stroke='#1b110b' stroke-width='2.4' stroke-linecap='round'/><circle cx='12' cy='16.6' r='1.3' fill='#1b110b'/></svg>";

var MK='content:"";display:inline-block;background:currentColor;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain;';
var MI='-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain;';
function M(k){return '-webkit-mask-image:var(--ad-'+k+');mask-image:var(--ad-'+k+');'}
function S(l,ps){return l.split(',').map(function(x){return x+ps}).join(',')}
var INK='#1b110b';
var HA='repeating-linear-gradient(135deg,rgba(27,17,11,.5) 0 2px,transparent 2px 5px)';
var DT='radial-gradient(rgba(27,17,11,.7) 1.2px,transparent 1.6px)';
var XH='repeating-linear-gradient(45deg,rgba(27,17,11,.55) 0 2px,transparent 2px 5px),repeating-linear-gradient(135deg,rgba(27,17,11,.55) 0 2px,transparent 2px 5px)';

var c=':root{';for(var n in IC)c+='--ad-'+n+':'+IC[n]+';';c+='}';

/* 1) date scadute / in scadenza */
var KO='td .late,.dt.late,.p8-d.p8-late,.gx-wk-d .late',SO='td .soon,.dt.soon,.gx-wk-d .soon',AT='.p8-late:not(.p8-d)';
c+=S(KO+','+SO+','+AT,'::after')+'{'+MK+'width:1em;height:1em;margin-left:.3em;vertical-align:-.15em}';
c+=S(KO,'::after')+'{'+M('w')+'}'+S(SO,'::after')+'{'+M('c')+'}'+S(AT,'::after')+'{'+M('a')+'}';
c+='.dt.late,.dt.soon,.p8-d{white-space:nowrap}.ev .dt{min-width:6.8rem}.p8-d{min-width:6.1rem}';

/* 2) riquadri numerici */
c+='.kpi.ko,.kpi.wa,.kpi.ok{position:relative}';
c+='.kpi.ko::after,.kpi.wa::after,.kpi.ok::after{'+MK+'position:absolute;top:.6rem;right:.65rem;width:1.3rem;height:1.3rem;pointer-events:none}';
c+='.kpi.ko::after{'+M('w')+'color:var(--kc,var(--ko,#b42318))}.kpi.wa::after{'+M('a')+'color:var(--kc,var(--wa,#b45309))}.kpi.ok::after{'+M('k')+'color:var(--kc,var(--ok,#14672f))}';

/* 3) pastiglie di stato */
[['ok','k'],['ko','w'],['wa','a'],['in','i'],['off','m']].forEach(function(p){
 c+=['.st.'+p[0]+'::before','main.dk .st.'+p[0]+'::before','.sc .st.'+p[0]+'::before'].join(',')+'{'+MK+'width:13px;height:13px;margin-right:6px;vertical-align:-2px;border-radius:0;box-shadow:none;animation:none;opacity:1;'+M(p[1])+'}'});
c+='.st.off::before,main.dk .st.off::before,.sc .st.off::before{opacity:.75}';

/* 4) conteggi "qualita dei dati" */
c+='.qd-n.ko::before,.qd-n.wa::before{'+MK+'width:.95em;height:.95em;margin-right:.25em;vertical-align:-.15em}.qd-n.ko::before{'+M('w')+'}.qd-n.wa::before{'+M('a')+'}.qd-n.ko,.qd-n.wa{min-width:3.4em}';

/* 5) mappa */
c+='.mp-pin svg.ad-p path:nth-of-type(2){display:none}';
c+='.mp-pin.gx-ko::before,.mp-pin.gx-wa::before{content:"";position:absolute;left:19px;top:-7px;width:20px;height:20px;z-index:3;background:center/contain no-repeat;pointer-events:none}.mp-pin.gx-ko::before{background-image:'+B(BK)+'}.mp-pin.gx-wa::before{background-image:'+B(BW)+'}';
c+='.gx-dot.ko,.gx-dot.wa{width:15px;height:15px;border:0;border-radius:0;vertical-align:-3px;background:center/contain no-repeat}.gx-dot.ko{background-image:'+B(BK)+'}.gx-dot.wa{background-image:'+B(BW)+'}';
c+='.mp-bar .mp-dot{display:inline-block;width:17px;height:17px;margin-right:6px;vertical-align:-4px;border-radius:50%;text-align:center;font:700 12px/17px "Barlow Condensed",Barlow,Arial,sans-serif;font-style:normal;color:'+INK+';box-shadow:0 0 0 1.5px rgba(27,17,11,.55)}';
c+='#gxPagL i{position:relative;width:17px;height:17px;margin-right:6px;vertical-align:-4px;box-shadow:0 0 0 1.5px rgba(27,17,11,.55)}#gxPagL i::after{content:"";position:absolute;top:3px;left:3px;right:3px;bottom:3px;background:'+INK+';'+MI+'}';
['gk','gm','ga','gw'].forEach(function(g,i){c+='#gxPagL span:nth-child('+(i+1)+') i::after{'+M(g)+'}'});

/* 6) calendario e polso del lavoro */
c+='.gx7-d.late .gx7-n::after{'+MK+M('w')+'width:.85em;height:.85em;margin-left:.25em;vertical-align:-.1em}';
c+='.gx7-leg i.sca,.gx7-leg i.att,.gx7-leg i.pro,.gx7-day li i{position:relative;width:15px;height:15px;border-radius:4px;vertical-align:-3px}.gx7-day li i{margin-top:2px}';
c+='.gx7-leg i.sca::after,.gx7-leg i.att::after,.gx7-leg i.pro::after,.gx7-day li i::after{content:"";position:absolute;top:2px;left:2px;right:2px;bottom:2px;background:'+INK+';'+MI+'}';
c+='.gx7-leg i.sca::after,.gx7-day li.sca i::after{'+M('cal')+'}.gx7-leg i.att::after,.gx7-day li.att i::after{'+M('chk')+'}.gx7-leg i.pro::after,.gx7-day li.pro i::after{'+M('bel')+'}';
c+='.gx7-p.sca::before,.gx7-p.att::before,.gx7-p.pro::before{content:"";display:inline-block;width:1em;height:1em;margin-right:.3em;vertical-align:-.14em;background:'+INK+';'+MI+'}';
c+='.gx7-p.sca::before{'+M('cal')+'}.gx7-p.att::before{'+M('chk')+'}.gx7-p.pro::before{'+M('bel')+'}';
c+='@media(max-width:560px){.gx7-p.att{background-image:'+HA+'!important}.gx7-p.pro{background-image:'+DT+'!important;background-size:5px 5px!important}}';
c+='svg.gx7-svg rect.gx7-b2{fill:url(#adHx) #ff8a1f}.gx7-leg i.ch{background-image:'+HA+'!important}';

/* 7) pagella */
c+='.gx6-dist span:nth-child(2){background-image:'+HA+'}.gx6-dist span:nth-child(3){background-image:'+DT+';background-size:5px 5px}.gx6-dist span:nth-child(4){background-image:'+XH+'}';
c+='.gx6-leg:not(#gxPagL) i{width:18px;height:11px;border-radius:3px;vertical-align:-1px}.gx6-leg:not(#gxPagL) span:nth-child(2) i{background-image:'+HA+'!important}.gx6-leg:not(#gxPagL) span:nth-child(3) i{background-image:'+DT+'!important;background-size:5px 5px!important}.gx6-leg:not(#gxPagL) span:nth-child(4) i{background-image:'+XH+'!important}';

/* 8) letture e barre di avanzamento */
c+='.lc-bars .lc-b i.pz{background-image:'+HA+'!important}';
c+='.meter.hi .fill{background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.32) 0 5px,transparent 5px 10px),linear-gradient(90deg,#ea580c,#b42318)}';

var st=D.getElementById('ad22css');if(!st){st=D.createElement('style');st.id='ad22css';D.head.appendChild(st)}
st.textContent=c;

/* motivo per le barre a tratteggio dei grafici */
function defs(){
 if(D.getElementById('adDefs')||!D.body)return;
 var s=D.createElementNS(NS,'svg');s.id='adDefs';s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
 s.innerHTML='<defs><pattern id="adHx" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#ff8a1f"/><rect width="3" height="7" fill="'+INK+'" fill-opacity=".6"/></pattern></defs>';
 D.body.appendChild(s)}

/* mappa: lettera del lotto o simbolo della pagella dentro il segnaposto */
var VG={'#2e9e5b':'gk','#d9b52c':'gm','#ff8a1f':'ga','#ff4d5e':'gw'};
var GL={
 gk:"<path d='M10.8 15.8l4.4 4.4L23.4 10.6' fill='none' stroke='"+INK+"' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/>",
 gm:"<path d='M10.6 15.4h12.8' fill='none' stroke='"+INK+"' stroke-width='3.6' stroke-linecap='round'/>",
 ga:"<path d='M17 8.4v7.6' fill='none' stroke='"+INK+"' stroke-width='3.4' stroke-linecap='round'/><circle cx='17' cy='21' r='2' fill='"+INK+"'/>",
 gw:"<path d='M17 8.2 25 22H9z' fill='"+INK+"' stroke='"+INK+"' stroke-width='2' stroke-linejoin='round'/>"
};
function lett(n){n=String(n||'');var m=/(\d+)\s*$/.exec(n);if(m)return m[1];if(/tlr/i.test(n))return 'T';var x=n.replace(/[^A-Za-z\u00c0-\u00ff]/g,'').charAt(0);return x?x.toUpperCase():'\u2022'}
function pagOn(){try{return JSON.parse(localStorage.getItem('gc_mpag'))===true}catch(e){return false}}
function pin(){
 if(typeof mapMk==='undefined'||!mapMk||typeof mapRows==='undefined'||!mapRows)return;
 var L={},on=pagOn();mapRows.forEach(function(r){L[r.indirizzo]=r.lotto});
 Object.keys(mapMk).forEach(function(a){
  var mk=mapMk[a],el=mk&&mk.getElement&&mk.getElement();if(!el)return;
  var s=el.querySelector('svg'),p=s&&s.querySelector('path');if(!p)return;
  var f=String(p.getAttribute('fill')||'').toLowerCase(),gk=on&&VG[f]?VG[f]:'',key=(gk||'L'+(L[a]||''))+'|'+f;
  if(el.getAttribute('data-ad')===key)return;
  var old=s.querySelector('.ad-g');if(old)old.parentNode.removeChild(old);
  var t=lett(L[a]),g=gk?GL[gk]:"<text x='17' y='21' text-anchor='middle' font-family='Barlow Condensed,Arial Narrow,Arial,sans-serif' font-weight='700' font-size='"+(t.length>1?14:19)+"' fill='"+INK+"'>"+t+'</text>';
  s.insertAdjacentHTML('beforeend','<g class="ad-g">'+g+'</g>');
  s.setAttribute('class','ad-p');el.setAttribute('data-ad',key)})}
function chips(){
 [].forEach.call(D.querySelectorAll('.mp-bar .chip[data-lt] .mp-dot'),function(d){var l=lett(d.parentNode.getAttribute('data-lt'));if(d.textContent!==l)d.textContent=l})}

/* descrizioni al passaggio del mouse per i simboli sulle date */
function titoli(){
 [].forEach.call(D.querySelectorAll('td .late:not([title]),.dt.late:not([title]),.p8-d.p8-late:not([title])'),function(e){e.title='Scaduto'});
 [].forEach.call(D.querySelectorAll('td .soon:not([title]),.dt.soon:not([title])'),function(e){e.title='In scadenza'});
 [].forEach.call(D.querySelectorAll('.p8-late:not(.p8-d):not([title])'),function(e){e.title='Da guardare'})}

var busy=false,tm=0,mo=null,sv=null;
function passo(){
 if(busy)return;busy=true;
 try{
  defs();titoli();chips();
  var pane=D.querySelector('#mapbox .leaflet-marker-pane');
  if(pane&&!pane.__ad22){pane.__ad22=1;if(sv)sv.disconnect();sv=new MutationObserver(function(){setTimeout(pin,30)});sv.observe(pane,{childList:true,subtree:true,attributes:true,attributeFilter:['fill']})}
  if(pane)pin();
 }catch(e){}
 busy=false;if(mo)mo.takeRecords()}
function prog(){if(!tm)tm=setTimeout(function(){tm=0;passo()},200)}
function avvia(){if(!D.body){D.addEventListener('DOMContentLoaded',avvia,{once:true});return}
 passo();mo=new MutationObserver(prog);mo.observe(D.body,{childList:true,subtree:true})}
avvia();
})();
