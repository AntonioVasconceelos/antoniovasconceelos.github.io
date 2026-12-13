/* Summaries derived solely from the already authenticated report payloads. */
(() => {
 'use strict';
 const host=document.getElementById('fontesPainel');if(!host)return;
 const specs={
  audit:['Auditoria dos setores','#dashboard','Base: o BI traz a quantidade de auditorias, não o total de itens por tópico.'],
  metas:['Metas de Segurança','#metas','Base: a quantidade de auditorias não é o denominador de cada meta.'],
  notif:['Notificações','#notificacoes','Base dos prazos: notificações em análise. A contagem usada no percentual não consta na extração.'],
  com:['Comissões obrigatórias','#comissoes','Base: comissões com situação conhecida; sem informação não equivale a sem ata.'],
  proto:['Protocolos clínicos','#protocolos','Base: confirme o denominador de cada indicador no detalhe; não há uma base única.'],
  idoso:['Seu Amigo do Idoso','#idoso','Base: formulários e respostas por item são medidas diferentes.'],
  termo:['Termômetro de Segurança','#termometro','Base: meta geral da pesquisa. As contagens por área não são taxas de adesão.']
 };
 const months=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
 const labels={sepse:'Sepse',hpp:'HPP',dor:'Dor torácica',tev:'TEV'};
 const by=(tag,text,css)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(css)x.className=css;return x;};
 const nowParts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit'}).formatToParts(new Date());
 const now=Object.fromEntries(nowParts.map(({type,value})=>[type,Number(value)]));
 const numeric=x=>typeof x==='number'&&Number.isFinite(x);
 function iso(x){
   if(typeof x!=='string')return null;
   const ymd=/^\d{4}-\d{2}-\d{2}$/.test(x)?x:/^\d{2}\/\d{2}\/\d{4}$/.test(x)?x.split('/').reverse().join('-'):'';
   if(!ymd)return null;
   const d=new Date(ymd+'T00:00:00Z');
   return Number.isFinite(+d)&&d.toISOString().slice(0,10)===ymd?ymd:null;
 }
 const formatted=x=>iso(x)?.split('-').reverse().join('/');
 const period=(m,y)=>months[m-1]+'/'+y;
 function calendarClosed(y,m){return y<now.year||(y===now.year&&m<now.month);}
 function summarize(items,y,source,asOfIsCutoff=false){
   const cutoff=asOfIsCutoff?iso(source):null,cutYear=Number(cutoff?.slice(0,4)),cutMonth=Number(cutoff?.slice(5,7));
   const valid=items.filter(x=>Number.isInteger(x.m)&&x.m>=1&&x.m<=12);
   const isClosed=x=>!x.partial&&calendarClosed(y,x.m)&&(!cutoff||cutYear>y||(cutYear===y&&cutMonth>x.m));
   const closed=[...new Set(valid.filter(isClosed).map(x=>x.m))].sort((a,b)=>a-b);
   const partial=[...new Set(valid.filter(x=>!isClosed(x)).map(x=>x.m))].sort((a,b)=>a-b);
   const missing=months.map((_,i)=>i+1).filter(m=>calendarClosed(y,m)&&(!cutoff||cutYear>y||(cutYear===y&&cutMonth>m))&&!valid.some(x=>x.m===m));
   return {closed,partial,missing,y};
 }
 function scope(sum){
   return [sum.closed.length?'Último mês fechado com dado: '+period(sum.closed.at(-1),sum.y)+'.':'Nenhum mês fechado com dado neste recorte.',
     sum.partial.length?'Parcial ou em aberto: '+sum.partial.map(m=>period(m,sum.y)).join(', ')+'.':'',
     sum.missing.length?'Meses fechados sem registro nesta carga: '+sum.missing.map(m=>months[m-1]).join(', ')+'.':''].filter(Boolean);
 }
 const states={};
 const methods={
  audit:(d,date)=>{
    if(!Array.isArray(d?.rows)||!Number.isInteger(d.ano))return null;
    const rs=d.rows.filter(x=>x?.auditorias>0);
    return {date,kind:'Atualização da fonte',lines:[...scope(summarize(rs.map(x=>({m:x.mes})),d.ano,date,true)),rs.length+' combinações mês × setor com auditoria nesta carga.']};
  },
  metas:d=>{
    if(!Array.isArray(d?.periodos)||d.ano!==2026)return null;
    const rs=d.periodos.filter(x=>!x?.semDado&&(x?.auditorias>0||Object.values(x?.percentuais??{}).some(numeric)));
    return {date:d.ultimoRegistro,kind:'Último registro informado',lines:scope(summarize(rs.map(x=>({m:x.mes,partial:x.parcial===true})),d.ano,null))};
  },
  notif:d=>{
    if(!Array.isArray(d?.periodos)||d.ano!==2026)return null;
    const has=x=>Array.isArray(x?.resumo)&&x.resumo.some(n=>numeric(n?.valor));
    const rs=d.periodos.filter(has);
    return {date:d.fonteAtualizadaEm,kind:'Atualização da fonte',lines:scope(summarize(rs.map(x=>({m:x.mes,partial:x.mes===d.mesParcial||x.parcial===true})),d.ano,d.fonteAtualizadaEm,true))};
  },
  com:d=>{
    if(!Array.isArray(d?.comissoes)||!Array.isArray(d?.meses))return null;
    const rs=d.meses.filter(x=>d.comissoes.some(c=>['S','N'].includes(c?.status?.[x.mes-1])));
    return {date:d.atualizado,kind:'Atualização da fonte',lines:[...scope(summarize(rs.map(x=>({m:x.mes,partial:x.parcial===true})),2026,d.atualizado,true)),'Mudança de critério em setembro: mês de referência, em vez de mês da reunião.']};
  },
  proto:d=>{
    if(!d?.protocolos||d.ano!==2026)return null;
    const included=Object.entries(labels).flatMap(([k,name])=>{
      const p=d.protocolos[k];if(!Array.isArray(p?.periodos))return [];
      const has=x=>x&&x.mes>0&&!x.semDado&&x.grupos?.some(g=>g.linhas?.some(n=>numeric(n?.valor)));
      const rows=p.periodos.filter(has).map(x=>({m:x.mes,partial:x.parcial===true}));
      const c=summarize(rows,d.ano,null);
      const missing=c.missing.length?' · sem registro: '+c.missing.map(m=>months[m-1]).join(', '):'';
      return [name+': '+(c.closed.length?period(c.closed.at(-1),d.ano)+' (último fechado com dado)':'sem mês fechado com dado')+(c.partial.length?' · parcial/em aberto: '+c.partial.map(m=>period(m,d.ano)).join(', '):'')+missing+'.'];
    });
    return included.length?{date:d.fonteAtualizadaEm,kind:'Atualização da fonte',lines:included}:null;
  },
  idoso:d=>d?.referencia?{date:d.fonteAtualizadaEm,kind:'Atualização da fonte',lines:['Resultado consolidado da avaliação. A extração não oferece série mensal.','Referência: '+String(d.referencia).slice(0,220)]}:null,
  termo:d=>d&&d.ano===2026?{date:d.fonteAtualizadaEm,kind:'Data de referência',lines:['Uma campanha de adesão, sem série mensal comparável.']}:null
 };
 function render(){
   const grid=by('div',null,'fontes-grid');
   for(const [key,[label,link,method]] of Object.entries(specs)){
     const card=by('article',null,'fontes-card'),d=states[key],a=by('a',label);a.href=link;
     const name=by('h3');name.append(a);card.append(name);
     if(d){
       const u=formatted(d.date);card.append(by('p',u?d.kind+': '+u+'.':'Data da atualização não disponível em campo estruturado.','fontes-date'));
       const ul=by('ul');for(const line of d.lines){const li=by('li',line);if(line.startsWith('Parcial')||line.includes('parcial/em aberto'))li.classList.add('fontes-parcial');ul.append(li);}card.append(ul,by('p',method,'hint'));
     }else card.append(by('p',Object.hasOwn(states,key)?'Fonte sem dados verificáveis nesta sessão.':'Aguardando a carga desta fonte.','hint'));
     grid.append(card);
   }
   host.replaceChildren(grid);
 }
 window.portalFontes=Object.freeze({
   show(key,...args){if(!Object.hasOwn(methods,key))return;try{states[key]=methods[key](...args);}catch{states[key]=null;}if(states[key])window.portalTools?.ok(key);else window.portalTools?.issue(key,'source');render();},
   error(key,reason){if(Object.hasOwn(methods,key)){states[key]=null;window.portalTools?.issue(key,reason||'source');render();}},
   reset(){for(const k of Object.keys(states))delete states[k];render();}
 });
 render();
})();
