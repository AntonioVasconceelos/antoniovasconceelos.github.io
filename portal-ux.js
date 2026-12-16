/* Responsive navigation and contextual detail. Nothing here reads or stores data outside the page. */
(() => {
 'use strict';
 const by=id=>document.getElementById(id);
 const bar=by('atalhosPainel'),menu=by('portal-menu');if(!bar||!menu)return;
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
 const button=(text,fn)=>{const e=make('button',text);e.type='button';e.onclick=fn;return e;};
 const shared={
   auditoriaModulo:{hash:'#dashboard',filter:'#mes',jumps:[['Resumo','#resumo'],['Gráficos','#tendencia'],['Planos','#critica']]},
   metas:{hash:'#metas',filter:'#metasPeriodo',jumps:[['Resumo','.metas-sector-kpis'],['Gráficos','.metas-global-trend'],['Planos','#metasPlanos']]},
   notificacoes:{hash:'#notificacoes',filter:'#notificacoesPeriodo',jumps:[['Resumo','#notificacoesResultados > section:last-child'],['Gráficos','#notificacoesResultados > section:first-child'],['Prazos','.notifications-deadline']]}
 };
 const routeIds={'#dashboard':'auditoriaModulo','#metas':'metas','#notificacoes':'notificacoes'};
 const routeNames={'#dashboard':'Auditoria','#metas':'Metas de Segurança','#notificacoes':'Notificações'};
 const shortNames={'#visao':'Visão geral','#dashboard':'Auditoria dos setores','#notificacoes':'Notificações','#metas':'Metas de Segurança','#idoso':'Selo Amigo do Idoso','#comissoes':'Comissões obrigatórias','#protocolos':'Protocolos clínicos','#termometro':'Termômetro de Segurança'};
 const chooser=make('select',null,'ux-sections');chooser.setAttribute('aria-label','Seção do painel');
 function addOption(parent,a){const key=a.getAttribute('href'),o=make('option',shortNames[key]||a.firstChild.textContent);o.value=key;parent.append(o);}
 const groups=menu.querySelectorAll('.portal-nav-group');
 if(groups.length){
   for(const group of groups){
     const optgroup=document.createElement('optgroup');
     optgroup.label=group.querySelector('.portal-nav-heading').textContent;
     for(const a of group.querySelectorAll('a[href^="#"]'))addOption(optgroup,a);
     chooser.append(optgroup);
   }
 }else for(const a of menu.querySelectorAll('a[href^="#"]'))addOption(chooser,a);
 const line=make('div',null,'ux-topline'),summary=make('span',null,'ux-context'),filter=button('Alterar filtros',()=>jump(config()?.filter));
 filter.className='ux-filter';
 const items=make('nav',null,'ux-jumps');items.setAttribute('aria-label','Atalhos nesta seção');
 const toolbarCopySlot=make('div',null,'ux-copy-slot');
 const toolbarCopy=button('Copiar link',()=>{const c=window.portalRecorte?.context();if(c)void copy(config()?.hash,c,toolbarCopySlot);});
 toolbarCopy.className='ux-share';toolbarCopy.setAttribute('aria-label','Copiar link deste recorte');
 const toolbarLive=make('span',null,'ux-feedback');toolbarLive.setAttribute('role','status');toolbarCopySlot.append(toolbarLive);
 line.append(chooser,summary,filter);bar.replaceChildren(line,items,toolbarCopySlot);
 document.body.classList.add('ux-ready');bar.hidden=false;
 const locale=new Intl.DateTimeFormat('pt-BR',{month:'short',timeZone:'UTC'});
 const label=c=>c.m?locale.format(new Date(Date.UTC(c.y,c.m-1,1))).replace('.','')+' de '+c.y:'Ano inteiro · '+c.y;
 const activeHash=()=>menu.querySelector('a[aria-current=page]')?.getAttribute('href')||'#visao';
 const config=()=>shared[routeIds[activeHash()]];
 function jump(selector,fallback){
   const el=(selector&&document.querySelector(selector))||(fallback&&document.querySelector(fallback));if(!el||!el.getClientRects().length)return;
   const focus=el.matches('select,button,a')?el:el.querySelector('h1,h2,h3,summary')||el;
   if(!focus.matches('select,button,a,summary'))focus.tabIndex=-1;
   const target=el.matches('select')?el.closest('.panel')||el:el;
   target.scrollIntoView({block:'start'});focus.focus({preventScroll:true});
 }
 let cached='';
 function refresh(){
   const hash=activeHash(),setup=config(),c=window.portalRecorte?.context();
   chooser.value=hash;
   const msg=setup&&c?label(c)+(c.s?' · '+c.s:''):'';
   const old=by('recorteCompartilhado');
   const warning=old&&!old.hidden&&/não foi aplicado|não aplica/.test(old.textContent);
   if(old)old.classList.toggle('ux-replaced',!warning);
   if(summary.textContent!==msg)summary.textContent=msg;
   summary.hidden=!msg;filter.hidden=!setup;
   const fingerprint=hash+'|'+!!c;
   if(fingerprint!==cached){
     cached=fingerprint;items.replaceChildren(...(setup?.jumps||[]).map(([name,sel])=>button(name,()=>jump(sel,setup.filter))));
     if(setup&&c)items.append(toolbarCopy);
   }
   items.hidden=!setup;bar.classList.toggle('ux-section-only',!setup);
 }
 chooser.addEventListener('change',()=>{
   const value=chooser.value;location.hash=value;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     const selector=value==='#visao'?'#visaoGeral h1':value==='#dashboard'?'#auditoriaModulo h1':value+' h1';
     const h=document.querySelector(selector);if(h?.getClientRects().length)jump(selector);
   }));
 });
 window.addEventListener('portal-recorte',refresh);window.addEventListener('hashchange',refresh);refresh();

 function copy(hash,c,slot){
   const url=window.portalRecorte?.share(hash,c);if(!url)return;
   const status=slot.querySelector('[role=status]');
   function manual(){
     const old=slot.querySelector('input');if(old)old.remove();
     const input=make('input');input.type='url';input.readOnly=true;input.value=url;input.setAttribute('aria-label','Link deste recorte para copiar');
     slot.append(input);input.focus();input.select();
     status.textContent='Selecione e copie o link. O acesso continua restrito.';
   }
   if(!navigator.clipboard?.writeText){manual();return;}
   return navigator.clipboard.writeText(url).then(()=>{slot.querySelector('input')?.remove();status.textContent='Link copiado.';},manual);
 }

 const dialog=make('dialog',null,'ux-drawer noprint');dialog.setAttribute('aria-labelledby','uxDetalheTitulo');
 const top=make('div',null,'ux-drawer-head'),heading=make('h2');heading.id='uxDetalheTitulo';heading.tabIndex=-1;
 const closer=button('Fechar',()=>dismiss());closer.setAttribute('aria-label','Fechar detalhe');
 const body=make('div',null,'ux-drawer-body'),tail=make('div',null,'ux-drawer-links');
 top.append(heading,closer);dialog.append(top,body,tail);document.body.append(dialog);
 let returnTo,previous,restore=true;
 function dismiss(focus=true){restore=focus;if(dialog.open)dialog.close();document.body.classList.remove('ux-drawer-open');}
 dialog.addEventListener('close',()=>{
   document.body.classList.remove('ux-drawer-open');
   if(restore){
     const r=previous?.isConnected&&previous.getClientRects().length?previous:returnTo?.();
     (r||bar.querySelector('.ux-filter:not([hidden])')||chooser)?.focus({preventScroll:true});
   }
   body.replaceChildren();tail.replaceChildren();returnTo=null;previous=null;restore=true;
 });
 window.addEventListener('hashchange',()=>{if(dialog.open)dismiss(false);});
 function detail(node,c){
   if(!node||!shared[c?.section]||typeof dialog.showModal!=='function'||dialog.open)return false;
   const setup=shared[c.section];returnTo=c.returnTo;previous=document.activeElement!==document.body?document.activeElement:null;
   heading.textContent=c.title;body.replaceChildren(node);
   const slot=make('div',null,'ux-copy-slot'),status=make('span',null,'ux-feedback');status.setAttribute('role','status');slot.append(status);
   const cp=button('Copiar link deste recorte',()=>void copy(setup.hash,c,slot));
   const cross=make('nav',null,'ux-related');cross.setAttribute('aria-label','Outros indicadores deste período');
   for(const [hash,name] of Object.entries(routeNames)){
     if(hash===setup.hash)continue;
     const href=window.portalRecorte?.share(hash,c);if(!href)continue;
     const a=make('a',name+(hash==='#notificacoes'?' · hospital':''));a.href=href;
     a.onclick=e=>{
       if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
       if(!window.portalRecorte?.move(hash,c))return;e.preventDefault();dismiss(false);
       requestAnimationFrame(()=>requestAnimationFrame(()=>jump(shared[routeIds[hash]].filter)));
     };
     cross.append(a);
   }
   tail.replaceChildren(cp,slot,make('p',c.m?'Outros indicadores deste mês':'Outros indicadores neste ano'),cross);
   if(c.s)tail.append(make('small','O setor só acompanha o mês quando também existe na outra seção.'));
   try{dialog.showModal();document.body.classList.add('ux-drawer-open');dialog.scrollTop=0;heading.focus({preventScroll:true});return true;}catch{body.replaceChildren();tail.replaceChildren();return false;}
 }
 window.portalUX=Object.freeze({detail,dismiss});
})();
