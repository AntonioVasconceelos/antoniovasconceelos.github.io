/* Optional analysis over already-authorized aggregate results. No network access or patient data. */
(() => {
 'use strict';
 const id=k=>document.getElementById(k), home=id('insightsHome'), auditHost=id('insightsAuditoria'), notifHost=id('insightsNotificacoes');
 if(!home&&!auditHost&&!notifHost)return;
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const topics=['Tópicos gerais','Carro de parada','Cultura de segurança'];
 const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
 const fmt=x=>number.format(x), pct=x=>fmt(x)+'%';
 const pctValid=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100;
 const count=x=>Number.isSafeInteger(x)&&x>=0;
 const norm=x=>String(x??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
 const node=(t,s,c)=>{const x=document.createElement(t);if(s!=null)x.textContent=s;if(c)x.className=c;return x;};
 const svg=(t,props,s)=>{const x=document.createElementNS('http://www.w3.org/2000/svg',t);Object.entries(props).forEach(([k,v])=>x.setAttribute(k,String(v)));if(s!=null)x.textContent=s;return x;};
 const datePattern=/^\d{4}-\d{2}-\d{2}$/;
 const date=x=>typeof x==='string'&&datePattern.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const day=86400000;
 const localFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
 function today(){const p=localFmt.formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-');}
 function yrmo(y,m){return y*12+m-1;}
 const closed=(y,m)=>yrmo(y,m)<yrmo(Number(today().slice(0,4)),Number(today().slice(5,7)));
 const monthLabel=(m,y)=>months[m-1]+' de '+y;
 const br=x=>date(x)?x.split('-').reverse().join('/'):'Não confirmado';
 function mountPanel(parent,title,text,collapse=false){
   const el=node(collapse?'details':'section',null,'panel insights-panel');
   if(collapse)el.append(node('summary',title));else el.append(node('h2',title));
   if(text)el.append(node('p',text,'hint'));
   parent.append(el);return el;
 }
 function button(text,fn){const x=node('button',text);x.type='button';x.addEventListener('click',fn);return x;}
 const routeLabels={'#visao':'Visão geral','#dashboard':'Auditoria dos setores','#metas':'Metas de Segurança','#notificacoes':'Notificações','#protocolos':'Protocolos clínicos','#comissoes':'Comissões obrigatórias','#idoso':'Seu Amigo do Idoso','#termometro':'Termômetro de Segurança'};
 const allowedRoute=x=>Object.hasOwn(routeLabels,x);
 const storeKey='hospitalFamily.v1.savedSection';
 function getFav(){try{const v=localStorage.getItem(storeKey);return allowedRoute(v)?v:'';}catch{return '';}}
 function putFav(v){try{if(v)localStorage.setItem(storeKey,v);else localStorage.removeItem(storeKey);return true;}catch{return false;}}
 let audits=new Map(),updates=new Map(),notif=null,thermo=null,actionsReady=false,plans=new Map();
 let auditRows=rootRows();
 function rootRows(){
   const rows=[];
   for(const [y,src] of audits){
     if(!Number.isInteger(y)||!Array.isArray(src?.rows))continue;
     for(const r of src.rows){if(!r||typeof r.setor!=='string'||!r.setor.trim()||!Number.isInteger(r.mes)||r.mes<1||r.mes>12||!Array.isArray(r.percentuais))continue;rows.push({...r,y});}
   }return rows;
 }
 const sectorNames=y=>[...new Set(auditRows.filter(r=>r.y===y).map(r=>r.setor))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 function currentYear(){
   const y=Number(id('ano')?.value);return audits.has(y)?y:(Math.max(...audits.keys())||null);
 }
 function favBar(){
   const bar=node('div',null,'insights-fav'),lbl=node('label','Minha seção favorita '),sel=node('select');
   for(const [r,n] of [['','Nenhuma'],...Object.entries(routeLabels)]){const o=node('option',n);o.value=r;sel.append(o);}
   sel.value=getFav();lbl.append(sel);
   const status=node('p',null,'hint');status.setAttribute('role','status');
   const go=node('a','Abrir favorita','insights-jump');
   function draw(){go.hidden=!sel.value;go.href=sel.value||'#visao';if(sel.value)go.textContent='Abrir '+routeLabels[sel.value];}
   sel.onchange=()=>{status.textContent=putFav(sel.value)?'Preferência salva neste navegador. Somente a seção foi guardada.':'Não foi possível salvar a preferência neste navegador.';draw();};
   draw();bar.append(lbl,go,status);return bar;
 }
 let initialFavoriteUsed=false;
 function maybeFavorite(){
   if(initialFavoriteUsed)return;initialFavoriteUsed=true;
   const v=getFav();if(!v||v==='#visao'||location.hash||new URLSearchParams(location.search).has('r_ano'))return;
   if(document.body.classList.contains('locked'))return;
   location.hash=v;
 }
 const catalog=[['Auditoria mensal','auditoria auditorias conformidade não conformidade carro de parada cultura de segurança','#dashboard'],['Metas de Segurança','metas queda lesão comunicação identificação medicação cirurgia','#metas'],['Notificações','notificação near miss dano prazo encerrada','#notificacoes'],['Protocolos clínicos','sepse hpp dor torácica tev ecg telecardio','#protocolos'],['Comissões obrigatórias','atas comissão comitê reunião','#comissoes'],['Seu Amigo do Idoso','idoso acompanhante paciente formulário','#idoso'],['Termômetro de Segurança','pesquisa adesão participação clima','#termometro']];
 function quickSearch(){
   const y=currentYear(), wrap=node('div'),lbl=node('label','Buscar seção, indicador ou setor '),q=node('input');q.type='search';q.placeholder='Ex.: UTI, sepse ou atas';q.maxLength=90;lbl.append(q);
   const list=node('ul',null,'insights-found');list.setAttribute('aria-label','Resultados da busca');
   const countLine=node('p',null,'hint');countLine.setAttribute('role','status');
   q.oninput=()=>{
     const v=norm(q.value);list.replaceChildren();countLine.textContent='';if(!v)return;
     const terms=v.split(' '), hits=[...catalog.map(([label,words,link])=>({label,words,link})),...sectorNames(y).map(label=>({label:label+' · Auditoria',words:label,link:'#dashboard',s:label}))]
       .filter(x=>terms.every(w=>norm(x.label+' '+x.words).includes(w))).slice(0,12);
     const m=Number(id('mes')?.value)||0;
     for(const r of hits){
       const a=node('a',r.label),li=node('li');
       a.href=r.s?(window.portalRecorte?.share(r.link,{y,m,s:r.s})||r.link):r.link;
       if(r.s)a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;if(window.portalRecorte?.move(r.link,{y,m,s:r.s}))e.preventDefault();};
       li.append(a);list.append(li);
     }countLine.textContent=hits.length?hits.length+' resultado(s).':'Nenhum atalho encontrado.';
   };
   wrap.append(lbl,countLine,list);return wrap;
 }
 const validBase=(b,value)=>{
   if(!b||!pctValid(value)||!count(b.numerador)||!count(b.denominador)||!b.denominador||b.numerador>b.denominador)return null;
   // Accept only independently supplied integers that reproduce the displayed percentage within one decimal-place step.
   if(Math.abs(100*b.numerador/b.denominador-value)>.051)return null;
   return {num:b.numerador,den:b.denominador};
 };
 const auditValue=(r,i)=>pctValid(r?.percentuais?.[i])?r.percentuais[i]:null;
 const baseAt=(r,i)=>validBase(r?.bases?.[i],auditValue(r,i));
 function waitList(){
   const p=node('div');if(!actionsReady){p.append(node('p','Prazos confirmados ainda indisponíveis para esta sessão.','hint'));return p;}
   const now=today(),n=Date.parse(now+'T00:00:00Z');
   const groups=[['Atrasadas',[]],['Vencem de hoje a 7 dias',[]],['Sem prazo confirmado',[]]];
   for(const a of plans.values()){
     if(a.decisao==='encerrar'||a.status==='concluida')continue;
     if(!a.prazo)groups[2][1].push(a);
     else{const delta=(Date.parse(a.prazo+'T00:00:00Z')-n)/day;if(delta<0)groups[0][1].push(a);else if(delta<=7)groups[1][1].push(a);}
   }
   for(const [label,rows] of groups){
     const panel=node('div',null,'insights-due-group'),t=node('strong',label+': '+rows.length);panel.append(t);
     if(rows.length){
       const ul=node('ul');
       for(const a of rows.sort((a,b)=>(a.prazo||'9999').localeCompare(b.prazo||'9999')).slice(0,10)){
         const li=node('li'),aTag=node('a',a.title);aTag.href='#protocolos';aTag.onclick=e=>{
           if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;if(!window.portalProtocolos?.openFollow)return;
           e.preventDefault();if(location.hash!=='#protocolos'){location.hash='#protocolos';window.addEventListener('hashchange',()=>window.portalProtocolos?.openFollow(a.key),{once:true});}
           else window.portalProtocolos.openFollow(a.key);
         };
         li.append(aTag,node('span',a.prazo?' · '+br(a.prazo):' · Sem prazo'));ul.append(li);
       }panel.append(ul);if(rows.length>10)panel.append(node('p','Mostrando 10 de '+rows.length+' ações nesta faixa.','hint'));
     }p.append(panel);
   }
   return p;
 }
 const protoLabel={sepse:'Sepse',hpp:'HPP',dor:'Dor torácica',tev:'TEV'};
 const types={lactato:'Lactato',hemo:'Hemocultura',atb:'Antimicrobiano',fluxo:'Fluxo de notificações',ecg:'ECG',laudo:'Laudo',tele:'TeleCardio',conforme:'Conformidade'};
 function savePlan(key,v){
   const [kind,m,type]=String(key).split('-'),month=Number(m);
   if(!Object.hasOwn(protoLabel,kind)||!Object.hasOwn(types,type)||!Number.isInteger(month)||month<1||month>12||window.portalAcoesProtocolos?.allows?.(key)===false||!v||typeof v!=='object')return;
   if(!v.prazo&&!v.responsavel&&!v.reavaliacao&&!v.inicioReal&&!v.inicio)return;
   plans.set(key,{key,title:protoLabel[kind]+' · '+types[type]+' · '+months[month-1],prazo:date(v.prazo)?v.prazo:'',decisao:v.decisao,status:v.status});
 }
 function homeView(){
   if(!home)return;home.replaceChildren();
   const nav=mountPanel(home,'Atalhos pessoais','Os atalhos não guardam indicadores nem nomes de setores no aparelho.');
   nav.append(favBar());
   const due=mountPanel(home,'Ações a vencer','Acompanhamentos de protocolos com informação já registrada. Propostas de prazo não entram.',true);
   const update=node('div');update.id='insightsDueBody';update.append(waitList());due.append(update);
   const bases=mountPanel(home,'Base por trás do percentual','Contagens explícitas do BI, sem reconstituir numeradores a partir de percentuais arredondados.',true);
   if(thermo){
     const n=thermo.respostas,d=thermo.meta,v=thermo.adesao,check=validBase({numerador:n,denominador:d},v);
     if(check)bases.append(node('p','Termômetro · '+fmt(n)+' respostas para uma meta de '+fmt(d)+': '+pct(v)+' de adesão.'));
     else if(count(n)&&count(d)&&d>0&&typeof v==='number'&&Number.isFinite(v)&&n>d&&Math.abs(100*n/d-v)<=.051)bases.append(node('p','Termômetro · '+fmt(n)+' respostas para a meta de '+fmt(d)+'; a meta é uma referência, não uma amostra.'));
     else bases.append(node('p','Termômetro · registros sem base compatível para detalhar nesta sessão.','hint'));
   }
   bases.append(node('p','Auditoria · o total de auditorias não é o denominador dos tópicos. As bases explícitas por tópico, quando disponíveis e compatíveis, aparecem na comparação e nos avisos de base pequena.','hint'));
 }
 function compactTable(title,head,rows){
   const wrap=node('div',null,'scroll insights-table-scroll'),t=node('table'),thead=node('thead'),tr=node('tr');
   wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',title);t.append(node('caption',title));
   head.forEach(x=>{const h=node('th',x);h.scope='col';tr.append(h);});thead.append(tr);t.append(thead);
   const tb=node('tbody');for(const r of rows){const row=node('tr');r.forEach((x,i)=>{const c=node(i?'td':'th',x);if(!i)c.scope='row';row.append(c);});tb.append(row);}t.append(tb);wrap.append(t);return wrap;
 }
 function select(options,value,label){
   const l=node('label',label+' '),s=node('select');
   for(const [k,v] of options){const o=node('option',v);o.value=String(k);s.append(o);}
   if(options.some(([k])=>String(k)===String(value)))s.value=String(value);l.append(s);return {l,s};
 }
 let compareKey='',view={m:0,a:'',b:'',topic:0};
 function comparison(host,y,names){
   const panel=mountPanel(host,'Comparar setores','Mesmo mês, tema e escala de 0 a 100%. A diferença descreve o recorte, não estabelece causa.',true);
   if(names.length<2){panel.append(node('p','São necessários dois setores no ano selecionado.','hint'));return;}
   const activeM=Number(id('mes')?.value)||0,activeS=id('setor')?.value||'';
   const key=JSON.stringify([y,activeM,activeS]);
   if(compareKey!==key){compareKey=key;const m=Math.max(1,...auditRows.filter(r=>r.y===y&&closed(y,r.mes)&&r.percentuais.some(pctValid)).map(r=>r.mes));const first=activeS||names[0];view={m:activeM||m,a:first,b:names.find(n=>n!==first),topic:0};}
   const controls=node('div',null,'insights-controls'),choices=names.map(x=>[x,x]);
   const a=select(choices,view.a,'Setor 1'),b=select(choices,view.b,'Setor 2'),m=select(months.map((x,i)=>[i+1,x]),view.m,'Mês');
   const out=node('div');controls.append(m.l,a.l,b.l);panel.append(controls,out);
   function draw(){
     view={...view,m:Number(m.s.value),a:a.s.value,b:b.s.value};const rows=[view.a,view.b].map(s=>auditRows.find(r=>r.y===y&&r.mes===view.m&&r.setor===s));
     out.replaceChildren();if(view.a===view.b){out.append(node('p','Escolha dois setores diferentes.','hint'));return;}
     const chart=node('div',null,'insights-compare-chart');
     for(const [i,t] of topics.entries()){
       const group=node('section',null,'insights-compare-topic');group.append(node('h4',t));
       for(const [j,s] of [view.a,view.b].entries()){
         const v=auditValue(rows[j],i),basis=baseAt(rows[j],i),line=node('div',null,'insights-compare-line'),track=node('div',null,'insights-track');
         track.setAttribute('aria-hidden','true');const fill=node('i',null,'insights-bar-'+j);fill.style.width=(v??0)+'%';track.append(fill);
         const baseText=basis?' · '+fmt(basis.num)+'/'+fmt(basis.den)+(basis.den<10?' · Base pequena':''):(v===null?'':' · Base item a item não informada');
         line.append(node('span',s),node('strong',v===null?'Sem dado':pct(v)+baseText),track);group.append(line);
       }chart.append(group);
     }
     const partial=rows.some(r=>r&&!closedData(r))||!closed(y,view.m);
     if(partial)out.append(node('p','Período aberto ou parcial. O gráfico é descritivo; não compare este recorte com mês fechado.','insights-warn'));
     out.append(chart,window.portalDados?.table('Comparação de '+monthLabel(view.m,y),['Tema',view.a,view.b,'Diferença 1 – 2'],topics.map((t,i)=>{
       const x=auditValue(rows[0],i),z=auditValue(rows[1],i);
       return [t,x===null?'Sem dado':pct(x),z===null?'Sem dado':pct(z),x===null||z===null||partial?'Não comparável':fmt(x-z)+' p.p.'];
     }))||node('span'));
   }
   for(const ctl of [a.s,b.s,m.s])ctl.onchange=draw;draw();
 }
 function grouped(rows){
   const groups=new Map();
   for(const r of rows){
     const once=new Set();
     for(const x of Array.isArray(r.naoConformidades)?r.naoConformidades:[]){
       if(typeof x?.categoria!=='string'||typeof x.item!=='string'||!norm(x.item))continue;
       const k=norm(x.categoria)+'|'+norm(x.item);if(once.has(k))continue;once.add(k);
       if(!groups.has(k))groups.set(k,{category:x.categoria,item:x.item,count:0,sectors:new Map()});
       const g=groups.get(k);g.count++;if(!g.sectors.has(r.setor))g.sectors.set(r.setor,new Set());g.sectors.get(r.setor).add(r.mes);
     }
   }return [...groups.values()].sort((a,b)=>b.count-a.count||a.item.localeCompare(b.item,'pt-BR'));
 }
 function pareto(host,y,names){
   const p=mountPanel(host,'Pareto e recorrência','Combinações mês × setor com uma não conformidade registrada. Uma combinação pode contribuir para mais de um item. Frequência não mede gravidade clínica.',true);
   const target=select([['','Todos os setores'],...names.map(x=>[x,x])],id('setor')?.value||'','Setor'),cat=select([['','Todas as categorias'],...topics.map(x=>[x,x])],'','Categoria');
   const from=select(months.map((x,i)=>[i+1,x]),1,'De'),to=select(months.map((x,i)=>[i+1,x]),Math.max(1,...auditRows.filter(r=>r.y===y&&r.auditorias>0&&closed(y,r.mes)).map(r=>r.mes)),'Até');
   const ctr=node('div',null,'insights-controls'),out=node('div');ctr.append(target.l,cat.l,from.l,to.l);p.append(ctr,out);
   function draw(){
     const min=Number(from.s.value),max=Number(to.s.value);out.replaceChildren();
     if(min>max){out.append(node('p','Escolha um mês final igual ou posterior ao início.','insights-warn'));return;}
     const input=auditRows.filter(r=>r.y===y&&r.mes>=min&&r.mes<=max&&r.auditorias>0&&(!target.s.value||r.setor===target.s.value));
     const rows=grouped(input).filter(r=>!cat.s.value||r.category===cat.s.value),total=rows.reduce((n,r)=>n+r.count,0);
     out.append(node('p',monthLabel(min,y)+' a '+monthLabel(max,y)+' · '+input.length+' combinações com auditoria · '+total+' ocorrências item × mês × setor.','hint'));
     if(!input.length||!total){out.append(node('p',input.length?'Nenhuma não conformidade registrada neste recorte.':'Sem auditoria registrada neste recorte.','hint'));return;}
     const x=rows.slice(0,9),w=660,h=203,left=50,right=605,base=166,top=14,col=(right-left)/x.length,barw=Math.min(39,col*.62),maxCount=x[0].count;
     const graph=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Pareto com barras de frequência e curva acumulada. Dados e nomes completos na tabela.'});
     for(const v of [0,25,50,75,100]){
       const y=base-(base-top)*v/100;graph.append(svg('line',{x1:left,x2:right,y1:y,y2:y,stroke:'#d4e1ee'}),svg('text',{x:right+6,y:y+4,fill:'#48576b'},v+'%'));
     }
     graph.append(svg('text',{x:left-7,y:top+5,'text-anchor':'end',fill:'#48576b'},String(maxCount)),svg('text',{x:left-7,y:base+4,'text-anchor':'end',fill:'#48576b'},'0'));
     let running=0;const marks=[];x.forEach((r,i)=>{
       running+=r.count;const cx=left+col*(i+.5),ht=(base-top)*r.count/maxCount,cy=base-(base-top)*running/total;
       const b=svg('rect',{x:cx-barw/2,y:base-ht,width:barw,height:ht,rx:3,fill:'#2462a0'});b.append(svg('title',{},r.item+' · '+r.count));
       graph.append(b,svg('text',{x:cx,y:base+18,'text-anchor':'middle',fill:'#29455c'},String(i+1)));marks.push([cx,cy]);
     });
     graph.append(svg('polyline',{points:marks.map(p=>p.join(',')).join(' '),stroke:'#824719','stroke-width':3,fill:'none'}));
     for(const [cx,cy] of marks)graph.append(svg('circle',{cx,cy,r:4,fill:'#824719',stroke:'#fff'}));
     const frame=node('div',null,'scroll insights-pareto');frame.append(graph);out.append(node('p','Barras: ocorrências. Linha: percentual acumulado de todas as ocorrências do recorte.','hint'),frame);
     let c=0;out.append(compactTable('Todos os itens, por frequência',['Ordem','Item','Categoria','Ocorrências','Acumulado'],rows.map((r,i)=>{c+=r.count;return [String(i+1),r.item,r.category,fmt(r.count),pct(100*c/total)];})));
     const recurrent=rows.flatMap(r=>[...r.sectors].filter(([,items])=>items.size>1).map(([s,items])=>({item:r.item,s,months:[...items].sort((a,b)=>a-b)}))).sort((a,b)=>b.months.length-a.months.length||a.item.localeCompare(b.item,'pt-BR'));
     out.append(node('h4','Recorrência no mesmo setor'));
     if(recurrent.length)out.append(compactTable('Itens com registro em pelo menos dois meses',['Item','Setor','Meses'],recurrent.map(o=>[o.item,o.s,o.months.map(m=>months[m-1]).join(', ')])));
     else out.append(node('p','Nenhum item apareceu em dois meses distintos no mesmo setor nesta janela.','hint'));
   }
   for(const f of [target.s,cat.s,from.s,to.s])f.onchange=draw;draw();
 }
 function closedData(r){
   const cut=updates.get(r.y);
   return !r.parcial&&closed(r.y,r.mes)&&(!date(cut)||yrmo(r.y,r.mes)<yrmo(Number(cut.slice(0,4)),Number(cut.slice(5,7))));
 }
 function spcProbe(y,s,i){
   const selected=auditRows.filter(r=>r.y<=y&&r.setor===s&&closedData(r)).sort((a,b)=>yrmo(a.y,a.mes)-yrmo(b.y,b.mes));
   const current=selected.at(-1);if(!current||current.y!==y)return null;
   const sequence=[];
   for(let j=selected.length-1;j>=0;j--){
     const r=selected[j],b=baseAt(r,i),met=r.bases?.[i]?.idMetodologia;
     if(!b||typeof met!=='string'||!met.trim()||met!==current.bases?.[i]?.idMetodologia)break;
     const time=yrmo(r.y,r.mes);if(sequence.length&&time!==sequence.at(-1).time-1)break;
     sequence.push({time,m:r.mes,y:r.y,num:b.num,den:b.den});
   }
   if(sequence.length<20)return null;
   sequence.reverse();
   const baseline=sequence.slice(0,20),total=baseline.reduce((a,r)=>a+r.den,0),p=baseline.reduce((a,r)=>a+r.num,0)/total;
   if(p<=0||p>=1||sequence.some(r=>r.den*p<5||r.den*(1-p)<5))return null;
   const points=sequence.map((r,i)=>{
     const sigma=3*Math.sqrt(p*(1-p)/r.den);
     return {...r,baseline:i<20,result:100*r.num/r.den,lower:100*Math.max(0,p-sigma),upper:100*Math.min(1,p+sigma)};
   });
   return {center:100*p,points};
 }
 function spcChart(data,target,sector){
   const w=760,h=207,L=44,R=735,top=15,b=174;
   const x=i=>L+i*(R-L)/(data.points.length-1), y=v=>b-(b-top)*v/100;
   const plot=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Carta p '+target+', '+sector+'. Valores e limites na tabela a seguir.'});
   for(const v of [0,25,50,75,100])plot.append(svg('line',{x1:L,x2:R,y1:y(v),y2:y(v),stroke:'#cfdeec'}),svg('text',{x:L-5,y:y(v)+4,'text-anchor':'end',fill:'#48576b'},v+'%'));
   const point=data.points[19];plot.append(svg('line',{x1:x(19),x2:x(19),y1:top,y2:b,stroke:'#a67845','stroke-dasharray':'3 4'}),svg('title',{},monthLabel(point.m,point.y)+' · fim da linha de base'));
   plot.append(svg('line',{x1:L,x2:R,y1:y(data.center),y2:y(data.center),stroke:'#475778','stroke-dasharray':'3 3'}));
   for(const [metric,color,dash] of [['lower','#8c531e','3 4'],['upper','#8c531e','3 4'],['result','#235f96','none']]){
     plot.append(svg('polyline',{points:data.points.map((p,i)=>x(i)+','+y(p[metric])).join(' '),stroke:color,'stroke-width':2,fill:'none','stroke-dasharray':dash}));
   }
   for(const [i,p] of data.points.entries()){
     const outside=!p.baseline&&(p.result<p.lower||p.result>p.upper),dot=svg('circle',{cx:x(i),cy:y(p.result),r:outside?5:3,fill:outside?'#86313b':'#235f96',stroke:'#fff'});dot.append(svg('title',{},monthLabel(p.m,p.y)+': '+pct(p.result)));plot.append(dot);
     if(i===0||i===data.points.length-1)plot.append(svg('text',{x:x(i),y:h-7,'text-anchor':i===0?'start':'end',fill:'#48576b'},months[p.m-1].slice(0,3)+'/'+p.y));
   }
   const frame=node('div',null,'scroll insights-pareto');frame.append(plot);return frame;
 }
 function trendAudit(host,y,names){
   const p=mountPanel(host,'Controle de processo e base pequena','A linha anual continua descritiva enquanto não houver base suficiente para uma carta de controle.',true);
   if(!names.length){p.append(node('p','Não há setor com auditoria neste recorte.','hint'));return;}
   const a=select(names.map(x=>[x,x]),id('setor')?.value||names[0],'Setor'),theme=select(topics.map((x,i)=>[i,x]),0,'Tema');
   const controls=node('div',null,'insights-controls'),out=node('div');controls.append(a.l,theme.l);p.append(controls,out);
   function draw(){
     const i=Number(theme.s.value),s=a.s.value,rows=auditRows.filter(x=>x.y===y&&x.setor===s).sort((a,b)=>a.mes-b.mes);
     const has=rows.filter(r=>baseAt(r,i)), small=has.filter(r=>baseAt(r,i).den<10);
     out.replaceChildren();
     if(small.length)out.append(node('p','Base pequena (menos de 10 itens) no gráfico de '+topics[i]+': '+small.map(r=>months[r.mes-1]+' ('+baseAt(r,i).den+')').join(', ')+'. O limiar é um aviso de leitura, não um teste de significância.','insights-warn'));
     else if(!has.length)out.append(node('p','Base item a item não informada; não é possível dizer se a amostra foi pequena.','hint'));
     const chart=spcProbe(y,s,i);
     if(!chart){out.append(node('p','Carta p indisponível: são necessários pelo menos 20 meses fechados consecutivos, numeradores/denominadores explícitos, mesma definição identificada e tamanho amostral compatível com os limites. Não há classificação estatística de melhora ou piora.','hint'));return;}
     out.append(node('p','Carta p; linha central ponderada pela base dos primeiros 20 meses. Limites de 3 desvios-padrão variam conforme o número de itens. Ponto fora do limite no acompanhamento pede verificação, não comprova causa.','hint'),spcChart(chart,topics[i],s),
       compactTable('Carta p · '+s,['Mês','Conformes / total','Resultado','Limite inferior','Linha central','Limite superior','Leitura'],chart.points.map(p=>[monthLabel(p.m,p.y),fmt(p.num)+'/'+fmt(p.den),pct(p.result),pct(p.lower),pct(chart.center),pct(p.upper),p.baseline?'Linha de base':p.result<p.lower||p.result>p.upper?'Fora do limite':'Dentro dos limites'])));
   }
   a.s.onchange=theme.s.onchange=draw;draw();
 }
  function smallMarks(y){
   const target=id('grafico');if(!target)return;
   for(const mark of target.querySelectorAll('[data-insights-small]'))mark.remove();
   const frames=[...target.querySelectorAll('.trend-stage')];
   for(const frame of frames){
     const plot=frame.querySelector('svg'),selected=id('setor')?.value,
       sector=selected||frame.closest('.sector-mini')?.querySelector('h3')?.textContent;
     if(!plot||!sector)continue;
     const indexCtl=id('controlesGrafico')?.querySelector('label:nth-child(2) select');
     const themes=selected?[0,1,2]:[Number(indexCtl?.value)||0];
     const rows=auditRows.filter(r=>r.y===y&&r.setor===sector),labels=[];
     for(const r of rows)for(const i of themes){
       const b=baseAt(r,i);if(b&&b.den<10)labels.push(months[r.mes-1]+', '+topics[i]+' ('+b.den+' itens)');
     }
     if(labels.length){
       const mark=node('p','Base pequena: '+[...new Set(labels)].join('; ')+'. Leia os percentuais junto da contagem.','insights-warn');
       mark.dataset.insightsSmall='1';frame.parentElement.insertBefore(mark,frame.nextSibling);
     }
   }
 }
 function auditView(){
   if(!auditHost)return;
   const opened=[...auditHost.querySelectorAll(':scope > details')].map(x=>x.open);
   auditHost.replaceChildren();const y=currentYear(),names=sectorNames(y);if(!Number.isInteger(y)||!names.length)return;
   comparison(auditHost,y,names);pareto(auditHost,y,names);trendAudit(auditHost,y,names);smallMarks(y);[...auditHost.children].forEach((x,i)=>{if(opened[i])x.open=true;});
 }
 function notifRate(rec,source,m){
   const total=(Array.isArray(rec?.resumo)?rec.resumo:[]).filter(x=>norm(x?.nome)==='qtd de notificacoes'||norm(x?.nome)==='total de notificacoes');
   const num=total.length===1&&count(total[0].valor)?total[0].valor:null,d=rec?.pacientesDia;
   const partial=rec?.parcial===true||source?.mesParcial===m;
   // Do not accept a bare number or approximate census. The source has to say
   // this is the denominator for the same hospital, year, month, scope and status.
   const valid=d&&typeof d==='object'&&count(d.valor)&&d.valor>0&&d.unidade===source?.unidade&&d.ano===source?.ano&&d.mes===m&&d.escopo==='hospital'&&d.unidadeMedida==='pacientes-dia'&&d.parcial===partial&&d.validado===true&&
     (!partial||(date(d.dataCorte)&&d.dataCorte===rec.dataCorte));
   return {num,den:valid?d.valor:null,rate:num!==null&&valid?1000*num/d.valor:null,partial};
 }
 function notifView(){
   if(!notifHost)return;notifHost.replaceChildren();
   if(!notif)return;
   const m=Number(id('notificacoesPeriodo')?.value)||0,rec=notif.periodos.find(r=>r?.mes===m);
   const a=notifRate(rec,notif,m);
   const p=mountPanel(notifHost,'Notificações por mil pacientes-dia','Unidade: Hospital Family (todos os setores) · '+(m?monthLabel(m,notif.ano):'Consolidado de '+notif.ano)+(a.partial?' · período parcial':'')+'.');
   p.append(node('p',a.num===null?'Contagem de notificações não informada.':'Contagem bruta: '+fmt(a.num)+' '+(a.num===1?'notificação.':'notificações.')));
   p.append(node('p',a.rate===null?'Taxa não calculada: faltam contagem ou pacientes-dia validados para o mesmo recorte e período.':'Taxa: '+fmt(a.rate)+' por mil pacientes-dia ('+fmt(a.num)+' notificações ÷ '+fmt(a.den)+' pacientes-dia × 1.000).',a.rate===null?'hint':'insights-rate'));
   p.append(node('p','Taxa de notificações não é, por si só, incidência de dano.','hint'));
 }
 let queued=false,previousAudit='',previousNotif='';
 function sync(){
   if(queued)return;queued=true;
   queueMicrotask(()=>{queued=false;
     const a=[id('ano')?.value,id('mes')?.value,id('setor')?.value].join('|'),n=id('notificacoesPeriodo')?.value;
     if(a!==previousAudit){previousAudit=a;auditView();}
     if(n!==previousNotif){previousNotif=n;notifView();}
   });
 }
 function dueView(){id('insightsDueBody')?.replaceChildren(waitList());}
 window.portalInsights=Object.freeze({
   audit(received,dates){
     audits=received instanceof Map?new Map(received):new Map();updates=dates instanceof Map?new Map(dates):new Map();auditRows=rootRows();homeView();auditView();
     requestAnimationFrame(maybeFavorite);
   },
   notificacoes(d){notif=d?.unidade==='Hospital Family'&&Number.isInteger(d.ano)&&Array.isArray(d.periodos)?d:null;notifView();},
   termometro(d){thermo=d?.unidade==='Hospital Family'?d:null;homeView();},
   actions(records){actionsReady=records!==null&&typeof records==='object';plans=new Map();if(actionsReady)Object.entries(records).forEach(([k,v])=>savePlan(k,v));dueView();},
   actionSaved(key,record){actionsReady=true;plans.delete(key);savePlan(key,record);dueView();},
   refresh:sync,
   reset(){audits=new Map();updates=new Map();notif=null;thermo=null;plans=new Map();auditRows=[];actionsReady=false;initialFavoriteUsed=false;compareKey='';homeView();auditView();notifView();}
 });
 window.addEventListener('portal-recorte',sync);
 id('controlesGrafico')?.addEventListener('change',()=>queueMicrotask(()=>smallMarks(currentYear())));
 for(const field of ['ano','mes','setor','notificacoesPeriodo'])id(field)?.addEventListener('change',sync);
 homeView();
})();
