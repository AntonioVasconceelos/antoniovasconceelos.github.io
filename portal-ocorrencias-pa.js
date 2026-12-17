/* Registro de seções. A navegação por fragmento mantém a sessão do portal. */
const PORTAL_SECTIONS = Object.freeze([
 {id:'visaoGeral', href:'#visao', title:'Visão geral', description:'Prioridades do mês fechado'},
 {id:'auditoriaModulo', href:'#dashboard', title:'Auditoria mensal dos setores', description:'Conformidade e metas por setor'},
 {id:'notificacoes', href:'#notificacoes', title:'Resumo de notificações', description:'Indicadores de segurança do paciente'},
 {id:'pendenciasNotificacoes', href:'#pendencias-notificacoes', title:'Pendências de notificações', description:'Acompanhamento das pendências'},
 {id:'metas', href:'#metas', title:'Metas de Segurança', description:'Resumo Novo · Auditorias do paciente'},
 {id:'metasNotificacoes', href:'#metas-notificacoes', title:'Metas de Segurança, Notificações', description:'Preparação de notificações no Interact'},
 {id:'riscosMensal', href:'#riscos-mensal', title:'Mensal de Riscos Assistenciais', description:'Auditoria e notificações no Interact'},
 {id:'idoso', href:'#idoso', title:'Selo Amigo do Idoso', description:'Formulários, detratores e melhorias'},
 {id:'comissoes', href:'#comissoes', title:'Comissões obrigatórias', description:'Atas por comissão e por mês'},
 {id:'protocolos', href:'#protocolos', title:'Protocolos clínicos', description:'Sepse, HPP, dor torácica e TEV'},
 {id:'protocolosNotificacoes', href:'#protocolos-notificacoes', title:'Protocolos Clínicos Notificações', description:'Dor Torácica IAM, Sepse, HPP e TEV'},
 {id:'gestao1', href:'#gestao1', title:'Gestão O.N.E - Protocolo de Londres', description:'Acompanhamento de investigações'},
 {id:'analiseLondres', href:'#analise-protocolo-de-londres', title:'Análise de Protocolo de Londres', description:'Análises de investigações'},
 {id:'ocorrenciasHospitaisPA', href:'#ocorrencias-hospitais-pa', title:'Ocorrências – Hospitais/PA', description:'Formulário oficial de ocorrências no Interact'},
 {id:'termometro', href:'#termometro', title:'Termômetro de Segurança do Paciente', description:'Adesão à pesquisa 2026'}
]);
function mountPortalMenu(){
 const menu=document.getElementById('portal-menu');
 if(!menu)return;
 const links=PORTAL_SECTIONS.map(section=>{
   const a=document.createElement('a'), d=document.createElement('small');
   a.href=section.href;a.textContent=section.title;d.textContent=section.description;a.append(d);
   return {a,section};
 });
 function route(){
   const anchorRoutes=new Set(['#critica','#tendencia','#mapa','#detratores','#resumo','#detalhes']);
   if(location.hash==='#conteudo')return;
   const active=PORTAL_SECTIONS.find(section=>section.href===location.hash)?.id||(anchorRoutes.has(location.hash)?'auditoriaModulo':'visaoGeral');
   for(const {a,section} of links){
     const on=section.id===active, pane=document.getElementById(section.id);
     if(pane)pane.hidden=!on;
     if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   }
   const current=links.find(({section})=>section.id===active)?.a;
   if(current&&menu.clientHeight&&menu.scrollHeight>menu.clientHeight){
     const item=current.getBoundingClientRect(), box=menu.getBoundingClientRect();
     if(item.top<box.top+4)menu.scrollTop+=item.top-box.top-4;
     else if(item.bottom>box.bottom-4)menu.scrollTop+=item.bottom-box.bottom+4;
   }
   window.portalRecorte?.enter(active);
 }
 const envios=['analiseLondres','protocolosNotificacoes','idoso','riscosMensal','metasNotificacoes','ocorrenciasHospitaisPA'];
 const formLinks=envios.map(id=>links.find(({section})=>section.id===id)).filter(Boolean);
 function menuGroup(label,entries,variant){
   const group=document.createElement('div'), title=document.createElement('p');
   group.className='portal-nav-group '+variant;group.setAttribute('role','group');
   title.className='portal-nav-heading';title.id='portal-grupo-'+variant;title.textContent=label;
   group.setAttribute('aria-labelledby',title.id);
   group.append(title,...entries.map(({a})=>a));
   return group;
 }
 menu.replaceChildren(
   menuGroup('Indicadores e gestão',links.filter(({section})=>!envios.includes(section.id)),'portal-nav-base'),
   menuGroup('Envios e análises',formLinks,'portal-nav-work')
 );route();
 window.addEventListener('hashchange',route);
}
mountPortalMenu();

