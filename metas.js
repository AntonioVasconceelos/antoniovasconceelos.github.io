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
 const target=80;
 const count=v=>Number.isSafeInteger(v)&&v>=0?number.format(v):'Sem dado';
 let setores=null,pick='',sectorMetric='geral';
 const records=m=>setores?.periodos.get(m)??new Map();
 function readSetores(x){
   if(!Array.isArray(x?.nomes)||!Array.isArray(x?.periodos))return null;
   const nomes=[...new Set(x.nomes.filter(n=>typeof n==='string'&&n.trim()))].slice(0,100), allowed=new Set(nomes),periodos=new Map();
   for(const row of x.periodos){
     if(!Number.isInteger(row?.mes)||row.mes<0||row.mes>12||!Array.isArray(row.resultados))continue;
     const parsed=new Map();
     for(const r of row.resultados)if(allowed.has(r?.setor))parsed.set(r.setor,r);
     periodos.set(row.mes,parsed);
   }return nomes.length?{nomes,periodos}:null;
 }
 function figure(rows,caption){
   const chart=make('ul',undefined,'notifications-values metas-comparison');
   chart.setAttribute('aria-label',caption);
   for(const {label,value} of rows){
     const li=bar(label,value,valid(value)&&value<target?'risk':'ok');
     const line=make('span',undefined,'metas-threshold');line.setAttribute('aria-hidden','true');li.children[1].append(line);chart.append(li);
   }return chart;
 }
 function sectorCards(m){
   const panel=make('section',undefined,'panel metas-sector-kpis'), selected=records(m), names=setores.nomes;
   const scores=names.map(n=>selected.get(n)?.percentuais?.geral).filter(valid);
   const fields=[['Abaixo de 80%',number.format(scores.filter(v=>v<target).length)],['Na meta ou acima',number.format(scores.filter(v=>v>=target).length)],['Sem percentual',number.format(names.length-scores.length)]];
   panel.append(make('h2','Conformidade geral por setor'),make('p',period(m)+' · Todos os setores','sub'));
   const kpis=make('div',undefined,'kpis');
   for(const [label,value] of fields){const card=make('article',undefined,'kpi');card.append(make('h3',label),make('strong',value));kpis.append(card);}
   panel.append(kpis,make('p','Classificação pelo percentual geral de cada setor. Sem dado não entra no cálculo da meta.','hint'));
   const gaps=[];
   for(const n of names)for(const [k,label] of Object.entries(series)){
     const v=selected.get(n)?.percentuais?.[k];
     if(k!=='geral'&&valid(v)&&v<target)gaps.push({n,label,v});
   }
   if(gaps.length){
     const details=make('details',undefined,'metas-gap-detail');
     details.append(make('summary',gaps.length+' resultado'+(gaps.length===1?'':'s')+' abaixo de 80% em metas específicas'));
     const list=make('ul');for(const g of gaps.sort((a,b)=>a.v-b.v)){
       const li=make('li',g.n+' · '+g.label+': '+p(g.v));
       if(m>0){const b=make('button','Abrir 5W2H', 'metas-gap-open');b.type='button';b.setAttribute('aria-label','Abrir 5W2H: '+g.n+', '+period(m)+', '+g.label);b.addEventListener('click',()=>window.portalMetasPlanos?.open(m,g.n,g.label));li.append(' ',b);}list.append(li);
     }details.append(list);panel.append(details);
   }
   return panel;
 }
 function heatmap(m){
   const panel=make('section',undefined,'panel metas-heatmap'),wrap=make('div',undefined,'notifications-month-scroll'),tbl=make('table'),caption=make('caption','Toque em uma célula para abrir os indicadores do setor e do período.');
   const ml=make('label','Indicador do mapa'), ms=make('select');ml.htmlFor='metasMapaIndicador';ms.id='metasMapaIndicador';
   for(const [k,n] of Object.entries(series)){const o=make('option',n);o.value=k;ms.append(o);}ms.value=sectorMetric;
   ms.addEventListener('change',()=>{sectorMetric=ms.value;render();id('metasMapaIndicador')?.focus({preventScroll:true});});
   const controls=make('div',undefined,'metas-map-filters');controls.append(ml,ms);panel.append(make('h2','Mapa de conformidade por setor'),controls);
   const thead=make('thead'),tr=make('tr');tr.append(make('th','Setor'));
   for(let n=0;n<=12;n++){const th=make('th',n===0?'2026':meses[n-1].slice(0,3));th.scope='col';tr.append(th);}
   thead.append(tr);tbl.append(caption,thead);
   const body=make('tbody');
   for(const [index,name] of setores.nomes.entries()){
     const r=make('tr'),th=make('th',name);th.scope='row';r.append(th);
     for(let n=0;n<=12;n++){
       const v=records(n).get(name)?.percentuais?.[sectorMetric], td=make('td');
       const b=make('button',valid(v)?(v<target?'↓ ':'')+p(v):'—',!valid(v)?'heat-gap':v<target?'heat-risk':'heat-ok');
       b.type='button';b.dataset.cell=index+'-'+n;b.setAttribute('aria-label',name+', '+period(n)+' · '+series[sectorMetric]+': '+p(v)+(valid(v)?v<target?', abaixo da meta':', na meta ou acima':''));b.setAttribute('aria-pressed',String(pick===name&&m===n));
       b.addEventListener('click',()=>{
         const left=wrap.scrollLeft;pick=name;filter.value=String(n);capture();render();
         const cell=()=>output.querySelector('[data-cell="'+index+'-'+n+'"]');
         const scroll=output.querySelector('.metas-heatmap .notifications-month-scroll');if(scroll)scroll.scrollLeft=left;
         if(window.portalUX?.detail(pointPreview(n,true),{title:'Resultado de Metas',section:'metas',y:2026,m:n,s:name,returnTo:cell}))return;
         const preview=output.querySelector('.metas-map-point');if(preview){
           const back=make('button','Voltar à célula selecionada','detail-link');back.type='button';
           back.onclick=()=>output.querySelector('[data-cell="'+index+'-'+n+'"]')?.focus();preview.append(back);
           preview.focus({preventScroll:true});preview.scrollIntoView({block:'nearest'});
         }
         const next=output.querySelector('.metas-heatmap .notifications-month-scroll');if(next)next.scrollLeft=left;
       });
       td.append(b);r.append(td);
     }body.append(r);
   }
   tbl.append(body);wrap.append(tbl);panel.append(wrap,make('p','↓ Abaixo de 80% · Sem seta: na meta ou acima · — Sem dado','hint'));return panel;
 }
 function pointPreview(m,drawer=false){
   const box=make('section',undefined,'metas-point-preview');box.tabIndex=-1;box.setAttribute('aria-label','Detalhe do resultado selecionado');
   const value=records(m).get(pick)?.percentuais?.[sectorMetric];
   box.append(make('h4',pick+' · '+period(m)),make('p',series[sectorMetric]+': '+p(value)+(valid(value)?(value<target?' · Abaixo de 80%':' · Na meta ou acima'):' · Sem resultado para classificar.')));
   if(m>0&&valid(value)&&value<target){
     const b=make('button','Abrir 5W2H deste desvio','notifications-annual');b.type='button';
     b.onclick=()=>{if(drawer)window.portalUX?.dismiss(false);window.portalMetasPlanos?.open(m,pick,series[sectorMetric]);};box.append(b);
   }
   return box;
 }
 function sectorDetail(m){
   const panel=make('section',undefined,'panel'), title=pick||'Comparação entre setores';
   panel.append(make('h2',title),make('p',period(m)+' · Referência: 80%','sub'));
   if(!pick){
     const sorted=setores.nomes.map(label=>({label,value:records(m).get(label)?.percentuais?.[sectorMetric]})).sort((a,b)=>(valid(a.value)?a.value:Infinity)-(valid(b.value)?b.value:Infinity)||a.label.localeCompare(b.label,'pt-BR'));
     panel.append(make('p',series[sectorMetric],'sub'),figure(sorted,'Comparação por setor · '+series[sectorMetric]),window.portalDados.table('Comparação por setor',['Setor',series[sectorMetric],'Situação'],sorted.map(x=>[x.label,p(x.value),valid(x.value)?x.value<target?'Abaixo da meta':'Na meta ou acima':'Sem dado'])));return panel;
   }
   const row=records(m).get(pick);
   const localLink=make('button','Ver análise e 5W2H deste recorte','notifications-annual');localLink.type='button';localLink.addEventListener('click',openCurrentPlans);
   panel.append(localLink,make('p','Auditorias: '+count(row?.auditorias),'sub'),figure(Object.entries(series).map(([k,label])=>({label,value:row?.percentuais?.[k]})),title+' por indicador'),make('h3','Evolução do setor · '+series[sectorMetric]));
   const seriesView=window.portalDados.series({title:'Evolução do setor · '+title,metric:series[sectorMetric],target,points:meses.map((name,i)=>({name,value:records(i+1).get(pick)?.percentuais?.[sectorMetric],selected:i+1===m})),onPick:i=>{
     const old=seriesView.querySelector('.data-series-scroll').scrollLeft;filter.value=String(i+1);capture();render();
     const next=output.querySelector('.metas-sector-trend'),point=()=>next?.querySelector('[data-point="'+i+'"]');
     if(next)next.querySelector('.data-series-scroll').scrollLeft=old;
     if(!window.portalUX?.detail(pointPreview(i+1,true),{title:'Evolução de Metas',section:'metas',y:2026,m:i+1,s:pick,returnTo:point}))point()?.focus({preventScroll:true});
   }});
   seriesView.classList.add('metas-sector-trend');panel.append(seriesView,pointPreview(m));return panel;
 }
 const selectSector=id('metasSetor'), annual=id('metasAnoInteiro');
 const capture=()=>window.portalRecorte?.set('metas',2026,Number(filter.value),pick||undefined);
 function openCurrentPlans(){
   window.portalMetasPlanos?.open(Number(filter.value),pick);
   const el=id('metasPlanos');el?.scrollIntoView({block:'start',behavior:'instant'});
 }
 id('metasPlanosIr')?.addEventListener('click',openCurrentPlans);
 function setupSectorControls(){
   const opts=['',...(setores?.nomes??[])];
   selectSector.replaceChildren(...opts.map(x=>{const o=make('option',x||'Todos os setores');o.value=x;return o;}));
   selectSector.value=pick;id('metasSetorLabel').hidden=!setores;selectSector.hidden=!setores;
 }
 selectSector.addEventListener('change',()=>{pick=selectSector.value;render();});
 annual.addEventListener('click',()=>{filter.value='0';capture();render();});
 function trend(selected){
   const panel=make('section',undefined,'panel metas-global-trend'),label=make('label','Indicador '),select=make('select'),view=make('div');
   for(const [k,v] of Object.entries(series)){const o=make('option',v);o.value=k;select.append(o);}select.value=key;
   function draw(){
     const points=meses.map((name,i)=>({name,value:!serieOficial&&i===11&&resumoNovo?.dezembro?.resultados?(key==='geral'?resumoNovo.dezembro.geral:resumoNovo.dezembro.metas?.[['m1','m2','m3','m4','m6','m7'].indexOf(key)]):data.get(i+1)?.percentuais?.[key],selected:i+1===selected}));
     const chart=window.portalDados.series({title:'Evolução global · '+series[key],metric:series[key],target,points,onPick:i=>{
       const left=chart.querySelector('.data-series-scroll').scrollLeft;filter.value=String(i+1);capture();render();
       const next=output.querySelector('.metas-global-trend');if(next){next.querySelector('.data-series-scroll').scrollLeft=left;next.querySelector('[data-point="'+i+'"]')?.focus({preventScroll:true});}
     }});view.replaceChildren(chart);
   }
   label.append(select);select.addEventListener('change',()=>{key=select.value;draw();});
   panel.append(make('h2','Evolução mensal das metas'),make('p',serieOficial?'Todos os meses usam o mesmo relatório do BI. Lacuna indica período sem dados. Selecione um mês para abrir o recorte.':'Linha de referência de 80%. Selecione um mês para abrir o recorte.','sub'),label,view,
   window.portalDados.method([
     ['Resultado','Percentual da meta escolhida, na visão geral ou por setor.'],
     ['Como foi calculado','Mostra o percentual publicado pelo BI. O número de auditorias não é, necessariamente, a base de cada percentual.'],
     ['O que fazer','Selecione mês e setor e abra a análise e o 5W2H do desvio.'],
     ['Como acompanhar','Compare o mesmo indicador, no mesmo setor e nos meses com dado. A meta de 80% não é um limite estatístico.']
   ]));draw();return panel;
 }
 let serieOficial=null, resumoNovo=null;
 function readSerie(s){
   if(s?.ano!==2026||s.unidade!=='Hospital Family'||!Array.isArray(s.nomes)||!Array.isArray(s.periodos)||s.periodos.length!==13||
      !s.periodos.every((r,i)=>r?.mes===i&&(r.semDado===true||(Number.isSafeInteger(r.auditorias)&&valid(r.percentuais?.geral)&&Array.isArray(r.resultados)&&r.resultados.reduce((sum,x)=>sum+x.auditorias,0)===r.auditorias))))return null;
   if(s.periodos.slice(1).reduce((a,r)=>a+(r.auditorias??0),0)!==s.periodos[0].auditorias)return null;
   return s;
 }
 function farol(m){
   const box=make('section',undefined,'panel metas-alertas'), g=[],d=[];
   const pool=m?[m]:Array.from({length:12},(_,i)=>i+1);
   for(const n of pool)for(const [nome,row] of records(n)){
     for(const [k,label] of Object.entries(series)){
       const v=row.percentuais?.[k];
       if(valid(v)&&v<target)(k==='geral'?g:d).push({n,nome,k,label,v});
     }
   }
   box.append(make('h2','Abaixo da meta de 80%'),make('p',(m?period(m):'Janeiro a dezembro de 2026')+' · Todos os setores. Só entram resultados medidos abaixo de 80%.','sub'));
   box.append(make('p',g.length?g.length+' resultados de conformidade geral do setor abaixo de 80%.':'Nenhum resultado de conformidade geral do setor abaixo de 80% nos meses com dados.','hint'));
   if(!pool.some(n=>records(n).size))box.append(make('p','O BI não apresenta auditorias neste mês.','empty'));
   else if(!g.length&&!d.length)box.append(make('p','Nenhuma meta específica do setor abaixo de 80% neste recorte.','empty'));
   for(const [title,rows] of [['Conformidade geral do setor',g],['Metas específicas por setor',d]]){
     if(!rows.length)continue;
     box.append(make('h3',title+' · '+rows.length));
     rows.sort((a,b)=>a.v-b.v||a.n-b.n||a.nome.localeCompare(b.nome,'pt-BR'));
     const wrap=make('div',undefined,'notifications-month-scroll'),table=make('table',undefined,'notifications-values-table');
     const head=table.createTHead().insertRow(); for(const val of ['Mês','Setor','Indicador','Conformidade']){const h=make('th',val);h.scope='col';head.append(h);}
     const body=table.createTBody();
     for(const a of rows){const row=body.insertRow();row.insertCell().textContent=meses[a.n-1];row.insertCell().textContent=a.nome;
       row.insertCell().textContent=a.label;const b=make('button','↓ '+p(a.v),'heat-risk');b.type='button';b.setAttribute('aria-label','Abrir '+meses[a.n-1]+', '+a.nome+', '+a.label+': '+p(a.v));
       b.onclick=()=>{filter.value=String(a.n);pick=a.nome;sectorMetric=a.k;capture();render();output.querySelector('.metas-sector-kpis')?.scrollIntoView({block:'start'});};row.insertCell().append(b);
     }wrap.append(table);box.append(wrap);
   }
   return box;
 }
 function monthlyTable(){
   const b=make('section',undefined,'panel');b.append(make('h2','Conformidade geral mês a mês'),make('p','Hospital Family e sete setores · selecione um mês ou setor para ver as metas específicas.','sub'));
   const heads=['Mês','Auditorias','Hospital Family',...setores.nomes];
   const vals=meses.map((name,i)=>{const n=i+1,row=data.get(n);return [name,count(row?.auditorias),p(row?.percentuais?.geral),...setores.nomes.map(s=>p(records(n).get(s)?.percentuais?.geral))];});
   b.append(window.portalDados.table('Conformidade geral mensal por setor',heads,vals,'Ver tabela mensal'));b.lastElementChild.open=true;return b;
 }
 function applyDecember(b){
   const d=b?.dezembro;
   if(!Array.isArray(d?.resultados)||!Array.isArray(d.setoresSemRegistro)||
      !Number.isSafeInteger(d.auditorias)||!valid(d.geral)||
      !d.resultados.every(r=>typeof r?.setor==='string'&&Number.isSafeInteger(r.auditorias)&&valid(r.percentuais?.geral))||
      d.resultados.reduce((sum,r)=>sum+r.auditorias,0)!==d.auditorias) return;
   const mapa=new Map(d.resultados.map(r=>[r.setor,r]));
   const nomes=[...new Set([...(setores?.nomes||[]),...mapa.keys(),...d.setoresSemRegistro])];
   const periodos=new Map(setores?.periodos);
   periodos.set(12,mapa); setores={nomes,periodos};
 }
 function novoCard(m){
   const b=resumoNovo;
   if(!b || (m!==0&&m!==12))return null;
   const r=m?b.dezembro:b.ano, names=[1,2,3,4,6,7];
   if(!r||!Number.isSafeInteger(r.auditorias)||!Number.isFinite(r.geral)||!Array.isArray(r.metas)||r.metas.length!==6||!r.metas.every(Number.isFinite))return null;
   const v=make('section',undefined,'panel'),k=make('div',undefined,'kpis');
   v.append(make('h2','Resumo Meta Segurança Novo · '+(m?'Dezembro de 2026':'2026')),make('p','Hospital Family · '+(m&&r.resultados?'Todos os setores · ':'Centro Cirúrgico · ')+'Último registro no BI: '+(m&&r.ultimoRegistro?r.ultimoRegistro:b.ultimoRegistro).split('-').reverse().join('/'),'sub'));
   for(const [nome,valor] of [['Auditorias',number.format(r.auditorias)],['Conformidade geral',p(r.geral)]]){
     const a=make('article',undefined,'kpi');a.append(make('h3',nome),make('strong',valor));k.append(a);
   }
   const l=make('ul',undefined,'notifications-values');names.forEach((n,j)=>l.append(bar('Meta '+String(n).padStart(2,'0'),r.metas[j],'ok')));
   v.append(k,l,make('p','Recorte do BI não somado ao histórico. Em dezembro, o mapa e a comparação por setor usam este recorte; meses anteriores mantêm a base histórica.','hint'));
   return v;
 }
 function render(){
   if(!data)return;
   const m=Number(filter.value),r=data.get(m),indicator=make('section',undefined,'panel'),details=make('section',undefined,'panel');
   indicator.append(make('h2','Indicadores globais · '+period(m)));
   details.append(make('h2','Principais detratores · '+period(m)),make('p','Visão global: todos os setores. Este ranking não identifica os itens do setor selecionado.','sub'));
   if(!serieOficial&&m===12&&resumoNovo?.dezembro?.resultados){
     indicator.hidden=true;
     details.append(make('p','Os detratores de dezembro por pergunta ainda não foram importados.','empty'));
   }else if(!r||r.semDado){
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
     else details.append(make('p',serieOficial?'Detratores por pergunta não fazem parte desta atualização. Veja no quadro do topo quais metas ficaram abaixo de 80%.':'Sem detratores disponíveis.','empty'));
   }
   selectSector.value=pick;annual.setAttribute('aria-pressed',String(m===0));
   if(setores){
     const was=output.querySelector('.metas-map-disclosure');const fold=make('details',undefined,'module-disclosure module-map-disclosure metas-map-disclosure');
     fold.open=was?.open??!matchMedia('(max-width:650px)').matches;fold.append(make('summary','Ver mapa anual por setor'),heatmap(m));
     if(pick){const preview=pointPreview(m);preview.classList.add('metas-map-point');fold.append(preview);}
     output.replaceChildren(trend(m),sectorCards(m),sectorDetail(m),fold,indicator,details);
   }
   else output.replaceChildren(make('p','O recorte por setor ainda não está disponível nesta carga. Os indicadores abaixo são gerais.','empty'),trend(m),indicator,details);
   if(serieOficial){if(m===0)output.prepend(monthlyTable()); output.prepend(farol(m),indicator);}else{const novo=novoCard(m);if(novo)output.prepend(novo);}

 }
 for(let i=0;i<=12;i++){const o=make('option',period(i));o.value=String(i);filter.append(o);}
 filter.addEventListener('change',render);
 function clear(message){serieOficial=null;resumoNovo=null;data=null;setores=null;pick='';sectorMetric='geral';key='geral';setupSectorControls();output.replaceChildren();source.textContent='';container.hidden=true;status.textContent=message;status.hidden=false;}
 window.portalMetas=Object.freeze({
  reset:()=>clear('Carregando as metas…'),error:()=>{clear('Não foi possível carregar as metas. Saia e entre novamente para tentar de novo.');window.portalPrioridades?.unavailable('metas');},
  show:d=>{
    if(d?.ano!==2026||d.unidade!=='Hospital Family'||!Array.isArray(d.periodos)||d.periodos.length!==13||new Set(d.periodos.map(x=>x?.mes)).size!==13||!d.periodos.every(x=>Number.isInteger(x?.mes)&&x.mes>=0&&x.mes<=12)){clear('Os dados de metas de 2026 ainda não estão disponíveis.');window.portalPrioridades?.unavailable('metas');return;}
    resumoNovo=typeof d.resumoBI20261210?.ultimoRegistro==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.resumoBI20261210.ultimoRegistro)?d.resumoBI20261210:null;
    serieOficial=readSerie(d.serieBI2026);
    const atual=serieOficial??d;
    data=new Map(atual.periodos.map(x=>[x.mes,x]));filter.value='0';key='geral';setores=readSetores(serieOficial??d.setores);if(!serieOficial)applyDecember(resumoNovo);pick='';sectorMetric='geral';setupSectorControls();
    const dt=typeof atual.ultimoRegistro==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(atual.ultimoRegistro)?atual.ultimoRegistro.split('-').reverse().join('/'):'';
    source.textContent='Fonte: Power BI · Dashboard de Qualidade · Resumo Meta Segurança Novo'+(dt?' · Último registro: '+dt:'');
    status.hidden=true;container.hidden=false;render();window.portalRecorte?.ready('metas');window.portalPrioridades?.metas(serieOficial?{...d,...serieOficial,setores:serieOficial}:d);
  }
 });
})();
