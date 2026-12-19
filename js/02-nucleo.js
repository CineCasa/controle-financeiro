// Núcleo: estado, utilidades, leitura e gravação dos dados.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
R=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),
num=s=>{s=String(s).replace(/[R$\s]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return s&&isFinite(s)?Math.round(s*100):null},
pg=x=>x.p??x.v,
soma=(a,f)=>a.reduce((t,x)=>t+(f(x)?pg(x):0),0),
desc=a=>a.reduce((t,x)=>t+(x.t=='Despesa'&&x.p<x.v?x.v-x.p:0),0),
jur=a=>a.reduce((t,x)=>t+(x.t=='Despesa'&&x.p>x.v?x.p-x.v:0),0),
az=a=>[...a].sort((x,y)=>x.localeCompare(y,'pt-BR')),
fmt=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(2,4),
hoje=()=>new Date().toLocaleDateString('sv-SE'),
addM=(d,i)=>{const[y,m,dd]=d.split('-').map(Number),u=new Date(Date.UTC(y,m-1+i,1)),fim=new Date(Date.UTC(u.getUTCFullYear(),u.getUTCMonth()+1,0)).getUTCDate();return u.toISOString().slice(0,8)+String(Math.min(dd,fim)).padStart(2,'0')},
norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const idF=(k,M)=>'fat-'+norm(k).replace(/\W/g,'')+'-'+M,
compras=M=>all().filter(i=>i.t=='Compra no cartão'&&i.d.startsWith(M));
function aviso(m){IMSG=m;$('#st').textContent=m;const e=$('#ist');if(e)e.textContent=m}
const dias=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/864e5;
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
const fechados=()=>cfg().fechados||[];
function travado(up){
 const F=fechados(),fe=x=>x&&(F.includes(x.d.slice(0,7))||x.pd&&F.includes(x.pd.slice(0,7)));
 return F.length>0&&Object.entries(up).some(([k,d])=>{if(k[0]!='m')return false;const A=new Map((docs[k]?.items||[]).map(i=>[i.id,i])),B=new Map((d.items||[]).map(i=>[i.id,i]));return[...new Set([...A.keys(),...B.keys()])].some(id=>JSON.stringify(A.get(id))!=JSON.stringify(B.get(id))&&(fe(A.get(id))||fe(B.get(id))))});
}
function barrar(){render();aviso('Esse mês está fechado. Reabra no Relatório para alterar.');return false}
const REND=['Rendimentos','Proventos','Dividendos','Juros S/Capital'];
function tipoRend(d){return/juros\s*s\/?\s*capital|\bjcp\b/i.test(d)?'Juros S/Capital':/dividendo/i.test(d)?'Dividendos':/rendimento/i.test(d)?'Rendimentos':/provento|\bprov\b/i.test(d)?'Proventos':null}
const papel=d=>String(d||'').replace(/^[* ]*Prov[* ]*/i,'').replace(/\s+/g,' ');
let pend=0,maisAberto=false;
const cash=a=>a.filter(x=>x.s=='Pago').map(x=>({...x,d:x.pd||x.d,a:x.pa||x.a})),
sai=x=>x.t=='Despesa'||x.t=='Investimento',
entra=x=>x.t=='Receita'||x.t=='Saldo de abertura',
saldo=(Q,n)=>soma(Q,x=>x.a==n&&entra(x))+soma(Q,x=>x.b==n&&x.t=='Transferência')-soma(Q,x=>x.a==n&&(sai(x)||x.t=='Transferência')),
br=c=>(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2}),
soUm=t=>lista(t).length==1?lista(t)[0]:undefined;
let docs={},page=7,col=null,ready=false,edit=null,dl=null,pre=null;
const modal=h=>{$('#mc').innerHTML='<button data-close aria-label="Fechar">✕</button>'+h;$('#md').hidden=false},
fechar=()=>{$('#mc').innerHTML='';$('#md').hidden=true;$('#pop').hidden=true};
function muda(id,fn){const k=month(id);save(k,{items:docs[k].items.map(i=>i.id==id?fn({...i}):i)})}
function tira(test){const up={};Object.keys(docs).filter(k=>k[0]=='m'&&(docs[k].items||[]).some(test)).forEach(k=>up[k]={items:docs[k].items.filter(i=>!test(i))});saveMany(up)}
const all=()=>Object.keys(docs).filter(k=>k[0]=='m').flatMap(k=>docs[k].items||[]).map(i=>i.t=='Receita'&&(i.c=='Extra'||i.c=='Outras receitas')&&i.desc&&tipoRend(i.desc)?{...i,c:tipoRend(i.desc)}:i),
cfg=()=>({meta:{},ini:{},banco:{},...docs.cfg});
async function save(id,data){
 if(travado({[id]:data}))return barrar();
 const old=docs[id];docs[id]=data;render();
 try{if(col)await col.doc(id).set(data);else localStorage.setItem('caixa',JSON.stringify(docs));$('#st').textContent=col?'Salvo':'Salvo só neste navegador'}
 catch(e){if(old)docs[id]=old;else delete docs[id];render();$('#st').textContent='Não foi possível salvar. Verifique a conexão e tente de novo.'}
}
const opts=(a,s)=>a.map(o=>`<option${o==s?' selected':''}>${esc(o)}</option>`).join('');
async function saveMany(up,livre){
 if(!livre&&travado(up))return barrar();
 Object.assign(docs,up);render();
 try{for(const[k,d]of Object.entries(up)){if(col)await col.doc(k).set(d)}if(!col)localStorage.setItem('caixa',JSON.stringify(docs));$('#st').textContent='Salvo'}
 catch(e){$('#st').textContent='Parte das parcelas não foi salva. Confira os meses e tente de novo.'}
}
let avisado=false;
function month(id){const x=all().find(i=>i.id==id);return'm_'+x.d.slice(0,7)}
const without=(k,id)=>({items:(docs[k]?.items||[]).filter(i=>i.id!=id)});
let copia=null;
