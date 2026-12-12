(() => {
 'use strict';
 const id=x=>document.getElementById(x),status=id('metasStatus'),container=id('metasConteudo'),filter=id('metasPeriodo'),output=id('metasResultados'),source=id('metasFonte');
 const meses=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const series={geral:'Conformidade geral',m1:'Meta 01 · Identificação do paciente',m2:'Meta 02 · Comunicação segura',m3:'Meta 03 · Segurança medicamentosa',m4:'Meta 04 · Cirurgia segura',m6:'Meta 06 · Prevenção de quedas',m7:'Meta 07 · Prevenção de lesão por pressão'};
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
 const number=new Intl.NumberFormat('pt-BR'),percent=new Intl.NumberFormat('pt-BR',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
 const valid=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100;
 const p=v=>valid(v)?percent.format(v/100):'Sem dado';
 const period=m=>m===0?'Consolidado de 2026':meses[m-1]+' de 2026';
 let data=null,key='geral';
 function bar(label,value,kind){
   const li=make('li',undefined,'notifications-value metas-'+kind),t=make('span',undefined,'notifications-track');
   t.setAttribute('aria-hidden','true');if(valid(value)){const f=make('span',undefined,'notifications-fill');f.style.width=value+'%';t.append(f);}
   li.append(make('span',label,'notifications-name'),t,make('strong',p(value),'notifications-amount'));return li;
 }
 function trend(selected){
   const panel=make('section',undefined,'panel'),label=make('label','Indicador '),select=make('select'),view=make('div',undefined,'notifications-month-scroll');
   for(const [k,v] of Object.entries(series)){const o=make('option',v);o.value=k;select.append(o);}select.value=key;
   function draw(){
     const grid=make('div',undefined,'notifications-month-chart metas-chart');grid.setAttribute('role','group');grid.setAttribute('aria-label',series[key]+' por mês');
     for(let i=1;i<=12;i++){
       const v=data.get(i)?.percentuais?.[key],b=make('button',undefined,'notifications-month'+(!valid(v)?' is-gap':'')),c=make('span',undefined,'notifications-month-bar');
       b.type='button';b.dataset.m=String(i);b.setAttribute('aria-label',period(i)+': '+p(v));b.setAttribute('aria-pressed',String(i===selected));
       c.setAttribute('aria-hidden','true');if(valid(v)){const f=make('span');f.style.height=v+'%';c.append(f);}
       b.append(make('strong',valid(v)?p(v):'—'),c,make('span',meses[i-1].slice(0,3)));
       b.addEventListener('click',()=>{const scroll=view.scrollLeft;filter.value=String(i);render();const next=output.querySelector('.notifications-month-scroll');next.scrollLeft=scroll;next.querySelector('[data-m="'+i+'"]')?.focus({preventScroll:true});});grid.append(b);
     }view.replaceChildren(grid);
   }
   label.append(select);select.addEventListener('change',()=>{key=select.value;draw();});
   panel.append(make('h2','Evolução mensal'),make('p','Escala de 0 a 100%. Toque em um mês para ver os indicadores e os detratores abaixo.','sub'),label,view,make('p','— indica mês sem dado no BI.','hint'));
   draw();return panel;
 }
 function render(){
   if(!data)return;
   const m=Number(filter.value),r=data.get(m),indicator=make('section',undefined,'panel'),details=make('section',undefined,'panel');
   indicator.append(make('h2','Indicadores · '+period(m)));
   details.append(make('h2','Principais detratores · '+period(m)));
   if(!r||r.semDado){
     indicator.append(make('p','O BI não apresenta auditorias nem percentuais neste mês.','empty'));
     details.append(make('p','Não há detratores disponíveis para este período.','empty'));
   }else{
     const kpis=make('div',undefined,'kpis'),a=make('article',undefined,'kpi'),g=make('article',undefined,'kpi');
     a.append(make('h3','Auditorias'),make('strong',Number.isSafeInteger(r.auditorias)?number.format(r.auditorias):'Sem dado'));
     g.append(make('h3','Conformidade geral'),make('strong',p(r.percentuais?.geral)));kpis.append(a,g);indicator.append(kpis);
     const lines=make('ul',undefined,'notifications-values');for(const [k,name] of Object.entries(series))if(k!=='geral')lines.append(bar(name,r.percentuais?.[k],'ok'));indicator.append(lines);
     indicator.append(make('p','O BI não apresenta Meta 05 neste formulário. O consolidado usa o cálculo do BI, não a média dos percentuais mensais.','hint'));
     const ranks=make('ul',undefined,'notifications-values');
     for(const z of (Array.isArray(r.detratores)?r.detratores:[]))if(z&&typeof z.item==='string'&&valid(z.percentual)&&Number.isInteger(z.meta))ranks.append(bar('Meta '+String(z.meta).padStart(2,'0')+' · '+z.item,z.percentual,'risk'));
     if(ranks.childElementCount)details.append(make('p','Cinco maiores percentuais de não conformidade, incluindo empates. Barras de 0 a 100%.','sub'),ranks,make('p','O BI não exibe o número de avaliações por item nesta matriz. Um percentual alto pode vir de poucas avaliações e não indica, por si só, maior volume de falhas.','hint'));
     else details.append(make('p','Sem detratores disponíveis.','empty'));
   }
   output.replaceChildren(trend(m),indicator,details);
 }
 for(let i=0;i<=12;i++){const o=make('option',period(i));o.value=String(i);filter.append(o);}
 filter.addEventListener('change',render);
 function clear(message){data=null;key='geral';output.replaceChildren();source.textContent='';container.hidden=true;status.textContent=message;status.hidden=false;}
 window.portalMetas=Object.freeze({
  reset:()=>clear('Carregando as metas…'),error:()=>clear('Não foi possível carregar as metas. Saia e entre novamente para tentar de novo.'),
  show:d=>{
    if(d?.ano!==2026||d.unidade!=='Hospital Family'||!Array.isArray(d.periodos)||d.periodos.length!==13||new Set(d.periodos.map(x=>x?.mes)).size!==13||!d.periodos.every(x=>Number.isInteger(x?.mes)&&x.mes>=0&&x.mes<=12)){clear('Os dados de metas de 2026 ainda não estão disponíveis.');return;}
    data=new Map(d.periodos.map(x=>[x.mes,x]));filter.value='0';key='geral';
    const dt=typeof d.ultimoRegistro==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.ultimoRegistro)?d.ultimoRegistro.split('-').reverse().join('/'):'';
    source.textContent='Fonte: Power BI · Dashboard de Qualidade · Resumo Meta Segurança Novo'+(dt?' · Último registro: '+dt:'');
    status.hidden=true;container.hidden=false;render();
  }
 });
})();
