(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const status=get('comStatus'),output=get('comResultados'),source=get('comFonteCab');let goMonth=null;
  if(!status||!output)return;
  const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const labels={S:'Com ata',N:'Sem ata', '-':'Não exibido no Farol'};
  const symbols={S:'✓',N:'', '-':'–'};
  const cls={S:'com-sim',N:'com-nao','-':'com-none'};
  const el=(tag,style,txt)=>{const x=document.createElement(tag);if(style)x.className=style;if(txt!=null)x.textContent=txt;return x;};
  const box=(title,desc)=>{const x=el('section','panel');x.append(el('h2','',title));if(desc)x.append(el('p','sub',desc));return x;};
  function empty(msg){goMonth=null;if(source)source.textContent='';status.textContent=msg;status.hidden=false;output.hidden=true;output.replaceChildren();}
  function render(data){
    const previous = data.farol;
    const latest = previous?.atualizacao20261228;
    const f = latest && Array.isArray(latest.linhas) && latest.linhas.every(x=>typeof x.nome==='string' && /^[0-9]{12}$/.test(x.meses)) ? latest : previous;
    if (!f || f.ano!==2026 || f.unidade!=='Hospital Family' || f.criterio!=='Farol de Entrega das Atas' || !Array.isArray(f.linhas) || !f.linhas.length || !f.linhas.every(x=>typeof x.nome==='string' && /^[0-9]{11,12}$/.test(x.meses))) {
      empty('O Farol de entrega das atas não está disponível nesta sessão. Nenhuma ausência foi presumida.');return;
    }
    const entries=f.linhas;
    const qtd=(x,i)=>i>=x.meses.length?null:Number(x.meses[i]);
    const decKnown=entries.every(x=>x.meses.length===12);
    const result=(x,i)=>qtd(x,i)===null?'-':qtd(x,i)>0?'S':'N';
    const tallies=months.map((_,i)=>entries.reduce((acc,x)=>(acc[result(x,i)]++,acc.atas+=qtd(x,i)??0,acc),{S:0,N:0,'-':0,atas:0}));
    const legend=el('div','legend');
    for(const k of Object.keys(labels))legend.append(el('span','tag '+cls[k],k==='S'?'Número = quantidade de atas':k==='N'?'Vermelho vazio = sem ata':symbols[k]+' '+labels[k]));
    const readme=box('Como ler este painel','Fonte única: Farol de Entrega das Atas · Hospital Family · Ano exibido no BI: 2026.');
    if(source)source.textContent='Fonte: Power BI · Farol de Entrega das Atas · Atualizado em '+f.atualizado;
    readme.append(legend,el('p','hint','A contagem considera apenas as comissões exibidas no Farol. '+(decKnown?'Dezembro parcial: atas registradas no BI de 28/12/2026.':'Dezembro não aparece na matriz da fonte consultada e não foi contado como pendência.')+''));
    const review=el('section','panel');
    const bi=el('a','','Abrir o Farol no Power BI');
    bi.href='https://app.powerbi.com/groups/me/reports/e5198fac-75dd-4775-9da3-a80eaf33d3cf/3bc3effd791934503cd4?ctid=77d68323-6f4b-460f-8aae-d32c654ec490&experience=power-bi';
    bi.target='_blank';bi.rel='noopener noreferrer';review.append(bi);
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
    detail.append(choice,caption,columns);
    const statusEls=[];let chosen=decKnown?11:10;
    function choose(i,go=false){
      chosen=i;ms.value=String(i);
      statusEls.forEach((e,j)=>e.setAttribute('aria-pressed',String(j===chosen)));
      const t=tallies[i];caption.textContent=i===11&&!decKnown?'Dezembro · não exibido no Farol da fonte consultada.':months[i]+(i===11?' · parcial':'')+' · '+t.atas+' atas · '+t.S+' comissões com ata · '+t.N+' sem ata.';
      columns.replaceChildren();
      for(const k of Object.keys(labels)){
        const col=el('div','com-detail '+cls[k]),list=el('ul','items');col.append(el('h3','',labels[k]+' ('+t[k]+')'));
        for(const x of entries.filter(x=>result(x,i)===k)){
          const d=k==='S'?' · '+qtd(x,i)+(qtd(x,i)===1?' ata':' atas'):'';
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
          const k=result(x,i), td=el('td'),button=el('button',cls[k],k==='S'?String(qtd(x,i)):symbols[k]);button.type='button';
          button.setAttribute('aria-label',x.nome+' · '+months[i]+': '+(k==='S'?qtd(x,i)+' ata(s)':labels[k]));button.title=labels[k];button.onclick=()=>choose(i,true);
          td.append(button);tr.append(td);
        }
        tbody.append(tr);
      }
      table.append(tbody);matrixBody.replaceChildren(table);
    }
    months.forEach((m,i)=>{
      const t=tallies[i], b=el('button','com-bar'+(i===11?' com-cut':''));b.type='button';
      b.setAttribute('aria-label',m+': '+t.S+' com ata, '+t.N+' sem ata, '+t['-']+' sem informação'+(i===11?' (parcial)':''));
      const track=el('span','com-stack');track.setAttribute('aria-hidden','true');
      for(const k of ['-','N','S'])if(t[k]){const segment=el('span',cls[k]);segment.style.flexGrow=String(t[k]);track.append(segment);}
      b.append(el('strong','',i===11&&!decKnown?'—':String(t.S)),track,el('small','',m.slice(0,3)+(i===11?'*':'')));b.onclick=()=>choose(i,true);bars.append(b);statusEls.push(b);
    });
    scroll.append(bars);chart.append(scroll,el('p','hint',decKnown?'* Dezembro: período parcial, conforme BI de 28/12/2026.':'* Dezembro: coluna não exibida na atualização do BI.'));
    chart.append(window.portalDados.table('Situação das atas por mês',['Mês do Farol','Quantidade de atas','Comissões com ata','Comissões sem ata'],months.map((m,i)=>[i===11?m+(decKnown?' · parcial':' · não exibido'):m,i===11&&!decKnown?'—':tallies[i].atas,i===11&&!decKnown?'—':tallies[i].S,i===11&&!decKnown?'—':tallies[i].N])));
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
