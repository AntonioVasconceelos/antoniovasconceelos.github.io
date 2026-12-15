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
    const reviewButton = make("button","Salvar",{type:"button",class:"primary selo-primary"});
    const official = make("a","Abrir original no Interact",{href:urls[i],target:"_blank",rel:"noopener noreferrer"});
    const clearButton = make("button","Limpar rascunho",{type:"button",class:"quiet-action"});
    actions.append(reviewButton,clearButton,official);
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
    clearButton.addEventListener("click",()=>{
      if(saving)return;
      if(pending&&!confirmed){status.textContent="Confirme a gravação pendente antes de limpar.";return;}
      form.reset();review.hidden=true;blanks.replaceChildren();pending=null;confirmed=false;
      try{localStorage.removeItem(storageKey);}catch{}
      status.textContent="Formulário limpo. Os rascunhos já salvos foram mantidos.";
      date.focus();
    });
    confirm.addEventListener("click",async()=>{
      if(!access||saving||review.hidden||!idDate(date.value)||selects.some((sel,j)=>explicit[j]&&!sel.value))return;
      const values=currentValues(), signature=JSON.stringify(values);
      if(!pending||confirmed){pending={signature,id:newId(),payload:{...values,salvoEm:Date.now()}};confirmed=false;}
      if(pending.signature!==signature)return;
      const here=epoch, saved=pending;
      saving=true;
      const inputs=[date,comment,...selects,reviewButton,clearButton,confirm,back];
      inputs.forEach(el=>el.disabled=true);status.textContent="Confirmando a gravação na base privada…";
      try {
        await access("rascunhos",saved.id,saved.payload);
        if(here!==epoch)return;
        confirmed=true;
        review.hidden=true;
        status.textContent="Rascunho salvo na base privada. As respostas continuam na tela. Nada foi enviado ao Interact.";
        try{localStorage.removeItem(storageKey);}catch{}
        void refresh();
      } catch {
        if(here!==epoch)return;
        status.textContent="Não consegui confirmar a gravação. As respostas continuam aqui. Use Confirmar e salvar novamente para conferir o mesmo rascunho.";
      } finally{
        if(here===epoch){saving=false;inputs.forEach(el=>el.disabled=false);}
      }
    });
    resets.push(()=>{form.reset();review.hidden=true;status.textContent="";saving=false;pending=null;confirmed=false;[date,comment,...selects,reviewButton,clearButton,confirm,back].forEach(el=>el.disabled=false);});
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
  const state=make("p","Entre no painel para consultar os rascunhos.",{role:"status"});
  const draftList=make("div",null);
  const reload=make("button","Atualizar rascunhos",{type:"button",class:"quiet-action"});
  const filter=make("select",null,{"aria-label":"Tipo de questionário"});
  filter.append(make("option","Todos os tipos",{value:""}),...groups.map(([k,l])=>make("option",l,{value:k})));
  const buttons=make("div",null,{class:"selo-actions"});buttons.append(filter,reload);
  const archiveBtn=make("button","Arquivar selecionados",{type:"button",class:"quiet-action"});archiveBtn.disabled=true;buttons.append(archiveBtn);
  history.append(make("h3","Rascunhos do Selo"),state,buttons,draftList);root.append(history);
  let savedDrafts=[], receipts=new Map(), ready=false, archiveBusy=false;
  let archives=new Set();const selection=new Set();
  const own=(obj,k)=>Object.hasOwn(obj,k);
  function entries(x){return x && typeof x==="object"?Object.entries(x):[];}
  function show(){
    draftList.replaceChildren();
    archiveBtn.disabled=!ready||archiveBusy||!selection.size;
    if(!ready)return;
    const visible=savedDrafts.filter(([,x])=>!filter.value||x.tipo===filter.value);
    const pending=visible.filter(([id])=>!receipts.has(id)&&!archives.has(id)).length;
    const archived=visible.filter(([id])=>!receipts.has(id)&&archives.has(id)).length;
    state.textContent=visible.length+" rascunhos: "+pending+" pendentes, "+(visible.length-pending-archived)+" enviados e "+archived+" arquivados.";
    for(const [type,label] of groups){
      if(filter.value&&filter.value!==type)continue;
      const section=make("section",null,{"aria-labelledby":"selo-rascunhos-"+type});
      section.append(make("h4",label,{id:"selo-rascunhos-"+type}));
      const grid=make("div",null,{class:"selo-status-grid"});
      const options=visible.filter(([,x])=>x.tipo===type);
      for(const sent of [false,true]){
        const list=options.filter(([id])=>receipts.has(id)===sent && (sent||!archives.has(id)));
        if(sent) list.sort(([a],[b])=>receipts.get(b).data.localeCompare(receipts.get(a).data));
        const col=make("div",null,{class:"selo-status-col "+(sent?"selo-sent":"selo-pending")});
        col.append(make("h5",(sent?"Enviados":"Pendentes")+" ("+list.length+")"));
        const ul=make("ul",null,{class:"items"});
        for(const [key,x] of list){
          const receipt=receipts.get(key);
          const line=make("li",(receipt?"Enviado em "+fmt(receipt.data)+(receipt.numero==="TESTE INTERNO"?" (teste)":""):"Rascunho de "+fmt(x.data))+" · "+key.slice(0,8));
          if(!sent){const box=make("input",null,{type:"checkbox","aria-label":"Selecionar rascunho "+key.slice(0,8)});box.checked=selection.has(key);box.disabled=archiveBusy;box.addEventListener("change",()=>{if(box.checked)selection.add(key);else selection.delete(key);archiveBtn.disabled=!selection.size||archiveBusy;});line.prepend(box,document.createTextNode(" "));}ul.append(line);
        }
        col.append(list.length?ul:make("p",sent?"Nenhum envio confirmado.":"Nenhum rascunho pendente."));
        grid.append(col);
      }
      section.append(grid);
      const old=options.filter(([id])=>archives.has(id)&&!receipts.has(id));if(old.length){const detail=make("details"), list=make("ul");detail.append(make("summary","Arquivados ("+old.length+")"),list);for(const [id,x] of old)list.append(make("li","Rascunho de "+fmt(x.data)+" · "+id.slice(0,8)));section.append(detail);}
      draftList.append(section);
    }
  }
  async function refresh(){
    if(!access)return false;
    const here=epoch, thisCall=++refreshId;
    ready=false;show();state.textContent="Consultando a base privada…";
    try{
      const [draft,done,archive]=await Promise.all([access("rascunhos"),access("enviadas"),access("arquivados").catch(()=>undefined)]);
      if(here!==epoch||thisCall!==refreshId)return false;
      const drafts=entries(draft).filter(([,d])=>d&&own(typeName,d.tipo)&&idDate(d.data)).sort(([,a],[,b])=>b.salvoEm-a.salvoEm);
      const confirmed=entries(done).filter(([,x])=>x&&own(typeName,x.tipo)&&idDate(x.data)&&typeof x.numero==="string");
      const byId=new Map(drafts);
      receipts=new Map(confirmed.filter(([key,x])=>byId.get(key)?.tipo===x.tipo));
      archives=new Set(entries(archive).filter(([key,x])=>byId.has(key)&&Number.isFinite(x?.arquivadoEm)).map(([key])=>key));
      savedDrafts=drafts;for(const id of selection)if(!byId.has(id)||receipts.has(id)||archives.has(id))selection.delete(id);
      ready=true;
      show();return true;
    }catch{
      if(here===epoch&&thisCall===refreshId)state.textContent="Não foi possível atualizar a base privada. Tente novamente.";
      return false;
    }
  }
  reload.addEventListener("click",()=>void refresh());
  filter.addEventListener("change",()=>{selection.clear();show();});
  archiveBtn.addEventListener("click",async()=>{
    if(!ready||archiveBusy||!access||!selection.size)return;
    const here=epoch, fn=access, ids=[...selection].filter(id=>!receipts.has(id)&&!archives.has(id));if(!ids.length)return;archiveBusy=true;show();
    const results=await Promise.allSettled(ids.map(id=>fn("arquivados",id,{arquivadoEm:Date.now()})));
    if(here!==epoch)return;archiveBusy=false;selection.clear();const refreshed=await refresh();if(here!==epoch)return;
    const count=refreshed?ids.filter(id=>archives.has(id)).length:results.filter(r=>r.status==="fulfilled").length;
    state.textContent+=" Arquivados: "+count+" de "+ids.length+" selecionados.";if(count<ids.length)state.textContent+=" Não foi possível confirmar todos.";
  });
  window.portalSeloQuestionarios=Object.freeze({
    connect(fn){access=fn;epoch++;void refresh();},
    disconnect(){
      access=null;epoch++;ready=false;savedDrafts=[];receipts.clear();archives.clear();selection.clear();archiveBusy=false;show();
      state.textContent="Entre no painel para consultar os rascunhos.";
      resets.forEach(fn=>fn());
    }
  });
})();
