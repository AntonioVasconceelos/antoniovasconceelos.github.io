(() => {
 'use strict';
 const mount=document.getElementById('metasPlanos');
 if(!mount)return;
 const meses=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const fields=[['analise','Análise crítica'],['what','O que será feito?'],['why','Por quê?'],['where','Onde?'],['when','Quando?'],['who','Quem?'],['how','Como?'],['cost','Quanto custa?']];
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;};
 const fmt=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const clean=v=>typeof v==='string'?v.trim().slice(0,3000):'';
 const ind=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100;
 const month=m=>Number.isInteger(m)&&m>=1&&m<=12;
 const period=m=>month(m)?meses[m-1]+' de 2026':'Todos os meses de 2026';
 let state=null,saveFn=null,session=0,selectedMonth=0,selectedSector='',latestError='';
 const expanded=new Set(),drafts=new Map(),changes=new Map(),pending=new Set(),errors=new Map(),notices=new Set();
 function validPeriod(row){
   if(Number.isInteger(row))return month(row);
   if(!row||!month(row.mes))return false;
   return row.semDado!==true&&row.temDados!==false;
 }
 function message(str){
   mount.replaceChildren(make('h2','Análise crítica e planos 5W2H'),make('p',str,'empty'));mount.lastElementChild?.setAttribute('role','status');
 }
 function coverage(m){
   const p=state.periodos;
   if(!selectedSector)return p.some(r=>(typeof r==='number'?r:r?.mes)===m&&validPeriod(r));
   return p.some(r=>r?.mes===m&&validPeriod(r)&&(
     (r.setor===selectedSector)||(Array.isArray(r.resultados)&&r.resultados.some(q=>q?.setor===selectedSector))||
     (Array.isArray(r.setores)&&r.setores.some(q=>q===selectedSector||q?.setor===selectedSector))));
 }
 function show(d,onSave){
   resetState();
   if(!Array.isArray(d?.modelos)){latestError='Os dados de análise e dos planos ainda não estão disponíveis.';message(latestError);return;}
   const seen=new Set(),models=[];
   for(const raw of d.modelos){
     if(!raw||!month(raw.mes)||typeof raw.id!=='string'||!raw.id||seen.has(raw.id)||!clean(raw.setor)||!clean(raw.indicador)||!ind(raw.percentual)||raw.percentual>=80)continue;
     const row={id:raw.id,mes:raw.mes,setor:clean(raw.setor),indicador:clean(raw.indicador),percentual:raw.percentual};
     for(const [k] of fields)row[k]=clean(raw[k]);
     seen.add(row.id);models.push(row);
     const edit=Object.hasOwn(d.edicoes??{},row.id)?d.edicoes[row.id]:null;
     if(edit&&typeof edit==='object')changes.set(row.id,Object.fromEntries(fields.filter(([k])=>typeof edit[k]==='string').map(([k])=>[k,clean(edit[k])])));
   }
   models.sort((a,b)=>a.mes-b.mes||a.percentual-b.percentual||a.setor.localeCompare(b.setor,'pt-BR')||a.indicador.localeCompare(b.indicador,'pt-BR'));
   state={models,periodos:Array.isArray(d.periodos)?d.periodos:[],selectedSectors:[...new Set(models.map(m=>m.setor))].sort((a,b)=>a.localeCompare(b,'pt-BR'))};
   saveFn=typeof onSave==='function'?onSave:null;
   render();
 }
 function resetState(){
   session++;state=null;saveFn=null;selectedMonth=0;selectedSector='';latestError='';
   expanded.clear();drafts.clear();changes.clear();pending.clear();errors.clear();notices.clear();
 }
 function reset(){resetState();message('Carregando análises e planos…');}
 function error(){resetState();latestError='Não foi possível carregar as análises e os planos.';message(latestError);}
 function options(select,values,value){
   select.replaceChildren(...values.map(([code,label])=>{const o=make('option',label);o.value=String(code);return o;}));select.value=String(value);
 }
 function setPeriod(m){selectedMonth=m;render();}
 function controls(){
   const box=make('div',undefined,'metas-planos-controls'), mlabel=make('label','Período '), slabel=make('label','Setor '), msel=make('select'),ssel=make('select');
   msel.id='metaPlanoPeriodo';ssel.id='metaPlanoSetor';
   options(msel,[[0,'Todos os meses'],...meses.map((name,i)=>[i+1,name])],selectedMonth);
   const sectors=[...state.selectedSectors];
   if(selectedSector&&!sectors.includes(selectedSector))sectors.push(selectedSector);
   options(ssel,[['','Todos os setores'],...sectors.map(x=>[x,x])],selectedSector);
   msel.addEventListener('change',()=>{setPeriod(Number(msel.value));document.getElementById(msel.id)?.focus();});
   ssel.addEventListener('change',()=>{selectedSector=ssel.value;render();document.getElementById(ssel.id)?.focus();});
   mlabel.append(msel);slabel.append(ssel);box.append(mlabel,slabel);
   const chips=make('div',undefined,'metas-planos-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label','Acesso rápido por mês');
   const rows=state.models.filter(r=>!selectedSector||r.setor===selectedSector);
   for(let m=0;m<=12;m++){
     const total=rows.filter(r=>!m||r.mes===m).length, b=make('button',undefined,'metas-planos-chip');
     const hasData=m?coverage(m)||total>0:rows.length>0||meses.some((_,i)=>coverage(i+1));
     const subtitle=hasData?total+' '+(total===1?'plano':'planos'):'Sem dado';
     b.type='button';b.dataset.planMonth=String(m);b.setAttribute('aria-pressed',String(m===selectedMonth));b.setAttribute('aria-label',period(m)+': '+subtitle);
     b.append(make('strong',m?meses[m-1].slice(0,3):'2026'),make('small',subtitle));
     b.addEventListener('click',()=>{setPeriod(m);mount.querySelector('[data-plan-month="'+m+'"]')?.focus({preventScroll:true});});
     chips.append(b);
   }
   box.append(chips);return box;
 }
 function dataFor(row){return Object.fromEntries(fields.map(([k])=>[k,changes.get(row.id)?.[k]??row[k]??'']));}
 async function submit(row){
   if(!saveFn||pending.has(row.id))return;
   const copied={...drafts.get(row.id)},token=session;
   pending.add(row.id);errors.delete(row.id);notices.delete(row.id);render();
   try{
     const result=await saveFn(row.id,copied);
     if(result===false)throw Error('Save rejected');
     if(token!==session)return;
     changes.set(row.id,copied);drafts.delete(row.id);notices.add(row.id);
   }catch{
     if(token!==session)return;
     errors.set(row.id,'Não foi possível salvar. Confira sua conexão e tente novamente. Suas alterações continuam neste formulário.');
   }finally{
     if(token===session){pending.delete(row.id);render();mount.querySelector('[data-plan-feedback="'+state.models.indexOf(row)+'"]')?.focus({preventScroll:true});}
   }
 }
 function card(row,index){
   const open=expanded.has(row.id), editing=drafts.has(row.id), busy=pending.has(row.id);
   const article=make('article',undefined,'metas-plano'), toggle=make('button',undefined,'metas-plano-toggle');
   toggle.type='button';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-controls','metasPlanoCorpo'+index);
   toggle.setAttribute('aria-label',(open?'Recolher':'Abrir')+' plano: '+row.setor+' · '+row.indicador+' · '+period(row.mes));
   toggle.dataset.planToggle=String(index);
   toggle.append(make('strong',row.setor+' · '+row.indicador),make('span',period(row.mes)+' · '+fmt.format(row.percentual)+'% · '+fmt.format(80-row.percentual)+' p.p. abaixo da meta'));
   toggle.addEventListener('click',()=>{if(open)expanded.delete(row.id);else expanded.add(row.id);render();mount.querySelector('[data-plan-toggle="'+index+'"]')?.focus({preventScroll:true});});
   article.append(toggle);
   const body=make('div',undefined,'metas-plano-body');body.id='metasPlanoCorpo'+index;body.hidden=!open;article.append(body);
   if(!open)return article;
   const feedback=make('p',busy?'Salvando…':errors.get(row.id)||(notices.has(row.id)?'Alterações salvas.':''),'hint metas-plano-feedback');
   feedback.tabIndex=-1;feedback.dataset.planFeedback=String(index);feedback.setAttribute('role','status');
   if(!editing){
     const current=dataFor(row), dl=make('dl',undefined,'metas-plano-fields');
     for(const [k,label] of fields){const group=make('div');group.append(make('dt',label),make('dd',current[k]||'Não informado'));dl.append(group);}
     const edit=make('button','Editar');edit.type='button';edit.disabled=!saveFn;
     edit.addEventListener('click',()=>{drafts.set(row.id,dataFor(row));errors.delete(row.id);notices.delete(row.id);render();mount.querySelector('#plano-analise-'+index)?.focus();});
     body.append(dl,edit);
     if(!saveFn)body.append(make('p','A edição está indisponível nesta sessão.','hint'));
     body.append(feedback);return article;
   }
   const form=make('form',undefined,'metas-plano-form'),draft=drafts.get(row.id);
   for(const [k,label] of fields){
     const lbl=make('label',label),input=make('textarea');
     input.id='plano-'+k+'-'+index;lbl.htmlFor=input.id;input.rows=k==='analise'?4:2;input.maxLength=3000;input.value=draft[k];input.disabled=busy;
     input.addEventListener('input',()=>{draft[k]=input.value;});lbl.append(input);form.append(lbl);
   }
   const actions=make('div',undefined,'metas-plano-actions'), confirm=make('button',busy?'Salvando…':'Salvar'),cancel=make('button','Cancelar');
   confirm.type='submit';cancel.type='button';confirm.disabled=busy;cancel.disabled=busy;
   cancel.addEventListener('click',()=>{drafts.delete(row.id);errors.delete(row.id);render();mount.querySelector('[data-plan-toggle="'+index+'"]')?.focus({preventScroll:true});});
   form.addEventListener('submit',event=>{event.preventDefault();void submit(row);});
   actions.append(confirm,cancel);form.append(actions,feedback);body.append(form);return article;
 }
 function render(){
   if(!state){message(latestError||'Carregando análises e planos…');return;}
   const list=make('div',undefined,'metas-planos-list');
   const rows=state.models.filter(r=>(!selectedMonth||r.mes===selectedMonth)&&(!selectedSector||r.setor===selectedSector));
   if(rows.length)for(const row of rows)list.append(card(row,state.models.indexOf(row)));
   else{
     const hasData=selectedMonth?coverage(selectedMonth):meses.some((_,i)=>coverage(i+1));
     list.append(make('p',hasData?'Nenhum plano abaixo de 80% neste recorte.':'Não há dados disponíveis para este recorte.','empty'));
   }
   mount.replaceChildren(make('h2','Análise crítica e planos 5W2H'),make('p','Abra os desvios por mês e setor. Os planos são propostas: revise com a equipe antes de executar. Não inclua dados de pacientes.','sub'),controls(),list);
 }
 function open(m,setor,indicador){
   if(!state)return false;
   selectedMonth=month(m)?m:0;selectedSector=clean(setor);
   const code=/Meta\s+(\d+)/i.exec(indicador||'')?.[1];
   const match=indicador&&state.models.find(r=>r.mes===m&&r.setor===selectedSector&&(r.indicador===indicador||(code&&new RegExp('meta\\s*0?'+Number(code)+'(?!\\d)','i').test(r.indicador))));
   if(match)expanded.add(match.id);
   render();
   if(match){const b=mount.querySelector('[data-plan-toggle="'+state.models.indexOf(match)+'"]');b?.scrollIntoView({block:'nearest'});b?.focus({preventScroll:true});return true;}
   mount.scrollIntoView?.({behavior:'instant',block:'start'});document.getElementById('metaPlanoPeriodo')?.focus({preventScroll:true});return true;
 }
 window.portalMetasPlanos=Object.freeze({show,reset,error,open});
 reset();
})();
