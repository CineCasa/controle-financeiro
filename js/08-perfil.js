// Questionário inicial, tela inicial e configurações.
let OB=null,obPulou=false;
function abrirOB(passo=0){
 const p=perfil(),dados=Object.keys(docs).some(k=>k[0]=='m'),contasDados=[...new Set(all().flatMap(i=>[i.a,i.pa,i.b]).filter(Boolean))];
 OB={passo,trat:p?.trat||'Sr.',nome:p?.nome||'',renda:[...(p?.renda||[])],bancos:[...(p?p.bancos:dados?[...new Set([...PADRAO,...contasDados])]:[])],corretoras:[...(p?p.corretoras:dados&&contasDados.includes('Banco Inter')?['Banco Inter']:[])],obj:[...(Array.isArray(p?.obj)?p.obj:p?.obj?[p.obj]:[])],metaMes:p?.metaMes||0,metaAno:p?.metaAno||0,aceite:!!p?.aceite,existente:dados&&!p};
 let salvo=null;try{salvo=JSON.parse(localStorage.getItem(OBK()))}catch(e){}
 if(!p&&salvo&&typeof salvo.passo=='number')OB={...OB,...salvo};
 $('#ob').hidden=false;telaOB();
}
function chips(lista_,chave,titulo){
 return`<fieldset><legend><b>${titulo}</b></legend><div class="chips">${lista_.map(n=>`<label><input type="checkbox" data-obi="${chave}" value="${esc(n)}"${OB[chave].includes(n)?' checked':''}> ${esc(n)}</label>`).join('')}</div></fieldset>`;
}
function telaOB(){
 const O=OB,P=O.passo,ext=c=>O[c].filter(n=>![...TRAD,...DIGI,...CORR_NAC,...CORR_INT].includes(n));
 const add=c=>`<p class="chips">${ext(c).map(n=>`<label><input type="checkbox" data-obi="${c}" value="${esc(n)}" checked> ${esc(n)}</label>`).join('')}</p><p><input id="obnova" maxlength="40" placeholder="Não encontrou? Digite aqui" aria-label="Nova instituição"> <button type="button" data-obadd="${c}" aria-label="Incluir">+</button></p>`;
 const T=['Sr.','Sra.','Dr.','Dra.','Você'],R_=[['clt','CLT ou servidor público'],['pj','Autônomo, freelancer, MEI ou PJ'],['apos','Aposentado ou pensionista'],['inv','Invisto e recebo rendimentos']],OBJ=[['organizar','Organizar minhas contas'],['economizar','Economizar mais'],['dividas','Quitar dívidas'],['investir','Começar a investir'],['pfpj','Separar pessoa física e pessoa jurídica']];
 const corpo=[
  `<h2>Bem-vindo(a)! Como prefere ser tratado(a)?</h2><p><div class="chips">${T.map(x=>`<label><input type="radio" name="trat" value="${x}"${O.trat==x?' checked':''}> ${x}</label>`).join('')}</div></p><label>Seu nome ou apelido<input id="obnome" maxlength="30" value="${esc(O.nome)}" autocomplete="given-name"></label>`,
  `<h2>De onde vem sua renda?</h2><p><small>Escolha quantas quiser. Isso organiza as categorias de receita.</small></p><div class="chips">${R_.map(([k,l])=>`<label><input type="checkbox" data-obi="renda" value="${k}"${O.renda.includes(k)?' checked':''}> ${l}</label>`).join('')}</div>`,
  `<h2>Quais bancos você usa?</h2>${chips(TRAD,'bancos','Bancos tradicionais')}${chips(DIGI,'bancos','Bancos digitais')}${add('bancos')}`,
  `<h2>Usa corretoras de investimento?</h2><p><small>Contas marcadas aqui são tratadas como investimento: envios viram aportes e saídas viram retiradas.</small></p>${chips(CORR_NAC,'corretoras','Corretoras nacionais')}${chips(CORR_INT,'corretoras','Corretoras internacionais')}${add('corretoras')}`,
  `<h2>Quais são seus objetivos?</h2><p><small>Escolha até 3.</small></p>${chips(OBJ.map(x=>x[0]),'obj','').replace(/value="([^"]+)"([^>]*)> [^<]+/g,(m,v,rest)=>`value="${v}"${rest}> ${OBJ.find(x=>x[0]==v)[1]}`)}`,
  `<h2>Sua meta de economia</h2><p><small>Quanto você quer guardar? Cada mês em que a meta for atingida rende uma medalha. No fim do ano, as medalhas viram um troféu.</small></p><label>Meta por mês (R$)<input id="obmm" inputmode="decimal" placeholder="0,00" value="${O.metaMes?br(O.metaMes):''}"></label><label>Meta no ano (R$)<input id="obma" inputmode="decimal" placeholder="0,00" value="${O.metaAno?br(O.metaAno):''}"></label><p><small>Se deixar o valor anual vazio, usamos 12 vezes o mensal.</small></p>`,
  `<h2>Sua privacidade</h2><p>Este sistema <b>nunca</b> pede senha de banco ou cartão e <b>não se conecta</b> à sua conta bancária. Você registra ou importa os lançamentos, e só você vê os seus dados.</p><p><button type="button" data-politica>Ler a política de privacidade</button></p><label class="chips"><input type="checkbox" id="obaceite"${O.aceite?' checked':''}> Li e aceito a política de privacidade</label>`
 ][P];
 try{localStorage.setItem(OBK(),JSON.stringify(OB))}catch(e){}
 $('#obc').innerHTML=`<p><small>Passo ${P+1} de 7</small>${perfil()?' · <button type="button" data-obfechar>Cancelar</button>':' · <button type="button" data-obpular>Pular por agora</button>'}</p>${corpo}<p id="oberro" class="out" role="alert"></p><p>${P?'<button type="button" data-obvolta>Voltar</button> ':''}<button type="button" class="p" data-obprox>${P==6?'Concluir':'Continuar'}</button></p>`;
}
function obLer(){
 const O=OB;
 if(O.passo==0){O.trat=document.querySelector('[name=trat]:checked')?.value||O.trat;O.nome=$('#obnome').value.trim()}
 if(O.passo==5){O.metaMes=num($('#obmm').value)||0;O.metaAno=num($('#obma').value)||0}
 if(O.passo==6)O.aceite=$('#obaceite').checked;
}
function obProx(){
 obLer();const O=OB,e=m=>$('#oberro').textContent=m;
 if(O.passo==0&&!O.nome){e('Digite seu nome ou apelido.');return}
 if(O.passo==2&&!O.bancos.length){e('Escolha ao menos um banco, ou digite o seu.');return}
 if(O.passo==6){
  if(!O.aceite){e('Para continuar, aceite a política de privacidade.');return}
  const c=cfg(),primeira=!c.perfil,dados=Object.keys(docs).some(k=>k[0]=='m'),j=(a,b)=>[...new Set([...(a||[]),...b])];
  save('cfg',{...c,perfil:{v:1,trat:O.trat,nome:O.nome,renda:O.renda,bancos:O.bancos,corretoras:O.corretoras,obj:O.obj,metaMes:O.metaMes,metaAno:O.metaAno||O.metaMes*12,aceite:hoje()},...(O.existente||dados&&!c.perfil?{cats:j(c.cats,PESSOAIS.Despesa),rec:j(c.rec,PESSOAIS.Receita)}:{})});
  OB=null;try{localStorage.removeItem(OBK())}catch(e){}if(primeira){sessionStorage.setItem('saudou','1');telaBoasVindas()}else $('#ob').hidden=true;return;
 }
 O.passo++;telaOB();
}
const POLITICA=`<h2>Política de privacidade</h2><p><b>Dados que guardamos:</b> seu e-mail (para entrar), seu nome e tratamento, os bancos e corretoras que escolheu e os lançamentos que você digita ou importa.</p><p><b>O que não fazemos:</b> não pedimos senha de banco ou cartão, não nos conectamos à sua conta bancária, não vendemos nem compartilhamos seus dados. Não digite números de cartão, senhas ou CPF nas descrições.</p><p><b>Extratos:</b> o arquivo é lido no seu aparelho. Guardamos apenas os lançamentos, com números longos mascarados. Quando a leitura usa inteligência artificial (PDF ou foto), o texto do extrato é enviado ao serviço de IA só para essa leitura.</p><p><b>Seus direitos:</b> você pode baixar todos os seus dados, corrigir lançamentos e excluir a conta, o que apaga seus dados do banco.</p><p><b>Fase atual:</b> o sistema está em teste com poucos usuários conhecidos, então ainda não substitui um serviço comercial com atendimento.</p>`;
function inicio(){
 return`<p>${quem()?`Olá, ${esc(quem())}! `:''}O que você quer fazer?</p><div class="grade">${[1,3,2,0,4,5,6].map(i=>`<button data-ir="${i}">${icoPg(i,36)}${PG[i]}</button>`).join('')}<button class="p" data-novo="Importar">${ico('clip','#fff',36)}Anexar extrato</button></div>`;
}
function ir(i){page=i;edit=pre=IMP=null;$('#st').textContent='';try{if(location.hash!='#'+SLUG[i])location.hash=SLUG[i]}catch(e){}render();scrollTo(0,0)}
function tabelaNomes(){
 const c=cfg(),meus=TIPOS.filter(tp=>tp!='Compra no cartão').flatMap(tp=>(c[KEY[tp]]||[]).map(n=>[tp,n]));
 return meus.length?`<table>${meus.map(([tp,n])=>`<tr><td>${tp}<td><input aria-label="Nome" maxlength="40" value="${esc(n)}"><td><button data-ren="${esc(n)}" data-tp="${tp}">Renomear</button> <button data-del="${esc(n)}" data-tp="${tp}">Excluir</button></tr>`).join('')}</table>`:'<small>Você ainda não criou categorias próprias.</small>';
}
function configuracoes(){
 const p=perfil(),c=cfg(),pf=c.pref||{},av=avCfg(),pj=ehPJ(),F=fechados(),oc=c.ocultas||[],radio=(n,v,l,at)=>`<label class="chips"><input type="radio" name="${n}" data-pref="${n}" value="${v}"${(at||'')==v?' checked':''}> ${l}</label>`;
 const sec=(t,h,ic)=>`<div class="box"><h2>${t}</h2>${h}</div>`;
 const cats=['Despesa','Receita'].map(t=>`<details><summary>${t=='Despesa'?'Despesas':'Receitas'}: escolher o que aparece nas listas</summary>${Object.entries(GRUPOS[t]).map(([g,a])=>`<p style="text-align:center"><b>${esc(g)}</b></p><div class="chips">${a.map(n=>`<label><input type="checkbox" data-oc="${t}|${esc(n)}"${oc.includes(t+'|'+n)?'':' checked'}> ${esc(n)}</label>`).join('')}</div>`).join('')}</details>`).join('');
 return sec('Perfil',p?`<p>${esc(quem())}<br><small>Bancos: ${esc(p.bancos.join(', ')||'nenhum')}<br>Corretoras: ${esc(p.corretoras.join(', ')||'nenhuma')}</small></p><button data-obabrir>Editar nome, bancos e corretoras</button>`:'<p>Perfil ainda não preenchido.</p><button data-obabrir>Preencher agora</button>')+
 sec('Aparência',`<p><b>Tema</b></p><div class="chips">${radio('tema','escuro','Escuro',pf.tema||'escuro')}${radio('tema','claro','Claro',pf.tema||'escuro')}</div><p><b>Tamanho do texto</b></p><div class="chips">${radio('fonte','p','Pequeno',pf.fonte||'m')}${radio('fonte','m','Normal',pf.fonte||'m')}${radio('fonte','g','Grande',pf.fonte||'m')}</div>`)+
 sec('Avisos de vencimento',`<label class="chips"><input type="checkbox" data-av="on"${av.on?' checked':''}> Mostrar aviso ao abrir o sistema</label><p><small>Avisar quando faltarem:</small></p><div class="chips">${[10,5,2,0].map(d=>`<label><input type="checkbox" data-avd="${d}"${av.dias.includes(d)?' checked':''}> ${d?d+' dias':'no dia'}</label>`).join('')}<label><input type="checkbox" data-av="vencidas"${av.vencidas?' checked':''}> Contas vencidas</label></div>`)+
 sec('Contas de pessoa jurídica',`<p><small>Marque as contas usadas para o negócio (aparecem separadas em Planejamento).</small></p><div class="chips">${CONTAS.map(n=>`<label><input type="checkbox" data-pj="${esc(n)}"${pj.includes(n)?' checked':''}> ${esc(n)}</label>`).join('')}</div>`)+
 sec('Categorias',`<p><small>Crie categorias próprias, renomeie, exclua as que não usa e esconda as que não quer ver.</small></p><form id="ncf"><label>Tipo<select id="nct"><option>Despesa</option><option>Receita</option></select></label><label>Nome<input id="ncn" maxlength="40"></label><button type="button" data-novacat>Criar categoria</button></form><div class="scroll">${tabelaNomes()}</div>${cats}`)+
 sec('Meta de economia',`<p><small>Cada mês em que você economizar a meta rende uma medalha. No fim do ano, as medalhas viram um troféu.</small></p>${p?`<label>Por mês (R$)<input data-pmeta="metaMes" inputmode="decimal" value="${p.metaMes?br(p.metaMes):''}"></label><label>No ano (R$)<input data-pmeta="metaAno" inputmode="decimal" value="${p.metaAno?br(p.metaAno):''}"></label>`:'<small>Preencha o perfil primeiro.</small>'}`)+
 sec('Metas e fechamento',`<p><button data-ir="4">Definir metas de gasto</button></p><p><small>Meses fechados não aceitam alterações.</small></p>${F.length?F.map(m=>`<p>${m.slice(5)}/${m.slice(0,4)} <button data-fechar="${m}">Reabrir</button></p>`).join(''):'<p><small>Nenhum mês fechado.</small></p>'}`)+
 sec('Importação de extratos',`<p><small>O sistema lembra a categoria de ${Object.keys(c.lojas||{}).length} estabelecimentos.</small></p><button data-esq>Esquecer categorias memorizadas</button>`)+
 (window.SB?sec('Avisos no celular','<div id="pushbox"><small>Verificando…</small></div>')+sec('Backups semanais','<p><small>O sistema guarda uma cópia dos seus dados todo domingo, por 12 semanas. Restaurar substitui os dados atuais.</small></p><div id="bks"><small>Carregando…</small></div>'):'')+
 sec('Privacidade, dados e conta',`<p><button data-politica>Política de privacidade</button> <button data-bk${dl?'':' hidden'}>Baixar meus dados</button></p><p>${window.SB?'<button data-sair>Sair</button> <button data-apagar>Excluir minha conta</button>':''}</p><p><small>Controle Financeiro · versão 2.0</small></p>`);
}
