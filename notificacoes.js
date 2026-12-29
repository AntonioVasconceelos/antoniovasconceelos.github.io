(() => {
 'use strict';
 const ui=id=>document.getElementById(id);
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el};
 const number=new Intl.NumberFormat('pt-BR');
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const sections=[
  ['resumo','Visão geral'],
  ['metas','Metas de segurança'],
  ['tipificacao','Tipificação clínico-assistencial'],
  ['naoClinica','Tipificação não clínico-assistencial'],
  ['tecnicaOcupacional','Queixa técnica e ocupacional'],
  ['notificante','Setor notificante'],
  ['notificado','Setor notificado']
 ];
 const status=ui('notificacoesStatus'),content=ui('notificacoesConteudo'),filter=ui('notificacoesPeriodo'),nav=ui('notificacoesSecoes'),output=ui('notificacoesResultados'),source=ui('notificacoesFonte');
 let data=null, active='resumo';
 const seriesSelections=new Map();
 const validValue=v=>v==null||(Number.isSafeInteger(v)&&v>=0);
 const totalName='Qtd de Notificações';
 function applyLatestSummary(d){
   const bi=d.resumoBi20261215, fallback=d.fonteAtualizadaEm;
   if(!bi || !/^\d{4}-\d{2}-\d{2}$/.test(bi.fonteAtualizadaEm) || bi.fonteAtualizadaEm<=fallback ||
      !validRows(bi.resumo) || !Array.isArray(bi.volume) || bi.volume.length!==12 ||
      !bi.volume.every(v=>Number.isSafeInteger(v)&&v>=0) ||
      bi.volume.reduce((a,b)=>a+b,0)!==bi.resumo.find(x=>x.nome===totalName)?.valor) return d;
   return {...d, resumoAtualizadoEm:bi.fonteAtualizadaEm,
      periodos:d.periodos.map(p=>p.mes===0?{...p,resumo:bi.resumo}:{...p,resumo:[
        {nome:totalName,valor:bi.volume[p.mes-1]},
        ...(p.resumo||[]).filter(x=>x.nome!==totalName)
      ]})};
 }
 const brDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d.split('-').reverse().join('/'):'data não informada';
 const display=v=>v==null?'Sem dado':number.format(v);
 const validRows=a=>Array.isArray(a)&&a.length<=500&&a.every(v=>v&&typeof v.nome==='string'&&v.nome.trim()&&v.nome.length<=240&&validValue(v.valor));
 const valid=d=>d&&d.ano===2026&&d.unidade==='Hospital Family'&&Array.isArray(d.periodos)&&d.periodos.length<=13&&d.periodos.every(p=>p&&Number.isInteger(p.mes)&&p.mes>=0&&p.mes<=12&&sections.every(([k])=>!Object.hasOwn(p,k)||validRows(p[k])))&&new Set(d.periodos.map(p=>p.mes)).size===d.periodos.length;
 function periodName(m){return m?months[m-1]+' de 2026'+(m===data?.mesParcial?' · parcial':''):'Consolidado de 2026';}
 function clear(message){
   data=null;active='resumo';seriesSelections.clear();content.hidden=true;output.replaceChildren();source.textContent='';status.textContent=message;status.hidden=false;
 }
 function metricRows(values,description,sort=false){
   const rows=sort?[...values].sort((a,b)=>(b.valor??-1)-(a.valor??-1)||a.nome.localeCompare(b.nome,'pt-BR')):values;
   const max=rows.reduce((n,r)=>Math.max(n,r.valor??0),0);
   const list=make('ul',undefined,'notifications-values');list.setAttribute('aria-label',description);
   for(const r of rows){
     const li=make('li',undefined,'notifications-value');
     const name=make('span',r.nome,'notifications-name');
     const amount=make('strong',display(r.valor),'notifications-amount');
     const track=make('span',undefined,'notifications-track');track.setAttribute('aria-hidden','true');
     if(r.valor!=null&&max){
       const fill=make('span',undefined,'notifications-fill');fill.style.width=(100*r.valor/max)+'%';track.append(fill);
     }
     li.append(name,track,amount);list.append(li);
   }
   return list;
 }
 function deadlineCard(rec,month){
   const metric=rec?.prazosAnalise, percent=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2,minimumFractionDigits:2});
   const safe=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100;
   const root=make('section',undefined,'panel notifications-deadline'), ref=make('dl',undefined,'notifications-deadline-reference');
   root.append(make('h2','Prazos das notificações em análise'),make('p',periodName(month)+' · Somente notificações em análise.','sub'));
   for(const [key,label] of [['dentro','Dentro do prazo'],['fora','Fora do prazo']]){
     const v=metric?.[key], line=make('div',undefined,'notifications-deadline-line'), row=make('div');
     const track=make('span',undefined,'notifications-track');track.setAttribute('aria-hidden','true');
     if(safe(v)){const fill=make('span',undefined,'notifications-fill notifications-deadline-'+key);fill.style.width=v+'%';track.append(fill);}
     row.append(make('span',label),make('strong',safe(v)?percent.format(v)+'%':'Sem dado'));
     line.append(row,track);root.append(line);
   }
   for(const [type,days] of [['Circunstância de risco',30],['Não conformidade',30],['Near miss',10],['Evento sem dano',10],['Evento com óbito',3],['Evento adverso moderado',5],['Evento adverso leve',7],['Evento adverso grave',3]]){
     const line=make('div');line.append(make('dt',type),make('dd',days+' dias'));ref.append(line);
   }
   const rules=make('details',undefined,'module-disclosure');rules.append(make('summary','Ver prazos de referência por tipo'),ref);
   root.append(make('p','Escala de 0 a 100%. Valores em branco no BI aparecem como “Sem dado”.','hint'),rules);
   return root;
 }
 function seriesCard(month,title){
   const annual=data.periodos.find(p=>p.mes===0)?.[active]||[], monthly=data.periodos.filter(p=>p.mes);
   const priority=(a,b)=>(b.valor??-1)-(a.valor??-1)||a.nome.localeCompare(b.nome,'pt-BR');
   const names=[...new Set([...annual.slice().sort(priority).map(r=>r.nome),...monthly.flatMap(p=>(p[active]||[]).map(r=>r.nome))])];
   const byTotal=active!=='resumo', defaultValue=byTotal?'':names.includes('Qtd de Notificações')?'Qtd de Notificações':names[0]??'';
   const root=make('section',undefined,'panel notifications-series'),header=make('div',undefined,'notifications-series-header'),intro=make('div'),annualBtn=make('button','Ano inteiro','notifications-annual');
   annualBtn.type='button';annualBtn.setAttribute('aria-pressed',String(month===0));annualBtn.addEventListener('click',()=>pickPeriod(0));
   intro.append(make('h2',active==='resumo'?'Volume de notificações por mês':'Evolução de janeiro a dezembro'),make('p',title+' · Toque em um mês para abrir o detalhe.','sub'));header.append(intro,annualBtn);root.append(header);
   const label=make('label',active==='resumo'?'Indicador':'Categoria'),select=make('select'),plot=make('div',undefined,'notifications-month-scroll');
   if(byTotal){const opt=make('option','Total deste recorte');opt.value='';select.append(opt);}
   for(const name of names){const opt=make('option',name==='Qtd de Notificações'?'Total de notificações':name);opt.value=name;select.append(opt);}
   const previous=seriesSelections.get(active);select.value=names.includes(previous)||previous===''&&byTotal?previous:defaultValue;
   if(!names.length&&!byTotal)select.disabled=true;
   const shortStatus=make('p','', 'notifications-chart-status'),accessible=make('div');
   function update(){
     const choice=select.value;seriesSelections.set(active,choice);
     const values=months.map((_,i)=>{
       const period=monthly.find(p=>p.mes===i+1),rows=period?.[active];if(!rows)return null;
       if(!choice&&byTotal){const known=rows.filter(r=>r.valor!=null);return known.length?known.reduce((n,r)=>n+r.valor,0):null;}
       return rows.find(r=>r.nome===choice)?.valor??null;
     });
     const known=values.filter(v=>v!=null),max=Math.max(0,...known), chart=make('div',undefined,'notifications-month-chart');
     chart.setAttribute('role','group');chart.setAttribute('aria-label','Série mensal · '+(choice||'Total deste recorte'));
     shortStatus.textContent=(max?'Escala de 0 a '+number.format(max)+'. ':'')+'— indica ausência de dado no BI.';
     for(const [i,v] of values.entries()){
       const m=i+1,partial=m===data.mesParcial,btn=make('button',undefined,'notifications-month'+(v==null?' is-gap':'')+(partial?' is-partial':''));
       btn.type='button';btn.dataset.month=String(m);btn.setAttribute('aria-label',periodName(m)+': '+display(v));btn.setAttribute('aria-pressed',String(m===month));
       const bar=make('span',undefined,'notifications-month-bar');bar.setAttribute('aria-hidden','true');
       if(v!=null){const fill=make('span');fill.style.height=(v&&max?100*v/max:0)+'%';bar.append(fill);}
       btn.append(make('strong',v==null?'—':number.format(v)),bar,make('span',months[i].slice(0,3)));if(partial)btn.append(make('small','Parcial'));
       btn.addEventListener('click',()=>pickPeriod(m));chart.append(btn);
     }
     plot.replaceChildren(chart);
     accessible.replaceChildren(window.portalDados.table('Volume por mês · '+(choice||'Total deste recorte'),['Mês','Quantidade'],values.map((v,i)=>[periodName(i+1),display(v)])));
   }
   label.append(select);select.addEventListener('change',update);root.append(label,plot,shortStatus,accessible);update();return root;
 }
 function deadlinesTrend(month){
   const panel=make('section',undefined,'panel deadline-trend');
   panel.append(make('h2','Percentual fora do prazo por mês'),make('p','Só notificações em análise. A linha pontilhada e o ponto vazado indicam período parcial; lacunas indicam valor não informado.','sub'));
   const points=months.map((name,i)=>({name,short:name.slice(0,3)+(data.mesParcial===i+1?'*':''),value:data.periodos.find(x=>x.mes===i+1)?.prazosAnalise?.fora,partial:data.mesParcial===i+1,selected:month===i+1}));
   const series=window.portalDados.series({title:'Notificações em análise fora do prazo',metric:'Fora do prazo',points,onPick:i=>{
     const left=series.querySelector('.data-series-scroll').scrollLeft;filter.value=String(i+1);window.portalRecorte?.capture('notificacoes');render();
     const next=output.querySelector('.deadline-trend');if(next){next.querySelector('.data-series-scroll').scrollLeft=left;next.querySelector('[data-point="'+i+'"]')?.focus({preventScroll:true});}
   }});
   panel.append(series,window.portalDados.method([
    ['Resultado','Percentual das notificações em análise que estavam fora do prazo no recorte.'],
    ['Como foi calculado','O BI fornece a parcela fora do prazo. A base de contagem dessa taxa não está na extração atual; não é o total de notificações abertas.'],
    ['O que fazer','Abra o mês e confira os prazos de referência por classificação.'],
    ['Como acompanhar','Compare meses fechados com o mesmo critério. Mais registros não demonstram, por si só, aumento do dano.']
   ]));return panel;
 }
 function pickPeriod(m){
   const current=output.querySelector('.notifications-month-scroll')?.scrollLeft??0;
   filter.value=String(m);window.portalRecorte?.capture('notificacoes');render();
   const scroll=output.querySelector('.notifications-month-scroll');if(scroll)scroll.scrollLeft=current;
   const target=m?output.querySelector('.notifications-month[data-month="'+m+'"]'):output.querySelector('.notifications-annual');target?.focus({preventScroll:true});
 }
 function reportsCard(month){
   const rows=data.relatoriosMensais?.[String(month)];
   if(!Array.isArray(rows)||!rows.length)return null;
   const box=make('details',undefined,'panel module-disclosure');
   box.append(make('summary','Relatórios do Interact · '+number.format(rows.length)+' '+(rows.length===1?'notificação':'notificações')));
   box.append(make('p','Registros selecionados pela data de cadastro. Não alteram os totais do BI.','hint'));
   for(const row of rows){
     if(!row||typeof row.numero!=='string'||!Array.isArray(row.pacientes))continue;
     const entry=make('article',undefined,'notifications-card-group');
     entry.append(make('h3','NOT - HOSP/PA - '+row.numero),make('p','Setor notificado: '+row.setor+' · Cadastro: '+brDate(row.cadastro),'sub'));
     if(row.evento)entry.append(make('p','Data do evento: '+brDate(row.evento)+(row.turno?' · Turno: '+row.turno:''),'hint'));
     const fields=[['Setor notificante',row.setorNotificante],['Autor do cadastro',row.autor],['Notificante individual',row.notificanteIndividual],['Médico avaliador',row.medico],['Responsável pela análise',row.responsavel],['Classificação',row.classificacao],['Tipo',row.tipo],['Meta',row.meta],['Ocorrência',row.ocorrencia],['Risco',row.risco],['Origem',row.origem],['Grau da queda',row.grau],['Ação imediata',row.acaoImediata],['Atingiu o paciente?',row.atingiuPaciente],['Óbito?',row.obito],['Situação',row.situacao],['Prazo para análise',row.prazoAnalise?brDate(row.prazoAnalise):null],['Classificação OMS',row.classificacaoOMS],['Evento sentinela',row.eventoSentinela],['Never Events',row.neverEvents],['Perfil',row.perfil],['Gestão responsável',row.gestaoResponsavel],['Aceitação',row.aceitador&&row.aceitacao?row.aceitador+' · '+row.aceitacao:null],['Hora do cadastro',row.horaCadastro]];
     const metadata=make('dl');
     for(const [label,value] of fields){if(typeof value!=='string'||!value.trim())continue;metadata.append(make('dt',label),make('dd',value));}
     if(metadata.children.length)entry.append(metadata);
     const list=make('ul');
     for(const p of row.pacientes){
       const item=make('li');
       item.append(make('strong',p.iniciais+' · Atendimento '+p.atendimento));
       if(p.nascimento)item.append(make('p','Nascimento: '+brDate(p.nascimento),'sub'));
       if(p.descricao){item.append(make('p','Descrição da ocorrência', 'sub'),make('p',p.descricao));}
       else item.append(make('p',p.resumo));
       list.append(item);
     }
     entry.append(list);box.append(entry);
   }
   return box;
 }
 function render(){
   if(!data)return;
   const month=Number(filter.value), rec=data.periodos.find(p=>p.mes===month), title=sections.find(([k])=>k===active)[1];
   const panel=make('section',undefined,'panel'),h=make('h2',title);
   panel.append(h,make('p',periodName(month)+(month?' · detalhe do mês':' · visão anual'),'sub'));
   if(data.resumoAtualizadoEm && active==='resumo'){
     panel.append(make('p',month?'Volume atualizado pelo BI de '+brDate(data.resumoAtualizadoEm)+'. Demais indicadores do mês: base anterior.':'Indicadores anuais atualizados pelo BI de '+brDate(data.resumoAtualizadoEm)+'.','hint'));
   }
   for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.key===active));
   const values=rec?.[active]??(Array.isArray(rec?.semCategorias)&&rec.semCategorias.includes(active)?[]:undefined);
   if(!values)panel.append(make('p','Este recorte ainda não tem dados verificados para o período selecionado.','empty'));
   else if(!values.length)panel.append(make('p','A fonte não apresentou categorias para este recorte no período selecionado.','empty'));
   else if(active==='resumo'){
     const groups=[
      ['Volume e encerramento',['Qtd de Notificações','Encerrada']],
      ['Classificação',['Circunstância de Risco','Não Conformidade','Sem Dano','Near Miss','Com Dano - Total']],
      ['Gravidade do dano',['Dano Leve','Dano Moderado','Dano Grave','Óbito']]
     ];
     const known=new Set(groups.flatMap(([,names])=>names));
     const captions={'Qtd de Notificações':'Total de notificações','Encerrada':'Encerradas','Com Dano - Total':'Com dano (total)'};
     function group(title,rows){
       if(!rows.length)return;
       const part=make('div',undefined,'notifications-card-group'),cards=make('div',undefined,'kpis notifications-kpis');
       part.append(make('h3',title));
       for(const row of rows){
         const card=make('article',undefined,'kpi');
         card.append(make('h4',captions[row.nome]??row.nome),make('strong',display(row.valor)));cards.append(card);
       }
       part.append(cards);panel.append(part);
     }
     for(const [title,names] of groups)group(title,names.map(name=>values.find(row=>row.nome===name)).filter(Boolean));
     group('Outros indicadores',values.filter(row=>!known.has(row.nome)));
     panel.append(make('p','“Sem dado” indica campo em branco no BI. Os graus de dano detalham o total com dano; não devem ser somados a ele.','hint'));
   }else{
     if(['metas','tipificacao','naoClinica','tecnicaOcupacional'].includes(active)){
       const classified=values.reduce((sum,row)=>sum+(row.valor??0),0);
       panel.append(make('p',number.format(classified)+' notificações nas categorias exibidas neste recorte.','sub'));
     }
     panel.append(metricRows(values,title,true));
   }
   output.replaceChildren(seriesCard(month,title));
   const reports=month&&active==='resumo'?reportsCard(month):null;
   if(reports)output.append(reports);
   if(active==='resumo')output.append(deadlinesTrend(month),deadlineCard(rec,month));
   output.append(panel);
 }
 function show(incoming){
   if(incoming===null){clear('Os dados de notificações de 2026 ainda não foram disponibilizados nesta seção.');return;}
   if(!valid(incoming)){clear('Os dados recebidos não correspondem ao formato de notificações de 2026 do Hospital Family.');return;}
   data=applyLatestSummary(incoming);active='resumo';seriesSelections.clear();for(const option of filter.options)option.textContent=periodName(Number(option.value));filter.value='0';queueMicrotask(()=>window.portalRecorte?.ready('notificacoes'));
   const date=data.fonteAtualizadaEm;
   source.textContent='Fonte: Power BI · Dashboard da Qualidade'+(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)?' · Atualização do relatório: '+date.split('-').reverse().join('/'):'')+(months[data.mesParcial-1]?' · '+months[data.mesParcial-1]+' parcial.':'')+(data.resumoAtualizadoEm?' Consolidado anual e volume mensal da Visão geral: '+brDate(data.resumoAtualizadoEm)+'. Os demais recortes e prazos mantêm a base anterior.':'');
   status.hidden=true;status.textContent='';content.hidden=false;render();
 }
 for(let m=0;m<=12;m++){const o=make('option',periodName(m));o.value=String(m);filter.append(o);}
 for(const [key,name] of sections){
   const b=make('button',name);b.type='button';b.dataset.key=key;b.setAttribute('aria-pressed','false');
   b.addEventListener('click',()=>{active=key;render();});nav.append(b);
 }
 filter.addEventListener('change',render);
 window.portalNotificacoes=Object.freeze({show,open(m){if(data&&data.periodos.some(x=>x.mes===m)){active='resumo';filter.value=String(m);window.portalRecorte?.capture('notificacoes');render();}},error:()=>clear('Não foi possível carregar as notificações agora. Saia e entre novamente para tentar de novo.'),reset:()=>clear('Carregando as notificações…')});
})();
