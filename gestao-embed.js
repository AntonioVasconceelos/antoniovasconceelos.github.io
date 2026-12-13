/* App metadata is fetched only after the signed dashboard session opens. No case API is queried. */
(()=>{
 'use strict';
 const section=document.getElementById('gestao1'),box=document.getElementById('g1Embedded'),slot=document.getElementById('g1PowerFrame');
 const button=document.getElementById('g1PowerToggle'),feedback=document.getElementById('g1PowerStatus'),help=document.getElementById('g1EmbedHelp');
 if(!section||!box||!slot||!button||!feedback||!help)return;
 const guid='[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
 const play=new RegExp('^/play/('+guid+')/?$','i'),id=new RegExp('^'+guid+'$','i');
 let target=null;const fallback=document.getElementById('g1Fallback');
 function validated(raw){
   if(raw?.versao!==1||typeof raw.url!=='string'||raw.url.length>400)return null;
   try{
     const u=new URL(raw.url),p=u.pathname.match(play),tenant=u.searchParams.get('tenantid');
     if(u.origin!=='https://apps.powerapps.com'||u.username||u.password||u.hash||!p||!id.test(tenant||''))return null;
     const dest=new URL('/play/'+p[1],'https://apps.powerapps.com');
     dest.searchParams.set('source','iframe');dest.searchParams.set('tenantid',tenant);
     return dest.href;
   }catch{return null;}
 }
 function stop(){
   slot.replaceChildren();slot.hidden=true;feedback.textContent='';button.textContent='Carregar investigações';button.setAttribute('aria-expanded','false');
 }
 function signed(){return !document.body.classList.contains('locked')&&!document.getElementById('dashboard')?.hidden;}
 function start(){
   if(!signed()||!target||section.hidden||location.hash!=='#gestao1')return;
   if(!slot.hidden){stop();return;}
   const frame=document.createElement('iframe');frame.title='Gestão O.N.E. · Investigação original no Power Apps';
   frame.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'");
   frame.referrerPolicy='no-referrer';
   frame.src=target;
   frame.addEventListener('load',()=>{if(frame.isConnected)feedback.textContent='Se a Microsoft pedir, escolha Entrar com sua conta corporativa dentro do quadro.';},{once:true});
   button.setAttribute('aria-expanded','true');button.textContent='Ocultar investigações';
   slot.hidden=false;slot.replaceChildren(frame);feedback.textContent='Carregando o Power Apps…';
 }
 button.onclick=start;
 function set(raw){target=validated(raw);stop();box.hidden=!target;help.hidden=!!target;if(fallback)fallback.hidden=!!target;}
 function reset(){target=null;stop();box.hidden=true;help.hidden=true;if(fallback)fallback.hidden=false;}
 window.addEventListener('hashchange',()=>{if(location.hash!=='#gestao1')stop();});
 window.portalGestao1=Object.freeze({set,reset});
})();
