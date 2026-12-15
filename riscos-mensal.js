(() => {
'use strict';
const host=document.getElementById('riscosMensalApp');
if(!host)return;
const source='https://hapvida.interact.com.br/sa/custom/webtickets/intranet/register.jsp?form=AUDI_RISCO_ASSISTENCIAL&unit=DEFAULT';
const groups=[
['infra','INFRAESTRUTURA',[
'Leitos, berços, macas, cadeiras e poltronas estão íntegros e estáveis, com travas e barreiras funcionantes, e a circulação é segura para pacientes e acompanhantes?:',
'Os pontos de higiene das mãos necessários ao setor e à beira-leito estão acessíveis e abastecidos com os insumos previstos, incluindo preparação alcoólica, sabonete e pap:',
'A unidade mantém registro de limpeza, controle de temperatura e umidade do ambiente e a geladeira limpa, organizada e com temperatura monitorada, se aplicável?:']],
['apoio','APOIO ASSISTENCIAL',[
'Os exames pendentes são acompanhados, com fluxo prioritário para urgências e exames críticos e comunicação entre setores quando há atraso na realização ou liberação?:',
'Antes do transporte são verificadas autonomia dos equipamentos e gases e, no transporte neonatal, funcionamento e controle térmico da incubadora e do RN?:',
'O setor aplica critérios de reconhecimento e resposta à deterioração clínica adequados à idade e ao perfil assistencial, incluindo escores quando previstos e acionamento :',
'Quando utilizada, a contenção tem indicação, termo e prescrição conforme protocolo, com monitoramento, reavaliação e medidas para prevenir lesões?:',
'A equipe de Enfermagem conhece o Manual de Diluição de Medicamentos Injetáveis e tem fácil acesso à lista de MAV para consulta?:']],
['materiais','MATERIAIS CRÍTICOS E CARRO DE PARADA',[
'Laringoscópios, lâminas e recursos de aspiração estão limpos, testados e disponíveis nos tamanhos necessários ao perfil dos pacientes atendidos?:',
'As maletas de transporte, intercorrências e via aérea difícil aplicáveis estão completas, com lacre ou controle equivalente e conferência de validade registrada?:',
'O setor realiza e registra a conferência do desfibrilador em todos os turnos, a verificação diária do lacre do carro de parada, a conferência do carro após o uso e o cont:']],
['admin','APOIO ADMINISTRATIVO',[
'O setor segue o fluxo de atendimento, respeitando as prioridades previstas em lei e os critérios de priorização clínica?:',
'A escala diária e a distribuição das atividades asseguram cobertura compatível com a demanda e o perfil assistencial, inclusive nas ausências e nos horários de maior movi:',
'O setor possui plano de contingência atualizado, acessível e conhecido pela equipe, com ações e responsáveis definidos para situações de superlotação, falhas de equipamen:']],
['engenharia','ENGENHARIA CLÍNICA',[
'As manutenções preventivas e calibrações aplicáveis estão vigentes, com registros disponíveis e critérios definidos para liberação de uso?:',
'Há equipamento reserva ou alternativa de contingência definida e disponível para falhas dos equipamentos essenciais, com condições de uso verificadas?:']],
['cultura','CULTURA DE SEGURANÇA',[
'Há comprovação de integração e capacitação periódica da equipe para os riscos do setor, incluindo treinamentos práticos ou simulações para situações críticas aplicáveis?:',
'Os indicadores de segurança, qualidade e desempenho do setor são acompanhados e analisados, com tratamento dos desvios identificados?:',
'A equipe sabe acessar protocolos e notificar eventos no Interact, conhece o fluxo de tratativa das notificações e os resultados do mês anterior de cada meta de segurança?:']]
];
const hospitals='HOSPITAL ALDEOTA|HOSPITAL ALFENAS|HOSPITAL AMÉRICA|HOSPITAL ANA LIMA|HOSPITAL ANÁLIA FRANCO|HOSPITAL ANTÔNIO PRUDENTE FORTALEZA|HOSPITAL ANTÔNIO PRUDENTE NATAL|HOSPITAL ARIANO SUASSUNA|HOSPITAL BARREIRO|HOSPITAL BELA SUÍÇA|HOSPITAL BOSQUE DA SAÚDE|HOSPITAL BRASILIENSE|HOSPITAL BRÍGIDA|HOSPITAL CAPIBARIBE|HOSPITAL CASA FORTE|HOSPITAL CELINA GUIMARÃES|HOSPITAL CETRO|HOSPITAL CRUZEIRO DO SUL|HOSPITAL DAS CLÍNICAS DE PARAUPEBAS|HOSPITAL DE MACEIÓ|HOSPITAL DO CABO|HOSPITAL DO CORAÇÃO BALNEÁRIO CAMBURIÚ|HOSPITAL DO CORAÇÃO DUQUE DE CAXIAS|HOSPITAL ESPINHEIRO|HOSPITAL EUGÊNIA PINHEIRO|HOSPITAL FAMILY|HOSPITAL FRANCISCA DE SANDE|HOSPITAL FREI GALVÃO|HOSPITAL GABRIEL SOARES|HOSPITAL GERAL DA PARAÍBA|HOSPITAL GERAL JOINVILE|HOSPITAL GOVERNADOR AGAMENON|HOSPITAL GUARÁS|HOSPITAL GUARULHOS|HOSPITAL HUMANIZA|HOSPITAL ILHA DO LEITE|HOSPITAL INTERMÉDICA ABC|HOSPITAL INTERMÉDICA JACAREPAGUÁ|HOSPITAL INTERMÉDICA SÃO GONÇALO|HOSPITAL JACAREPAGUÁ|HOSPITAL JARDIM AMÉRICA|HOSPITAL JARDIM ANÁLIA|HOSPITAL KEILA FERREIRA|HOSPITAL LAURO DE FREITAS|HOSPITAL LAYR MAIA|HOSPITAL LIFECENTER|HOSPITAL LUIS FRANÇA|HOSPITAL MADRECOR|HOSPITAL MANDACARU|HOSPITAL MARINGÁ|HOSPITAL MÁRIO PALMÉRIO|HOSPITAL MATERNIDADE BRÍGIDA|HOSPITAL MATERNIDADE NOSSA SENHORA DO ROSÁRIO|HOSPITAL MEDICAL|HOSPITAL MODELO|HOSPITAL NILTON LINS|HOSPITAL NOTRECARE ABC|HOSPITAL NOTRECARE RIO DE JANEIRO|HOSPITAL NOTRECARE SOROCABA|HOSPITAL NOVA VIDA|HOSPITAL OCTAVIANO NEVES|HOSPITAL ONIX BATEL|HOSPITAL ONIX BATEL MATEUS LEME|HOSPITAL PADRE CÍCERO|HOSPITAL PAES LEME|HOSPITAL PAULO SACRAMENTO|HOSPITAL POÇOS DE CALDAS|HOSPITAL PRÓ-INFÂNCIA|HOSPITAL PROCLIN|HOSPITAL PROMED|HOSPITAL RENASCENÇA CAMPINAS|HOSPITAL RIO AMAZONAS|HOSPITAL RIO MAR|HOSPITAL RIO NEGRO|HOSPITAL RIO POTY|HOSPITAL RIO SOLIMÕES|HOSPITAL SALVALUS|HOSPITAL SANTA MARIA|HOSPITAL SANTA MARTHA|HOSPITAL SANTA MÔNICA DIVINÓPOLIS|HOSPITAL SANTA MÔNICA NOVA SERRANA|HOSPITAL SANTANA|HOSPITAL SANTO ANDRÉ|HOSPITAL SÃO BERNARDO|HOSPITAL SÃO FRANCISCO - ARARAQUARA|HOSPITAL SÃO FRANCISCO - BAURU|HOSPITAL SÃO FRANCISCO - FRANCA|HOSPITAL SÃO FRANCISCO - LINS|HOSPITAL SÃO FRANCISCO - NETTO CAMPELO|HOSPITAL SÃO FRANCISCO - QUIRINÓPOLIS|HOSPITAL SÃO FRANCISCO - RIBEIRÃO PRETO|HOSPITAL SÃO JOSÉ DO RIO PRETO|HOSPITAL SÃO JOSÉ DOS CAMPOS|HOSPITAL SÃO LUCAS|HOSPITAL SÃO LUCAS AMERICANA|HOSPITAL SEMED|HOSPITAL SINHÁ JUNQUEIRA|HOSPITAL TERESA DE LISIEUX|HOSPITAL VARGINHA|HOSPITAL VASCO LUCENA|HOSPITAL VERA CRUZ'.split('|');
const sectors='ALOJAMENTO CONJUNTO|CENTRO CIRURGICO|EMERGÊNCIA ADULTO|EMERGÊNCIA OBSTETRICIA|EMERGÊNCIA PEDIATRICO|ENDOSCOPIA/ COLONO|HEMODINÂMICA|ONCOLOGIA|OUTRO|POSTO DE INDUÇÃO|PPP|TOMOGRAFIA/RX/US|UNIDADE DE INTERNAÇÃO CIRURGICA|UNIDADE DE INTERNAÇÃO CLINICA|UNIDADE DE INTERNAÇÃO PEDIATRICA|UTI ADULTO|UTI NEO|UTI PEDIATRICA'.split('|');
const options=['Conforme','Não conforme','Não avaliado','Não se aplica'];
const node=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const btn=(txt,cls='notifications-annual')=>{const e=node('button',txt,cls);e.type='button';return e;};
const panel=(title,desc)=>{const e=node('section',null,'panel');e.append(node('h2',title));if(desc)e.append(node('p',desc,'sub'));return e;};
const controls=new Map(), tabs=[], assessmentKeys=new Set();
const fixedHeader=Object.freeze({autor:'ANTONIO JOSÉ DE VASCONCELOS NETO',departamento:'HF - ADMINISTRACA / NDI / FAMILY HOSPITAL'});
function field(container,key,label,{type='text',required=false,values,max,readOnly=false,row=3}={}){
 const lab=node('label',label+(required?' *':''),'selo-field');
 const el=node(values?'select':type==='area'?'textarea':'input');
 el.id='riscos-'+key;lab.htmlFor=el.id;el.name=key;el.required=required;
 if(values){for(const v of ['',...values]){const op=node('option',v||'Digite ou selecione...');op.value=v;el.append(op);}}
 else if(type==='area'){el.rows=row;}else el.type=type;
 if(max)el.maxLength=max;if(readOnly)el.readOnly=true;
 lab.append(el);container.append(lab);controls.set(key,{el,label,required,values,max});return el;
}
const intro=panel('Mensal de Risco Assistencial','Salve sem enviar ao Interact. Nesta etapa, use dados fictícios ou informações sem identificação de pacientes.');
const official=node('a','Abrir formulário original no Interact');official.href=source;official.target='_blank';official.rel='noreferrer noopener';intro.append(official);
const form=node('form',null,'rm-form'), fields=node('fieldset'), general=panel('Informações Gerais');
form.noValidate=true;
field(general,'autor','Autor:',{required:true,max:200,readOnly:true});
field(general,'departamento','Departamento/Setor:',{max:240,readOnly:true});
field(general,'dataOcorrencia','Data da ocorrência',{type:'date',required:true,readOnly:true});
field(general,'ocorrencia','Ocorrência:',{required:true,max:1000});
field(general,'aceitarAte','Aceitar até:',{type:'date'});
field(general,'descricao','Descrição:',{type:'area',required:true,max:4000,row:6});
const classif=panel('Classificação');
const tabList=node('div',null,'rm-tablist');tabList.setAttribute('role','tablist');tabList.setAttribute('aria-label','Classificação');classif.append(tabList);
function tab(key,title){
 const trigger=btn(title);trigger.id='riscos-tab-'+key;trigger.setAttribute('role','tab');trigger.setAttribute('aria-controls','riscos-tabpanel-'+key);
 const page=node('section');page.id='riscos-tabpanel-'+key;page.setAttribute('role','tabpanel');page.setAttribute('aria-labelledby',trigger.id);
 trigger.onclick=()=>select(key,false);tabs.push({key,trigger,page});tabList.append(trigger);classif.append(page);return page;
}
function select(key,focus){
 for(const {key:k,trigger,page} of tabs){const on=k===key;page.hidden=!on;trigger.setAttribute('aria-selected',String(on));trigger.tabIndex=on?0:-1;if(on&&focus)trigger.focus();}
}
tabList.addEventListener('keydown',e=>{
 const i=tabs.findIndex(a=>a.trigger===e.target);
 if(i<0||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
 e.preventDefault();select(tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].key,true);
});
const basic=tab('padrao','Padrão');
field(basic,'hospital','Hospital:',{required:true,values:hospitals});
field(basic,'setor','Setor Auditado:',{required:true,values:sectors});
field(basic,'data','Data:',{required:true,type:'date'});
field(basic,'auditor','Auditor:',{required:true,max:200});
for(const [key,title,questions] of groups){
 const page=tab(key,title);
 questions.forEach((q,i)=>{const item=key+(i+1);assessmentKeys.add(item);field(page,item,q,{required:true,values:options});});
 field(page,key+'Obs','Observação:',{type:'area',max:2000});
}
const attachments=panel('Anexos','Anexe documentos diretamente no Interact no momento do lançamento. O rascunho privado não recebe arquivos.');
const bar=node('div',null,'rm-controls');const save=btn('Salvar rascunho');save.type='submit';const fresh=btn('Novo rascunho');
const status=node('p',null,'rm-status');status.setAttribute('role','status');bar.append(save,fresh);const saveHint=node('p','Marque só as exceções: itens de avaliação em branco serão salvos como Conforme. Salvar mantém o preenchimento na tela. Use Novo rascunho para limpar.','sub');fields.append(general,classif,attachments,saveHint,bar);form.append(fields,status);
const saved=panel('Rascunhos pendentes','Cada salvamento guarda uma cópia separada. Depois que o Interact confirmar, o rascunho passa para Notificações enviadas.');
const draftList=node('div'); const retry=btn('Atualizar lista');const archive=btn('Arquivar selecionados');archive.disabled=true;const archiveLogin=btn('Conectar arquivamento com Google');archiveLogin.disabled=true;const archiveState=node('p','Conecte o arquivamento para distinguir pendentes de arquivados.','sub');archiveState.setAttribute('role','status');saved.append(draftList,retry,archiveLogin,archive,archiveState);
const archived=panel('Arquivados','As respostas são preservadas e não aparecem entre os pendentes.'), archiveList=node('div');archived.append(archiveList);
const sent=panel('Notificações enviadas','Somente registros com número oficial confirmado no Interact.');
const sentList=node('div');sent.append(sentList);
const dialogs=node('div'), review=node('dialog'), body=node('div'), reviewTitle=node('h2','Revisar rascunho');reviewTitle.id='riscos-review-title';review.setAttribute('aria-labelledby',reviewTitle.id);
const confirm=btn('Confirmar e salvar'), back=btn('Voltar e corrigir');review.append(reviewTitle,body,confirm,back);dialogs.append(review);
host.replaceChildren(intro,form,saved,sent,archived,dialogs);
let initial={}, access=null, generation=0, busy=false, revision=0, draftRows={}, sentRows={}, pending=null, retryRecord=null, archiveRows={}, archiveReady=false, archiveBusy=false, archiveAccess=null;
const selected=new Set();
const isArchived=id=>Number.isFinite(archiveRows[id]?.arquivadoEm);
const syncArchive=()=>{archive.disabled=!queueReady||!archiveReady||archiveBusy||selected.size===0;};
const idOK=id=>/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);
const dateOK=v=>/^\d{4}-\d{2}-\d{2}$/.test(v);
const numOK=v=>/^[A-Za-z0-9][A-Za-z0-9 _/-]{0,69}$/.test(v);
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(Date.now());}
function fmt(value){return dateOK(value)?value.split('-').reverse().join('/'):'';}
function nowLabel(value){try{return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(value);}catch{return '';}}
function propose(){return Object.fromEntries([...controls].map(([k,{el}])=>[k,fixedHeader[k]??(assessmentKeys.has(k)&&!el.value?'Conforme':el.value)]));}
function reset(){
 form.reset();
 controls.get('dataOcorrencia').el.value=today();
 controls.get('hospital').el.value='HOSPITAL FAMILY';
 for(const [k,v] of Object.entries(fixedHeader)) controls.get(k).el.value=v;
 if(typeof initial.auditor==='string')controls.get('auditor').el.value=initial.auditor;
 select('padrao',false);
}
function safeObject(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function decode(row){
 if(row?.versao!==1||typeof row.campos!=='string'||row.campos.length>24000)return null;
 try{
  const o=JSON.parse(row.campos);if(!o||typeof o!=='object'||Array.isArray(o))return null;
  const cleaned={};
  for(const [k,{values,max}] of controls){
   if(typeof o[k]!=='string'||(max&&o[k].length>max)||(values&&o[k]&&!values.includes(o[k])))return null;
   cleaned[k]=o[k];
  }
  return cleaned;
 }catch{return null;}
}
function mark(m){status.textContent=m;}
function safeReceipt(x){return x&&typeof x.numero==='string'&&numOK(x.numero)&&typeof x.data==='string'&&dateOK(x.data);}
let queueReady=false;
function renderLists(){
 draftList.replaceChildren();sentList.replaceChildren();archiveList.replaceChildren();syncArchive();
 if(!access){draftList.append(node('p','Conecte-se para consultar seus rascunhos.'));sentList.append(node('p','Conecte-se para consultar o histórico.'));return;}
 if(!queueReady){draftList.append(node('p','Aguardando confirmação da fila privada.'));return;}
 const rows=Object.entries(draftRows).filter(([id,r])=>idOK(id)&&decode(r)).sort((a,b)=>b[1].salvoEm-a[1].salvoEm);
 if(!rows.some(([id])=>!safeReceipt(sentRows[id])&&!isArchived(id)))draftList.append(node('p','Nenhum rascunho pendente.'));
 for(const [id,r] of rows){
  const f=decode(r), item=node('div',null,'rm-row');
  item.append(node('strong',nowLabel(r.salvoEm)+(f.setor?' · '+f.setor:'')),node('small','Rascunho '+id.slice(0,8)));
  const open=btn(safeReceipt(sentRows[id])?'Ver rascunho':'Abrir cópia');
  open.onclick=()=>{
   if(!access||busy)return;
   if(revision&&!window.confirm('Abrir esta cópia e descartar os campos não salvos do formulário atual?'))return;
   reset();for(const [k,v] of Object.entries(f))controls.get(k).el.value=fixedHeader[k]??v;
   revision=0;mark('Cópia do rascunho '+id.slice(0,8)+'. Salvar criará outro rascunho.');
   general.scrollIntoView({block:'start'});controls.get('ocorrencia').el.focus({preventScroll:true});
  };
  item.append(open);const receipt=sentRows[id];
  if(safeReceipt(receipt)){item.append(node('span','Enviado · '+receipt.numero+' · '+fmt(receipt.data),'tag'));sentList.append(item);}
  else if(isArchived(id)){item.append(node('span','Arquivado','tag'));archiveList.append(item);}
  else{const pick=node('input');pick.type='checkbox';pick.setAttribute('aria-label','Selecionar rascunho '+id.slice(0,8));pick.checked=selected.has(id);pick.disabled=!archiveReady||archiveBusy;pick.onchange=()=>{if(pick.checked)selected.add(id);else selected.delete(id);syncArchive();};item.prepend(pick);item.append(node('span',archiveReady?'Pendente':'Arquivamento não conferido','tag'));draftList.append(item);}
 }
 if(!archiveList.children.length)archiveList.append(node('p',archiveReady?'Nenhum rascunho arquivado.':'Arquivamento indisponível nesta sessão.'));
 const receipts=Object.entries(sentRows).filter(([id,x])=>idOK(id)&&safeReceipt(x)).sort((a,b)=>b[1].data.localeCompare(a[1].data));
 if(!receipts.length)sentList.append(node('p','Nenhuma notificação confirmada.'));
 for(const [id,x] of receipts.filter(([id])=>!rows.some(([key])=>key===id))){const row=node('div',null,'rm-row');row.append(node('strong',x.numero),node('span',fmt(x.data)),node('small','Rascunho '+id.slice(0,8)));sentList.append(row);}
}
async function refresh(){
 const a=access;if(!a)return;const gen=generation;
 retry.disabled=true;
 try{
  const [d,s,z]=await Promise.all([a('rascunhos'),a('enviadas'),archiveAccess?archiveAccess().then(value=>({value}),()=>null):Promise.resolve(null)]);
  if(gen!==generation)return;draftRows=safeObject(d);sentRows=safeObject(s);archiveReady=!!z;if(z){archiveRows=safeObject(z.value);}else if(archiveAccess){archiveAccess=null;archiveLogin.disabled=!archiveSdk;archiveState.textContent='A conexão do arquivamento expirou. Reconecte para confirmar quais rascunhos estão pendentes.';}for(const id of selected)if(!draftRows[id]||isArchived(id)||safeReceipt(sentRows[id]))selected.delete(id);queueReady=true;renderLists();
 }catch{if(gen===generation)mark('Não foi possível consultar os rascunhos e notificações. Tente atualizar a lista.');}
 finally{if(gen===generation)retry.disabled=false;}
}
retry.onclick=refresh;
archive.onclick=async()=>{
 if(!access||!archiveAccess||archive.disabled)return;
 const a=archiveAccess, gen=generation, ids=[...selected].filter(id=>draftRows[id]&&!isArchived(id)&&!safeReceipt(sentRows[id]));if(!ids.length)return;
 archiveBusy=true;renderLists();
 await Promise.allSettled(ids.map(id=>a(id,{arquivadoEm:Date.now()})));
 if(gen!==generation)return;
 await refresh();if(gen!==generation)return;
 archiveBusy=false;renderLists();
 const n=ids.filter(id=>isArchived(id)&&!safeReceipt(sentRows[id])).length;
 archiveState.textContent=archiveReady?n+' de '+ids.length+' rascunho(s) arquivado(s). As respostas foram preservadas.':'Não consegui confirmar o arquivamento. Reconecte e atualize a lista antes de tentar de novo.';
};
form.addEventListener('input',()=>revision++);
fresh.onclick=()=>{
 if(revision&&!window.confirm('Descartar os campos não salvos e abrir um novo rascunho?'))return;
 reset();revision=0;mark('Novo rascunho. As cópias salvas foram preservadas.');
};
form.onsubmit=e=>{
 e.preventDefault();
 if(!access||busy)return;
 const snapshot=propose(), payload=JSON.stringify(snapshot);
 const defaulted=[...assessmentKeys].filter(k=>!controls.get(k).el.value).length;
 if(payload.length>24000){mark('O rascunho excede o tamanho permitido. Reduza os textos antes de salvar.');return;}
 const missing=[...controls].filter(([k,c])=>c.required&&!snapshot[k].trim());
 pending={campos:payload,revisao:revision};
 body.replaceChildren(node('p','Salvar não envia ao Interact. Não inclua dados que identifiquem pacientes.'));
 if(defaulted)body.append(node('p',defaulted+' item(ns) de avaliação em branco serão salvos como Conforme. As exceções marcadas serão mantidas.'));
 if(missing.length)body.append(node('p',missing.length+' campo(s) obrigatório(s) ainda sem resposta. Você pode salvar como rascunho, mas não está pronto para envio.'));
 const list=node('dl');for(const [k,c] of controls){list.append(node('dt',c.label),node('dd',snapshot[k]?(c.el.type==='date'?fmt(snapshot[k]):snapshot[k]):'Em branco'));}
 const scroller=node('div');scroller.style.maxHeight='52vh';scroller.style.overflow='auto';scroller.append(list);body.append(scroller);
 review.showModal();back.focus();
};
function closeReview(){review.close();body.replaceChildren();pending=null;}
back.onclick=closeReview;
review.addEventListener('cancel',()=>{body.replaceChildren();pending=null;});
confirm.onclick=async()=>{
 const a=access,c=pending;if(!a||!c||busy)return;
 closeReview();
 const gen=generation;
 const retrySame=retryRecord?.payload.campos===c.campos;
 const record=retrySame?retryRecord:{id:crypto.randomUUID(),payload:{versao:1,salvoEm:Date.now(),campos:c.campos}};
 retryRecord=record;busy=true;fields.disabled=true;mark('Salvando rascunho privado…');
 try{
  const got=await a('rascunhos',record.id,record.payload);
  if(gen!==generation)return;
  if(got?.versao!==1||got.salvoEm!==record.payload.salvoEm||got.campos!==record.payload.campos)throw Error('Não verificado');
  retryRecord=null;draftRows={...draftRows,[record.id]:got};renderLists();
  if(c.revisao===revision)revision=0;
  mark('Rascunho '+record.id.slice(0,8)+' salvo e conferido. Os campos continuam preenchidos. Nada foi enviado ao Interact.');
 }catch{if(gen===generation)mark('Não consegui confirmar o salvamento. Os campos continuam no formulário; tente salvar novamente.');}
 finally{if(gen===generation){busy=false;fields.disabled=false;}}
};
reset();fields.disabled=true;retry.disabled=true;renderLists();
let archiveSdk=null, archiveAuth=null, archiveDb=null;
const archiveBase='https://www.gstatic.com/firebasejs/13.5.1/';
void Promise.all(['firebase-app.js','firebase-auth.js','firebase-database.js'].map(x=>import(archiveBase+x))).then(([app,auth,db])=>{
 const x=app.initializeApp({apiKey:'AIzaSyDYjcbvT5mhxg25KrPFb_rZS_mtX0Cbn5w',authDomain:'painel-de-indicadores-demo.firebaseapp.com',databaseURL:'https://painel-de-indicadores-demo-default-rtdb.firebaseio.com',projectId:'painel-de-indicadores-demo'},'mensal-arquivamento');
 archiveAuth=auth.initializeAuth(x,{persistence:auth.inMemoryPersistence,popupRedirectResolver:auth.browserPopupRedirectResolver});archiveDb=db.getDatabase(x);archiveSdk={...auth,...db};archiveLogin.disabled=!access;
}).catch(()=>{archiveState.textContent='Não foi possível carregar a conexão de arquivamento.';});
archiveLogin.onclick=async()=>{
 if(!access||!archiveSdk||archiveLogin.disabled)return;
 const gen=generation;archiveLogin.disabled=true;
 try{
  const provider=new archiveSdk.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
  const {user}=await archiveSdk.signInWithPopup(archiveAuth,provider);
  if(gen!==generation||!access){await archiveSdk.signOut(archiveAuth);return;}
  const fn=async(id,value)=>{
   if(gen!==generation||archiveAuth.currentUser!==user||!access)throw Error('Sessão encerrada');
   if(id!==undefined&&!idOK(id))throw Error('Rascunho inválido');
   const ref=archiveSdk.ref(archiveDb,'riscosMensalV1/arquivados'+(id?'/'+id:''));
   if(value!==undefined){if(!id||Object.keys(value).length!==1||!Number.isFinite(value.arquivadoEm))throw Error('Marcador inválido');await archiveSdk.set(ref,value);}
   const result=await archiveSdk.get(ref);if(gen!==generation||archiveAuth.currentUser!==user)throw Error('Sessão encerrada');return result.val();
  };
  await fn();if(gen!==generation||!access)return;archiveAccess=fn;await refresh();if(gen!==generation)return;
  if(!archiveReady)throw Error('Fila indisponível');archiveState.textContent='Arquivamento conectado. Selecione os rascunhos pendentes.';
 }catch{if(gen===generation){archiveAccess=null;archiveReady=false;renderLists();archiveState.textContent='Não consegui conectar o arquivamento. Use a conta Google autorizada.';if(archiveAuth?.currentUser)await archiveSdk.signOut(archiveAuth).catch(()=>{});}}
 finally{if(gen===generation)archiveLogin.disabled=!!archiveAccess||!access;}
};
window.portalRiscosMensal=Object.freeze({
 connect(fn,defaults){if(typeof fn!=='function')return;access=fn;generation++;busy=false;queueReady=false;draftRows={};sentRows={};archiveRows={};archiveReady=false;archiveBusy=false;selected.clear();archiveAccess=null;archiveLogin.disabled=!archiveSdk;archiveState.textContent='Conecte o arquivamento para distinguir pendentes de arquivados.';initial=safeObject(defaults);reset();fields.disabled=false;renderLists();void refresh();},
 disconnect(){queueReady=false;access=null;initial={};generation++;busy=false;revision=0;retryRecord=null;draftRows={};sentRows={};archiveRows={};archiveReady=false;archiveBusy=false;selected.clear();archiveAccess=null;archiveLogin.disabled=true;if(archiveAuth?.currentUser&&archiveSdk)void archiveSdk.signOut(archiveAuth).catch(()=>{});closeReview();reset();fields.disabled=true;retry.disabled=true;renderLists();mark('');}
});
})();
