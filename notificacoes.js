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
  ['notificante','Setor notificante'],
  ['notificado','Setor notificado']
 ];
 const status=ui('notificacoesStatus'),content=ui('notificacoesConteudo'),filter=ui('notificacoesPeriodo'),nav=ui('notificacoesSecoes'),output=ui('notificacoesResultados'),source=ui('notificacoesFonte');
 let data=null, active='resumo';
 const validValue=v=>v==null||(Number.isSafeInteger(v)&&v>=0);
 const display=v=>v==null?'Sem dado':number.format(v);
 const validRows=a=>Array.isArray(a)&&a.length<=500&&a.every(v=>v&&typeof v.nome==='string'&&v.nome.trim()&&v.nome.length<=240&&validValue(v.valor));
 const valid=d=>d&&d.ano===2026&&d.unidade==='Hospital Family'&&Array.isArray(d.periodos)&&d.periodos.length<=13&&d.periodos.every(p=>p&&Number.isInteger(p.mes)&&p.mes>=0&&p.mes<=12&&sections.every(([k])=>!Object.hasOwn(p,k)||validRows(p[k])))&&new Set(d.periodos.map(p=>p.mes)).size===d.periodos.length;
 function periodName(m){return m?months[m-1]+' de 2026'+(m===data?.mesParcial?' · parcial':''):'Consolidado de 2026';}
 function clear(message){
   data=null;active='resumo';content.hidden=true;output.replaceChildren();source.textContent='';status.textContent=message;status.hidden=false;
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
 function seriesCard(){
   const first=data.periodos.find(p=>p.mes===0)?.resumo||[];
   const seen=new Map();
   for(const p of data.periodos.filter(p=>p.mes)){
     for(const r of p.resumo||[]){
       if(r.valor==null)continue;
       if(!seen.has(r.nome))seen.set(r.nome,new Set());
       seen.get(r.nome).add(p.mes);
     }
   }
   const names=[...new Set(['Qtd de Notificações',...first.map(r=>r.nome),...seen.keys()])].filter(name=>(seen.get(name)?.size||0)>=2);
   if(!names.length)return null;
   const root=make('section',undefined,'panel'),h=make('h2','Evolução mensal'),l=make('label','Indicador'),s=make('select'),plot=make('div');
   for(const name of names){const opt=make('option',name);opt.value=name;s.append(opt);}
   const update=()=>{
     const values=months.map((nome,i)=>{
       const matches=data.periodos.find(p=>p.mes===i+1)?.resumo?.filter(x=>x.nome===s.value)||[];
       return {nome,valor:matches.length===1?matches[0].valor:null};
     });
     plot.replaceChildren(metricRows(values,'Registros mensais de '+s.value));
   };
   l.append(s);s.addEventListener('change',update);
   root.append(h,make('p',(months[data.mesParcial-1]?months[data.mesParcial-1]+' é parcial. ':'')+'Campos em branco no BI não contam como zero.','sub'),l,plot);update();return root;
 }
 function render(){
   if(!data)return;
   const month=Number(filter.value), rec=data.periodos.find(p=>p.mes===month), title=sections.find(([k])=>k===active)[1];
   const panel=make('section',undefined,'panel'),h=make('h2',title);
   panel.append(h,make('p',periodName(month),'sub'));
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
     if(active==='metas'||active==='tipificacao'){
       const classified=values.reduce((sum,row)=>sum+(row.valor??0),0);
       panel.append(make('p',number.format(classified)+' notificações nas categorias exibidas neste recorte.','sub'));
     }
     panel.append(metricRows(values,title,true));
   }
   output.replaceChildren(panel);
   if(!month&&active==='resumo'){const series=seriesCard();if(series)output.append(series);}
 }
 function show(incoming){
   if(incoming===null){clear('Os dados de notificações de 2026 ainda não foram disponibilizados nesta seção.');return;}
   if(!valid(incoming)){clear('Os dados recebidos não correspondem ao formato de notificações de 2026 do Hospital Family.');return;}
   data=incoming;active='resumo';for(const option of filter.options)option.textContent=periodName(Number(option.value));filter.value='0';
   const date=data.fonteAtualizadaEm;
   source.textContent='Fonte: Power BI · Dashboard da Qualidade'+(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)?' · Atualização do relatório: '+date.split('-').reverse().join('/'):'')+(months[data.mesParcial-1]?' · '+months[data.mesParcial-1]+' parcial.':'');
   status.hidden=true;status.textContent='';content.hidden=false;render();
 }
 for(let m=0;m<=12;m++){const o=make('option',periodName(m));o.value=String(m);filter.append(o);}
 for(const [key,name] of sections){
   const b=make('button',name);b.type='button';b.dataset.key=key;b.setAttribute('aria-pressed','false');
   b.addEventListener('click',()=>{active=key;render();});nav.append(b);
 }
 filter.addEventListener('change',render);
 window.portalNotificacoes=Object.freeze({show,error:()=>clear('Não foi possível carregar as notificações agora. Saia e entre novamente para tentar de novo.'),reset:()=>clear('Carregando as notificações…')});
})();
