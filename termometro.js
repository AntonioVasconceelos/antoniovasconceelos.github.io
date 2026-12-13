(() => {
 'use strict';
 const ui=id=>document.getElementById(id);
 const make=(tag,label,cls)=>{const node=document.createElement(tag);if(label!==undefined)node.textContent=label;if(cls)node.className=cls;return node};
 const integer=new Intl.NumberFormat('pt-BR'), percentage=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
 const isCount=n=>Number.isSafeInteger(n)&&n>=0;
 const admissible=data=>data&&data.ano===2026&&data.unidade==='Hospital Family'&&isCount(data.respostas)&&isCount(data.meta)&&Number.isFinite(data.adesao)&&data.adesao>=0&&Array.isArray(data.funcoes)&&data.funcoes.length<=200&&data.funcoes.every(item=>item&&typeof item.nome==='string'&&item.nome.trim()&&item.nome.length<=200&&isCount(item.respostas));
 const metrics=ui('termometroIndicadores'), graph=ui('termometroGrafico'), source=ui('termometroFonte');
 const status=ui('termometroStatus'), content=ui('termometroConteudo'), summary=ui('termometroResumo');
 function clear(message){
   ui('termometroProgresso')?.remove();
   content.hidden=true;metrics.replaceChildren();graph.replaceChildren();source.textContent='';summary.textContent='';status.textContent=message;status.hidden=false;
 }
 const error=()=>clear('Não foi possível carregar a pesquisa agora. Saia e entre novamente para tentar de novo.');
 function svgPart(tag,attrs={}){
   const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
   return node;
 }
 function renderGoal(responses,goal){
   ui('termometroProgresso')?.remove();
   const fig=make('figure',undefined,'thermo-goal');
   fig.id='termometroProgresso';
   const label=(n,singular,plural)=>integer.format(n)+' '+(n===1?singular:plural);
   const cap=make('figcaption','Gráfico de adesão à meta','thermo-goal-title');
   cap.id='termometroGraficoMetaTitulo';
   fig.setAttribute('aria-labelledby',cap.id);
   fig.append(cap);
   if(goal===0){
     fig.append(make('p',label(responses,'resposta recebida','respostas recebidas')+'. Sem meta numérica para comparação.','thermo-goal-desc'));
     summary.textContent='Não há uma meta positiva para calcular o progresso.';
     metrics.before(fig);return;
   }
   const rate=responses/goal*100, filled=Math.min(100,rate);
   const remainder=Math.max(0,goal-responses), excess=Math.max(0,responses-goal);
   const arrangement=make('div',undefined,'thermo-goal-layout');
   const ring=make('div',undefined,'thermo-goal-ring');
   const svg=svgPart('svg',{viewBox:'0 0 128 128','aria-hidden':'true',focusable:'false'});
   const circle={cx:64,cy:64,r:52,fill:'none','stroke-width':13,pathLength:100};
   svg.append(svgPart('circle',{...circle,class:'thermo-goal-remainder'}));
   if(filled>0)svg.append(svgPart('circle',{...circle,class:'thermo-goal-reached','stroke-dasharray':filled+' '+(100-filled),transform:'rotate(-90 64 64)'}));
   const middle=make('div',undefined,'thermo-goal-mid');
   middle.append(make('strong',percentage.format(rate)+'%'),make('span','da meta'));
   ring.append(svg,middle);
   const notes=make('div',undefined,'thermo-goal-notes'), legend=make('ul',undefined,'thermo-goal-legend');
   function item(color,name,count){
     const row=make('li'), dot=make('span',undefined,'thermo-goal-dot '+color);
     dot.setAttribute('aria-hidden','true');row.append(dot,make('span',name),make('strong',integer.format(count)));legend.append(row);
   }
   item('reached','Respostas recebidas',responses);
   item('remainder','Faltaram para a meta',remainder);
   if(excess)item('excess','Acima da meta',excess);
   notes.append(make('p','Meta 2026: '+label(goal,'resposta','respostas'),'thermo-goal-target'),legend);
   if(excess)notes.append(make('p','O anel cheio indica que a meta foi atingida; o percentual mostra o total, inclusive o excedente.','thermo-goal-desc'));
   arrangement.append(ring,notes);fig.append(arrangement);
   summary.textContent=remainder?(remainder===1?'Faltou ':'Faltaram ')+label(remainder,'resposta','respostas')+' para a meta.':excess?'Meta superada em '+label(excess,'resposta','respostas')+'.':'Meta atingida.';
   metrics.before(fig);
 }
 function responseScale(max){
   if(max<=5)return {end:Math.max(1,max), step:1};
   const target=max/5, magnitude=10**Math.floor(Math.log10(target));
   const step=Math.ceil(([1,2,2.5,5,10].find(mult=>mult*magnitude>=target)||10)*magnitude);
   return {end:Math.ceil(max/step)*step,step};
 }
 function renderAreas(rows){
   if(!rows.length){
     graph.replaceChildren(make('p','O BI não apresentou dados por área principal para este recorte.','sub'));return;
   }
   const sorted=[...rows].sort((a,b)=>b.respostas-a.respostas||a.nome.localeCompare(b.nome,'pt-BR'));
   const {end,step}=responseScale(sorted[0].respostas), ticks=end/step;
   const figure=make('figure',undefined,'thermo-areas');
   const title=make('figcaption','Gráfico de respostas por área e função','thermo-areas-title');
   const note=make('p','As categorias são do campo “Área principal” do Power BI. As barras mostram a quantidade de respostas. O BI não cruza área e função em duas classificações separadas.','thermo-areas-note');
   title.id='termometroAreasTitulo';note.id='termometroAreasNota';
   figure.setAttribute('aria-labelledby',title.id);figure.setAttribute('aria-describedby',note.id);
   figure.style.setProperty('--thermo-areas-step',(100/ticks)+'%');
   figure.append(title,note);
   const bars=make('ol',undefined,'thermo-areas-bars');
   for(const row of sorted){
     const item=make('li',undefined,'thermo-areas-row');
     const category=make('span',row.nome,'thermo-areas-category');
     const track=make('div',undefined,'thermo-areas-track'),fill=make('div',undefined,'thermo-areas-fill');
     track.setAttribute('aria-hidden','true');fill.style.width=(100*row.respostas/end)+'%';track.append(fill);
     const count=make('strong',integer.format(row.respostas),'thermo-areas-count');
     count.append(make('span',row.respostas===1?' resposta':' respostas','thermo-areas-screen'));
     item.append(category,track,count);bars.append(item);
   }
   const axis=make('div',undefined,'thermo-areas-axis'), labels=make('div',undefined,'thermo-areas-ticks');
   labels.setAttribute('aria-hidden','true');
   for(let i=0;i<=ticks;i++){
     const label=make('span',integer.format(i*step));
     label.style.left=(100*i/ticks)+'%';labels.append(label);
   }
   const name=make('p','Número de respostas (0 a '+integer.format(end)+')','thermo-areas-axis-name');
   axis.append(labels,name);figure.append(bars,axis);graph.replaceChildren(figure,window.portalDados.table('Respostas por área principal',['Área principal','Respostas'],sorted.map(x=>[x.nome,integer.format(x.respostas)])));
 }
 function show(data){
   if(data===null){clear('Os dados da pesquisa 2026 ainda não foram disponibilizados nesta seção.');return;}
   if(!admissible(data)){clear('Os dados recebidos não correspondem ao formato da pesquisa 2026 do Hospital Family.');return;}
   metrics.replaceChildren(...[
     ['Respostas recebidas',integer.format(data.respostas)],
     ['Meta 2026',integer.format(data.meta)],
     ['Percentual de adesão',percentage.format(data.adesao)+'%']
   ].map(([label,number])=>{const card=make('article',undefined,'kpi');card.append(make('h3',label),make('strong',number));return card}));
   renderGoal(data.respostas,data.meta);
   metrics.append(window.portalDados.method([['Resultado','Adesão da unidade à pesquisa.'],['Como foi calculado','Respostas recebidas divididas pela meta da unidade, em percentual. Na distribuição por área, cada barra é uma contagem, não uma taxa de adesão.'],['Como acompanhar','Use a contagem para ver quem respondeu. Sem meta ou população elegível por área, não compare a adesão entre áreas.']]));
   const date=data.fonteAtualizadaEm;
   source.textContent='Fonte: Power BI · Adesão Pesquisa 2026'+(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)?' · Referência: '+date.split('-').reverse().join('/'):'');
   renderAreas(data.funcoes);
   status.hidden=true;status.textContent='';content.hidden=false;
 }
 window.portalTermometro=Object.freeze({show,error,reset:()=>clear('Carregando a pesquisa…')});
})();
