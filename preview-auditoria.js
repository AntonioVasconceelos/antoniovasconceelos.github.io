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
const gen=box(mount,'Informações gerais',true);
const occurrence=input(gen,'Ocorrência');occurrence.required=true;occurrence.maxLength=240;
const description=field(gen,'Descrição',el('textarea'));description.required=true;description.rows=4;description.maxLength=4000;description.autocomplete='off';
gen.append(el('p','Ocorrência e Descrição são obrigatórias. Nesta versão, use texto fictício: estes dois campos não são salvos nem enviados.'));
const cls=box(mount,'Classificação',true),st=box(cls,'Padrão',true);
fixed(st,'Unidade auditada','Hospital Family');
const sector=select(st,'Setor auditado',['ALOJAMENTO CONJUNTO','CENTRO CIRURGICO','EMERGÊNCIA ADULTO','EMERGÊNCIA OBSTETRICIA','EMERGÊNCIA PEDIATRICO','ENDOSCOPIA/ COLONO','HEMODINÂMICA','ONCOLOGIA','OUTRO','POSTO DE INDUÇÃO','PPP','TOMOGRAFIA/RX/US','UNIDADE DE INTERNAÇÃO CIRURGICA','UNIDADE DE INTERNAÇÃO CLINICA','UNIDADE DE INTERNAÇÃO PEDIATRICA','UTI ADULTO','UTI NEO','UTI PEDIATRICA']);
const profile=select(st,'Perfil do paciente',['Clínico','Cirúrgico']);
const date=input(st,'Data da auditoria','date');
const auditor=input(st,'Auditores');auditor.maxLength=120;auditor.placeholder='Nome completo do auditor';
const auditorKey='family.metas.auditor.v1';
const auditorStatus=el('p');auditorStatus.setAttribute('role','status');
function cleanAuditor(s){return (typeof s==='string'?s:'').trim().replace(/\s+/g,' ').slice(0,120);}
try{auditor.value=cleanAuditor(localStorage.getItem(auditorKey));}catch{}
button(st,'Lembrar meu nome neste navegador',()=>{
 const name=cleanAuditor(auditor.value);
 if(!name){auditorStatus.textContent='Digite seu nome completo em Auditores.';return;}
 try{localStorage.setItem(auditorKey,name);auditorStatus.textContent='Nome preenchido automaticamente nas próximas visitas neste navegador.';}
 catch{auditorStatus.textContent='Não foi possível lembrar o nome neste navegador.';}
});
st.append(auditorStatus);

const ident=box(st,'Identificação do paciente · teste',true);
ident.append(el('p','Use dados fictícios. Estes três campos não entram no rascunho nem na solicitação. Os valores somem ao recarregar ou fechar esta aba.'));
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
for(const s of [...basic,auditor,occurrence,description])s.addEventListener('change',refresh);
function snapshot(){
 return {layout,basic:basic.map(s=>s.value),auditor:cleanAuditor(auditor.value),gates:groups.map(g=>g.gate.value),binary:groups.flatMap(g=>g.binary.slice(1)).map(x=>visible(x)?x.s.value:''),ratings:all.map(x=>visible(x)?x.s.value:'')};
}
function defaultProtocols(){
 for(const g of groups)if(g.isProtocol&&!g.gate.value){g.gate.value='Não';g.body.hidden=true;}
}
function save(){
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
button(summary,'Salvar rascunho',()=>{
 defaultProtocols();refresh();
 const pending=pool().filter(x=>!x.s.value);
 save();void syncTest();
 if(!pending.length)return;
 review.append(el('p','O rascunho foi mantido sem presumir respostas. Se todos os itens abaixo foram conferidos e estão conformes, confirme em lote:'));
 const list=el('ul');
 for(const x of pending)list.append(el('li',x.name+' · '+x.text));
 const check=el('input');check.type='checkbox';
 const label=el('label');label.append(check,el('span',' Conferi todos os itens listados e todos estão conformes.'));
 review.append(list,label);
 const b=button(review,'Confirmar conformes e salvar',()=>{if(!check.checked)return;for(const x of pending)if(visible(x)&&!x.s.value)x.s.value='Conforme';refresh();save();void syncTest();});b.disabled=true;
 check.addEventListener('change',()=>b.disabled=!check.checked);
});

const requestKey='family.metas.solicitacao.v1';
const req=box(mount,'Solicitar lançamento no Interact',true);
req.append(el('p','Ao clicar em Salvar e solicitar lançamento, você confirma que conferiu os itens aplicáveis deixados em branco e que todos estão conformes. As exceções serão preservadas. O pedido fica neste navegador e ainda não avisa a Lizzie nem envia ao Interact.'));
const reqStatus=el('p');reqStatus.setAttribute('role','status');
function showPrepared(){
 try{
  const x=JSON.parse(localStorage.getItem(requestKey)||'null');
  if(x?.layout===layout && /^SOL-[A-F0-9-]{36}$/.test(x.id))reqStatus.textContent='Último pedido preparado neste navegador: '+x.id+'. Ainda não enviado. Abra o ChatGPT e informe esse código à Lizzie para combinar o lançamento nesta sessão.';
 }catch{reqStatus.textContent='Não foi possível abrir o pedido salvo neste navegador.';}
}
button(req,'Salvar e solicitar lançamento',()=>{
 const missing=groups.flatMap(g=>g.isProtocol?g.binary.slice(1):g.binary).filter(x=>visible(x)&&!yes.includes(x.s.value));
 if(!occurrence.value.trim()||!description.value.trim()){
  reqStatus.textContent='Preencha Ocorrência e Descrição antes de preparar o pedido.';
  (occurrence.value.trim()?description:occurrence).focus();return;
 }
 if(!sector.value||!profile.value||!date.value||!cleanAuditor(auditor.value)){
  reqStatus.textContent='Preencha o setor, o perfil, a data da auditoria e o auditor antes de preparar o pedido.';return;
 }
 if(missing.length){
  reqStatus.textContent='Responda Sim ou Não aos campos obrigatórios: '+missing.map(x=>x.text).join(' · ');return;
 }
 try{
  const unanswered=pool().filter(x=>!x.s.value);
  const data=snapshot();
  data.gates=groups.map(g=>g.isProtocol&&!g.gate.value?'Não':g.gate.value);
  data.ratings=all.map(x=>visible(x)?(x.s.value||'Conforme'):'');
  const previous=JSON.parse(localStorage.getItem(requestKey)||'null');
  const unchanged=previous?.layout===layout&&JSON.stringify(previous.payload)===JSON.stringify(data);
  const id=unchanged?previous.id:'SOL-'+crypto.randomUUID().toUpperCase();
  localStorage.setItem(requestKey,JSON.stringify({layout,id,payload:data}));
  defaultProtocols();
  for(const x of unanswered)x.s.value='Conforme';
  refresh();save();showPrepared();
 }catch{reqStatus.textContent='Não foi possível preparar o pedido neste navegador. Nada foi enviado.';}
});
req.append(reqStatus);showPrepared();

const cloud=box(mount,'Caixa privada de rascunhos · teste',true);
cloud.append(el('p','Esta caixa guarda somente as alternativas selecionadas do último teste. Não inclui nomes, datas, descrições ou dados de pacientes. Não envia nada ao Interact.'));
const labelCloud=el('label'), optCloud=el('input');optCloud.type='checkbox';labelCloud.append(optCloud,el('span',' Neste rascunho fictício, guardar as seleções no Firebase ao tocar em Salvar rascunho.'));cloud.append(labelCloud);
const cloudStatus=el('p');cloudStatus.setAttribute('role','status');cloud.append(cloudStatus);
let cloudConnection=null;
function selectionCode(){
 const code=(arr,options)=>arr.map(x=>Math.max(0,options.indexOf(x)+1)).join('');
 const s=snapshot();
 return 'F49:'+code([...s.gates,...s.binary],yes)+':'+code(s.ratings,ratings);
}
async function syncTest(){
 const f=cloudConnection;
 if(!optCloud.checked)return;
 if(!f){cloudStatus.textContent='A caixa não está conectada. O rascunho ficou apenas neste navegador.';return;}
 try{
  const code=selectionCode();
  if(!/^F49:[0-2]{22}:[0-4]{150}$/.test(code))throw Error('Formato inesperado');
  cloudStatus.textContent='Verificando o salvamento no Firebase…';
  await f(code);if(f===cloudConnection)cloudStatus.textContent='Seleções de teste guardadas no Firebase. Nada foi enviado ao Interact.';
 }catch{if(f===cloudConnection)cloudStatus.textContent='O Firebase não confirmou o salvamento. O rascunho ficou apenas neste navegador.';}
}
window.portalRascunhoTeste=Object.freeze({
 connect(fn){cloudConnection=fn;},
 disconnect(){cloudConnection=null;optCloud.checked=false;cloudStatus.textContent='';}
});
const wipe=el('div');
button(summary,'Limpar rascunho…',()=>{
 wipe.replaceChildren(el('p','Excluir as respostas deste navegador e começar de novo?'));
 button(wipe,'Excluir rascunho',()=>{
  try{localStorage.removeItem(key);}catch{saved.textContent='Não foi possível excluir o rascunho.';return;}
  for(const s of [...basic,initials,birth,visit,occurrence,description])s.value='';
  for(const g of groups){for(const x of g.binary)x.s.value='';g.body.hidden=true;}
  for(const x of all)x.s.value='';
  wipe.replaceChildren();refresh();saved.textContent='Rascunho excluído.';
 });
 button(wipe,'Cancelar',()=>wipe.replaceChildren());
});
summary.append(saved,wipe);
const link=el('a','Abrir o Interact');link.href='https://hapvida.interact.com.br/sa/custom/webtickets/intranet/access.jsp';link.target='_blank';link.rel='noopener noreferrer';summary.append(link);
summary.append(el('p','Transfira somente depois da revisão. O código oficial é emitido pelo Interact após o envio.'));

const historyKey='family.metas.enviadas.v1';
const sent=box(mount,'Notificações enviadas',true);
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
refresh();saved.textContent='Nenhum rascunho salvo neste navegador.';restore();
})();