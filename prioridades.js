/* Summary reads the same authenticated data as the modules, without new requests. */
(() => {
 'use strict';
 const host=document.getElementById('prioridadesCards');if(!host)return;
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const format=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
 const configs={
   audit:{title:'Indicadores abaixo da meta',link:'#dashboard',button:'Abrir auditoria'},
   metas:{title:'Resultados abaixo da meta por setor',link:'#metas',button:'Abrir metas do mês'},
   notif:{title:'Notificações fora do prazo',link:'#notificacoes',button:'Abrir prazos'},
   com:{title:'Comissões sem ata registrada',link:'#comissoes',button:'Abrir atas do mês'}
 };
 const make=(tag,text,css)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(css)n.className=css;return n;};
 function date(s){
   if(typeof s!=='string')return null;
   if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s.split('-').map(Number);
   if(/^\d{2}\/\d{2}\/\d{4}$/.test(s))return s.split('/').reverse().map(Number);
   return null;
 }
 function closed(year,m,source){
   const now=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
   const get=k=>Number(now.find(x=>x.type===k)?.value);
   const after=([y,mo])=>y>year||(y===year&&mo>m);
   return after([get('year'),get('month')])&&(!source||after(source));
 }
 function latest(items,year,source){return [...items].filter(m=>Number.isInteger(m)&&m>=1&&m<=12&&closed(year,m,source)).sort((a,b)=>b-a)[0];}
 function caption(m,y){return months[m-1]+' de '+y+' · mês fechado';}
 function formatDate(s){const d=date(s);return d?d.reverse().map((n,i)=>String(n).padStart(i===2?4:2,'0')).join('/'):null;}
 const records={};let followups=null;
 const known=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100;
 function start(m,y,source){return [caption(m,y),formatDate(source)?'BI: '+formatDate(source):null].filter(Boolean).join(' · ');}
 function apply(key,v){
   const set=(id,value)=>{const ctl=document.getElementById(id);if(!ctl)return;ctl.value=String(value);ctl.dispatchEvent(new Event('change',{bubbles:true}));};
   if(key==='audit'){set('ano',v.year);set('setor','');set('mes',v.month);}
   if(key==='metas'){set('metasSetor','');set('metasPeriodo',v.month);}
   if(key==='notif')window.portalNotificacoes?.open(v.month);
   if(key==='com')window.portalComissoes?.openMonth(v.month-1);
   const target=key==='metas'?document.querySelector('.metas-sector-kpis'):key==='notif'?document.querySelector('#notificacoes .notifications-deadline'):key==='com'?document.getElementById('comDetalhes'):document.getElementById('critica');
   (target||document.querySelector(configs[key].link+' h1'))?.scrollIntoView({block:'start'});
   if(target){target.tabIndex=-1;target.focus({preventScroll:true});}
 }
 function render(){
   const cards=Object.entries(configs).map(([key,info])=>{
     const rec=records[key],card=make('article',null,'priority-card'+(rec?.attention?' priority-attention':''));card.dataset.priority=key;
     card.append(make('h2',info.title),make('p',rec?.period||'Último mês fechado com dados','priority-period'));
     card.append(make('strong',rec?.value||(rec?'Sem dado':'Carregando…'),'priority-value'));
     if(rec?.context)card.append(make('p',rec.context,'sub'));
     if(rec?.month){
       const a=make('a',info.button,'priority-link');a.href=info.link;
       a.onclick=ev=>{if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();if(location.hash!==info.link){location.hash=info.link;window.addEventListener('hashchange',()=>apply(key,rec),{once:true});}else apply(key,rec);};
       card.append(a);
     }
     return card;
   });
   const follow=make('section',null,'priority-block');follow.append(make('h2','Reavaliações de protocolos'));
   const now=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
   const today=['year','month','day'].map(k=>now.find(x=>x.type===k)?.value).join('-');
   const due=followups?.filter(x=>x.when<=today).sort((a,b)=>a.when.localeCompare(b.when));
   if(due?.length){
     const list=make('ul');
     for(const x of due.slice(0,5)){
       const item=make('li'),a=make('a',x.label+' · '+months[x.month-1]+' · '+formatDate(x.when),'priority-link');a.href='#protocolos';
       a.onclick=ev=>{if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();location.hash='#protocolos';window.portalProtocolos?.openFollow(x.id);};
       item.append(a);list.append(item);
     }
     follow.append(make('p',due.length+' com data prevista até hoje, sem decisão registrada.','sub'),list);
     if(due.length>5){const all=make('a','Ver Protocolos clínicos','priority-link');all.href='#protocolos';follow.append(all);}
   }else follow.append(make('p',followups?'Nenhuma reavaliação vence até hoje entre as ações com data registrada.':'Reavaliações ainda não disponíveis nesta sessão.','sub'));
   const coverage=make('section',null,'priority-block');coverage.append(make('h2','Cobertura dos dados'));
   const notices=Object.entries(records).flatMap(([k,r])=>[r.partial,r.issue].filter(Boolean).map(x=>[configs[k].title,x]));
   if(notices.length){const list=make('ul');for(const [what,x] of notices){const li=make('li'),a=make('a',what);a.href=Object.values(configs).find(c=>c.title===what).link;li.append(a,document.createTextNode(': '+x));list.append(li);}coverage.append(list);}
   else coverage.append(make('p','Nenhuma ressalva carregada nesta sessão. Cada aba informa o período e a fonte.','sub'));
   const grid=make('div',null,'priority-grid');grid.append(...cards);
   host.replaceChildren(grid,follow,coverage);
 }
 function unavailable(key){records[key]={context:'Não há um mês fechado com resultado disponível.',issue:'Sem mês fechado com resultado disponível.'};render();}
 function audit(d,source){
   if(!d?.rows?.length)return unavailable('audit');
   const has=r=>r.percentuais?.some(known);
   const m=latest(d.rows.filter(has).map(r=>r.mes),d.ano,date(source));
   if(!m)return unavailable('audit');
   const vals=d.rows.filter(r=>r.mes===m).flatMap(r=>r.percentuais.filter(known));
   const below=vals.filter(x=>x<80).length;
   const later=Math.max(...d.rows.filter(has).map(r=>r.mes));
   records.audit={month:m,year:d.ano,period:start(m,d.ano,source),value:below+' de '+vals.length,attention:below>0,
     context:below===1?'Resultado por setor e indicador abaixo de 80%.':'Resultados por setor e indicador abaixo de 80%.',
     partial:later>m?months[later-1]+' não entrou no total do mês fechado.':null};render();
 }
 function metas(d){
   if(!Array.isArray(d?.setores?.periodos))return unavailable('metas');
   const assessed=r=>r?.resultados?.flatMap(x=>Object.entries(x?.percentuais??{}).filter(([k,v])=>k!=='geral'&&known(v)).map(([,v])=>v))??[];
   const used=d.setores.periodos.filter(r=>r?.mes>0&&assessed(r).length);
   const m=latest(used.map(r=>r.mes),d.ano,null);
   if(!m)return unavailable('metas');
   const vals=assessed(used.find(r=>r.mes===m)),n=vals.filter(v=>v<80).length;
   const missing=Array.from({length:12},(_,i)=>i+1).filter(i=>closed(d.ano,i,null)&&!used.some(r=>r.mes===i));
   records.metas={month:m,year:d.ano,period:caption(m,d.ano),value:n+' de '+vals.length,attention:n>0,context:'Resultados de metas específicas por setor, abaixo de 80%.',
      issue:missing.length?'Sem percentuais por setor em '+missing.map(i=>months[i-1].toLowerCase()).join(', ')+'.':null};
   render();
 }
 function notif(d){
   if(!d?.periodos?.length)return unavailable('notif');
   const rows=d.periodos.filter(p=>p.mes!==d.mesParcial&&known(p.prazosAnalise?.fora));
   const m=latest(rows.map(p=>p.mes),d.ano,date(d.fonteAtualizadaEm));
   if(!m)return unavailable('notif');
   const v=rows.find(x=>x.mes===m).prazosAnalise.fora;
   records.notif={month:m,year:d.ano,period:start(m,d.ano,d.fonteAtualizadaEm),value:format.format(v)+'%',attention:v>0,
     context:'Entre as notificações em análise no período.',
     partial:d.mesParcial?months[d.mesParcial-1]+' é parcial e não entra no total.':null};render();
 }
 function com(d){
   if(!d?.comissoes?.length||!Array.isArray(d.meses))return unavailable('com');
   const valid=m=>d.comissoes.some(x=>['S','N'].includes(x.status?.[m-1]));
   const m=latest(d.meses.filter(p=>!p.parcial&&valid(p.mes)).map(x=>x.mes),d.ano,date(d.atualizado));
   if(!m)return unavailable('com');
   const values=d.comissoes.map(x=>x.status?.[m-1]), n=values.filter(x=>x==='N').length, assessed=values.filter(x=>x==='S'||x==='N').length;
   const p=d.meses.find(x=>x.parcial);
   records.com={month:m,year:d.ano,period:start(m,d.ano,d.atualizado),value:n+' de '+assessed,attention:n>0,
     context:'Comissões com situação conhecida no BI.'+(assessed!==values.length?' '+(values.length-assessed)+' sem informação.':''),
     partial:p?months[p.mes-1]+' é parcial e não entra no total.':null};render();
 }
 window.portalPrioridades=Object.freeze({audit,metas,notif,com,unavailable,follow(rows){followups=rows;render();},reset(){followups=null;for(const k of Object.keys(records))delete records[k];render();}});
 render();
})();
