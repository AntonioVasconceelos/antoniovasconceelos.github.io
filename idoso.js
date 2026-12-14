(() => {
  'use strict';
  const by=id=>document.getElementById(id);
  const root=by('idoso'), status=by('idosoStatus'), output=by('idosoResultados'), source=by('idosoFonteCab');
  if(!root||!status||!output)return;
  const profiles={acompanhante:'Acompanhante',idoso:'Pessoa idosa',profissional:'Profissional'};
  const answers={sim:'Sim',nao:'Não',naoSei:'Não sei'};
  const fields={what:'O quê?',why:'Por quê?',where:'Onde?',when:'Quando?',who:'Quem?',how:'Como?',cost:'Quanto custa?'};
  const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
  const valid=(x,max=Infinity)=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=max;
  const pct=x=>valid(x,100)?number.format(x)+'%':'—';
  const count=x=>Number.isSafeInteger(x)&&x>=0?number.format(x):'—';
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
  const section=(title,description)=>{const box=el('section','panel');box.append(el('h2','',title));if(description)box.append(el('p','sub',description));return box;};
  let data=null;
  const setStatus=message=>{if(source)source.textContent='';output.replaceChildren();output.hidden=true;status.textContent=message;status.hidden=false;};
  function bars(distribution, labels=answers){
    const track=el('div','idoso-dist');track.setAttribute('role','img');
    track.setAttribute('aria-label',Object.entries(labels).map(([k,label])=>label+': '+pct(distribution[k])).join(' · '));
    for(const k of Object.keys(labels)){
      if(!valid(distribution[k],100)||distribution[k]===0)continue;
      const seg=el('span','idoso-'+k);seg.style.flexBasis=distribution[k]+'%';seg.setAttribute('aria-hidden','true');track.append(seg);
    }
    return track;
  }
  function legend(distribution){
    const list=el('ul','idoso-legend');
    for(const [k,label] of Object.entries(answers)){
      const li=el('li');li.append(el('i','idoso-'+k),el('span','',label+' '+pct(distribution[k])));list.append(li);
    }
    return list;
  }
  const evaluationFor=item=>{
    const keys=[inverted(item)?'sim':'nao','naoSei'];
    const shown=Object.keys(answers).some(k=>valid(item?.[k],100));
    if(!shown)return null;
    if(!keys.every(k=>valid(item[k],100)) && !(Math.abs(Object.keys(answers).reduce((sum,k)=>sum+(valid(item[k],100)?item[k]:0),0)-100)<=0.03))return null;
    const values=keys.map(k=>valid(item[k],100)?item[k]:0);
    // Table percentages are rounded to 2 decimals; only recover counts if all three
    // percentages fit the displayed per-item denominator and exhaust the responses.
    const n=item.aplicados;
    if(Number.isSafeInteger(n)&&n>0&&n<=185){
      const parts=Object.fromEntries(Object.keys(answers).map(k=>[k,Math.round((valid(item[k],100)?item[k]:0)*n/100)]));
      if(Object.values(parts).reduce((a,b)=>a+b,0)===n &&
        Object.keys(answers).every(k=>Math.abs(100*parts[k]/n-(valid(item[k],100)?item[k]:0))<=0.00501)){
        const total=keys.reduce((a,k)=>a+parts[k],0);
        return {percentage:100*total/n,total,n};
      }
    }
    return {percentage:Math.min(100,values[0]+values[1]),total:null,n:null};
  };
  const isDetractor=item=>(evaluationFor(item)?.percentage??0)>0;
  function impactBlock(item){
    const box=el('section','idoso-impact');
    box.append(el('h4','','Qual/quais impactos observados?'));
    box.append(el('p','hint','Quais consequências o problema identificado causa ou pode causar?'));
    const assessment=evaluationFor(item);
    const base=assessment?.total!=null?' ('+count(assessment.total)+' de '+count(assessment.n)+' respostas)':'';
    const probable=window.portalImpactosIdoso?.get(item);
    if(probable)box.append(el('p','',probable));
    box.append(el('p','hint','BI: '+pct(assessment?.percentage)+' em “'+(inverted(item)?'Sim” ou “Não sei':'Não” ou “Não sei')+'”'+base+'.'));
    return box;
  }
  const inverted=item=>item?.sinalInvertido===true || /discrimina[cç][aã]o/i.test(item?.item??'');
  const favorable=item=>inverted(item)?item?.nao:item?.sim;
  const hasPlan=item=>{
    const f=favorable(item);
    if(!valid(f,100)||f>=80)return false;
    if(!inverted(item))return true;
    const alert=evaluationFor(item);
    return !!alert && alert.percentage>=f;
  };
  const uniqueItems=rows=>{
    const seen=new Set();
    return rows.filter(item=>{
      const title=item.item.replace(/^\s*\d+\s*[.)·:-]?\s*/,'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
      const key=item.formulario+'|'+title;
      if(seen.has(key))return false;
      seen.add(key);
      return true;
    });
  };
  const situationByProfile={
  "acompanhante": {
    "7": "Houve acompanhantes que relataram ter presenciado discriminação por idade na unidade.",
    "9": "Parte dos acompanhantes não considera a sinalização legível ou compreensível, ou não soube avaliá-la.",
    "16": "Parte dos acompanhantes não recebeu ou não reconheceu orientações para o tratamento em casa antes da alta.",
    "17": "Parte dos acompanhantes não recebeu ou não soube confirmar orientações sobre retornos e encaminhamentos antes da alta."
  },
  "idoso": {
    "6": "Houve pessoas idosas que relataram ter presenciado ou sofrido discriminação por idade na unidade.",
    "10": "Parte das pessoas idosas não percebeu disponibilidade de cadeira de rodas ou maca, ou não soube informar.",
    "16": "Parte das pessoas idosas não recebeu ou não soube confirmar orientações para o tratamento em casa durante a internação.",
    "17": "Parte das pessoas idosas não recebeu ou não soube confirmar orientações para retornos ou encaminhamentos."
  },
  "profissional": {
    "8": "Houve profissionais que responderam ter presenciado ou participado de situações de discriminação por idade.",
    "9": "Parte dos profissionais informa que não há ações educativas para pessoas idosas ou não sabe se são oferecidas.",
    "10": "Parte dos profissionais informa que não há capacitação para cuidadores ou não sabe se ela é oferecida.",
    "11": "Parte dos profissionais não confirma a realização da capacitação citada neste item. O formulário usa a expressão “idosos profissionais”; o público-alvo precisa ser confirmado.",
    "15": "Parte dos profissionais não percebe disponibilidade ou facilidade de acesso a cadeiras de rodas e macas para transporte.",
    "19": "Parte dos profissionais não reconhece a atuação da equipe multiprofissional ou não sabe avaliá-la.",
    "20": "Parte dos profissionais informou que a avaliação multidimensional com instrumento validado não é realizada ou não soube confirmar sua aplicação.",
    "23": "Parte dos profissionais não sabe se existe protocolo para prevenir perda funcional durante a internação.",
    "25": "Parte dos profissionais não sabe se existem protocolos ou outras ações para prevenir iatrogenias."
  }
};
  function situationBlock(item){
    const box=el('section','idoso-impact'), id=Number(/^\s*(\d+)\s*\./.exec(item.item)?.[1]);
    box.append(el('h4','','Descrever de forma objetiva o problema/oportunidade de melhoria relacionada ao cuidado da pessoa idosa'));
    box.append(el('p','hint','Descreva a situação atual que precisa ser melhorada.'));
    const answer=situationByProfile[item.formulario]?.[id];
    box.append(el('p','',answer||'O atributo registrou '+pct(item.sim)+' de respostas “Sim”. Confira a situação com o público deste formulário antes de definir a melhoria.'));
    return box;
  }
  function plans(item){
    const x=window.portalPlanosIdoso80?.get(item)??item.plano;
    if(!x||!Object.keys(fields).every(k=>typeof x[k]==='string'&&x[k].trim()))return el('p','sub','Plano específico pendente de validação.');
    const grid=el('dl','metas-plano-fields');
    for(const [k,label] of Object.entries(fields)){
      const info=el('div');info.append(el('dt','',label),el('dd','',x[k]));grid.append(info);
    }
    const block=el('div','idoso-plan');block.append(el('h3','','Plano 5W2H · proposta'),grid);
    if(typeof item.analise==='string'&&item.analise.trim())block.prepend(el('p','sub',item.analise));
    return block;
  }
  function summary(title,items,empty){
    const box=section(title);
    const themes=Array.isArray(items)?items.filter(x=>typeof x==='string'&&x.trim()):[];
    if(!themes.length){box.append(el('p','empty',empty));return box;}
    const ul=el('ul','items');for(const text of themes)ul.append(el('li','',text));box.append(ul);return box;
  }
  function render(){
    const overview=section('Formulários aplicados');
    const kpis=el('div','kpis idoso-kpis');
    for(const [k,label] of [['total','Total'],...Object.entries(profiles)]){
      const box=el('div','kpi');box.append(el('h3','',label),el('strong','',count(data.formularios?.[k])));kpis.append(box);
    }
    overview.append(kpis);
    if(source)source.textContent=data.referencia?'Fonte: Power BI · '+data.referencia:'';
    const evaluation=section('Resultado da avaliação');
    const results=Array.isArray(data.avaliacao)?data.avaliacao.filter(x=>x&&typeof x.rotulo==='string'):[];
    if(!results.length)evaluation.append(el('p','empty','Resultado consolidado não disponível para este recorte.'));
    const formSample=x=>{const found=Object.entries(profiles).find(([,label])=>label.toLowerCase()===x.rotulo.toLowerCase()||(label==='Profissional'&&/^profissional da saúde$/i.test(x.rotulo)));return found?count(data.formularios?.[found[0]]):/^Hospital Family\b/i.test(x.rotulo)?count(data.formularios?.total):'—';};
    for(const x of results){
      const row=el('div','idoso-evaluation');
      row.append(el('b','',x.rotulo));const n=formSample(x);if(n!=='—')row.append(el('p','hint',n+' formulários'));
      if(Object.keys(answers).some(k=>valid(x[k],100)))row.append(bars(x),legend(x));
      else if(valid(x.percentual,100)){
        const strip=el('div','idoso-dist');const fill=el('span','idoso-sim');fill.style.flexBasis=x.percentual+'%';strip.setAttribute('aria-hidden','true');strip.append(fill);row.append(el('strong','',pct(x.percentual)),strip);
      }else row.append(el('strong','',String(x.resultado??'Não informado')));
      evaluation.append(row);
    }
    if(results.length)evaluation.append(window.portalDados.table('Distribuição por público',['Público','Formulários','Sim','Não','Não sei'],results.map(x=>[x.rotulo,formSample(x),pct(x.sim),pct(x.nao),pct(x.naoSei)])),window.portalDados.method([
      ['Resultado','Distribuição original das respostas aos itens por público. Não é uma nota de conformidade.'],
      ['Como foi calculado','Formulários mostram quantas pessoas responderam em cada público. Os percentuais do quadro contam respostas aos itens, não pessoas.'],
      ['O que fazer','Nos itens comuns, o 5W2H aparece quando “Sim” fica abaixo de 80%. Em discriminação, “Não” é favorável e, se predomina sobre os alertas, não gera 5W2H.']
    ]));
    const breakdown=section('Resultados por item','Normalmente, “Não” e “Não sei” são sinais de atenção. Nas perguntas sobre discriminação, o alerta é “Sim” ou “Não sei”. A avaliação acima mantém a distribuição original do BI. Nos itens comuns, a meta é 80% de “Sim”. Em discriminação, “Não” é favorável: só há 5W2H se “Não” estiver abaixo de 80% e os alertas juntos igualarem ou superarem “Não”.');
    const controls=el('div','tools noprint'); const profileLabel=el('label','','Formulário');
    const profile=el('select');for(const [k,v] of [['todos','Todos'],...Object.entries(profiles)]){const option=el('option','',v);option.value=k;profile.append(option);}
    profile.id='idosoFormulario';profileLabel.htmlFor=profile.id;
    const priorityLabel=el('label','','Exibir');const priority=el('select');
    for(const [k,v] of [['planos','Com 5W2H'],['detratores','Detratores e alertas'],['todos','Todos os itens']]){const option=el('option','',v);option.value=k;priority.append(option);}
    priority.id='idosoTipoItem';priorityLabel.htmlFor=priority.id;
    const group=(label,select)=>{const a=el('div','idoso-select');a.append(label,select);return a;};
    controls.append(group(profileLabel,profile),group(priorityLabel,priority));
    const list=el('div','idoso-items'), report=el('p','sub');report.setAttribute('aria-live','polite');
    const rows=Array.isArray(data.itens)?uniqueItems(data.itens.filter(x=>x&&Object.hasOwn(profiles,x.formulario)&&typeof x.item==='string')):[];
    const draw=()=>{
      const selected=rows.filter(x=>profile.value==='todos'||x.formulario===profile.value);
      const picks=selected.filter(x=>priority.value==='todos'||(priority.value==='planos'?hasPlan(x):isDetractor(x)));
      const impact=x=>evaluationFor(x)?.percentage??-1;
      picks.sort((a,b)=>(priority.value==='planos'?Number(inverted(a))-Number(inverted(b))||favorable(a)-favorable(b):impact(b)-impact(a))||a.item.localeCompare(b.item,'pt-BR',{numeric:true}));
      const detractors=selected.filter(x=>!inverted(x)&&isDetractor(x)).length;
      const alerts=selected.filter(x=>inverted(x)&&isDetractor(x)).length;
      report.textContent=selected.length?selected.length+' itens · '+selected.filter(hasPlan).length+' com 5W2H · '+detractors+' com detratores'+(alerts?' · '+alerts+' com alerta de discriminação':'')+'.':'Sem dados por item neste recorte.';
      list.replaceChildren();
      if(!picks.length&&selected.length)list.append(el('p','empty',priority.value==='planos'?'Nenhum item atende ao critério para 5W2H neste formulário.':'Nenhum detrator nos percentuais disponíveis neste recorte.'));
      for(const item of picks){
        const row=el('article','idoso-item');row.append(el('p','idoso-eyebrow',profiles[item.formulario]),el('h3','',item.item));
        if(inverted(item))row.append(el('p','tag bad','Resposta favorável: Não · Alerta: Sim ou Não sei'));
        if(Number.isSafeInteger(item.aplicados)&&item.aplicados>=0)row.append(el('p','sub','Respostas consideradas: '+count(item.aplicados)));
        if(Object.keys(answers).some(k=>valid(item[k],100)))row.append(bars(item));
        row.append(legend(item));
        const assessment=evaluationFor(item);
        if(assessment)row.append(el('p','sub',(inverted(item)?'Alerta de discriminação (Sim + Não sei): ':'Respostas detratoras (Não + Não sei): ')+pct(assessment.percentage)+(assessment.total!=null?' · '+count(assessment.total)+'/'+count(assessment.n):'')));
        if(isDetractor(item)||hasPlan(item)){
          const disclosure=el('details'), eligible=hasPlan(item);
          disclosure.append(el('summary','',eligible?'Ver situação atual, impactos e plano 5W2H':'Ver impactos'));
          if(eligible)disclosure.append(situationBlock(item));
          if(isDetractor(item))disclosure.append(impactBlock(item));
          if(eligible){
            if(inverted(item))disclosure.append(el('p','hint','Neste item, “Não” é a resposta favorável. “Sim” e “Não sei” são sinais de atenção.'));
            disclosure.append(plans(item));
          }
          row.append(disclosure);
        }
        list.append(row);
      }
    };
    profile.onchange=priority.onchange=draw;
    breakdown.append(controls,report,list);draw();
    output.replaceChildren(overview,evaluation,breakdown,
      summary('Sugestões de melhoria',data.melhorias,'Sugestões a consolidar após a conferência dos itens avaliados.'),
      summary('Comentários e sugestões do formulário',data.comentariosPacientes,'Nenhum resumo de comentários disponível neste recorte. Não são exibidas falas individuais nem informações que identifiquem pacientes.'));
    status.hidden=true;output.hidden=false;
  }
  window.portalIdoso=Object.freeze({
    show(value){data=value?.unidade==='Hospital Family'&&value.formularios?value:null;if(data)render();else setStatus('Dados ainda não conferidos no BI do Hospital Family. Nenhum resultado foi estimado.');},
    error(){data=null;setStatus('Não foi possível carregar os dados do programa nesta sessão.');},
    reset(){data=null;setStatus('Carregando o programa…');}
  });
})();
