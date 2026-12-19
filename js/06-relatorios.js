// Painel, relatório, planejamento, investimentos e fechamento do mês.
function faturas(M){
 const g={};compras(M).forEach(i=>g[i.k]=(g[i.k]||0)+i.v);
 const L=az(Object.keys(g)).map(k=>{const x=all().find(i=>i.id==idF(k,M)),b=n=>`<button data-fat="${esc(k)}">${n}</button>`;return`<tr><td>${esc(k)}<td class="r out">${R(g[k])}<td>${!x?b('Lançar fatura'):x.s=='Pago'?'Paga'+(x.v!=g[k]?' (valor diferente das compras)':''):x.v!=g[k]?b('Atualizar fatura'):'Lançada, a pagar'}</tr>`}).join('');
 return`<div class="box scroll"><h2>Faturas de cartão do mês</h2>${L?`<table><tr><th>Cartão<th class="r">Compras<th>Fatura</tr>${L}</table>`:'<small>Nenhuma compra no cartão com vencimento neste mês.</small>'}</div>`;
}
function noCartao(M){
 const g={};compras(M).forEach(i=>g[i.c]=(g[i.c]||0)+i.v);const o=Object.entries(g).sort((a,b)=>b[1]-a[1]);
 return o.length?`<div class="box"><h2>Compras no cartão por categoria</h2>${bars(o)}</div>`:'';
}
function planejamento(M){
 const T=all(),h=hoje(),m0=h.slice(0,7);
 let s=cash(T).reduce((t,x)=>t+(entra(x)?pg(x):sai(x)?-pg(x):0),0);
 const inicio=s,linhas=[...Array(12)].map((_,i)=>{
  const m=addM(m0+'-01',i).slice(0,7),no=d=>i?d.startsWith(m):d.slice(0,7)<=m;
  const P=T.filter(x=>x.s=='Previsto'&&no(x.d)),e=soma(P,x=>x.t=='Receita');
  let o=soma(P,sai);
  T.filter(x=>x.t=='Compra no cartão'&&x.d.startsWith(m)&&!T.some(f=>f.id==idF(x.k,m))).forEach(x=>o+=x.v);
  s+=e-o;return`<tr><td>${m.slice(5)}/${m.slice(2,4)}<td class="r in">${R(e)}<td class="r out">${R(o)}<td class="r ${s<0?'out':''}">${R(s)}</tr>`}).join('');
 const g={};T.filter(x=>x.g&&!x.r&&x.t=='Despesa').forEach(x=>(g[x.g]=g[x.g]||[]).push(x));
 let total=0;
 const div=Object.entries(g).map(([k,v])=>{const a=v.filter(x=>x.s!='Pago');if(!a.length)return'';const f=a.reduce((t,x)=>t+x.v,0);total+=f;return`<tr><td>${esc(v[0].c)}<td>${v.length-a.length} de ${v.length}<td class="r out">${R(f)}<td>${fmt(a.map(x=>x.d).sort().pop())}<td><button data-am="${esc(k)}">Amortizar</button></tr>`}).join('');
 const pj=ehPJ(),mm=cash(T).filter(x=>x.d.startsWith(M));
 const lado=(nome,p)=>{const L=mm.filter(x=>pj.includes(x.a)==p),e=soma(L,x=>x.t=='Receita'),o=soma(L,sai);return`<tr><td>${nome}<td class="r in">${R(e)}<td class="r out">${R(o)}<td class="r ${e<o?'out':''}">${R(e-o)}</tr>`};
 return`<div class="box scroll"><h2>Previsão de saldo, 12 meses</h2><small>Saldo de hoje: ${R(inicio)}. Considera só o que já está lançado; o primeiro mês inclui atrasados.</small><table><tr><th>Mês<th class="r">A receber<th class="r">A pagar<th class="r">Saldo previsto</tr>${linhas}</table></div>
 <div class="box scroll"><h2>Parcelamentos em aberto</h2>${div?`<table><tr><th>Compra<th>Pagas<th class="r">Falta pagar<th>Termina em<th></tr>${div}<tr><th>Total<th><th class="r">${R(total)}<th><th></tr></table>`:'<small>Nenhum parcelamento em aberto.</small>'}</div>
 <div class="box scroll"><h2>PF e PJ no mês selecionado</h2><table><tr><th><th class="r">Receitas<th class="r">Saídas<th class="r">Resultado</tr>${lado('Pessoa física',false)}${lado('Pessoa jurídica',true)}</table><p><small>Marque as contas PJ:</small><br>${CONTAS.map(n=>`<label style="display:inline-block;margin-right:14px"><input type="checkbox" data-pj="${n}"${pj.includes(n)?' checked':''} style="height:auto"> ${n}</label>`).join('')}</p></div>`;
}
const DICAS=[[/aliment|mercado|restaurante|delivery|padaria/i,'Planeje as refeições da semana, leve lista ao mercado e defina um teto para lanches e bar.'],[/gasolina|combust|transporte|moto|ve[ií]culo/i,'Junte os trajetos, calibre os pneus, faça a revisão em dia e compare o preço entre postos.'],[/luz|energia/i,'Desligue aparelhos em espera e reduza o tempo de banho.'],[/água/i,'Procure vazamentos e reduza o tempo de banho.'],[/celular|internet|assinatura/i,'Compare planos, peça desconto na operadora e cancele o que não usa.'],[/shopee|torra|hot point|pagaleve/i,'Espere 48 horas antes de comprar e evite parcelar o que não é necessidade.'],[/acordo|empr[eé]stimo|fatura/i,'Priorize as dívidas com juros mais altos e peça desconto para antecipar parcelas.'],[/lazer/i,'Defina um valor fixo por mês para lazer e procure opções gratuitas.'],[/outras/i,'Reclassifique estes gastos no Relatório para descobrir onde o dinheiro está indo.']];
function gastos(m){
 const g={},C=compras(m),cartoes=C.map(i=>'Fatura do Cartão '+i.k);
 [...cash(all()).filter(x=>x.t=='Despesa'&&x.d.startsWith(m)&&!cartoes.includes(x.c)),...C].forEach(x=>g[x.c]=(g[x.c]||0)+pg(x));return g;
}
function educacao(M){
 const g=gastos(M),ant=addM(M+'-01',-1).slice(0,7),p=gastos(ant),acabou=M<hoje().slice(0,7),top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3),out=[];
 if(acabou)top(p).forEach(([c,v])=>{const n=g[c]||0;if(n<v&&Object.keys(g).length)out.push(`<p class="in"><b>Parabéns!</b> ${esc(c)} caiu ${R(v-n)} em relação ao mês anterior.</p>`)});
 Object.entries(cfg().meta||{}).forEach(([c,m])=>{const u=g[c]||0;out.push(u>m?`<p class="out">Meta de ${esc(c)} ultrapassada em ${R(u-m)}. Segure os próximos gastos nessa categoria.</p>`:acabou?`<p class="in"><b>Meta atingida!</b> ${esc(c)} fechou em ${R(u)}, dentro de ${R(m)}.</p>`:`<p>${esc(c)}: ainda restam ${R(m-u)} da meta.</p>`)});
 const tot=Object.values(g).reduce((a,b)=>a+b,0);
 top(g).forEach(([c,v])=>{const d=DICAS.find(([re])=>re.test(c));out.push(`<p><b>${esc(c)}</b>: ${R(v)} (${Math.round(v/tot*100)}% dos gastos). ${d?d[1]:'Veja o que é essencial e defina uma meta em Planejamento. Cortar 10% já economiza '+R(Math.round(v/10))+'.'}</p>`)});
 return`<div class="box"><h2>Educação financeira</h2>${out.join('')||'<p>Lance seus gastos para receber orientações de economia.</p>'}<p><small>Comece guardando um pouco assim que a receita entrar, antes de gastar.</small></p></div>`;
}
function metas(M){
 const g=gastos(M),m=cfg().meta||{},nomes=az(new Set([...Object.keys(m),...Object.keys(g)]));
 return`<div class="box scroll"><h2>Metas de gasto por mês</h2><p><small>Escreva o máximo que quer gastar. Apague o valor para remover a meta.</small></p><table><tr><th>Categoria<th>Meta (R$)<th class="r">Gasto no mês</tr>${nomes.map(c=>`<tr><td>${esc(c)}<td><input size="10" inputmode="decimal" data-k="meta" data-n="${esc(c)}" value="${m[c]!=null?br(m[c]):''}"><td class="r ${m[c]!=null&&g[c]>m[c]?'out':''}">${R(g[c]||0)}</tr>`).join('')}</table><p><select id="nm" aria-label="Categoria">${opts(lista('Despesa'))}</select> <input id="nv" size="10" inputmode="decimal" placeholder="0,00" aria-label="Valor da meta"> <button data-addmeta>Criar meta</button></p></div>`;
}
function resumo(M,P){
 const ant=addM(M+'-01',-1).slice(0,7),f=m=>{const a=P.filter(x=>x.d.startsWith(m)),e=soma(a,x=>x.t=='Receita'),g=soma(a,x=>x.t=='Despesa');return[e,g,soma(a,x=>x.t=='Transferência'&&ehInv(x.b)),soma(a,x=>x.t=='Receita'&&REND.includes(x.c)),e-g]},A=f(M),B=f(ant);
 return`<div class="box scroll"><h2>Resumo do mês</h2><table><tr><th><th class="r">Este mês<th class="r">Mês anterior<th class="r">Mudança</tr>${['Entradas','Gastos','Aportes','Rendimentos','Resultado (entradas − gastos)'].map((n,i)=>`<tr><td>${n}<td class="r">${R(A[i])}<td class="r">${R(B[i])}<td class="r">${A[i]>B[i]?'+':''}${R(A[i]-B[i])}</tr>`).join('')}</table></div>`;
}
function investir(M){
 const y=M.slice(0,4),Q=cash(all()),Y=Q.filter(x=>x.d.startsWith(y)),rend=x=>x.t=='Receita'&&REND.includes(x.c),ap=x=>x.t=='Transferência'&&ehInv(x.b),ret=x=>ehInv(x.a)&&(x.t=='Transferência'||sai(x)),atual=invs().reduce((t,c)=>t+saldo(Q.filter(x=>x.d<=hoje()),c),0),meta=cfg().reserva;
 const g={};Y.filter(rend).forEach(x=>{const k=(papel(x.desc).match(/[A-Z]{4}\d{1,2}\b/i)||[x.c])[0].toUpperCase();g[k]=(g[k]||0)+pg(x)});
 const meses='jan fev mar abr mai jun jul ago set out nov dez'.split(' ').map((n,i)=>{const a=Y.filter(x=>x.d.startsWith(y+'-'+String(i+1).padStart(2,'0'))),v=[soma(a,ap),soma(a,ret),soma(a,rend)];return v.some(q=>q)?`<tr><td>${n}${v.map(q=>`<td class="r">${R(q)}`).join('')}</tr>`:''}).join('');
 return`<div class="box hero"><div><small>Saldo nas contas de investimento hoje</small><big>${R(atual)}</big></div><div><small>Aportes em ${y}</small><strong>${R(soma(Y,ap))}</strong></div><div><small>Retiradas em ${y}</small><strong>${R(soma(Y,ret))}</strong></div><div><small>Rendimentos em ${y}</small><strong class="in">${R(soma(Y,rend))}</strong></div><div><small>Guardado para os filhos</small><strong>${R(soma(Q,x=>x.c=='Investimento dos filhos'))}</strong></div></div>
 <p><small>Mostra o dinheiro das contas de investimento que você marcou em Configurações. O valor de ações e fundos na corretora não entra.</small></p>
 <div class="box"><h2>Reserva de emergência</h2><label>Meta (R$)<input data-res inputmode="decimal" value="${meta?br(meta):''}"></label>${meta?`<p>${Math.max(0,Math.round(atual/meta*100))}% da meta. ${atual>=meta?'<span class="in">Parabéns, meta atingida!</span>':'Faltam '+R(meta-atual)+'.'}</p>`:''}</div>
 <div class="box scroll"><h2>Mês a mês em ${y}</h2>${meses?`<table><tr><th>Mês<th class="r">Aportes<th class="r">Retiradas<th class="r">Rendimentos</tr>${meses}</table>`:'<small>Sem movimentação neste ano.</small>'}</div>
 <div class="box"><h2>Rendimentos por papel em ${y}</h2>${bars(Object.entries(g).sort((a,b)=>b[1]-a[1]))}</div>`;
}
function fechamento(M){
 const fim=new Date(Date.UTC(+M.slice(0,4),+M.slice(5),0)).toISOString().slice(0,10),F=fechados().includes(M),conf=cfg().conf||{},P=cash(all()),Q=P.filter(x=>x.d<=fim),
 contas=[...new Set(Q.flatMap(x=>[x.a,x.b]).filter(Boolean))].filter(c=>saldo(Q,c)||P.some(x=>x.d.startsWith(M)&&(x.a==c||x.b==c)));
 const L=az(contas).map(c=>{const s=conf[c],ok=!!s&&s.d>=fim&&Math.abs(s.v-doSistema(c,s.d))<1;return{c,ok,txt:!s?'sem extrato importado':s.d<fim?`extrato vai só até ${fmt(s.d)}`:ok?'saldo confere':'saldo não confere'}}),pronto=L.length&&L.every(x=>x.ok)&&fim<hoje();
 return`<div class="box"><h2>Fechamento de ${MESES_N[+M.slice(5)-1]}</h2>${F?'<p class="in">Mês fechado.</p>':''}${L.length?`<table>${L.map(x=>`<tr><td>${esc(x.c)}<td class="${x.ok?'in':'out'}">${x.ok?'✔':'✖'} ${x.txt}</tr>`).join('')}</table>`:'<small>Sem movimentação.</small>'}<p><small>${fim>=hoje()?'O mês ainda não terminou.':pronto?'Tudo conferido. Pode fechar o mês.':'Importe o extrato de cada conta até o último dia do mês e confira o saldo.'}</small></p>${F||pronto?`<button data-fechar="${M}">${F?'Reabrir mês':'Fechar mês'}</button>`:''}</div>`;
}
function bars(list){const m=Math.max(1,...list.map(x=>x[1]));return list.map(([n,v])=>`<div class="bar"><span>${esc(n)}</span><span><i style="width:${v/m*100}%"></i></span><span>${R(v)}</span></div>`).join('')||'<small>Sem valores neste mês.</small>'}
function fim(M,a){
 const y=M.slice(0,4);if(!(M.endsWith('-12')||y<hoje().slice(0,4)))return'';
 const d=desc(a),j=jur(a);
 return(d?`<div class="box"><h2 class="in">Parabéns pela economia!</h2>Você conseguiu ${R(d)} em descontos em ${y}. Continue negociando e antecipando pagamentos.</div>`:'')+(j?`<div class="box"><h2 class="out">Como não pagar juros de novo</h2>Você pagou ${R(j)} de juros em ${y}.<ul><li>Abra os avisos de vencimento e pague antes da data.</li><li>Coloque contas fixas em débito automático, com saldo garantido.</li><li>Alinhe os vencimentos para logo depois das suas receitas.</li><li>Pague a fatura do cartão inteira, evitando o rotativo.</li><li>Negocie dívidas atrasadas antes que os juros cresçam.</li></ul></div>`:'');
}
function rel(M,P){
 const y=M.slice(0,4),nm='jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
 const ms=nm.map((n,i)=>{const a=P.filter(x=>x.d.startsWith(y+'-'+String(i+1).padStart(2,'0'))),g=soma(a,x=>x.t=='Despesa');return[soma(a,x=>x.t=='Receita'),g+soma(a,x=>x.t=='Transferência'&&ehInv(x.b)),g]}),mx=Math.max(1,...ms.flat()),cl=['in','sai','out'],rot=['Entradas','Saídas','Gastos'];
 const svg=ms.map((v,i)=>v.map((q,j)=>`<rect x="${i*50+8+j*13}" y="${170-q/mx*160}" width="11" height="${q/mx*160}" rx="2" fill="var(--${cl[j]})"><title>${rot[j]} ${nm[i]}: ${R(q)}</title></rect>`).join('')+`<text x="${i*50+18}" y="188">${nm[i]}</text>`).join('');
 const rank=(pre,titulo)=>{const g={};P.filter(x=>x.t=='Despesa'&&x.d.startsWith(pre)).forEach(x=>g[x.c]=(g[x.c]||0)+pg(x));const o=Object.entries(g).sort((a,b)=>b[1]-a[1]);return`<div class="box"><h2>Maiores gastos ${titulo}</h2>${bars(o.slice(0,5))}</div><div class="box"><h2>Menores gastos ${titulo}</h2>${bars(o.slice(-5).reverse())}</div>`};
 return`<div class="box"><h2>Mês a mês em ${y}</h2><svg viewBox="0 0 610 195" role="img" aria-label="Entradas, saídas e gastos por mês">${svg}</svg><span class="in">■ Entradas</span> <span class="sai">■ Saídas (gastos + investimentos)</span> <span class="out">■ Gastos</span><div class="scroll"><table><tr><th>Mês<th class="r">Entradas<th class="r">Saídas<th class="r">Gastos</tr>${ms.map((v,i)=>v.some(q=>q)?`<tr><td>${nm[i]}${v.map((q,j)=>`<td class="r ${cl[j]}">${R(q)}`).join('')}</tr>`:'').join('')}</table></div></div><div class="two">${rank(M,'do mês')}${rank(y,'do ano')}</div>`;
}
