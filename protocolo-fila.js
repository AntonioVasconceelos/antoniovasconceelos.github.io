(()=>{'use strict';
const ids=['dor','sepse','hpp','tev'];
const lab=new URLSearchParams(location.search).get('fila')==='teste';
const mk=(tag,txt)=>{let el=document.createElement(tag);if(txt)el.textContent=txt;return el;};
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const receipt=x=>typeof x?.numero==='string'&&x.numero.trim()!==''&&/^\d{4}-\d{2}-\d{2}$/.test(x.data||'');
const format=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});
const views={};let access=null,sequence=0,drafts={},sent={},archives={},ready=false,writing=false;
for(const protocol of ids){
 const form=document.querySelector('#pn-'+protocol+'-form form');if(!form)continue;
 const controls=[...form.querySelectorAll('[name]')];const buttons=mk('div');buttons.className='protocolos-menu';
 const save=mk('button','Salvar');save.type='button';save.className='quiet-action';save.disabled=true;
 const clear=[...form.querySelectorAll('button')].find(b=>b.textContent==='Limpar prévia');if(clear){clear.textContent='Limpar formulário';buttons.append(save,clear);}else buttons.append(save);
 form.append(buttons);
 if(lab){form.hidden=true;}
 const status=mk('p');status.setAttribute('role','status');
 const box=mk('div');box.className='panel';const pending=mk('ul'),done=mk('ul'),archived=mk('ul'),archive=mk('button','Arquivar selecionados'),refresh=mk('button','Atualizar fila');refresh.type='button';refresh.className='quiet-action';
 const labButtons=mk('div');if(lab){labButtons.append(mk('p','Fila de teste: só grava os exemplos A e B. Não envia ao Interact.'));for(const n of ['A','B']){const b=mk('button','Salvar exemplo '+n);b.type='button';b.className='quiet-action';b.onclick=()=>void saveDraft(protocol,n);b.disabled=true;labButtons.append(b);}}
 const label=(heading,list)=>{let part=mk('section');part.append(mk('h3',heading),list);return part;};
 archive.type='button';archive.className='quiet-action';archive.disabled=true;
 const archiveSection=mk('details');archiveSection.append(mk('summary','Arquivados'),archived);
 box.append(mk('h2','Fila de notificações'),status,labButtons,refresh,archive,label('Pendentes',pending),label('Enviados',done),archiveSection);
 form.after(box);views[protocol]={form,controls,save,refresh,pending,done,archived,archive,status,labButtons,selected:new Set(),retry:null,restored:false};
 archive.onclick=()=>void archiveSelected(protocol);refresh.onclick=()=>void refreshAll();save.onclick=()=>void saveDraft(protocol);
}
function restoreLastTev(){
 const v=views.tev;if(lab||!v||v.restored)return;v.restored=true;
 if(v.controls.some(c=>!c.disabled&&c.value&&(!c.dataset.prefilled||c.value!==c.defaultValue)))return;
 const latest=Object.entries(drafts).filter(([key,row])=>key.startsWith('tev-')&&row?.versao===1&&Number.isFinite(row.salvoEm)&&typeof row.campos==='string'&&!receipt(sent[key])&&!archives[key]).sort((a,b)=>b[1].salvoEm-a[1].salvoEm)[0];
 if(!latest)return;
 try{const fields=obj(JSON.parse(latest[1].campos));v.form.reset();for(const c of v.controls)if(typeof fields[c.name]==='string')c.value=fields[c.name];v.form.dispatchEvent(new Event('change',{bubbles:true}));return true;}catch{}
}
function render(message){
 for(const [protocol,v] of Object.entries(views)){
  v.pending.replaceChildren();v.done.replaceChildren();v.archived.replaceChildren();v.archive.disabled=!ready||writing||!v.selected.size;v.save.disabled=!ready||writing;v.refresh.disabled=!access||writing;
  for(const b of v.labButtons.querySelectorAll('button'))b.disabled=!ready||writing;
  if(message!==undefined)v.status.textContent=message;
  if(!ready){v.pending.append(mk('li','Fila privada indisponível.'));v.done.append(mk('li','Histórico indisponível.'));v.archived.append(mk('li','Histórico indisponível.'));continue;}
  const rows=Object.entries(drafts).filter(([key,r])=>key.startsWith(protocol+'-')&&r?.versao===1&&Number.isFinite(r.salvoEm)&&typeof r.campos==='string').sort((a,b)=>b[1].salvoEm-a[1].salvoEm);
  for(const [key,row] of rows){
   const confirmed=receipt(sent[key]);const isArchived=!confirmed&&Number.isFinite(archives[key]?.arquivadoEm);const item=mk('li',format.format(row.salvoEm)+' · '+key.split('-')[1]+(confirmed?' · '+sent[key].numero+' · '+sent[key].data.split('-').reverse().join('/'):''));
   if(lab){try{const p=JSON.parse(row.campos);item.append(document.createTextNode(' · Exemplo '+p.teste));}catch{}}
   const view=mk('button',confirmed?'Ver rascunho':'Abrir cópia');view.type='button';view.className='quiet-action';view.onclick=()=>{
    if(writing||!ready)return;
    if(v.controls.some(c=>!c.disabled&&c.value&&(!c.dataset.prefilled||c.value!==c.defaultValue))&&!window.confirm('Substituir os campos que estão na tela por uma cópia do rascunho?'))return;
    try{
     const fields=obj(JSON.parse(row.campos));v.form.reset();for(const n of v.controls)if(typeof fields[n.name]==='string')n.value=fields[n.name];
     v.form.dispatchEvent(new Event('change',{bubbles:true}));v.status.textContent='Cópia aberta. Salvar cria um novo rascunho.';
    }catch{v.status.textContent='Não consegui abrir esse rascunho.';}
   };if(lab)view.hidden=true;if(!confirmed&&!isArchived){const check=mk('input');check.type='checkbox';check.setAttribute('aria-label','Selecionar rascunho '+key.split('-')[1]);check.disabled=writing;check.checked=v.selected.has(key);check.onchange=()=>{if(check.checked)v.selected.add(key);else v.selected.delete(key);v.archive.disabled=writing||!v.selected.size;};item.prepend(check,document.createTextNode(' '));}item.append(document.createTextNode(' '),view);(confirmed?v.done:isArchived?v.archived:v.pending).append(item);
  }
  if(!v.pending.children.length)v.pending.append(mk('li','Nenhum rascunho pendente.'));
  if(!v.done.children.length)v.done.append(mk('li','Nenhum envio confirmado.'));
  if(!v.archived.children.length)v.archived.append(mk('li','Nenhum rascunho arquivado.'));
 }
}
async function refreshAll(){
 if(!access||writing)return;const gen=++sequence,a=access;ready=false;render('Verificando acesso à fila privada…');
 try{const [d,s,z]=await Promise.all([a('rascunhos'),a('enviadas'),a('arquivados')]);if(gen!==sequence)return;drafts=obj(d);sent=obj(s);archives=obj(z);for(const v of Object.values(views))for(const key of v.selected)if(!drafts[key]||receipt(sent[key])||archives[key])v.selected.delete(key);ready=true;render('');if(restoreLastTev())views.tev.status.textContent='Último rascunho pendente recuperado. Salvar cria um novo rascunho.';}
 catch{if(gen===sequence)render('Não foi possível abrir a fila privada. Nenhum dado foi gravado.');}
}
async function archiveSelected(protocol){
 const v=views[protocol],a=access;if(!a||!ready||writing)return;
 const keys=[...v.selected].filter(k=>k.startsWith(protocol+'-')&&drafts[k]&&!receipt(sent[k])&&!archives[k]);
 if(!keys.length)return;
 const gen=sequence;writing=true;render();v.status.textContent='Arquivando…';
 const results=await Promise.allSettled(keys.map(async key=>{const value={arquivadoEm:Date.now()};const got=await a('arquivados',key,value);if(got?.arquivadoEm!==value.arquivadoEm)throw Error('Sem confirmação');return [key,got];}));
 if(gen!==sequence)return;
 let count=0;for(const result of results)if(result.status==='fulfilled'){const [key,data]=result.value;archives[key]=data;v.selected.delete(key);count++;}
 writing=false;render();v.status.textContent=count+' de '+keys.length+' rascunho(s) arquivado(s).'+(count===keys.length?'':' Atualize a fila antes de tentar novamente.');
}
async function saveDraft(protocol,example){
 const v=views[protocol],a=access;if(!a||!ready||writing)return;
 const current=v.controls.filter(c=>!c.disabled);if(!lab&&!current.some(c=>c.value.trim()&&(!c.dataset.prefilled||c.value!==c.defaultValue))){v.status.textContent='Preencha ao menos um campo antes de salvar.';return;}
 if(lab&&!['A','B'].includes(example))return;
 const campos=lab?JSON.stringify({protocolo:protocol,teste:example}):JSON.stringify({protocolo:protocol,...Object.fromEntries(current.map(c=>[c.name,c.value]))});
 if(campos.length>24000){v.status.textContent='O rascunho ultrapassa o limite permitido.';return;}
 const previous=v.retry?.value.campos===campos?v.retry:null;
 const record=previous||{key:protocol+'-'+crypto.randomUUID(),value:{versao:1,salvoEm:Date.now(),campos}};v.retry=record;
 const gen=sequence;writing=true;render();v.status.textContent='Salvando…';
 try{const got=await a('rascunhos',record.key,record.value);if(gen!==sequence)return;if(got?.versao!==1||got.salvoEm!==record.value.salvoEm||got.campos!==campos)throw Error('Gravação não confirmada');drafts={...drafts,[record.key]:got};v.retry=null;if(!lab&&protocol!=='tev'){v.form.reset();v.form.dispatchEvent(new Event('change',{bubbles:true}));}v.status.textContent=protocol==='tev'&&!lab?'Rascunho salvo. O preenchimento permanece na tela. Nada foi enviado ao Interact.':'Rascunho salvo. Nada foi enviado ao Interact.';}
 catch{if(gen===sequence)v.status.textContent='Não consegui confirmar o salvamento. O preenchimento continua na tela.';}
 finally{if(gen===sequence){writing=false;render();}}
}
window.portalFilaProtocolos=Object.freeze({connect(fn){if(typeof fn!=='function')return;access=fn;for(const v of Object.values(views))if(v.google)v.google.disabled=true;void refreshAll();},disconnect(){sequence++;access=null;ready=false;writing=false;drafts={};sent={};archives={};for(const v of Object.values(views)){v.retry=null;v.restored=false;v.selected.clear();v.form.reset();v.form.dispatchEvent(new Event('change',{bubbles:true}));}render('Entre no painel para acessar a fila privada.');}});

{
 for(const v of Object.values(views)){
  const google=mk('button',lab?'Conectar fila de teste com Google':'Conectar fila privada com Google');google.type='button';google.className='quiet-action';
  const ctr=v.labButtons;
  ctr.before(google);
  google.onclick=()=>void loginProtocolLab();
  v.google=google;
 }
 let sdk=null,auth=null,db=null,joining=false;
 const setGoogleEnabled=enabled=>{for(const v of Object.values(views))v.google.disabled=!enabled;};
 setGoogleEnabled(false);
 const base='https://www.gstatic.com/firebasejs/13.5.1/';
 void Promise.all(['firebase-app.js','firebase-auth.js','firebase-database.js'].map(x=>import(base+x))).then(([a,b,c])=>{
   const app=a.initializeApp({"apiKey":"AIzaSyDYjcbvT5mhxg25KrPFb_rZS_mtX0Cbn5w","databaseURL":"https://painel-de-indicadores-demo-default-rtdb.firebaseio.com","projectId":"painel-de-indicadores-demo","authDomain":"painel-de-indicadores-demo.firebaseapp.com"},'protocolos-painel-laboratorio');
   auth=b.initializeAuth(app,{persistence:b.inMemoryPersistence,popupRedirectResolver:b.browserPopupRedirectResolver});
   db=c.getDatabase(app);sdk={...b,...c};setGoogleEnabled(!access);
 }).catch(()=>render('Não foi possível carregar o acesso Google da fila de teste. Recarregue a página.'));
 const reset=window.portalFilaProtocolos.disconnect;
 window.portalFilaProtocolos=Object.freeze({...window.portalFilaProtocolos,disconnect(){
  reset();if(auth&&sdk)void sdk.signOut(auth).then(()=>setGoogleEnabled(true)).catch(()=>{});
 }});
 async function loginProtocolLab(){
  if(!sdk||joining||access)return;joining=true;
  for(const v of Object.values(views))v.google.disabled=true;
  const gen=sequence;
  try{
   const provider=new sdk.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
   const {user}=await sdk.signInWithPopup(auth,provider);
   if(gen!==sequence){await sdk.signOut(auth);return;}
   const root=lab?'protocolosFilaLaboratorioV1/':'protocolosNotificacoesV1/';
   await Promise.all(['rascunhos','arquivados','enviadas'].map(c=>sdk.get(sdk.ref(db,root+c))));
   if(gen!==sequence||auth.currentUser!==user)return;
   window.portalFilaProtocolos.connect(async(collection,id,value)=>{
     if(auth.currentUser!==user||!['rascunhos','arquivados','enviadas'].includes(collection))throw Error('Sem acesso à fila de teste');
     if(id!==undefined&&!/^(dor|sepse|hpp|tev)-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id))throw Error('Rascunho inválido');
     if(value!==undefined&&(!id||collection==='enviadas'))throw Error('Gravação não permitida');
     const node=sdk.ref(db,root+collection+(id?'/'+id:''));
     if(value!==undefined)await sdk.set(node,value);
     const result=await sdk.get(node);
     if(auth.currentUser!==user)throw Error('Sessão encerrada');
     return result.val();
   });
  }catch(e){
   if(auth&&sdk)await sdk.signOut(auth).catch(()=>{});
   if(gen===sequence)render('Não foi possível conectar a fila de teste: '+(String(e?.code||'').startsWith('auth/')?e.code:'confira se entrou com a conta autorizada.'));
  }finally{
   joining=false;
   setGoogleEnabled(!access);
  }
 }
}
render(lab?'Conecte a fila de teste. Somente os exemplos A e B podem ser gravados.':'Entre no painel para salvar rascunhos de Protocolos. Salvar não envia ao Interact.');
})();