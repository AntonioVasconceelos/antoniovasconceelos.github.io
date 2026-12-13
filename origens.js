/* Guides use no private URLs. The authenticated loader supplies the optional link map in memory. */
(() => {
 'use strict';
 const host=document.getElementById('origensPai');if(!host)return;
 const make=(t,text,c)=>{const e=document.createElement(t);if(text!=null)e.textContent=text;if(c)e.className=c;return e;};
 const guid='[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
 const guidRE=new RegExp('^'+guid+'$','i');
 const reportPath=new RegExp('^/groups/(?:me|'+guid+')/reports/'+guid+'(?:/[a-z0-9]{1,80})?/?$','i');
 const modules=[
   {name:'Auditoria dos setores',report:'Centro Integrado de Práticas Assistenciais e Segurança do Paciente',steps:['No menu do relatório, abra Auditoria de Setores Assistenciais.','Selecione São Paulo (SP), Hospital Family e o ano e mês que você quer conferir.'],links:[['audit','Abrir relatório da Auditoria']]},
   {name:'Metas de Segurança',report:'Dashboard de Qualidade Assistencial',steps:['Abra RESUMO - META SEGURANÇA NOVO.','Selecione Hospital Family e Ano 2026. Confira o mês e o setor na matriz quando houver uma seleção por setor.'],links:[['metas','Abrir página de Metas']]},
   {name:'Notificações',report:'Dashboard de Qualidade Assistencial',steps:['Abra RESUMO - NOTIFICAÇÕES.','Selecione Hospital Family e Ano 2026. Para reproduzir o total, deixe UF e Classificação em Todos. Escolha o mês se quiser o detalhe.','Prazos se referem às notificações em análise, não a todas as notificações.'],links:[['notif','Abrir página de Notificações']]},
   {name:'Comissões obrigatórias',report:'Painel de Acompanhamento das Comissões Obrigatórias',steps:['De setembro em diante, use V2, HFY - Hospital Family, Hospital e Ano 2026. A referência é o mês informado no painel.','Para janeiro a agosto, use a seta de voltar para o painel histórico, selecione H. Family e Ano Reunião 2026. Nesse caso, o período é o mês da reunião.'],links:[['com','Abrir painel V2 de Comissões']]},
   {name:'Seu Amigo do Idoso',report:'SELO AMIGO DO IDOSO',steps:['Abra Resultados e selecione Hospital Family.','Para reproduzir o consolidado deste painel, deixe Ano e Mês em Todos.'],links:[['idoso','Abrir página de Resultados']]},
   {name:'Termômetro de Segurança',report:'Centro Integrado de Práticas Assistenciais e Segurança do Paciente',steps:['No menu, abra Termômetro e depois Adesão Pesquisa 2026.','Use Pesquise a Unidade para selecionar Hospital Family. As barras por área mostram quantidades, não taxas por área.'],links:[['termo','Abrir relatório do Termômetro']]},
   {name:'Protocolos clínicos',report:'Dashboard de Gerenciamento de Protocolos Clínicos',steps:['Escolha a página do protocolo e confirme 2026 e Hospital Family.','Use o consolidado ou abra o mês desejado. Confira o rótulo da unidade de medida e se a base está disponível.'],links:[['sepse','Abrir Sepse'],['hpp','Abrir HPP'],['dor','Abrir Dor torácica'],['tev','Abrir TEV']]}
 ];
 let state=null,read=false;
 function verifiedURL(raw){
   if(typeof raw!=='string'||!raw.startsWith('https://')||raw.length>560||/[\u0000-\u0020\\]/.test(raw))return null;
   let parsed;try{parsed=new URL(raw);}catch{return null;}
   if(parsed.origin!=='https://app.powerbi.com'||parsed.username||parsed.password||parsed.hash||!reportPath.test(parsed.pathname))return null;
   const out=new URL(parsed.pathname,'https://app.powerbi.com');
   out.searchParams.set('experience','power-bi');
   const ids=parsed.searchParams.getAll('ctid');
   if(ids.length===1&&guidRE.test(ids[0]))out.searchParams.set('ctid',ids[0]);
   return out.href;
 }
 function makeLink(href,label){
   const a=make('a',label+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';
   a.setAttribute('aria-label',label+' no Power BI, nova aba');return a;
 }
 function inline(key){
   const item=modules.find(module=>module.links.some(link=>link[0]===key));if(!item)return null;
   const line=make('div',null,'origens-inline noprint');
   const href=state?.get(key),label=item.links.find(link=>link[0]===key)[1];
   if(href){const nav=make('div',null,'origens-acoes');nav.append(makeLink(href,label));line.append(nav);}
   else line.append(make('p','Atalho corporativo indisponível. No Power BI, procure: '+item.report+'.','hint'));
   line.append(make('p',item.steps.slice(0,2).join(' ')+' O atalho não altera filtros.','hint'));
   return line;
 }
 function render(){
   const open=host.querySelector('details')?.open??false;
   const panel=make('details',null,'panel origens-panel');panel.open=open;
   const sum=make('summary','Como conferir no Power BI');panel.append(sum);
   panel.append(make('p','A extração deste painel pode ser anterior ao que o Power BI mostra hoje. Os atalhos abrem outra aba, exigem permissão corporativa e não aplicam filtros automaticamente.','hint'));
   if(!state?.size)panel.append(make('p',read?'Os links corporativos não estão disponíveis nesta sessão. Use os caminhos abaixo dentro do Power BI.':'Os caminhos já estão disponíveis abaixo. Os links aparecem se o painel carregar o catálogo corporativo.','hint origens-status'));
   const list=make('div',null,'origens-list');
   for(const item of modules){
     const card=make('article',null,'origens-card');
     card.append(make('h3',item.name),make('p','Relatório: '+item.report,'origens-report'));
     const ol=make('ol');for(const step of item.steps)ol.append(make('li',step));card.append(ol);
     const nav=make('div',null,'origens-acoes');
     for(const [key,label] of item.links){
       const href=state?.get(key);if(!href)continue;
       nav.append(makeLink(href,label));
     }
     if(nav.childElementCount)card.append(nav);
     list.append(card);
   }
   panel.append(list);host.replaceChildren(panel);
 }
 const show=payload=>{
   state=new Map();read=true;
   if(payload?.versao===1&&payload.links&&typeof payload.links==='object'&&!Array.isArray(payload.links)){
     for(const item of modules)for(const [key] of item.links){
       if(!Object.hasOwn(payload.links,key))continue;
       const href=verifiedURL(payload.links[key]);if(href)state.set(key,href);
     }
   }
   render();window.dispatchEvent(new Event('portal-origens'));
 };
 window.portalOrigens=Object.freeze({show,inline,error(){show(null);},reset(){state=null;read=false;render();window.dispatchEvent(new Event('portal-origens'));}});
 render();
})();
