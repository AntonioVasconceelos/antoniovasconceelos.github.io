(()=>{'use strict';
const ids=['dor','sepse','hpp','tev'];
const mk=(tag,txt)=>{let el=document.createElement(tag);if(txt)el.textContent=txt;return el;};
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const receipt=x=>typeof x?.numero==='string'&&x.numero.trim()!==''&&/^\d{4}-\d{2}-\d{2}$/.test(x.data||'');
const format=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});
const views={};let access=null,sequence=0,drafts={},sent={},ready=false,writing=false;
for(const protocol of ids){
 const form=document.querySelector('#pn-'+protocol+'-form form');if(!form)continue;
 const controls=[...form.querySelectorAll('[name]')];const buttons=mk('div');buttons.className='protocolos-menu';
 const save=mk('button','Salvar');save.type='button';save.className='quiet-action';save.disabled=true;
 const clear=[...form.querySelectorAll('button')].find(b=>b.textContent==='Limpar prévia');if(clear){clear.textContent='Limpar formulário';buttons.append(save,clear);}else buttons.append(save);
 form.append(buttons);
 const status=mk('p');status.setAttribute('role','status');
 const box=mk('div');box.className='panel';const pending=mk('ul'),done=mk('ul'),refresh=mk('button','Atualizar fila');refresh.type='button';refresh.className='quiet-action';
 const label=(heading,list)=>{let part=mk('section');part.append(mk('h3',heading),list);return part;};
 box.append(mk('h2','Fila de notificações'),status,refresh,label('Pendentes',pending),label('Enviados',done));
 form.after(box);views[protocol]={form,controls,save,refresh,pending,done,status,retry:null};
 refresh.onclick=()=>void refreshAll();save.onclick=()=>void saveDraft(protocol);
}
function render(message){
 for(const [protocol,v] of Object.entries(views)){
  v.pending.replaceChildren();v.done.replaceChildren();v.save.disabled=!ready||writing;v.refresh.disabled=!access||writing;
  if(message!==undefined)v.status.textContent=message;
  if(!ready){v.pending.append(mk('li','Fila privada indisponível.'));v.done.append(mk('li','Histórico indisponível.'));continue;}
  const rows=Object.entries(drafts).filter(([key,r])=>key.startsWith(protocol+'-')&&r?.versao===1&&Number.isFinite(r.salvoEm)&&typeof r.campos==='string').sort((a,b)=>b[1].salvoEm-a[1].salvoEm);
  for(const [key,row] of rows){
   const confirmed=receipt(sent[key]);const item=mk('li',format.format(row.salvoEm)+' · '+key.split('-')[1]+(confirmed?' · '+sent[key].numero+' · '+sent[key].data.split('-').reverse().join('/'):''));
   const view=mk('button',confirmed?'Ver rascunho':'Abrir cópia');view.type='button';view.className='quiet-action';view.onclick=()=>{
    if(writing||!ready)return;
    if(v.controls.some(c=>!c.disabled&&c.value)&&!window.confirm('Substituir os campos que estão na tela por uma cópia do rascunho?'))return;
    try{
     const fields=obj(JSON.parse(row.campos));v.form.reset();for(const n of v.controls)if(typeof fields[n.name]==='string')n.value=fields[n.name];
     v.form.dispatchEvent(new Event('change',{bubbles:true}));v.status.textContent='Cópia aberta. Salvar cria um novo rascunho.';
    }catch{v.status.textContent='Não consegui abrir esse rascunho.';}
   };item.append(document.createTextNode(' '),view);(confirmed?v.done:v.pending).append(item);
  }
  if(!v.pending.children.length)v.pending.append(mk('li','Nenhum rascunho pendente.'));
  if(!v.done.children.length)v.done.append(mk('li','Nenhum envio confirmado.'));
 }
}
async function refreshAll(){
 if(!access||writing)return;const gen=++sequence,a=access;ready=false;render('Verificando acesso à fila privada…');
 try{const [d,s]=await Promise.all([a('rascunhos'),a('enviadas')]);if(gen!==sequence)return;drafts=obj(d);sent=obj(s);ready=true;render('');}
 catch{if(gen===sequence)render('Não foi possível abrir a fila privada. Nenhum dado foi gravado.');}
}
async function saveDraft(protocol){
 const v=views[protocol],a=access;if(!a||!ready||writing)return;
 const current=v.controls.filter(c=>!c.disabled);if(!current.some(c=>c.value.trim())){v.status.textContent='Preencha ao menos um campo antes de salvar.';return;}
 const campos=JSON.stringify({protocolo:protocol,...Object.fromEntries(current.map(c=>[c.name,c.value]))});
 if(campos.length>24000){v.status.textContent='O rascunho ultrapassa o limite permitido.';return;}
 const previous=v.retry?.value.campos===campos?v.retry:null;
 const record=previous||{key:protocol+'-'+crypto.randomUUID(),value:{versao:1,salvoEm:Date.now(),campos}};v.retry=record;
 const gen=sequence;writing=true;render();v.status.textContent='Salvando…';
 try{const got=await a('rascunhos',record.key,record.value);if(gen!==sequence)return;if(got?.versao!==1||got.salvoEm!==record.value.salvoEm||got.campos!==campos)throw Error('Gravação não confirmada');drafts={...drafts,[record.key]:got};v.retry=null;v.status.textContent='Rascunho salvo. Nada foi enviado ao Interact.';}
 catch{if(gen===sequence)v.status.textContent='Não consegui confirmar o salvamento. O preenchimento continua na tela.';}
 finally{if(gen===sequence){writing=false;render();}}
}
window.portalFilaProtocolos=Object.freeze({connect(fn){if(typeof fn!=='function')return;access=fn;void refreshAll();},disconnect(){sequence++;access=null;ready=false;writing=false;drafts={};sent={};for(const v of Object.values(views)){v.retry=null;v.form.reset();v.form.dispatchEvent(new Event('change',{bubbles:true}));}render('Entre no painel para acessar a fila privada.');}});
render('Entre no painel para acessar a fila privada.');
})();