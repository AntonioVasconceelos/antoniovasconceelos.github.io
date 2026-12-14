(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const status=get('comStatus'),output=get('comResultados'),source=get('comFonteCab');let goMonth=null;
  if(!status||!output)return;
  const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const labels={S:'Ata registrada',N:'Sem ata registrada', '-':'Sem informação'};
  const symbols={S:'✓',N:'×','-':'–'};
  const cls={S:'com-sim',N:'com-nao','-':'com-none'};
  const el=(tag,style,txt)=>{const x=document.createElement(tag);if(style)x.className=style;if(txt!=null)x.textContent=txt;return x;};
  const box=(title,desc)=>{const x=el('section','panel');x.append(el('h2','',title));if(desc)x.append(el('p','sub',desc));return x;};
  function empty(msg){goMonth=null;if(source)source.textContent='';status.textContent=msg;status.hidden=false;output.hidden=true;output.replaceChildren();}
  function render(data){
    const entries=data.comissoes.filter(x=>typeof x?.nome==='string'&&Array.isArray(x.status)&&x.status.length===12);
    if(!entries.length){empty('Não há comissões neste recorte.');return;}
    const result=(x,i)=>Object.hasOwn(labels,x.status[i])?x.status[i]:'-';
    const tallies=months.map((_,i)=>entries.reduce((acc,x)=>(acc[result(x,i)]++,acc),{S:0,N:0,'-':0}));
    const legend=el('div','legend');
    for(const k of Object.keys(labels))legend.append(el('span','tag '+cls[k],symbols[k]+' '+labels[k]));
    const readme=box('Como ler este painel','Janeiro a agosto: atas por mês da reunião. Setembro a dezembro: farol por mês de referência. Os dois critérios não são diretamente comparáveis.');
    if(source)source.textContent='Fonte: Power BI · Atualizado em '+data.atualizado;
    readme.append(legend,el('p','hint','Dezembro é parcial. “Sem ata registrada” descreve o BI, não comprova que havia obrigação de reunião ou que ela não aconteceu.'));
    const publications=data.atualizado==='10/12/2026'?[16,15,15,16,17,18,16,15,14,15,16,null]:null;
    const novemberDays=[['11/11',2],['17/11',1],['18/11',3],['19/11',1],['23/11',2],['24/11',3],['25/11',4]];
    const review=box('Revisão dos lançamentos','Hospital Family · Conferência em 14/12/2026, com dados do BI atualizados em 10/12/2026.');
    if(data.atualizado==='10/12/2026'){
      const list=el('ul','items');
      for(const t of [
        'Junho: 18 lançamentos, mas 17 comissões com ata. Protocolos Clínicos tem dois registros no mês.',
        'Janeiro: um registro do Comitê Transfusional tem título de dezembro de 2025. Confirme o período da ata no Interact.',
        'Há registros que o BI lista sem anexo. Lançamento registrado não comprova a validade da ata ou do anexo.',
        'TEV e Equipe Multiprofissional de Terapia Antineoplásica: nenhum lançamento no recorte revisado. Confirme a aplicabilidade à unidade antes de classificar como descumprimento.',
        'Novembro: 16 atas por mês da reunião e 7 comissões com ata na competência novembro. As 12 restantes estão sem ata nessa competência, o que não significa ausência de lançamento por mês da reunião.',
        'Dezembro é parcial. Na matriz por competência, nenhuma comissão tinha ata na atualização consultada.'
      ])list.append(el('li','',t));
      const bi=el('a','','Abrir relatório de origem no Power BI');bi.href='https://app.powerbi.com/groups/me/reports/e5198fac-75dd-4775-9da3-a80eaf33d3cf/3bc3effd791934503cd4?ctid=77d68323-6f4b-460f-8aae-d32c654ec490&experience=power-bi';bi.target='_blank';bi.rel='noopener noreferrer';
      review.append(list,bi);
    }else{review.replaceChildren();}
    const chart=box('Comissões com ata por mês','Toque em um mês no gráfico para abrir a lista. Cada barra representa '+entries.length+' comissões e comitês.');
    const scroll=el('div','scroll com-chart-scroll'),bars=el('div','com-bars');
    const matrix=box('Mapa anual por comissão','Deslize para os lados para ver o ano inteiro ou use o filtro de trimestre. Toque numa célula para abrir o mês.');
    const toolbar=el('div','tools noprint'), group=el('div','idoso-select'), select=el('select'), label=el('label','','Trimestre');
    select.id='comTrim';label.htmlFor=select.id;
    for(const [v,l] of [['0','Ano inteiro'],['1','1º trimestre'],['2','2º trimestre'],['3','3º trimestre'],['4','4º trimestre']]){const o=el('option','',l);o.value=v;select.append(o);}
    group.append(label,select);toolbar.append(group);
    const matrixBody=el('div','scroll');matrix.append(toolbar,matrixBody);
    const detail=box('Detalhes do mês');detail.id='comDetalhes';detail.setAttribute('aria-label','Detalhes do mês');
    const choice=el('div','idoso-select noprint'), ml=el('label','','Mês'), ms=el('select');ms.id='comMes';ml.htmlFor=ms.id;
    months.forEach((m,i)=>{const o=el('option','',m);o.value=String(i);ms.append(o);});choice.append(ml,ms);
    const caption=el('p','sub'), columns=el('div','com-details');caption.setAttribute('aria-live','polite');
    const byMeeting=el('div');detail.append(choice,caption,byMeeting,columns);
    const statusEls=[];let chosen=10;
    function choose(i,go=false){
      chosen=i;ms.value=String(i);
      statusEls.forEach((e,j)=>e.setAttribute('aria-pressed',String(j===chosen)));
      const t=tallies[i];caption.textContent=months[i]+(i===11?' · parcial até '+data.atualizado:'')+' · '+t.S+' com ata · '+t.N+' sem ata · '+t['-']+' sem informação.';
      byMeeting.replaceChildren();
      if(publications && Number.isInteger(publications[i])){
        byMeeting.append(el('p','tag neutral',publications[i]+' atas por mês da reunião'));
        if(i===10){
          const d=el('details','module-disclosure');
          d.append(el('summary','','Ver a distribuição das 16 atas por data de reunião'));
          d.append(window.portalDados.table('Reuniões de novembro',['Data da reunião','Atas publicadas'],novemberDays));
          byMeeting.append(d);
        }
      }
      columns.replaceChildren();
      for(const k of Object.keys(labels)){
        const col=el('div','com-detail '+cls[k]),list=el('ul','items');col.append(el('h3','',labels[k]+' ('+t[k]+')'));
        for(const x of entries.filter(x=>result(x,i)===k)){
          const d=i<8&&k==='S'&&Number(x.historico?.[i])>1?' · '+x.historico[i]+' atas':'';
          list.append(el('li','',x.nome+d));
        }
        if(t[k])col.append(list);else col.append(el('p','','Nenhuma neste grupo.'));
        columns.append(col);
      }
      if(go){detail.scrollIntoView({behavior:'auto',block:'start'});ms.focus({preventScroll:true});}
    }
    function drawMap(){
      const f=Number(select.value), idx=months.map((_,i)=>i).filter(i=>!f||Math.floor(i/3)+1===f);
      const table=el('table','com-map');const thead=el('thead'),hr=el('tr');hr.append(el('th','','Comissão ou comitê'));
      for(const i of idx){const h=el('th','',months[i].slice(0,3)+(i===11?'*':''));h.scope='col';h.title=months[i];hr.append(h);}
      thead.append(hr);table.append(thead);const tbody=el('tbody');
      for(const x of entries){
        const tr=el('tr');const c=el('th','',x.nome);c.scope='row';tr.append(c);
        for(const i of idx){
          const k=result(x,i), td=el('td'),button=el('button',cls[k],symbols[k]);button.type='button';
          button.setAttribute('aria-label',x.nome+' · '+months[i]+': '+labels[k]);button.title=labels[k];button.onclick=()=>choose(i,true);
          td.append(button);tr.append(td);
        }
        tbody.append(tr);
      }
      table.append(tbody);matrixBody.replaceChildren(table);
    }
    months.forEach((m,i)=>{
      const t=tallies[i], b=el('button','com-bar'+(i===8?' com-cut':''));b.type='button';
      b.setAttribute('aria-label',m+': '+t.S+' com ata, '+t.N+' sem ata, '+t['-']+' sem informação'+(i===11?' (parcial)':''));
      const track=el('span','com-stack');track.setAttribute('aria-hidden','true');
      for(const k of ['-','N','S'])if(t[k]){const segment=el('span',cls[k]);segment.style.flexGrow=String(t[k]);track.append(segment);}
      b.append(el('strong','',String(t.S)),track,el('small','',m.slice(0,3)+(i===11?'*':'')));b.onclick=()=>choose(i,true);bars.append(b);statusEls.push(b);
    });
    scroll.append(bars);chart.append(scroll,el('p','hint','Jan–Ago: mês da reunião · Set–Dez: mês de referência · * parcial.'));
    chart.append(window.portalDados.table('Situação das atas por mês',['Mês','Comissões com ata','Comissões sem ata','Sem informação','Critério da matriz','Atas por mês da reunião'],months.map((m,i)=>[m+(i===11?' · parcial':''),tallies[i].S,tallies[i].N,tallies[i]['-'],i<8?'Mês da reunião':'Mês de referência',publications?.[i]??'—'])));
    if (publications) chart.append(el('p','hint','Atas por mês da reunião: contagem de registros na página de lançamentos do BI, mesmo quando a competência diverge. —: sem valor exibido.'));
    ms.onchange=()=>choose(Number(ms.value));select.onchange=drawMap;
    const mapDisclosure=el('details','module-disclosure module-map-disclosure');mapDisclosure.open=!matchMedia('(max-width:650px)').matches;
    mapDisclosure.append(el('summary','','Mapa anual por comissão'),matrix);
    const notes=el('details','module-disclosure com-context');notes.append(el('summary','','Critérios e legenda'),readme);
    goMonth=i=>{if(Number.isInteger(i)&&i>=0&&i<12)choose(i);};
    output.replaceChildren(chart,detail,...(review.childElementCount?[review]:[]),notes,mapDisclosure);status.hidden=true;output.hidden=false;drawMap();choose(chosen);
  }
  window.portalComissoes=Object.freeze({
    openMonth:i=>goMonth?.(i),
    show(d){if(d?.ano===2026&&d.unidade==='Hospital Family'&&Array.isArray(d.comissoes))render(d);else empty('Não há dados confirmados para 2026.');},
    error(){empty('Não foi possível carregar as comissões nesta sessão.');},
    reset(){empty('Carregando as comissões…');}
  });
})();
