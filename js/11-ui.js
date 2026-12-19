// Menus, barra inferior, rascunhos, preferências e avisos de vencimento.
function filtra(){
 const q=norm($('#busca').value),s=$('#fs').value;
 document.querySelectorAll('#v tr[data-l]').forEach(tr=>tr.hidden=!(norm(tr.textContent).includes(q)&&(!s||tr.dataset.l==s)));
}
function modo(){
 const F=$('#f').elements,t=F.t.value,k=t=='Compra no cartão';
 $('#ls').hidden=k||t=='Transferência'||t=='Saldo de abertura';$('#lvp').hidden=t!='Despesa';
 {const B=F.b,cur=B.value;if(t=='Investimento'||t=='Transferência')B.innerHTML='<option value="">Selecione…</option>'+opts(az(t=='Investimento'?invs():CONTAS),cur)}
 $('#lf').hidden=$('#la').hidden=k;$('#lk').hidden=!k;F.a.required=!k;$('#ld').textContent=k?'Vencimento da fatura':t=='Despesa'?'Vencimento':t=='Receita'?'Data prevista':'Data';
 $('#lp').hidden=!(t=='Despesa'||k)||!!edit;
}
function agenda(){
 const t=s=>s.replace(/[\\,;]/g,'\\$&'),ag=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const ev=all().filter(x=>x.t=='Despesa'&&x.s!='Pago'&&x.d>=hoje()).map(x=>{const n=t(`Vence: ${x.c} ${R(x.v)}`);return['BEGIN:VEVENT',`UID:${x.id}@caixa`,`DTSTAMP:${ag}`,`DTSTART;VALUE=DATE:${x.d.replace(/-/g,'')}`,`SUMMARY:${n}`,'BEGIN:VALARM','TRIGGER:-P2D','ACTION:DISPLAY',`DESCRIPTION:${n}`,'END:VALARM','END:VEVENT'].join('\r\n')});
 if(!ev.length){$('#st').textContent='Não há vencimentos futuros para exportar.';return}
 dl.save({filename:'vencimentos.ics',data:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Caixa//PT',...ev,'END:VCALENDAR'].join('\r\n')}).catch(()=>$('#st').textContent='Não foi possível exportar a agenda.');
}
const ICO={home:'M3 11l9-8 9 8M5 10v10h14V10M9 20v-6h6v6',plus:'M12 2a10 10 0 100 20 10 10 0 000-20zM12 8v8M8 12h8',bank:'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',chart:'M4 20V10M10 20V4M16 20v-8M22 20H2',pie:'M12 3v9h9A9 9 0 0012 3zM11 5a8 8 0 108 8h-8z',target:'M12 2a10 10 0 100 20 10 10 0 000-20zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11a1 1 0 100 2 1 1 0 000-2z',trend:'M3 17l6-6 4 4 8-8M15 7h6v6',gear:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',clip:'M21 12.5l-8.5 8.5a5 5 0 01-7-7l9-9a3.5 3.5 0 015 5l-9 9a2 2 0 01-3-3l8-8',up:'M6 15l6-6 6 6',out:'M9 21H5V3h4M16 17l5-5-5-5M21 12H9'},
ICOPG={0:['pie','#14b8a6'],1:['plus','#3b82f6'],2:['chart','#f59e0b'],3:['bank','#0ea5e9'],4:['target','#eab308'],5:['trend','#22c55e'],6:['gear','#94a3b8'],7:['home','#22c55e']},
ico=(n,c='currentColor',s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="width:${s}px;height:${s}px;flex:none" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO[n]}"/></svg>`,
icoPg=(i,s)=>ico(ICOPG[i][0],ICOPG[i][1],s);
async function sair(){
 aviso('Salvando tudo antes de sair…');
 for(let n=0;n<100&&pend>0;n++)await new Promise(r=>setTimeout(r,100));
 if(window.SB){sessionStorage.removeItem('saudou');await window.SB.auth.signOut();location.reload()}else{ir(7);aviso('Tudo salvo.')}
}
function barra(){
 const it=i=>`<button data-ir="${i}" class="${page==i?'on':''}">${icoPg(i,22)}<span>${PG[i]}</span></button>`;
 $('#barra').innerHTML=[7,1,3,2,0].map(it).join('')+`<button data-mais aria-expanded="${maisAberto}" aria-label="Mais menus">${ico('up','#f5b301',22)}<span>Mais</span></button>`;
 $('#mais').hidden=!maisAberto;$('#mais').innerHTML=[4,5,6].map(it).join('')+(window.SB?`<button data-sair>${ico('out','#ef4444',22)}<span>Sair</span></button>`:'');
}
const RK=()=>'caixa-rascunho-'+(window.UID||'local'),OBK=()=>'caixa-ob-'+(window.UID||'local');
function guardarRascunho(){const f=$('#f');if(!f||edit)return;const o={};new FormData(f).forEach((v,k)=>o[k]=v);try{localStorage.setItem(RK(),JSON.stringify(o))}catch(e){}}
function restaurarRascunho(){
 const f=$('#f');if(!f||edit)return;let o;try{o=JSON.parse(localStorage.getItem(RK()))}catch(e){}
 if(!o||!o.t||(TIPOS.includes(pre)&&pre!=o.t))return;
 const F=f.elements,m=el=>el.dispatchEvent(new Event('change',{bubbles:true}));
 if(F.t.value!=o.t){F.t.value=o.t;m(F.t)}
 if(o.parc&&F.parc){F.parc.value=o.parc;m(F.parc)}
 for(const[k,v]of Object.entries(o)){if(k!='t'&&k!='parc'&&F[k])F[k].value=v}
 modo();
}
function aplicarPref(){
 const pf=cfg().pref||{};document.documentElement.dataset.tema=pf.tema||'escuro';
 document.documentElement.style.setProperty('--z',{p:.92,m:1,g:1.15}[pf.fonte||'m']);
}
function avisos(){
 const h=Date.parse(hoje()),av=avCfg(),dias=[...av.dias].sort((a,b)=>a-b),L=all().filter(x=>x.t=='Despesa'&&x.s!='Pago').map(x=>({...x,q:Math.round((Date.parse(x.d)-h)/864e5)})).filter(x=>dias.length&&x.q<=dias[dias.length-1]&&(x.q>=0||av.vencidas)).sort((a,b)=>a.q-b.q||a.c.localeCompare(b.c,'pt-BR'));
 if(!av.on||!L.length)return;
 const faixa=q=>q<0?'Vencidas':q==0?'Vence hoje':'Vence em até '+dias.find(d=>d>=q)+' dias';
 let u='';
 $('#lista').innerHTML=L.map(x=>{const f=faixa(x.q),t=f!=u?`<h2 class="${x.q<=2?'out':''}" style="margin:14px 0 4px">${u=f}</h2>`:'';return t+`<div>${fmt(x.d)} · ${esc(x.c)}${x.g?` (${x.n}/${x.N})`:''} · <b>${R(x.v)}</b></div>`}).join('');
 $('#pop').hidden=false;$('#pop [data-close]').focus();
}
