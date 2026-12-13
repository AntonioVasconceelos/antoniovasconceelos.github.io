(() => {
 'use strict';
 const root=document.getElementById('g1Cases'), status=document.getElementById('g1CasesStatus');if(!root||!status)return;
 const el=(t,s,c)=>{const n=document.createElement(t);if(s)n.textContent=s;if(c)n.className=c;return n;};
 let payload=null;
 const safe=(v,max)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v)?v.trim():'';
 const textDate=s=>/^(?:\d{2}\/\d{2}\/20\d{2}|20\d{2}-\d{2}-\d{2})$/.test(s)?s:'';
 const dateFor=s=>/^20/.test(s)?s.split('-').reverse().join('/'):s;
 const getStatus=(v)=>safe(v,64)||'Não informado';
 function admit(p){
   if(typeof p==='string'&&p.length<150000)try{p=JSON.parse(p)}catch{return null;}
   if(p?.versao!==1||p.unidade!=='Hospital Family')return null;
   const raw=p.casos;
   const cases=Array.isArray(raw)?raw:(raw&&typeof raw==='object'?Object.keys(raw).filter(k=>/^\d{1,4}$/.test(k)).sort((a,b)=>Number(a)-Number(b)).map(k=>raw[k]):[]);
   if(cases.length>1000)return null;
   const seen=new Set(),rows=[];
   for(const c of cases){
     if(!c)continue;
     const n=safe(c?.atendimento,16);if(!/^\d{4,16}$/.test(n)||seen.has(n))continue;seen.add(n);
     const initial=safe(c.iniciais,20);
     rows.push({n,data:textDate(safe(c.data,10)),situacao:getStatus(c.situacao),iniciais:/^(?:[\p{L}][. ]?){1,8}$/u.test(initial)?initial:'',
       caso:safe(c.caso,1800),obito:{grupo:safe(c.obito?.grupo,100),registro:safe(c.obito?.registro,400),nota:safe(c.obito?.nota,500)},acoes:actionRows(c.acoes),plano:safe(c.plano,1400)});
   }
   return {rows,asOf:textDate(safe(p.consulta,10)),limit:safe(p.cobertura,150)};
 }
 function fold(title,value){
   const d=el('details',null,'g1-case-sub');d.append(el('summary',title),el('p',value||'Não verificado nesta extração.'));return d;
 }
 function actionRows(raw){
   const a=Array.isArray(raw)?raw:raw&&typeof raw==='object'?Object.values(raw):[];
   return a.slice(0,50).map(x=>({tipo:safe(x?.tipo,90),medida:safe(x?.medida,1800),setor:safe(x?.setor,180),fragilidade:safe(x?.fragilidade,600),prazo:safe(x?.prazo,24),envolvido:safe(x?.envolvido,200),responsavel:safe(x?.responsavel,200)})).filter(x=>x.tipo&&x.medida);
 }
 function item(c){
   const card=el('details',null,'g1-case panel'),sum=el('summary');
   sum.append(el('strong','Atendimento '+c.n),el('span',[c.iniciais?'Iniciais: '+c.iniciais:null,'Hospital Family',c.data?'Solicitado em '+dateFor(c.data):'Data da solicitação não informada'].filter(Boolean).join(' · ')));
   const body=el('div',null,'g1-case-detail');
   const relato=fold('Caso',c.caso);relato.open=true;body.append(relato);
   if(c.obito.registro){const n=el('div',null,'g1-death-note');n.append(el('strong','Condição registrada no desfecho'),el('p',c.obito.registro),el('p',c.obito.nota,'hint'));body.append(n);}
   if(c.acoes.length){
     const d=el('details',null,'g1-case-sub'),summary=el('summary','Plano de ação · '+c.acoes.length+' '+(c.acoes.length===1?'registro':'registros'));
     const list=el('ol',null,'g1-action-list');
     for(const a of c.acoes){
       const li=el('li',null,'g1-action');li.append(el('h4',a.tipo),el('p',a.medida));
       const fields=el('dl');
       for(const [label,value] of [['Setor',a.setor],['Fragilidade registrada',a.fragilidade],['Prazo no documento',a.prazo],['Colaborador indicado na medida',a.envolvido],['Responsável pela execução',a.responsavel]]){
         const pair=el('div');pair.append(el('dt',label),el('dd',value||'Não informado no documento'));fields.append(pair);
       }
       li.append(fields);list.append(li);
     }
     d.append(summary,el('p','Registros do formulário. A execução das medidas não foi verificada.','hint'),list);body.append(d);
   }else body.append(fold('Plano de ação',c.plano||'Plano formal não localizado nos documentos conferidos.'));
   card.append(sum,body);return card;
 }
 function overview(rows,jump){
   const box=el('div',null,'g1-overview'),chart=el('details',null,'g1-case-sub'),staff=el('details',null,'g1-case-sub');
   chart.append(el('summary','Óbitos · padrões nos relatórios'),el('p','Contagem por atendimento nos 11 casos revisados. Mostra condições descritas no desfecho, não a causa básica certificada. Não é taxa de incidência. Clique em uma barra para filtrar a lista.','hint'));
   const buckets=new Map();for(const c of rows){const k=c.obito.grupo||'Sem registro revisado';if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(c.n);}
   const chartRows=el('ul',null,'g1-bars'),max=Math.max(1,...Array.from(buckets.values(),a=>a.length));
   for(const [name,ids] of [...buckets].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'pt-BR'))){
     const li=el('li'),b=el('button',name+' · '+ids.length,'g1-bar-btn');b.type='button';b.onclick=()=>jump(ids,name);const m=el('meter');m.min=0;m.max=max;m.value=ids.length;m.setAttribute('aria-hidden','true');li.append(b,m);chartRows.append(li);
   }
   chart.append(chartRows);
   staff.append(el('summary','Colaboradores indicados nos planos'),el('p','Cruza os nomes do campo de colaborador por atendimento. Não conta responsáveis pela execução, equipes sem nome ou múltiplas medidas como casos diferentes. Menções repetidas não comprovam reincidência, culpa ou nexo com o óbito.','hint'));
   const groups=new Map();for(const c of rows)for(const a of c.acoes){
     const n=a.envolvido;if(!n||/^(?:equipe|n\/a|na\b)/i.test(n))continue;
     const key=n.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
     if(!groups.has(key))groups.set(key,{n,ids:new Set(),actions:0});
     const g=groups.get(key);g.ids.add(c.n);g.actions++;
   }
   const search=el('input');search.type='search';search.placeholder='Buscar colaborador';const label=el('label','Buscar colaborador');label.append(search);
   const items=el('ul',null,'g1-staff');const people=[...groups.values()].sort((a,b)=>b.ids.size-a.ids.size||a.n.localeCompare(b.n,'pt-BR'));
   function draw(){items.replaceChildren();const norm=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR');for(const g of people.filter(g=>norm(g.n).includes(norm(search.value.trim())))){const li=el('li');const b=el('button',g.n+' · '+g.ids.size+' '+(g.ids.size===1?'atendimento':'atendimentos')+' · '+g.actions+' '+(g.actions===1?'medida':'medidas'));b.type='button';b.onclick=()=>jump([...g.ids],g.n);li.append(b);items.append(li);}if(!items.children.length)items.append(el('li','Nenhum colaborador nominal nesse recorte.'));}
   search.oninput=draw;draw();staff.append(label,items);box.append(chart,staff);return box;
 }
 function render(){
   root.replaceChildren();
   if(!payload?.rows.length){status.textContent='Ainda não há casos verificados disponíveis nesta seção.';return;}
   const {rows,asOf,limit}=payload;
   status.textContent=rows.length+' '+(rows.length===1?'registro listado':'registros listados')+(asOf?' · Consulta: '+dateFor(asOf):'')+(rows.some(x=>x.caso)?' · '+rows.filter(x=>x.caso).length+' com resumo.':' · Nenhum resumo retornado nesta sessão.')+(limit&&!rows.some(x=>x.caso)?' · '+limit:'');
   const label=el('label','Filtrar por situação'),filter=el('select');label.append(filter);
   const all=el('option','Todas as situações');all.value='';filter.append(all);
   for(const v of [...new Set(rows.map(c=>c.situacao))].sort((a,b)=>a.localeCompare(b,'pt-BR'))){const o=el('option',v);o.value=v;filter.append(o);}
   const list=el('div',null,'g1-case-list'),clear=el('button','Limpar recorte');clear.type='button';clear.hidden=true;const note=el('p',null,'hint');note.setAttribute('role','status');let subset=null;
   function view(){const listRows=rows.filter(x=>(!filter.value||x.situacao===filter.value)&&(!subset||subset.has(x.n)));list.replaceChildren(...listRows.map(item));}
   function jump(ids,caption){subset=new Set(ids);filter.value='';note.textContent='Recorte: '+caption+' · '+ids.length+' '+(ids.length===1?'atendimento':'atendimentos');clear.hidden=false;view();clear.focus();}
   clear.onclick=()=>{subset=null;note.textContent='';clear.hidden=true;view();filter.focus();};filter.onchange=view;root.append(overview(rows,jump),label,note,clear,list);view();
 }
 window.portalGestaoCasos=Object.freeze({show(x){payload=admit(x);render();},reset(){payload=null;root.replaceChildren();status.textContent='Ainda não há casos verificados disponíveis nesta seção.';}});
})();
