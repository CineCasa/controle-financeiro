// Avisos no celular, backups semanais, PDF mensal e metas.
const VAPID_PUB='BDoh3NfI5y-79FauR8K9Yt2PSB3vHy3U-Igo3fQdG9LA2btaQS8d8fF3Kr0rwpHbW5OmvdbgVdGW7F6a6EgfU2A';
const b64u=s=>{const r=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
async function estadoPush(){
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return{tipo:'nao'};
 const reg=await navigator.serviceWorker.getRegistration();if(!reg)return{tipo:'semsw'};
 if(Notification.permission=='denied')return{tipo:'negado'};
 const sub=await reg.pushManager.getSubscription();return{tipo:sub?'ativo':'inativo',reg,sub};
}
async function atualizarPush(){
 const el=$('#pushbox');if(!el)return;const e=await estadoPush();
 const t={nao:'Este navegador não oferece avisos. No iPhone, instale o aplicativo na Tela de Início (Compartilhar, Adicionar à Tela de Início) e abra por lá.',semsw:'Os avisos funcionam no aplicativo aberto pelo endereço oficial (https).',negado:'Os avisos estão bloqueados. Libere nas configurações de notificações do navegador e volte aqui.',ativo:'Avisos ativos neste aparelho.',inativo:'Avisos desligados neste aparelho.'}[e.tipo];
 el.innerHTML=`<p>${t}</p>${e.tipo=='inativo'?'<button class="p" data-pushon>Ativar avisos neste aparelho</button>':e.tipo=='ativo'?'<button data-pushoff>Desativar neste aparelho</button>':''}<p><small>Os avisos seguem os dias escolhidos acima e chegam por volta das 8h, mesmo com o aplicativo fechado.</small></p>`;
}
async function ativarPush(){
 try{
  if(await Notification.requestPermission()!='granted'){aviso('Permissão negada. Libere nas configurações do navegador.');return}
  const reg=await navigator.serviceWorker.getRegistration(),sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUB)}),j=sub.toJSON();
  const{error}=await window.SB.from('push_inscricoes').upsert({user_id:window.UID,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:'user_id,endpoint'});
  if(error)throw error;aviso('Avisos ativados neste aparelho.');
 }catch(e){aviso('Não foi possível ativar os avisos: '+String(e.message||e).slice(0,80))}
 atualizarPush();
}
async function desativarPush(){
 try{const e=await estadoPush();if(e.sub){const ep=e.sub.endpoint;await e.sub.unsubscribe();await window.SB.from('push_inscricoes').delete().eq('endpoint',ep)}aviso('Avisos desativados neste aparelho.')}catch(x){aviso('Não foi possível desativar agora.')}
 atualizarPush();
}
async function listarBackups(){
 const el=$('#bks');if(!el)return;
 const{data,error}=await window.SB.from('backup_semanal').select('semana').order('semana',{ascending:false});
 if(error){el.innerHTML='<small>Não foi possível listar agora.</small>';return}
 el.innerHTML=data.length?`<table>${data.map(b=>`<tr><td>${fmt(b.semana)}<td><button data-rbk="${esc(b.semana)}">Restaurar</button></tr>`).join('')}</table>`:'<small>O primeiro backup é feito no próximo domingo.</small>';
}
async function restaurarBackup(sem){
 const{data,error}=await window.SB.from('backup_semanal').select('dados').eq('semana',sem).maybeSingle();
 if(error||!data){aviso('Não foi possível abrir esse backup.');return}
 const o={};for(const[k,v]of Object.entries(data.dados))if(k=='cfg'||/^m_\d{4}-\d\d$/.test(k))o[k]=v;
 copia=o;modal(`<h2>Restaurar backup de ${fmt(sem)}?</h2><p>Os dados atuais serão substituídos pelos desse dia. Baixe um backup antes, se quiser guardar o estado atual.</p><button class="p" data-sim>Restaurar</button>`);
}
const lat1=t=>String(t).replace(/[^\x20-\x7E\u00A0-\u00FF]/g,'');
async function pdfMes(esc_){
 aviso('Gerando o PDF…');
 try{
  if(!window.jspdf)await script('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  if(!window.jspdf.jsPDF.API.autoTable)await script('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js');
  const M=$('#mes').value,pj=ehPJ(),emEsc=x=>esc_=='pj'?pj.includes(x.a):esc_=='pf'?!pj.includes(x.a):true;
  const L=cash(all()).filter(x=>x.d.startsWith(M)&&emEsc(x)&&(x.t=='Receita'||x.t=='Despesa')).sort((a,b)=>a.d.localeCompare(b.d));
  const rec=soma(L,x=>x.t=='Receita'),des=soma(L,x=>x.t=='Despesa'),por=t=>{const g={};L.filter(x=>x.t==t).forEach(x=>g[x.c]=(g[x.c]||0)+pg(x));return Object.entries(g).sort((a,b)=>b[1]-a[1]).map(([c,v])=>[lat1(c),lat1(R(v))])};
  const doc=new window.jspdf.jsPDF({unit:'pt',format:'a4'}),W=doc.internal.pageSize.getWidth(),nomeEsc={todas:'Todas as contas',pj:'Contas PJ',pf:'Contas PF'}[esc_];
  doc.setFontSize(18);doc.text(lat1('Relatório mensal - '+MESES_N[+M.slice(5)-1]+' de '+M.slice(0,4)),40,50);
  doc.setFontSize(10);doc.text(lat1(`${nomeEsc}  |  ${quem()||''}  |  Gerado em ${fmt(hoje())}`),40,68);
  const T=(h,b,y,extra={})=>doc.autoTable({head:[h],body:b,startY:y,theme:'grid',styles:{fontSize:9,cellPadding:4},headStyles:{fillColor:[1,88,43]},margin:{left:40,right:40},...extra});
  T(['Resumo','Valor'],[['Receitas',lat1(R(rec))],['Despesas',lat1(R(des))],['Resultado (receitas - despesas)',lat1(R(rec-des))]],84,{columnStyles:{1:{halign:'right'}}});
  T(['Receitas por categoria','Valor'],por('Receita').length?por('Receita'):[['Sem receitas','-']],doc.lastAutoTable.finalY+16,{columnStyles:{1:{halign:'right'}}});
  T(['Despesas por categoria','Valor'],por('Despesa').length?por('Despesa'):[['Sem despesas','-']],doc.lastAutoTable.finalY+16,{columnStyles:{1:{halign:'right'}}});
  T(['Data','Tipo','Categoria','Descrição','Conta','Valor'],L.map(x=>[fmt(x.d),x.t,lat1(x.c),lat1((x.desc||'').slice(0,40)),lat1(x.a||''),lat1(R(pg(x)))]),doc.lastAutoTable.finalY+16,{columnStyles:{5:{halign:'right'}}});
  const n=doc.internal.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.text(lat1('Gerado pelo Visor Finances com base nos lançamentos informados pelo usuário. Pagina '+i+' de '+n),40,doc.internal.pageSize.getHeight()-24)}
  await(dl||baixar).save({filename:`relatorio-${M}-${esc_}.pdf`,data:doc.output('blob')});aviso('PDF gerado.');
 }catch(e){aviso('Não foi possível gerar o PDF agora.')}
}
const pdfBox=()=>`<div class="box"><h2>Relatório em PDF</h2><p><small>Receitas, despesas e lançamentos do mês selecionado, para enviar ao contador.</small></p><label>Contas<select id="pdfesc"><option value="todas">Todas as contas</option><option value="pj">Somente contas PJ</option><option value="pf">Somente contas PF</option></select></label><button class="p" data-pdf>Baixar PDF do mês</button></div>`;
function metaBox(M){
 const p=perfil(),mm=p?.metaMes||0;
 if(!(mm>0))return`<div class="box"><h2>Meta de economia</h2><p>Defina quanto quer economizar por mês e ganhe uma medalha a cada meta batida.</p><button data-ir="4">Definir meta</button></div>`;
 const y=M.slice(0,4),ma=p.metaAno||mm*12,e=econMes(M),ano=[...Array(12)].reduce((t,_,i)=>t+Math.max(0,econMes(y+'-'+String(i+1).padStart(2,'0'))),0),pc=(a,b)=>Math.min(100,Math.max(0,Math.round(a/b*100)));
 return`<div class="box"><h2>Meta de economia</h2><p>Neste mês: ${R(Math.max(0,e))} de ${R(mm)}</p><div class="pb"><i style="width:${pc(e,mm)}%"></i></div><p>No ano: ${R(ano)} de ${R(ma)}</p><div class="pb"><i style="width:${pc(ano,ma)}%"></i></div></div>`;
}
const metasEcon=()=>{const p=perfil();return`<div class="box"><h2>Meta de economia</h2><p><small>Cada mês em que você economizar a meta rende uma medalha. No fim do ano, as medalhas viram um troféu.</small></p>${p?`<label>Por mês (R$)<input data-pmeta="metaMes" inputmode="decimal" value="${p.metaMes?br(p.metaMes):''}"></label><label>No ano (R$)<input data-pmeta="metaAno" inputmode="decimal" value="${p.metaAno?br(p.metaAno):''}"></label>`:'<button data-obabrir>Preencher perfil</button>'}</div>`};
