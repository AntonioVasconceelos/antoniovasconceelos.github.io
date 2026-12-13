(() => {
 'use strict';
 const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;};
 const svg=(tag,a,v)=>{const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,y] of Object.entries(a))x.setAttribute(k,String(y));if(v!=null)x.textContent=v;return x;};
 const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
 const valid=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100;
 const percent=v=>valid(v)?number.format(v)+'%':'Sem dado';
 function table(title,columns,rows,label='Ver tabela'){
   const block=make('details',null,'data-table-disclosure'),wrap=make('div',null,'data-table-scroll'),t=make('table',null,'data-table');
   block.append(make('summary',label),wrap);
   wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',title);
   t.append(make('caption',title));
   const head=make('thead'),hrow=make('tr');
   for(const col of columns){const th=make('th',col);th.scope='col';hrow.append(th);}
   head.append(hrow);t.append(head);
   const body=make('tbody');for(const row of rows){const tr=make('tr');row.forEach((v,i)=>{const cell=make(i?'td':'th',v==null?'Sem dado':v);if(!i)cell.scope='row';tr.append(cell);});body.append(tr);}
   t.append(body);wrap.append(t);
   const csv=make('button','Baixar CSV deste gráfico','data-export-csv noprint');csv.type='button';
   csv.onclick=()=>{
     if(document.body.classList.contains('locked'))return;
     const section=block.closest('#auditoriaModulo,#metas,#notificacoes,#comissoes,#idoso,#termometro,#protocolos');
     const ctx=window.portalRecorte?.context?.();
     const source=section?.querySelector('.module-source')?.textContent?.trim()||section?.querySelector('h1')?.textContent?.trim()||'Não informado';
     const meta=[['Gráfico',title],['Unidade','Hospital Family'],['Fonte',source]];
     if(ctx&&section?.id===ctx.section)meta.push(['Filtro da tela',String(ctx.y)+' · '+(ctx.m?String(ctx.m).padStart(2,'0'):'Ano inteiro')+(ctx.s?' · '+ctx.s:'')]);
     const safe=v=>{
       let raw=v instanceof Node?v.textContent:String(v??'');
       if(/^[\s\uFEFF]*[=+\-@]/.test(raw)&&!/^[-+]?\d+(?:[.,]\d+)?%?$/.test(raw))raw="'"+raw;
       if(/^[\t\r\n]/.test(raw))raw="'"+raw;
       return '"'+raw.replace(/"/g,'""')+'"';
     };
     const out=[...meta,[],columns,...rows].map(r=>r.map(safe).join(';')).join('\r\n');
     const url=URL.createObjectURL(new Blob(['\uFEFF'+out],{type:'text/csv;charset=utf-8'}));
     const a=make('a');a.href=url;a.download=(title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,75)||'grafico')+'.csv';
     document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
   };
   block.append(csv);return block;
 }
 function method(rows,title='Como ler e acompanhar'){
   const details=make('details',null,'data-method'),list=make('dl');
   details.append(make('summary',title),list);
   for(const [key,v] of rows){const row=make('div');row.append(make('dt',key),make('dd',v));list.append(row);}
   return details;
 }
 function series({title,points,metric='Resultado',target=null,onPick}){
   const root=make('div',null,'data-series'),scroll=make('div',null,'data-series-scroll'),frame=make('div',null,'data-series-frame'),W=720,H=176,l=46,r=695,t=12,b=147;
   const step=(r-l)/Math.max(points.length-1,1);
   const x=i=>l+i*step,y=n=>b-n*(b-t)/100;
   const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':title+' · escala 0 a 100%. Valores mensais disponíveis na tabela.'});
   for(const v of [0,25,50,75,100])graph.append(svg('line',{x1:l,x2:r,y1:y(v),y2:y(v),class:'data-gridline'}),svg('text',{x:l-7,y:y(v)+4,'text-anchor':'end'},v+'%'));
   if(valid(target))graph.append(svg('line',{x1:l,x2:r,y1:y(target),y2:y(target),class:'data-goal'}),svg('text',{x:l+5,y:y(target)-5,class:'data-goal-label'},'Meta '+target+'%'));
   let prev=null;
   const picks=make('div',null,'data-series-picks noprint');
   for(const [i,p] of points.entries()){
     const cx=x(i),v=p.value;graph.append(svg('text',{x:cx,y:H-6,'text-anchor':'middle'},p.short??p.name.slice(0,3)));
     if(valid(v)){
       if(prev)graph.append(svg('line',{x1:prev[0],y1:prev[1],x2:cx,y2:y(v),class:p.partial||prev[2]?'data-line data-partial':'data-line'}));
       const mark=svg('circle',{cx,cy:y(v),r:4.5,class:p.partial?'data-point data-partial':'data-point'});
       mark.append(svg('title',{},p.name+': '+percent(v)+(p.partial?' · parcial':'')));graph.append(mark);prev=[cx,y(v),p.partial];
     }else prev=null;
     if(onPick){
       const btn=make('button',null,'data-series-hit');btn.type='button';btn.dataset.point=String(i);
       btn.setAttribute('aria-label',p.name+': '+percent(v)+(p.partial?', período parcial':''));
       btn.setAttribute('aria-pressed',String(Boolean(p.selected)));btn.onclick=()=>onPick(i);picks.append(btn);
     }
   }
   if(onPick){
     const half=step/2;
     picks.style.left=((l-half)/W*100)+'%';picks.style.width=(step*points.length/W*100)+'%';
     picks.style.gridTemplateColumns='repeat('+points.length+',minmax(0,1fr))';
   }
   frame.append(graph,picks);scroll.append(frame);root.append(scroll);
   root.append(table(title,['Mês',metric,'Situação'],points.map(p=>[
     p.name,percent(p.value),p.partial?'Período parcial':valid(p.value)?(valid(target)?p.value<target?'Abaixo da meta':'Na meta ou acima':'Informado'):'Sem dado'
   ])));
   return root;
 }
 window.portalDados=Object.freeze({table,method,series,percent});
})();
