// Perfil do usuário, contas e categorias por tipo.
const ehPJ=()=>cfg().pj||(cfg().perfil?[]:['Nubank PJ','Sicredi']);
function rotulo(x){
 if(x.t=='Receita'&&REND.includes(x.c))return x.c;
 const conta=x.pa||x.a;
 if(x.t=='Transferência')return ehInv(x.b)?'Investimento':ehInv(conta)?'Retirada de investimento':x.c;
 if(x.t!='Saldo de abertura'&&ehInv(conta))return(x.t=='Receita'?'Investimento · ':'Retirada de investimento · ')+x.c;
 return x.c;
}
const tipoLista=t=>t=='Compra no cartão'?'Despesa':t,
perfil=()=>cfg().perfil,
invs=()=>perfil()?perfil().corretoras:['Banco Inter'],
ehInv=c=>!!c&&invs().includes(c),
usadas=t=>[...new Set(all().filter(i=>tipoLista(i.t)==tipoLista(t)).map(i=>i.c))],
planas=t=>Object.values(GRUPOS[tipoLista(t)]||{}).flat(),
lista=t=>{const k=tipoLista(t);return az(new Set([...planas(k),...(cfg()[KEY[k]]||[]),...usadas(k)]))},
minhas=(t,s)=>{const k=tipoLista(t),p=new Set(planas(k));return az([...new Set([...(cfg()[KEY[k]]||[]),...usadas(k),...(s?[s]:[])])].filter(c=>!p.has(c)&&(c==s||!/^Fatura do Cartão /.test(c))))};
function gOpts(t,isSel,val,s){
 const k=tipoLista(t),G=Object.entries(GRUPOS[k]||{}),rel=(perfil()?.renda||[]).flatMap(r=>RENDA_GRUPOS[r]||[]);
 if(k=='Receita')G.sort((a,b)=>(rel.includes(Object.keys(GRUPOS.Receita).indexOf(a[0]))?0:1)-(rel.includes(Object.keys(GRUPOS.Receita).indexOf(b[0]))?0:1));
 const oc=cfg().ocultas||[],vis=a=>a.filter(c=>c==s||!oc.includes(k+'|'+c)),op=c=>`<option value="${esc(val(c))}"${isSel(c)?' selected':''}>${esc(c)}</option>`,o=(l,a)=>a.length?`<optgroup label="${esc(l)}">${a.map(op).join('')}</optgroup>`:'';
 return G.map(([l,a])=>o(l,vis(a))).join('')+o('Minhas categorias',minhas(k,s||''))
}
const catOpts=(t,s)=>'<option value="">Selecione…</option>'+gOpts(t,c=>c==s,c=>c,s);
function sincContas(){
 const p=perfil(),base=p?[...p.bancos,...p.corretoras]:PADRAO;
 const novo=az(new Set(base));if(novo.join('|')!=[...CONTAS].sort().join('|')||CONTAS.length!=novo.length)CONTAS.splice(0,CONTAS.length,...novo);
}
const quem=()=>{const p=perfil();return p?(p.trat=='Você'||!p.trat?p.nome:p.trat+' '+p.nome):''};
const avCfg=()=>({on:true,dias:[10,5,2,0],vencidas:true,...cfg().avisos});
function addCat(){
 const inp=$('#nova'),n=inp.value.trim().replace(/\s+/g,' ');
 if(!n){$('#st').textContent='Digite o nome da nova categoria.';inp.focus();return}
 const tp=$('#f').elements.t.value,k=KEY[tp],old=lista(tp).find(x=>norm(x)==norm(n)),vals=[...new FormData($('#f'))];
 if(!old)save('cfg',{...cfg(),[k]:[...(cfg()[k]||[]),n]});
 const F=$('#f').elements,val=Object.fromEntries(vals),muda=el=>el.dispatchEvent(new Event('change',{bubbles:true}));
 F.t.value=tp;muda(F.t);if(val.parc){F.parc.value=val.parc;muda(F.parc)}
 vals.forEach(([k,v])=>F[k].value=v);
 const s=$('#f').elements.c;s.value=old||n;s.focus();$('#nova').value='';$('#add').hidden=true;
 if(old)$('#st').textContent='Essa categoria já existe e foi selecionada.';
}
