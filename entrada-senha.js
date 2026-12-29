(() => {
  'use strict';
  const ui=id=>document.getElementById(id);
  const query=new URLSearchParams(location.search);
  if(query.has('configurar')){
    if(location.hostname.toLowerCase()==='antoniovasconceelos.github.io'){
      location.replace('https://antoniovasconcelos-painel.jocoselamp4096.chatgpt.site/?configurar=1');
      return;
    }
    import('./firebase-auditoria.js?v=entrada6').catch(()=>{
      ui('acessoStatus').textContent='Não foi possível abrir a configuração do Google. Volte para a entrada por senha.';
    });
    return;
  }
  const emailField=ui('loginEmail'), passwordField=ui('senhaPainel'), button=ui('entrarBotao'), form=ui('entrarSenha');
  const loginStatus=ui('acessoStatus');
  form.after(loginStatus);
  const status=message=>{loginStatus.textContent=message};
  const validEmail=email=>typeof email==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&email.length<=254;
  const storageKey='conta-painel-auditoria', sessionKey='painel-conta-em-configuracao';
  const apiKey='AIzaSyDYjcbvT5mhxg25KrPFb_rZS_mtX0Cbn5w', base='https://painel-de-indicadores-demo-default-rtdb.firebaseio.com';
  const emailLabel=ui('loginEmailLabel'), linkAccount=ui('vincularNavegador');
  const remembered=()=>{
    let account='';
    for(const kind of ['localStorage','sessionStorage']){
      try{account=window[kind].getItem(storageKey)||''}catch{}
      if(validEmail(account))return account;
    }
    return '';
  };
  function rememberVerified(account){
    for(const kind of ['localStorage','sessionStorage']){
      try{window[kind].setItem(storageKey,account)}catch{}
    }
    try{sessionStorage.removeItem(sessionKey)}catch{}
  }
  let email=remembered(),busy=false,dates=new Map(),thermSession=0;
  if(query.has('primeiro')){
    const hint=new URLSearchParams(location.hash.slice(1)).get('conta');
    if(validEmail(hint)){
      email=hint;
      try{sessionStorage.setItem(sessionKey,hint)}catch{}
    }
    query.delete('primeiro');
    const remaining=query.toString();
    try{history.replaceState(null,'',location.pathname+(remaining?'?'+remaining:''));}catch{}
  }
  if(!email)try{const hint=sessionStorage.getItem(sessionKey);if(validEmail(hint))email=hint;}catch{}
  const firstNote='Primeiro acesso neste navegador? Abra o seu link pessoal para entrar só com a senha.';
  function syncButton(){
    button.textContent='Entrar';
  }
  function accountMode(open){
    emailLabel.hidden=!open;emailField.disabled=!open;
    linkAccount.setAttribute('aria-expanded',String(open));
    linkAccount.textContent=open?'Cancelar vínculo':'Outras opções de acesso';
    linkAccount.hidden=!open&&!!email;
    syncButton();
  }
  function beginLink(){
    accountMode(true);
    status('Informe o e-mail autorizado e a senha do painel.');
    emailField.focus();
  }
  accountMode(false);
  if(!email)status(firstNote);
  linkAccount.onclick=()=>{
    if(busy)return;
    if(emailLabel.hidden){beginLink();return;}
    emailField.value='';passwordField.value='';accountMode(false);status(email?'':firstNote);button.focus();
  };
  ui('uploadLocal').hidden=true;

  function responseProblem(r){return [401,403].includes(r?.response?.status)?'session':'source';}
  function transportProblem(e){return e instanceof TypeError||navigator.onLine===false?'network':'source';}
  async function request(url, options) {
    const stop=new AbortController(), timer=setTimeout(()=>stop.abort(),15000);
    try{
      const response=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',...options,signal:stop.signal});
      const body=await response.json();
      return {response,body};
    }finally{clearTimeout(timer);}
  }
  function closeDashboard(){
    thermSession++;window.portalComQualitativo?.disconnect();window.portalOcorrenciasPA?.disconnect();window.portalLondresSessao?.disconnect();window.portalFilaProtocolos?.disconnect();window.portalRiscosMensal?.disconnect();window.portalSeloQuestionarios?.disconnect();window.portalRascunhoTeste?.disconnect();window.portalRecorte?.reset();window.portalFontes?.reset();window.portalReuniao?.reset();window.portalInicioAuditoria?.reset();window.portalInsights?.reset();window.portalAcoesHub?.reset();window.portalTools?.reset();window.portalOrigens?.reset();window.portalAcoesCompartilhadas?.reset();window.portalGestaoCasos?.reset();window.portalProtocolos?.reset();window.portalPrioridades?.reset();window.portalComissoes?.reset();window.portalIdoso?.reset();window.portalTermometro?.reset();window.portalNotificacoes?.reset();window.portalMetas?.reset();window.portalMetasPlanos?.reset();
    window.portalFarolSemanal?.reset();
    dates.clear();datasets.clear();ui('fonte').hidden=true;ui('painel').hidden=true;ui('links').hidden=true;
    ui('auditMobileCards')?.replaceChildren();ui('dashboard').hidden=true;ui('indicePainel').hidden=true;ui('nuvem').hidden=false;
    document.body.classList.add('locked');status(email?'':firstNote);passwordField.focus();
  }
  async function loadFarolSemanal(token,session){
    if(!window.portalFarolSemanal)return;
    window.portalFarolSemanal.loading();
    try{
      const url=new URL('/auditoria/farolPendenciasSemanalV1.json',base);
      url.searchParams.set('auth',token);url.searchParams.set('timeout','8s');
      const r=await request(url,{method:'GET'});
      if(session!==thermSession)return;
      if(r.response.ok)window.portalFarolSemanal.show(r.body);else window.portalFarolSemanal.error();
    }catch{if(session===thermSession)window.portalFarolSemanal.error();}
  }
  async function loadGestaoCasos(token,session){
    try{
      const endpoint=new URL('/auditoria/gestaoONEv1.json',base);
      endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
      const result=await request(endpoint,{method:'GET'});
      if(session!==thermSession)return;
      if(result.response.ok)window.portalGestaoCasos?.show(result.body);
      else if(ui('g1CasesStatus'))ui('g1CasesStatus').textContent='Não foi possível consultar as investigações nesta sessão.';
    }catch{if(session===thermSession&&ui('g1CasesStatus'))ui('g1CasesStatus').textContent='Não foi possível consultar as investigações nesta sessão.';}
  }
  async function loadOrigins(token,session){
    try{
      const endpoint=new URL('/auditoria/origensBI/v1.json',base);
      endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
      const r=await request(endpoint,{method:'GET'});
      if(session!==thermSession)return;
      if(r.response.ok)window.portalOrigens?.show(r.body);else window.portalOrigens?.reset();
    }catch{if(session===thermSession)window.portalOrigens?.reset();}
  }
  async function loadAuditStarts(credentials,session){
    const validSession=()=>session===thermSession;
    let token=credentials.idToken,refresh=credentials.refreshToken;
    let expires=Date.now()+Math.max(0,(Number(credentials.expiresIn)||3600)-90)*1000;
    const data=datasets.get(2026);
    const branch='/auditoria/iniciosAuditoria2026';
    const endpoint=(leaf,t)=>{const url=new URL(branch+(leaf?'/'+encodeURIComponent(leaf):'')+'.json',base);url.searchParams.set('auth',t);url.searchParams.set('timeout','8s');return url;};
    async function validToken(){
      if(Date.now()<expires)return token;
      if(!refresh)throw Error('Sessão expirada');
      const answer=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh}).toString()});
      if(!validSession()||!answer.response.ok||typeof answer.body?.id_token!=='string')throw Error('Sessão expirada');
      token=answer.body.id_token;refresh=answer.body.refresh_token||refresh;
      expires=Date.now()+Math.max(0,(Number(answer.body.expires_in)||3600)-90)*1000;return token;
    }
    try{
      const read=await request(endpoint('',token),{method:'GET'});
      if(!validSession())return;
      if(!read.response.ok){window.portalInicioAuditoria?.begin(data,null,null);return;}
      const save=async(key,value)=>{
        if(!validSession()||!window.portalInicioAuditoria?.canWrite(key,value))throw Error('Recorte indisponível');
        const t=await validToken();if(!validSession())throw Error('Sessão encerrada');
        const r=await request(endpoint(key,t),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
        if(!validSession()||!r.response.ok||r.body!==value)throw Error('Gravação não confirmada');window.portalAcoesHub?.realSaved(key,value);
      };
      window.portalInicioAuditoria?.begin(data,read.body,save);window.portalAcoesHub?.realStarts(read.body);
    }catch{if(validSession())window.portalInicioAuditoria?.begin(data,null,null);}
  }
  async function loadProtocolos(credentials,session){
    let token=credentials.idToken,refresh=credentials.refreshToken;
    let expiry=Date.now()+Math.max(0,(Number(credentials.expiresIn)||3600)-90)*1000;
    const current=()=>session===thermSession;
    function endpoint(leaf,t){const url=new URL('/auditoria/protocolos/'+leaf+'.json',base);url.searchParams.set('auth',t);url.searchParams.set('timeout','8s');return url;}
    async function validToken(){
      if(Date.now()<expiry)return token;
      if(!refresh)throw Error('Sessão expirada');
      const r=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh}).toString()});
      if(!current()||!r.response.ok||!r.body?.id_token)throw Error('Sessão expirada');
      token=r.body.id_token;refresh=r.body.refresh_token||refresh;
      expiry=Date.now()+Math.max(0,(Number(r.body.expires_in)||3600)-90)*1000;
      return token;
    }
    try{
      const [report,follow]=await Promise.all([request(endpoint('2026',token),{method:'GET'}),request(endpoint('seguimento2026',token),{method:'GET'}).catch(()=>null)]);
      if(!current())return;
      if(!report.response.ok){window.portalProtocolos?.error();window.portalFontes?.error("proto",responseProblem(report));return;}
      const authorized=follow?.response.ok===true;
      const save=async(key,value)=>{
        if(!current()||!window.portalAcoesProtocolos?.allows(key))throw Error('Recorte indisponível');
        const max={responsavel:120,prazo:10,reavaliacao:10,resultado:2000,decisao:12};
        if(!value||!Object.entries(max).every(([k,n])=>typeof value[k]==='string'&&value[k].length<=n)||!['pendente','manter','ajustar','encerrar'].includes(value.decisao))throw Error('Revise os campos');
        const signed=await validToken();if(!current())throw Error('Sessão encerrada');
        const p=Object.fromEntries(Object.keys(max).map(k=>[k,value[k]]));
        const r=await request(endpoint('seguimento2026/'+encodeURIComponent(key),signed),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});
        if(!current()||!r.response.ok||!Object.keys(max).every(k=>r.body?.[k]===p[k]))throw Error('Não confirmado');
        window.portalReuniao?.follow(key,p);window.portalAcoesHub?.protocolSaved(key,p);window.portalInsights?.actionSaved(key,p);
      };
      window.portalReuniao?.protocols(authorized?(follow.body??{}):null);window.portalAcoesHub?.protocols(authorized?(follow.body??{}):null);window.portalInsights?.actions(authorized?(follow.body??{}):null);window.portalFontes?.show("proto",report.body);window.portalProtocolos?.show(report.body,authorized?(follow.body??{}):null,authorized?save:null);
    }catch(e){if(current()){window.portalProtocolos?.error();window.portalFontes?.error("proto",transportProblem(e));}}
  }
  async function loadComissoes(token,session){
    try{
      const endpoint=new URL('/auditoria/comissoes/2026.json',base);
      endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
      const result=await request(endpoint,{method:'GET'});
      if(session!==thermSession)return;
      if(result.response.ok){window.portalComissoes?.show(result.body);window.portalPrioridades?.com(result.body);window.portalFontes?.show("com",result.body);}
      else {window.portalComissoes?.error();window.portalPrioridades?.unavailable('com');window.portalFontes?.error('com',responseProblem(result));}
    }catch(e){if(session===thermSession){window.portalComissoes?.error();window.portalPrioridades?.unavailable('com');window.portalFontes?.error('com',transportProblem(e));}}
  }
  async function loadIdoso(token,session){
    try{
      const endpoint=new URL('/auditoria/idoso/hospitalFamilyV2.json',base);
      endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
      const result=await request(endpoint,{method:'GET'});
      if(session!==thermSession)return;
      if(result.response.ok){window.portalIdoso?.show(result.body);window.portalFontes?.show("idoso",result.body);}
      else {window.portalIdoso?.error();window.portalFontes?.error("idoso",responseProblem(result));}
    }catch(e){if(session===thermSession){window.portalIdoso?.error();window.portalFontes?.error("idoso",transportProblem(e));}}
  }
  async function loadThermometer(token, session){
    try{
      const endpoint=new URL('/auditoria/termometro/2026.json',base);
      endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
      const result=await request(endpoint,{method:'GET'});
      if(session!==thermSession)return;
      if(result.response.ok){window.portalTermometro?.show(result.body);window.portalFontes?.show("termo",result.body);window.portalInsights?.termometro(result.body);}
      else {window.portalTermometro?.error();window.portalFontes?.error("termo",responseProblem(result));}
    }catch(e){if(session===thermSession){window.portalTermometro?.error();window.portalFontes?.error("termo",transportProblem(e));}}
  }
  async function loadNotifications(token, session){
    try{
      const read=async leaf=>{
        const endpoint=new URL('/auditoria/notificacoes/'+leaf+'.json',base);
        endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
        return request(endpoint,{method:'GET'});
      };
      const [result,extra]=await Promise.all([read('2026'),read('complemento2026').catch(()=>null)]);
      if(session!==thermSession)return;
      if(!result.response.ok){window.portalNotificacoes?.error();window.portalPrioridades?.unavailable('notif');window.portalFontes?.error('notif',responseProblem(result));return;}
      const baseData=result.body, add=extra?.response.ok?extra.body:null;
      if(Array.isArray(baseData?.periodos)&&add?.ano===baseData.ano&&add.unidade===baseData.unidade&&Array.isArray(add.periodos)){
        const additions=new Map(add.periodos.map(p=>[p?.mes,p]));
        const periods=baseData.periodos.map(p=>{
          const v=additions.get(p?.mes);if(!v)return p;
          const {naoClinica,tecnicaOcupacional,prazosAnalise}=v;
          return {...p, ...(Array.isArray(naoClinica)?{naoClinica}:{}), ...(Array.isArray(tecnicaOcupacional)?{tecnicaOcupacional}:{}),
            prazosAnalise,semCategorias:[...(p.semCategorias||[]),...(Array.isArray(v.semCategorias)?v.semCategorias:[])]};
        });
        const merged={...baseData,periodos:periods};window.portalNotificacoes?.show(merged);window.portalPrioridades?.notif(merged);window.portalFontes?.show("notif",merged);window.portalInsights?.notificacoes(merged);
      }else{window.portalNotificacoes?.show(baseData);window.portalPrioridades?.notif(baseData);window.portalFontes?.show("notif",baseData);window.portalInsights?.notificacoes(baseData);}
    }catch(e){if(session===thermSession){window.portalNotificacoes?.error();window.portalPrioridades?.unavailable('notif');window.portalFontes?.error('notif',transportProblem(e));}}
  }
  async function loadMetas(token, session){
    try{
      const read=async leaf=>{
        const endpoint=new URL('/auditoria/metas/'+leaf+'.json',base);
        endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
        return request(endpoint,{method:'GET'});
      };
      const [result,extra]=await Promise.all([read('2026'),read('setores2026').catch(()=>null)]);
      if(session!==thermSession)return;
      if(!result.response.ok){window.portalMetas?.error();window.portalFontes?.error("metas",responseProblem(result));return;}
      const original=result.body, rec=extra?.response.ok?extra.body:null;
      const setores=rec&&rec.ano===original?.ano&&rec.unidade===original?.unidade?rec:null;
      window.portalMetas?.show(original&&setores?{...original,setores}:original);window.portalFontes?.show("metas",original);window.portalReuniao?.metas(original&&setores?{...original,setores}:original);
    }catch(e){if(session===thermSession){window.portalMetas?.error();window.portalFontes?.error("metas",transportProblem(e));}}
  }
  async function loadMetasPlanos(credentials,session){
    const validSession=()=>session===thermSession;
    const endpoint=(leaf,t)=>{
      const dest=new URL('/auditoria/metas/'+leaf+'.json',base);
      dest.searchParams.set('auth',t);dest.searchParams.set('timeout','8s');return dest;
    };
    const keys=['analise','what','why','where','when','who','how','cost'];
    let token=credentials.idToken, refresh=credentials.refreshToken;
    let expires=Date.now()+Math.max(0,(Number(credentials.expiresIn)||3600)-90)*1000;
    async function updateToken(){
      if(Date.now()<expires||!refresh)return;
      const dest='https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey);
      const req=new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh});
      const result=await request(dest,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:req.toString()});
      if(!validSession()||!result.response.ok||!result.body?.id_token)throw Error('Sessão expirada');
      token=result.body.id_token;refresh=result.body.refresh_token||refresh;
      expires=Date.now()+Math.max(0,(Number(result.body.expires_in)||3600)-90)*1000;
    }
    try{
      const [a,b]=await Promise.all([
        request(endpoint('planos2026',token),{method:'GET'}),
        request(endpoint('edicoesPlanos2026',token),{method:'GET'}).catch(()=>null)
      ]);
      if(!validSession())return;
      const d=a.body;
      if(!a.response.ok||d?.ano!==2026||d.unidade!=='Hospital Family'||!Array.isArray(d.modelos)){
        window.portalMetasPlanos?.error();return;
      }
      const allowed=new Set(d.modelos.map(p=>p?.id).filter(x=>typeof x==='string'));
      const save=async(id,fields)=>{
        if(!validSession()||!allowed.has(id)||!/^m(?:0[1-9]|1[0-2])-[a-z0-9]+-meta0[1-7]$/.test(id))throw Error('Plano não disponível nesta sessão');
        if(!fields||!keys.every(k=>typeof fields[k]==='string'&&fields[k].length<=3000))throw Error('Revise os campos do plano');
        await updateToken();
        if(!validSession())throw Error('Sessão encerrada');
        const body=Object.fromEntries(keys.map(k=>[k,fields[k]]));
        const result=await request(endpoint('edicoesPlanos2026/'+encodeURIComponent(id),token),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        if(!validSession()||!result.response.ok||!result.body||!keys.every(k=>result.body[k]===body[k]))throw Error('Não foi possível confirmar o salvamento do plano');
        window.portalAcoesHub?.metaSaved(id,result.body);return result.body;
      };
      const ready=b?.response.ok===true;
      window.portalMetasPlanos?.show({...d,edicoes:ready?b.body??{}:{}},ready?save:null);window.portalAcoesHub?.metas({...d,ano:2026,unidade:"Hospital Family",edicoes:ready?(b.body??{}):null});
      if(query.has('planos')&&location.hash==='#metas')window.portalMetasPlanos?.open(0,'');
    }catch{if(validSession())window.portalMetasPlanos?.error();}
  }
  function source(){
    const date=dates.get(Number(ui('ano').value));
    ui('fonte').hidden=!date;
    if(date)ui('fonte').textContent='Fonte: Power BI · Carga de '+date.split('-').reverse().join('/')+' · Atualização a pedido';
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy)return;
    const editing=!emailLabel.hidden;
    if(!editing&&!email)email=remembered();
    if(!editing&&!email){status('Este navegador ainda não está vinculado. Abra o seu link pessoal para entrar só com a senha.');return;}
    const account=editing?emailField.value.trim():email;
    if(!validEmail(account)){status('Informe um e-mail válido para vincular este navegador.');emailField.focus();return;}
    if(!passwordField.value){status('Digite a senha de acesso.');passwordField.focus();return;}
    let password=passwordField.value;passwordField.value='';
    busy=true;button.disabled=true;button.textContent='Entrando…';status('Conferindo a senha…');
    let stage='login';
    try{
      const endpoint='https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(apiKey);
      const signed=await request(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:account,password,returnSecureToken:true})});
      password='';
      if(!signed.response.ok||!signed.body?.idToken){
        const code=String(signed.body?.error?.message||'').split(' : ')[0];
        if(['INVALID_LOGIN_CREDENTIALS','INVALID_PASSWORD','EMAIL_NOT_FOUND','INVALID_EMAIL'].includes(code))status('Senha não aceita para esta conta. Use a senha do painel, não a senha do Google.');
        else if(code==='TOO_MANY_ATTEMPTS_TRY_LATER')status('Muitas tentativas. Aguarde alguns minutos para tentar novamente.');
        else status('O serviço de login não aceitou a entrada. Tente novamente em instantes.');
        return;
      }
      stage='data';status('Senha aceita. Abrindo os indicadores…');
      const endpointData=new URL('/auditoria/anos.json',base);
      endpointData.searchParams.set('auth',signed.body.idToken);endpointData.searchParams.set('timeout','8s');
      const result=await request(endpointData,{method:'GET'});
      if(result.response.status===401||result.response.status===403){status('Senha aceita, mas o Firebase bloqueou a leitura dos indicadores.');return;}
      if(!result.response.ok){status('Fonte indisponível. A senha foi aceita, mas o banco não respondeu. Tente novamente.');return;}
      const received=new Map(), nextDates=new Map();
      for(const [key,record] of Object.entries(result.body??{})){
        let parsed;try{parsed=JSON.parse(record.dados)}catch{continue}
        if(valid(parsed)&&String(parsed.ano)===key){received.set(parsed.ano,parsed);if(/^\d{4}-\d{2}-\d{2}$/.test(record.fonteAtualizadaEm))nextDates.set(parsed.ano,record.fonteAtualizadaEm);}
      }
      if(!received.size){status('Senha aceita, mas nenhuma extração válida foi encontrada.');return;}
      datasets.clear();for(const [year,data] of received)datasets.set(year,data);
      dates=nextDates;refreshYears();source();
      window.portalPrioridades?.reset();const priorityYear=Math.max(...received.keys());window.portalPrioridades?.audit(received.get(priorityYear),dates.get(priorityYear));
      window.portalFontes?.reset();window.portalFontes?.show("audit",received.get(priorityYear),dates.get(priorityYear));
      window.portalReuniao?.audit(received,dates);window.portalInsights?.audit(received,dates);window.portalAcoesHub?.audit(received.get(2026));
      email=validEmail(signed.body.email)?signed.body.email:account;
      rememberVerified(email);emailField.value='';accountMode(false);linkAccount.hidden=true;
      ui('dashboard').hidden=false;ui('indicePainel').hidden=false;
      ui('nuvem').hidden=true;document.body.classList.remove('locked');
      window.portalComissoes?.reset();window.portalTermometro?.reset();
      window.portalNotificacoes?.reset();window.portalMetas?.reset();window.portalMetasPlanos?.reset();
      const session=++thermSession;
      if(window.portalLondresSessao){
        let sessionToken=signed.body.idToken, refreshToken=signed.body.refreshToken;
        let validUntil=Date.now()+Math.max(0,(Number(signed.body.expiresIn)||3600)-90)*1000;
        let renewing=null;
        window.portalLondresSessao.connect(async()=>{
          if(session!==thermSession)throw Error('Sessão encerrada');
          if(Date.now()<validUntil)return sessionToken;
          if(!refreshToken)throw Error('Sessão expirada');
          if(!renewing)renewing=(async()=>{
            const r=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refreshToken}).toString()});
            if(session!==thermSession||!r.response.ok||typeof r.body?.id_token!=='string')throw Error('Sessão expirada');
            sessionToken=r.body.id_token;refreshToken=r.body.refresh_token||refreshToken;
            validUntil=Date.now()+Math.max(0,(Number(r.body.expires_in)||3600)-90)*1000;
            return sessionToken;
          })().finally(()=>{renewing=null;});
          return renewing;
        });
      }
      const startedAt=Date.now();let retryCredentials={idToken:signed.body.idToken,refreshToken:signed.body.refreshToken,expiresIn:signed.body.expiresIn};
      window.portalTools?.connect(async keys=>{
        if(session!==thermSession)return;
        if(Date.now()-startedAt>Math.max(0,(Number(signed.body.expiresIn)||3600)-90)*1000){
          if(!retryCredentials.refreshToken){const e=Error('Sessão expirada');e.code='SESSION';throw e;}
          const temp=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:retryCredentials.refreshToken}).toString()});
          if(session!==thermSession)return;
          if(!temp.response.ok||!temp.body?.id_token){const e=Error('Sessão expirada');e.code='SESSION';throw e;}
          retryCredentials={idToken:temp.body.id_token,refreshToken:temp.body.refresh_token||retryCredentials.refreshToken,expiresIn:temp.body.expires_in};
        }
        if(session!==thermSession)return;
        const c=retryCredentials,t=c.idToken;
        const jobs={com:()=>loadComissoes(t,session),idoso:()=>loadIdoso(t,session),termo:()=>loadThermometer(t,session),notif:()=>loadNotifications(t,session),metas:()=>loadMetas(t,session),proto:()=>loadProtocolos(c,session)};
        await Promise.all(keys.filter(k=>Object.hasOwn(jobs,k)).map(k=>jobs[k]()));
      });
      void loadAuditStarts(signed.body,session);
      void loadOrigins(signed.body.idToken,session);
      void loadGestaoCasos(signed.body.idToken,session);
      void loadFarolSemanal(signed.body.idToken,session);
      void loadThermometer(signed.body.idToken,session);
      void loadNotifications(signed.body.idToken,session);
      void loadMetas(signed.body.idToken,session);
      void loadIdoso(signed.body.idToken,session);
      void loadComissoes(signed.body.idToken,session);
      void loadProtocolos(signed.body,session);
      void loadMetasPlanos(signed.body,session);
      {
        let token = signed.body.idToken, renewal = signed.body.refreshToken;
        let expires = Date.now()+Math.max(0,(Number(signed.body.expiresIn)||3600)-90)*1000;
        const readWriteTest = async (value,example) => {
          if(session!==thermSession)throw Error('Sessão encerrada');
          if(example!==undefined&&!/^[AB]$/.test(example))throw Error('Exemplo inválido');
          if(!/^F49:[0-2]{22}:[0-4]{150}$/.test(example?value?.respostas:value))throw Error('Formato de teste inválido');
          if(Date.now()>=expires && renewal){
            const result=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:renewal}).toString()});
            if(session!==thermSession||!result.response.ok||!result.body?.id_token)throw Error('Sessão expirada');
            token=result.body.id_token;renewal=result.body.refresh_token||renewal;
            expires=Date.now()+Math.max(0,(Number(result.body.expires_in)||3600)-90)*1000;
          }
          const dest=new URL(example?'/rascunhosMetasCompletosTeste/'+example+'.json':'/rascunhosMetasTeste/ultimo.json',base);dest.searchParams.set('auth',token);
          const x=await request(dest,value===undefined?{method:'GET'}:{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
          if(session!==thermSession||!x.response.ok||(!example&&x.body!==value))throw Error('Firebase não confirmou');
          if(example){
            const same=body=>body&&Object.keys(body).length===Object.keys(value).length&&Object.keys(value).every(k=>body[k]===value[k]);
            const back=await request(dest,{method:'GET'});
            if(session!==thermSession||!back.response.ok||!same(back.body))throw Error('Leitura do rascunho não confirmada');
          }
          return x.body;
        };
        window.portalRascunhoTeste?.connect(readWriteTest);
        const privateFormsAccess=group=>async (collection,id,value)=>{
          if(session!==thermSession||!(['rascunhos','enviadas'].includes(collection)||(['seloQuestionariosV1','protocolosNotificacoesV1'].includes(group)&&collection==='arquivados')))throw Error('Sessão inválida');
          if(id!==undefined&&!/^[a-z0-9-]{1,142}$/.test(id))throw Error('Registro inválido');
          if(value!==undefined&&!id)throw Error('Registro inválido');
          if(Date.now()>=expires){
            if(!renewal)throw Error('Sessão expirada');
            const t=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:renewal}).toString()});
            if(session!==thermSession||!t.response.ok||!t.body?.id_token)throw Error('Sessão expirada');
            token=t.body.id_token;renewal=t.body.refresh_token||renewal;
            expires=Date.now()+Math.max(0,(Number(t.body.expires_in)||3600)-90)*1000;
          }
          const dest=new URL('/'+group+'/'+collection+(id?'/'+id:'')+'.json',base);dest.searchParams.set('auth',token);
          if(value!==undefined){
            try{await request(dest,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});}catch{}
          }
          const back=await request(dest,{method:'GET'});
          if(session!==thermSession||!back.response.ok)throw Error('Firebase não confirmou');
          if(value!==undefined&&(!back.body||Object.keys(value).length!==Object.keys(back.body).length||Object.keys(value).some(k=>value[k]!==back.body[k])))throw Error('Firebase não confirmou');
          return back.body;
        };
        window.portalComQualitativo?.connect(privateFormsAccess('comissoesQualitativasV1'));
        window.portalSeloQuestionarios?.connect(privateFormsAccess('seloQuestionariosV1'));
        window.portalOcorrenciasPA?.connect(privateFormsAccess('ocorrenciasHospitaisPAV1'),{autor:'ANTONIO JOSE DE VASCONCELOS NETO',departamento:'HF - ADMINISTRACAO / NDI / FAMILY HOSPITAL'});
        window.portalRiscosMensal?.connect(privateFormsAccess('riscosMensalV1'));
        // A fila privada dos protocolos usa as regras próprias do Firebase e a mesma sessão do painel.
        if(new URLSearchParams(location.search).get('fila')!=='teste')window.portalFilaProtocolos?.connect(privateFormsAccess('protocolosNotificacoesV1'));
        window.portalRascunhoTeste?.connectFull(privateFormsAccess('metasAuditoriasV1'));

      }
      ui('saida').textContent='Dados carregados da base privada, sem envio de arquivo.';
      status('');
    }catch{
      status(stage==='login'?'Não foi possível conectar ao serviço de login. Tente novamente.':'Senha aceita, mas o painel não conseguiu carregar os indicadores.');
    }finally{password='';busy=false;button.disabled=false;syncButton();}
  });
  ui('sairTermometro').addEventListener('click',closeDashboard);
  ui('sairNotificacoes').addEventListener('click',closeDashboard);
  ui('sairMetas').addEventListener('click',closeDashboard);
  ui('sairIdoso').addEventListener('click',closeDashboard);
  ui('sairComissoes').addEventListener('click',closeDashboard);
  ui('sairProtocolos').addEventListener('click',closeDashboard);
  ui('sairVisao').addEventListener('click',closeDashboard);
  ui('desconectar').addEventListener('click',closeDashboard);
  ui('ano').addEventListener('change',source);
  form.dataset.ready='true';
  button.disabled=false;
})();

