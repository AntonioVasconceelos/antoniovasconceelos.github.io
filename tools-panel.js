(() => {
 'use strict';
 const host=document.getElementById('gestaoRapida');if(!host)return;
 const by=id=>document.getElementById(id), locked=()=>document.body.classList.contains('locked');
 const mk=(tag,t,c)=>{const n=document.createElement(tag);if(t)n.textContent=t;if(c)n.className=c;return n;};
 const btn=(t,fn)=>{const b=mk('button',t);b.type='button';b.onclick=fn;return b;};
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const allowed=new Set(['#dashboard','#metas','#notificacoes']);
 const stKey='hf-recortes-locais-v1';
 const allSections={'#visao': ['visaoGeral','Visão geral'], '#dashboard':['auditoriaModulo','Auditoria'], '#notificacoes':['notificacoes','Notificações'], '#metas':['metas','Metas'], '#protocolos':['protocolos','Protocolos clínicos'], '#termometro':['termometro','Termômetro'], '#comissoes':['comissoes','Comissões'], '#idoso':['idoso','Seu Amigo do Idoso']};
 const activeHash=()=>document.querySelector('#portal-menu [aria-current=page]')?.getAttribute('href')||'#visao';
 const pane=mk('dialog',null,'tools-panel noprint'),header=mk('div',null,'tools-panel-head'),title=mk('h2','Busca e recortes favoritos');title.id='ferramentasTitulo';title.tabIndex=-1;
 pane.setAttribute('aria-labelledby',title.id);
 const close=btn('Fechar',()=>pane.close());header.append(title,close);
 const filter=mk('input');filter.type='search';filter.maxLength=100;filter.placeholder='Ex.: carro de parada, UTI, protocolos';filter.setAttribute('aria-label','Buscar indicador, setor ou seção');
 const intro=mk('p','A busca usa títulos e nomes de setores já disponíveis nesta sessão.','hint');
 const searchResults=mk('div',null,'tools-results'),favs=mk('div',null,'tools-results'),notice=mk('p',null,'hint');notice.setAttribute('role','status');
 pane.append(header,intro,filter,searchResults,mk('h3','Recortes favoritos'),favs,notice);document.body.append(pane);
 const launch=btn('Buscar ou abrir favoritos',()=>{
   if(locked()||typeof pane.showModal!=='function')return;
   previous=document.activeElement;filter.value='';renderSearch();renderFavs();pane.showModal();filter.focus({preventScroll:true});
 });
 launch.classList.add('tools-search-launch');
 const favorite=btn('Salvar recorte favorito',()=>{const c=window.portalRecorte?.context(),hash=activeHash();if(!c||!allowed.has(hash))return;
   const href=window.portalRecorte.share(hash,c),u=parse(href);if(!u)return;
   const keys=read().filter(x=>x!==u);keys.unshift(u);if(write(keys.slice(0,8)))bridge.textContent='Recorte salvo neste navegador.';else bridge.textContent='Não foi possível salvar o favorito neste navegador.';
 });
 const bridge=mk('span',null,'hint');bridge.setAttribute('role','status');
 host.append(launch,favorite,bridge);
 let previous=null,retry=null,inflight=false;
 function refresh(){favorite.hidden=!allowed.has(activeHash())||!window.portalRecorte?.context();}
 function parse(v){try{
   const x=new URL(v,location.href);if(x.origin!==location.origin||x.pathname!==location.pathname||!allowed.has(x.hash)||x.username||x.password)return null;
   const y=x.searchParams.get('r_ano'),m=x.searchParams.get('r_mes'),s=x.searchParams.get('r_setor')||'';
   if(!/^20\d\d$/.test(y??'')||!(/^(0|[1-9]|1[012])$/.test(m??''))||(s&&!/^[a-f0-9]{8}$/.test(s)))return null;
   const q=new URLSearchParams({v:'22',r_ano:y,r_mes:m});if(s)q.set('r_setor',s);
   return x.pathname+'?'+q.toString()+x.hash;
 }catch{return null;}}
 function read(){try{const data=JSON.parse(localStorage.getItem(stKey)||'[]');return Array.isArray(data)?data.slice(0,8).map(parse).filter(Boolean):[];}catch{return [];}}
 function write(v){try{localStorage.setItem(stKey,JSON.stringify(v));return true;}catch{return false;}}
 const locale=new Intl.DateTimeFormat('pt-BR',{month:'long',timeZone:'UTC'});
 function renderFavs(){
   const rows=read();favs.replaceChildren();
   if(!rows.length){favs.append(mk('p','Nenhum recorte fixado neste navegador. Salve um na Auditoria, em Metas ou em Notificações.','hint'));return;}
   for(const s of rows){
     const u=new URL(s,location.origin),y=+u.searchParams.get('r_ano'),m=+u.searchParams.get('r_mes');
     const label=allSections[u.hash][1]+' · '+(m?locale.format(new Date(Date.UTC(y,m-1,1))):'Ano inteiro')+' · '+y+(u.searchParams.has('r_setor')?' · setor filtrado':'');
     const item=mk('div',null,'tools-row'),a=mk('a',label);a.href=s;
     a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;if(!window.portalRecorte?.openShared(s))return;e.preventDefault();previous=null;pane.close();};
     const del=btn('Remover',()=>{if(write(read().filter(r=>r!==s))){renderFavs();filter.focus();notice.textContent='Favorito removido.';}});
     del.setAttribute('aria-label','Remover favorito '+label);item.append(a,del);favs.append(item);
   }
 }
 function jump(hash,node){
   previous=null;pane.close();
   const go=()=>requestAnimationFrame(()=>{
     const target=node?.isConnected&&node.getClientRects().length?node:by(allSections[hash][0])?.querySelector('h1');
     if(target){target.tabIndex=-1;target.scrollIntoView({block:'start'});target.focus({preventScroll:true});}
   });
   if(location.hash===hash)go();
   else{window.addEventListener('hashchange',go,{once:true});location.hash=hash;}
 }
 function renderSearch(){
   const terms=norm(filter.value).split(/\s+/).filter(Boolean);searchResults.replaceChildren();
   if(!terms.length)return;
   const found=[],seen=new Set();
   function add(hash,label,node,sector){
     if(!label||label.length>180||!terms.every(x=>norm(label+' '+allSections[hash][1]).includes(x)))return;
     const k=hash+'|'+norm(label);if(seen.has(k))return;seen.add(k);found.push({hash,label,node,sector});
   }
   for(const [hash,[id,label]] of Object.entries(allSections)){
     add(hash,label);
     for(const node of by(id)?.querySelectorAll('h2, h3')??[]){
       if(node.closest('dialog, .priority-grid, .fontes-grid'))continue;
       add(hash,node.textContent.trim(),node);
     }
   }
   for(const [id,hash] of [['setor','#dashboard'],['metasSetor','#metas']])for(const o of by(id)?.options??[])if(o.value)add(hash,o.textContent.trim(),null,o.value);
   for(const v of found.slice(0,20)){
     const hit=btn(v.label+' · '+allSections[v.hash][1],()=>{
       const c=window.portalRecorte?.context();
       if(v.sector)window.portalRecorte?.move(v.hash,{y:c?.y??2026,m:c?.m??0,s:v.sector});
       jump(v.hash,v.node);
     });
     searchResults.append(hit);
   }
   if(!found.length)searchResults.append(mk('p','Nenhum título ou setor encontrado.','hint'));
   if(found.length>20)searchResults.append(mk('p','Mostrando 20 correspondências; refine a busca.','hint'));
 }
 filter.oninput=renderSearch;
 pane.addEventListener('close',()=>{previous?.focus({preventScroll:true});previous=null;});
 window.addEventListener('portal-recorte',refresh);window.addEventListener('hashchange',refresh);refresh();
 const readStatus=new Map(),report=by('estadoFontesPainel');
 const labels={com:'Comissões',idoso:'Seu Amigo do Idoso',metas:'Metas',notif:'Notificações',proto:'Protocolos',termo:'Termômetro'};
 const issueLabels={session:'sessão expirada ou sem permissão para a fonte',network:'falha na conexão',source:'fonte indisponível'};
 function renderStatus(){
   if(!report)return;report.replaceChildren();report.hidden=!readStatus.size;if(!readStatus.size)return;
   report.append(mk('strong','Algumas fontes não foram carregadas'));
   const list=mk('ul');for(const [id,v] of readStatus){const li=mk('li',labels[id]+': '+(issueLabels[v]||issueLabels.source)+'.');list.append(li);}report.append(list);
   const retryButton=btn(inflight?'Tentando…':'Tentar novamente sem sair',async()=>{
     if(!retry||inflight||locked())return;
     inflight=true;renderStatus();try{await retry([...readStatus.keys()]);}catch(e){for(const k of readStatus.keys())readStatus.set(k,e?.code==='SESSION'?'session':navigator.onLine===false?'network':'source');}finally{inflight=false;renderStatus();}
   });retryButton.disabled=inflight||!retry;report.append(retryButton);
 }
 window.portalTools=Object.freeze({
   connect(fn){retry=typeof fn==='function'?fn:null;renderStatus();},
   issue(key,kind){if(Object.hasOwn(labels,key)){readStatus.set(key,kind);renderStatus();}},
   ok(key){if(readStatus.delete(key))renderStatus();},
   reset(){retry=null;inflight=false;readStatus.clear();renderStatus();notice.textContent='';bridge.textContent='';if(pane.open)pane.close();}
 });
})();
