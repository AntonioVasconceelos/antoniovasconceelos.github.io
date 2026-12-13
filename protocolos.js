(() => {
  'use strict';
  const target = document.getElementById('protocolosResultados');
  const sourceStatus = document.getElementById('protocolosStatus');
  if (!target || !sourceStatus) return;

  const catalog = [['sepse', 'Sepse'], ['hpp', 'HPP'], ['dor', 'Dor Torácica'], ['tev', 'TEV']];
  const months = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const short = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const nfmt = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 4});
  const period = m => m === 0 ? 'Consolidado de 2026' : months[m - 1] + ' de 2026';
  const num = x => typeof x === 'number' && Number.isFinite(x);
  const str = x => typeof x === 'string' ? x.trim() : '';
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const svg = (tag, opts, text) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(opts).forEach(([k, v]) => node.setAttribute(k, v));
    if (text != null) node.textContent = text;
    return node;
  };
  const sign = (val, unit = '') => {
    if (val == null || val === '') return 'Sem dado';
    if (!num(val)) return String(val);
    return nfmt.format(val) + (unit === '%' ? '%' : unit ? ' ' + unit : '');
  };
  function panel(title, text, cls = '') {
    const p = el('section', null, 'panel protocolos-panel ' + cls);
    p.append(el('h2', title));
    if (text) p.append(el('p', text, 'sub'));
    return p;
  }
  function labelOfProtocol(key) { return catalog.find(([k]) => k === key)[1]; }
  let data = null, active = 'sepse', filter = 0, metricKey = '';
  let menu, monthsCtl, metricCtl, heading, content, state;
  let dimensionControl;

  function shape(raw) {
    const list = new Map();
    for (const [key] of catalog) {
      const src = raw?.protocolos?.[key];
      if (!src || typeof src !== 'object') continue;
      const periods = new Map();
      for (const record of Array.isArray(src.periodos) ? src.periodos : []) {
        const m = record?.mes;
        if (!Number.isInteger(m) || m < 0 || m > 12 || periods.has(m)) continue;
        const groups = [];
        const perPeriod = new Map();
        const repeated = new Map();
        for (const g of Array.isArray(record.grupos) ? record.grupos : []) {
          const title = str(g?.titulo) || 'Indicadores';
          const rows = [];
          for (const row of Array.isArray(g?.linhas) ? g.linhas : []) {
            const name = str(row?.nome);
            if (!name) continue;
            const unit = str(row.unidade);
            const rawVal = row.valor;
            const value = num(rawVal) ? rawVal : str(rawVal) || null;
            const base = JSON.stringify([title, name, unit]);
            const order = (repeated.get(base) || 0) + 1;
            repeated.set(base, order);
            const id = JSON.stringify([title, name, unit, order]);
            const note = str(row.nota);
            const metric = {id, title, name, unit, value, order, note};
            rows.push(metric);
            perPeriod.set(id, metric);
          }
          const note = str(g?.nota);
          if (rows.length || note) groups.push({title, note, rows});
        }
        periods.set(m, {groups, perPeriod, note: str(record.nota), partial: record.parcial === true, semDado: record.semDado === true});
      }
      const metrics = new Map();
      for (let m = 1; m <= 12; m++) {
        const item = periods.get(m);
        if (!item || item.semDado) continue;
        for (const [id, row] of item.perPeriod) if (num(row.value) && !metrics.has(id)) metrics.set(id, row);
      }
      list.set(key, {periods, metrics, ref: str(src.referencia), notes: (Array.isArray(src.notas) ? src.notas : []).map(str).filter(Boolean), semDado: str(src.semDado)});
    }
    return list;
  }

  function selectOption(value, label) { const option = el('option', label); option.value = String(value); return option; }
  function mount() {
    menu = el('div', null, 'protocolos-menu'); menu.setAttribute('role','group'); menu.setAttribute('aria-label','Protocolos clínicos');
    for (const [key, title] of catalog) {
      const b = el('button', title); b.type = 'button'; b.dataset.protocolo = key;
      b.addEventListener('click', () => { active = key; metricKey = ''; render(); });
      menu.append(b);
    }
    monthsCtl = el('select');
    monthsCtl.id = 'protocolosPeriodo';
    monthsCtl.append(selectOption(0, 'Ano inteiro'), ...months.map((m, i) => selectOption(i + 1, m)));
    monthsCtl.addEventListener('change', () => { filter = Number(monthsCtl.value); draw(); });
    const monthLabel = el('label', 'Período');
    monthLabel.htmlFor = monthsCtl.id;
    metricCtl = el('select');
    metricCtl.id = 'protocolosIndicador';
    metricCtl.addEventListener('change', () => { metricKey = metricCtl.value; draw(); });
    const metricLabel = el('label', 'Indicador no gráfico');
    metricLabel.htmlFor = metricCtl.id;
    dimensionControl = el('div', null, 'protocolos-field');
    dimensionControl.append(metricLabel, metricCtl);
    const monthControl = el('div', null, 'protocolos-field'); monthControl.append(monthLabel, monthsCtl);
    const toolbar = el('div', null, 'protocolos-toolbar');
    const fields = el('div', null, 'protocolos-fields');
    fields.append(monthControl, dimensionControl); toolbar.append(menu, fields);
    heading = el('p', null, 'source-label protocolos-source');
    state = el('p', null, 'protocolos-sr');
    state.setAttribute('role','status');
    content = el('div', null, 'protocolos-body');
    target.replaceChildren(toolbar, heading, state, content);
  }

  function table(caption, headers, rows) {
    if (window.portalDados?.table) return window.portalDados.table(caption, headers, rows, 'Ver tabela mensal');
    const details = el('details', null, 'data-table-disclosure');
    const wrap = el('div', null, 'protocolos-table-wrap'); wrap.tabIndex = 0;
    wrap.setAttribute('role','region'); wrap.setAttribute('aria-label',caption);
    const tbl = el('table');
    tbl.append(el('caption', caption));
    const head = el('thead'), tr = el('tr');
    headers.forEach(v => { const th = el('th', v); th.scope = 'col'; tr.append(th); });
    head.append(tr); tbl.append(head);
    const body = el('tbody');
    rows.forEach(vals => { const r = el('tr'); vals.forEach((v,i) => { const cell = el(i ? 'td' : 'th', v); if (!i) cell.scope = 'row'; r.append(cell); }); body.append(r); });
    tbl.append(body); wrap.append(tbl); details.append(el('summary','Ver tabela mensal'),wrap);
    return details;
  }
  function yearChart(proto, row) {
    const title = row.name + (row.order > 1 ? ' ('+row.order+')' : '');
    const values = months.map((_, i) => {
      const rec = proto.periods.get(i + 1);
      const r = rec?.perPeriod.get(row.id);
      return !rec?.semDado && num(r?.value) ? r.value : null;
    });
    const cap = panel('Evolução mensal', title + ' · ' + row.title, 'protocolos-trend');
    const known = values.filter(num);
    const isPercent = row.unit === '%' && known.every(n => n >= 0 && n <= 100);
    const lower = isPercent ? 0 : Math.min(0, ...known);
    const upper = isPercent ? 100 : Math.max(0, ...known);
    const stepDomain = (upper - lower) || 1;
    const top = 20, bottom = 153, start = 72, finish = 720, width = 750, height = 187;
    const x = i => start + i * (finish - start) / 11;
    const y = value => bottom - (value - lower) / stepDomain * (bottom - top);
    const graph = svg('svg', {viewBox: '0 0 750 187', role:'img', 'aria-label': title + ' de janeiro a dezembro. Consulte a tabela para os valores.'});
    const ticks = [...new Set([lower, lower + (upper - lower)/2, upper])];
    for (const value of ticks) {
      graph.append(svg('line', {x1:start, y1:y(value),x2:finish,y2:y(value),class:'protocolos-axis'}));
      graph.append(svg('text', {x:start-8,y:y(value)+4,'text-anchor':'end',class:'protocolos-axis-label'}, sign(value,row.unit)));
    }
    let previous = null;
    for (let i = 0; i < 12; i++) {
      const v = values[i], part = proto.periods.get(i + 1)?.partial;
      if (i + 1 === filter) graph.append(svg('rect',{x:x(i)-24,y:top,width:48,height:bottom-top,class:'protocolos-selection'}));
      graph.append(svg('text',{x:x(i),y:bottom+20,'text-anchor':'middle',class:'protocolos-axis-label'},short[i]+(part?'*':'')));
      if (v == null) { previous = null; continue; }
      if (previous) graph.append(svg('line',{x1:previous.x,y1:previous.y,x2:x(i),y2:y(v),class:'protocolos-path'+(part || previous.part ? ' protocolos-partial' : '')}));
      graph.append(svg('circle',{cx:x(i),cy:y(v),r:5,class:'protocolos-point'+(part?' protocolos-partial':'')}));
      previous = {x:x(i), y:y(v), part};
    }
    const region = el('div', null, 'protocolos-chart-wrap');
    region.tabIndex = 0; region.setAttribute('role', 'region'); region.setAttribute('aria-label','Gráfico mensal rolável');
    region.append(graph);
    const buttons = el('div', null, 'protocolos-month-buttons');
    buttons.setAttribute('role','group'); buttons.setAttribute('aria-label','Abrir resultados do mês');
    months.forEach((m,i) => {
      const partial = proto.periods.get(i + 1)?.partial;
      const b = el('button',short[i]+(partial?'*':''));
      b.type='button'; b.dataset.mes = String(i+1);
      b.setAttribute('aria-pressed', String(filter === i + 1));
      b.setAttribute('aria-label', m + ': ' + sign(values[i],row.unit) + (partial?' (parcial)':'') + '. Abrir resultados.');
      b.addEventListener('click', () => {
        filter = i + 1; monthsCtl.value = String(filter); draw();
        content.querySelector('[data-mes="'+filter+'"]')?.focus({preventScroll:true});
      });
      buttons.append(b);
    });
    cap.append(region, buttons,
      el('p','Meses sem valor deixam lacunas na linha; zero é mostrado como valor. O asterisco indica período parcial.','hint'),
      table('Valores mensais · ' + title, ['Mês','Valor'], months.map((m,i) => [m + (proto.periods.get(i + 1)?.partial ? ' (parcial)' : ''),sign(values[i],row.unit)])));
    return cap;
  }

  function draw() {
    const proto = data.get(active);
    const label = labelOfProtocol(active);
    const current = period(filter);
    const rec = proto?.periods.get(filter);
    const partial = rec?.partial ? ' · parcial' : '';
    state.textContent = label + ' · ' + current + partial;
    const title = panel(current + partial, label + ' · Hospital Family', 'protocolos-details');
    const line = proto?.periods.get(filter);
    if (line?.note) title.append(el('p',line.note,'hint'));
    if (!line || line.semDado || !line.groups.length) title.append(el('p',
      proto?.semDado || (!proto ? 'Dados verificados deste protocolo ainda não estão disponíveis.'
        : filter === 0 ? 'O BI não disponibilizou um consolidado anual neste recorte. Selecione um mês para consultar os dados disponíveis.'
          : 'Não há resultado do BI disponível para este mês.'), 'empty'));
    else for (const group of line.groups) {
      const sect = el('section', null, 'protocolos-group');
      sect.append(el('h3', group.title));
      if (group.note) sect.append(el('p',group.note,'hint'));
      const dl = el('dl', null, 'protocolos-metrics');
      for (const row of group.rows) {
        const card = el('div', null, 'protocolos-metric' + (row.value == null ? ' protocolos-missing' : ''));
        card.append(el('dt',row.name + (row.order > 1 ? ' ('+row.order+')' : '')),
          el('dd',sign(row.value,row.unit)));
        if (row.note) card.append(el('dd',row.note,'protocolos-metric-note'));
        dl.append(card);
      }
      if (dl.children.length) sect.append(dl);
      title.append(sect);
    }
    const charts = proto?.metrics.get(metricKey);
    const additions = window.portalAcoesProtocolos?.blocks(active,filter,proto,m=>{
      filter=m;monthsCtl.value=String(m);draw();
      const follow=document.getElementById('protocolosPlanos');if(follow){follow.tabIndex=-1;follow.focus({preventScroll:true});follow.scrollIntoView({block:'start'});}
    })||[];
    const children = additions.length
      ? charts?[...additions,yearChart(proto,charts),title]:[...additions,title]
      : charts?[title,yearChart(proto,charts)]:[title];
    if (proto?.notes.length) {
      const info = el('details', null, 'protocolos-notes');
      info.append(el('summary','Como ler os dados'));
      const list = el('ul'); proto.notes.forEach(note => list.append(el('li',note))); info.append(list); children.push(info);
    }
    content.replaceChildren(...children);
  }
  function render() {
    const proto = data.get(active);
    for (const b of menu.children) b.setAttribute('aria-pressed',String(b.dataset.protocolo===active));
    heading.textContent = proto?.ref ? 'Fonte: ' + (/^Power BI\b/i.test(proto.ref)?proto.ref:'Power BI · '+proto.ref) : '';
    heading.hidden = !proto?.ref;
    for (const [i,o] of [...monthsCtl.options].entries()) {
      o.textContent = i === 0 ? 'Ano inteiro' : months[i-1];
      if (proto?.periods.get(i)?.partial) o.textContent += ' (parcial)';
    }
    monthsCtl.value = String(filter);
    monthsCtl.disabled = !proto;
    const choices = [...(proto?.metrics || [])];
    dimensionControl.hidden = !choices.length;
    metricCtl.replaceChildren(...choices.map(([id,r]) => selectOption(id,r.title+' · '+r.name + (r.order > 1 ? ' ('+r.order+')' : '')+(r.unit?' ('+r.unit+')':''))));
    if (!proto?.metrics.has(metricKey)) metricKey = choices[0]?.[0] || '';
    metricCtl.value = metricKey;
    draw();
  }
  function setStatus(text) { window.portalAcoesProtocolos?.setContext(null,null);data = null; target.hidden = true; target.replaceChildren(); sourceStatus.textContent = text; sourceStatus.hidden = false; }
  function show(input,records,save) {
    if (!input || input.ano !== 2026 || input.unidade !== 'Hospital Family' || !input.protocolos || typeof input.protocolos !== 'object') {
      setStatus('Dados verificados dos protocolos clínicos ainda não estão disponíveis.'); return;
    }
    window.portalAcoesProtocolos?.setContext(records,save);
    data = shape(input);
    active = catalog.find(([key]) => [...(data.get(key)?.periods.values() || [])].some(p => !p.semDado && p.groups.length))?.[0] || 'sepse';
    filter = 0; metricKey = ''; sourceStatus.hidden = true; target.hidden = false; mount(); render();
  }
  window.portalProtocolos = Object.freeze({
    show,
    openFollow(id){
      if(!data||!window.portalAcoesProtocolos?.allows(id))return false;
      const [k,m]=id.split('-');if(!data.has(k))return false;
      active=k;filter=Number(m);metricKey='';render();
      const p=target.querySelector('[data-follow-id="'+id+'"]');
      const dest=p||document.getElementById('protocolosPlanos');
      if(p)p.open=true;
      requestAnimationFrame(()=>{dest?.scrollIntoView({block:'start'});const f=p?.querySelector('summary')||dest;if(f){if(!p)f.tabIndex=-1;f.focus({preventScroll:true});}});
      return !!p;
    },
    reset: () => setStatus('Carregando protocolos clínicos…'),
    error: () => setStatus('Não foi possível carregar os protocolos nesta sessão. Saia e entre novamente para tentar de novo.')
  });
})();
