/* A private meeting snapshot assembled entirely from already-authorized data. */
(() => {
 'use strict';
 const host=document.getElementById('reuniaoAtalho');if(!host)return;
 const e=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 const short=(v,max=120)=>typeof v==='string'?v.trim().replace(/\s+/g,' ').slice(0,max):'';
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const metrics=['Tópicos gerais','Carro de parada','Cultura de segurança'];
 const goals={m1:'Meta 01 · Identificação',m2:'Meta 02 · Comunicação segura',m3:'Meta 03 · Segurança medicamentosa',m4:'Meta 04 · Cirurgia segura',m6:'Meta 06 · Quedas',m7:'Meta 07 · Lesão por pressão'};
 const protoNames={sepse:'Sepse',hpp:'HPP',dor:'Dor torácica',tev:'TEV'};
 const typeNames={lactato:'Lactato',hemo:'Hemocultura',atb:'Antimicrobiano',fluxo:'Fluxo de notificações',ecg:'ECG',laudo:'Laudo',tele:'TeleCardio',conforme:'Conformidade'};
 const nums=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}),dateParts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
 const MAX_GAPS=5,MAX_ACTIONS=4,GOAL=80;
 const score=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100;
 const exactDate=x=>typeof x==='string'&&/^20\d{2}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const dateBR=x=>exactDate(x)?x.split('-').reverse().join('/'):'';
 const now=()=>Object.fromEntries(dateParts.formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]));
 const keyRE=/^(sepse-(0[1-9]|1[0-2])-(lactato|hemo|atb)|hpp-(0[1-9]|1[0-2])-fluxo|dor-(0[1-9]|1[0-2])-(ecg|laudo|tele)|tev-(0[1-9]|1[0-2])-conforme)$/;
 let auditByYear=new Map(),auditDates=new Map(),safety=null,follow=null,prev=null,printing=false;
 const launcher=e('button','Modo reunião','primary');launcher.type='button';launcher.onclick=()=>open();host.replaceChildren(launcher,e('span','Resumo mensal para imprimir ou salvar em PDF.','hint'));
 const overlay=e('dialog',null,'reuniao-dialog noprint');overlay.setAttribute('aria-labelledby','reuniaoTitulo');
 const heading=e('h2','Modo reunião');heading.id='reuniaoTitulo';heading.tabIndex=-1;
 const close=e('button','Fechar');close.type='button';close.onclick=()=>overlay.close();
 const top=e('div',null,'reuniao-head');top.append(heading,close);
 const form=e('div',null,'reuniao-controls');
 const yr=e('select'),mo=e('select');yr.id='reuniaoAno';mo.id='reuniaoMes';
 const yearLabel=e('label','Ano '),monthLabel=e('label','Mês ');yearLabel.append(yr);monthLabel.append(mo);form.append(yearLabel,monthLabel);
 for(const [i,m] of months.entries()){const o=e('option',m);o.value=String(i+1);mo.append(o);}
 const printBtn=e('button','Imprimir / salvar em PDF','primary');printBtn.type='button';printBtn.onclick=print;form.append(printBtn);
 const note=e('p','Documento interno. Revise o recorte antes de salvar ou compartilhar.','hint');
 const screen=e('div');
 const page=e('div');page.id='reuniaoImpressao';page.setAttribute('aria-hidden','true');
 overlay.append(top,form,note,screen);document.body.append(overlay,page);
 yr.onchange=()=>{mo.value=String(defaultMonth(+yr.value));update();};
 mo.onchange=update;
 overlay.addEventListener('close',()=>{screen.replaceChildren();if(!printing)page.replaceChildren();if(prev?.isConnected&&!document.body.classList.contains('locked'))prev.focus({preventScroll:true});prev=null;});
 window.addEventListener('afterprint',restorePrint);
 function restorePrint(){printing=false;document.body.classList.remove('reuniao-imprimindo');page.replaceChildren();}
 function print(){
   if(!overlay.open||document.body.classList.contains('locked'))return;
   page.replaceChildren(sheet(+yr.value,+mo.value));printing=true;document.body.classList.add('reuniao-imprimindo');
   try{window.print();}catch{restorePrint();}
 }
 function optionYears(preferred){
   const years=[...new Set([...auditByYear.keys(),...(safety||follow?[2026]:[])])].filter(y=>Number.isInteger(y)&&y>=2000&&y<=2100).sort((a,b)=>b-a);
   if(!years.length)years.push(now().year);
   const current=years.includes(preferred)?preferred:years[0];
   yr.replaceChildren(...years.map(y=>{const o=e('option',String(y));o.value=String(y);return o;}));yr.value=String(current);
   return current;
 }
 function periods(year){
   const out=new Set();
   for(const x of auditByYear.get(year)?.rows??[])if(x?.percentuais?.some(score)&&x.mes>=1&&x.mes<=12)out.add(x.mes);
   if(year===2026){
     for(const x of safety?.setores?.periodos??[])if(x.mes>=1&&x.mes<=12&&x.resultados?.some(r=>Object.keys(goals).some(k=>score(r?.percentuais?.[k]))))out.add(x.mes);
     for(const id of follow?.keys()??[])out.add(Number(id.split('-')[1]));
   }return [...out];
 }
 function defaultMonth(year){
   const p=periods(year),n=now();
   const closed=p.filter(m=>year<n.year||(year===n.year&&m<n.month));
   return closed.length?Math.max(...closed):p.length?Math.max(...p):Math.max(1,n.month-1);
 }
 function open(preferred){
   if(document.body.classList.contains('locked')||typeof overlay.showModal!=='function')return false;
   const shared=preferred||window.portalRecorte?.context?.();
   const year=optionYears(Number(shared?.y)||Number(yr.value));
   mo.value=String(shared?.y===year&&Number.isInteger(shared?.m)&&shared.m>=1&&shared.m<=12?shared.m:defaultMonth(year));
   update();if(!overlay.open){prev=document.activeElement;overlay.showModal();overlay.scrollTop=0;heading.focus({preventScroll:true});}
   return true;
 }
 function addResults(out,sector,tests,src){
   sector=short(sector,75);if(!sector)return;
   for(const [indicator,value] of tests){
     if(!score(value))continue;
     out.base++;
     if(value<GOAL)out.gaps.push({sector,indicator,value,src});
   }
 }
 function collect(year,month){
   const audit={base:0,gaps:[]},metas={base:0,gaps:[]};
   const src=auditByYear.get(year);
   for(const row of src?.rows??[])if(row?.mes===month&&Array.isArray(row.percentuais))addResults(audit,row.setor,metrics.map((n,i)=>[n,row.percentuais[i]]),'Auditoria');
   if(year===2026)for(const row of safety?.setores?.periodos?.find(p=>p.mes===month)?.resultados??[]){
     addResults(metas,row?.setor,Object.entries(goals).map(([k,n])=>[n,row?.percentuais?.[k]]),'Metas');
   }
   const gaps=[...audit.gaps,...metas.gaps].sort((a,b)=>a.value-b.value||a.src.localeCompare(b.src,'pt-BR')||a.sector.localeCompare(b.sector,'pt-BR')||a.indicator.localeCompare(b.indicator,'pt-BR'));
   const saved=year===2026&&follow?[...follow].flatMap(([id,v])=>{
     const [k,m,type]=id.split('-');if(Number(m)!==month||v?.decisao==='encerrar')return [];
     const owner=short(v?.responsavel,100),due=exactDate(v?.prazo)?v.prazo:'';
     if(!owner&&!due)return [];
     return [{label:protoNames[k]+' · '+typeNames[type],owner,due}];
   }).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||a.label.localeCompare(b.label,'pt-BR')):[];
   const cut=auditDates.get(year),n=now();
   const partial=year>n.year||(year===n.year&&month>=n.month);
   const auditCut=exactDate(cut)&&Number(cut.slice(0,4))===year&&Number(cut.slice(5,7))===month;
   return {audit,metas,gaps,saved,cut,partial,auditCut,followReady:year===2026&&follow!==null};
 }
 function table(headers,rows,cls){
   const t=e('table',null,cls),h=e('thead'),hr=e('tr'),b=e('tbody');
   for(const name of headers){const th=e('th',name);th.scope='col';hr.append(th);}h.append(hr);t.append(h);
   for(const values of rows){const tr=e('tr');for(const cell of values)tr.append(e('td',cell));b.append(tr);}t.append(b);return t;
 }
 function sheet(y,m){
   const record=collect(y,m),out=e('article',null,'reuniao-sheet');
   out.append(e('p','Hospital Family · Qualidade e Segurança','reuniao-kicker'),e('h3','Resumo para reunião'),e('p',months[m-1]+' de '+y+' · Hospital inteiro','reuniao-scope'));
   if(record.partial||record.auditCut)out.append(e('p',record.partial?'Mês em aberto ou ainda não encerrado. Não comparar como mês fechado.':'A carga da Auditoria é do próprio mês. A cobertura pode ser parcial.','reuniao-alert'));
   const source=(data,title)=>title+': '+(data.base?nums.format(data.gaps.length)+' de '+nums.format(data.base)+' abaixo de 80%':'sem percentuais no recorte');
   out.append(e('p',source(record.audit,'Auditoria')+' · '+source(record.metas,'Metas por setor'),'reuniao-coverage'));
   out.append(e('h4','Desvios prioritários'));
   if(record.gaps.length){
     out.append(table(['Seção e indicador','Setor','Resultado','Abaixo da referência'],record.gaps.slice(0,MAX_GAPS).map(x=>[x.src+' · '+x.indicator,x.sector,nums.format(x.value)+'%',nums.format(80-x.value)+' p.p.']),'reuniao-gap-table'));
     if(record.gaps.length>MAX_GAPS)out.append(e('p','Mostrando '+MAX_GAPS+' de '+record.gaps.length+' resultados; veja os demais nas abas de origem.','hint'));
   }else out.append(e('p',record.audit.base||record.metas.base?'Nenhum desvio entre os resultados disponíveis.':'Sem resultados suficientes para listar desvios neste mês.','hint'));
   out.append(e('h4','Acompanhamentos com confirmação registrada'));
   if(record.saved.length){
     out.append(table(['Ação de protocolo','Responsável confirmado','Prazo combinado'],record.saved.slice(0,MAX_ACTIONS).map(x=>[x.label,x.owner||'Não confirmado',dateBR(x.due)||'Não informado']),'reuniao-actions-table'));
     if(record.saved.length>MAX_ACTIONS)out.append(e('p','Mostrando '+MAX_ACTIONS+' de '+record.saved.length+' registros, em ordem de prazo.','hint'));
   }else out.append(e('p',record.followReady?'Nenhum responsável ou prazo confirmado no acompanhamento de protocolos deste mês.':'Confirmações de responsáveis e prazos não disponíveis para este recorte.','hint'));
   out.append(e('p','Ordenação dos desvios: distância da referência de 80%, não gravidade clínica. Em Metas, apenas indicadores específicos com percentual por setor. Não são usados responsáveis ou prazos sugeridos no 5W2H.'+(dateBR(record.cut)?' Atualização da fonte Auditoria: '+dateBR(record.cut)+'.':''),'reuniao-foot'));
   return out;
 }
 function update(){if(+mo.value<1||+mo.value>12)return;screen.replaceChildren(sheet(+yr.value,+mo.value));}
 function refresh(){if(overlay.open){optionYears(+yr.value);update();}}
 function modelFollow(id,v){
   if(!keyRE.test(id)||!v||typeof v!=='object')return null;
   return {responsavel:short(v.responsavel,100),prazo:exactDate(v.prazo)?v.prazo:'',decisao:short(v.decisao,12)};
 }
 window.portalReuniao=Object.freeze({
   open,
   audit(values,dates){auditByYear=values instanceof Map?new Map(values):new Map();auditDates=dates instanceof Map?new Map(dates):new Map();refresh();},
   metas(d){safety=d?.ano===2026&&d.unidade==='Hospital Family'?d:null;refresh();},
   protocols(d){follow=d&&typeof d==='object'?new Map(Object.entries(d).flatMap(([k,v])=>{const p=modelFollow(k,v);return p?[[k,p]]:[];})):null;refresh();},
   follow(id,v){const p=modelFollow(id,v);if(!p)return;if(!follow)follow=new Map();follow.set(id,p);refresh();},
   reset(){auditByYear.clear();auditDates.clear();safety=null;follow=null;if(overlay.open)overlay.close();screen.replaceChildren();restorePrint();}
 });
})();
