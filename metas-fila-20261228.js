(() => {
'use strict';
const mount=document.getElementById('mpMount');if(!mount)return;
const catalog={"metas":{"META 1 - IDENTIFICAÇÃO DO PACIENTE:":"Paciente encontra-se com a pulseira de identificação conforme protocolo de identificação Hapvida/NDI - legível com nome completo e data nascimento ?:|Paciente reconhece a importância dos 2 identificadores da pulseira (nome completo e data de nascimento)?:|O paciente relata que os profissionais conferem a identificação antes de realizar qualquer procedimento?:|A placa beira leito está preenchida com o nome completo e data de nascimento?:|Os medicamentos instalados e ou administrados estão  rotulados (com nome completo e data de nascimento)?:|A dieta do paciente está identificada com nome completo e data de nascimento?:|Os laudos de imagens digitais estão  identificadas com nome completo e data de nascimento?:|Há evidência de identificação com nome completo e data de nascimento em todos os documentos impressos do paciente (incluindo consentimento, recusas, formulários):|Em caso de binômio, há evidência do preenchimento correto das três pulseiras numeradas de acordo com o protocolo Hapvida/NDI? :|Em caso de binômio, houve conferência das 3 pulseiras numeradas pela mãe e/ou acompanhante antes da indução anestésica em voz alta?:|Em caso de binômio, foi realizado o preenchimento da ficha de conferência de pulseiras do RN? :|Após a confirmação da alta hospitalar há evidência de que a pulseira de identificação foi retirada somente pelo porteiro? :","META 2 - COMUNICAÇÃO SEGURA:":"Em caso da unidade auditada ser origem, o SBAR foi aberto corretamente (Nome completo, data de nascimento, SSVV e dispositivos do setor de origem)?:|No SBAR de origem foi descrita avaliação de cuidado adequada ao paciente?:|No SBAR de origem foram descritas recomendações/ pendências de cuidado adequadas ao paciente?:|Na unidade de origem os sinais vitais foram preechidos no SBAR  no momento da transferência do paciente  para unidade de destino?:|No SBAR de origem foi avaliado o risco de transporte e carimbado pelo médico?:|Em caso da unidade auditada ser destino, no momento da admissão os sinais vitais foram verificados e preenchidos corretamente no SBAR?:|Passagem de Plantão foi devidamente preenchida e assinada pelos profissionais (técnicos e enfermeiros)?:|Paciente e familia entrevistados receberam as informações  sobre o seu tratamento? :|As informações passadas para o paciente/família  estão registradas em prontuário?:|As anotações/evoluções condizem com a clínica do paciente?:|Cuidados relatados condizem com registro/evolução em prontuário?:|Foi realizada entrega de fórmula do RN corretamente?:","META 3 - SEGURANÇA MEDICAMENTOSA:":"O profissional sabe identificar quais são as medicações de alta vigilância?:|As medicações de alta vigilância são diferenciadas por etiqueta / embalagem vermelha?:|As medicações de alta vigilância são identificadas de maneira diferenciada em prescrição?:|As medicações de alta vigilância/ psicotrópicos foram entregues diretamente para o enfermeiro e armazenadas em armário trancado?:|Em caso de medicação de alta vigilância os profissionais realizam dupla checagem no preparo, na administração e no registro em prontuário ?:|O preparo do KCL foi realizado exclusivamente pelo enfermeiro?:|As medicações preparadas para administração / soroterapia / bomba de infusão / equipo estão identificadas com data e horário e registrado em evolução?:|Foi realizada a reconciliação medicamentosa na admissão de internação do paciente de acordo com as responsabilidades definidas (médico, enfermeiro, farmacêutico)?:|Os acessos venosos (central/ periférico) estão corretamente fixados, identificados e dentro da validade, sem sinais de flebite?:|Em caso de possuir alergia, o paciente está corretamente identificado com pulseira rosa e na placa beira leito?:|Em caso de possuir alergia, está sinalizada com carimbo na Prescrição médica e descrito na evolução de enfermagem?:|Os profissionais reconhecem e realizam as etapas dos 9 certos na administração de medicação?:|Em caso de \"quase erro\" (Near Miss) na administração de medicações, foi notificado no Interact?:","META 4 - CIRURGIA SEGURA:":"@A cirurgia foi acompanhada pelo auditor no Centro Cirúrgico?:|@ANTES DA ADMISSÃO:|Há uma sala disponível para urgências de acordo com o perfil de atendimento?:|O bate mapa ocorreu 48 horas e 24 horas antes do procedimento?  :|Foi priorizado recursos e insumos necessários para a cirurgia?:|A equipe necessária para organização da cirurgia participou do bate mapa?:|A cirurgia ocorreu na data e horário programado?:|A sala foi organizada em tempo oportuno para a realização da cirurgia?:|Os materiais ficaram disponíveis em tempo oportuno para a cirurgia?:|Houve uma admissão do paciente no Centro Cirúrgico?:|Houve aferição de sinais vitais na admissão do paciente?:|Existe um médico anestesista para cada sala cirúrgica? :|A medicação Dantrolene está disponível na farmácia para casos de Hipertermia Maligna?:|Está disponivel o kit de alergia a látex? :|A equipe conhece o Protocolo de Atendimento a Paciente com Alergia/ Sensibilidade a Látex?:|O material de OPME esta disponível? (Se aplicável):|@SIGN IN - ANTES DE INICIAR PROCEDIMENTO ANESTÉSICO:|O paciente confirma e participa dessa etapa: identificação (nome completo e data de nascimento) e procedimento que será submetido?:|A equipe realiza a confirmação de alergias conhecidas do paciente?:|Paciente está com a lateralidade demarcada pelo cirurgião antes de entrar na sala, se aplicável? A lateralidade é padronizada como um circulo circunscrito parecendo alvo.:|Foi realizado a checagem de funcionalidade de todos os equipamentos da sala cirúrgica (carrinho de anestesia, monitor, bomba de infusão, aspirador, rede de gases, foco ci:|Foi realizada tricotomia prévia?:|Houve confirmação de jejum com o paciente?:|Foi realizado banho conforme preconizado? Banho pré-operatório com clorexidine 2% em até 2 horas antes das cirurgias com prótese e de grande porte e banho com sabonete ne:|O médico cirurgião discutiu com o paciente o risco cirúrgico e foi aplicado o termo de consentimento livre e esclarecido (assinatura do médico e paciente):|O médico anestesista discutiu com o paciente o risco anestésico e foi aplicado o termo de consentimento livre e esclarecido? (Assinatura do médico e paciente):|@TIME OUT - ANTES DA INCISÃO CIRÚRGICA:|Equipe cirúrgica foi apresentada a todos os presentes em sala com nome e função?:|Cirurgião confirma identificação do paciente, cirurgia proposta e lateralidade?:|O antibiótico profilático foi administrado de 0 a 60 minutos antes da incisão?:|Equipe realiza a confirmação da disponibilidade das imagens necessárias ao procedimento?:|Equipe realiza a confirmação do número de caixas de instrumentais abertos em sala?:|Foi avaliado a possibilidade de via aérea difícil?:|Está disponível o kit para via aérea difícil (VAD), se avaliado necessidade na avaliação pré anestésica?:|Foi realizada embrocação vaginal conforme protocolo no caso de paciente ser elegível?:|Foi realizado a reserva de hemocomponentes se necessário?:|A equipe realizou a avaliação de necessidade de vaga de UTI?  :|Há evidência da ronda diária dos equipamentos e da checagem do carrinho de anestesia?:|Há evidência da troca da cal sodada no carrinho de anestesia, conforme protocolo?:|Equipe conferiu a esterilização dos materiais ( caixas e instrumentais avulsos)?:|@SIGN OUT- ANTES DA SAÍDA DO PACIENTE DA SALA CIRURGICA:|Equipe realizou a conferência do número de compressas utilizadas?:|Equipe realizou a conferência do número de gazes utilizadas? :|Equipe realizou a conferência do número de agulhas/ fio cirurgico utilizadas?:|Equipe realizou a contagem de instrumentais utilizados em sala de acordo com a quantidade de caixas abertas?:|Equipe realizou a contagem da OPME utilizada?:|Em caso de anatomo patológico, as peças foram contadas, identificadas e acondicionadas corretamente?:|@PÓS CIRURGICO:|Houve uma admissão do paciente na Recuperação pós anestésica?  :|A equipe realizou a Escala de Aldrete e Kroulik?  :|A equipe aferiu os sinais vitais conforme protocolo?  :|O médico anestestesista avaliou o paciente e formalizou a alta? :|Foi realizado o preenchimento correto do SBAR de saída da RPA?:|@PARTO CESÁREA SEGURO:|Foram realizadas sorologias na admissão? :|Foi avaliado a estimativa de perda sanguínea maior que 500 ml em adultos ou 7 ml/kg em crianças?:|Houve contato pele a pele mãe-RN?:|Houve amamentação na primeira hora?:|Paciente classificada de acordo com o risco de TEV obstétrico?:|Foi coletada tipagem do RN do cordão umbilical?:","META 6 - PREVENÇÃO DE QUEDA:":"Paciente com risco de queda detectado está com a pulseira?:|O paciente recebeu orientações sobre o risco de queda?:|O familiar/ acompanhante recebeu orientações sobre o risco de queda?:|Há identificação do risco de queda no painel beira leito?:|O Termo de orientação de Risco de Queda foi preenchido e assinado pelo paciente/responsável?:|Realizada identificação do grau de risco de quedas em até 12 horas após a admissão  ( aplicação de escala de Morse Ou Humpty Dumpty)?:|Há evidências da realização diária da avaliação do grau de risco de queda ( aplicação de escala de Morse Ou Humpty Dumpty)?:|Na prescrição de enfermagem há evidência de intervenção de enfermagem relacionados à prevenção do risco de quedas?:|A equipe realiza cuidados preventivos relacionados ao risco de queda e checa na prescrição de enfermagem?:|Em caso de ocorrência de queda, foi realizada a notificação no Interact?:","META 7 - PREVENÇÃO DE LP:":"Paciente e familiares estão orientados quanto à classificação de riscos e os cuidados para evitá-los?:|Há identificação do risco de LP no painel beira leito?:|Realizada identificação do risco de LP em até 6 horas após a admissão do paciente utilizando a escala (Braden, Braden Q, risco neonatos)?  :|Há evidências da realização diária da avaliação do risco de LP ( aplicação de escala de Braden, Braden Q, risco neonatos )?:|Na prescrição de enfermagem há evidência de intervenção de enfermagem relacionados à prevenção do risco de LPP?:|A equipe realiza cuidados preventivos relacionados ao risco de LP e checa na prescrição de enfermagem (mudança de decúbito)?:|Evidência da realização da avaliação nutricional aos usuários com risco de LP.:|Em caso de ocorrência de LP, foi realizada a notificação no Interact?:"},"protocolos":{"CÓDIGO AMARELO/AZUL:":"O acionamento seguiu os critérios estabelecidos no protocolo?:|A avaliação do médico  após acionamento pelo Enfermeiro foi realizada em até 30 minutos?:|Foi necessário reclassificar a frequência  de aferição dos SSVV conforme quadro clinico ?:|A enfermagem cumpriu a frequência de aferição dos SSVV conforme estabelecido pelo médico e registrou em prontuário?:|O médico reavaliou o paciente em até 1 hora e registrou em evolução? :","EXAME CRÍTICO:":"Houve comunicação do resultado pelo laboratório/ setor de imagem?:|Resultado recebido e conduta foram evoluídos pelo médico?:|Foi realizada a conduta prescrita e registrada em prontuário?:","HEMOTRANSFUSÃO:":"O Termo de consentimento foi aplicado, preenchido e assinado?:|Ficha acompanhamento está completa (dados do paciente, do hemocomponente e Sinais vitais)?:|Os hemocomponentes instalados e/ou administrados estão rotulados (nome completo e data de nascimento)?:|No caso de reação adversa, houve tratativa e registro adequados?:","HEMODIÁLISE:":"O Termo de consentimento foi aplicado, preenchido e assinado?:|A Ficha de acompanhamento esta completa (com peso e balanço hídrico)?:","HPP:":"Foi realizada a classificação correta da paciente?:|Paciente com médio ou alto risco esta utilizando a pulseira? (Amarela Hapvida, Azul NDI):|Foi realizado a estratificação do risco pelo médico?:|Pacientes médio/alto risco com AVP?:|Colhido tipagem sanguínea e HMG de paciente médio/alto risco?:|Paciente alto risco com reserva sanguínea?:|A classificação do risco foi revisada após o parto?:|Realizado condutas preventivas baseadas na estratificação?:|Realizado avaliação da perda sanguínea?:|Condutas durante o tratamento de HPP?:","SEPSE:":"Foram assinalados dois ou mais critérios de SIRS e/ou critério de disfunção orgânica para abertura do protocolo? :|Foi realizada coleta de hemocultura e lactato?:|Foi realizado antibiótico em até 1 hora?:|Foi coletada 2ª amostra de lactato (pacote 3ª hora)?:|Foi realizada reposição volêmica com 30 ml/kg de cristalóide?:","DOR TORÁCICA:":"O ECG foi realizado em até 10 minutos após o primeiro contato com paciente?:|O laudo do TeleECG foi liberado em até 15 minutos após a realização do exame?:|Foi solicitado Telecardio após laudo do ECG?:|A resposta do Telecardio determinou a conduta?:|Em caso de fibrinólise, foi realizada em até 30 minutos da chegada do paciente (porta-agulha)?:|Em caso de hemodinâmica, foi realizada em até 90 minutos da chegada do paciente (porta-balão)?:","ABREVIAÇÃO JEJUM:":"Foi aberto protocolo para paciente elegível?:|Foi oferecido Maltodextrina em até 3h antes do procedimento?:","ESCALA DE ELPO (POSICIONAMENTO CIRURGICO):":"Realizado abertura de protocolo de ELPO para cirurgias de médio/grande porte?:|Realizada a classificação correta da paciente de acordo com o procedimento cirúrgico?:|Foram realizados os cuidados preconizados de acordo com a classificação?:|Foi necessário reposicionamento cirúrgico?:|Houve nova classificação cirúrgica após reposicionamento?:"}};
const el=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n;};
const box=(p,t,open=false)=>{const d=el('details');d.open=open;d.append(el('summary',t));d.style.margin='12px 0';p.append(d);return d;};
const field=(p,t,c)=>{const l=el('label');l.style.cssText='display:grid;gap:.3rem;margin:.65rem 0;min-width:0';const caption=el('span',t);caption.style.whiteSpace='pre-wrap';l.append(caption,c);c.style.cssText='width:100%;max-width:100%;box-sizing:border-box';p.append(l);return c;};
const select=(p,t,op)=>{const s=el('select'),initial=el('option','Selecione…');initial.value='';s.append(initial);for(const o of op)s.append(el('option',o));return field(p,t,s);};
const input=(p,t,type='text')=>{const a=el('input');a.type=type;a.autocomplete='off';return field(p,t,a);};
const fixed=(p,t,txt)=>{const a=el('input');a.value=txt;a.disabled=true;return field(p,t,a);};
const button=(p,t,fn)=>{const b=el('button',t);b.type='button';b.addEventListener('click',fn);p.append(b);return b;};
const yes=['Sim','Não'],ratings=['Conforme','Não conforme','Não avaliado','Não se aplica'], all=[], groups=[], key='family.metas.rascunho.v1';
const testBox=el('section');testBox.className='nf-test';
testBox.append(el('h2','Auditoria de Metas de Segurança'),el('p','O formulário começa em branco, com Hospital Family como unidade. Cada auditoria fica em um rascunho separado na fila privada. Salvar aqui não envia ao Interact.'));
mount.append(testBox);
const gen=box(mount,'Informações gerais',true);
const occurrence=input(gen,'Ocorrência');occurrence.required=true;occurrence.maxLength=240;
const description=field(gen,'Descrição',el('textarea'));description.required=true;description.rows=4;description.maxLength=4000;description.autocomplete='off';
gen.append(el('p','Ocorrência e Descrição são obrigatórias no Interact.'));
const cls=box(mount,'Classificação',true),st=box(cls,'Padrão',true);
fixed(st,'Unidade auditada','Hospital Family');
const sector=select(st,'Setor auditado',['ALOJAMENTO CONJUNTO','CENTRO CIRURGICO','EMERGÊNCIA ADULTO','EMERGÊNCIA OBSTETRICIA','EMERGÊNCIA PEDIATRICO','ENDOSCOPIA/ COLONO','HEMODINÂMICA','ONCOLOGIA','OUTRO','POSTO DE INDUÇÃO','PPP','TOMOGRAFIA/RX/US','UNIDADE DE INTERNAÇÃO CIRURGICA','UNIDADE DE INTERNAÇÃO CLINICA','UNIDADE DE INTERNAÇÃO PEDIATRICA','UTI ADULTO','UTI NEO','UTI PEDIATRICA']);
const profile=select(st,'Perfil do paciente',['Clínico','Cirúrgico']);
const tipoAuditoria=select(st,'Tipo de auditoria',['Observacional do Paciente e Prontuário','Somente Prontuário Eletrônico']);tipoAuditoria.required=true;
const date=input(st,'Data da auditoria','date');
const auditor=input(st,'Auditores');auditor.maxLength=120;auditor.placeholder='Nome completo do auditor';
const auditorKey='family.metas.auditor.v1';
const auditorStatus=el('p');auditorStatus.setAttribute('role','status');
function cleanAuditor(s){return (typeof s==='string'?s:'').trim().replace(/\s+/g,' ').slice(0,120);}
try{auditor.value=cleanAuditor(localStorage.getItem(auditorKey));}catch{}
button(st,'Lembrar meu nome neste navegador',()=>{
 if(activeExample){auditorStatus.textContent='O auditor do rascunho não será memorizado.';return;}
 const name=cleanAuditor(auditor.value);
 if(!name){auditorStatus.textContent='Digite seu nome completo em Auditores.';return;}
 try{localStorage.setItem(auditorKey,name);auditorStatus.textContent='Nome preenchido automaticamente nas próximas visitas neste navegador.';}
 catch{auditorStatus.textContent='Não foi possível lembrar o nome neste navegador.';}
});
st.append(auditorStatus);

const ident=box(st,'Identificação do paciente · teste',true);
ident.append(el('p','O número de atendimento aceita até 32 dígitos, sem prefixo obrigatório.'));
const initials=input(ident,'Iniciais do paciente');initials.maxLength=24;initials.spellcheck=false;
const birth=input(ident,'Data de nascimento','date');
const visit=input(ident,'Número do atendimento');visit.maxLength=32;visit.setAttribute('inputmode','numeric');visit.spellcheck=false;

const prot=box(cls,'PROTOCOLOS HAPVIDA/NDI APLICÁVEIS AO PACIENTE'), metas=box(cls,'AUDITORIA DE METAS DE SEGURANÇA - PACIENTE + PRONTUÁRIO',true);
prot.append(el('p','Ao salvar, só os protocolos não selecionados ficam como Não. Protocolos marcados como Sim e as respostas dos itens são preservados.'));
box(mount,'Anexos').append(el('p','Anexos somente no Interact.'));
const summary=box(mount,'Revisão e rascunho',true), stat=el('p'), review=el('div'), saved=el('p');saved.setAttribute('role','status');
stat.setAttribute('role','status');summary.append(stat,review);
const visible=o=>o.parents.every(x=>x.value==='Sim'), pool=()=>all.filter(visible);
function refresh(){const a=pool();stat.textContent=a.length+' itens aplicáveis · '+a.filter(x=>!x.s.value).length+' pendentes de conformidade · '+groups.flatMap(g=>g.binary).filter(x=>visible(x)&&!x.s.value).length+' campos de Sim/Não sem resposta.';review.replaceChildren();saved.textContent='Alterações ainda não salvas.';}
function group(p,name,items){
 const g=box(p,name), gate=select(g,name,yes), body=el('div');g.append(body);body.hidden=true;
 const entry={name,gate,body,isProtocol:p===prot,binary:[{s:gate,text:name,parents:[]}]};groups.push(entry);
 gate.addEventListener('change',()=>{body.hidden=gate.value!=='Sim';refresh();});
 let sub=body,parents=[gate];for(const text of items.split('|')){
  if(text.startsWith('@')){const phase=select(body,text.slice(1),yes);entry.binary.push({s:phase,text:text.slice(1),parents:[gate]});phase.addEventListener('change',refresh);}
  else {const s=select(sub,text,ratings);all.push({s,parents:parents.slice(),text,name});s.addEventListener('change',refresh);}
 }
}
for(const [k,v] of Object.entries(catalog.protocolos))group(prot,k,v);
for(const [k,v] of Object.entries(catalog.metas))group(metas,k,v);

const layout='metas-interact-48', basic=[date,sector,profile];
const optionsFor=s=>Array.from(s.options||[]).map(o=>o.value);
for(const s of [...basic,auditor,occurrence,description,initials,birth,visit])s.addEventListener('change',refresh);
function snapshot(){
 return {layout,basic:basic.map(s=>s.value),auditor:cleanAuditor(auditor.value),gates:groups.map(g=>g.gate.value),binary:groups.flatMap(g=>g.binary.slice(1)).map(x=>visible(x)?x.s.value:''),ratings:all.map(x=>visible(x)?x.s.value:'')};
}
function defaultProtocols(){
 for(const g of groups)if(g.isProtocol&&!g.gate.value){g.gate.value='Não';g.body.hidden=true;}
}
function save(){
 if(activeExample){saved.textContent='Preparando rascunho…';return;}
 try{localStorage.setItem(key,JSON.stringify(snapshot()));saved.textContent='Rascunho salvo neste navegador. Nada foi enviado ao Interact.';}
 catch{saved.textContent='Não foi possível salvar neste navegador. As respostas continuam abertas nesta tela.';}
}
function restore(){
 try{const raw=localStorage.getItem(key);if(!raw)return;const d=JSON.parse(raw);const previous=d.layout==='metas-interact-40';if(!previous&&d.layout!==layout)return;
   const parsed=(list,i)=>Array.isArray(list)&&typeof list[i]==='string'?list[i]:'';
   basic.forEach((s,i)=>{const v=parsed(d.basic,previous?i+2:i);if(optionsFor(s).includes(v)||s.type==='date'&&/^\d{4}-\d{2}-\d{2}$/.test(v))s.value=v;});
   if(!auditor.value)auditor.value=cleanAuditor(d.auditor);
   groups.forEach((g,i)=>{g.gate.value=yes.includes(parsed(d.gates,i))?d.gates[i]:'';g.body.hidden=g.gate.value!=='Sim';if(!g.body.hidden)g.body.parentElement.open=true;});
   groups.flatMap(g=>g.binary.slice(1)).forEach((x,i)=>{const v=parsed(d.binary,i);if(visible(x)&&yes.includes(v))x.s.value=v;});
   all.forEach((x,i)=>{const v=parsed(d.ratings,i);if(visible(x)&&ratings.includes(v))x.s.value=v;});
   refresh();saved.textContent='Rascunho restaurado deste navegador. Nenhum envio feito.';
 }catch{saved.textContent='Não foi possível recuperar o rascunho neste navegador.';}
}
function reviewDraft(mode){
 activeExample=mode;
 review.replaceChildren();
 let fict=null;
 if(activeExample){
  const controls=Object.values(fixtureFields);
  if(controls.some(c=>!c.value.trim())||!/^[0-9]{1,32}$/.test(visit.value.trim())){
   review.append(el('p','Preencha os campos obrigatórios, inclusive Tipo de auditoria. Informe até 32 dígitos no número de atendimento.'));
   (controls.find(c=>!c.value.trim())||visit).focus();return;
  }
 }
 const pending=pool().filter(x=>!x.s.value);
 if(!pending.length){
  review.append(el('p','Não há itens de conformidade em branco. Os protocolos não selecionados serão marcados como Não.'));
  const ok=button(review,'Confirmar e salvar',()=>{if(fict&&!fict.checked)return;defaultProtocols();refresh();save();void syncTest();});ok.disabled=!!fict;fict?.addEventListener('change',()=>ok.disabled=!fict.checked);(fict||ok).focus();return;
 }
 review.append(el('p','Revise os itens em branco antes de salvar. Confirme em lote só se todos os itens abaixo foram conferidos e estão conformes.'));
 const list=el('ul');
 for(const x of pending)list.append(el('li',x.name+' · '+x.text));
 const check=el('input');check.type='checkbox';
 const label=el('label');label.append(check,el('span',' Conferi todos os itens listados e todos estão conformes.'));
 review.append(list,label);
 const b=button(review,'Confirmar conformes e salvar',()=>{if(!check.checked||(fict&&!fict.checked))return;for(const x of pending)if(visible(x)&&!x.s.value)x.s.value='Conforme';defaultProtocols();refresh();save();void syncTest();});b.disabled=true;
 const canSave=()=>b.disabled=!check.checked||(fict&&!fict.checked);check.addEventListener('change',canSave);fict?.addEventListener('change',canSave);
 button(review,'Voltar ao formulário',()=>{review.replaceChildren();saveButton.focus();});
}
const saveButton=button(summary,'Salvar',()=>reviewDraft('A'));
saveButton.classList.add('metas-save-primary');

summary.append(el('p','Salvar guarda a auditoria na fila privada sem limpar a tela nem enviar ao Interact.'));
let cloudConnection=null, fullTestConnection=null, activeExample=null, exampleRecord=null, savingFull=false, queueEpoch=0, queueTimer=null, queueFetching=false;
const fixtureFields={ocorrencia:occurrence,descricao:description,setor:sector,perfil:profile,tipoAuditoria,dataAuditoria:date,auditor,iniciais:initials,nascimento:birth,atendimento:visit};
const testQueue=box(mount,'Fila de auditorias de Metas',true);
testQueue.classList.add('metas-queue-compact');
const queueStatus=el('p','Entre no painel para consultar os rascunhos.');
queueStatus.setAttribute('role','status');
const queueToolbar=el('div');queueToolbar.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:.5rem 0';
const queueRefresh=button(queueToolbar,'Atualizar fila',()=>void refreshTestQueue());
const historyButton=button(queueToolbar,'Histórico de enviadas e arquivadas',()=>{queueHistory.open=!queueHistory.open;if(queueHistory.open)queueHistory.scrollIntoView({block:'nearest'});});
testQueue.append(queueStatus,queueToolbar);
const queueList=el('div');testQueue.append(queueList);
const queueHistory=box(testQueue,'Histórico de auditorias',false);
const historyList=el('div');queueHistory.append(historyList);
const archivePanel=box(testQueue,'Gerenciar arquivamento',false);
const archiveConnect=button(archivePanel,'Conectar arquivamento com Google',()=>void openArchive());
const archiveButton=button(archivePanel,'Arquivar selecionados',()=>void doArchive());
const archiveStatus=el('p');archiveStatus.setAttribute('role','status');archivePanel.append(archiveStatus);
let archiveSDK=null,archiveAuth=null,archiveDB=null,archiveUser=null,archiveReady=false,archiveBusy=false,archiveLoading=false,archiveGeneration=0,eligible=new Set();
const archiveSelection=new Set();
const archiveId=id=>/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);
function archiveControls(){
 archiveConnect.disabled=!fullTestConnection||!archiveSDK||!!archiveUser||archiveLoading;
 archiveButton.disabled=queueFetching||!archiveReady||archiveBusy||!archiveSelection.size;
}
archiveControls();
const archiveRoot='metasAuditoriasV1/arquivados';
const archiveBase='https://www.gstatic.com/firebasejs/13.5.1/';
void Promise.all(['firebase-app.js','firebase-auth.js','firebase-database.js'].map(x=>import(archiveBase+x))).then(([a,b,c])=>{
 const app=a.initializeApp({apiKey:'AIzaSyDYjcbvT5mhxg25KrPFb_rZS_mtX0Cbn5w',authDomain:'painel-de-indicadores-demo.firebaseapp.com',databaseURL:'https://painel-de-indicadores-demo-default-rtdb.firebaseio.com',projectId:'painel-de-indicadores-demo'},'metas-arquivamento');
 archiveAuth=b.initializeAuth(app,{persistence:b.inMemoryPersistence,popupRedirectResolver:b.browserPopupRedirectResolver});
 archiveDB=c.getDatabase(app);archiveSDK={...b,...c};archiveControls();
}).catch(()=>{archiveStatus.textContent='Não foi possível carregar a conexão de arquivamento.';});
async function openArchive(){
 if(archiveConnect.disabled)return;
 const gen=archiveGeneration;
 archiveLoading=true;archiveControls();
 try{
  const provider=new archiveSDK.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
  const {user}=await archiveSDK.signInWithPopup(archiveAuth,provider);
  if(gen!==archiveGeneration||!fullTestConnection){await archiveSDK.signOut(archiveAuth);return;}
  await archiveSDK.get(archiveSDK.ref(archiveDB,archiveRoot));
  if(gen!==archiveGeneration||archiveAuth.currentUser!==user)return;
  archiveUser=user;await refreshTestQueue();
  if(gen===archiveGeneration&&archiveReady)archiveStatus.textContent='Arquivamento conectado. Selecione os rascunhos pendentes.';
 }catch{
  if(gen===archiveGeneration){archiveUser=null;archiveReady=false;archiveStatus.textContent='Não consegui conectar o arquivamento. Use a conta Google autorizada.';if(archiveAuth?.currentUser)await archiveSDK.signOut(archiveAuth).catch(()=>{});}
 }finally{if(gen===archiveGeneration){archiveLoading=false;archiveControls();}}
}
async function refreshTestQueue(options={}){
 const f=fullTestConnection, n=++queueEpoch, user=archiveUser;
 if(!f){queueFetching=false;queueRefresh.disabled=false;queueList.replaceChildren();historyList.replaceChildren();eligible.clear();archiveReady=false;archiveControls();queueStatus.textContent='Entre no painel para consultar os rascunhos.';return null;}
 queueFetching=true;queueRefresh.disabled=true;archiveControls();
 if(!queueList.children.length)queueStatus.textContent='Consultando a caixa privada…';
 try{
  const [data,receipts,marked]=await Promise.all([f('rascunhos'),f('enviadas'),user&&archiveAuth.currentUser===user?archiveSDK.get(archiveSDK.ref(archiveDB,archiveRoot)).then(s=>({data:s.val()}),()=>null):null]);
  if(n!==queueEpoch||f!==fullTestConnection)return null;
  queueList.replaceChildren();historyList.replaceChildren();eligible.clear();archiveReady=!!marked;
  if(user&&!marked){archiveUser=null;archiveStatus.textContent='Reconecte o arquivamento para confirmar os pendentes.';}
  const items=Object.entries(data||{}).filter(([id,x])=>archiveId(id)&&x?.versao===1&&Number.isFinite(x.salvoEm)).sort((a,b)=>b[1].salvoEm-a[1].salvoEm);
  const validReceipt=([id])=>{const d=receipts?.[id];return typeof d?.numero==='string'&&/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,69}$/.test(d.numero)&&/^\d{4}-\d{2}-\d{2}$/.test(d.data||'');};
  const archived=([id])=>Number.isFinite(marked?.data?.[id]?.arquivadoEm)&&!receipts?.[id];
  const pending=items.filter(x=>!receipts?.[x[0]]&&!archived(x));const uncertain=items.filter(x=>!!receipts?.[x[0]]&&!validReceipt(x));
  if(archiveReady)for(const [id] of pending)eligible.add(id);
  for(const id of archiveSelection)if(!eligible.has(id))archiveSelection.delete(id);
  queueStatus.textContent=pending.length+' sem comprovante de envio · '+items.filter(validReceipt).length+' enviada(s) confirmada(s) · Atualizado às '+new Date().toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo'});
  const groups=[[archiveReady?'Pendentes':'Sem comprovante de envio (arquivamento não conferido)',pending,queueList],['Enviadas',items.filter(validReceipt),historyList],['Arquivados',items.filter(archived),historyList]];
  if(uncertain.length)groups.push(['Comprovante a conferir',uncertain,queueList]);
  for(const [label,records,target] of groups){
   const section=el('section');section.style.cssText='margin:.65rem 0';section.append(el('h3',label+' ('+records.length+')'));
   if(!records.length){section.append(el('p','Nenhuma auditoria.'));target.append(section);continue;}
   const wrap=el('div');wrap.style.overflowX='auto';
   const table=el('table');table.style.cssText='width:100%;min-width:480px;border-collapse:collapse';
   const head=el('thead'),hr=el('tr'),body=el('tbody');
   for(const caption of ['Data da auditoria','Setor auditado','Status','Identificação']){const cell=el('th',caption);cell.scope='col';hr.append(cell);}
   head.append(hr);table.append(head,body);
   for(const [id,x] of records){
    const c=receipts?.[id],row=el('tr');let campos={};try{campos=JSON.parse(x.campos||'{}')||{};}catch{}
    const date=typeof campos.dataAuditoria==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(campos.dataAuditoria)?campos.dataAuditoria.split('-').reverse().join('/'):new Date(x.salvoEm).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
    const setor=typeof campos.setor==='string'?campos.setor:'—';
    const receipt=validReceipt([id]);const ref=el('td',receipt?'Interact: '+c.numero+' · '+c.data.split('-').reverse().join('/'):id.slice(0,8));
    if(eligible.has(id)){
     const pick=el('input');pick.type='checkbox';pick.checked=archiveSelection.has(id);pick.disabled=archiveBusy;pick.setAttribute('aria-label','Selecionar rascunho '+id.slice(0,8));
     pick.onchange=()=>{if(pick.checked)archiveSelection.add(id);else archiveSelection.delete(id);archiveControls();};ref.prepend(pick);
    }
    row.append(el('td',date),el('td',setor),el('td',receipt?'Enviada':archived([id])?'Arquivada':label==='Comprovante a conferir'?'Conferir comprovante':'Pendente'),ref);body.append(row);
   }
   wrap.append(table);section.append(wrap);target.append(section);
  }
  return archiveReady?new Set(items.filter(archived).map(x=>x[0])):null;
 }catch{if(n===queueEpoch){eligible.clear();archiveReady=false;queueStatus.textContent='Não foi possível atualizar a fila. Os resultados exibidos podem estar desatualizados.';}return null;}
 finally{if(n===queueEpoch){queueFetching=false;queueRefresh.disabled=false;archiveControls();}}
}
async function doArchive(){
 if(archiveButton.disabled||archiveUser!==archiveAuth.currentUser)return;
 const gen=archiveGeneration,user=archiveUser,ids=[...archiveSelection].filter(id=>eligible.has(id));if(!ids.length)return;
 archiveBusy=true;archiveControls();
 const value={arquivadoEm:Date.now()};
 await Promise.allSettled(ids.map(id=>archiveSDK.set(archiveSDK.ref(archiveDB,archiveRoot+'/'+id),value)));
 if(gen!==archiveGeneration||user!==archiveUser)return;
 archiveBusy=false;const checked=await refreshTestQueue();
 if(gen!==archiveGeneration)return;
 archiveStatus.textContent=checked?ids.filter(id=>checked.has(id)).length+' de '+ids.length+' rascunho(s) arquivado(s). As respostas foram preservadas.':'Não foi possível confirmar o arquivamento. Atualize a lista.';
}
function disconnectArchive(){
 archiveGeneration++;archiveUser=null;archiveReady=false;archiveBusy=false;archiveLoading=false;eligible.clear();archiveSelection.clear();archiveStatus.textContent='';
 if(archiveAuth?.currentUser&&archiveSDK)void archiveSDK.signOut(archiveAuth).catch(()=>{});
 archiveControls();
}
function selectionCode(){
 const code=(arr,options)=>arr.map(x=>Math.max(0,options.indexOf(x)+1)).join('');
 const s=snapshot();
 return 'F49:'+code([...s.gates,...s.binary],yes)+':'+code(s.ratings,ratings);
}
async function syncTest(){
 const full=activeExample==='A', f=full?fullTestConnection:cloudConnection;
 if(full&&savingFull)return;
 if(!f){saved.textContent=full?'Fila privada indisponível. O formulário continua aberto; não foi gravado.':'Caixa de teste indisponível. O rascunho ficou apenas neste navegador.';return;}
 if(full){savingFull=true;saveButton.disabled=true;}
 try{
  const code=selectionCode();
  if(!/^F49:[0-2]{22}:[0-4]{150}$/.test(code))throw Error('Formato inesperado');
  saved.textContent='Verificando o salvamento no Firebase…';
  if(full){
   const header=Object.fromEntries(Object.entries(fixtureFields).map(([k,c])=>[k,c.value]));
   if(Object.values(header).some(v=>!v.trim())||!/^[0-9]{1,32}$/.test(header.atendimento.trim()))throw Error('Campos obrigatórios incompletos');
   const campos=JSON.stringify({...header,unidade:'Hospital Family',respostas:code});
   if(exampleRecord&&exampleRecord.payload.campos!==campos)throw Error('Gravação anterior ainda não confirmada');
   if(!exampleRecord)exampleRecord={id:crypto.randomUUID(),payload:{versao:1,salvoEm:Date.now(),campos}};
   const record=exampleRecord;
   const got=await f('rascunhos',record.id,record.payload);
   if(got?.campos!==campos)throw Error('Leitura divergente');
   if(f===fullTestConnection){exampleRecord=null;review.replaceChildren();saved.textContent='Rascunho salvo separadamente. Nenhum envio ao Interact.';void refreshTestQueue();}
  }else{
   await f(code);
   if(f===cloudConnection)saved.textContent='Seleções de teste guardadas no Firebase. Nada foi enviado ao Interact.';
  }
 }catch{saved.textContent='O Firebase não confirmou o salvamento. Retome os mesmos dados para conferir sem duplicar.';}
 finally{if(full){savingFull=false;saveButton.disabled=false;}}
}
function refreshQueueIfVisible(){if(fullTestConnection&&!queueFetching&&!archiveBusy&&!document.hidden&&location.hash==='#metas-notificacoes')void refreshTestQueue();}
function stopQueueSync(){if(queueTimer!==null){clearInterval(queueTimer);queueTimer=null;}}
window.addEventListener('focus',refreshQueueIfVisible);
window.addEventListener('hashchange',refreshQueueIfVisible);
document.addEventListener('visibilitychange',refreshQueueIfVisible);
window.portalRascunhoTeste=Object.freeze({
 connect(fn){cloudConnection=fn;},
 connectFull(fn){stopQueueSync();fullTestConnection=fn;void refreshTestQueue();queueTimer=setInterval(refreshQueueIfVisible,15000);},
 disconnect(){stopQueueSync();cloudConnection=null;fullTestConnection=null;queueFetching=false;disconnectArchive();exampleRecord=null;void refreshTestQueue();}
});
const wipe=el('div');
button(summary,'Limpar rascunho…',()=>{
 if(savingFull||exampleRecord){saved.textContent='Confirme primeiro a gravação pendente para evitar duplicidade.';return;}
 wipe.replaceChildren(el('p',activeExample?'Limpar os campos da tela, sem apagar os rascunhos já gravados no Firebase?':'Excluir as respostas deste navegador e começar de novo?'));
 button(wipe,'Limpar formulário',()=>{
  if(savingFull||exampleRecord)return;
  try{if(!activeExample)localStorage.removeItem(key);}catch{saved.textContent='Não foi possível excluir o rascunho.';return;}
  for(const s of [...basic,tipoAuditoria,auditor,initials,birth,visit,occurrence,description])s.value='';exampleRecord=null;
  for(const g of groups){for(const x of g.binary)x.s.value='';g.body.hidden=true;}
  for(const x of all)x.s.value='';
  wipe.replaceChildren();refresh();saved.textContent='Formulário limpo. Os rascunhos gravados na caixa privada foram mantidos.';
 });
 button(wipe,'Cancelar',()=>wipe.replaceChildren());
});
summary.append(saved,wipe);
const link=el('a','Abrir o Interact');link.href='https://hapvida.interact.com.br/sa/custom/webtickets/intranet/access.jsp';link.target='_blank';link.rel='noopener noreferrer';summary.append(link);
summary.append(el('p','Transfira somente depois da revisão. O código oficial é emitido pelo Interact após o envio.'));

const historyKey='family.metas.enviadas.v1';
const sent=box(queueHistory,'Registro local anterior',false);
sent.append(el('p','Registre somente o número oficial e a data de envio confirmados no Interact. O histórico fica neste navegador e não inclui dados de pacientes.'));
const ticket=input(sent,'Número da notificação');ticket.maxLength=32;ticket.setAttribute('inputmode','numeric');
const sentDate=input(sent,'Data de envio','date');
const msg=el('p');msg.setAttribute('role','status');
const results=el('div');
const validNumber=/^[0-9]{1,32}$/;
const validDate=/^\d{4}-\d{2}-\d{2}$/;
function receipts(){
 const data=JSON.parse(localStorage.getItem(historyKey)||'[]');
 return Array.isArray(data)?data.filter(x=>x && typeof x.n==='string' && typeof x.d==='string' && validNumber.test(x.n) && validDate.test(x.d)):[];
}
function renderReceipts(){
 results.replaceChildren();
 try{
  const data=receipts().sort((a,b)=>b.d.localeCompare(a.d));
  if(!data.length){results.append(el('p','Nenhuma notificação registrada neste navegador.'));return;}
  const table=el('table'), cap=el('caption','Histórico de notificações enviadas'), head=el('thead'), h=el('tr'), body=el('tbody');
  for(const name of ['Número','Data de envio']){const th=el('th',name);th.scope='col';h.append(th);}
  head.append(h);
  for(const x of data){const row=el('tr');row.append(el('td',x.n),el('td',x.d.split('-').reverse().join('/')));body.append(row);}
  table.append(cap,head,body);results.append(table);
 }catch{results.append(el('p','Não foi possível abrir o histórico neste navegador.'));}
}
button(sent,'Registrar número oficial',()=>{
 const n=ticket.value.trim(), d=sentDate.value;
 if(!validNumber.test(n)||!validDate.test(d)){msg.textContent='Informe o número oficial em dígitos e a data de envio.';return;}
 try{
  const data=receipts();
  if(data.some(x=>x.n===n)){msg.textContent='Esse número já está no histórico.';return;}
  localStorage.setItem(historyKey,JSON.stringify([...data,{n,d}]));
  ticket.value='';sentDate.value='';msg.textContent='Número oficial e data registrados neste navegador.';renderReceipts();
 }catch{msg.textContent='Não foi possível gravar o histórico neste navegador.';}
});
sent.append(msg,results);renderReceipts();
mount.append(testQueue);
refresh();saved.textContent='Formulário pronto para preencher. Nenhuma alteração salva nesta sessão.';
})();