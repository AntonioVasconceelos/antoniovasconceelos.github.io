/* The start date belongs to a 5W2H proposal, not to the source measurements. */
(() => {
 'use strict';
 const sectors=new Map([
   ['alojamento conjunto','ac'],['centro cirurgico','cc'],['emergencia adulto','ea'],['emergencia obstetrica','eo'],
   ['unidade de internacao clinica','ui'],['unidade de internacao','ui'],['uti adulto','ua'],['uti neo','un']
 ]);
 const norm=s=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
 const keyPattern=/^(0[1-9]|1[0-2])-(ac|cc|ea|eo|ui|ua|un)-[0-2]$/;
 const clock=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
 const make=(tag,text,css)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(css)el.className=css;return el;};
 const values=new Map(),known=new Map(),pending=new Set();
 let backend=null,session=0,ready=false;
 function date(v){
   if(typeof v!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(v))return false;
   const d=new Date(v+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v;
 }
 function today(){
   const p=clock.formatToParts(new Date());
   return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-');
 }
 function descriptor(y,row,index){
   if(y!==2026||!Number.isInteger(row?.mes)||row.mes<1||row.mes>12||typeof row.setor!=='string'||!Number.isInteger(index)||index<0||index>2)return null;
   const code=sectors.get(norm(row.setor));if(!code)return null;
   return {key:String(row.mes).padStart(2,'0')+'-'+code+'-'+index,sector:row.setor,month:row.mes,index};
 }
 function reset(){session++;ready=false;backend=null;values.clear();known.clear();pending.clear();}
 function begin(data,records,save){
   reset();ready=true;
   if(data?.ano===2026&&Array.isArray(data.rows)){
     const conflicting=new Set();
     for(const row of data.rows)for(let i=0;i<3;i++){
       const score=row?.percentuais?.[i], hit=descriptor(2026,row,i);
       if(typeof score!=='number'||!Number.isFinite(score)||score<0||score>=80||!hit)continue;
       if(known.has(hit.key)&&known.get(hit.key).sector!==hit.sector)conflicting.add(hit.key);
       else known.set(hit.key,hit);
     }
     for(const key of conflicting)known.delete(key);
   }
   for(const [k,v] of Object.entries(records??{}))if(known.has(k)&&date(v)&&v<=today())values.set(k,v);
   backend=typeof save==='function'?save:null;
   window.dispatchEvent(new Event('audit-inicios-changed'));
 }
 function form(y,x){
   const hit=descriptor(y,x?.r,x?.i);if(!hit)return null;
   const {key}=hit;
   if(ready&&!known.has(key))return null;
   const form=make('form',null,'audit-start-form noprint');
   const label=make('label','Data de início real'),input=make('input'),submit=make('button','Salvar data'),status=make('p',null,'hint');
   input.type='date';input.min='2000-01-01';input.max=today();input.value=values.get(key)||'';
   submit.type='submit';status.setAttribute('role','status');
   input.disabled=submit.disabled=!backend||!known.has(key);
   status.textContent=ready?(backend?'':'Salvamento indisponível nesta sessão.'):'Carregando as datas registradas…';
   label.append(input);form.append(label,submit,make('small','Use a data em que a ação realmente começou. Para corrigir, altere a data; para retirar o registro, deixe em branco e salve.'),status);
   const g=session;
   form.onsubmit=async ev=>{
     ev.preventDefault();
     if(g!==session||!backend||pending.has(key)||!known.has(key))return;
     const v=input.value;
     if(v&&(!date(v)||v>today())){status.textContent='Informe uma data real, até hoje.';return;}
     pending.add(key);input.disabled=submit.disabled=true;status.textContent='Salvando…';
     try{
       await backend(key,v);
       if(g!==session)return;
       if(v)values.set(key,v);else values.delete(key);
       status.textContent=v?'Data de início salva.':'Data de início retirada.';
       window.dispatchEvent(new Event('audit-inicios-saved'));
     }catch{if(g===session)status.textContent='Não foi possível confirmar a gravação. Tente novamente.';}
     finally{if(g===session){pending.delete(key);input.disabled=submit.disabled=false;}}
   };
   return form;
 }
 function actions(y,categories){
   return [...values].flatMap(([k,data])=>{
     const v=known.get(k);
     return Number(data.slice(0,4))===y&&v&&categories[v.index]?[{data,setor:v.sector,titulo:'Ação 5W2H · '+categories[v.index],key:k}]:[];
   });
 }
 window.portalInicioAuditoria=Object.freeze({reset,begin,form,actions,canWrite:(k,v)=>keyPattern.test(k)&&known.has(k)&&(v===''||date(v)&&v<=today())});
})();
