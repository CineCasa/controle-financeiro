// Reação a cliques, envios de formulário e mudanças.
document.addEventListener('click',e=>{if(e.target.closest('[data-close]'))fechar()});
$('#v').addEventListener('submit',async ev=>{
 ev.preventDefault();
 if(ev.target.id=='am'){const q=num(ev.target.elements.p.value);if(q>0)confirmar(ev.target,q);return}
 if(ev.target.id!='f')return;const o=Object.fromEntries(new FormData(ev.target)),v=num(o.v);
 if(!(v>0)){$('#st').textContent='Digite um valor maior que zero, como 150,00.';return}
 const card=o.t=='Compra no cartão',rep=(o.t=='Despesa'||card)&&!edit?o.parc:'Não',N=rep=='Parcelado'?+o.q:12;delete o.parc;delete o.q;
 if(o.t=='Transferência'){if(!o.b||o.a==o.b){$('#st').textContent='Escolha uma conta destino diferente da origem.';return}o.s='Pago'}else if(o.t!='Investimento')delete o.b;
 if(o.t=='Saldo de abertura'){if(all().some(x=>x.t==o.t&&x.a==o.a&&x.id!=edit)){$('#st').textContent='Essa conta já tem saldo de abertura. Edite no Relatório.';return}o.s='Pago'}
 if(o.t=='Investimento'){if(!invs().length){$('#st').textContent='Cadastre uma corretora ou conta de investimento em Configurações.';return}if(!o.b||o.a==o.b){$('#st').textContent='Escolha a conta de investimento e uma origem diferente dela.';return}o.t='Transferência';o.s='Pago'}
 const pd=o.pd||'',pv=num(o.pv||'');delete o.pd;delete o.pv;
 const caixa=!['Transferência','Saldo de abertura','Compra no cartão'].includes(o.t);
 if(caixa&&pd>hoje()){$('#st').textContent='A data do pagamento não pode ser no futuro.';return}
 if(caixa)o.s=pd?'Pago':'Previsto';
 if(card){o.s='Na fatura';delete o.a;delete o.f}else delete o.k;
 pre=null;try{localStorage.removeItem(RK())}catch(e){}
 if(rep!='Não'){
  const g=Date.now().toString(36),up={};
  for(let i=0;i<N;i++){const d=addM(o.d,i),k='m_'+d.slice(0,7);up[k]=up[k]||{items:[...(docs[k]?.items||[])]};up[k].items.push({...o,v,d,s:card?'Na fatura':!i&&pd?'Pago':'Previsto',...(!i&&pd&&caixa?{pd,...(pv&&o.t=='Despesa'?{p:pv}:{})}:{}),g,n:i+1,N,id:g+'-'+(i+1),...(rep=='Todo mês'?{r:1}:{})})}
  $('#mes').value=o.d.slice(0,7);await saveMany(up);return;
 }
 const antigo=edit&&all().find(x=>x.id==edit);
 const it={...antigo,...o,v,id:edit||Date.now().toString(36)},k='m_'+o.d.slice(0,7),prev=edit?month(edit):null;
 if(it.s!='Pago'){delete it.p;delete it.pd;delete it.pa}
 if(caixa&&pd){it.pd=pd;delete it.pa;if(pv&&it.t=='Despesa')it.p=pv;else delete it.p}
 if(it.t!='Transferência')delete it.b;
 edit=null;$('#mes').value=o.d.slice(0,7);
 const up={[k]:{items:[...without(k,it.id).items,it]}};if(prev&&prev!=k)up[prev]=without(prev,it.id);
 await saveMany(up);
});
$('#v').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if('plus' in b.dataset){$('#add').hidden=!$('#add').hidden;if(!$('#add').hidden)$('#nova').focus()}
 if('ok' in b.dataset)addCat();
 if(b.dataset.pg){const x=all().find(i=>i.id==b.dataset.pg);
  modal(`<h2>${esc(x.c)} · ${R(x.v)}</h2><form id="pf" data-id="${esc(x.id)}"><label>Valor pago<input name="p" inputmode="decimal" required value="${br(pg(x))}"></label><label>Data do pagamento<input type="date" name="pd" required value="${x.pd||(x.s=='Pago'?x.d:hoje())}"></label><label>Conta<select name="pa">${opts(az(new Set([...CONTAS,x.pa||x.a])),x.pa||x.a)}</select></label><button class="p">Salvar pagamento</button>${x.s=='Pago'?`<button type="button" data-nao="${esc(x.id)}">Marcar como não paga</button>`:''}</form>`)}
 if(b.dataset.fat){const k=b.dataset.fat,I=compras($('#mes').value).filter(i=>i.k==k),M=$('#mes').value,id=idF(k,M),ex=all().find(i=>i.id==id),m='m_'+M;
  save(m,{items:[...without(m,id).items,{...ex,id,t:'Despesa',c:'Fatura do Cartão '+k,v:I.reduce((t,i)=>t+i.v,0),d:ex?.d||I.map(i=>i.d).sort()[0],s:'Previsto',f:'Boleto',a:k}]})}
 if('ics' in b.dataset)agenda();
 if(b.dataset.am)amortizar(b.dataset.am);
 if('ler' in b.dataset)lerEImportar(b);
 if(b.dataset.inv){const r=IMP[b.dataset.inv];r.out=!r.out;r.sel='';memoria();regras();render();return}
 if('limpar' in b.dataset){if(b.textContent.startsWith('Apagar')){b.textContent='Confirmar: apagar importados';return}limparImport()}
 if('imp' in b.dataset)gravarImport();
 if('recarregar' in b.dataset){location.reload();return}
 if('pdf' in b.dataset){pdfMes($('#pdfesc').value);return}
 if('pushon' in b.dataset){ativarPush();return}
 if('pushoff' in b.dataset){desativarPush();return}
 if(b.dataset.rbk){restaurarBackup(b.dataset.rbk);return}
 if(b.dataset.ir!=null){ir(+b.dataset.ir);return}
 if('politica' in b.dataset){modal(POLITICA);return}
 if('obabrir' in b.dataset){abrirOB();return}
 if('sair' in b.dataset){sair();return}
 if('apagar' in b.dataset){modal('<h2>Excluir minha conta</h2><p>Isso apaga <b>todos</b> os seus dados e não pode ser desfeito. Baixe um backup antes.</p><form id="ex"><label>Digite EXCLUIR para confirmar<input name="t" autocomplete="off"></label><button class="p">Excluir definitivamente</button><small id="exm" class="out"></small></form>');return}
 if(b.dataset.ajuste){ajustar(b.dataset.ajuste);return}
 if(b.dataset.desf){if(b.textContent=='Desfazer'){b.textContent='Confirmar';return}desfazer(b.dataset.desf);return}
 if('addmeta' in b.dataset){const v=num($('#nv').value);if(!(v>0)){aviso('Digite o valor da meta.');return}save('cfg',{...cfg(),meta:{...cfg().meta,[$('#nm').value]:v}});return}
 if('esq' in b.dataset){save('cfg',{...cfg(),lojas:{}});aviso('Categorias memorizadas apagadas.');return}
 if('novacat' in b.dataset){const t=$('#nct').value,n=$('#ncn').value.trim().replace(/\s+/g,' ');if(!n){aviso('Digite o nome da categoria.');return}if(lista(t).some(x=>norm(x)==norm(n))){aviso('Essa categoria já existe.');return}save('cfg',{...cfg(),[KEY[t]]:[...(cfg()[KEY[t]]||[]),n]});return}
 if('todos' in b.dataset){document.querySelectorAll('#v tr[data-l]:not([hidden]) [data-sel]').forEach(c=>c.checked=true);return}
 if('massa' in b.dataset){emMassa();return}
 if(b.dataset.fechar){const m=b.dataset.fechar,F=fechados();save('cfg',{...cfg(),fechados:F.includes(m)?F.filter(x=>x!=m):[...F,m]});return}
 if('volta' in b.dataset){pre=null;render();return}
 if(b.dataset.novo){pre=b.dataset.novo;edit=null;page=1;render()}
 if('bk' in b.dataset)dl.save({filename:'caixa-backup.json',data:JSON.stringify(docs)}).catch(()=>$('#st').textContent='Backup cancelado.');
 const tp=b.dataset.tp,old=b.dataset.ren??b.dataset.del;
 if(tp){const k=KEY[tp],nomes=cfg()[k]||[],usa=i=>(i.t==tp||tp=='Despesa'&&i.t=='Compra no cartão')&&i.c==old;
  if(b.dataset.del!=null){if(all().some(usa)){$('#st').textContent='Esse nome tem lançamentos. Renomeie em vez de excluir.';return}save('cfg',{...cfg(),[k]:nomes.filter(n=>n!=old)})}
  else{const n=b.closest('tr').querySelector('input').value.trim();if(!n||lista(tp).some(x=>x!=old&&norm(x)==norm(n))){$('#st').textContent='Digite um nome que ainda não exista.';return}
   const up={cfg:{...cfg(),[k]:nomes.map(y=>y==old?n:y)}};Object.keys(docs).filter(m=>m[0]=='m'&&docs[m].items.some(usa)).forEach(m=>up[m]={items:docs[m].items.map(i=>usa(i)?{...i,c:n}:i)});saveMany(up)}}
 if(b.dataset.e){edit=b.dataset.e;page=1;render();scrollTo(0,0)}
 if(b.dataset.x){const x=all().find(i=>i.id==b.dataset.x);
  if(x.g){modal(`<h2>${esc(x.c)}</h2><p><button class="p" data-fut="${esc(x.g)}">Cancelar as não pagas</button></p><p><button data-tudo="${esc(x.g)}">Excluir tudo, inclusive pagas</button></p>`);return}
  if(b.textContent=='Excluir'){b.textContent='Confirmar';return}const k=month(x.id);save(k,without(k,x.id))}});
$('#ob').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('obprox' in d)obProx();
 if('obvolta' in d){obLer();OB.passo--;telaOB()}
 if('obfim' in d){$('#ob').hidden=true}
 if('obpular' in d){obPulou=true;$('#ob').hidden=true;OB=null}
 if('obfechar' in d){$('#ob').hidden=true;OB=null}
 if('politica' in d){obLer();modal(POLITICA)}
 if(d.obadd){const i=$('#obnova'),n=i.value.trim();if(!n)return;const c=d.obadd;if(!OB[c].includes(n))OB[c].push(n);obLer();telaOB()}});
document.addEventListener('click',e=>{const b=e.target.closest('#topo [data-sair],#bar button');if(!b)return;
 if('sair' in b.dataset)sair();else if('mais' in b.dataset){maisAberto=!maisAberto;barra()}else if(b.dataset.ir!=null){maisAberto=false;ir(+b.dataset.ir)}});
['input','change'].forEach(ev=>$('#v').addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('#f'))setTimeout(guardarRascunho,0)}));
$('#ob').addEventListener('input',()=>{if(OB){obLer();try{localStorage.setItem(OBK(),JSON.stringify(OB))}catch(e){}}});
$('#ob').addEventListener('change',e=>{const t=e.target;if(t.dataset.obi){const a=OB[t.dataset.obi],v=t.value,k=a.indexOf(v);if(t.dataset.obi=='obj'&&t.checked&&k<0&&a.length>=3){t.checked=false;$('#oberro').textContent='Escolha até 3 objetivos.';return}if(t.checked&&k<0)a.push(v);if(!t.checked&&k>=0)a.splice(k,1)}});
$('#md').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.fut){tira(i=>i.g==d.fut&&i.s!='Pago'&&(i.t!='Compra no cartão'||i.d>hoje()));fechar()}
 if(d.tudo){tira(i=>i.g==d.tudo);fechar()}
 if(d.nao){muda(d.nao,i=>{delete i.p;delete i.pd;delete i.pa;delete i.am;i.s='Previsto';return i});fechar()}
 if('sim' in d){const up={...copia};Object.keys(docs).forEach(k=>{if(!up[k])up[k]=k=='cfg'?{}:{items:[]}});saveMany(up,true);fechar()}});
$('#md').addEventListener('submit',async e=>{e.preventDefault();
 if(e.target.id=='ex'){
  const f=e.target,bt=f.querySelector('button'),m=$('#exm');
  if(f.elements.t.value.trim().toUpperCase()!='EXCLUIR'){m.textContent='Digite EXCLUIR para confirmar.';f.elements.t.focus();return}
  bt.disabled=true;m.textContent='Excluindo…';
  try{const{error}=await window.SB.rpc('apagar_minha_conta');if(error)throw error;
   $('#mc').innerHTML='<h2>Conta excluída</h2><p>Sua conta e todos os seus dados foram apagados. O sistema vai reiniciar…</p>';
   try{Object.keys(localStorage).filter(k=>/^sb-|^caixa-/.test(k)).forEach(k=>localStorage.removeItem(k));sessionStorage.clear()}catch(_){}
   try{await window.SB.auth.signOut({scope:'local'})}catch(_){}
   setTimeout(()=>location.reload(),2500)}
  catch(err){bt.disabled=false;m.textContent='Não foi possível excluir agora: '+(err.message||'tente novamente')}
  return}
const f=Object.fromEntries(new FormData(e.target)),p=num(f.p);if(!(p>0))return;
 if(e.target.id=='am'){confirmar(e.target,p);return}
 muda(e.target.dataset.id,i=>({...i,s:'Pago',p,pd:f.pd,pa:f.pa}));fechar()});
document.addEventListener('change',calc);
$('#v').addEventListener('input',e=>{if(e.target.id=='busca'||e.target.id=='fs')filtra()});
$('#v').addEventListener('keydown',e=>{if(e.target.id=='nova'&&e.key=='Enter'){e.preventDefault();addCat()}});
document.addEventListener('input',e=>{const i=e.target;if(i.inputMode!='decimal')return;const d=i.value.replace(/\D/g,'').slice(0,12);i.value=d?(d/100).toLocaleString('pt-BR',{minimumFractionDigits:2}):'';calc()});
$('#v').addEventListener('change',e=>{const tg=e.target;
 if(tg.dataset.pmeta){const p=perfil();if(!p)return;const v=num(tg.value)||0;save('cfg',{...cfg(),perfil:{...p,[tg.dataset.pmeta]:v,...(tg.dataset.pmeta=='metaMes'&&!p.metaAno?{metaAno:v*12}:{})}});return}
 if(tg.dataset.pref){save('cfg',{...cfg(),pref:{...cfg().pref,[tg.dataset.pref]:tg.value}});return}
 if(tg.dataset.av){const a=avCfg();save('cfg',{...cfg(),avisos:{...a,[tg.dataset.av]:tg.checked}});return}
 if(tg.dataset.avd!=null){const a=avCfg(),d=+tg.dataset.avd;save('cfg',{...cfg(),avisos:{...a,dias:tg.checked?[...new Set([...a.dias,d])]:a.dias.filter(x=>x!=d)}});return}
 if(tg.dataset.oc){const o=cfg().ocultas||[],k=tg.dataset.oc;save('cfg',{...cfg(),ocultas:tg.checked?o.filter(x=>x!=k):[...new Set([...o,k])]});return}
 if(tg.dataset.res!=null){const v=num(tg.value);save('cfg',{...cfg(),reserva:v>0?v:0});return}
 if(tg.dataset.pj){const n=tg.dataset.pj,L=ehPJ().filter(x=>x!=n);if(tg.checked)L.push(n);save('cfg',{...cfg(),pj:L});return}
 if(tg.id=='serie'){$('#amw').innerHTML=amForm(tg.value);calc();return}
 if(tg.id=='imt'){IMT=tg.value;IMP=null;render();return}
 if(tg.id=='imv'){IMV=tg.value;IMP=null;return}
 if(tg.id=='imc'){IMC=tg.value;IMP=null;return}
 if(tg.id=='ext'){aviso(tg.files[0]?'Arquivo anexado. Toque em "Ler extrato e preencher".':'');return}
 if(tg.dataset.row){const r=IMP[tg.dataset.row],k=loja(r);r.sel=tg.value;r.escolhido=1;document.querySelectorAll('#v [data-row]').forEach(s=>{const o=IMP[s.dataset.row];if(loja(o)==k){o.sel=s.value=tg.value;o.escolhido=1}});return}
 if(tg.id=='rest'){if(tg.files[0])restaurar(tg.files[0]);return}
 if(tg.name=='t'&&tg.value=='Amortização'){pre='Amortização';edit=null;render();return}
 if(tg.name=='t'){const F=$('#f').elements,dp=tg.value=='Despesa',fx=tg.value=='Transferência'||tg.value=='Saldo de abertura';F.c.innerHTML=catOpts(tg.value,soUm(tg.value));$('#lb').hidden=!['Transferência','Investimento'].includes(tg.value);$('#add').hidden=true;F.parc.value='Não';$('#lp').hidden=!dp||!!edit;$('#lq').hidden=true;$('#ls').hidden=fx;$('#lv').textContent='Valor (R$)';modo();return}
 if(tg.name=='parc'){const sim=tg.value=='Parcelado';$('#lq').hidden=!sim;$('#lv').textContent=sim?'Valor da parcela (R$)':'Valor (R$)';return}
 if(tg.dataset.p){const id=tg.dataset.p,k=month(id),p=num(tg.value);if(tg.value.trim()&&!(p>0)){$('#st').textContent='Digite o valor pago, como 150,00.';return}
  save(k,{items:docs[k].items.map(i=>{if(i.id!=id)return i;const n={...i,s:p?'Pago':'Previsto'};if(p)n.p=p;else delete n.p;return n})});return}const{k,n}=e.target.dataset;if(!k)return;const c=cfg(),v=num(e.target.value);c[k]={...c[k]};if(v==null)delete c[k][n];else c[k][n]=v;save('cfg',c)});
$('#csv').onclick=async()=>{const q=s=>'"'+String(s??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
 const rows=[['Data','Tipo','Categoria','Forma','Conta','Conta destino','Pago em','Situação','Parcela','Valor','Valor pago'],...all().sort((a,b)=>a.c.localeCompare(b.c,'pt-BR')||a.d.localeCompare(b.d)).map(x=>[fmt(x.d),x.t,x.c,x.f,x.pa||x.a||(x.k?'Cartão '+x.k:''),x.b||'',x.s=='Pago'?fmt(x.pd||x.d):'',x.s,x.g?x.n+' de '+x.N:'',br(x.v),x.s=='Pago'?br(pg(x)):''])];
 try{await dl.save({filename:'caixa.csv',data:'\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n')})}catch(e){$('#st').textContent='Exportação cancelada.'}};
