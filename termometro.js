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
 function show(data){
   if(data===null){clear('Os dados da pesquisa 2026 ainda não foram disponibilizados nesta seção.');return;}
   if(!admissible(data)){clear('Os dados recebidos não correspondem ao formato da pesquisa 2026 do Hospital Family.');return;}
   metrics.replaceChildren(...[
     ['Respostas recebidas',integer.format(data.respostas)],
     ['Meta 2026',integer.format(data.meta)],
     ['Percentual de adesão',percentage.format(data.adesao)+'%']
   ].map(([label,number])=>{const card=make('article',undefined,'kpi');card.append(make('h3',label),make('strong',number));return card}));
   renderGoal(data.respostas,data.meta);
   const date=data.fonteAtualizadaEm;
   source.textContent='Fonte: Power BI · Adesão Pesquisa 2026'+(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)?' · Referência: '+date.split('-').reverse().join('/'):'');
   if(!data.funcoes.length)graph.replaceChildren(make('p','O BI não apresentou a estratificação por área ou função para este recorte.','sub'));
   else{
     const sorted=[...data.funcoes].sort((a,b)=>b.respostas-a.respostas||a.nome.localeCompare(b.nome,'pt-BR'));
     const max=sorted[0].respostas||1, list=make('ol',undefined,'thermo-bars');
     for(const row of sorted){
       const item=make('li',undefined,'thermo-bar');
       const track=make('div',undefined,'thermo-track'), fill=make('div',undefined,'thermo-fill');
       track.setAttribute('aria-hidden','true');fill.style.width=(100*row.respostas/max)+'%';track.append(fill);
       item.append(make('span',row.nome,'thermo-role'),track,make('strong',integer.format(row.respostas),'thermo-count'));list.append(item);
     }
     graph.replaceChildren(list);
   }
   status.hidden=true;status.textContent='';content.hidden=false;
 }
 window.portalTermometro=Object.freeze({show,error,reset:()=>clear('Carregando a pesquisa…')});
})();
