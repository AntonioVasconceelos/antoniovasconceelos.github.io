/* Session-only shared period. Each module remains authoritative for coverage and sector labels. */
(() => {
 'use strict';
 const id=s=>document.getElementById(s);
 const modules={
  auditoriaModulo:{month:'mes',sector:'setor',year:'ano'},
  metas:{month:'metasPeriodo',sector:'metasSetor',year:2026},
  notificacoes:{month:'notificacoesPeriodo',year:2026}
 };
 const norm=s=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
 const valid=(y,m)=>Number.isInteger(y)&&y>=2000&&y<=2100&&Number.isInteger(m)&&m>=0&&m<=12;
 const qs=new URLSearchParams(location.search), initialYear=Number(qs.get('r_ano')),initialMonth=Number(qs.get('r_mes'));
 const initialCode=qs.get('r_setor')||'';
 const allowedHashes=new Set(['#dashboard','#metas','#notificacoes']);
 const initial=allowedHashes.has(location.hash)&&qs.has('r_ano')&&qs.has('r_mes')&&valid(initialYear,initialMonth)
   ? {y:initialYear,m:initialMonth,s:'',code:/^[0-9a-f]{8}$/.test(initialCode)?initialCode:''}:null;
 let state=initial,active='',applying=false;
 function code(s){
   let h=2166136261;
   for(const ch of norm(s))h=Math.imul(h^ch.codePointAt(0),16777619);
   return (h>>>0).toString(16).padStart(8,'0');
 }
 const year=d=>typeof d.year==='number'?d.year:Number(id(d.year)?.value);
 const label=new Intl.DateTimeFormat('pt-BR',{month:'long',timeZone:'UTC'});
 function caption(drawSector=null){
   queueMicrotask(()=>window.dispatchEvent(new Event('portal-recorte')));
   const badge=id('recorteCompartilhado');if(!badge)return;
   const d=modules[active];
   badge.hidden=!d||!state;
   if(badge.hidden){badge.textContent='';return;}
   if(state.y!==year(d)){badge.textContent=year(d)?'O recorte de '+state.y+' não foi aplicado: esta aba está aberta em '+year(d)+'.':'';badge.hidden=!badge.textContent;return;}
   const s=state.s;
   const sel=d.sector&&id(d.sector);
   const has=sel&&[...sel.options].some(o=>o.value&&norm(o.value)===norm(s));
   let text='Período entre abas: '+(state.m?label.format(new Date(Date.UTC(state.y,state.m-1,1)))+' de '+state.y:'ano inteiro · '+state.y);
   if(s&&has)text+=' · '+(drawSector||[...sel.options].find(o=>o.value&&norm(o.value)===norm(s)).value);
   else if(s||state.code)text+=' · Esta aba não aplica o setor selecionado';
   badge.textContent=text;
 }
 function set(section,y,m,sector) {
   if(applying||active!==section||!valid(y,m))return;
   state={y,m,s:typeof sector==='string'?sector:(state?.y===y?state.s:''),code:typeof sector==='string'?'':(state?.y===y?state.code:'')};
   caption();
 }
 function capture(section){
   const d=modules[section];if(!d)return;
   const m=id(d.month),s=d.sector&&id(d.sector);
   if(!m||m.disabled||!m.options.length)return;
   // A nonmatching/hidden sector must not erase the remembered sector on a period-only interaction.
   const picked=s&&!s.hidden&&s.value?s.value:undefined;
   set(section,year(d),Number(m.value),picked);
 }
 function dispatch(el){el.dispatchEvent(new Event('change',{bubbles:true}));}
 function restore(section){
   if(active!==section)return;
   if(!state){caption();return;}
   const d=modules[section];if(!d)return;
   const m=id(d.month),s=d.sector&&id(d.sector);
   if(!m||m.disabled||!m.options.length){caption();return;}
   if(state.y!==year(d)&&!(typeof d.year==='string'&&[...id(d.year).options].some(o=>Number(o.value)===state.y))){caption();return;}
   applying=true;
   try{
     if(typeof d.year==='string'&&state.y!==year(d)){const y=id(d.year);y.value=String(state.y);dispatch(y);}
     if(m.value!==String(state.m)){m.value=String(state.m);dispatch(m);}
     if(s&&!s.hidden&&s.options.length){
       const matches=[...s.options].filter(o=>o.value&&(state.s?norm(o.value)===norm(state.s):state.code&&code(o.value)===state.code));
       const dest=matches.length===1?matches[0].value:'';
       if(dest&&!state.s)state.s=dest;
       if(s.value!==dest){s.value=dest;dispatch(s);}
     }
   }finally{applying=false;}
   caption();
 }
 for(const [section,d] of Object.entries(modules)){
   id(d.month)?.addEventListener('change',()=>capture(section));
   if(d.sector)id(d.sector)?.addEventListener('change',()=>set(section,year(d),Number(id(d.month).value),id(d.sector).value));
 }
 window.portalRecorte=Object.freeze({
   enter(section){
     const changed=active!==section;active=section;if(changed)restore(section);caption();
   },
   context(){
     const d=modules[active],month=d&&id(d.month),sector=d?.sector&&id(d.sector);
     if(!month||month.disabled||!month.options.length||!valid(year(d),Number(month.value)))return null;
     return {y:year(d),m:Number(month.value),s:sector&&!sector.hidden?sector.value:'',section:active};
   },
   share(hash,c){
     if(!c||!allowedHashes.has(hash)||!valid(c.y,c.m))return null;
     const u=new URL(location.pathname,location.origin);u.searchParams.set('v','22');u.searchParams.set('r_ano',c.y);u.searchParams.set('r_mes',c.m);
     if(c.s&&hash!=='#notificacoes')u.searchParams.set('r_setor',code(c.s));
     u.hash=hash;return u.href;
   },
   openShared(href){
     try{
       const u=new URL(href,location.href),y=Number(u.searchParams.get('r_ano')),m=Number(u.searchParams.get('r_mes')),value=u.searchParams.get('r_setor')||'';
       if(u.origin!==location.origin||u.pathname!==location.pathname||!allowedHashes.has(u.hash)||!u.searchParams.has('r_ano')||!u.searchParams.has('r_mes')||!valid(y,m))return false;
       state={y,m,s:'',code:/^[0-9a-f]{8}$/.test(value)?value:''};
       if(u.hash===location.hash)restore(active);else location.hash=u.hash;return true;
     }catch{return false;}
   },
   move(hash,c){
     if(!c||!allowedHashes.has(hash)||!valid(c.y,c.m))return false;
     state={y:c.y,m:c.m,s:c.s||''};if(hash===location.hash)restore(active);else location.hash=hash;return true;
   },
   ready:restore,capture,set,reset(){state=initial?{...initial}:null;caption();}
 });
})();
