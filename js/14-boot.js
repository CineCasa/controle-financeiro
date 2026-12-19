// Inicialização: liga os eventos e abre o sistema.
{const s0=save,m0=saveMany;save=async(...a)=>{pend++;try{return await s0(...a)}finally{pend--}};saveMany=async(...a)=>{pend++;try{return await m0(...a)}finally{pend--}}}
[7,0,1,2,3,4,5,6].forEach(i=>{const b=document.createElement('button');b.innerHTML=icoPg(i,20)+`<span>${PG[i]}</span>`;b.dataset.p=i;b.onclick=()=>ir(i);$('#nav').append(b)});
{const h=SLUG.indexOf(location.hash.slice(1));if(h>=0)page=h;addEventListener('hashchange',()=>{const k=SLUG.indexOf(location.hash.slice(1));if(k>=0&&k!=page){page=k;edit=pre=IMP=null;render()}})}
const now=new Date().toISOString().slice(0,7);
$('#mes').value=now<'2027'?'2027-01':now;
$('#mes').onchange=()=>{if(!$('#mes').value)$('#mes').value='2027-01';edit=null;render()};
(async()=>{
 splash();$('#lg').src=LOGO;
 const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
 use('downloads').then(d=>{dl=d||(window.claude?null:baixar);$('#csv').hidden=!dl});
 use('sample').then(a=>{ai=a;if(ready&&pre=='Importar')render()});
 const[db,user]=await Promise.all([use('db'),use('user')]),id=db&&user?await user.id():null;
 if(id){
  col=db.collection('data/users/'+id);
  const timer=setTimeout(()=>$('#st').textContent='Sem resposta do banco de dados. Recarregue a página.',10000);
  col.onSnapshot(s=>{if(!ready&&s.metadata?.fromCache)return;clearTimeout(timer);docs={};s.docs.forEach(d=>docs[d.id]=d.data());
   const first=!ready;ready=true;if(first)$('#st').textContent='';
   if(first||!$('#v').contains(document.activeElement))render()},()=>$('#st').textContent='Não foi possível carregar os dados. Recarregue a página.');
 }else if(!window.claude){await nuvem()}else{try{docs=JSON.parse(localStorage.getItem('caixa'))||{}}catch(e){$('#st').textContent='Os dados salvos neste navegador não puderam ser lidos. Nada será gravado.';return}ready=true;saudar();$('#st').textContent='Os dados ficam só neste navegador.';render()}
})();
