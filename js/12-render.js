// Desenho das telas.
function render(){
 if(!ready)return;
 aplicarPref();document.body.classList.toggle('home',page==7);barra();
 sincContas();
 if(!perfil()&&!obPulou&&$('#ob').hidden&&Object.keys(docs).length+1&&!OB)abrirOB();
 $('#sair').hidden=!window.SB;$('#quem').textContent=quem()?'Olá, '+quem():'';
 const M=$('#mes').value,T=all(),P=cash(T),mm=P.filter(x=>x.d.startsWith(M)),c=cfg(),t=n=>soma(mm,x=>x.t==n);
 if(!avisado){avisado=true;avisos()}
 $('#h').textContent=PG[page];
 [...document.querySelectorAll('nav button')].forEach(b=>b.className=+b.dataset.p==page?'on':'');
 let h='';
 const group=(tp,k)=>{const g={};mm.filter(x=>x.t==tp).forEach(x=>{const n=x[k]||x.c;g[n]=(g[n]||0)+pg(x)});return Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,6)};
 if(page==0){
  const y=M.slice(0,4),ms=[...Array(12)].map((_,i)=>{const a=P.filter(x=>x.d.startsWith(y+'-'+String(i+1).padStart(2,'0')));return[soma(a,x=>x.t=='Receita'),soma(a,x=>x.t=='Despesa')]}),mx=Math.max(1,...ms.flat());
  const svg=ms.map(([a,b],i)=>{const X=i*50+10,r=(v,dx,cl,n)=>`<rect x="${X+dx}" y="${130-v/mx*120}" width="13" height="${v/mx*120}" rx="3" fill="var(--${cl})"><title>${n}: ${R(v)}</title></rect>`;return r(a,0,'in','Entradas')+r(b,16,'out','Saídas')+`<text x="${X+4}" y="148">${'jan fev mar abr mai jun jul ago set out nov dez'.split(' ')[i]}</text>`}).join('');
  const mini=[['Pix pago',soma(mm,x=>x.t=='Despesa'&&x.f=='Pix')],['Débito',soma(mm,x=>x.t=='Despesa'&&x.f=='Débito')],['Faturas de cartão',soma(mm,x=>/^Fatura/.test(x.c))],['Combustível',soma(mm,x=>x.c=='Combustível'||x.c=='Gasolina')],['Compras no cartão',compras(M).reduce((t,i)=>t+i.v,0)],['A pagar (previsto)',soma(T,x=>x.s!='Pago'&&x.t=='Despesa'&&x.d.startsWith(M))]];
  const antes=P.filter(x=>x.d.slice(0,7)<M),ini=soma(antes,entra)-soma(antes,sai)+t('Receita')+t('Saldo de abertura'),s=ini-t('Despesa')-t('Investimento');
  h=`<div class="two"><div class="box hero"><div><small>Saldo inicial (saldo anterior + receitas do mês)</small><big>${R(ini)}</big></div></div><div class="box hero"><div><small>Saldo atual</small><big class="${s<0?'out':'in'}">${R(s)}</big>${antes.length?`<small>Inclui ${R(soma(antes,entra)-soma(antes,sai))} vindos de meses anteriores</small>`:''}</div></div></div><div class="box hero"><div><small>Entradas</small><strong class="in">${R(t('Receita'))}</strong></div><div><small>Saídas</small><strong class="out">${R(t('Despesa'))}</strong></div><div><small>Investido</small><strong class="in">${R(soma(mm,x=>x.t=='Transferência'&&ehInv(x.b)))}</strong></div><div><small>Rendimentos</small><strong class="in">${R(soma(mm,x=>x.t=='Receita'&&REND.includes(x.c)))}</strong></div><div><small>Retirado</small><strong>${R(soma(mm,x=>ehInv(x.a)&&(x.t=='Transferência'||sai(x))))}</strong></div></div>
  <div class="two"><div class="box hero"><div><small>Descontos no mês</small><strong class="in">${R(desc(mm))}</strong></div><div><small>Descontos em ${y}</small><strong class="in">${R(desc(P.filter(x=>x.d.startsWith(y))))}</strong></div></div><div class="box hero"><div><small>Juros no mês</small><strong class="out">${R(jur(mm))}</strong></div><div><small>Juros em ${y}</small><strong class="out">${R(jur(P.filter(x=>x.d.startsWith(y))))}</strong></div></div></div>
  ${metaBox(M)}${educacao(M)}${fim(M,P.filter(x=>x.d.startsWith(y)))}${resumo(M,P)}<div class="box mini">${mini.map(([n,v])=>`<div><small>${n}</small><strong class="out">${R(v)}</strong></div>`).join('')}</div>
  <div class="box"><h2>Entradas e saídas em ${y}</h2><svg viewBox="0 0 610 155" role="img" aria-label="Entradas e saídas por mês">${svg}</svg><small class="in">■ Entradas</small> <small class="out">■ Saídas</small></div>
  <div class="two"><div class="box"><h2>Maiores entradas</h2>${bars(group('Receita','c'))}</div><div class="box"><h2>Maiores saídas</h2>${bars(group('Despesa','c'))}</div></div>`;
 }
 if(page==1){
  const e=(T.find(x=>x.id==edit)&&(x=>({...x,a:x.pa||x.a}))(T.find(x=>x.id==edit)))||{d:M+'-01',t:TIPOS.includes(pre)?pre:'Despesa',s:!TIPOS.includes(pre)?'Previsto':'Pago',f:'Pix',a:''};
  const fixo=e.t=='Transferência'||e.t=='Saldo de abertura';
  const sel=(n,l,a,v)=>`<label>${l}<select name="${n}">${opts(az(a),v)}</select></label>`;
  h=`<div class="box"><h2>${edit?'Editar':'Novo'} lançamento</h2><form id="f"><label><span id="ld">Data</span><input name="d" type="date" required value="${e.d}"></label>${sel('t','Tipo',[...TIPOS,'Amortização'],e.t)}<label><span id="lv">Valor (R$)</span><input name="v" inputmode="decimal" required placeholder="0,00" value="${e.v?(e.v/100).toFixed(2).replace('.',','):''}"></label><label>Categoria<span style="display:flex;gap:6px"><select name="c" required style="flex:1">${catOpts(e.t,e.c||soUm(e.t))}</select><button type="button" data-plus title="Cadastrar nova categoria" aria-label="Cadastrar nova categoria">+</button></span></label><label id="lp"${edit||e.t!='Despesa'?' hidden':''}>Repetir<select name="parc"><option>Não</option><option>Parcelado</option><option>Todo mês</option></select></label><label id="lq" hidden>Quantidade de parcelas<select name="q">${[...Array(47)].map((_,i)=>`<option value="${i+2}">${i+2}x</option>`).join('')}</select></label><label id="lk" hidden>Cartão<select name="k">${opts(az(CONTAS),e.k||'Mercado Pago')}</select></label><label id="lf">Forma<select name="f">${opts(az(FORMAS),e.f)}</select></label><label id="la">Conta<select name="a" required><option value="">Selecione…</option>${opts(az(new Set([...CONTAS,...(e.a?[e.a]:[])])),e.a)}</select></label><label id="lb"${!['Transferência','Investimento'].includes(e.t)?' hidden':''}>Conta destino<select name="b"><option value="">Selecione…</option>${opts(az(CONTAS),e.b)}</select></label><label id="ls">Data do pagamento<input type="date" name="pd" value="${e.pd||(e.id&&e.s=='Pago'?e.d:'')}"></label><label id="lvp">Valor pago, se diferente<input name="pv" inputmode="decimal" value="${e.p?br(e.p):''}"></label><button class="p">${edit?'Salvar alteração':'Adicionar'}</button><div id="add" hidden style="grid-column:1/-1"><input id="nova" maxlength="40" placeholder="Nome da nova categoria" aria-label="Nome da nova categoria"> <button type="button" data-ok>Adicionar</button></div></form></div>`;
  const meus=TIPOS.filter(tp=>tp!='Compra no cartão').flatMap(tp=>(c[KEY[tp]]||[]).map(n=>[tp,n]));
  if(meus.length)h+=`<div class="box scroll"><h2>Nomes que você cadastrou</h2><table>${meus.map(([tp,n])=>`<tr><td>${tp}<td><input aria-label="Nome" maxlength="40" value="${esc(n)}"><td><button data-ren="${esc(n)}" data-tp="${tp}">Renomear</button> <button data-del="${esc(n)}" data-tp="${tp}">Excluir nome</button></tr>`).join('')}</table></div>`;
 }
 if(page==2){
  const L=T.filter(x=>x.d.startsWith(M)).sort((a,b)=>a.c.localeCompare(b.c,'pt-BR')||a.d.localeCompare(b.d));
  h=medalhas(M)+pdfBox()+rel(M,P)+noCartao(M)+`<div class="box scroll"><h2>Lançamentos do mês</h2><p><input id="busca" type="search" placeholder="Buscar categoria, conta…" aria-label="Buscar"> <select id="fs" aria-label="Situação"><option value="">Todas as situações</option><option>Pago</option><option>Previsto</option><option>Na fatura</option><option>Amortizada</option></select></p>${barraMassa(M)}${L.length?`<table><tr><th>Data<th>Categoria<th>Conta<th>Forma<th>Parcela<th class="r">Valor<th class="r">Valor pago<th>Pago em<th>Desconto / juros<th>Situação<th></tr>${L.map(x=>`<tr data-l="${x.am?'Amortizada':esc(x.s)}"><td><input type="checkbox" data-sel="${esc(x.id)}" aria-label="Selecionar" style="height:auto"> ${fmt(x.d)}<td>${esc(rotulo(x))}${x.desc&&REND.includes(x.c)?`<br><small>${esc(papel(x.desc))}</small>`:''}<td>${x.t=='Compra no cartão'?'Cartão '+esc(x.k):esc(x.a)}${x.t=='Transferência'?' → '+esc(x.b):''}<td>${esc(x.f)}<td>${x.r?'Mensal':x.g?x.n+'/'+x.N:''}<td class="r ${x.t=='Receita'?'in':x.t=='Despesa'||x.t=='Compra no cartão'?'out':''}">${R(x.v)}<td class="r ${x.t=='Despesa'?'out':''}">${x.t=='Despesa'&&x.s=='Pago'?R(pg(x)):''}<td>${x.t=='Despesa'&&x.s=='Pago'?fmt(x.pd||x.d)+(x.pa&&x.pa!=x.a?' · '+esc(x.pa):''):''}<td>${desc([x])?`<span class="in">Desconto ${R(desc([x]))}</span>`:jur([x])?`<span class="out">Juros ${R(jur([x]))}</span>`:''}<td>${x.am?'Amortizada':esc(x.s)}<td class="r">${x.t=='Despesa'?`<button data-pg="${esc(x.id)}">${x.s=='Pago'?'Pagamento':'Pagar'}</button> `:''}${x.t=='Despesa'&&x.g&&!x.r&&T.some(i=>i.g==x.g&&i.s!='Pago')?`<button data-am="${esc(x.g)}">Amortizar</button> `:''}${x.g&&!x.r?'':`<button data-e="${esc(x.id)}">Editar</button> `}<button data-x="${esc(x.id)}">Excluir</button></tr>`).join('')}</table>`:'Nenhum lançamento neste mês. Cadastre na aba Lançamentos.'}</div>`;
 }
 if(page==3){
  const Q=P.filter(x=>x.d.slice(0,7)<=M);let tot=0;
  const L=az(new Set([...CONTAS,...P.flatMap(x=>[x.a,x.b]).filter(Boolean)])).map(n=>{const s=saldo(Q,n);tot+=s;return`<tr><td>${esc(n)}<td class="r ${s<0?'out':''}">${R(s)}</tr>`}).join('');
  h=`<div class="box scroll"><table><tr><th>Conta<th class="r">Saldo atual</tr>${L}<tr><th>Total (igual ao Saldo atual do Painel)<th class="r">${R(tot)}</tr></table></div>${fechamento(M)}${conferencias()}${faturas(M)}<div class="box"><button class="p" data-novo="Transferência">Transferir entre contas</button> <button data-novo="Saldo de abertura">Saldo de abertura</button></div><div class="box"><h2>Backup</h2><p><button data-bk${dl?'':' hidden'}>Baixar backup</button> <button data-ics${dl?'':' hidden'}>Exportar vencimentos para a agenda</button></p><label>Restaurar de um arquivo de backup<input type="file" id="rest" accept=".json"></label></div>`;
 }
 if(page==1){
  if(pre=='Amortização')h=telaAmortizar();else if(pre=='Importar')h=telaImportar();
  else h='<p><button data-novo="Amortização">Amortização</button> <button data-novo="Importar">📎 Anexar extrato</button></p>'+h;
 }
 if(page==5)h=investir(M);
 if(page==6)h=configuracoes();
 if(page==7)h=inicio();
 if(page==4)h=planejamento(M)+metasEcon()+metas(M);
 $('#v').innerHTML=h;
 if(page==1&&$('#f')){modo();restaurarRascunho()}
 if(page==6&&window.SB){atualizarPush();listarBackups()}
}
