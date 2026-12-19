// Login, cadastro, recuperação de senha e conexão com o Supabase.
async function nuvem(){
 const falha=m=>$('#st').textContent=m,rec=/type=recovery/.test(location.hash);
 try{
  await script('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js');
  const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{storage:lojaStore,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});window.SB=sb;
  let ses=(await sb.auth.getSession()).data.session;
  if(ses&&rec)ses=await novaSenha(sb);
  if(!ses)ses=await entrar(sb);
  const ler=async()=>{const{data,error}=await sb.from('documentos').select('id,data');if(error)throw error;docs=Object.fromEntries(data.map(r=>[r.id,r.data]))};
  await ler();
  col={doc:id=>({set:async data=>{const{error}=await sb.from('documentos').upsert({user_id:ses.user.id,id,data,atualizado:new Date().toISOString()},{onConflict:'user_id,id'});if(error)throw error}})};
  ready=true;document.body.classList.remove('auth');window.UID=ses.user.id;falha('');render();saudar();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pend==0)ler().then(()=>{if(!$('#v').contains(document.activeElement))render()}).catch(()=>falha('Sem conexão. Recarregue antes de lançar.'))});
 }catch(e){document.body.classList.add('auth');$('#v').innerHTML='<div class="box lg" style="text-align:center"><h2>Sem conexão</h2><p>Não foi possível conectar ao banco de dados. Nada foi alterado.</p><button class="p" data-recarregar>Tentar de novo</button></div>'}
}
const MANTER=()=>localStorage.getItem('caixa-manter')!='0';
const lojaStore={getItem:k=>localStorage.getItem(k)??sessionStorage.getItem(k),setItem:(k,v)=>{(MANTER()?localStorage:sessionStorage).setItem(k,v)},removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
function entrar(sb){
 document.body.classList.add('auth');
 return splashFim.then(()=>new Promise(ok=>{
  let modo='entrar',email='';
  const msg=(m,bom)=>{const e=$('#lerro');if(e){e.textContent=m;e.className=bom?'in':'out'}};
  const desenhar=()=>{
   const novo=modo=='criar',esq=modo=='esqueci';
   $('#v').innerHTML=`<div class="box lg"><p style="text-align:center"><img src="${LOGO}" width="120" height="120" alt="" style="border-radius:26px"></p><h2 style="text-align:center">${esq?'Recuperar senha':'Visor Finances'}</h2>${esq?'':'<p class="chips" style="justify-content:center"><button data-md="entrar">Entrar</button><button data-md="criar">Criar conta</button></p>'}<form id="login"><label>E-mail<input name="email" type="email" required autocomplete="username" value="${esc(email)}"></label>${esq?'':`<label>Senha<input name="senha" type="password" minlength="${novo?8:1}" required autocomplete="${novo?'new-password':'current-password'}"></label>`}${novo?'<label>Confirmar senha<input name="senha2" type="password" minlength="8" required autocomplete="new-password"></label><small>Mínimo de 8 caracteres.</small>':''}${esq?'':`<label class="chips" style="justify-content:center"><input type="checkbox" name="manter"${MANTER()?' checked':''}> Manter logado</label>`}<p id="lerro" role="alert" style="text-align:center;margin:4px 0;min-height:1.4em"></p><button class="p">${esq?'Enviar link':novo?'Criar conta':'Entrar'}</button></form><p style="text-align:center">${esq?'<button data-md="entrar">Voltar</button>':modo=='entrar'?'<button data-md="esqueci">Esqueci a senha</button>':''}</p></div>`;
   document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{email=$('#login [name=email]').value;modo=b.dataset.md;desenhar()});
   $('#login').onsubmit=async e=>{
    e.preventDefault();const f=e.target.elements;email=f.email.value.trim();msg('');
    if(esq){const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});msg(error?'Não foi possível enviar: '+error.message:'Se este e-mail tiver conta, enviamos um link para criar nova senha.',!error);return}
    if(novo&&f.senha.value!=f.senha2.value){msg('As senhas não são iguais.');return}
    const manter=f.manter.checked;localStorage.setItem('caixa-manter',manter?'1':'0');
    if(!manter)Object.keys(localStorage).filter(k=>/^sb-.*-auth-token/.test(k)).forEach(k=>localStorage.removeItem(k));
    if(novo){
     const{data,error}=await sb.auth.signUp({email,password:f.senha.value,options:{emailRedirectTo:location.origin}});
     if(error){msg('Não foi possível criar a conta: '+error.message);return}
     if(data.session)ok(data.session);else msg('Conta criada, mas o Supabase ainda exige confirmação por e-mail. Desligue essa exigência no painel do Supabase.');return}
    const{data,error}=await sb.auth.signInWithPassword({email,password:f.senha.value});
    if(error)msg('E-mail ou senha incorretos.');else ok(data.session);
   };
  };
  desenhar();
 }));
}
function novaSenha(sb){
 document.body.classList.add('auth');
 return splashFim.then(()=>new Promise(ok=>{
  $('#v').innerHTML='<div class="box lg"><h2 style="text-align:center">Criar nova senha</h2><form id="ns"><label>Nova senha<input name="a" type="password" minlength="8" required autocomplete="new-password"></label><label>Confirmar nova senha<input name="b" type="password" minlength="8" required autocomplete="new-password"></label><p id="lerro" role="alert" class="out" style="text-align:center;min-height:1.4em"></p><button class="p">Salvar nova senha</button></form></div>';
  $('#ns').onsubmit=async e=>{e.preventDefault();const f=e.target.elements,m=t=>$('#lerro').textContent=t;
   if(f.a.value!=f.b.value){m('As senhas não são iguais.');return}
   const{error}=await sb.auth.updateUser({password:f.a.value});
   if(error){m('Não foi possível salvar: '+error.message);return}
   history.replaceState(null,'',location.pathname);ok((await sb.auth.getSession()).data.session)};
 }));
}
