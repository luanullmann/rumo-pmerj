{
if(!window.CURSO||window.CURSO.length<5){document.getElementById('view').innerHTML='<div class="card"><h2>Faltam arquivos do curso</h2><p>Parece que você abriu o <b>index.html</b> direto de dentro do zip. Clique com o botão direito no <b>rumo-pmerj.zip</b>, escolha <b>Extrair tudo</b> e abra o index.html da pasta extraída. Ou use o arquivo <b>Rumo-PMERJ.html</b>, que funciona sozinho.</p></div>';throw new Error('CURSO ausente')}
const $=s=>document.querySelector(s);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ORD=['pt','mat','dh','adm','pen'];
const C=(window.CURSO||[]).slice().sort((a,b)=>ORD.indexOf(a.id)-ORD.indexOf(b.id));
const CM={};C.forEach(m=>CM[m.id]=m);
const Q=[],FC=[],QM={};
C.forEach(m=>m.aulas.forEach((a,i)=>{
  a.q.forEach((q,j)=>{const x={...q,id:`${m.id}-${i}-${j}`,m:m.id,ai:i};Q.push(x);QM[x.id]=x});
  a.fc.forEach((f,j)=>FC.push({id:`${m.id}-${i}-${j}`,m:m.id,ai:i,f:f[0],v:f[1]}));
}));
const TOTAL_AULAS=C.reduce((s,m)=>s+m.aulas.length,0);
const L=['A','B','C','D','E'];
const DIAS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const SIMW=[4,6,8,10,11,12];

/* ---------- estado ---------- */
const K='pmerj-app-v2';
let S={start:null,done:{},aulas:{},ans:{},erros:[],cards:{},taf:[],sexo:'m',sims:[],reds:[],draft:'',tema:0,streak:0,last:null};
try{const r=localStorage.getItem(K);if(r)S=Object.assign(S,JSON.parse(r));else{const o=localStorage.getItem('pmerj-app-v1');if(o){const v=JSON.parse(o);['start','done','taf','sexo'].forEach(k=>{if(v[k]!=null)S[k]=v[k]})}}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hoje=()=>ds(new Date());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return ds(d)};
if(!S.start){S.start=hoje();save()}
function touch(){const t=hoje();if(S.last===t)return;S.streak=(S.last===addDays(-1))?(S.streak||0)+1:1;S.last=t;save()}
function agora(){const st=parse(S.start),st0=new Date(st);st0.setDate(st.getDate()-((st.getDay()+6)%7));
  const n=parse(hoje()),dias=Math.round((n-st0)/864e5);return{w:Math.max(0,Math.min(11,Math.floor(dias/7))),d:(n.getDay()+6)%7}}
const aulaKey=(m,i)=>m+'-'+i;
const aulasFeitas=m=>CM[m].aulas.filter((_,i)=>S.aulas[aulaKey(m,i)]).length;
function stats(){let t=0,a=0;const pm={};ORD.forEach(m=>pm[m]={t:0,a:0});
  for(const[id,v]of Object.entries(S.ans)){const q=QM[id];if(!q)continue;t+=v.t;a+=v.a;pm[q.m].t+=v.t;pm[q.m].a+=v.a}return{t,a,pm}}
const pct=(a,b)=>b?Math.round(a/b*100):0;
function tarefa(w,d){
  if(d<5){const m=ORD[d];if(w<10&&CM[m].aulas[w])return{tipo:'aula',m,i:w,titulo:CM[m].aulas[w].t,sub:CM[m].nome};
    return{tipo:'rev',titulo:w===10?'Questões da matéria + prova FGV 2024':'Revisão do caderno de erros e lei seca',sub:CM[m].nome,m}}
  if(d===5)return{tipo:'mix',titulo:'40 questões misturadas'+(w>=2?' + 1 redação':''),sub:'Treino geral'};
  return{tipo:'dom',titulo:'Revisão com flashcards'+(SIMW.includes(w+1)?' + simulado':''),sub:'Revisão da semana'};
}
const ytLink=(t,m)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(t+' '+CM[m].curto+' aula concurso');

/* ---------- ícones ---------- */
const P={home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',book:'M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z',q:'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11',rev:'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5',more:'M5 12h.01M12 12h.01M19 12h.01',sim:'M12 8v4l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',pen:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',run:'M13 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0M5 21l4-6 3 2 2-5 4 3M9 9l3-2 3 3',link:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',play:'M7 4l13 8-13 8z',pause:'M7 4h4v16H7zM14 4h4v16h-4z',stop:'M6 6h12v12H6z',left:'M15 18l-6-6 6-6',right:'M9 18l6-6-6-6',save:'M5 3h11l3 3v15H5zM8 3v5h7M8 21v-7h8v7',yt:'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z'};
const I=(n,fill)=>`<svg viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const NAV=[['inicio','Início','home'],['curso','Curso','book'],['questoes','Questões','q'],['revisar','Revisar','rev'],['simulado','Simulados','sim'],['redacao','Redação','pen'],['plano','Plano de estudos','cal'],['taf','TAF','run'],['materiais','Materiais e vídeos','link'],['mais','Backup e ajustes','save']];
$('#sideNav').innerHTML=NAV.map(([h,t,i])=>`<a href="#${h}" data-nav="${h}">${I(i)}${t}</a>`).join('');
$('#botNav').innerHTML=[['inicio','Início','home'],['curso','Curso','book'],['questoes','Questões','q'],['revisar','Revisar','rev'],['mais','Mais','more']].map(([h,t,i])=>`<a href="#${h}" data-nav="${h}">${I(i)}${t}</a>`).join('');

/* ---------- registro de respostas ---------- */
function registra(id,ok,mode){const v=S.ans[id]||{t:0,a:0};v.t++;if(ok)v.a++;S.ans[id]=v;
  if(!ok&&!S.erros.includes(id))S.erros.push(id);
  if(ok&&mode==='err')S.erros=S.erros.filter(x=>x!==id);touch();save()}

/* ---------- TTS (aula narrada) ---------- */
const TT={on:false,paused:false,i:0,parts:[],rate:1,tok:0};
function voice(){const vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];return vs.find(v=>/pt[-_]BR/i.test(v.lang))||vs.find(v=>/^pt/i.test(v.lang))}
function ttsStop(){TT.on=false;TT.paused=false;TT.tok++;try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'));ttsUi()}
function ttsNext(tok){
  if(tok!==TT.tok||!TT.on)return;
  if(TT.i>=TT.parts.length){ttsStop();return}
  const p=TT.parts[TT.i];document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'));
  const el=p.id&&document.getElementById(p.id);if(el){el.classList.add('speaking');el.scrollIntoView({block:'center',behavior:'smooth'})}
  const u=new SpeechSynthesisUtterance(p.t);u.lang='pt-BR';const v=voice();if(v)u.voice=v;u.rate=TT.rate;
  u.onend=()=>{if(tok!==TT.tok)return;TT.i++;ttsNext(tok)};u.onerror=()=>{if(tok===TT.tok){TT.i++;ttsNext(tok)}};
  speechSynthesis.speak(u);ttsUi();
}
function ttsUi(){const b=document.getElementById('ttsPlay');if(!b)return;
  b.innerHTML=TT.on&&!TT.paused?I('pause',1)+'Pausar':I('play',1)+(TT.paused?'Continuar':'Ouvir aula');
  const pr=document.getElementById('ttsProg');if(pr)pr.style.width=(TT.parts.length?Math.round(TT.i/TT.parts.length*100):0)+'%'}
function ttsToggle(m,i){
  if(!('speechSynthesis' in window)){const n=document.getElementById('ttsMsg');if(n)n.textContent='Seu navegador não tem leitura em voz alta. Use o Chrome ou o Edge.';return}
  if(TT.on&&!TT.paused){speechSynthesis.pause();TT.paused=true;ttsUi();return}
  if(TT.on&&TT.paused){speechSynthesis.resume();TT.paused=false;ttsUi();return}
  const a=CM[m].aulas[i];
  TT.parts=[{t:`${CM[m].nome}. Aula ${i+1}: ${a.t}.`},...a.r.map((t,k)=>({id:'p'+k,t})),{id:'keys',t:'Pontos-chave. '+a.k.join('. ')+'.'},{id:'trap',t:'Pegadinha da banca. '+a.p}];
  TT.i=0;TT.on=true;TT.paused=false;TT.tok++;speechSynthesis.cancel();ttsNext(TT.tok);
}

/* ---------- quiz ---------- */
let Z=null;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function startQuiz(ids,mode,opt={}){if(!ids.length)return;if(Z&&Z.tm)clearInterval(Z.tm);
  Z={ids,mode,i:0,resp:[],t0:Date.now(),lim:opt.lim||0,nome:opt.nome||'',back:opt.back||location.hash.slice(1)||'questoes'};
  if(Z.lim)Z.tm=setInterval(tick,1000);rQuiz();window.scrollTo(0,0)}
function tick(){if(!Z||!Z.lim)return;const r=Z.lim-Math.floor((Date.now()-Z.t0)/1000),e=document.getElementById('tempo');
  if(e)e.textContent=r>0?`${Math.floor(r/3600)?Math.floor(r/3600)+'h':''}${String(Math.floor(r%3600/60)).padStart(2,'0')}:${String(r%60).padStart(2,'0')}`:'Tempo esgotado';if(r<=0)fimQuiz()}
function rQuiz(){
  const box=document.getElementById('quiz');if(!box||!Z)return;if(Z.i>=Z.ids.length)return fimQuiz();
  const q=QM[Z.ids[Z.i]],m=CM[q.m];
  box.innerHTML=`<div class="card qcard"><div class="row sp small mut" style="margin-bottom:10px"><span><span class="dot" style="--c:${m.cor}"></span> ${esc(m.curto)} · ${esc(m.aulas[q.ai].t)}</span><span>${Z.i+1} de ${Z.ids.length}${Z.lim?' · <span class="timer" id="tempo"></span>':''}</span></div>
  <div class="bar" style="margin-bottom:16px"><i style="width:${pct(Z.i,Z.ids.length)}%"></i></div>
  <div class="qtext">${esc(q.q)}</div>${q.o.map((o,k)=>`<button class="opt" data-act="ans" data-i="${k}"><b>${L[k]}</b><span>${esc(o)}</span></button>`).join('')}
  <div id="fb"></div><div class="row sp" style="margin-top:10px"><button class="btn ghost" data-act="quizEnd">Encerrar</button><span class="tiny mut">Atalho: teclas A a E</span></div></div>`;
  tick();
}
function answer(k){if(!Z)return;const q=QM[Z.ids[Z.i]];if(Z.resp[Z.i]!==undefined)return;Z.resp[Z.i]=k;const ok=k===q.a;registra(q.id,ok,Z.mode);
  const bs=document.querySelectorAll('#quiz .opt');
  if(Z.lim){bs[k].classList.add('sel');setTimeout(()=>{if(!Z)return;Z.i++;rQuiz()},220);return}
  bs[q.a].classList.add('cert');if(!ok)bs[k].classList.add('err');
  $('#fb').innerHTML=`<div class="fb"><span class="${ok?'ok':'no'}">${ok?'Certo!':'Errado. Resposta: '+L[q.a]}</span> ${esc(q.c)}</div><button class="btn pri" data-act="next">${Z.i+1<Z.ids.length?'Próxima':'Ver resultado'} ${I('right')}</button> <a class="btn ghost" href="#aula-${q.m}-${q.ai}">Rever a aula</a>`;
  const nb=document.querySelector('[data-act=next]');if(nb)nb.focus();
}
function fimQuiz(){
  if(!Z)return;clearInterval(Z.tm);const box=document.getElementById('quiz');
  let ac=0,feitas=0;const pm={};
  Z.ids.forEach((id,i)=>{const q=QM[id];pm[q.m]=pm[q.m]||{t:0,a:0};pm[q.m].t++;if(Z.resp[i]!==undefined){feitas++;if(Z.resp[i]===q.a){ac++;pm[q.m].a++}}});
  const tot=Z.ids.length,p=pct(ac,tot),zerou=Object.values(pm).some(v=>v.a===0),pts=Math.round(ac/tot*100);
  if(Z.mode==='sim'){S.sims.unshift({d:hoje(),nome:Z.nome,ac,tot,min:Math.round((Date.now()-Z.t0)/60000)});S.sims=S.sims.slice(0,30);save()}
  const erradas=Z.ids.map((id,i)=>({q:QM[id],r:Z.resp[i]})).filter(x=>x.r!==x.q.a);
  const msg=Z.mode==='sim'?(pts>=60&&!zerou?`<p class="ok">Aprovado no critério do edital 2023: ${pts} de 100 pontos, sem zerar matéria.</p>`:`<p class="no">${zerou?'Você zerou ao menos uma matéria, o que elimina. ':''}${pts<60?`Faltaram ${60-pts} pontos para o corte de 60.`:''}</p>`):`<p class="${p>=60?'ok':'no'}">${p>=75?'Excelente, nível de boa classificação.':p>=60?'Acima de 60%. Continue para subir a margem.':'Abaixo de 60%. Os erros foram para o caderno de erros.'}</p>`;
  box.innerHTML=`<div class="card"><div class="row sp"><h2 style="margin:0">${ac} de ${tot} acertos (${p}%)</h2>${Z.mode==='sim'?`<span class="pill">${pts} pontos</span>`:''}</div>${msg}
  <div class="grid" style="gap:8px;margin:14px 0">${Object.entries(pm).map(([m,v])=>`<div class="row" style="gap:12px"><span style="width:9em" class="small">${esc(CM[m].curto)}</span><div class="bar" style="flex:1;--c:${CM[m].cor}"><i style="width:${pct(v.a,v.t)}%"></i></div><b class="small" style="width:3.5em;text-align:right">${v.a}/${v.t}</b></div>`).join('')}</div>
  ${erradas.length&&Z.mode==='sim'?`<h3>Correção das que você errou</h3>${erradas.map(x=>`<div class="fb"><b>${esc(x.q.q)}</b><br>${x.r===undefined?'Em branco':'Você marcou '+L[x.r]}; certa: ${L[x.q.a]}) ${esc(x.q.o[x.q.a])}<br><span class="small mut">${esc(x.q.c)}</span></div>`).join('')}`:''}
  <div class="row" style="margin-top:12px"><a class="btn pri" href="#${esc(Z.back)}" data-act="quizClose">Voltar</a>${S.erros.length?`<a class="btn" href="#revisar-erros">Caderno de erros (${S.erros.length})</a>`:''}</div></div>`;
  Z=null;window.scrollTo(0,0);
}

/* ---------- views ---------- */
const V={};
V.inicio=()=>{
  const n=agora(),t=tarefa(n.w,n.d),k=`w${n.w}d${n.d}`,s=stats(),feitas=Object.keys(S.aulas).length,due=dueCards().length;
  const acao=t.tipo==='aula'?`<a class="btn pri" href="#aula-${t.m}-${t.i}">${I('play',1)}Começar a aula</a>`:t.tipo==='mix'?`<button class="btn pri" data-act="mix40">Fazer 40 questões</button><a class="btn" href="#redacao">Redação</a>`:t.tipo==='dom'?`<a class="btn pri" href="#revisar">Revisar cards</a>${SIMW.includes(n.w+1)?'<a class="btn" href="#simulado">Simulado</a>':''}`:`<a class="btn pri" href="#questoes">Ir para questões</a>`;
  return`<div class="card hero"><div class="tiny mut">Semana ${n.w+1} de 12 · ${DIAS[n.d]}${S.streak?` · ${S.streak} dia${S.streak>1?'s':''} seguido${S.streak>1?'s':''}`:''}</div>
  <h1 style="margin:6px 0 4px">${esc(t.titulo)}</h1><p class="mut" style="margin:0 0 16px">${esc(t.sub)} · missão de hoje</p>
  <div class="row">${acao}<button class="btn" data-act="dayDone" data-k="${k}">${S.done[k]?'Feito hoje ✓':'Marcar dia como feito'}</button></div></div>
  <div class="grid g4" style="margin-bottom:16px">
  ${[[`${feitas}/${TOTAL_AULAS}`,'aulas concluídas'],[s.t?pct(s.a,s.t)+'%':'–','de acerto em '+s.t+' questões'],[due,'cards para revisar hoje'],[S.erros.length,'questões no caderno de erros']].map(([b,l])=>`<div class="card kpi" style="margin:0"><b>${b}</b><span>${l}</span></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h3>Progresso por matéria</h3>${C.map(m=>{const f=aulasFeitas(m.id),v=s.pm[m.id];return`<a href="#curso-${m.id}" style="display:block;text-decoration:none;color:inherit;margin:12px 0"><div class="row sp small"><span><span class="dot" style="--c:${m.cor}"></span> <b>${esc(m.curto)}</b></span><span class="mut">${f}/${m.aulas.length} aulas · ${v.t?pct(v.a,v.t)+'% acerto':'sem questões'}</span></div><div class="bar" style="--c:${m.cor};margin-top:6px"><i style="width:${pct(f,m.aulas.length)}%"></i></div></a>`}).join('')}</div>
  <div class="card update"><h3>Atualizado para o próximo edital</h3><p class="small mut">Mudanças posteriores ao edital de 2023 que já estão nas aulas:</p><ul class="small" style="padding-left:18px">
  <li><a href="#aula-adm-5">Lei 14.751/23</a>: Lei Orgânica Nacional das PMs, que revogou a maior parte do DL 667/69.</li>
  <li><a href="#aula-pen-3">Feminicídio</a> virou crime autônomo (art. 121-A, Lei 14.994/24).</li>
  <li><a href="#aula-dh-5">Decreto 12.341/24</a>: princípios do uso da força.</li>
  <li><a href="#aula-pen-7">STF 2024</a>: porte de maconha para uso pessoal (até 40 g).</li>
  <li><a href="#aula-pen-4">Lei 15.397/26</a>: crimes patrimoniais e furto noturno.</li>
  <li><a href="#aula-pen-9">Leis penais de 2025 e 2026</a>: resumo das principais.</li></ul></div></div>
  <div class="card"><h3>O concurso (base: edital 2023, FGV)</h3><p class="small mut">O edital novo ainda não saiu (previsão de cerca de 2.000 vagas). Ajuste o plano quando ele for publicado.</p>
  <table class="stack"><thead><tr><th>Item</th><th>Como foi</th></tr></thead><tbody>
  <tr><td>Prova objetiva</td><td>50 questões de 5 alternativas, 4 horas, 10 por matéria, 2 pontos cada</td></tr>
  <tr><td>Para passar</td><td>60 de 100 pontos, sem zerar nenhuma matéria</td></tr>
  <tr><td>Redação</td><td>Dissertativa, 25 a 30 linhas, mínimo 50 de 100</td></tr>
  <tr><td>Nota final</td><td>Objetiva × 0,8 + Redação × 0,2</td></tr>
  <tr><td>Requisitos</td><td>Ensino médio, 18 a 32 anos, 1,65 m (H) ou 1,60 m (M), CNH exceto só A</td></tr>
  <tr><td>Salário</td><td>R$ 2.956,41 no curso de formação; R$ 5.233,88 formado</td></tr></tbody></table></div>`;
};
V.curso=()=>`<h1>Curso completo</h1><p class="mut">${TOTAL_AULAS} aulas escritas para o edital da PMERJ, cada uma com narração, pontos-chave, pegadinhas da banca, flashcards e questões.</p>
  <div class="grid g3">${C.map(m=>{const f=aulasFeitas(m.id),p=pct(f,m.aulas.length);return`<a class="card mtile" href="#curso-${m.id}" style="--c:${m.cor};margin:0"><div class="row sp"><div><h3 style="margin:0">${esc(m.nome)}</h3><p class="small mut" style="margin:4px 0 0">${m.aulas.length} aulas · ${m.aulas.reduce((s,a)=>s+a.q.length,0)} questões</p></div><div class="ring" style="--p:${p};--c:${m.cor}"><span>${p}%</span></div></div></a>`}).join('')}</div>`;
V.materia=m=>{const M=CM[m];if(!M)return V.curso();return`<a class="back" href="#curso">${I('left')}Curso</a>
  <div class="ahero" style="--c:${M.cor}"><div class="tiny">${aulasFeitas(m)} de ${M.aulas.length} aulas concluídas</div><h1 style="margin:4px 0 0">${esc(M.nome)}</h1>
  <div class="player"><button class="btn pri" data-act="qMat" data-m="${m}">Treinar questões da matéria</button><a class="btn" href="${ytLink(M.nome,m)}" target="_blank" rel="noopener">${I('yt')}Vídeos grátis</a></div></div>
  <div class="card list" style="padding:0;overflow:hidden">${M.aulas.map((a,i)=>`<a class="item" href="#aula-${m}-${i}"><span class="num${S.aulas[aulaKey(m,i)]?' ok':''}">${S.aulas[aulaKey(m,i)]?'✓':i+1}</span><span style="flex:1"><b>${esc(a.t)}</b><br><span class="tiny mut">${a.q.length} questões · ${a.fc.length} flashcards · ${Math.max(4,Math.round(a.r.join(' ').split(' ').length/130))} min de leitura</span></span>${I('right')}</a>`).join('')}</div>`};
V.aula=(m,i)=>{const M=CM[m],a=M&&M.aulas[i];if(!a)return V.curso();const k=aulaKey(m,i);
  return`<a class="back" href="#curso-${m}">${I('left')}${esc(M.curto)}</a>
  <div class="ahero" style="--c:${M.cor}"><div class="tiny">${esc(M.nome)} · Aula ${i+1} de ${M.aulas.length}</div><h1 style="margin:4px 0 0">${esc(a.t)}</h1>
  <div class="player"><button class="btn pri" id="ttsPlay" data-act="tts" data-m="${m}" data-i="${i}">${I('play',1)}Ouvir aula</button><button class="btn" data-act="ttsStop">${I('stop',1)}Parar</button>
  <select id="ttsRate" aria-label="Velocidade"><option value="0.9">0,9×</option><option value="1" selected>1×</option><option value="1.2">1,2×</option><option value="1.4">1,4×</option></select>
  <a class="btn" href="${ytLink(a.t,m)}" target="_blank" rel="noopener">${I('yt')}Videoaulas grátis</a><div class="prog"><i id="ttsProg"></i></div><span class="tiny" id="ttsMsg"></span></div></div>
  <div class="card lesson" style="--c:${M.cor}"><h3>Teoria</h3>${a.r.map((t,k)=>`<p id="p${k}">${esc(t)}</p>`).join('')}</div>
  <div class="grid g2"><div class="card" id="keys"><h3>Pontos-chave</h3><ul class="keys">${a.k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="card trap" id="trap"><h3>Pegadinha da banca</h3><p style="margin:0">${esc(a.p)}</p></div></div>
  <div class="card"><h3>Flashcards desta aula</h3><p class="small mut">Ao concluir a aula, eles entram na sua revisão espaçada.</p>${a.fc.map(f=>`<details style="padding:8px 0;border-bottom:1px solid var(--line)"><summary style="cursor:pointer;font-weight:600">${esc(f[0])}</summary><p class="small" style="margin:6px 0 0">${esc(f[1])}</p></details>`).join('')}</div>
  <div class="card"><h3>Pratique agora</h3>${a.q.map((q,j)=>{const id=`${m}-${i}-${j}`;return`<div style="margin-bottom:18px" data-aq="${id}"><div class="qtext">${j+1}. ${esc(q.q)}</div>${q.o.map((o,kk)=>`<button class="opt" data-act="aq" data-q="${id}" data-i="${kk}"><b>${L[kk]}</b><span>${esc(o)}</span></button>`).join('')}<div class="aqfb"></div></div>`}).join('')}</div>
  <div class="row sp"><div class="row">${i>0?`<a class="btn" href="#aula-${m}-${i-1}">${I('left')}Anterior</a>`:''}${i+1<M.aulas.length?`<a class="btn" href="#aula-${m}-${i+1}">Próxima${I('right')}</a>`:''}</div>
  <button class="btn ${S.aulas[k]?'':'pri'}" data-act="concluir" data-k="${k}">${S.aulas[k]?'Aula concluída ✓ (desmarcar)':'Concluir aula'}</button></div>`};
V.questoes=()=>{const s=stats();return`<h1>Banco de questões</h1><p class="mut">${Q.length} questões no estilo FGV com comentário. Os erros vão automaticamente para o caderno de erros.</p>
  <div id="quiz"><div class="card"><div class="grid g3">
  <label class="f">Matéria<select id="fM"><option value="">Todas</option>${C.map(m=>`<option value="${m.id}">${esc(m.curto)}</option>`).join('')}</select></label>
  <label class="f">Aula<select id="fA"><option value="">Todas</option></select></label>
  <label class="f">Quais questões<select id="fT"><option value="all">Todas</option><option value="new">Só as que nunca fiz</option><option value="err">Só as que errei</option></select></label></div>
  <div class="row" style="margin-top:14px"><label class="f" style="width:9em">Quantidade<select id="fN"><option>10</option><option selected>20</option><option value="999">Todas</option></select></label><button class="btn pri" data-act="qStart" style="align-self:end">Começar treino</button><span class="small mut" id="fInfo" style="align-self:end"></span></div></div>
  <div class="card"><h3>Seu aproveitamento</h3>${C.map(m=>{const v=s.pm[m.id];return`<div class="row" style="gap:12px;margin:8px 0"><span style="width:10em" class="small"><span class="dot" style="--c:${m.cor}"></span> ${esc(m.curto)}</span><div class="bar" style="flex:1;--c:${m.cor}"><i style="width:${pct(v.a,v.t)}%"></i></div><b class="small" style="width:7em;text-align:right">${v.t?pct(v.a,v.t)+'% de '+v.t:'–'}</b></div>`}).join('')}<p class="tiny mut">Meta: 60% para passar; 75% para boa classificação.</p></div></div>`};
V.simulado=()=>`<h1>Simulados</h1><p class="mut">Gabarito só no final, como na prova. Critério do edital 2023: 60 pontos e não zerar matéria.</p>
  <div id="quiz"><div class="grid g2"><div class="card"><h3>Simulado completo</h3><p class="small mut">50 questões (10 por matéria), 4 horas. Treine o ritmo real da prova.</p><button class="btn pri" data-act="sim" data-n="10" data-min="240">Começar (4h)</button></div>
  <div class="card"><h3>Simulado rápido</h3><p class="small mut">20 questões (4 por matéria), 1 hora. Bom para os domingos.</p><button class="btn pri" data-act="sim" data-n="4" data-min="60">Começar (1h)</button></div></div>
  <div class="card"><h3>Histórico</h3>${S.sims.length?`<div class="scroll"><table><thead><tr><th>Data</th><th>Tipo</th><th>Acertos</th><th>Nota</th><th>Tempo</th></tr></thead><tbody>${S.sims.map(x=>`<tr><td>${esc(x.d.split('-').reverse().join('/'))}</td><td>${esc(x.nome)}</td><td>${x.ac}/${x.tot}</td><td class="${pct(x.ac,x.tot)>=60?'ok':'no'}">${pct(x.ac,x.tot)}</td><td>${x.min} min</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut small">Nenhum simulado feito ainda.</p>'}
  <p class="tiny mut">Depois das semanas 10 a 12, faça também a <a href="https://conhecimento.fgv.br/concursos/pmerj24/soldados" target="_blank" rel="noopener">prova real da FGV de 2024</a>, impressa e cronometrada.</p></div></div>`;
const INT=[1,2,4,7,15,30];
function dueCards(){const t=hoje();return FC.filter(c=>{const s=S.cards[c.id];if(s)return s.due<=t;return S.aulas[aulaKey(c.m,c.ai)]})}
let FL={list:[],i:0,on:false};
V.revisar=(sub)=>{if(sub==='erros')return vErros();const due=dueCards();if(!FL.list.length||FL.list.some(id=>!FC.find(c=>c.id===id)))FL={list:due.map(c=>c.id),i:0,on:false};
  const c=FC.find(x=>x.id===FL.list[FL.i]);
  return`<h1>Revisão</h1><div class="seg" role="group" aria-label="Tipo de revisão" style="margin-bottom:16px"><button aria-pressed="true">Flashcards (${due.length})</button><button data-act="go" data-h="revisar-erros" aria-pressed="false">Caderno de erros (${S.erros.length})</button></div>
  ${c?`<div class="card"><div class="row sp small mut"><span><span class="dot" style="--c:${CM[c.m].cor}"></span> ${esc(CM[c.m].curto)} · ${esc(CM[c.m].aulas[c.ai].t)}</span><span>${FL.i+1} de ${FL.list.length}</span></div>
  <div class="flash${FL.on?' on':''}" data-act="flip" style="margin:14px 0" role="button" tabindex="0" aria-label="Virar cartão"><div class="in"><div class="face"><small>Pergunta · toque para ver a resposta</small>${esc(c.f)}</div><div class="face back2"><small>Resposta</small>${esc(c.v)}</div></div></div>
  <div class="row" style="justify-content:center">${FL.on?`<button class="btn red" data-act="card" data-r="0">Errei</button><button class="btn" data-act="card" data-r="1">Difícil</button><button class="btn pri" data-act="card" data-r="2">Acertei</button>`:`<button class="btn pri" data-act="flip">Mostrar resposta</button>`}</div></div>
  <p class="tiny mut">Revisão espaçada: cada acerto aumenta o intervalo (1, 2, 4, 7, 15 e 30 dias); um erro faz o cartão voltar para amanhã.</p>`
  :`<div class="card"><h3>${Object.keys(S.aulas).length?'Tudo revisado por hoje!':'Nenhum flashcard liberado ainda'}</h3><p class="mut">${Object.keys(S.aulas).length?'Volte amanhã para a próxima rodada ou libere os cards de uma matéria inteira.':'Os cards de cada aula entram aqui quando você a conclui. Se preferir, libere todos de uma matéria.'}</p>
  <div class="row">${C.map(m=>`<button class="btn" data-act="cardsMat" data-m="${m.id}"><span class="dot" style="--c:${m.cor}"></span>${esc(m.curto)}</button>`).join('')}</div></div>`}`};
function vErros(){return`<h1>Revisão</h1><div class="seg" role="group" aria-label="Tipo de revisão" style="margin-bottom:16px"><button data-act="go" data-h="revisar" aria-pressed="false">Flashcards (${dueCards().length})</button><button aria-pressed="true">Caderno de erros (${S.erros.length})</button></div>
  <div id="quiz">${S.erros.length?`<div class="row" style="margin-bottom:14px"><button class="btn pri" data-act="qErr">Refazer as ${S.erros.length} questões</button></div>${S.erros.map(id=>{const q=QM[id];if(!q)return'';return`<div class="card"><div class="tiny mut"><span class="dot" style="--c:${CM[q.m].cor}"></span> ${esc(CM[q.m].curto)} · <a href="#aula-${q.m}-${q.ai}">${esc(CM[q.m].aulas[q.ai].t)}</a></div><p><b>${esc(q.q)}</b></p><p class="ok" style="font-weight:600">${L[q.a]}) ${esc(q.o[q.a])}</p><p class="small mut">${esc(q.c)}</p><button class="btn ghost" data-act="rmErr" data-q="${id}">Já aprendi, remover</button></div>`}).join('')}`:'<div class="card"><h3>Caderno vazio</h3><p class="mut">Toda questão que você errar aparece aqui e sai quando você acertar de novo.</p></div>'}</div>`}
const TEMAS=['A importância da polícia comunitária na prevenção da violência','O uso de câmeras corporais na atividade policial','Violência contra a mulher: desafios para proteger as vítimas','Os impactos das notícias falsas na segurança pública','Juventude e violência urbana: caminhos para a prevenção','Saúde mental dos profissionais de segurança pública','Golpes digitais pelo celular: como proteger a população','Ética e confiança da população nas instituições policiais'];
const CHK=['Atendi ao tema proposto, sem fugir dele','Deixei clara a minha opinião (tese) na introdução','Usei 2 argumentos diferentes, um por parágrafo','Dei exemplo, dado ou fato para cada argumento','Usei conectivos entre parágrafos (além disso, portanto, contudo)','Fiz conclusão retomando a tese, com proposta','Escrevi entre 25 e 30 linhas','Revisei concordância, crase e pontuação','Não usei gírias nem primeira pessoa em excesso','Dei um título, se a proposta pediu'];
let RT=null;
V.redacao=()=>{const w=(S.draft.trim().match(/\S+/g)||[]).length,ln=Math.ceil(S.draft.length/62);return`<h1>Redação</h1><p class="mut">No edital de 2023 a redação valeu 20% da nota final, com mínimo de 50 pontos. Critérios: aspecto formal (30), textual (30) e técnico (40).</p>
  <div class="grid g2"><div class="card"><h3>Estrutura que funciona</h3><ol class="small" style="padding-left:18px"><li><b>Introdução (5 a 6 linhas):</b> apresente o tema e a sua tese.</li><li><b>Desenvolvimento 1 (7 a 8 linhas):</b> primeiro argumento com exemplo.</li><li><b>Desenvolvimento 2 (7 a 8 linhas):</b> segundo argumento com exemplo.</li><li><b>Conclusão (5 a 6 linhas):</b> retome a tese e proponha uma solução.</li></ol></div>
  <div class="card"><h3>Tema da semana</h3><select id="rTema">${TEMAS.map((t,i)=>`<option value="${i}"${i===S.tema?' selected':''}>${esc(t)}</option>`).join('')}</select>
  <div class="row" style="margin-top:12px"><button class="btn pri" data-act="rTimer">${RT?'Parar cronômetro':'Iniciar 60 minutos'}</button><span class="timer" id="rClock">${RT?'':'60:00'}</span></div><p class="tiny mut">Na prova, escreva à mão. Aqui você treina a estrutura; depois copie no papel e conte as linhas reais.</p></div></div>
  <div class="card"><label class="f" for="rTxt">Seu texto</label><textarea id="rTxt" style="min-height:320px" placeholder="Escreva aqui. O rascunho é salvo automaticamente.">${esc(S.draft)}</textarea>
  <p class="small mut" id="rCount">${w} palavras · cerca de ${ln} linhas manuscritas (meta: 25 a 30)</p></div>
  <div class="card"><h3>Autoavaliação</h3>${CHK.map((c,i)=>`<div class="check"><input type="checkbox" id="ck${i}"><label for="ck${i}">${esc(c)}</label></div>`).join('')}
  <div class="row" style="margin-top:12px"><button class="btn pri" data-act="rSave">Salvar redação</button><span class="small mut" id="rMsg"></span></div></div>
  ${S.reds.length?`<div class="card"><h3>Redações salvas</h3><table class="stack"><thead><tr><th>Data</th><th>Tema</th><th>Linhas</th><th>Checklist</th></tr></thead><tbody>${S.reds.map(r=>`<tr><td>${esc(r.d.split('-').reverse().join('/'))}</td><td>${esc(TEMAS[r.tema])}</td><td>${r.ln}</td><td>${r.ck}/10</td></tr>`).join('')}</tbody></table></div>`:''}`};
V.plano=()=>{const n=agora();return`<h1>Plano de 12 semanas</h1><div class="card row"><label class="f" style="width:12em">Comecei em<input type="date" id="ini" value="${esc(S.start)}"></label><span class="small mut" style="align-self:end">Hoje: semana ${n.w+1}. Rotina sugerida: 2h30 por dia (1h teoria, 1h questões, 30 min lei seca).</span></div>
  ${Array.from({length:12},(_,w)=>{const f=[0,1,2,3,4,5,6].filter(d=>S.done[`w${w}d${d}`]).length;return`<details class="wk${w===n.w?' cur':''}"${w===n.w?' open':''}><summary>Semana ${w+1}<span class="mut small">${f}/7${SIMW.includes(w+1)?' · simulado':''}</span></summary>${[0,1,2,3,4,5,6].map(d=>{const t=tarefa(w,d),k=`w${w}d${d}`;return`<div class="check${S.done[k]?' done':''}"><input type="checkbox" id="${k}" data-k="${k}"${S.done[k]?' checked':''}><label for="${k}"><span class="tiny mut" style="display:block;font-weight:700">${DIAS[d]} · ${esc(t.sub)}</span>${esc(t.titulo)}</label>${t.tipo==='aula'?`<a class="btn ghost" href="#aula-${t.m}-${t.i}" aria-label="Abrir aula">${I('right')}</a>`:''}</div>`}).join('')}</details>`}).join('')}`};
const IDX={m:{abd:36,bar:3,cor:720,barL:'Barra (repetições)'},f:{abd:26,bar:8,cor:840,barL:'Barra (segundos suspensa)'}};
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
V.taf=()=>{const x=IDX[S.sexo],ok=(v,c)=>v==null?'<span class="mut">–</span>':`<span class="${c?'ok':'no'}">${esc(v)}</span>`;
  return`<h1>Teste de Aptidão Física</h1><div class="card"><div class="row sp"><h3 style="margin:0">Índices (edital 2023)</h3><div class="seg" role="group" aria-label="Sexo"><button data-act="sexo" data-s="m" aria-pressed="${S.sexo==='m'}">Homem</button><button data-act="sexo" data-s="f" aria-pressed="${S.sexo==='f'}">Mulher</button></div></div>
  <div class="grid g3" style="margin-top:14px">${[['Abdominal',`${x.abd} em 60 s`],['Barra fixa',S.sexo==='m'?'3 repetições':'8 s suspensa, cotovelos flexionados'],['Corrida 2.400 m',`até ${mmss(x.cor)}`]].map(([a,b])=>`<div class="card kpi" style="margin:0"><span>${a}</span><b style="font-size:22px">${b}</b></div>`).join('')}</div>
  <p class="small mut">Reprovar em qualquer exercício elimina. O edital exige atestado médico: faça um check-up antes de intensificar.</p></div>
  <div class="card"><h3>Registrar treino</h3><form id="tafForm" class="grid g4" style="align-items:end"><label class="f">Data<input type="date" id="tD" value="${hoje()}" required></label><label class="f">Abdominais (60 s)<input type="number" id="tA" min="0" inputmode="numeric"></label><label class="f">${x.barL}<input type="number" id="tB" min="0" inputmode="numeric"></label><label class="f">Corrida (mm:ss)<input type="text" id="tC" placeholder="12:30" inputmode="numeric"></label><button class="btn pri">Salvar treino</button></form>
  <div class="scroll" style="margin-top:14px"><table><thead><tr><th>Data</th><th>Abdominais</th><th>Barra</th><th>Corrida</th><th></th></tr></thead><tbody>${S.taf.length?S.taf.map((t,i)=>`<tr><td>${esc(t.d.split('-').reverse().join('/'))}</td><td>${ok(t.a,t.a>=x.abd)}</td><td>${ok(t.b,t.b>=x.bar)}</td><td>${t.c==null?'<span class="mut">–</span>':`<span class="${t.c<=x.cor?'ok':'no'}">${mmss(t.c)}</span>`}</td><td><button class="btn ghost" data-act="tafDel" data-i="${i}">Apagar</button></td></tr>`).join(''):'<tr><td colspan="5" class="mut">Nenhum treino ainda. Verde = já passa no índice; vermelho = ainda não.</td></tr>'}</tbody></table></div></div>
  <div class="card"><h3>Treino gratuito, 3 vezes por semana</h3><ol style="padding-left:18px"><li><b>Semanas 1 a 4:</b> 2 min trotando e 1 min andando, por 25 a 30 min. Abdominais em 3 séries até cansar. Barra: suspensão parada e descidas lentas de 5 s, 4 séries.</li><li><b>Semanas 5 a 8:</b> corrida contínua de 20 a 30 min; uma vez por semana, 6 a 8 tiros de 400 m fortes com 2 min de descanso. Abdominais cronometrados. Barra: 4 a 5 séries de 1 a 2 repetições.</li><li><b>Semanas 9 a 12:</b> simule o TAF completo uma vez por semana e registre aqui. Meta: 30 s de folga na corrida e 5 abdominais acima do índice.</li></ol></div>`};
const PL='https://www.planalto.gov.br/ccivil_03/';
V.materiais=()=>`<h1>Materiais e vídeos gratuitos</h1>
  <div class="card"><h3>Videoaulas gratuitas por matéria</h3><p class="small mut">Abre buscas no YouTube com o assunto certo. Dentro de cada aula do app, o botão "Videoaulas grátis" já busca o tema exato.</p><div class="row">${C.map(m=>`<a class="btn" href="${ytLink(m.nome+' PMERJ FGV','pt')}" target="_blank" rel="noopener"><span class="dot" style="--c:${m.cor}"></span>${esc(m.curto)}</a>`).join('')}</div></div>
  <div class="card"><h3>Comece por estes</h3><ol style="padding-left:18px">${[['Prova de 2024 da FGV para Soldado PMERJ, com gabarito','https://conhecimento.fgv.br/concursos/pmerj24/soldados'],['Edital nº 001/2023 completo','https://conhecimento.fgv.br/sites/default/files/concursos/edital_cfsd_completo_1_2_retificacoes.pdf'],['Curso grátis PME-RJ Soldado (Nova Concursos)','https://www.novaconcursos.com.br/curso-online/curso-gratis-pme-rj-soldado'],['Curso e questões grátis do Qconcursos para PMERJ','https://folha.qconcursos.com/n/como-estudar-de-graca-para-concurso-pmerj'],['Caderno de questões gratuito (Qconcursos)','https://folha.qconcursos.com/n/caderno-de-questoes-concurso-pmerj'],['Khan Academy: matemática em português','https://pt.khanacademy.org/math']].map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol></div>
  <div class="card"><h3>Lei seca atualizada (Planalto)</h3><table class="stack"><thead><tr><th>Matéria</th><th>Leis</th></tr></thead><tbody>${[['Direitos Humanos',[['Constituição Federal',PL+'constituicao/constituicao.htm'],['Lei de Tortura',PL+'leis/l9455.htm'],['Lei 13.060/14',PL+'_ato2011-2014/2014/lei/l13060.htm'],['Decreto 12.341/24',PL+'_ato2023-2026/2024/decreto/d12341.htm']]],['Adm. + Legislação',[['Lei 14.751/23 (Lei Orgânica das PMs)',PL+'_ato2023-2026/2023/lei/l14751.htm'],['Decreto-Lei 667/69 (o que restou)',PL+'decreto-lei/del0667.htm']]],['Penal + Proc. Penal',[['Código Penal',PL+'decreto-lei/del2848compilado.htm'],['CPP',PL+'decreto-lei/del3689.htm'],['Abuso de Autoridade',PL+'_ato2019-2022/2019/lei/l13869.htm'],['Lei de Drogas',PL+'_ato2004-2006/2006/lei/l11343.htm'],['Maria da Penha',PL+'_ato2004-2006/2006/lei/l11340.htm'],['Desarmamento',PL+'leis/2003/l10.826.htm'],['Hediondos',PL+'leis/l8072.htm'],['Lei 14.994/24 (feminicídio)',PL+'_ato2023-2026/2024/lei/l14994.htm'],['Leis de 2026',PL+'_ato2023-2026/2026/lei/_leis2026.htm']]]].map(([m,ls])=>`<tr><td><b>${m}</b></td><td>${ls.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</td></tr>`).join('')}</tbody></table>
  <p class="small mut">Leis estaduais do RJ (443/81, 279/79, 3.527/01, 9.537/21) e Constituição Estadual: site da Alerj, seção de legislação.</p></div>`;
V.mais=()=>`<h1>Mais</h1><div class="grid g3" style="margin-bottom:16px">${NAV.filter(n=>!['inicio','curso','questoes','revisar','mais'].includes(n[0])).map(([h,t,i])=>`<a class="card row" href="#${h}" style="margin:0;text-decoration:none;color:inherit">${I(i)}<b>${t}</b></a>`).join('')}</div>
  <div class="card"><h3>Backup do progresso</h3><p class="small mut">O progresso fica salvo só neste aparelho e navegador. Copie o código para guardar (no WhatsApp, por exemplo) ou levar para outro celular ou PC, e cole aqui para restaurar.</p>
  <div class="row"><button class="btn pri" data-act="bkCopy">Copiar backup</button><button class="btn" data-act="bkLoad">Restaurar do texto colado</button></div>
  <textarea id="bkTxt" style="margin-top:12px" aria-label="Código de backup" placeholder="Cole aqui o código de backup"></textarea><p class="small" id="bkMsg" aria-live="polite"></p></div>
  <div class="card"><h3>Sobre</h3><p class="small mut">Curso livre e gratuito, escrito com base no edital nº 001/2023 (FGV) e na legislação atualizada até 2026. Não é material oficial da PMERJ nem da banca. Confira sempre o edital novo quando for publicado.</p></div>`;

/* ---------- roteador ---------- */
let cur='',PEND=null;
function route(){
  ttsStop();if(Z&&Z.tm)clearInterval(Z.tm);Z=null;if(RT){clearInterval(RT);RT=null}
  const h=location.hash.slice(1)||'inicio',p=h.split('-');let html,nav=p[0];
  if(p[0]!=='revisar'||cur.split('-')[0]!=='revisar')FL={list:[],i:0,on:false};
  if(p[0]==='curso'&&p[1]){html=V.materia(p[1]);nav='curso'}
  else if(p[0]==='aula'){html=V.aula(p[1],+p[2]);nav='curso'}
  else if(p[0]==='revisar'){html=V.revisar(p[1])}
  else if(V[p[0]]&&!['materia','aula'].includes(p[0]))html=V[p[0]]();
  else{html=V.inicio();nav='inicio'}
  cur=h;$('#view').innerHTML=html;
  document.querySelectorAll('[data-nav]').forEach(a=>a.setAttribute('aria-current',a.dataset.nav===nav||(nav==='mais'&&a.dataset.nav==='mais')||(['simulado','redacao','plano','taf','materiais'].includes(nav)&&a.parentElement.id==='botNav'&&a.dataset.nav==='mais')?'page':'false'));
  window.scrollTo(0,0);
  if(p[0]==='questoes'){if(PEND&&PEND.m)$('#fM').value=PEND.m;fillAulas();if(PEND&&PEND.mix)startQuiz(shuf(Q.map(q=>q.id)).slice(0,PEND.mix),'tr');}
  PEND=null;
}
function fillAulas(){const m=$('#fM')?.value,s=$('#fA');if(!s)return;s.innerHTML='<option value="">Todas</option>'+(m?CM[m].aulas.map((a,i)=>`<option value="${i}">${i+1}. ${esc(a.t)}</option>`).join(''):'');s.disabled=!m;info()}
function filtroQ(){const m=$('#fM').value,a=$('#fA').value,t=$('#fT').value;return Q.filter(q=>(!m||q.m===m)&&(a===''||q.ai===+a)&&(t==='all'||(t==='new'&&!S.ans[q.id])||(t==='err'&&S.ans[q.id]&&S.ans[q.id].a<S.ans[q.id].t)))}
function info(){const e=$('#fInfo');if(e)e.textContent=filtroQ().length+' questões disponíveis'}
window.addEventListener('hashchange',route);
function goQ(){if(location.hash==='#questoes')route();else location.hash='#questoes'}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
  if(a==='ans')answer(+t.dataset.i);
  else if(a==='next'){Z.i++;rQuiz();window.scrollTo(0,0)}
  else if(a==='quizEnd')fimQuiz();
  else if(a==='quizClose'){if(location.hash==='#'+t.getAttribute('href').slice(1)){e.preventDefault();route()}}
  else if(a==='qStart'){const ids=shuf(filtroQ().map(q=>q.id)).slice(0,+$('#fN').value);startQuiz(ids,'tr')}
  else if(a==='qMat'){PEND={m:t.dataset.m};goQ()}
  else if(a==='qErr')startQuiz(shuf(S.erros),'err',{back:'revisar-erros'});
  else if(a==='mix40'){PEND={mix:40};goQ()}
  else if(a==='sim'){const n=+t.dataset.n,ids=[];C.forEach(m=>ids.push(...shuf(Q.filter(q=>q.m===m.id).map(q=>q.id)).slice(0,n)));startQuiz(ids,'sim',{lim:+t.dataset.min*60,nome:n===10?'Completo':'Rápido',back:'simulado'})}
  else if(a==='aq'){const id=t.dataset.q,q=QM[id],box=t.closest('[data-aq]');if(box.dataset.done)return;box.dataset.done=1;const k=+t.dataset.i,ok=k===q.a;registra(id,ok,'aula');
    const bs=box.querySelectorAll('.opt');bs[q.a].classList.add('cert');if(!ok)bs[k].classList.add('err');box.querySelector('.aqfb').innerHTML=`<div class="fb"><span class="${ok?'ok':'no'}">${ok?'Certo!':'Errado. Resposta: '+L[q.a]}</span> ${esc(q.c)}</div>`}
  else if(a==='concluir'){const k=t.dataset.k;if(S.aulas[k])delete S.aulas[k];else{S.aulas[k]=hoje();touch()}save();const sc=window.scrollY;route();window.scrollTo(0,sc)}
  else if(a==='tts'){TT.rate=+($('#ttsRate')?.value||1);ttsToggle(t.dataset.m,+t.dataset.i)}
  else if(a==='ttsStop')ttsStop();
  else if(a==='dayDone'){const k=t.dataset.k;S.done[k]=!S.done[k];if(S.done[k])touch();save();route()}
  else if(a==='go')location.hash='#'+t.dataset.h;
  else if(a==='flip'){FL.on=!FL.on;const f=document.querySelector('.flash');if(f){f.classList.toggle('on',FL.on);const sc=window.scrollY;$('#view').innerHTML=V.revisar();window.scrollTo(0,sc)}}
  else if(a==='card'){const id=FL.list[FL.i],r=+t.dataset.r,c=S.cards[id]||{b:0};
    if(r===0){c.b=0;c.due=addDays(1);FL.list.push(id)}else{c.b=Math.min(INT.length-1,(c.b||0)+(r===2?1:0));c.due=addDays(r===2?INT[c.b]:1)}
    S.cards[id]=c;touch();save();FL.i++;FL.on=false;if(FL.i>=FL.list.length)FL={list:[],i:0,on:false};$('#view').innerHTML=V.revisar()}
  else if(a==='cardsMat'){const m=t.dataset.m,t0=hoje();FC.filter(c=>c.m===m&&!S.cards[c.id]).forEach(c=>S.cards[c.id]={b:0,due:t0});save();FL={list:[],i:0,on:false};$('#view').innerHTML=V.revisar()}
  else if(a==='rmErr'){S.erros=S.erros.filter(x=>x!==t.dataset.q);save();$('#view').innerHTML=vErros()}
  else if(a==='sexo'){S.sexo=t.dataset.s;save();$('#view').innerHTML=V.taf()}
  else if(a==='tafDel'){S.taf.splice(+t.dataset.i,1);save();$('#view').innerHTML=V.taf()}
  else if(a==='rTimer'){if(RT){clearInterval(RT);RT=null;t.textContent='Iniciar 60 minutos'}else{const t0=Date.now();t.textContent='Parar cronômetro';RT=setInterval(()=>{const r=3600-Math.floor((Date.now()-t0)/1000),c=$('#rClock');if(!c){clearInterval(RT);RT=null;return}c.textContent=r>0?mmss(r):'Tempo esgotado';if(r<=0){clearInterval(RT);RT=null}},1000)}}
  else if(a==='rSave'){if(!S.draft.trim()){$('#rMsg').textContent='Escreva o texto antes de salvar.';return}const ck=document.querySelectorAll('[id^=ck]:checked').length;S.reds.unshift({d:hoje(),tema:S.tema,ln:Math.ceil(S.draft.length/62),ck,txt:S.draft});S.draft='';touch();save();$('#view').innerHTML=V.redacao();$('#rMsg').textContent='Redação salva.'}
  else if(a==='bkCopy'){const txt=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('#bkTxt').value=txt;
    (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>$('#bkMsg').textContent='Backup copiado. Guarde em um lugar seguro.',()=>{$('#bkTxt').select();$('#bkMsg').textContent='Selecione o texto acima e copie.'})}
  else if(a==='bkLoad'){try{const o=JSON.parse(decodeURIComponent(escape(atob($('#bkTxt').value.trim()))));if(!o||typeof o!=='object'||!o.start)throw 0;S=Object.assign(S,o);save();$('#bkMsg').textContent='Progresso restaurado.'}catch(err){$('#bkMsg').textContent='Código inválido. Confira se colou o texto inteiro.'}}
});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select'))return;
  if(Z&&document.getElementById('quiz')){const k='abcde'.indexOf(e.key.toLowerCase());if(k>=0)answer(k)}
  if((e.key===' '||e.key==='Enter')&&e.target.classList.contains('flash')){e.preventDefault();e.target.click()}
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.k){S.done[t.dataset.k]=t.checked;if(t.checked)touch();save();t.closest('.check').classList.toggle('done',t.checked);const w=t.closest('details'),c=w.querySelectorAll('input:checked').length,sp=w.querySelector('summary span');sp.textContent=c+'/7'+(sp.textContent.includes('simulado')?' · simulado':'')}
  else if(t.id==='ini'&&t.value){S.start=t.value;save();route()}
  else if(t.id==='fM'){fillAulas()}else if(t.id==='fA'||t.id==='fT')info();
  else if(t.id==='rTema'){S.tema=+t.value;save()}
  else if(t.id==='ttsRate'){TT.rate=+t.value}
});
document.addEventListener('input',e=>{if(e.target.id==='rTxt'){S.draft=e.target.value;save();const w=(S.draft.trim().match(/\S+/g)||[]).length,c=$('#rCount');if(c)c.textContent=`${w} palavras · cerca de ${Math.ceil(S.draft.length/62)} linhas manuscritas (meta: 25 a 30)`}});
document.addEventListener('submit',e=>{if(e.target.id!=='tafForm')return;e.preventDefault();
  const c=$('#tC').value.trim(),m=c.match(/^(\d{1,2}):(\d{2})$/),num=v=>v===''?null:Math.max(0,parseInt(v,10));
  S.taf.unshift({d:$('#tD').value||hoje(),a:num($('#tA').value),b:num($('#tB').value),c:m?(+m[1])*60+(+m[2]):null});S.taf.sort((x,y)=>y.d.localeCompare(x.d));touch();save();$('#view').innerHTML=V.taf()});
if(window.speechSynthesis)try{speechSynthesis.onvoiceschanged=()=>{}}catch(e){}
route();
try{if('serviceWorker' in navigator&&window.self===window.top&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
