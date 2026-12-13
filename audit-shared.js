/* Exact shared audit findings and private, in-memory drafts. No network, disk or browser persistence. */
(() => {
 'use strict';
 const host=document.getElementById('insAcoesCompartilhadas');if(!host)return;
 const names=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const categories=['Tópicos gerais','Carro de parada','Cultura de segurança'];
 const fmt=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const el=(t,v,c)=>{const n=document.createElement(t);if(v!=null)n.textContent=v;if(c)n.className=c;return n;};
 const btn=(v,f)=>{const n=el('button',v);n.type='button';n.onclick=f;return n;};
 const time=(m,y)=>names[m-1]+' de '+y;
 const text=(x,n)=>typeof x==='string'&&x.trim().length&&x.length<=n;
 const score=x=>typeof x==='number'&&Number.isFinite(x)&&x>0&&x<=100;
 const MAX=8;
 let state=null,choice='',page=MAX,lastKey='',openOrigin=null;const drafts=new Map(),expanded=new Set();
 const label=el('label','Categoria da Auditoria '),select=el('select');select.id='asCategoria';label.append(select);
 for(const [v,n] of [['','Todas as categorias'],...categories.map(x=>[x,x])]){const o=el('option',n);o.value=v;select.append(o);}
 select.onchange=()=>{choice=select.value;page=MAX;render();};
 const heading=el('h2','Propostas compartilhadas');heading.id='asTitulo';
 const blurb=el('p','O mesmo item em pelo menos dois setores auditados no recorte pode merecer uma revisão conjunta. O agrupamento não altera o BI nem confirma causa ou gravidade.','sub');
 const status=el('p',null,'hint'),list=el('div',null,'as-groups'),more=el('div');
 status.setAttribute('role','status');host.setAttribute('aria-labelledby',heading.id);
 host.replaceChildren(heading,blurb,label,status,list,more);host.hidden=true;
 function makeGroups(m){
   const map=new Map(),audited=new Set(),nPairs=new Set();
   for(const row of m.scope){
     if(!row||!Number.isInteger(row.auditorias)||row.auditorias<=0||!text(row.setor,120)||!Number.isInteger(row.mes)||row.mes<1||row.mes>12)continue;
     const from=JSON.stringify([row.mes,row.setor]);audited.add(row.setor);nPairs.add(from);
     for(const n of Array.isArray(row.naoConformidades)?row.naoConformidades:[]){
       if(!categories.includes(n?.categoria)||!text(n.item,500)||!score(n.naoConforme))continue;
       const id=JSON.stringify([n.categoria,n.item]);
       if(!map.has(id))map.set(id,{id,category:n.categoria,item:n.item,sectors:new Set(),rows:new Map()});
       const g=map.get(id);
       if(!g.rows.has(from))g.rows.set(from,{sector:row.setor,month:row.mes,values:new Set()});
       g.rows.get(from).values.add(n.naoConforme);g.sectors.add(row.setor);
     }
   }
   return {
     sectors:audited.size,pairs:nPairs.size,
     groups:[...map.values()].filter(g=>g.sectors.size>=2).sort((a,b)=>b.sectors.size-a.sectors.size||b.rows.size-a.rows.size||a.item.localeCompare(b.item,'pt-BR'))
   };
 }
 function key(g){return JSON.stringify([state.year,state.month,g.id]);}
 function number(x){return fmt.format(x)+'%';}
 function origins(g){
   const details=el('details',null,'as-orig'),rows=el('ul');
   details.append(el('summary','Ver registros e abrir origens'));
   for(const r of [...g.rows.values()].sort((a,b)=>a.month-b.month||a.sector.localeCompare(b.sector,'pt-BR'))){
     const values=[...r.values].sort((a,b)=>b-a);
     const li=el('li'),line=el('span',r.sector+' · '+time(r.month,state.year)+' · Não conformidade do item no BI: '+values.slice(0,5).map(number).join(', ')+(values.length>5?' (+ outros valores no registro)':''));
     const origin={year:state.year,month:r.month,sector:r.sector,category:g.category,item:g.item};
     const a=btn('Abrir origem',()=>openOrigin?.(origin));a.setAttribute('aria-label','Abrir origem de '+r.sector+', '+time(r.month,state.year));
     li.append(line,a);rows.append(li);
   }
   details.append(rows);return details;
 }
 function draftEditor(g){
   const id=key(g),previous=drafts.get(id);
   const details=el('details',null,'as-edit'),summary=el('summary',previous?'Reabrir rascunho · não aprovado':'Montar rascunho de ação conjunta');
   details.open=expanded.has(id);
   details.addEventListener('toggle',()=>{if(details.open)expanded.add(id);else expanded.delete(id);});
   const form=el('form'),intro=el('p','Agrupe setores somente como proposta. O rascunho existe apenas nesta sessão e não será enviado ou gravado.','hint');
   const sectors=el('fieldset'),legend=el('legend','Setores para revisão conjunta');sectors.append(legend);
   const picks=[];
   for(const sector of [...g.sectors].sort((a,b)=>a.localeCompare(b,'pt-BR'))){
     const l=el('label'),b=el('input');b.type='checkbox';b.checked=previous?.sectors.has(sector)??true;
     picks.push([sector,b]);l.append(b,document.createTextNode(sector));sectors.append(l);
   }
   const textLabel=el('label','O que revisar em conjunto? (opcional)'),area=el('textarea');
   area.rows=3;area.maxLength=280;area.placeholder='Ex.: conferir se o mesmo item do checklist é interpretado do mesmo modo.';
   area.value=previous?.note||'';textLabel.append(area);
   const save=el('button','Guardar rascunho nesta sessão');save.type='submit';
   const feedback=el('p',previous?'Rascunho local aberto. Não aprovado.':null,'hint');feedback.setAttribute('role','status');
   const clear=btn('Descartar rascunho',()=>{
     drafts.delete(id);for(const [,input] of picks)input.checked=true;
     area.value='';clear.disabled=true;summary.textContent='Montar rascunho de ação conjunta';
     feedback.textContent='Rascunho local descartado.';
   });clear.disabled=!previous;
   form.onsubmit=evt=>{
     evt.preventDefault();
     if(document.body.classList.contains('locked'))return;
     const chosen=picks.filter(([,input])=>input.checked).map(([sector])=>sector);
     if(chosen.length<2){feedback.textContent='Selecione pelo menos dois setores para fazer uma proposta compartilhada.';return;}
     if(drafts.size>=60&&!drafts.has(id)){feedback.textContent='Há 60 rascunhos nesta sessão. Descarte um antes de criar outro.';return;}
     drafts.set(id,{note:area.value.trim().slice(0,280),sectors:new Set(chosen)});
     feedback.textContent='Rascunho local guardado para '+chosen.length+' setores. Não aprovado e não gravado no painel.';
     clear.disabled=false;summary.textContent='Reabrir rascunho · não aprovado';
   };
   form.append(intro,sectors,textLabel,save,clear,feedback);details.append(summary,form);return details;
 }
 function card(g){
   const box=el('article',null,'as-card'),title=el('h3',g.item);
   box.append(title,el('p',g.category+' · '+g.sectors.size+' setores · '+g.rows.size+' combinações mês × setor com o item','as-meta'));
   box.append(origins(g),draftEditor(g));return box;
 }
 function render(){
   if(!state)return;
   const groups=state.groups.filter(g=>!choice||g.category===choice);
   const context=state.month?time(state.month,state.year):'Ano '+state.year;
   const intro=context+' · '+state.sectors+' '+(state.sectors===1?'setor auditado':'setores auditados')+' · ';
   status.textContent=intro+(state.sector?'Selecione Todos os setores na Auditoria para abrir a comparação.':state.sectors<2?'Menos de dois setores com auditoria no recorte.':groups.length?groups.length+' '+(groups.length===1?'item em comum confirmado no BI.':'itens em comum confirmados no BI.'):'Nenhum item com não conformidade em comum neste recorte. O painel não infere motivos para valores ausentes.');
   list.replaceChildren(...groups.slice(0,page).map(card));
   more.replaceChildren();
   if(groups.length>page)more.append(btn('Mostrar mais '+Math.min(MAX,groups.length-page),()=>{
     const prior=page;page+=MAX;render();
     const h=list.children[prior]?.querySelector('h3');if(h){h.tabIndex=-1;h.focus();}
   }));
 }
 const motivosFonte=Object.freeze({
   nao_se_aplica:'Não se aplica',
   auditoria_nao_realizada:'Auditoria não realizada',
   registro_nao_lancado:'Registro ainda não lançado'
 });
 window.portalAcoesCompartilhadas=Object.freeze({
   missingReason(code){return typeof code==='string'&&Object.hasOwn(motivosFonte,code)?motivosFonte[code]:null;},
   show(m,open){
     if(!Number.isInteger(m?.j?.ano)||!Array.isArray(m.scope))return;
     const year=m.j.ano,month=Number(m.month)||0,sector=m.sector||'',current=JSON.stringify([year,month,sector]);
     if(current!==lastKey){lastKey=current;page=MAX;}
     state={...makeGroups(m),year,month,sector};openOrigin=typeof open==='function'?open:null;
     host.hidden=false;render();
   },
   reset(){state=null;choice='';select.value='';page=MAX;lastKey='';openOrigin=null;drafts.clear();expanded.clear();list.replaceChildren();more.replaceChildren();status.textContent='';host.hidden=true;}
 });
})();
