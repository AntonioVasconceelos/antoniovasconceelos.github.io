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

  async function request(url, options) {
    const stop=new AbortController(), timer=setTimeout(()=>stop.abort(),15000);
    try{
      const response=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',...options,signal:stop.signal});
      const body=await response.json();
      return {response,body};
    }finally{clearTimeout(timer);}
  }
  function closeDashboard(){
    thermSession++;window.portalTermometro?.reset();window.portalNotificacoes?.reset();window.portalMetas?.reset();
    dates.clear();datasets.clear();ui('fonte').hidden=true;ui('painel').hidden=true;ui('links').hidden=true;
    ui('dashboard').hidden=true;ui('indicePainel').hidden=true;ui('nuvem').hidden=false;
    document.body.classList.add('locked');status(email?'':firstNote);passwordField.focus();
  }
  async function loadThermometer(token, session){
    try{
      const endpoint=new URL('/auditoria/termometro/2026.json',base);
      endpoint.searchParams.set('auth',token);endpoint.searchParams.set('timeout','8s');
      const result=await request(endpoint,{method:'GET'});
      if(session!==thermSession)return;
      if(result.response.ok)window.portalTermometro?.show(result.body);
      else window.portalTermometro?.error();
    }catch{if(session===thermSession)window.portalTermometro?.error();}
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
      if(!result.response.ok){window.portalNotificacoes?.error();return;}
      const baseData=result.body, add=extra?.response.ok?extra.body:null;
      if(Array.isArray(baseData?.periodos)&&add?.ano===baseData.ano&&add.unidade===baseData.unidade&&Array.isArray(add.periodos)){
        const additions=new Map(add.periodos.map(p=>[p?.mes,p]));
        const periods=baseData.periodos.map(p=>{
          const v=additions.get(p?.mes);if(!v)return p;
          const {naoClinica,tecnicaOcupacional,prazosAnalise}=v;
          return {...p, ...(Array.isArray(naoClinica)?{naoClinica}:{}), ...(Array.isArray(tecnicaOcupacional)?{tecnicaOcupacional}:{}),
            prazosAnalise,semCategorias:[...(p.semCategorias||[]),...(Array.isArray(v.semCategorias)?v.semCategorias:[])]};
        });
        window.portalNotificacoes?.show({...baseData,periodos:periods});
      }else window.portalNotificacoes?.show(baseData);
    }catch{if(session===thermSession)window.portalNotificacoes?.error();}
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
      if(!result.response.ok){window.portalMetas?.error();return;}
      const original=result.body, rec=extra?.response.ok?extra.body:null;
      const setores=rec&&rec.ano===original?.ano&&rec.unidade===original?.unidade?rec:null;
      window.portalMetas?.show(original&&setores?{...original,setores}:original);
    }catch{if(session===thermSession)window.portalMetas?.error();}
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
      if(!result.response.ok){status('Senha aceita, mas o banco não respondeu. Tente novamente.');return;}
      const received=new Map(), nextDates=new Map();
      for(const [key,record] of Object.entries(result.body??{})){
        let parsed;try{parsed=JSON.parse(record.dados)}catch{continue}
        if(valid(parsed)&&String(parsed.ano)===key){received.set(parsed.ano,parsed);if(/^\d{4}-\d{2}-\d{2}$/.test(record.fonteAtualizadaEm))nextDates.set(parsed.ano,record.fonteAtualizadaEm);}
      }
      if(!received.size){status('Senha aceita, mas nenhuma extração válida foi encontrada.');return;}
      datasets.clear();for(const [year,data] of received)datasets.set(year,data);
      dates=nextDates;refreshYears();source();
      email=validEmail(signed.body.email)?signed.body.email:account;
      rememberVerified(email);emailField.value='';accountMode(false);linkAccount.hidden=true;
      ui('dashboard').hidden=false;ui('indicePainel').hidden=false;
      ui('nuvem').hidden=true;document.body.classList.remove('locked');
      window.portalTermometro?.reset();
      window.portalNotificacoes?.reset();window.portalMetas?.reset();
      const session=++thermSession;
      void loadThermometer(signed.body.idToken,session);
      void loadNotifications(signed.body.idToken,session);
      void loadMetas(signed.body.idToken,session);
      ui('saida').textContent='Dados carregados da base privada, sem envio de arquivo.';
      status('');
    }catch{
      status(stage==='login'?'Não foi possível conectar ao serviço de login. Tente novamente.':'Senha aceita, mas o painel não conseguiu carregar os indicadores.');
    }finally{password='';busy=false;button.disabled=false;syncButton();}
  });
  ui('sairTermometro').addEventListener('click',closeDashboard);
  ui('sairNotificacoes').addEventListener('click',closeDashboard);
  ui('sairMetas').addEventListener('click',closeDashboard);
  ui('desconectar').addEventListener('click',closeDashboard);
  ui('ano').addEventListener('change',source);
  form.dataset.ready='true';
  button.disabled=false;
})();
