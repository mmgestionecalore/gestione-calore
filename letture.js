/* Letture e consumi: legge la tabella «letture» (copia delle liste SharePoint Letture_L1, Letture_L2, Letture_TLR)
   e calcola i consumi per stagione termica (15/10 - 15/04) ripartendo ogni intervallo tra due letture per giorno. */
(function(){
try{
if(!window.GCV)return;
IC.letture='<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/><circle cx="12" cy="18" r="1.4"/><path d="M6 21h12"/>';
const LIST=['L1','L2','TLR'],NOMI={L1:'Lotto 1',L2:'Lotto 2',TLR:'Teleriscaldamento'};
const DAY=864e5,fN=(v,d)=>v==null||isNaN(v)?'–':Number(v).toLocaleString('it-IT',{maximumFractionDigits:d==null?0:d,minimumFractionDigits:0,useGrouping:'always'});
const T=s=>{const p=String(s).split('-');return Date.UTC(+p[0],+p[1]-1,+p[2])};
const fd=s=>{if(!s)return '–';const p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]};
const sLab=y=>y+'/'+String(y+1).slice(2);
const unita=a=>/\[MWh\]/i.test(a||'')?'MWh':/\[Smc\]/i.test(a||'')?'Smc':'';
const contLab=a=>{a=String(a||'');if(/CH4/i.test(a))return 'Gas CH4';const m=a.match(/Risc\.?\s*(\d*)/i);return m?'Contabilizzatore'+(m[1]?' '+m[1]:''):(a||'(senza attività)')};
const chiaveStag=t=>{const d=new Date(t),m=d.getUTCMonth()+1,g=d.getUTCDate(),y=d.getUTCFullYear();
  if(m>10||(m===10&&g>=15))return y;if(m<4||(m===4&&g<=15))return y-1;return null};
const giorniStag=(y,finoA)=>{const a=Date.UTC(y,9,15),b=Math.min(Date.UTC(y+1,3,15),finoA);return Math.max(0,Math.round((b-a)/DAY))};

async function carica(){
  /* quattro pagine insieme (fino a 4000 righe in un solo giro); se l'ultima è piena si prosegue */
  const pg=da=>sb.from('letture').select('id,lista,sp_id,impianto,attivita,lettura,data,chk,note,titolo').order('id').range(da,da+999);
  let out=[],da=0;
  for(;;){
    const rs=await Promise.all([0,1,2,3].map(i=>pg(da+i*1000)));
    let fine=false;
    for(const r of rs){if(r.error)throw r.error;out=out.concat(r.data||[]);if(!r.data||r.data.length<1000){fine=true;break}}
    if(fine)break;da+=4000;
  }
  return out}

const GG_BASE=20,GG_CONV=2404;
window.LCORE={carica:carica,caricaGG:caricaGG,elabora:elabora,chiaveStag:chiaveStag,giorniStag:giorniStag,T:T,GG_CONV:GG_CONV,GG_BASE:GG_BASE};
async function pagina(tab,sel){let out=[],da=0;for(;;){const{data,error}=await sb.from(tab).select(sel).order('giorno').range(da,da+999);if(error)throw error;out=out.concat(data||[]);if(!data||data.length<1000)break;da+=1000}return out}
async function caricaGG(){const m={};
  const[p1,p2]=await Promise.all([pagina('gradi_giorno_storico','giorno,gg').catch(()=>null),pagina('gradi_giorno','giorno,t_media,misure').catch(()=>null)]);
  if(p1)p1.forEach(x=>{m[x.giorno]=Number(x.gg)});
  if(p2)p2.forEach(x=>{if(x.misure>=100&&x.t_media!=null)m[x.giorno]=Math.max(0,GG_BASE-Number(x.t_media))});
  try{const c=JSON.parse(localStorage.getItem('gc_gg_v2')||'{}');Object.keys(c.d||{}).forEach(g=>{const x=c.d[g];if(m[g]==null&&x&&x[1]>=100)m[g]=Math.max(0,GG_BASE-x[0])})}catch(e){}
  return m}

function elabora(rows,GGD){
  const an={guasto:[],vuote:[],senzaData:[],calo:[],dupl:[],prova:[],anom:[],salto:[]},serie={};
  const memo=new Map(),giorno=t=>{let x=memo.get(t);if(!x){const y=chiaveStag(t);x={y,gg:y==null?null:GGD(new Date(t).toISOString().slice(0,10))};memo.set(t,x)}return x};
  rows.forEach(r=>{
    const imp=String(r.impianto||'').trim(),lab=r.lista+' · '+(imp||'(senza impianto)')+' · '+contLab(r.attivita);
    const tit=String(r.titolo||'');
    if(/^(test|prova)$/i.test(tit.trim()))an.prova.push({lab,d:r.data,v:r.lettura});
    if(!imp||!r.attivita){an.vuote.push({lab:r.lista+' · riga '+r.sp_id+' senza impianto o attività',d:r.data,v:r.lettura});return}
    if(r.lettura==null){an.vuote.push({lab,d:r.data,v:null});return}
    if(!r.data){an.senzaData.push({lab,d:null,v:r.lettura});return}
    if(r.chk==='GUASTO'){an.guasto.push({lab,d:r.data,v:r.lettura,n:r.note});return}
    const k=r.lista+'|'+imp+'|'+r.attivita;
    const s=serie[k]=serie[k]||{k,lista:r.lista,imp,att:r.attivita,u:unita(r.attivita),lab:contLab(r.attivita),pts:[]};
    s.pts.push({t:T(r.data),d:String(r.data).slice(0,10),v:Number(r.lettura),id:r.sp_id,n:r.note||''});
  });
  const S=Object.values(serie);
  S.forEach(s=>{
    s.pts.sort((a,b)=>a.t-b.t||a.id-b.id);
    const pul=[];
    s.pts.forEach(p=>{const l=pul[pul.length-1];
      if(l&&l.t===p.t){if(l.v!==p.v)an.dupl.push({lab:s.lista+' · '+s.imp+' · '+s.lab,d:p.d,v:p.v,n:'stessa data, valori diversi ('+fN(l.v,2)+' / '+fN(p.v,2)+'): tengo l\'ultimo inserito'});pul[pul.length-1]=p}
      else pul.push(p)});
    {const lb=s.lista+' \u00b7 '+s.imp+' \u00b7 '+s.lab;let ch=true;
     while(ch&&pul.length>2){ch=false;
      for(let i=1;i<pul.length-1;i++){const p=pul[i-1],c=pul[i],n=pul[i+1];
        if((c.v>n.v&&n.v>=p.v)||(c.v<p.v&&n.v>=p.v)){an.anom.push({lab:lb,d:c.d,v:c.v,n:'fuori sequenza tra '+fN(p.v,2)+' e '+fN(n.v,2)+': lettura scartata'});pul.splice(i,1);ch=true;break}}}}
    s.pts=pul;s.cons={};s.cov={};s.ggc={};s.ggd={};s.fuori=0;s.int=[];
    const rt=[];for(let i=1;i<pul.length;i++){const g0=Math.round((pul[i].t-pul[i-1].t)/DAY),d0=pul[i].v-pul[i-1].v;if(g0>0&&d0>0)rt.push(d0/g0)}
    rt.sort((x,y)=>x-y);const M=rt.length>=4?rt[Math.floor(rt.length/2)]:0,thr=M>0?15*M:0;
    for(let i=1;i<pul.length;i++){
      const a=pul[i-1],b=pul[i],g=Math.round((b.t-a.t)/DAY),dv=b.v-a.v,
        sost=/sostitu|nuov|cambio|azzer/i.test(b.n);
      let st='ok';
      if(dv<0||sost){st=dv<0?'calo':'sost';if(dv<0)an.calo.push({lab:s.lista+' · '+s.imp+' · '+s.lab,d:b.d,v:b.v,n:'scende da '+fN(a.v,2)+' a '+fN(b.v,2)+(b.n?' · '+b.n:'')+': intervallo escluso'})}
      if(st==='ok'&&thr&&g>0&&dv/g>thr){st='salto';an.salto.push({lab:s.lista+' \u00b7 '+s.imp+' \u00b7 '+s.lab,d:b.d,v:b.v,n:'da '+fN(a.v,2)+' a '+fN(b.v,2)+' in '+g+' giorni (oltre 15 volte il ritmo abituale): intervallo escluso'})}
      s.int.push({a:a.d,b:b.d,g,dv,st});b.st=st;
      if(st!=='ok'||g<=0)continue;
      const r=dv/g;
      for(let t=a.t+DAY;t<=b.t;t+=DAY){const dd=giorno(t),y=dd.y;if(y==null){s.fuori+=r;continue}
        s.cons[y]=(s.cons[y]||0)+r;s.cov[y]=(s.cov[y]||0)+1;const gg=dd.gg;if(gg!=null){s.ggc[y]=(s.ggc[y]||0)+gg;s.ggd[y]=(s.ggd[y]||0)+1}}
    }
    s.ult=pul.length?pul[pul.length-1].d:null;
  });
  return{S,an};
}

window.GCV.letture=async function(){
  glSkin(true);
  $('#main').innerHTML=glHero({ic:'letture',bl:'Letture',kick:'Contatori e stagioni termiche',title:'Letture e consumi',sub:'Lettura dei dati in corso…',num:'…',lab:'contatori'});
  if(modoOff){$('#main').insertAdjacentHTML('beforeend','<p class="muted">Servono i dati in rete.</p>');return}
  let rows,GGM={};try{[rows,GGM]=await Promise.all([carica(),caricaGG()])}catch(e){$('#main').insertAdjacentHTML('beforeend','<p class="late">Non riesco a leggere le letture ('+esc(e.message||String(e))+').</p>');return}
  if(corrente!=='letture')return;
  const{S,an}=elabora(rows,g=>GGM[g]==null?null:GGM[g]),oggiT=T(oggi()),annoCorr=(()=>{const c=chiaveStag(oggiT);return c==null?new Date(oggiT).getUTCFullYear()-(new Date(oggiT).getUTCMonth()<6?1:0):c})();
  const tutteY=new Set();S.forEach(s=>Object.keys(s.cons).forEach(y=>tutteY.add(+y)));
  const anni=[];for(let y=Math.min(...tutteY,annoCorr);y<=annoCorr;y++)anni.push(y);
  const GGS={};Object.keys(GGM).forEach(g=>{const y=chiaveStag(T(g));if(y==null)return;const o=GGS[y]=GGS[y]||{gg:0,n:0};o.gg+=GGM[g];o.n++});
  const nz=(s,y)=>{const c=s.cons[y],gc=s.ggc[y];if(!(c>0)||!(gc>0)||(s.ggd[y]||0)<0.9*(s.cov[y]||1)||pesa(s,y)<.5)return null;return{spec:c/gc,norm:c/gc*GG_CONV}};
  const pesa=(s,y)=>{const att=giorniStag(y,oggiT);return att?Math.min(1,(s.cov[y]||0)/att):0};
  const ultimaGlobale=S.reduce((m,s)=>s.ult>m?s.ult:m,'');
  let st={lotto:'',y:null,q:'',ap:{},m:'s'};
  const haDati=y=>S.some(s=>s.cons[y]>0);
  st.y=anni.slice().reverse().find(y=>giorniStag(y,oggiT)>=170&&haDati(y))||annoCorr;

  const css=document.getElementById('lcStyle')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'lcStyle'}));
  css.textContent=
  '.lc-ch{display:flex;flex-wrap:wrap;gap:.4rem;margin:.7rem 0}.lc-ch .chip.on{background:#ffc247;color:#2b1204;border-color:#ffc247}'+
  '.lc-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.8rem;margin:.8rem 0}.lc-k .card{margin:0;padding:.9rem 1rem}'+
  '.lc-k h4{margin:0 0 .2rem;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.75;font-weight:600}'+
  '.lc-big{font:700 2rem/1.1 "Barlow Condensed",system-ui;color:#ffc247}.lc-big small{font-size:.9rem;font-weight:500;opacity:.8;margin-left:.25rem}'+
  '.lc-s{font-size:12px;opacity:.8;margin-top:.25rem}.lc-up{color:#ff8a6b}.lc-dn{color:#7fdc8a}'+
  '.lc-bars{display:flex;align-items:flex-end;gap:6px;height:120px;margin-top:.6rem}.lc-b{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;min-width:0}'+
  '.lc-b i{display:block;width:100%;max-width:38px;background:#ff8a1f;border-radius:4px 4px 0 0;min-height:2px}.lc-b i.pz{background:rgba(255,138,31,.45)}.lc-b i.sel{box-shadow:0 0 0 2px #ffc247}'+
  '.lc-b span{font-size:10px;opacity:.75;margin-top:3px;white-space:nowrap}.lc-b em{font-style:normal;font-size:10px;margin-bottom:2px;white-space:nowrap}'+
  '.lc-t{width:100%;border-collapse:collapse;font-size:13px}.lc-t th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;opacity:.7;padding:.4rem .5rem;border-bottom:1px solid var(--bd)}'+
  '.lc-t td{padding:.4rem .5rem;border-bottom:1px solid var(--bd);vertical-align:top}.lc-t .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.lc-t tr.lc-r{cursor:pointer}.lc-t tr.lc-r:hover td{background:rgba(255,170,70,.08)}'+
  '.lc-t .sm{font-size:11px;opacity:.7;display:block}.lc-dt td{background:rgba(0,0,0,.18);padding:.6rem .8rem}.lc-dt table{width:100%;font-size:12px}.lc-dt td,.lc-dt th{padding:.2rem .4rem;border:0}'+
  '.lc-w{overflow:auto}.lc-q{width:100%;max-width:320px;box-sizing:border-box}.lc-pill{display:inline-block;font-size:10px;padding:0 .4rem;border-radius:8px;border:1px solid var(--bd);margin-left:.3rem;opacity:.85}'+
  '.lc-an summary{cursor:pointer;padding:.35rem 0}.lc-an .lst{max-height:240px;overflow:auto;margin:.3rem 0}.lc-two{display:flex;gap:1.2rem;flex-wrap:wrap}.lc-l{font-size:11px;opacity:.7;text-transform:uppercase;letter-spacing:.05em}.lc-nz{color:#7fd6e8}';

  function sommaGruppo(s_,y){ // consumo secco e normalizzato della stagione y, con confronto omogeneo su y-1
    let tot=0,n=0,cp=0,a=0,b=0,nc=0,nt=0,nn=0,na=0,nb=0,ncn=0;
    s_.forEach(s=>{const c=s.cons[y];if(c>0){tot+=c;n++;cp+=pesa(s,y)}
      const c0=s.cons[y-1];if(c>0&&c0>0&&pesa(s,y)>=.8&&pesa(s,y-1)>=.8){a+=c;b+=c0;nc++}
      const z=nz(s,y);if(z){nt+=z.norm;nn++;const z0=nz(s,y-1);if(z0&&pesa(s,y)>=.5&&pesa(s,y-1)>=.5){na+=z.norm;nb+=z0.norm;ncn++}}});
    return{tot,n,cp:n?cp/n:0,d:nc?(a-b)/b:null,nc,nt,nn,dn:ncn?(na-nb)/nb:null,ncn}}

  function disegna(){
    const Sf=S.filter(s=>(!st.lotto||s.lista===st.lotto));
    const gruppi=[];LIST.forEach(l=>{if(st.lotto&&st.lotto!==l)return;const us={};S.filter(s=>s.lista===l&&s.u).forEach(s=>us[s.u]=1);Object.keys(us).forEach(u=>gruppi.push({l,u,s:S.filter(s=>s.lista===l&&s.u===u)}))});
    const chip=(a,v,l,on)=>'<button type="button" class="chip'+(on?' on':'')+'" data-'+a+'="'+v+'">'+l+'</button>';
    let h='<div class="lc-ch">'+chip('lt','',"Tutti",!st.lotto)+LIST.map(l=>chip('lt',l,NOMI[l],st.lotto===l)).join('')+'</div>';
    h+='<div class="lc-ch">'+anni.slice().reverse().map(y=>chip('y',y,sLab(y)+(y===annoCorr?' · in corso':''),st.y===y)).join('')+'</div>';
    h+='<div class="lc-ch">'+chip('m','s','Grafico: consumi secchi',st.m!=='n')+chip('m','n','Grafico: normalizzati ai GG',st.m==='n')+'</div>';
    const gs=GGS[st.y];h+='<p class="muted" style="margin:.2rem 0 .6rem">Gradi giorno stagione '+sLab(st.y)+': '+(gs?fN(gs.gg)+' su '+fN(GG_CONV)+' convenzionali di Milano ('+gs.n+' giorni con dato)':'non disponibili')+'. Normalizzato = consumo per grado giorno × '+fN(GG_CONV)+'.</p>';
    // schede riassuntive
    h+='<div class="lc-k">'+gruppi.map(g=>{const r=sommaGruppo(g.s,st.y),dc=g.u==='MWh'?1:0;
      const dv=(x,txt)=>x==null?'':'<div class="lc-s"><span class="'+(x>0?'lc-up':'lc-dn')+'">'+(x>0?'+':'')+fN(x*100,1)+'%</span> '+txt+'</div>';
      return '<div class="card"><h4>'+NOMI[g.l]+' \u00b7 '+(g.u==='Smc'?'gas (Smc)':'calore (MWh)')+'</h4>'+
      '<div class="lc-two"><div><div class="lc-l">Secco</div><div class="lc-big">'+fN(r.tot,dc)+'<small>'+g.u+'</small></div></div>'+
      '<div><div class="lc-l">Normalizzato ai GG</div><div class="lc-big lc-nz">'+(r.nn?fN(r.nt,dc):'\u2013')+'<small>'+g.u+'</small></div></div></div>'+
      '<div class="lc-s">'+r.n+' contatori \u00b7 copertura letture '+fN(r.cp*100)+'%'+(r.nn?' \u00b7 '+fN(r.nt/GG_CONV,dc?2:1)+' '+g.u+' per GG':'')+'</div>'+
      dv(r.d,'secco rispetto a '+sLab(st.y-1)+' ('+r.nc+' contatori con copertura \u226580%)')+
      dv(r.dn,'normalizzato ai GG rispetto a '+sLab(st.y-1)+' ('+r.ncn+' contatori)')+
      '<div class="lc-bars">'+(()=>{const v=anni.map(y=>({y,r:sommaGruppo(g.s,y)})),val=x=>st.m==='n'?x.r.nt:x.r.tot;const mx=Math.max(1,...v.map(val));return v.map(x=>{const q=val(x);return '<div class="lc-b" title="'+sLab(x.y)+': secco '+fN(x.r.tot,dc)+' \u00b7 normalizzato '+(x.r.nn?fN(x.r.nt,dc):'\u2013')+' '+g.u+' \u00b7 copertura '+fN(x.r.cp*100)+'%"><em>'+(q?fN(q/(dc?1:1000),0)+(dc?'':'k'):'')+'</em><i class="'+(x.r.cp<.7?'pz ':'')+(x.y===st.y?'sel':'')+'" style="height:'+Math.round(q/mx*90)+'px"></i><span>'+String(x.y).slice(2)+'/'+String(x.y+1).slice(2)+'</span></div>'}).join('')})()+'</div>'+
      '<div class="lc-s">Barre chiare e tratteggiate: stagione con copertura delle letture sotto il 70%.</div></div>'}).join('')+'</div>';
    // tabella
    const q=st.q.toLowerCase();
    const R=Sf.filter(s=>(s.cons[st.y]>0||s.cov[st.y]>0)&&(!q||(s.imp+' '+s.lab).toLowerCase().includes(q))).sort((a,b)=>(b.cons[st.y]||0)-(a.cons[st.y]||0));
    h+='<div class="card"><h3 style="margin-top:0">Consumi per impianto · stagione '+sLab(st.y)+' <span class="muted">('+R.length+')</span></h3>'+
      '<p class="muted" style="margin:.2rem 0 .6rem">Ogni intervallo tra due letture è ripartito per giorno; contano solo i giorni dal 15/10 al 15/04. Letture «GUASTO», cali e sostituzioni sono escluse dal calcolo. «Per GG» è il consumo diviso per i gradi giorno dei soli giorni coperti dalle letture; «Normalizzato» lo riporta ai '+fN(GG_CONV)+' GG convenzionali di Milano, così le stagioni si confrontano a parità di freddo.</p>'+
      '<input type="search" class="lc-q" id="lcQ" placeholder="Cerca impianto…" value="'+esc(st.q)+'"><div class="lc-w"><table class="lc-t"><thead><tr><th>Impianto</th><th>Contatore</th><th class="n">Secco</th><th class="n">Per GG</th><th class="n">Normalizzato</th><th class="n">Var. secca</th><th class="n">Var. norm.</th><th class="n">Copertura</th><th class="n">Ultima lettura</th></tr></thead><tbody>'+
      R.map(s=>{const c=s.cons[st.y]||0,c0=s.cons[st.y-1]||0,p=pesa(s,st.y),p0=pesa(s,st.y-1),ok=c>0&&c0>0&&p>=.8&&p0>=.8,v=ok?(c-c0)/c0:null,dd=s.u==='MWh'?1:0,z=nz(s,st.y),z0=nz(s,st.y-1),vn=z&&z0&&p>=.5&&p0>=.5?(z.norm-z0.norm)/z0.norm:null,vf=x=>x==null?'\u2013':'<span class="'+(x>0?'lc-up':'lc-dn')+'">'+(x>0?'+':'')+fN(x*100,1)+'%</span>';
        return '<tr class="lc-r" data-k="'+esc(s.k)+'"><td><b>'+esc(s.imp)+'</b><span class="sm">'+NOMI[s.lista]+'</span></td><td>'+esc(s.lab)+'</td><td class="n">'+fN(c,dd)+' '+s.u+'</td><td class="n">'+(z?fN(z.spec,dd?3:1):'\u2013')+'</td><td class="n">'+(z?fN(z.norm,dd)+' '+s.u:'\u2013')+'</td><td class="n">'+vf(v)+'</td><td class="n">'+vf(vn)+'</td><td class="n">'+fN(p*100)+'%'+(p<.7?'<span class="lc-pill">parziale</span>':'')+'</td><td class="n">'+fd(s.ult)+'</td></tr>'+
        (st.ap[s.k]?'<tr class="lc-dt"><td colspan="9">'+dettaglio(s)+'</td></tr>':'')}).join('')+
      (R.length?'':'<tr><td colspan="9" class="muted">Nessun consumo calcolabile per questa stagione e questo filtro.</td></tr>')+'</tbody></table></div></div>';
    // da leggere
    const soglia=T((annoCorr)+'-09-15');
    const mancanti=Sf.filter(s=>T(s.ult)<soglia).sort((a,b)=>a.ult.localeCompare(b.ult));
    h+='<div class="card" style="margin-top:.8rem"><h3 style="margin-top:0">Letture di inizio stagione '+sLab(annoCorr)+' mancanti <span class="muted">('+mancanti.length+' contatori su '+Sf.length+')</span></h3>'+
      '<p class="muted" style="margin:.2rem 0 .4rem">Contatori senza nessuna lettura dal 15/09/'+annoCorr+': senza la lettura di partenza i consumi della nuova stagione non si possono calcolare.</p>'+
      (mancanti.length?'<details class="lc-an"><summary>Mostra elenco</summary><ul class="lst">'+mancanti.map(s=>'<li>'+NOMI[s.lista]+' · '+esc(s.imp)+' · '+esc(s.lab)+' — ultima lettura '+fd(s.ult)+'</li>').join('')+'</ul></details>':'<p class="muted">Tutti i contatori hanno una lettura recente.</p>')+'</div>';
    // anomalie
    const scost=S.map(s=>{const z=nz(s,st.y),z0=nz(s,st.y-1);if(!z||!z0||pesa(s,st.y)<.5||pesa(s,st.y-1)<.5)return null;const v=(z.norm-z0.norm)/z0.norm;if(Math.abs(v)<.25)return null;const dd=s.u==='MWh'?1:0;return{lab:s.lista+' · '+s.imp+' · '+s.lab,d:s.ult,v:null,_v:v,n:(v>0?'+':'')+fN(v*100,0)+'% rispetto a '+sLab(st.y-1)+' ('+fN(z0.norm,dd)+' → '+fN(z.norm,dd)+' '+s.u+')'}}).filter(Boolean).sort((a,b)=>Math.abs(b._v)-Math.abs(a._v));
const sezA=[['GUASTO','Letture segnate GUASTO (escluse dal calcolo)',an.guasto],['calo','Letture più basse della precedente (contatore sostituito o azzerato)',an.calo],['salto','Salti anomali (probabile virgola dei decimali mancante o errore di battitura, esclusi dal calcolo)',an.salto],['anom','Letture fuori sequenza (probabile errore di battitura, scartate dal calcolo)',an.anom],['dup','Doppioni con valori diversi nello stesso giorno',an.dupl],['vuote','Righe senza valore di lettura o senza impianto',an.vuote],['sd','Righe senza data',an.senzaData],['prova','Righe di prova (titolo «test»)',an.prova],['scost','Scostamenti forti rispetto alla stagione precedente (normalizzati ai gradi giorno, oltre il 25%)',scost]];
    const fa=a=>st.lotto?a.filter(x=>x.lab.indexOf(st.lotto+' ·')===0):a;
    h+='<div class="card" style="margin-top:.8rem"><h3 style="margin-top:0">Dati da controllare</h3>'+sezA.map(([k,t,a])=>{a=fa(a);return '<details class="lc-an"><summary><span class="qd-n '+(a.length?'wa':'ok')+'">'+a.length+'</span> '+t+'</summary>'+(a.length?'<ul class="lst">'+a.map(x=>'<li>'+esc(x.lab)+' · '+fd(x.d)+(x.v!=null?' · '+fN(x.v,2):'')+(x.n?' · '+esc(x.n):'')+'</li>').join('')+'</ul>':'')+'</details>'}).join('')+'</div>';
    h+='<p class="muted" style="margin-top:.8rem">Dati copiati dalle liste SharePoint Letture_L1, Letture_L2 e Letture_TLR; ultima lettura presente: '+fd(ultimaGlobale)+'. Le liste originali non vengono modificate.</p>';
    const box=document.getElementById('lcBody');box.innerHTML=h;
    box.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{st.lotto=b.dataset.lt;disegna()});
    box.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{st.y=+b.dataset.y;disegna()});
    box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{st.m=b.dataset.m;disegna()});
    box.querySelectorAll('tr.lc-r').forEach(r=>r.onclick=()=>{const k=r.dataset.k;st.ap[k]=!st.ap[k];disegna()});
    const qi=document.getElementById('lcQ');if(qi)qi.oninput=()=>{st.q=qi.value;const p=qi.selectionStart;disegna();const n=document.getElementById('lcQ');n.focus();n.setSelectionRange(p,p)};
  }
  function grafico(s){
const p=s.pts;if(p.length<2)return '';
const W=620,H=130,m=26,t0=p[0].t,t1=p[p.length-1].t,vs=p.map(x=>x.v),v0=Math.min(...vs),v1=Math.max(...vs);
const X=t=>m+(t1===t0?0:(t-t0)/(t1-t0))*(W-2*m),Y=v=>H-m+4-(v1===v0?.5:(v-v0)/(v1-v0))*(H-2*m);
const dd=s.u==='MWh'?1:0,tx=(x,y,a,txt)=>'<text x="'+x+'" y="'+y+'" font-size="10" text-anchor="'+a+'" fill="currentColor" opacity=".7">'+txt+'</text>';
const l=p.map(x=>X(x.t).toFixed(1)+','+Y(x.v).toFixed(1)).join(' ');
const pt=p.map(x=>{const bad=x.st&&x.st!=='ok';return '<circle cx="'+X(x.t).toFixed(1)+'" cy="'+Y(x.v).toFixed(1)+'" r="'+(bad?4.5:2.5)+'" fill="'+(bad?'#ff8a6b':'#ffc247')+'"><title>'+fd(x.d)+': '+fN(x.v,2)+(bad?' ('+x.st+')':'')+'</title></circle>'}).join('');
return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;max-width:640px;height:auto;display:block;margin:.2rem 0 .6rem"><polyline points="'+l+'" fill="none" stroke="#ff8a1f" stroke-width="1.6"/>'+pt+tx(m,12,'start',fN(v1,dd)+' '+s.u)+tx(m,H-m-2,'start',fN(v0,dd)+' '+s.u)+tx(m,H-2,'start',fd(p[0].d))+tx(W-m,H-2,'end',fd(p[p.length-1].d))+'</svg><div class="lc-s" style="margin-bottom:.4rem">Andamento delle letture. I punti rossi sono intervalli esclusi dal calcolo (calo, salto anomalo o sostituzione).</div>'}
function dettaglio(s){
    return grafico(s)+'<table><thead><tr><th>Data</th><th class="n">Lettura ('+s.u+')</th><th class="n">Giorni</th><th class="n">Consumo</th><th>Esito</th><th>Note</th></tr></thead><tbody>'+
      s.pts.slice().reverse().map((p,i,arr)=>{const iv=s.int.find(x=>x.b===p.d);
        return '<tr><td>'+fd(p.d)+'</td><td class="n">'+fN(p.v,2)+'</td><td class="n">'+(iv?iv.g:'–')+'</td><td class="n">'+(iv?fN(iv.dv,s.u==='MWh'?2:0):'–')+'</td><td>'+(iv?(iv.st==='ok'?'ok':iv.st==='calo'?'calo: escluso':iv.st==='salto'?'salto anomalo: escluso':'sostituzione: escluso'):'prima lettura')+'</td><td>'+esc(p.n)+'</td></tr>'}).join('')+'</tbody></table>'}

  $('#main').innerHTML=glHero({ic:'letture',bl:'Letture',kick:'Contatori e stagioni termiche',title:'Letture e consumi',sub:rows.length.toLocaleString('it-IT')+' letture da SharePoint · stagione in corso '+sLab(annoCorr),num:String(S.length),lab:'contatori'})+'<div id="lcBody"></div>';
  disegna();
};

/* pulsante nella barra, prima di «Altro» */
(function(){const nav=document.getElementById('nav');if(!nav)return;
  const metti=()=>{const alt=nav.querySelector('button[data-k=altro]');if(!alt||nav.querySelector('button[data-k=letture]'))return;
    const b=document.createElement('button');b.innerHTML=ico('letture')+'<span>Letture</span>';b.dataset.k='letture';b.onclick=()=>apri('letture');nav.insertBefore(b,alt)};
  new MutationObserver(metti).observe(nav,{childList:true});metti()})();
}catch(e){try{console.error('letture',e)}catch(_){}}
})();
