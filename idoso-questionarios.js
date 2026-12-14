(() => {
  "use strict";
  const root = document.getElementById("idosoQuestionarios");
  if (!root) return;
  const questions = [["1. Há atendimento preferencial (60 + e/ou 80 +)?","2. Os horários de atendimento são adequados?","3. Há orientação em relação aos seus direitos e às rotinas e procedimentos a serem realizados na instituição?","4. Há garantia do direito à permanência do acompanhante?","5. Há condições adequadas para a permanência do acompanhante?","6. Já assistiu ou sofreu discriminação nesta instituição, apenas por ser idoso?","7. Há Serviço de Atendimento ao Usuário (SAU, SAC, ouvidoria)?","8. Há sinalização (placas indicativas, letreiros e painéis) legível e compreensível?","9. Há facilidade e segurança no deslocamento nos diversos ambientes (inclusive com auxiliares de marcha, cadeiras de rodas e macas)?","10. Há disponibilidade de cadeira de rodas/maca para transporte?","11. Há banheiros em todos os quartos?","12. Há banheiros adaptados (assento elevado, barras de apoio)?","13. Há campainha para chamada nos leitos?","14. A campainha é fácil de ser acessada?","15. Há orientação quanto ao risco quedas?","16. Durante o período de internação, há orientação para o tratamento em casa?","17.Há orientação para retornos e/ou encaminhamentos?"],["1. Há atendimento preferencial (60 + e/ou 80 +)?","2. Os horários instituídos são adequados (banho, visita, alimentação, procedimentos)?","3. Há garantia do direito à permanência do acompanhante?","4. Há condições adequadas para a permanência do acompanhante?","5. As preferências do idoso, em relação aos horários, foram questionadas?","6. Há orientação em relação às rotinas e procedimentos que serão realizados na instituição?","7. Já assistiu cenas de discriminação de idosos nesta instituição, apenas por serem idosos?","8. Há Serviço de Atendimento ao Usuário (SAU, SAC, ouvidoria)?","9. Há sinalização (placas indicativas, letreiros e painéis) legível e compreensível?","10. Há facilidade e segurança no deslocamento nos diversos ambientes (inclusive com auxiliares de marcha, cadeiras de rodas e macas, aviso de piso molhado etc.)?","11. Há disponibilidade e fácil acesso de cadeira de rodas/maca para transporte?","12. Há banheiros adaptados (assento elevado, barras de apoio)?","13. Há campainha para chamada nos leitos?","14. A campainha é fácil de ser acessada?","15. Há orientação quanto ao risco de quedas?","16. Antes da alta, há orientação para o tratamento em casa?","17. Antes da alta há orientação para retornos e/ou encaminhamentos?"],["1. Há atendimento preferencial (60 + e/ou 80 +)?","2. Há classificação de risco que defina tempo de espera para atendimento?","3. Os horários atendem às necessidades dos idosos?","4. As preferências do idoso, em relação aos horários, são questionadas?","5. É garantido o direito à permanência do acompanhante, sem a obrigação para quem não tem essa possibilidade?","6. Há condições adequadas para a permanência do acompanhante?","7. Os idosos e seus acompanhantes são devidamente orientados em relação às rotinas e procedimentos que serão realizados na instituição?","8. Já assistiu ou participou de cenas de discriminação de idosos nesta instituição, apenas por serem idosos?","9. São realizados ações/cursos/capacitações para os idosos?","10. São realizadas ações/cursos/capacitações para os cuidadores?","11.São realizados cursos e capacitações para os idosos profissionais?","12. Há Serviço de Atendimento ao Usuário (SAU, SAC, ouvidoria)?","13. Há sinalização (placas indicativas, letreiros e painéis) legível e compreensível para idosos e acompanhantes?","14. Há facilidade e segurança no deslocamento nos diversos ambientes (inclusive com auxiliares de marcha, cadeiras de rodas e macas, aviso de piso molhado etc.)?","15. Há disponibilidade e fácil acesso de cadeira de rodas/maca para transporte?","16. Há banheiros adaptados (assento elevado, barras de apoio)?","17. Há campainha para chamada nos leitos?","18. A campainha é fácil de ser acessada pelos idosos?","19. A equipe multiprofissional é atuante?","20. É realizada avaliação multidimensional do idoso baseada nos instrumentos geronto/geriátricos validados e aplicados por profissionais capacitados?","21. Há protocolo de prevenção de quedas?","22. Há protocolo para redução do tempo de internação hospitalar?","23. Há protocolo para prevenção de perda funcional durante a internação?","24. Há protocolo para prevenção e tratamento de úlceras por pressão?","25. Há protocolos ou outras ações no sentido de evitar iatrogenias?","26. Há protocolos ou outras ações no sentido de evitar delirium?","27. Há protocolo para orientação (retorno, medicação, exames, encaminhamentos) dos idosos/acompanhantes antes da alta hospitalar (alta qualificada e segura)?"]];
  const urls = ["https://hapvida.interact.com.br/sa/custom/websurvey/anonymous/access.jsp?survey=FORM_IDOSO&unit=DEFAULT","https://hapvida.interact.com.br/sa/custom/websurvey/anonymous/access.jsp?survey=%23625&unit=DEFAULT","https://hapvida.interact.com.br/sa/custom/websurvey/anonymous/access.jsp?survey=%23626&unit=DEFAULT"];
  const groups = [
    ["pessoa-idosa","Pessoa idosa","Idoso"],
    ["acompanhante","Acompanhante","Acompanhante"],
    ["profissional","Profissional de saúde","Profissionais da Saúde"]
  ];
  const options = ["Sim","Não","Não sei"];
  const make = (tag, value, attr = {}) => {
    const el = document.createElement(tag);
    for (const [key, val] of Object.entries(attr)) el.setAttribute(key,val);
    if (value) el.textContent = value;
    return el;
  };
  let access=null, epoch=0, refreshId=0;
  const resets=[];
  const typeName=Object.fromEntries(groups.map(([k,l])=>[k,l]));
  const fmt=d=>d.split('-').reverse().join('/');
  const idDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"");
  for (const [i, [key, label, original]] of groups.entries()) {
    const id = "selo-" + key;
    const storageKey = "hf:selo-questionario:1:" + key;
    const details = make("details",null,{class:"selo-card",id});
    const summary = make("summary",null);
    summary.append(make("span",label),make("span",questions[i].length + " perguntas",{class:"selo-badge"}));
    details.append(summary);
    const body = make("div",null,{class:"selo-body"});
    body.append(make("h3","Selo Amigo do Idoso - Questionário - " + original));
    const form = make("form",null,{autocomplete:"off"});
    const general = make("div",null,{class:"selo-general"});
    const field = (caption,control) => {
      const holder = make("label",null,{class:"selo-field"});
      holder.append(make("span",caption),control);
      return holder;
    };
    const fixed = value => make("input",null,{type:"text",value,readonly:""});
    const date = make("input",null,{type:"date",required:""});
    general.append(
      field("Tipo de Unidade de Saúde *",fixed("Unidades Hospitalares e Pronto Atendimento")),
      field("Unidade de Saúde Hospitalares e Pronto Atendimento *",fixed("Hospital Family")),
      field("Data *",date)
    );
    form.append(general);
    const explicit = questions[i].map(text=>/discriminaç/i.test(text));
    const selects = questions[i].map((text,j) => {
      const select = make("select",null,explicit[j]?{required:""}:{});
      select.append(make("option",explicit[j]?"Selecione":"Em branco · Sim após confirmação",{value:"",selected:""}));
      for (const option of options) select.append(make("option",option,{value:option}));
      form.append(field(text + " *",select));
      return select;
    });
    const comment = make("textarea",null,{rows:"4",maxlength:"2000","aria-describedby":id+"-nota"});
    form.append(field("SUGESTÕES / MELHORIAS:", comment));
    form.append(make("p","Não inclua nomes, prontuários ou outros identificadores em sugestões. Salvar guarda o rascunho na base privada, mas não registra nada no Interact.",{class:"section-intro",id:id+"-nota"}));
    const actions = make("div",null,{class:"selo-actions"});
    const reviewButton = make("button","Salvar rascunho",{type:"button",class:"primary selo-primary"});
    const official = make("a","Abrir original no Interact",{href:urls[i],target:"_blank",rel:"noopener noreferrer"});
    actions.append(reviewButton,official);
    const status = make("p",null,{role:"status",class:"selo-status"});
    const review = make("div",null,{class:"selo-review",hidden:"",tabindex:"-1",role:"region","aria-label":"Revisão do rascunho"});
    const confirm = make("button","Confirmar e salvar",{type:"button",class:"primary selo-primary"});
    const back = make("button","Voltar ao formulário",{type:"button",class:"quiet-action"});
    const reviewText = make("p",null);
    const reviewButtons = make("div",null,{class:"selo-actions"});
    reviewButtons.append(confirm,back);
    review.append(make("h4","Revisar rascunho"),reviewText,reviewButtons);
    const blanks = make("ul",null,{class:"items"});
    review.insertBefore(blanks,reviewButtons);
    const closeReview = () => {review.hidden=true;reviewButton.focus();};
    let saving=false, pending=null, confirmed=false;
    const currentValues=()=>({tipo:key,data:date.value,
      respostas:selects.map(sel=>({"Sim":"S","Não":"N","Não sei":"I","":"S"})[sel.value]).join(""),sugestoes:comment.value});
    function newId(){
      return crypto.randomUUID();
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",()=>{if(!saving){review.hidden=true;status.textContent="";}});
    reviewButton.addEventListener("click",()=>{
      if(!access){status.textContent="Entre no painel para salvar na base privada.";return;}
      if(!idDate(date.value)||!date.checkValidity()){date.reportValidity();return;}
      const missing=selects.findIndex((sel,j)=>explicit[j]&&!sel.value);
      if(missing>=0){status.textContent="Responda explicitamente à pergunta sobre discriminação.";selects[missing].focus();return;}
      const items=questions[i].filter((_,j)=>!selects[j].value);
      blanks.replaceChildren(...items.map(x=>make("li",x)));
      reviewText.textContent=items.length?"Confirme apenas se o respondente realmente respondeu Sim aos "+items.length+" itens em branco listados abaixo. Nos demais itens, volte e marque a resposta real.":"O rascunho será salvo com as respostas e sugestões exibidas no formulário.";
      confirm.textContent=items.length?"Confirmar esses Sim e salvar":"Confirmar e salvar";
      if(pending && !confirmed && pending.signature!==JSON.stringify(currentValues())){
        reviewText.textContent="A gravação anterior ainda não foi confirmada. Retome os valores anteriores para conferir o mesmo rascunho sem duplicar.";
        confirm.disabled=true;
      } else confirm.disabled=false;
      review.hidden=false;
      review.focus();
    });
    back.addEventListener("click",closeReview);
    confirm.addEventListener("click",async()=>{
      if(!access||saving||review.hidden||!idDate(date.value)||selects.some((sel,j)=>explicit[j]&&!sel.value))return;
      const values=currentValues(), signature=JSON.stringify(values);
      if(!pending||confirmed){pending={signature,id:newId(),payload:{...values,salvoEm:Date.now()}};confirmed=false;}
      if(pending.signature!==signature)return;
      const here=epoch, saved=pending;
      saving=true;
      const inputs=[date,comment,...selects,reviewButton,confirm,back];
      inputs.forEach(el=>el.disabled=true);status.textContent="Confirmando a gravação na base privada…";
      try {
        await access("rascunhos",saved.id,saved.payload);
        if(here!==epoch)return;
        confirmed=true;
        form.reset();review.hidden=true;
        status.textContent="Rascunho salvo na base privada. Nada foi enviado ao Interact.";
        try{localStorage.removeItem(storageKey);}catch{}
        void refresh();
      } catch {
        if(here!==epoch)return;
        status.textContent="Não consegui confirmar a gravação. As respostas continuam aqui. Use Confirmar e salvar novamente para conferir o mesmo rascunho.";
      } finally{
        if(here===epoch){saving=false;inputs.forEach(el=>el.disabled=false);}
      }
    });
    resets.push(()=>{form.reset();review.hidden=true;status.textContent="";saving=false;pending=null;confirmed=false;[date,comment,...selects,reviewButton,confirm,back].forEach(el=>el.disabled=false);});
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && Array.isArray(saved.answers) && saved.answers.length===selects.length) {
        if (idDate(saved.date)) date.value=saved.date;
        saved.answers.forEach((answer,j)=>{if(options.includes(answer)) selects[j].value=answer;});
        status.textContent="Rascunho anterior recuperado deste navegador.";
      }
    } catch {}
    form.append(actions,review,status);
    body.append(form);
    details.append(body);
    root.append(details);
  }

  const history=make("section",null,{class:"panel",id:"selo-notificacoes-enviadas"});
  history.append(make("h3","Notificações enviadas"));
  history.append(make("p","Só entram aqui notificações confirmadas no Interact. Salvar um rascunho não envia nem conta no gráfico.",{class:"section-intro"}));
  const state=make("p","Entre no painel para consultar as notificações.",{role:"status"});
  const draftBox=make("details",null,{class:"module-disclosure"});
  const draftSum=make("summary","Rascunhos salvos");
  const draftList=make("ul",null,{class:"items"});
  draftBox.append(draftSum,draftList);
  const reload=make("button","Atualizar histórico",{type:"button",class:"quiet-action"});
  const filter=make("select",null,{"aria-label":"Tipo de questionário"});
  filter.append(make("option","Todos os tipos",{value:""}),...groups.map(([k,l])=>make("option",l,{value:k})));
  const graph=make("div",null),listing=make("div",null,{class:"scroll"});
  const buttons=make("div",null,{class:"selo-actions"});buttons.append(filter,reload);
  const register=make("details",null,{class:"module-disclosure"});
  register.append(make("summary","Registrar número confirmado no Interact"));
  const regForm=make("form",null,{autocomplete:"off",class:"selo-general"});
  const typ=make("select",null,{required:"","aria-label":"Tipo de questionário do registro"});
  typ.append(make("option","Selecione o tipo",{value:""}),...groups.map(([k,l])=>make("option",l,{value:k})));
  const dia=make("input",null,{type:"date",required:"","aria-label":"Data do registro no Interact"});
  const numero=make("input",null,{type:"text",maxlength:"70",required:"","aria-label":"Número oficial do Interact",placeholder:"Número oficial"});
  const add=make("button","Registrar confirmação",{type:"submit",class:"primary"});
  const att=make("input",null,{type:"checkbox",required:""});
  const attLabel=make("label",null);attLabel.append(att,make("span"," Confirmo que o Interact registrou esta notificação."));
  const regStatus=make("p",null,{role:"status"});
  regForm.append(typ,dia,numero,attLabel,add);register.append(regForm,regStatus);
  history.append(state,draftBox,buttons,graph,listing,register);root.append(history);
  let all=[], pendingRecord=null;
  const own = (obj,k)=>Object.hasOwn(obj,k);
  function entries(x){return x && typeof x==='object'?Object.entries(x):[];}
  function show(){
    graph.replaceChildren();listing.replaceChildren();
    if(!all.length)return;
    const rows=all.filter(x=>!filter.value||x.tipo===filter.value);
    if(!rows.length){listing.append(make("p","Nenhuma notificação confirmada para este tipo."));return;}
    const byDate=new Map();
    for(const x of rows)byDate.set(x.data,(byDate.get(x.data)||0)+1);
    const days=[...byDate].sort(([a],[b])=>b.localeCompare(a)).slice(0,14).reverse(), max=Math.max(...days.map(([,v])=>v));
    graph.append(make("h4","Notificações por dia"),make("p","Até 14 datas com registros confirmados. Dias sem registro não aparecem.",{class:"section-intro"}));
    for(const [day,v] of days){
      const line=make("div"),bar=make("meter",null,{min:"0",max:String(max),value:String(v),"aria-hidden":"true"});
      bar.style.width="50%";line.append(make("span",fmt(day)+" · "+v+(v===1?" notificação ":" notificações ")),bar);graph.append(line);
    }
    const table=make("table",null), head=make("thead",null), tr=make("tr",null);
    ["Número da notificação","Data da notificação","Tipo"].forEach(x=>tr.append(make("th",x,{scope:"col"})));head.append(tr);
    const tbody=make("tbody",null);
    for(const row of rows){const tr=make("tr",null);tr.append(make("td",row.numero),make("td",fmt(row.data)),make("td",typeName[row.tipo]));tbody.append(tr);}
    table.append(head,tbody);listing.append(table);
  }
  async function refresh(){
    if(!access)return false;
    const here=epoch, thisCall=++refreshId;
    state.textContent="Consultando a base privada…";
    try{
      const [draft,done]=await Promise.all([access("rascunhos"),access("enviadas")]);
      if(here!==epoch||thisCall!==refreshId)return false;
      const drafts=entries(draft).filter(([,d])=>d&&own(typeName,d.tipo)&&idDate(d.data)).sort(([,a],[,b])=>b.salvoEm-a.salvoEm);
      all=entries(done).map(([,x])=>x).filter(x=>x&&own(typeName,x.tipo)&&idDate(x.data)&&typeof x.numero==="string").sort((a,b)=>b.data.localeCompare(a.data));
      draftSum.textContent="Rascunhos salvos ("+drafts.length+")";
      draftList.replaceChildren(...drafts.map(([key,x])=>make("li",typeName[x.tipo]+" · "+fmt(x.data)+" · "+key.slice(0,8))));
      state.textContent=all.length?all.length+" notificações confirmadas no histórico.":"Nenhuma notificação confirmada no histórico.";
      show();return true;
    }catch{
      if(here===epoch&&thisCall===refreshId)state.textContent="Não foi possível atualizar a base privada. Tente novamente.";
      return false;
    }
  }
  reload.addEventListener("click",()=>void refresh());
  filter.addEventListener("change",show);
  regForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const v=numero.value.trim();
    if(!access||!att.checked||!own(typeName,typ.value)||!idDate(dia.value)||! /^[A-Za-z0-9][A-Za-z0-9 _/-]{0,69}$/.test(v)){
      regStatus.textContent="Confira a data, o tipo e o número oficial antes de registrar.";return;
    }
    const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v.toLowerCase()));
    const id="n-"+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
    if(!access||add.disabled)return;
    const here=epoch;
    add.disabled=true;
    try{
      if(pendingRecord&&pendingRecord!==id)throw Error("Ainda há uma gravação a confirmar.");
      pendingRecord=id;
      await access("enviadas",id,{tipo:typ.value,data:dia.value,numero:v});
      if(here!==epoch)return;
      pendingRecord=null;
      regForm.reset();regStatus.textContent="Confirmação registrada no histórico.";void refresh();
    }catch{
      if(here===epoch){pendingRecord=null;regStatus.textContent="Não foi possível registrar. Confira se o número já existe e tente novamente.";}
    }finally{if(here===epoch)add.disabled=false;}
  });
  window.portalSeloQuestionarios=Object.freeze({
    connect(fn){access=fn;epoch++;void refresh();},
    disconnect(){
      access=null;epoch++;pendingRecord=null;all=[];show();
      state.textContent="Entre no painel para consultar as notificações.";
      draftSum.textContent="Rascunhos salvos";draftList.replaceChildren();
      regForm.reset();regStatus.textContent="";add.disabled=false;regForm.style.display="";
      resets.forEach(fn=>fn());
    }
  });
})();
