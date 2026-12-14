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
    const selects = questions[i].map(text => {
      const select = make("select",null,{required:""});
      select.append(make("option","Selecione",{value:"",disabled:"",selected:""}));
      for (const option of options) select.append(make("option",option,{value:option}));
      form.append(field(text + " *",select));
      return select;
    });
    const comment = make("textarea",null,{rows:"4","aria-describedby":id+"-nota"});
    form.append(field("SUGESTÕES / MELHORIAS:", comment));
    form.append(make("p","Use apenas dados fictícios na prévia. O rascunho guarda a data e as alternativas neste navegador; sugestões não são salvas. Para registrar uma resposta oficial, use o Interact.",{class:"section-intro",id:id+"-nota"}));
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
    const closeReview = () => {review.hidden=true;reviewButton.focus();};
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",()=>{review.hidden=true;status.textContent="";});
    reviewButton.addEventListener("click",()=>{
      const filled=selects.filter(s=>options.includes(s.value)).length;
      reviewText.textContent = filled+" de "+selects.length+" perguntas respondidas."
        + (date.value ? " Data informada." : " Data ainda em branco.")
        + " Campos em branco continuam pendentes. Nada será enviado ao Interact.";
      review.hidden=false;
      review.focus();
    });
    back.addEventListener("click",closeReview);
    confirm.addEventListener("click",()=>{
      try {
        localStorage.setItem(storageKey,JSON.stringify({date:date.value,answers:selects.map(s=>s.value)}));
        status.textContent="Rascunho salvo neste navegador. Nada foi enviado ao Interact.";
      } catch {
        status.textContent="Não foi possível gravar neste navegador. Suas respostas continuam nesta tela.";
      }
      closeReview();
    });
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && Array.isArray(saved.answers) && saved.answers.length===selects.length) {
        if (typeof saved.date==="string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) date.value=saved.date;
        saved.answers.forEach((answer,j)=>{if(options.includes(answer)) selects[j].value=answer;});
        status.textContent="Rascunho recuperado deste navegador.";
      }
    } catch { /* The questionnaire still opens if draft storage is unavailable. */ }
    form.append(actions,review,status);
    body.append(form);
    details.append(body);
    root.append(details);
  }
})();
