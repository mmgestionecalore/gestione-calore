(function(){
var D=document,H=D.documentElement;function $(i){return D.getElementById(i)}
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function hue(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h}
var svg="<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' fill='none' stroke='#ffd6a5' stroke-width='1.2'>"+
 "<ellipse cx='300' cy='300' rx='270' ry='220' transform='rotate(20 300 300)'/><ellipse cx='300' cy='300' rx='215' ry='170' transform='rotate(24 300 300)'/><ellipse cx='300' cy='300' rx='160' ry='120' transform='rotate(28 300 300)'/><ellipse cx='300' cy='300' rx='105' ry='72' transform='rotate(32 300 300)'/><ellipse cx='300' cy='300' rx='55' ry='34' transform='rotate(36 300 300)'/>"+
 "<g><circle cx='0' cy='0' r='90'/><circle cx='0' cy='0' r='140'/><circle cx='0' cy='0' r='190'/><circle cx='600' cy='0' r='90'/><circle cx='600' cy='0' r='140'/><circle cx='600' cy='0' r='190'/><circle cx='0' cy='600' r='90'/><circle cx='0' cy='600' r='140'/><circle cx='0' cy='600' r='190'/><circle cx='600' cy='600' r='90'/><circle cx='600' cy='600' r='140'/><circle cx='600' cy='600' r='190'/></g></svg>";
var css='.p19-live{display:inline-flex;align-items:center;gap:8px;font-size:13px;margin-top:6px;opacity:.92}.p19-live i{width:9px;height:9px;border-radius:50%;background:#22c55e;display:inline-block}.p19-live.off i{background:#94a3b8}'+
'.p10-pn,.p13-pn{background:color-mix(in srgb,var(--card) 84%,transparent)!important;-webkit-backdrop-filter:blur(14px) saturate(1.25);backdrop-filter:blur(14px) saturate(1.25);box-shadow:0 18px 50px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.18)!important;border:1px solid color-mix(in srgb,var(--bd) 70%,transparent)}.p10-ov,.p13-ov{-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}'+
'.p19-fc{display:inline-block;margin:2px 0 8px;padding:3px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#fff;background:hsl(var(--h) 70% 42%);box-shadow:0 2px 10px hsl(var(--h) 70% 42% / .45)}'+
'html[data-tema="scuro"] .kpi b,html[data-tema="scuro"] .ho-n b{text-shadow:0 0 12px currentColor}html[data-tema="scuro"] .card{box-shadow:0 0 0 1px rgba(255,160,60,.10),0 10px 34px rgba(255,110,0,.07)}html[data-tema="scuro"] .kpi.ok b{text-shadow:0 0 14px var(--ok)}html[data-tema="scuro"] .kpi.ko b{text-shadow:0 0 14px var(--ko)}html[data-tema="scuro"] .kpi.wa b{text-shadow:0 0 14px var(--wa)}html[data-tema="scuro"] .p19-live i{box-shadow:0 0 8px #22c55e}'+
'.p19-av{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;margin-right:8px;font-size:11px;font-weight:700;color:#fff;vertical-align:middle;flex:none}'+
'html.p19-oggi #main{position:relative;overflow:clip}html.p19-oggi #main::before{content:"";position:absolute;left:-600px;top:-600px;right:0;bottom:0;pointer-events:none;opacity:.07;z-index:0;background:url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 0 0/600px 600px}'+
'#p19pt{position:fixed;left:50%;top:0;width:46px;height:46px;margin-left:-23px;border-radius:50%;background:var(--card);box-shadow:0 6px 20px rgba(0,0,0,.3);z-index:100001;display:flex;align-items:center;justify-content:center;transform:translateY(-60px);pointer-events:none}#p19pt.spin svg{animation:p19-spin .8s linear infinite}@keyframes p19-spin{to{transform:rotate(360deg)}}';
if(!RM)css+='@keyframes p19-glow{0%,100%{text-shadow:0 0 14px var(--g,rgba(249,115,22,.35))}50%{text-shadow:0 0 30px var(--g,rgba(249,115,22,.7))}}.ho-n b{animation:p19-glow 3.2s ease-in-out infinite}'+
'@keyframes p19-pulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,.6)}100%{box-shadow:0 0 0 10px rgba(34,197,94,0)}}.p19-live:not(.off) i{animation:p19-pulse 1.8s ease-out infinite}'+
'@keyframes p19-flame{0%{transform:scale(1) rotate(-1.5deg);filter:brightness(1)}100%{transform:scale(1.07) rotate(1.5deg);filter:brightness(1.3)}}html.p19-season .brand svg{transform-origin:50% 90%;animation:p19-flame 2.2s ease-in-out infinite alternate}'+
'@keyframes p19-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}#main.p19-in{animation:p19-in .26s ease-out}'+
'@keyframes p19-drift{to{transform:translate(600px,600px)}}html.p19-oggi #main::before{animation:p19-drift 140s linear infinite}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
function inStag(){var d=new Date(),m=d.getMonth()+1,g=d.getDate();return m>10||(m===10&&g>=15)||m<4||(m===4&&g<=15)}
function stagione(){var s=inStag();H.classList.toggle('p19-season',s)}
function oggi(){var s=/^#?(oggi)?$/.test(location.hash);H.classList.toggle('p19-oggi',s)}
function hero(){
 var old=$('p19lv');if(!H.classList.contains('p19-oggi')||!/giorni/i.test((D.querySelector('.ho-n')||{}).parentNode?D.querySelector('.ho-n').parentNode.textContent:'')){if(old)old.remove();return}var b=D.querySelector('.ho-n b');if(!b)return;var n=parseInt(b.textContent,10);if(isNaN(n))return;
 var col=n<30?'#ef4444':n<60?'#f59e0b':'';if(b.style.color!==col)b.style.color=col;
 var g=col?col+'aa':'';if(g)b.style.setProperty('--g',g);else b.style.removeProperty('--g');
 var p=b.closest('.ho-n');if(p&&!$('p19lv')){var l=D.createElement('div');l.id='p19lv';l.className='p19-live'+(inStag()?'':' off');l.innerHTML='<i></i>'+(inStag()?'Stagione termica in corso':'Fuori stagione');p.parentNode.insertBefore(l,p.nextSibling)}
}
var AN={};
function conta(){
 if(RM)return;
 [].forEach.call(D.querySelectorAll('.kpis .kpi b'),function(b,i){
  if(b.dataset.p19a==='1')return;var t=b.textContent.trim();if(!/^\d{1,5}$/.test(t))return;
  if(b.dataset.p19===t)return;b.dataset.p19=t;var now=Date.now(),k=i+'|'+t;if(AN[k]&&now-AN[k]<30000)return;AN[k]=now;
  var to=+t;if(to<2)return;b.dataset.p19a='1';
  (function f(){var p=Math.min(1,(Date.now()-now)/700),e=1-Math.pow(1-p,3);b.textContent=String(Math.round(to*e));if(p<1)requestAnimationFrame(f);else{b.textContent=t;delete b.dataset.p19a}})();
 });
}
function transiz(){var m=$('main');if(!m||RM)return;m.classList.remove('p19-in');void m.offsetWidth;m.classList.add('p19-in');setTimeout(function(){m.classList.remove('p19-in')},450)}
function fornitoreDi(c){
 var els=[].slice.call(c.querySelectorAll('.p10-kv span,dt'));
 for(var i=0;i<els.length;i++){if(/^fornitore:?$/i.test(els[i].textContent.trim())){var v=els[i].nextElementSibling;if(v)return v.textContent.trim()}}return '';
}
function chipF(){
 var cs=[];var b=$('p10b');if(b&&b.querySelector('h3'))cs.push([b,b.querySelector('h3')]);
 var dl=$('dlg');if(dl&&dl.open){var h=dl.querySelector('h3.gc-sec');if(h)cs.push([dl,h])}
 cs.forEach(function(x){var c=x[0],h=x[1];var f=fornitoreDi(c);if(!f)return;var ex=c.querySelector('.p19-fc');
  if(ex&&ex.dataset.f===f)return;if(ex)ex.remove();
  var s=D.createElement('span');s.className='p19-fc';s.dataset.f=f;var l=f.toLowerCase();
  var hh=/innova/.test(l)?24:/renovit/.test(l)?205:/a2a/.test(l)?150:hue(f);s.style.setProperty('--h',hh);s.textContent=f;h.parentNode.insertBefore(s,h.nextSibling)});
}
function iniz(n){var p=String(n||'').replace(/[★☆]/g,'').trim().split(/\s+/).filter(Boolean);return ((p[0]||'?').charAt(0)+(p[1]?p[1].charAt(0):'')).toUpperCase()}
function mk(nome,gruppo){var s=D.createElement('span');s.className='p19-av';s.textContent=iniz(nome);s.style.background='hsl('+hue(gruppo)+' 55% 42%)';return s}
function avatar(){
 var m=$('main');var t=m&&m.querySelector('.tw table');
 if(t&&location.hash.indexOf('#contatti')===0)[].slice.call(t.rows,1).forEach(function(r){
  if(r.dataset.p19||!r.cells[0])return;r.dataset.p19='1';var c=r.cells[0];var a=mk(c.textContent,r.cells[2]?r.cells[2].textContent.trim():'');
  var star=c.querySelector('.p18-st');if(star)star.parentNode.insertBefore(a,star.nextSibling);else c.insertBefore(a,c.firstChild)});
 [].forEach.call(D.querySelectorAll('#p18pe .p16-g b'),function(b){if(b.previousElementSibling&&b.previousElementSibling.classList.contains('p19-av'))return;
  var d=b.closest('details');var g=d?d.querySelector('summary').textContent.replace(/\s*\(\d+\)\s*$/,''):'';b.parentNode.insertBefore(mk(b.textContent,g),b)});
}
function confetti(){
 if(RM)return;var c=D.createElement('canvas');c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:100002';
 var W=c.width=innerWidth,Hh=c.height=innerHeight;D.body.appendChild(c);var x=c.getContext('2d');
 var col=['#f97316','#fbbf24','#22c55e','#38bdf8','#e11d48'],P=[];
 for(var i=0;i<70;i++)P.push({x:W/2,y:Hh*0.35,vx:(Math.random()-.5)*9,vy:-Math.random()*9-3,r:3+Math.random()*4,c:col[i%5],a:Math.random()*6});
 var t0=Date.now();(function f(){var t=(Date.now()-t0)/1000;x.clearRect(0,0,W,Hh);
  P.forEach(function(p){p.vy+=.28;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.globalAlpha=Math.max(0,1-t/1.8);x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});
  if(t<1.8)requestAnimationFrame(f);else c.remove()})();
}
// pull to refresh
var PT={y:0,on:false,dy:0};
function ptEl(){var e=$('p19pt');if(e)return e;e=D.createElement('div');e.id='p19pt';
 e.innerHTML="<svg width='26' height='26' viewBox='0 0 24 24'><defs><linearGradient id='p19g' x1='0' y1='1' x2='0' y2='0'><stop id='p19s1' offset='0' stop-color='#f97316'/><stop id='p19s2' offset='0' stop-color='#94a3b8'/></linearGradient></defs><path fill='url(#p19g)' d='M12 2c1 4-3 6-3 10a5 5 0 0 0 10 0c0-2-1-3-2-5 0 2-1 3-2 3 1-3 0-6-3-8z'/></svg>";
 D.body.appendChild(e);return e}
function ptSet(p){var e=ptEl();e.style.transform='translateY('+(Math.min(p,1)*80-56)+'px)';var a=$('p19s1'),b=$('p19s2');if(a){a.setAttribute('offset',Math.min(p,1));b.setAttribute('offset',Math.min(p,1))}}
function libero(){return !D.querySelector('.p10-ov,#p13ov,dialog[open]')}
if('ontouchstart' in window){
 D.addEventListener('touchstart',function(e){PT.on=false;if(window.scrollY>0||!libero()||e.touches.length!==1)return;var t=e.target;if(t.closest&&t.closest('input,textarea,select,.tw'))return;PT.y=e.touches[0].clientY;PT.on=true;PT.dy=0},{passive:true});
 D.addEventListener('touchmove',function(e){if(!PT.on)return;if(window.scrollY>0){PT.on=false;ptSet(0);return}var dy=e.touches[0].clientY-PT.y;if(dy<=0){ptSet(0);return}PT.dy=dy;ptSet(dy/110)},{passive:true});
 D.addEventListener('touchend',function(){if(!PT.on)return;PT.on=false;if(PT.dy>=110){var e=ptEl();e.classList.add('spin');e.style.transform='translateY(24px)';setTimeout(function(){location.reload()},350)}else ptSet(0)},{passive:true});
}
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pd]');if(!b)return;var pm=$('p13pm');if(!pm)return;if(pm.querySelectorAll('[data-pd]').length===1)setTimeout(confetti,900)},true);
window.addEventListener('hashchange',function(){oggi();transiz();setTimeout(passo,300)});
var tm=null;function passo(){hero();conta();chipF();avatar();oggi()}
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(passo,250)}).observe(D.body,{childList:true,subtree:true});
stagione();oggi();setTimeout(passo,900);
})();
