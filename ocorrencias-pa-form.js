(() => {
'use strict';
const c=window.OcorrenciasPACatalogo, mount=document.getElementById('ocorrenciasMount');
if(!c||!mount)return;
const official='https://hapvida.interact.com.br/sa/custom/webtickets/intranet/access.jsp?form=NOT_INCIDENTE_HOSP_PA&unit=DEFAULT';
const make=(tag,text,attrs={})=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
const yn=['Sim','Não'];
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());
const field=(id,label,type='text',needed=true,opts=null,max)=>({id,label,type,needed,opts,max});
const s=(id,label,opts,needed=true)=>field(id,label,'select',needed,opts);
const from=(id,label,options)=>{const needed=label.includes('*'), name=label.replace(/\s*:\s*\*?\s*$/,'').trim();return options?s(id,name,options==='$setores'?c.sec:options,needed):field(id,name,'text',needed,null,255);};
const base=[field('autor','Autor','fixed'),field('departamento','Departamento/Setor','fixed',false),field('registro','Data da ocorrência','fixed'),field('ocorrencia','Ocorrência','text',true,null,160),field('aceitar','Aceitar até','date',false),field('descricao','Descrição','textarea',true,null,4000)];
const clinical=Object.keys(c.branches)[0], nonclinical=Object.keys(c.branches)[1];
function sections(v){
 const unit=v.local==='Pronto Atendimento / Unidade Avançada - NDI'?'Pronto Atendimento/Unidade Avançada - NDI':v.local;
 const f=[s('local','Local',Object.keys(c.loc))];
 if(c.loc[v.local])f.push(s('unidade',unit,c.loc[v.local]));
 f.push(field('evento','Data da ocorrência do evento','date'),s('notificante','Setor Notificante',c.sec),field('compN','Complemento do setor notificante','text',false,null,255),s('notificado','Setor notificado',c.sec),field('compT','Complemento do setor notificado','text',false,null,255),s('turno','Turno do evento',['Manhã','Tarde','Noite','Não sei Informar']),s('imediatas','Houve ações imediatas?',yn));
 if(v.imediatas==='Sim')f.push(field('descricaoImediatas','Descrição das ações imediatas','textarea',true,null,8000));
 f.push(s('atingiu','Atingiu o paciente?',yn));
 if(v.atingiu==='Sim')f.push(field('iniciais','Inserir a Inicial de cada parte do Nome do Paciente','text',true,null,255),field('atendimento','Número do Atendimento','text',true,null,255),field('nascimento','Data de Nascimento','date',false),s('obito','Paciente evoluiu com óbito?',['Sim - evento com óbito','Não']));
 f.push(s('tipo','Definir tipo de notificação',[...Object.keys(c.branches),'Queixa Técnica']));
 const branchLabels={[clinical]:'Clínico - Assistencial',[nonclinical]:'Não Clínico - Não Assistencial',Ocupacional:'Ocupacional'};
 if(c.branches[v.tipo]){
   f.push(s('subtipo','Definir tipo de notificação '+branchLabels[v.tipo],c.branches[v.tipo]));
   const add=(key, prefix)=>((c.detail[key]||[]).map(([l,o],i)=>from(prefix+i,l,o)));
   for(const item of add(v.subtipo,'det')){f.push(item);
     if(item.id==='det0'){
       for(const extra of add(v.det0,'var')) {
         f.push(extra);
         }
       const count=add(v.det0,'var').find(extra=>extra.label==='Quantas notificações você deseja notificar?');
       if(count){
           const n=Number(v[count.id]);if(Number.isInteger(n)&&n>0&&n<=8)for(let i=1;i<=n;i++){
             f.push(s('lesaoLocal'+i,'Localização da Lesão por pressão '+i,c.repeat.k87Pa3),s('lesaoTipo'+i,'Tipo de Lesão '+i,c.repeat.k87Pc3));
             if(v['lesaoTipo'+i]==='Outros tipo de lesões')f.push(field('lesaoOutros'+i,'Outros tipo de lesões '+i,'text',true,null,255));
             f.push(s('lesaoOrigem'+i,'Lesão adquirida '+i,c.repeat.k87Pg3,i!==6));
           }
       }
     }
   }
 }
 const q=[];
 if(v.tipo==='Queixa Técnica'){
   for(const [i,[l,o]] of c.qt.entries()){
     const item=from('qt'+i,l,o);
     if(!o){
       item.type=({2:'tel',3:'email',12:'digits',13:'textarea',14:'date',15:'time',20:'textarea'})[i]||'text';
       if([13,20].includes(i))item.max=8000;
     }
     q.push(item);
     if(i===5&&v.qt5==='Outros')q.push(field('qtOutro','Outros','text',true,null,255));
     if(i===18&&v.qt18==='Sim')q.push(field('qtOcorrencias','Quantas?','digits'));
     if(i===19&&v.qt19==='Sim')q.push(field('qtAmostras','Quantas?','digits'));
   }
 }
 return [['Informações Gerais',base],['Classificação · Definição da Notificação',f],...(q.length?[['Classificação · Formulário para Notificação de Queixa Técnica',q]]:[])];
}
let access=null, state={}, generation=0, busy=false, classificationTab=0;
const form=make('form',null,{autocomplete:'off'}), groups=make('div'), note=make('p','',{role:'status','aria-live':'polite'}), summary=make('p','',{role:'status'}), result=make('div');
const btn=(t)=>make('button',t,{type:'button'}), send=btn('Salvar rascunho'), reset=btn('Cancelar'), refresh=btn('Atualizar rascunhos');
send.className='primary';reset.className='quiet-action';refresh.className='quiet-action';
const actions=make('div',null,{class:'ocpa-actions'});actions.append(send,reset);
const statusHelp=make('p','Campos com * são obrigatórios no Interact. Você pode salvar um rascunho incompleto e conferir o que falta. Salvar mantém os dados na tela e não envia a ocorrência.',{class:'hint'});
const anexos=make('section',null,{class:'panel'});anexos.append(make('h2','Anexos'),make('p','Os anexos são incluídos no formulário oficial. O painel não guarda arquivos no rascunho.'),make('a','Anexar no Interact',{href:official,target:'_blank',rel:'noopener noreferrer',class:'quiet-action'}));
form.addEventListener('submit',e=>e.preventDefault());
form.append(statusHelp,groups,anexos,actions,note);
const drafts=make('section',null,{class:'panel'});drafts.append(make('h2','Fila privada · Pendentes'),refresh,summary,result);
mount.append(form,drafts);
function writeField(spec){
 const {id,label,type,needed,opts,max}=spec;
 const wrapper=make('label',null,{for:'ocpa-'+id,class:'ocpa-field'+(type==='textarea'?' ocpa-wide':'')});
 const caption=label+(id==='evento'?' :':id==='registro'?'':':')+(needed?' *':'');
 wrapper.append(make('span',caption));
 const e=make(type==='select'?'select':type==='textarea'?'textarea':'input',null,{id:'ocpa-'+id,name:id});
 if(type==='select'){
   e.append(make('option','Selecione…',{value:''}));
   for(const value of opts)e.append(make('option',value,{value}));
 }else if(type==='textarea'){e.rows=4;}else if(type==='fixed'){e.readOnly=true;}else if(type==='digits'){
   e.inputMode='numeric';e.pattern='[0-9]{1,31}';e.maxLength=31;
 }else e.type=type;
 if(max)e.maxLength=max;
 if(needed)e.setAttribute('aria-required','true');
 if(!access||type==='fixed')e.disabled=true;
 e.value=state[id]||'';
 if(type==='select'){
   e.addEventListener('change',()=>{
     state[id]=e.value;
     // Clear descendants when a parent changes, including branches that share field names.
     const wipe=(keys)=>Object.keys(state).forEach(k=>{if(keys.some(r=>r.test(k)))delete state[k]});
     const lesion=/^lesao/;
     if(id==='local')delete state.unidade;
     if(id==='tipo'){classificationTab=0;wipe([/^subtipo$/, /^det/, /^var/,lesion,/^qt/]);}
     if(id==='subtipo')wipe([/^det/,/^var/,lesion]);
     if(id==='det0')wipe([/^var/,lesion]);
     if(id==='imediatas'&&e.value!=='Sim')delete state.descricaoImediatas;
     if(id==='atingiu'&&e.value!=='Sim')wipe([/^(iniciais|atendimento|nascimento|obito)$/]);
     if(id==='qt5'&&e.value!=='Outros')delete state.qtOutro;
     if(id==='qt18'&&e.value!=='Sim')delete state.qtOcorrencias;
     if(id==='qt19'&&e.value!=='Sim')delete state.qtAmostras;
     render(id);
   });
 }else if(type!=='fixed')e.addEventListener('input',()=>{state[id]=e.value;});
 if(type==='select'){
   // Keep select as an accessible fallback for browsers without dialogs.
   if(typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function'){
     const trigger=btn(e.value||'Clique para selecionar');trigger.id='ocpa-pick-'+id;trigger.disabled=e.disabled;trigger.setAttribute('aria-label',label+': '+trigger.textContent);trigger.setAttribute('aria-haspopup','dialog');
     trigger.addEventListener('click',()=>selectDialog(label,opts,e,trigger));e.hidden=true;e.style.display='none';wrapper.append(e,trigger);
   }else wrapper.append(e);
 }else wrapper.append(e);
 return wrapper;
}
function selectDialog(label,options,select,trigger){
 const dialog=make('dialog',null,{'aria-label':'Selecionar '+label});dialog.style.cssText='width:min(34rem,90vw);max-height:85vh;padding:1rem;border:1px solid #dbe4ec;border-radius:.75rem';
 const search=make('input',null,{type:'search',placeholder:'Buscar...','aria-label':'Buscar'}), list=make('div'), choices=make('fieldset'), cancel=btn('Cancelar'), confirm=btn('Confirmar'), clear=btn('Limpar seleção');
 list.style.cssText='max-height:50vh;overflow:auto';choices.style.cssText='border:0;padding:.4rem';const actions=make('div',null,{class:'ocpa-actions'});
 let selected=select.value;const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function filter(){choices.replaceChildren();for(const value of options){if(!normalize(value).includes(normalize(search.value.trim())))continue;const row=make('label');row.style.cssText='display:flex;align-items:center;gap:.5rem;padding:.25rem';const radio=make('input',null,{type:'radio',name:'ocpa-option',value});radio.style.cssText='width:auto;display:inline';radio.checked=value===selected;radio.addEventListener('change',()=>{selected=value;confirm.disabled=false;});row.append(radio,make('span',value));choices.append(row);}if(!choices.childElementCount)choices.append(make('p','Nenhuma opção encontrada.'));}
 function apply(value){dialog.close();if(value!==select.value){select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));}}
 search.addEventListener('input',filter);cancel.addEventListener('click',()=>dialog.close());clear.addEventListener('click',()=>apply(''));confirm.addEventListener('click',()=>apply(selected));
 confirm.disabled=!selected;clear.disabled=!selected;dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus();},{once:true});
 list.append(choices);actions.append(cancel,clear,confirm);dialog.append(make('h3','Selecionar '+label),search,list,actions);mount.append(dialog);filter();dialog.showModal();search.focus();
}
function render(focus){
 const defs=sections(state);
 const general=make('section',null,{class:'panel'});
 const grid=specs=>{const g=make('div',null,{class:'ocpa-grid'});g.append(...specs.map(writeField));return g;};
 general.append(make('h2','Informações Gerais'),grid(defs[0][1]));
 const classification=make('section',null,{class:'panel'});classification.append(make('h2','Classificação'));
 const views=defs.slice(1), titles=['Definição da Notificação','Formulário para Notificação de Queixa Técnica'];
 if(classificationTab>=views.length)classificationTab=0;
 const nav=make('div',null,{class:'ocpa-actions','aria-label':'Abas da classificação'});
 for(let i=0;i<views.length;i++){const tab=btn(titles[i]);tab.setAttribute('aria-pressed',String(i===classificationTab));if(i===classificationTab)tab.className='primary';tab.addEventListener('click',()=>{classificationTab=i;render();groups.querySelector('[aria-pressed="true"]')?.focus();});nav.append(tab);}
 classification.append(nav,grid(views[classificationTab][1]));
 groups.replaceChildren(general,classification);
 send.disabled=!access||busy;reset.disabled=!access||busy;refresh.disabled=!access||busy;
 if(focus)(document.getElementById('ocpa-pick-'+focus)||document.getElementById('ocpa-'+focus))?.focus({preventScroll:true});
}
const validString=(s)=>typeof s==='string';
function activePayload(){
 const active=sections(state).flatMap(([,fs])=>fs);
 const data=Object.fromEntries(active.map(({id})=>[id,state[id]||'']));
 const missing=active.filter(x=>x.needed&&!data[x.id].trim()).map(x=>x.label);
 return {data,missing};
}
function readDraft(raw){
 try{
   const x=JSON.parse(raw.dados);
   if(raw.versao!==1||x===null||Array.isArray(x)||typeof x!=='object')return null;
   const active=sections(x).flatMap(([,f])=>f);
   return Object.fromEntries(active.filter(q=>Object.hasOwn(x,q.id)&&validString(x[q.id])).map(q=>[q.id,x[q.id]]));
 }catch{return null;}
}
async function reload(){
 const api=access,current=generation;
 if(!api)return;
 summary.textContent='Consultando a fila privada…';result.replaceChildren();
 try{
  const docs=await api('rascunhos');
  if(current!==generation)return;
  const entries=Object.entries(docs||{}).filter(([,x])=>x&&readDraft(x)).sort((a,b)=>b[1].salvoEm-a[1].salvoEm);
  summary.textContent=entries.length?entries.length+' rascunho(s) pendente(s).':'Nenhum rascunho pendente.';
  const list=make('ul',null,{class:'ocpa-list'});
  for(const [id,raw] of entries){
    const data=readDraft(raw);const li=make('li');
    const line=(data.tipo||'Tipo não informado')+' · '+new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(raw.salvoEm);
    const open=btn('Abrir rascunho');open.className='quiet-action';open.addEventListener('click',()=>{
      if(!access||busy)return;
      if(!window.confirm('Substituir o preenchimento atual pelo rascunho selecionado?'))return;
      state={...data};classificationTab=0;render();note.textContent='Rascunho aberto. Salvar cria um novo rascunho sem alterar o anterior.';
    });
    li.append(make('span',line),open);list.append(li);
  }
  result.append(list);
 }catch{if(current===generation)summary.textContent='Não consegui consultar os rascunhos. Tente atualizar.';}
}
refresh.addEventListener('click',reload);
reset.addEventListener('click',()=>{if(!access||busy||!window.confirm('Limpar o formulário? Os rascunhos salvos serão mantidos.'))return;state={autor:state.autor,departamento:state.departamento,registro:day()};classificationTab=0;render();note.textContent='Formulário limpo.';});
send.addEventListener('click',async()=>{
 const api=access,current=generation;
 if(!api||busy)return;
 const {data,missing}=activePayload();
 if(!Object.entries(data).some(([k,v])=>!['autor','departamento','registro'].includes(k)&&v.trim())){note.textContent='Preencha pelo menos um campo antes de salvar.';return;}
 const defs=sections(state);
 for(let i=0;i<defs.length;i++){
   const invalid=defs[i][1].find(spec=>{const e=writeField(spec).querySelector('input,select,textarea');return e&&!e.validity.valid;});
   if(invalid){classificationTab=Math.max(0,i-1);render(invalid.id);document.getElementById('ocpa-'+invalid.id)?.reportValidity();return;}
 }
 const payload={versao:1,salvoEm:Date.now(),dados:JSON.stringify(data)};
 if(payload.dados.length>35000){note.textContent='O rascunho ultrapassou o limite total de 35 mil caracteres.';return;}
 const id=crypto.randomUUID();
 busy=true;send.disabled=reset.disabled=refresh.disabled=true;note.textContent='Salvando na fila privada…';
 try{
   await api('rascunhos',id,payload);
   if(current!==generation)return;
   note.textContent='Rascunho salvo. Nada foi enviado ao Interact.'+(missing.length?' Campos obrigatórios em branco: '+missing.join('; ')+'.':'');
   await reload();
 }catch{if(current===generation)note.textContent='A gravação não foi confirmada. Atualize a lista antes de tentar novamente para evitar duplicidade.';}
 finally{if(current===generation){busy=false;send.disabled=reset.disabled=refresh.disabled=false;}}
});
window.portalOcorrenciasPA={
 connect(api,identity){generation++;access=api;busy=false;classificationTab=0;state={autor:identity.autor,departamento:identity.departamento,registro:day()};render();summary.textContent='Clique em Atualizar rascunhos para consultar a fila.';},
 disconnect(){generation++;access=null;busy=false;classificationTab=0;state={};render();note.textContent='';result.replaceChildren();summary.textContent='Entre no painel para consultar a fila privada.';}
};
render();summary.textContent='Entre no painel para consultar a fila privada.';
})();