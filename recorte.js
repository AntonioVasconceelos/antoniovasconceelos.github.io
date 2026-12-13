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
 let state=null,active='',applying=false;
 const year=d=>typeof d.year==='number'?d.year:Number(id(d.year)?.value);
 const label=new Intl.DateTimeFormat('pt-BR',{month:'long',timeZone:'UTC'});
 function caption(drawSector=null){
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
   else if(s)text+=' · Esta aba não aplica o setor selecionado';
   badge.textContent=text;
 }
 function set(section,y,m,sector) {
   if(applying||active!==section||!valid(y,m))return;
   state={y,m,s:typeof sector==='string'?sector:(state?.y===y?state.s:'')};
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
   if(active!==section||!state)return;
   const d=modules[section];if(!d)return;
   const m=id(d.month),s=d.sector&&id(d.sector);
   if(!m||m.disabled||!m.options.length||state.y!==year(d)){caption();return;}
   applying=true;
   try{
     if(m.value!==String(state.m)){m.value=String(state.m);dispatch(m);}
     if(s&&!s.hidden&&s.options.length){
       const matches=[...s.options].filter(o=>o.value&&norm(o.value)===norm(state.s));
       const dest=matches.length===1?matches[0].value:'';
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
   enter(section){active=section;restore(section);caption();},
   ready:restore,capture,set,reset(){state=null;caption();}
 });
})();
