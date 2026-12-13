(() => {
 'use strict';
 const el=(t,x,c)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n};
 const num=x=>typeof x==='number'&&Number.isFinite(x);
 const fmt=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
 const f=(x,u='')=>num(x)?fmt.format(x)+(u==='%'?'%':u?' '+u:''):'Sem dado';
 const months=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
 const line=(r,title,name)=>r?.groups.find(g=>g.title===title)?.rows.find(x=>x.name===name)?.value;
 const anywhere=(r,name)=>r?.groups.flatMap(g=>g.rows).find(x=>x.name===name)?.value;
 const row=(s,k)=>[s,k];
 const dateBR=x=>x?x.split('-').reverse().join('/'):'';
 const daysValid=x=>!x||(/^20\d\d-\d\d-\d\d$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x);
 const decisions={pendente:'Pendente de reavaliação',manter:'Manter a ação',ajustar:'Ajustar a ação',encerrar:'Encerrar com evidência'};
 let previous=new Map(), drafts=new Map(), handler=null, generation=0;
 function getSummary(k,rec){
   if(!rec||rec.semDado||!rec.groups.length)return [];
   if(k==='sepse')return [
    row('Notificações finalizadas',f(anywhere(rec,'Notificações finalizadas'))),
    row('Lactato em até 1 h · Sim',f(line(rec,'Lactato liberado em até 1 hora','Sim · percentual'),'%')),
    row('Antimicrobiano em até 1 h · Sim',f(line(rec,'Antimicrobiano em até 1 hora','Sim · percentual'),'%'))];
   if(k==='hpp')return ['Total de partos','Geradas','Analisadas','Confirmadas na análise'].map(n=>row(n==='Geradas'?'Notificações geradas':n,f(anywhere(rec,n))));
   if(k==='dor')return [row('Protocolos abertos',f(anywhere(rec,'Protocolos abertos'))),row('Adesão Porta–ECG',f(line(rec,'Aderência aos tempos do BI','Porta–ECG'),'%')),row('Adesão Porta–laudo',f(line(rec,'Aderência aos tempos do BI','Porta–laudo'),'%'))];
   return [row('Auditorias',f(anywhere(rec,'Total de Auditorias'))),row('Itens avaliados',f(anywhere(rec,'Itens Avaliados'))),row('Conformidade dos itens válidos',f(anywhere(rec,'% de Conformidade'),'%'))];
 }
 function baseTev(rec){
   const n=anywhere(rec,'Itens Avaliados'),pc=anywhere(rec,'% Válido');
   if(!num(n)||!num(pc)||pc<0||pc>100)return null;
   const estimate=Math.round(n*pc/100);
   return estimate>=0&&estimate<=n&&Math.abs((n?estimate*100/n:0)-pc)<.011?estimate:null;
 }
 function findings(k,m,rec){
   const warnings=[],plans=[];
   if(!rec||rec.semDado||!rec.groups.length)return {warnings,plans};
   const add=(code,title,signal,who,what,how,recheck,where='Hospital Family · equipe do protocolo')=>{
     plans.push({id:k+'-'+String(m).padStart(2,'0')+'-'+code,title,signal,who,what,how,where,recheck});
   };
   const warn=(title,body)=>warnings.push({title,body});
   if(k==='dor'){
     const ts='Tempo médio exibido pelo BI',refs='Tempos de referência exibidos pelo BI';
     const balloon=line(rec,ts,'Porta–balão');
     if(num(balloon)&&balloon>1440)warn('Verificar no BI · Porta–balão',f(balloon,'min')+' no cartão do BI. Conferir horários, unidade de medida e base antes de usar o número para avaliar desempenho.');
     const needle=line(rec,ts,'Porta–agulha');if(num(needle)&&needle>Number(line(rec,refs,'Porta–agulha')))warn('Verificar no BI · Porta–agulha',f(needle,'min')+' de média. O BI não mostra a base dessa média; confirmar quantos registros válidos entraram antes de interpretar o resultado.');
     for(const [id,name,who,where,how] of [
       ['ecg','Porta–ECG','Coordenação da Emergência e Enfermagem','Emergência · entrada até o registro do ECG','Conferir os horários de chegada e ECG em amostra; separar atraso real de horário registrado depois e mapear pontos de espera.'],
       ['laudo','Porta–laudo','Coordenação médica da Emergência','Emergência · registro do laudo','Conferir horários de realização e laudo, separar tempo de interpretação de tempo de registro e testar onde o fluxo trava.'],
       ['tele','TeleCardio','Coordenação médica da Emergência e referência do TeleCardio','Emergência · acionamento do TeleCardio','Revisar os horários usados no BI e verificar, em amostra, onde se acumulam tempo de acionamento, espera e registro.']
     ]){
       const v=line(rec,ts,name),cut=line(rec,refs,name);if(!m||!num(v)||!num(cut)||cut<=0||v<=cut)continue;
       add(id,name+' acima da referência de tempo',f(v,'min')+' de média no BI vs. '+f(cut,'min')+' de referência. A média não é taxa de adesão; a base da média não é exibida.',who,'Revisar os tempos registrados e confirmar onde ocorreu a espera.',how,'Reavaliar o mesmo indicador no próximo mês fechado com base comparável e registrar a mudança observada.',where);
     }
   }
   if(k==='tev'){
     const valid=baseTev(rec), all=anywhere(rec,'Itens Avaliados'), audits=anywhere(rec,'Total de Auditorias'),rate=anywhere(rec,'% de Conformidade'),goal=anywhere(rec,'Meta de conformidade');
     if(num(valid)&&valid>0&&num(all)&&all>0&&((num(audits)&&audits<=2)||valid<=2)){
       warn('Base pequena · '+fmt.format(valid)+(valid===1?' item válido':' itens válidos'),f(valid)+' de '+f(all)+' itens avaliados'+(num(audits)?' em '+f(audits)+(audits===1?' auditoria':' auditorias'):'')+'. Não interpretar o percentual isoladamente como melhora ou piora.');
     }else if(m&&num(valid)&&valid>0&&num(rate)&&num(goal)&&rate<goal){
      add('conforme','Conformidade abaixo da meta do BI',f(rate,'%')+' vs. '+f(goal,'%')+' · '+f(valid)+' itens válidos.','Coordenação assistencial e Segurança do Paciente','Revisar os itens não conformes mais recorrentes da auditoria de TEV.','Comparar checklist e registros, separar falta de registro, item não aplicável e prática não confirmada; priorizar um item por vez.','Repetir a auditoria com os mesmos critérios e registrar resultado, número de itens válidos e decisão.');
     }
   }
   if(k==='hpp'){
     const generated=anywhere(rec,'Geradas'),reviewed=anywhere(rec,'Analisadas'),confirm=anywhere(rec,'Confirmadas na análise');
     if(num(generated)&&num(reviewed)&&generated>reviewed){
      if(!m)warn('Análise pendente no recorte',f(generated-reviewed)+' notificações geradas ainda não apareciam como analisadas no BI. Não confundir este volume com casos confirmados.');
      else add('fluxo','Notificações geradas ainda sem análise',f(reviewed)+' de '+f(generated)+' notificações analisadas · '+f(confirm)+' confirmadas. Não há meta de prazo neste indicador.', 'Referência do fluxo de HPP e Núcleo de Segurança do Paciente','Conciliar a fila do BI com o fluxo institucional de notificações.', 'Verificar o status de cada pendência no sistema autorizado, classificar o motivo do atraso e definir responsável e prazo para atualização.', 'Rever quantas notificações do recorte foram analisadas e quantas ainda estão pendentes.');
     }
   }
   if(k==='sepse'){
     const n=anywhere(rec,'Notificações finalizadas'),c=anywhere(rec,'CID Sepse + infecções de UTI');
     if(num(n)&&n>0&&!num(c))warn('Base de CID não informada','O BI exibe 100% no visual mensal de adesão aos CID, mas a base está em branco. Não use esse percentual como evidência de desempenho.');
     if(m&&num(n)&&n<3)warn('Base pequena · '+f(n)+(n===1?' notificação':' notificações'),'Vale revisar o registro, sem extrapolar para o desempenho do protocolo.');
     if(m&&num(n)&&n>=3)for(const [code,title,who,how] of [
      ['lactato','Lactato liberado em até 1 hora','Enfermagem e referência do Laboratório','Conferir horários de solicitação e disponibilização do resultado; distinguir ausência de registro, não coleta e resultado após a janela do indicador.'],
      ['hemo','Hemocultura antes do antimicrobiano','Coordenação assistencial e referência do Laboratório','Conferir, para auditoria, quais eventos e horários foram registrados; distinguir exceção prevista, não coleta e lacuna documental.'],
      ['atb','Antimicrobiano em até 1 hora','Coordenação assistencial, Enfermagem e Farmácia','Reconciliar os registros de prescrição, disponibilização e administração; identificar onde houve atraso ou falha de documentação.']
     ]){
      const no=line(rec,title,'Não · quantidade'),missing=line(rec,title,'Não coletado / administrado · quantidade'),ok=line(rec,title,'Sim · quantidade');
      if(!((num(no)&&no>0)||(num(missing)&&missing>0))||![no,missing,ok].some(num))continue;
      add(code,title+' · registros que exigem revisão',f(ok)+' «Sim» · '+f(no)+' «Não» · '+f(missing)+' «Não coletado / administrado» nos rótulos do BI.',who,'Revisar o fluxo e a qualidade dos registros que compõem este indicador.',how,'Reavaliar os percentuais e a base no próximo ciclo, mantendo as categorias separadas.');
     }
   }
   return {warnings,plans};
 }
 function setContext(records,save){
   generation++;previous=new Map(Object.entries(records??{}).filter(([key,value])=>window.portalAcoesProtocolos.allows(key)&&value&&typeof value==='object'));
   drafts=new Map();handler=typeof save==='function'?save:null;
   reportFollow(records==null);
 }
 function reportFollow(unavailable=false){
   const protocolNames={sepse:'Sepse',hpp:'HPP',dor:'Dor torácica',tev:'TEV'};
   const typeNames={lactato:'Lactato',hemo:'Hemocultura',atb:'Antimicrobiano',fluxo:'Fluxo de notificações',ecg:'ECG',laudo:'Laudo',tele:'TeleCardio',conforme:'Conformidade'};
   const pending=[...previous].filter(([,v])=>v.decisao==='pendente'&&v.reavaliacao&&daysValid(v.reavaliacao)).map(([id,v])=>{
     const [k,month,kind]=id.split('-');return {id,month:Number(month),label:protocolNames[k]+' · '+typeNames[kind],when:v.reavaliacao};
   });
   window.portalPrioridades?.follow(unavailable?null:pending);
 }
 function viewForm(p){
   const form=el('form',null,'proto-follow-form'),stamp=generation;
   const current=drafts.get(p.id)??previous.get(p.id)??{responsavel:'',prazo:'',reavaliacao:'',resultado:'',decisao:'pendente'};
   const options=[['responsavel','Responsável confirmado','input'],['prazo','Prazo combinado','date'],['reavaliacao','Data de reavaliação','date'],['resultado','O que mudou na reavaliação','textarea'],['decisao','Decisão após reavaliar','select']];
   const ctr={};
   const out=el('p',null,'proto-follow-status');out.setAttribute('role','status');
   for(const [key,text,tag] of options){
     const box=el('label',text),control=el(tag==='date'?'input':tag);
     if(tag==='date')control.type='date';
     if(key==='resultado'){control.rows=3;control.maxLength=2000;control.placeholder='Informe o resultado agregado e a base observada. Não inclua dados de pacientes.';}
     if(key==='responsavel'){control.maxLength=120;control.placeholder='Cargo ou equipe';}
     if(tag==='select')for(const [k,v] of Object.entries(decisions)){const o=el('option',v);o.value=k;control.append(o);}
     control.name=key;control.value=current[key]|| (tag==='select'?'pendente':'');ctr[key]=control;box.append(control);form.append(box);
   }
   const read=()=>Object.fromEntries(Object.entries(ctr).map(([k,c])=>[k,c.value.trim()]));
   const saveBtn=el('button','Salvar acompanhamento','primary');saveBtn.type='submit';saveBtn.disabled=!handler;
   out.textContent=!handler?'Salvamento indisponível nesta sessão.':previous.has(p.id)?'Reavaliação salva anteriormente.':'Nenhuma reavaliação salva.';
   form.append(saveBtn,out);
   form.oninput=()=>{if(stamp===generation)drafts.set(p.id,read());};
   form.onsubmit=async e=>{
     e.preventDefault();
     if(stamp!==generation||!handler||saveBtn.disabled)return;
     const v=read();
     if(!daysValid(v.prazo)||!daysValid(v.reavaliacao)){out.textContent='Revise as datas antes de salvar.';return;}
     if(v.decisao!=='pendente'&&!v.resultado){out.textContent='Registre o resultado observado antes de escolher uma decisão.';return;}
     if(!v.responsavel&&!v.prazo&&!v.reavaliacao&&!v.resultado){out.textContent='Preencha pelo menos um campo antes de salvar.';return;}
     saveBtn.disabled=true;out.textContent='Salvando…';
     const editing=Object.values(ctr);editing.forEach(c=>c.disabled=true);
     try{
       await handler(p.id,v);
       if(generation!==stamp)return;
       previous.set(p.id,v);drafts.delete(p.id);reportFollow();out.textContent='Acompanhamento salvo na base privada.';
     }catch{if(generation===stamp)out.textContent='Não foi possível confirmar o salvamento. Seu texto continua no formulário.';}
     finally{if(generation===stamp){saveBtn.disabled=false;editing.forEach(c=>c.disabled=false);}}
   };
   return form;
 }
 function planCard(p){
   const d=el('details',null,'data-method proto-plan');d.dataset.followId=p.id;d.append(el('summary',p.title));
   d.append(el('p',p.signal,'sub'));
   const dl=el('dl');
   for(const [k,v] of [
    ['O quê',p.what],['Por quê','Entender o sinal observado no BI e corrigir o que for confirmado. O indicador não prova a causa.'],['Onde',p.where],
    ['Quando','Proposta: revisar em até 7 dias após aceite e reavaliar no próximo ciclo fechado. Combine as datas abaixo.'],
    ['Quem',p.who+' · sugestão, a confirmar'],['Como',p.how],['Quanto custa','A estimar após a revisão; começar com os recursos existentes.'],['Como reavaliar',p.recheck]
   ]){const r=el('div');r.append(el('dt',k),el('dd',v));dl.append(r);}
   d.append(dl,el('h4','Acompanhamento da ação'),el('p','Registre a reavaliação em nível agregado, sem nomes, prontuários ou dados individuais.','hint'),viewForm(p));return d;
 }
 function blocks(k,m,proto,choose){
   const rec=proto?.periods.get(m), cards=getSummary(k,rec);
   if(!cards.length)return [];
   const root=el('section',null,'panel proto-top');root.append(el('h2','Resumo do protocolo'));
   const end=[...proto.periods].filter(([i,x])=>i>0&&!x.semDado&&x.groups.some(g=>g.rows.some(r=>num(r.value)))).map(([i])=>i).sort((a,b)=>a-b);
   const coverage=end.length?'Meses com dados no BI: '+end.map(i=>months[i-1]+(proto.periods.get(i)?.partial?' (parcial)':'')).join(', ')+'.':'Cobertura mensal não informada.';
   const grid=el('div',null,'proto-top-grid');
   for(const [label,val] of cards){const c=el('div',null,'kpi');c.append(el('h3',label),el('strong',val));grid.append(c);}
   root.append(grid,el('p',coverage,'hint'));
   if(k==='hpp')root.append(el('p','O volume de partos é contexto; análise e confirmação se referem às notificações.','hint'));
   const {warnings,plans}=findings(k,m,rec);
   if(warnings.length){
     const box=el('div',null,'proto-warnings');
     for(const w of warnings){const item=el('aside',null,'proto-warning');item.append(el('strong',w.title),el('p',w.body));box.append(item);}root.append(box);
   }
   const action=el('section',null,'panel proto-action');action.id='protocolosPlanos';
   action.append(el('h2','Planos 5W2H e reavaliação'),el('p','Propostas para revisar o fluxo e o registro. Alertas de dados inconsistentes ou base pequena ficam separados.','sub'));
   if(plans.length)plans.forEach(p=>action.append(planCard(p)));
   else if(!m){
     const b=el('div',null,'proto-plan-months');
     for(let i=1;i<=12;i++){const n=findings(k,i,proto.periods.get(i)).plans.length;if(!n)continue;const x=el('button',months[i-1]+' · '+n+(n===1?' proposta':' propostas'));x.type='button';x.onclick=()=>choose(i);b.append(x);}
     action.append(b,b.children.length?el('p','Escolha um mês para ver as propostas e registrar a reavaliação.','hint'):el('p','Sem propostas de 5W2H com a evidência disponível.','empty'));
   }else action.append(el('p','Nenhuma proposta de 5W2H neste mês com a evidência disponível. Consulte os alertas acima, se houver.','empty'));
   return [root,action];
 }
 const keyPattern=/^(sepse-(0[1-9]|1[0-2])-(lactato|hemo|atb)|hpp-(0[1-9]|1[0-2])-fluxo|dor-(0[1-9]|1[0-2])-(ecg|laudo|tele)|tev-(0[1-9]|1[0-2])-conforme)$/;
 window.portalAcoesProtocolos=Object.freeze({blocks,setContext,allows:key=>typeof key==='string'&&keyPattern.test(key)});
})();
