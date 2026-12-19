// Mensagens de educação financeira, saudação, medalhas e abertura.
const MSGS=[
{id:'e1',k:'educ',tp:'c',a:'Warren Buffett',f:'frase atribuída',t:'Não poupe o que sobra depois de gastar; gaste o que sobra depois de poupar.'},
{id:'e2',k:'educ',tp:'c',a:'Benjamin Franklin',f:'O Caminho da Riqueza',t:'Cuidado com pequenas despesas: um pequeno vazamento afunda um grande navio.'},
{id:'e3',k:'educ',tp:'c',a:'George S. Clason',f:'O Homem Mais Rico da Babilônia, tradução livre',t:'Uma parte de tudo o que você ganha é sua para guardar.'},
{id:'e4',k:'educ',tp:'c',a:'Morgan Housel',f:'A Psicologia Financeira, tradução livre',t:'Ir bem com dinheiro tem pouco a ver com o quão inteligente você é e muito a ver com como você se comporta.'},
{id:'e5',k:'educ',tp:'c',a:'Benjamin Graham',f:'O Investidor Inteligente, tradução livre',t:'O maior problema do investidor, e até o seu pior inimigo, provavelmente é ele mesmo.'},
{id:'e6',k:'educ',tp:'c',a:'Charlie Munger',f:'frase atribuída',t:'A primeira regra dos juros compostos: nunca os interrompa sem necessidade.'},
{id:'e7',k:'educ',tp:'c',a:'Peter Lynch',f:'frase atribuída',t:'Saiba o que você possui e saiba por que possui.'},
{id:'e8',k:'educ',tp:'c',a:'Robert Kiyosaki',f:'frase atribuída',t:'Não importa quanto você ganha, e sim quanto você mantém.'},
{id:'e9',k:'educ',tp:'c',a:'John Bogle',f:'frase atribuída',t:'O tempo é seu amigo; o impulso é seu inimigo.'},
{id:'e10',k:'educ',tp:'c',a:'Ray Dalio',f:'Princípios, tradução livre',t:'Dor mais reflexão é igual a progresso.'},
{id:'e11',k:'educ',tp:'i',a:'Reinaldo Domingos',f:'método DSOP',t:'organize a vida financeira nesta ordem: diagnosticar a situação, sonhar, orçar e poupar.'},
{id:'e12',k:'educ',tp:'i',a:'Gustavo Cerbasi',f:'Casais Inteligentes Enriquecem Juntos',t:'quem conversa sobre dinheiro em casa e define objetivos em comum constrói patrimônio com mais facilidade.'},
{id:'e13',k:'educ',tp:'i',a:'Luiz Barsi Filho',f:'sua filosofia de investimento',t:'investir em boas empresas pagadoras de dividendos e reinvestir os proventos, com paciência por décadas, forma patrimônio.'},
{id:'e14',k:'educ',tp:'i',a:'Thiago Nigro',f:'O Primo Rico',t:'gastar menos do que se ganha e investir a diferença todo mês, com constância, vale mais do que tentar acertar o momento certo.'},
{id:'e15',k:'educ',tp:'i',a:'Nathalia Arcuri',f:'Me Poupe!',t:'trate a poupança como a primeira conta do mês, e não como aquilo que sobra no fim.'},
{id:'e16',k:'educ',tp:'i',a:'Dave Ramsey',f:'Transformação Total do Dinheiro',t:'quite primeiro as menores dívidas: cada vitória rápida dá motivação para enfrentar as maiores.'},
{id:'e17',k:'educ',tp:'i',a:'David Bach',f:'The Automatic Millionaire',t:'automatize a poupança e o investimento: o dinheiro que sai da conta antes de você ver não faz falta.'},
{id:'e18',k:'educ',tp:'i',a:'Thomas Stanley e William Danko',f:'O Milionário Mora ao Lado',t:'a maioria dos milionários constrói riqueza vivendo abaixo de seus meios.'},
{id:'e19',k:'educ',tp:'i',a:'Benjamin Graham',f:'O Investidor Inteligente',t:'a margem de segurança, pagar menos do que algo vale, protege você dos próprios erros.'},
{id:'i1',k:'incent',tp:'c',a:'Warren Buffett',f:'frase atribuída',t:'Quanto mais você aprende, mais você ganha.'},
{id:'i2',k:'incent',tp:'c',a:'Warren Buffett',f:'frase atribuída',t:'Alguém está sentado à sombra hoje porque alguém plantou uma árvore há muito tempo.'},
{id:'i3',k:'incent',tp:'i',a:'John Bogle',f:'seu lema "fique no caminho"',t:'manter o plano em qualquer clima, sem se deixar levar pelas emoções, é o que traz resultado.'},
{id:'i4',k:'incent',tp:'c',a:'Benjamin Franklin',f:'frase atribuída',t:'Um investimento em conhecimento paga os melhores juros.'},
{id:'i5',k:'incent',tp:'c',a:'Peter Drucker',f:'frase atribuída',t:'O que não é medido não é gerenciado.'},
{id:'i6',k:'incent',tp:'i',a:'Morgan Housel',f:'A Psicologia Financeira',t:'grandes resultados vêm de tempo e constância, não de intensidade.'},
{id:'i7',k:'incent',tp:'i',a:'Gustavo Cerbasi',f:'seus livros de finanças pessoais',t:'quem acompanha o próprio dinheiro decide com calma, e quem decide com calma gasta melhor.'},
{id:'i8',k:'incent',tp:'i',a:'Thiago Nigro',f:'O Primo Rico',t:'constância vence a pressa quando o assunto é construir patrimônio.'},
{id:'i9',k:'incent',tp:'i',a:'Nathalia Arcuri',f:'Me Poupe!',t:'cada real registrado é um passo rumo à sua autonomia financeira.'},
{id:'i10',k:'incent',tp:'i',a:'Luiz Barsi Filho',f:'sua filosofia de investimento',t:'a paciência é o principal ativo do investidor de longo prazo.'},
{id:'i11',k:'incent',tp:'i',a:'Reinaldo Domingos',f:'método DSOP',t:'seus sonhos precisam de orçamento para saírem do papel.'},
{id:'i12',k:'incent',tp:'i',a:'Charlie Munger',f:'suas palestras e cartas',t:'evitar os erros grandes já coloca você à frente da maioria.'},
{id:'i13',k:'incent',tp:'i',a:'Ray Dalio',f:'Princípios',t:'registrar o que deu errado e ajustar o rumo é o que gera progresso.'},
{id:'i14',k:'incent',tp:'i',a:'Robert Kiyosaki',f:'Pai Rico, Pai Pobre',t:'conhecer o que entra e o que sai é o primeiro passo para fazer o dinheiro trabalhar a seu favor.'},
{id:'i15',k:'incent',tp:'i',a:'Thomas Stanley e William Danko',f:'O Milionário Mora ao Lado',t:'a riqueza costuma ser construída em silêncio, com hábitos simples repetidos todos os dias.'},
{id:'i16',k:'incent',tp:'i',a:'Benjamin Graham',f:'O Investidor Inteligente',t:'disciplina vale mais do que previsões.'},
{id:'i17',k:'incent',tp:'c',a:'Dave Ramsey',f:'frase atribuída',t:'Um orçamento é dizer ao seu dinheiro para onde ir, em vez de se perguntar para onde ele foi.'},
{id:'i18',k:'incent',tp:'i',a:'Peter Lynch',f:'Um Passo à Frente de Wall Street',t:'invista apenas no que você entende, e use o seu conhecimento do dia a dia a seu favor.'},
{id:'i19',k:'incent',tp:'i',a:'David Bach',f:'The Automatic Millionaire',t:'pequenos valores guardados com regularidade viram grandes patrimônios.'}];
const saud=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'},
MESES_N=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function proxMsg(k){
 let v=cfg().msgs||[],pool=MSGS.filter(m=>!v.includes(m.id)),ciclo=false;
 if(!pool.length){v=[];ciclo=true;pool=MSGS}
 const pref=pool.filter(m=>m.k==k),m=(pref.length?pref:pool)[Math.floor(Math.random()*(pref.length?pref.length:pool.length))];
 save('cfg',{...cfg(),msgs:[...v,m.id]});return m;
}
const msgHtml=m=>m.tp=='c'?`<blockquote style="margin:12px 0;padding-left:12px;border-left:3px solid var(--in)">“${esc(m.t)}”<br><small>— ${esc(m.a)} (${esc(m.f)})</small></blockquote>`:`<blockquote style="margin:12px 0;padding-left:12px;border-left:3px solid var(--in)"><b>${esc(m.a)}</b> (${esc(m.f)}) defende que ${esc(m.t)}</blockquote>`;
function econMes(m){const a=cash(all()).filter(x=>x.d.startsWith(m));return soma(a,x=>x.t=='Receita')-soma(a,x=>x.t=='Despesa')}
function personalizada(){
 const p=perfil(),m=hoje().slice(0,7),n=all().filter(x=>x.d.startsWith(m)).length,e=econMes(m);
 let t=n?`Você já registrou ${n} lançamento${n>1?'s':''} em ${MESES_N[+m.slice(5)-1]}. Controlar o dinheiro todo dia é o que transforma intenção em resultado.`:'Seu primeiro passo de hoje: registre um lançamento. Quem acompanha o dinheiro decide melhor.';
 if(p?.metaMes>0)t+=e>=p.metaMes?` Você já bateu a meta de economia do mês: ${R(e)} guardados!`:` Faltam ${R(p.metaMes-Math.max(0,e))} para a meta de economia deste mês.`;
 return t;
}
async function saudar(){
 if(!perfil()||sessionStorage.getItem('saudou'))return;
 await splashFim;if($('#ob').hidden==false)return;
 sessionStorage.setItem('saudou','1');
 const m=proxMsg('incent');
 modal(`<h2>${saud()}, ${esc(perfil().nome)}!</h2><p>${esc(personalizada())}</p>${msgHtml(m)}<p><button class="p" data-close>Vamos lá</button></p>`);
}
function telaBoasVindas(){
 const m=proxMsg('educ');$('#ob').hidden=false;
 $('#obc').innerHTML=`<h2>${saud()}, ${esc(perfil().nome)}! Tudo pronto.</h2><p>Antes de começar, uma lição de quem entende de dinheiro:</p>${msgHtml(m)}<p><button class="p" data-obfim>Abrir o sistema</button></p>`;
}
const svgMedalha=(on,n)=>`<svg viewBox="0 0 24 24" style="width:44px;height:44px" aria-hidden="true"><path d="M8.5 2l3.5 8M15.5 2L12 10" stroke="${on?'#ef4444':'#64748b'}" stroke-width="2.5" fill="none"/><circle cx="12" cy="15" r="6.5" fill="${on?'#f5b301':'#334155'}" stroke="${on?'#b7791f':'#475569'}"/><text x="12" y="17.8" text-anchor="middle" font-size="7.5" font-weight="800" fill="${on?'#7a4b00':'#94a3b8'}" style="fill:${on?'#7a4b00':'#94a3b8'}">${n}</text></svg>`,
svgTrofeu=`<svg viewBox="0 0 24 24" style="width:64px;height:64px" aria-hidden="true"><path d="M7 3h10v6a5 5 0 01-10 0V3z" fill="#f5b301" stroke="#b7791f"/><path d="M7 5H4v1a3 3 0 003 3M17 5h3v1a3 3 0 01-3 3" fill="none" stroke="#b7791f" stroke-width="1.6"/><path d="M12 14v4M8 21h8M10 18h4" stroke="#b7791f" stroke-width="2" fill="none"/></svg>`;
function medalhas(M){
 const p=perfil(),y=+M.slice(0,4),atual=hoje().slice(0,7),mm=p?.metaMes||0,ma=p?.metaAno||mm*12;
 if(!(mm>0))return`<div class="box"><h2>Medalhas</h2><p><small>Defina sua meta de economia para ganhar uma medalha por mês e um troféu no fim do ano.</small></p><button data-ir="6">Definir meta</button></div>`;
 const meses=[...Array(12)].map((_,i)=>{const m=y+'-'+String(i+1).padStart(2,'0'),e=econMes(m);return{m,e,fim:m<atual,ok:m<atual&&e>=mm}}),ganhas=meses.filter(x=>x.ok).length,total=meses.reduce((t,x)=>t+Math.max(0,x.e),0),fimAno=y<+atual.slice(0,4);
 const trofeu=fimAno&&total>=ma;
 return`<div class="box" style="text-align:center"><h2>${trofeu?'Troféu de '+y:'Medalhas de '+y}</h2>${trofeu?`<p>${svgTrofeu}</p><p><b>Parabéns!</b> Você economizou ${R(total)} e superou a meta anual de ${R(ma)}. Cada mês de disciplina valeu a pena. Continue assim em ${y+1}!</p>`:`<div class="chips" style="justify-content:center">${meses.map((x,i)=>`<span title="${MESES_N[i]}: ${R(x.e)}" style="display:inline-flex;flex-direction:column;align-items:center;margin:2px">${svgMedalha(x.ok,i+1)}<small>${MESES_N[i].slice(0,3)}</small></span>`).join('')}</div><p><small>${ganhas} de 12 medalhas. Meta mensal ${R(mm)}; meta anual ${R(ma)}; economizado no ano ${R(total)}.${fimAno&&!trofeu?' A meta anual não foi atingida desta vez.':''}</small></p>`}</div>`;
}
let splashFim=Promise.resolve();
function splash(){
 const ms=window.__splashMs??5200,el=$('#ini');$('#ini-sd').textContent=saud()+'!';$('#ini-logo').src=LOGO;
 splashFim=new Promise(ok=>{
  if(!ms){el.hidden=true;ok();return}
  const t0=performance.now(),b=$('#ini-b'),pc=$('#ini-pc');
  const f=t=>{const x=Math.min(1,(t-t0)/ms),e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;b.style.width=(e*100)+'%';pc.textContent=Math.round(e*100)+'%';if(x<1)requestAnimationFrame(f);else setTimeout(()=>{el.hidden=true;ok()},250)};
  requestAnimationFrame(f);
 });
}
