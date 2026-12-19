// Amortização de parcelamentos.
function amForm(g){
 const r=restam(g);if(!r.length)return'';
 return`<form id="am" data-g="${esc(g)}"><label>Parcelas a amortizar (a partir da última)<select name="k">${r.map((_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></label><label>Valor total real<input name="tot" readonly></label><label>Valor com desconto<input name="p" inputmode="decimal" required placeholder="0,00"></label><label>Desconto conseguido<input name="dc" readonly></label><label>Data do pagamento<input type="date" name="pd" required value="${hoje()}"></label><label>Conta<select name="pa">${opts(az(new Set([...CONTAS,r[0].a])),r[0].a)}</select></label><button class="p">Confirmar amortização</button><small id="amsg" class="out"></small></form>`;
}
function telaAmortizar(){
 const g={};all().filter(i=>i.g&&!i.r&&i.t=='Despesa'&&i.s!='Pago').forEach(i=>(g[i.g]=g[i.g]||[]).push(i));
 const L=Object.entries(g).sort((a,b)=>a[1][0].c.localeCompare(b[1][0].c,'pt-BR'));
 return`<div class="box"><h2>Amortização</h2>${L.length?`<p><label>Compra parcelada<select id="serie"><option value="">Selecione…</option>${L.map(([k,v])=>`<option value="${esc(k)}">${esc(v[0].c)} · ${v.length} parcelas de ${R(v[0].v)}</option>`).join('')}</select></label></p><div id="amw"></div>`:'<p>Nenhuma compra parcelada em aberto.</p>'}<p><button data-volta>Voltar ao novo lançamento</button></p></div>`;
}
const restam=g=>all().filter(i=>i.g==g&&i.s!='Pago').sort((a,b)=>b.n-a.n);
function calc(){
 const f=$('#am');if(!f)return;
 const E=f.elements,tot=restam(f.dataset.g).slice(0,+E.k.value).reduce((t,i)=>t+i.v,0),p=num(E.p.value);
 E.tot.value=R(tot);E.dc.value=p>0&&p<=tot?R(tot-p):'';
}
function amortizar(g){const r=restam(g);if(!r.length)return;modal(`<h2>Amortizar ${esc(r[0].c)}</h2>`+amForm(g));calc()}
function confirmar(form,p){
 const f=Object.fromEntries(new FormData(form)),L=restam(form.dataset.g).slice(0,+f.k),tot=L.reduce((t,i)=>t+i.v,0);
 if(p>tot){$('#amsg').textContent='O valor com desconto não pode passar do total real.';return}
 let sobra=p;const novo={};
 L.forEach((i,j)=>{const parte=j==L.length-1?sobra:Math.floor(p*i.v/tot);sobra-=parte;novo[i.id]={...i,s:'Pago',p:parte,pd:f.pd,pa:f.pa,am:1}});
 const up={};Object.keys(docs).filter(k=>k[0]=='m'&&docs[k].items.some(i=>novo[i.id])).forEach(k=>up[k]={items:docs[k].items.map(i=>novo[i.id]||i)});
 saveMany(up);fechar();
}
