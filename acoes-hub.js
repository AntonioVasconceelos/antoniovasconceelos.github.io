/* Read-only meeting support; observations and matrix simulations never leave this tab. */
(() => {
 'use strict';
 const host=document.getElementById('acoesHubAtalho');if(!host)return;
 const el=(t,x,c)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n};
 const btn=(t,fn)=>{const n=el('button',t);n.type='button';n.onclick=fn;return n;};
 const txt=(v,n=120)=>typeof v==='string'?v.trim().replace(/\s+/g,' ').slice(0,n):'';
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const names={sepse:'Sepse',hpp:'HPP',dor:'Dor torácica',tev:'TEV'};
 const tags={lactato:'Lactato',hemo:'Hemocultura',atb:'Antimicrobiano',fluxo:'Fluxo de notificações',ecg:'ECG',laudo:'Laudo',tele:'TeleCardio',conforme:'Conformidade'};
 const measures={
  lactato:'Percentual de resultados de lactato registrados em até 1 h',hemo:'Percentual de hemoculturas antes do antimicrobiano',atb:'Percentual de antimicrobianos registrados em até 1 h',
  fluxo:'Notificações analisadas entre as geradas',ecg:'Tempo médio porta–ECG',laudo:'Tempo médio porta–laudo',tele:'Tempo médio até TeleCardio',conforme:'Conformidade entre itens válidos'
 };
 const protoId=/^(sepse-(0[1-9]|1[0-2])-(lactato|hemo|atb)|hpp-(0[1-9]|1[0-2])-fluxo|dor-(0[1-9]|1[0-2])-(ecg|laudo|tele)|tev-(0[1-9]|1[0-2])-conforme)$/;
 const auditId=/^(0[1-9]|1[0-2])-(ac|cc|ea|eo|ui|ua|un)-[0-2]$/;
 const auditSectors={'alojamento conjunto':'ac','centro cirurgico':'cc','emergencia adulto':'ea','emergencia obstetrica':'eo','unidade de internacao clinica':'ui','unidade de internacao':'ui','uti adulto':'ua','uti neo':'un'};
 const auditTopics=['Tópicos gerais','Carro de parada','Cultura de segurança'];
 const metaId=/^m(?:0[1-9]|1[0-2])-[a-z0-9]+-meta0[1-7]$/;
 const fields=['analise','what','why','where','when','who','how','cost'];
 const statusText={proposta:'Proposto',andamento:'Em andamento',encerrado:'Concluído',unknown:'Situação não registrada'};
 const dueText={late:'Atrasado',soon:'Vence em até 7 dias',later:'Mais de 7 dias',none:'Sem prazo confirmado',closed:'Plano concluído'};
 const clock=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
 const time=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'});
 const num=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
 function today(){const p=clock.formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-');}
 function date(s){
   if(typeof s!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(s))return '';
   const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s?s:'';
 }
 const fmt=s=>date(s)?s.split('-').reverse().join('/'):'';
 function deadline(d,st,now){
   if(st==='encerrado')return 'closed';
   if(!d)return 'none';
   const delta=(Date.parse(d)-Date.parse(now))/86400000;
   return delta<0?'late':delta<=7?'soon':'later';
 }
 let savedProto=null, savedMeta=null, savedAudit=null, metaEdits=null, starts=new Map(), history=[], simulation=new Map(), previous=null, visibleRows=new Map();
 const pane=el('dialog',null,'acoes-hub noprint');pane.setAttribute('aria-labelledby','acoesHubTitulo');
 const head=el('div',null,'ah-head'),title=el('h2','Central de ações');title.id='acoesHubTitulo';title.tabIndex=-1;head.append(title,btn('Fechar',()=>pane.close()));
 const desc=el('p','Planos 5W2H da Auditoria e de Metas, e acompanhamentos registrados em Protocolos. O status da ação é separado do resultado do indicador.','sub');
 const ctl=el('div',null,'ah-controls'), list=el('div'), summary=el('div',null,'ah-summary');
 let selectMonth,selectSector,selectDue,selectStatus,selectModule;
 function control(name,id,opts){
   const label=el('label',name),s=el('select');s.id=id;label.append(s);ctl.append(label);fill(s,opts,'');s.onchange=render;return s;
 }
 function fill(s,opts,want){
   s.replaceChildren(...opts.map(([v,t])=>{const n=el('option',t);n.value=v;return n;}));s.value=opts.some(x=>x[0]===want)?want:opts[0][0];
 }
 selectMonth=control('Mês','ahMes',[['','Todos os meses'],...months.map((m,i)=>[String(i+1),m])]);
 selectModule=control('Origem','ahOrigem',[['','Todas'],['audit','Auditoria'],['meta','Metas'],['proto','Protocolos']]);
 selectSector=control('Setor','ahSetor',[['','Todos os setores']]);
 selectDue=control('Prazo','ahPrazo',[['','Todos os prazos'],...Object.entries(dueText)]);
 selectStatus=control('Situação','ahSituacao',[['','Todas as situações'],...Object.entries(statusText)]);
 const matrix=el('details',null,'ah-fold'),matrixInner=el('div');
 matrix.append(el('summary','Matriz de impacto × esforço'),el('p','Simulação nesta sessão. Classifique pelo benefício esperado e pelos recursos para executar; isso não é uma classificação de gravidade clínica. Nenhuma classificação é gravada.','hint'),matrixInner);
 const log=el('details',null,'ah-fold'),logInner=el('div');
 log.append(el('summary','Alterações nesta sessão'),el('p','Mostra apenas salvamentos confirmados que esta aba observou. Não é um histórico completo. O Power BI não é editado por estes formulários.','hint'),logInner);
 const notice=el('p',null,'hint');
 pane.append(head,desc,notice,ctl,summary,list,matrix,log);document.body.append(pane);
 const launcher=btn('Central de ações',open);launcher.className='notifications-annual';host.append(launcher);
 pane.addEventListener('close',()=>{if(previous?.isConnected&&!document.body.classList.contains('locked'))previous.focus({preventScroll:true});previous=null;});
 function open(){
   if(document.body.classList.contains('locked')||typeof pane.showModal!=='function')return false;
   if(!pane.open){const c=window.portalRecorte?.context?.();if(c?.m)selectMonth.value=String(c.m);previous=document.activeElement;render();pane.showModal();title.focus({preventScroll:true});}
   return true;
 }
 function all(){
   const rows=[],n=today();
   for(const [id,a] of savedAudit??[]){
     const start=starts.get(id)||'';
     rows.push({...a,id,kind:'audit',label:a.title,knownMeasure:a.title+' · conformidade por setor',start,owner:'',due:'',dueKey:'none',status:start?'andamento':'proposta'});
   }
   for(const [id,a] of savedMeta??[]){
     const edited=metaEdits?.has(id),start=starts.get(id)||'';
     const x={...a,id,kind:'meta',start,label:a.title,status:start?'andamento':edited||!metaEdits?'unknown':'proposta',owner:'',due:'',edited};
     x.knownMeasure=a.title+' · conformidade por setor';x.dueKey=deadline(x.due,x.status,n);rows.push(x);
   }
   for(const [id,a] of savedProto??[]){
     const [k,m,type]=id.split('-'),start=starts.get(id)||'';
     const x={id,kind:'proto',m:Number(m),sector:'',label:names[k]+' · '+tags[type],start,knownMeasure:measures[type],owner:a.owner,due:a.due,status:a.closed?'encerrado':start?'andamento':'unknown'};
     x.dueKey=deadline(x.due,x.status,n);rows.push(x);
   }
   const order={late:0,soon:1,none:2,later:3,closed:4};
   return rows.sort((a,b)=>order[a.dueKey]-order[b.dueKey]||(a.due||'9999').localeCompare(b.due||'9999')||a.m-b.m||a.label.localeCompare(b.label,'pt-BR'));
 }
 function addData(target,caption,value){const div=el('div');div.append(el('dt',caption),el('dd',value));target.append(div);}
 function origin(x){
   previous=null;pane.close();
   const hash=x.kind==='audit'?'#dashboard':x.kind==='meta'?'#metas':'#protocolos';
   if(x.kind==='audit'){
     window.portalRecorte?.move(hash,{y:2026,m:x.m,s:x.sector});
     requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById('critica')?.scrollIntoView({block:'start'})));return;
   }
   const jump=()=>x.kind==='meta'?window.portalMetasPlanos?.open(x.m,x.sector,x.title):window.portalProtocolos?.openFollow(x.id);
   if(location.hash===hash)jump();
   else{window.addEventListener('hashchange',jump,{once:true});location.hash=hash;}
 }
 function card(x){
   const a=el('article',null,'ah-card'),h=el('h3',x.label),chips=el('div',null,'ah-chips');
   chips.append(el('span',statusText[x.status],'ah-tag ah-'+x.status),el('span',dueText[x.dueKey],'ah-tag ah-'+x.dueKey));
   const row=el('dl');
   addData(row,'Recorte',(x.sector?x.sector+' · ':'Sem setor específico · ')+months[x.m-1]+' de 2026');
   if(x.kind==='meta'||x.kind==='audit')addData(row,'Resultado do BI · não é status',num.format(x.score)+'% (referência: 80%)');
   addData(row,'Responsável confirmado',x.owner||'Não informado');addData(row,'Prazo combinado',fmt(x.due)||'Não informado');addData(row,'Início real',fmt(x.start)||'Não informado');
   const fold=el('details',null,'ah-fold'),ml=el('dl');
   fold.append(el('summary','Medidas vinculadas'));
   addData(ml,'Processo',x.knownMeasure||'Não vinculado');addData(ml,'Resultado do cuidado','Não vinculado');addData(ml,'Balanceamento','Não vinculado');
   fold.append(ml,el('p','“Não vinculado” não significa que a medida não exista no hospital.','hint'));
   const go=btn('Abrir plano de origem',()=>origin(x));go.className='notifications-annual';
   a.append(h,chips,row,fold,go);return a;
 }
 function initMatrix(xs){
   const options=[['','Selecione uma ação'],...xs.map(x=>[x.id,x.label+' · '+months[x.m-1]+(x.sector?' · '+x.sector:'')])];
   const old=matrixInner.querySelector('#ahMatrizAcao')?.value||'';
   const fieldsWrap=el('div',null,'ah-controls'),c=el('select'),impact=el('select'),effort=el('select');
   c.id='ahMatrizAcao';
   for(const [n,x] of [['Ação',c],['Impacto esperado',impact],['Esforço previsto',effort]]){const l=el('label',n);l.append(x);fieldsWrap.append(l);}
   const axes=[['','Sem avaliação'],['high','Alto'],['low','Baixo']];
   fill(c,options,old);
   const board=el('div',null,'ah-matrix');
   function sync(){
     const s=simulation.get(c.value);
     fill(impact,axes,s?.impact||'');fill(effort,axes,s?.effort||'');impact.disabled=effort.disabled=!c.value;
   }
   function chart(){
     const shown=new Map(xs.map(x=>[x.id,x]));
     const quadrants=[['high','low','Alto impacto · baixo esforço'],['high','high','Alto impacto · alto esforço'],['low','low','Baixo impacto · baixo esforço'],['low','high','Baixo impacto · alto esforço']];
     board.replaceChildren(...quadrants.map(([i,f,t])=>{
       const q=el('section',null,'ah-quad');q.append(el('strong',t));
       const values=[...simulation].filter(([id,s])=>shown.has(id)&&s.impact===i&&s.effort===f).map(([id])=>shown.get(id).label);
       if(!values.length)q.append(el('p','Nenhuma ação classificada neste recorte.','hint'));
       else{const ul=el('ul');for(const n of values)ul.append(el('li',n));q.append(ul);}return q;
     }));
   }
   c.onchange=sync;
   const save=btn('Aplicar na simulação',()=>{if(!c.value)return;simulation.set(c.value,{impact:impact.value,effort:effort.value});chart();});
   fieldsWrap.append(save);matrixInner.replaceChildren(fieldsWrap,board);sync();chart();
 }
 function render(){
   const xs=all(),sectors=[...new Set(xs.map(x=>x.sector).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
   fill(selectSector,[['','Todos · inclui ações sem setor'],['hospital','Sem setor específico'],...sectors.map(s=>['s:'+s,s])],selectSector.value);
   const filtered=xs.filter(x=>(!selectMonth.value||x.m===Number(selectMonth.value))&&(!selectModule.value||x.kind===selectModule.value)&&(!selectSector.value||(selectSector.value==='hospital'?!x.sector:'s:'+x.sector===selectSector.value)));
   visibleRows=new Map(xs.map(x=>[x.id,x]));
   notice.textContent=[!savedMeta?'Planos de Metas indisponíveis nesta sessão.':!metaEdits?'Edições de Metas indisponíveis; status não confirmado.':'',!savedProto?'Acompanhamentos de Protocolos indisponíveis nesta sessão.':'','Metas não tem campos estruturados para confirmar responsável ou prazo.'].filter(Boolean).join(' ');
   const filters=['late','soon','none'];
   summary.replaceChildren(...filters.map(k=>{
     const n=filtered.filter(x=>x.dueKey===k&&(!selectStatus.value||x.status===selectStatus.value)).length;
     const b=btn(n+' · '+dueText[k],()=>{selectDue.value=selectDue.value===k?'':k;render();[...summary.children][filters.indexOf(k)]?.focus();});
     b.setAttribute('aria-pressed',String(selectDue.value===k));return b;
   }));
   const result=filtered.filter(x=>(!selectDue.value||selectDue.value===x.dueKey)&&(!selectStatus.value||selectStatus.value===x.status));
   list.replaceChildren(...(result.length?result.map(card):[el('p','Nenhuma ação disponível para estes filtros.','hint')]));
   initMatrix(result);
   if(history.length){
     const ul=el('ul');for(const x of history.slice(0,15))ul.append(el('li',time.format(x.at)+' · '+x.kind+' · '+(visibleRows.get(x.id)?.label||'registro confirmado')));
     logInner.replaceChildren(ul);
   }else logInner.replaceChildren(el('p','Nenhum salvamento observado nesta aba. Não há histórico de versões anteriores disponível.','hint'));
 }
 function observed(id,kind){history=[{id,kind,at:new Date()},...history].slice(0,30);if(pane.open)render();}
 function proto(v){return {owner:txt(v?.responsavel),due:date(v?.prazo),closed:v?.decisao==='encerrar'&&Boolean(txt(v?.resultado,300))};}
 function startDate(v){const d=date(typeof v==='string'?v:v?.data);return d&&d<=today()?d:'';}
 function knownId(id){return typeof id==='string'&&(protoId.test(id)||metaId.test(id)||auditId.test(id));}
 window.portalAcoesHub=Object.freeze({
   open,
   audit(d){
     const rows=d?.ano===2026&&Array.isArray(d.rows)?d.rows:[];
     const a=new Map(), dup=new Set();
     for(const r of rows){
       if(typeof r?.setor!=='string'||!Number.isInteger(r.mes)||r.mes<1||r.mes>12||!Array.isArray(r.percentuais))continue;
       const norm=r.setor.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
       const code=Object.hasOwn(auditSectors,norm)?auditSectors[norm]:null;if(!code)continue;
       for(const [i,v] of r.percentuais.entries()){
         if(!auditTopics[i]||typeof v!=='number'||!Number.isFinite(v)||v<0||v>=80)continue;
         const id=String(r.mes).padStart(2,'0')+'-'+code+'-'+i;
         if(a.has(id))dup.add(id);a.set(id,{m:r.mes,sector:r.setor,title:auditTopics[i],score:v});
       }
     }
     for(const id of dup)a.delete(id);
     savedAudit=a;if(pane.open)render();
   },
   metas(d){
     savedMeta=d?.ano===2026&&d.unidade==='Hospital Family'&&Array.isArray(d.modelos)?new Map(d.modelos.flatMap(v=>{
       const id=txt(v?.id),n=Number(v?.mes),title=txt(v?.indicador),sector=txt(v?.setor),score=v?.percentual;
       if(!metaId.test(id)||!Number.isInteger(n)||n<1||n>12||!title||!sector||typeof score!=='number'||!Number.isFinite(score)||score<0||score>=80)return [];
       return [[id,{title,sector,m:n,score}]];
     })):null;
     metaEdits=object(d?.edicoes)?new Set(Object.keys(d.edicoes).filter(k=>savedMeta?.has(k)&&object(d.edicoes[k])&&fields.some(f=>Object.hasOwn(d.edicoes[k],f)))):null;
     if(pane.open)render();
   },
   protocols(d){savedProto=object(d)?new Map(Object.entries(d).filter(([k,v])=>protoId.test(k)&&object(v)).map(([k,v])=>[k,proto(v)])):null;if(pane.open)render();},
   protocolSaved(id,v){if(!protoId.test(id)||!object(v))return;if(!savedProto)savedProto=new Map();savedProto.set(id,proto(v));observed(id,'Edição de acompanhamento de protocolo');},
   metaSaved(id,v){if(!savedMeta?.has(id)||!object(v))return;if(!metaEdits)metaEdits=new Set();metaEdits.add(id);observed(id,'Edição de plano 5W2H');},
   realStarts(rows){starts=object(rows)?new Map(Object.entries(rows).flatMap(([k,v])=>{const d=startDate(v);return knownId(k)&&d?[[k,d]]:[];})):new Map();if(pane.open)render();},
   realSaved(id,v){const d=startDate(v);if(!knownId(id))return;if(d)starts.set(id,d);else starts.delete(id);observed(id,'Edição de data de início real');},
   reset(){savedProto=savedMeta=savedAudit=metaEdits=null;starts.clear();history=[];simulation.clear();visibleRows.clear();if(pane.open)pane.close();for(const select of [selectMonth,selectSector,selectDue,selectStatus,selectModule])select.value='';list.replaceChildren();summary.replaceChildren();matrixInner.replaceChildren();logInner.replaceChildren();notice.textContent='';}
 });
})();
