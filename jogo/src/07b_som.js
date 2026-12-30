/* ================= SOM =================
   Tudo o que toca aqui é gravação importada de acervos livres (os autores estão nos créditos); nada é feito por fórmula. As peças vêm em quatro
   arquivos: a = armas, corpo e interface · b = carros e explosões · c = rua · d = casa e comércio. As músicas só vêm quando alguém liga.
   Cada som sai com a distância, o lado, a parede na frente e a demora do som no ar. */
const SONX={},SOMP={},VOLTA={},VOZ=[],BUS={},SONV='1',VOLM=1;let AC,mst,abafo;
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 mst=AC.createGain();mst.gain.value=CFG.som?VOLM:0;
 /* no fim da linha: um filtro que abafa o ouvido depois de explosão perto e um compressor, para estrondo não estourar a caixinha */
 abafo=AC.createBiquadFilter();abafo.type='lowpass';abafo.frequency.value=19000;const co=AC.createDynamicsCompressor();co.threshold.value=-13;co.knee.value=14;co.ratio.value=5;co.attack.value=.003;co.release.value=.20;mst.connect(abafo);abafo.connect(co);co.connect(AC.destination);
 /* quatro caminhos: ação, rua, música e interface. A rua e a música abaixam um instante quando tem tiro ou explosão */
 for(const k of['fun','sfx','ui','amb','mus']){BUS[k]=AC.createGain();BUS[k].connect(k==='amb'||k==='mus'?BUS.fun:mst)}
 (async()=>{for(const k of'abc')await abreSom(k)})()}
/* abre um arquivo: o mp3 começa com um estalo que diz quanto este aparelho atrasa ao abrir. Fica guardado na taxa certa para cada tipo, para gastar pouca memória */
const de64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
function abreSom(k){if(SOMP[k])return SOMP[k];return SOMP[k]=(async()=>{const r=await pega('som_'+k+SONV+'.json');if(!r.ok)throw Error('arquivo');const j=await r.json(),u=de64(j.d).buffer;j.d=null;
  const abre=c=>new Promise((ok,er)=>{const p=c.decodeAudioData(u.slice(0),ok,er);p&&p.catch&&p.catch(er)});let B;try{B=await abre(new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,j.taxa))}catch(e){if(!AC)throw e;B=await abre(AC)}
  const d=B.getChannelData(0),n=min(d.length,B.sampleRate*.4);let i=0;while(i<n&&abs(d[i])<.35)i++;const at=i<n?i/B.sampleRate-.05:0;for(const x in j.t){const q=j.t[x];SONX[x]={b:B,a:q[0]+at,d:q[1],h:q[2]||0,k}}return B})().catch(e=>{DIARIO.erro('som '+k+': '+(e&&e.message||e));SOMP[k]=null;const f=abreSom.f||(abreSom.f={});if((f[k]=(f[k]||0)+1)<4)setTimeout(()=>abreSom(k),4000*f[k])})}
/* cala uma voz sem estalo */
const cala=(z,c=.03)=>{if(!z||!AC)return;const t=AC.currentTime;z.g.gain.cancelScheduledValues(t);z.g.gain.setTargetAtTime(0,t,c);try{z.s.stop(t+c*6)}catch(e){}};
/* toca uma peça. r velocidade, f corte de agudo, p lado (-1 a 1), at demora, d duração, de começa mais adiante na gravação, fi entra subindo, l repete por tantos segundos, h a batida cai na hora marcada, k não pode ser cortada, b caminho */
function tocaSom(n,v=1,o={}){const q=SONX[n];if(!q||!AC||!CFG.som||v<.004)return null;
 /* no máximo 26 vozes: cheio, quem está mais baixo dá a vez */
 if(VOZ.length>25){let j=-1,m=v;for(let i=0;i<VOZ.length;i++)if(!VOZ[i].k&&VOZ[i].v<m){m=VOZ[i].v;j=i}if(j<0)return null;cala(VOZ.splice(j,1)[0],.012)}
 const s=AC.createBufferSource(),g=AC.createGain(),r=o.r||1,t=AC.currentTime+max(0,(o.at||0)-(o.h?q.h/r:0));s.buffer=q.b;s.playbackRate.value=r;let u=s;
 if(o.f&&o.f<14000){const f=AC.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=max(180,o.f);u.connect(f);u=f}
 if(o.p&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.p,-1,1);u.connect(p);u=p}
 g.gain.value=v;u.connect(g);g.connect(BUS[o.b||'sfx']);
 if(o.l){s.loop=true;s.loopStart=q.a;s.loopEnd=q.a+q.d;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+o.l-.05);g.gain.linearRampToValueAtTime(0,t+o.l);s.start(t,q.a);s.stop(t+o.l+.02)}
 else{const de=o.de||0,d=o.d&&o.d<q.d-de?o.d:q.d-de;if(o.fi){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+o.fi)}if(d<q.d){g.gain.setValueAtTime(v,t+max(o.fi||0,d/r*.6));g.gain.linearRampToValueAtTime(0,t+d/r)}s.start(t,q.a+de,d)}
 const z={s,g,v,k:o.k};VOZ.push(z);s.onended=()=>{const i=VOZ.indexOf(z);if(i>=0)VOZ.splice(i,1);g.disconnect()};return z}
/* de onde vem: distância, lado e, se pedir, a parede no meio */
const OUV={g:0,f:0,p:0,at:0};
function ouve(x,z,v,k=.06,par,y){const c=cam.position,dx=x-c.x,dz=z-c.z,d=hypot(dx,dz),O=OUV;O.d=d;O.g=v/(1+d*k);O.f=15500*exp(-d/85);O.at=d/343;if(O.g<.005)return null;if(par&&d>7&&d<140){const h=(y??alt(x,z)+1.2)-c.y,l=hypot(dx,h,dz)||1;if(raio({x:c.x,y:c.y,z:c.z},{x:dx/l,y:h/l,z:dz/l},l-1.5,1.6)<l-3){O.f*=.28;O.g*=.62}}O.p=d>1.2?clamp((-cos(camY)*dx+sin(camY)*dz)/d,-1,1)*min(.8,d/9):0;return O}
function somEm(n,x,z,v,o={}){if(!SONX[n]||!AC)return null;const O=ouve(x,z,v,o.k||.06,o.par,o.y);return O&&tocaSom(n,O.g,{...o,k:o.fica,r:o.r||.95+random()*.1,f:min(O.f,o.f||2e4),p:O.p,at:(o.at||0)+O.at})}
const sorteia=(p,n)=>{const u=sorteia.u||(sorteia.u={});let i=floor(random()*n);if(i===u[p])i=(i+1)%n;u[p]=i;return p+i};
/* a rua e a música abaixam para o que importa aparecer */
const abaixa=(q,vai,volta)=>{if(!AC)return;const g=BUS.fun.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(q,t,.012);g.setTargetAtTime(1,t+vai,volta)};
/* ---------- armas: cada modelo tem o tiro, o eco de longe e a mecânica dele ---------- */
const TIMBRE={p9:['P',2,'P','p'],r38:['N',2,'P','n'],sub:['S',3,'S','s'],r12:['C',2,'C','c'],ak:['K',3,'K','k'],m4:['M',2,'M','m'],scar:['L',2,'K','m'],r308:['R',1,'R','r']},MEU_T={z:null,t:0,l:1};
function somTiro(A,d=0,x,z){const T=TIMBRE[A&&A.k]||TIMBRE.p9;
 if(x===undefined){/* o disparo seguinte engole a cauda do anterior: na rajada fica o estalo seco, e o eco só aparece no fim */const M=MEU_T,t=AC?AC.currentTime:0,r=.975+random()*.05;if(M.z)for(const q of M.z)cala(q,.040);M.l=-M.l;
  M.z=[tocaSom(sorteia('t'+T[0],T[1]),.95,{r,k:1}),tocaSom(sorteia('t'+T[0],T[1]),.24,{r:r*.985,p:.8*M.l,at:.012,f:7000}),SALA.on?null:tocaSom('f'+T[2]+'0',t-M.t>.3?.20:.11,{at:.09,f:3200,p:-.5*M.l})];M.t=t;abaixa(.42,.10,.30);return}
 if(d<70)somEm(sorteia('t'+T[0],T[1]),x,z,.95*(1-sst(35,70,d)),{k:.045,par:1});if(d>28)somEm('f'+T[2]+'0',x,z,1.15*sst(26,58,d),{k:.020,r:.94+random()*.12})}
/* O tira o pente, I põe, B ferrolho ou bomba, D gatilho seco, A cartucho. A batida gravada cai no instante em que a peça encosta */
function somArma(ev,A=ARMAS[jog.arma],v=.42,at=0){const T=TIMBRE[A&&A.k];if(!T)return;const m=T[3],n=ev==='D'?{p:'pD',n:'pD',c:'cD',r:'cD'}[m]||'kD':ev==='A'?m==='c'?sorteia('cA',2):'rA':m+ev;tocaSom(n,v,{r:(A.k==='scar'?.92:1)*(ev==='B'&&(m==='c'||m==='r')?1.32:1)*(.985+random()*.03),at,h:ev==='B'&&(m==='c'||m==='r')?0:1})}
const somManejo=(v=.30)=>{tocaSom(sorteia('gm',3),v,{r:.95+random()*.1});tocaSom(sorteia('ro',3),v*.5)};
const somCapsula=(x,z,cart)=>somEm(sorteia(cart?'cc':'cp',cart?2:3),x,z,.30,{k:.35,r:.92+random()*.18});
const zunido=()=>{const p=random()*1.5-.75;tocaSom(sorteia('z',6),.42,{r:.9+random()*.3,p});if(random()<.4)tocaSom('zE',.34,{p:-p*.5,r:.9+random()*.3})};
/* onde a bala bate. Em coisa dura, às vezes ela sai cantando */
function somImpacto(m,d,x=J.x,z=J.z){const n=m==='metal'?sorteia('m',3):m==='terra'?sorteia('g',2):m==='madeira'?sorteia('w',2):m==='gelo'||m==='vidro'?sorteia('v',2):m==='carne'?sorteia('h',2):sorteia('c',3);somEm(n,x,z,m==='terra'?.62:m==='carne'?.66:.55,{k:.05,r:.9+random()*.22});if((m==='metal'||m==='asfalto'||m==='piso'||m==='parede')&&random()<.15)somEm(sorteia('ri',2),x,z,.42,{k:.05,r:.85+random()*.35,at:.012})}
/* explosão: perto, o estrondo inteiro, o entulho caindo e o ouvido tampado por um instante; longe, só o grave e depois do clarão */
function somBoom(d,e=1){const r=(.97+random()*.08)/e**.22,at=d/343;if(d<120)tocaSom(sorteia('X',2),1.2*(1-sst(55,120,d))/(1+d*.012),{r,f:15500*exp(-d/75),at,k:1});if(d>32)tocaSom('XL',1.3*sst(28,80,d)/(1+d*.005),{r,at,k:1});if(d<60)tocaSom('la',.42/(1+d*.05),{at:at+.55+random()*.3,r:.9+random()*.2,p:random()-.5,f:15000*exp(-d/60)});abaixa(.22,at+.5,.9);
 if(d<13&&abafo){const t=AC.currentTime+at,k=1-d/13;abafo.frequency.cancelScheduledValues(t);abafo.frequency.setValueAtTime(19000,t);abafo.frequency.exponentialRampToValueAtTime(19000-17600*k,t+.10);abafo.frequency.exponentialRampToValueAtTime(19000,t+.6+1.9*k)}}
const somQueda=(d,x,z)=>{somEm(sorteia('K',2),x??J.x,z??J.z,.95,{k:.04,r:.80+random()*.1});somEm('la',x??J.x,z??J.z,.6,{k:.05,at:.12})};
function somBatida(v,d,x=J.x,z=J.z){if(v>7)somEm(sorteia('K',2),x,z,min(1,.25+v*.05),{k:.045,r:.92+random()*.16,fica:1});else somEm(sorteia('k',2),x,z,min(.9,.18+v*.10),{k:.05,r:.9+random()*.2});if(v>11)somEm('v0',x,z,.45,{k:.05,at:.05});if(v>7&&d<25)abaixa(.5,.3,.5)}
/* ---------- corpo ---------- */
/* passo: o piso escolhe o som, e na rua molhada entra a água por cima */
const pisoSom=(x,z)=>{if(SALA.on)return'pp';const s=sdf(x,z);return s<=2.7?'pa':naTrilha(x,z)?'pt':'pg'},NPS={pp:4,pa:5,pg:5,pt:4};
function somPasso(x,z,v,d=0){const t=pisoSom(x,z),q=v*(t==='pp'?.85:1)/(1+d*.22),r=.93+random()*.14;if(d>1)somEm(sorteia(t,NPS[t]),x,z,v,{k:.22,r});else tocaSom(sorteia(t,NPS[t]),q,{r,p:random()*.16-.08});if(CLIMA.molha>.4&&t==='pa')tocaSom(sorteia('pw',3),q*.55,{r});if(v>.4&&d<1&&random()<.5)tocaSom(sorteia('ro',3),q*.35,{at:.05})}
/* quem anda perto de você também pisa no chão */
function passosPerto(){const x=cam.position.x,z=cam.position.z;for(const p of PES){if(p.livre||p===J||p.pose==='morto'||!(p.v>.5))continue;const d=abs(p.x-x)+abs(p.z-z);if(d>13)continue;const f=floor((p.fase||0)*2);if(p.f2s!==f){p.f2s=f;somPasso(p.x,p.z,min(.42,.12+p.v*.06),max(1.1,d))}}}
const somPouso=v=>{tocaSom('q0',min(1,v),{r:.95+random()*.1});tocaSom(sorteia(pisoSom(J.x,J.z),4),min(.8,v))};
const somCorpo=(x,z,v=.7)=>{somEm(sorteia('b',3),x,z,v,{k:.08})};
const somSoco=(acertou,x,z)=>acertou?somEm(sorteia('s',3),x,z,.85,{k:.08,r:.93+random()*.14}):tocaSom(sorteia('a',2),.45,{r:.9+random()*.2});
/* voz: homem e mulher têm gravações diferentes, e cada pessoa tem o tom dela */
function voz(p,t,v=.6){if(!p||(p.vozT||0)>tempo)return;p.vozT=tempo+(t==='g'?2.5:.45);const f=p.A&&p.A.fem,n=t==='e'?f?sorteia('eF',2):sorteia('eM',4):t==='h'?f?sorteia('hF',3):sorteia('hM',5):t==='d'?f?sorteia('dF',2):sorteia('dM',3):f?sorteia('gF',2):sorteia('gM',2),r=p.tomV||(p.tomV=.93+random()*.14);if(p===J)tocaSom(n,v,{r:.97});else somEm(n,p.x,p.z,v,{k:.075,r,par:1})}
/* ---------- interface: clique, dinheiro e vinhetas tocadas pela bateria ---------- */
const UI_={clique:['uC',.40],abre:['uA',.34],nega:['uN',.55],ok:['uO',.42],tecla:['uT',.34],acerto:['ac',.55],cabeca:['ab',.60],abate:['am',.55],caixa:['di',.52],moeda:['mo',.50],moedas:['mp',.45],pega:['pe',.60],cura:['cu',.60],come:['co',.60],gole:['go',.55],sineta:['si',.30],fone:['fo',.32],conta:['cn',.45],missao:['jM',.62],festa:['jF',.60],falha:['jX',.62],comeco:['jC',.62],marco:['jP',.42],apito:['jV',.42],gol:['jG',.62],bip:['cv',.30]};
const ui=(n,v=1,o={})=>{const q=UI_[n];if(!q)return null;const z=tocaSom(q[0],q[1]*v,{b:'ui',k:1,...o});if(z&&(q[0][0]==='j'&&q[0]!=='jP'&&q[0]!=='jV'))abaixa(.30,SONX[q[0]].d*.7,.7);return z};
const caixaSom=()=>ui('caixa');
/* toque em botão de menu, painel e celular */
addEventListener('pointerdown',e=>{if(AC&&AC.state!=='running'&&EST==='jogo')AC.resume();const b=e.target&&e.target.closest&&e.target.closest('#menu button,#pausa button,#painel button');if(b&&!b.disabled&&b.id!=='jogar'&&!b.classList.contains('off'))ui('clique')},{passive:true,capture:true});
/* objetos da casa e do comércio (arquivo d, que só vem quando a pessoa entra em algum lugar) */
const objeto=(n,v=.6,o={})=>SONX[n]?tocaSom(n,v,o):(AC&&abreSom('d').then(()=>tocaSom(n,v,o)),null);
/* ---------- sons que não param: motor, pneu, fogo, sirene, rua e música ---------- */
function volta_(id,n,q,r=1,f=0,p=0,b='sfx',c=.05){let L=VOLTA[id];if(!L){const X=SONX[n];if(!AC||!X||q<=.0015)return null;const s=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain(),a=AC.createStereoPanner?AC.createStereoPanner():null;s.buffer=X.b;s.loop=true;s.loopStart=X.a;s.loopEnd=X.a+X.d;w.type='lowpass';w.Q.value=.3;w.frequency.value=f||18000;g.gain.value=0;s.playbackRate.value=r;s.connect(w);if(a){w.connect(a);a.connect(g)}else w.connect(g);g.connect(BUS[b]);s.start(0,X.a+random()*X.d*.8);L=VOLTA[id]={s,w,g,a,q:0}}
 /* só mexe no que mudou de verdade: ordem demais por segundo pesa no celular */
 const t=AC.currentTime,m=(k,P,v,u)=>{const x=L[k];if(x===undefined||abs(v-x)>abs(x)*.012+2e-4){L[k]=v;P.setTargetAtTime(v,t,u)}};m('vg',L.g.gain,q,c);if(q>.0015){L.q=t;m('vr',L.s.playbackRate,r,.035);m('vf',L.w.frequency,f||18000,.06);if(L.a)m('vp',L.a.pan,clamp(p,-1,1),.06)}else if(t-L.q>max(1.2,c*6)){soltaVolta(id);return null}return L}
const soltaVolta=id=>{const L=VOLTA[id];if(!L)return;try{L.s.stop()}catch(e){}L.g.disconnect();delete VOLTA[id]};
const para_=id=>{if(VOLTA[id])volta_(id,'',0)};
/* cada família de motor tem gravações em giros diferentes; o som passa de uma para a outra conforme o motor sobe */
const FAIXA={e:[[1000,'e1'],[2000,'e2'],[4000,'e4'],[6000,'e6']],x:[[2000,'x2'],[4000,'x4'],[6000,'x6']],v:[[811,'v1'],[2000,'e2'],[4000,'e4']],o:[[2234,'o2'],[4600,'o1']]},MOTOR={popular:['e',1.04],quadrado:['e',1],compacto:['e',1.1],hatch:['e',1.08],seda:['e',1],suv:['e',.92],luxo:['x',.92],suvluxo:['x',.86],esportivo:['x',1.12],setenta:['v',1],oitenta:['e',.93],perua:['e',.95],picapinha:['e',.97],van:['e',.82],viatura:['x',1],moto:['o',1]},LIG=new Set;
function motor(id,tipo,rpm,vol,corte,p=0,umaSo=0){const[k,m]=MOTOR[tipo]||MOTOR.seda,F=FAIXA[k];let i=0;while(i<F.length-2&&rpm>F[i+1][0])i++;const a=F[i],b=F[i+1],t=clamp(Math.log(rpm/a[0])/Math.log(b[0]/a[0]),0,1);
 for(const q of F){const w=umaSo?(q===(t<.5?a:b)?1:0):q===a?cos(t*PI/2):q===b?sin(t*PI/2):0,z=id+q[1];if(w>.02)LIG.add(z);volta_(z,q[1],w*vol,clamp(rpm/q[0]*m,.42,2.6),corte,p)}}
const MARCHA=[8.5,15,23,32,46],GIRO={g:0,rpm:900,t:0,c:null};
/* o motor do carro que você dirige: marcha, giro, carga do pé, vento, chão e pneu */
function meuMotor(dt,n){const c=jog.carro,vivo=c&&c.hp>0,G=GIRO;if(vivo&&G.c!==c){G.c=c;G.lig=c.jaLig?.05:.85;if(!c.jaLig)tocaSom('pt',.38,{r:c.mm?1.35:1});c.jaLig=1}
 if(!vivo){if(G.c){const a=G.c;G.c=null;if(a.hp>0)tocaSom('ds',.40);a.jaLig=0}G.g=0;G.rpm=900;for(const k of['ru','vt2','pn','ps','ra','mR'])para_(k);return}
 const v=abs(c.f||0),ac=gas||tec.KeyW||tec.ArrowUp?1:0,mo=!!c.mm,M=MARCHA,vm=M[G.g]*(mo?1.05:1),fp=jogFP();let alvo=lerp(1100,mo?7600:6100,v/vm);
 if(G.t>0){G.t-=dt;alvo=min(alvo,G.rpm*.92)}else if(alvo>(mo?7000:5700)&&G.g<4){G.g++;G.t=.20}else if(G.g>0&&v<M[G.g-1]*.62){G.g--;G.t=.10}
 if(v<1.5&&ac)alvo=max(alvo,2600);alvo=max(mo?1500:900,alvo+(ac?220:0));G.rpm+=(alvo-G.rpm)*(1-exp(-dt*(alvo>G.rpm?8:5.5)));G.lig=max(0,G.lig-dt);G.car=lerp(G.car||0,ac&&G.t<=0?1:0,1-exp(-dt*9));
 const car=.45+.55*G.car,vol=(fp&&!mo?.25:.34)*car*(1-sst(0,.5,G.lig));motor('m',c.tipo,G.rpm*(1+sin(n*31)*.004),vol,(fp&&!mo?1500:2600)+(fp&&!mo?2600:8500)*G.car*sst(900,5200,G.rpm));
 const w=min(1,v/34);volta_('ru','ru',(mo?.10:.26)*w*(sdf(c.x,c.z)<2.6?1:1.5),.75+w*.55,fp&&!mo?900:2600);volta_('vt2','vt',(mo?.42:fp?.08:.16)*w*w,.8+w*.5,mo?6000:2600);
 const ch=c.canta||0,asf=sdf(c.x,c.z)<2.6;volta_('pn','pn',asf&&ch>.05?min(.40,.12+ch*.32):0,.88+v*.008,9000);volta_('ps','ps',asf&&ch>.55?min(.18,(ch-.5)*.4):0,.95,11000);if(ch)c.canta=max(0,ch-dt*5);c.raspa=max(0,(c.raspa||0)-dt*4);volta_('ra','ra',c.raspa>.05&&v>2?min(.45,.12+v*.02):0,.85+v*.012,9000)
 /* rádio do carro: de fora, abafado pela lataria */;/* da primeira vez o rádio já vem ligado numa estação qualquer */if(CFG.radio==null&&!mo){CFG.radio=1+floor(random()*4);radioTela.v=null}const e=ESTA[CFG.radio||0];if(!mo&&e&&e[0]&&c.tipo!=='viatura')musica('radio',e[0],fp?.98:.74,fp?17000:9000);else musica('radio',null,0)}
/* os três carros andando mais perto também têm motor, com o som subindo quando vêm e caindo quando vão */
const VIZ=[null,null,null];
function motoresVizinhos(){const c0=cam.position;let l=[];if(!SALA.on)for(const c of CARROS){if(c===jog.carro||c.hp<=0||c.boom||!c.ia&&!(abs(c.f)>1))continue;const d=hypot(c.x-c0.x,c.z-c0.z);if(d<48)l.push([d,c])}l.sort((a,b)=>a[0]-b[0]);l=l.slice(0,3).map(q=>q[1]);
 for(let i=0;i<3;i++)if(VIZ[i]&&!l.includes(VIZ[i]))VIZ[i]=null;for(const c of l)if(!VIZ.includes(c)){const i=VIZ.indexOf(null);if(i>=0)VIZ[i]=c}
 for(let i=0;i<3;i++){const c=VIZ[i];if(!c)continue;const O=ouve(c.x,c.z,.42,.11);if(!O)continue;const v=abs(c.f||0),dx=(c.x-c0.x)/(O.d||1),dz=(c.z-c0.z)/(O.d||1),vr=(c.vx||0)*dx+(c.vz||0)*dz,g=v%8/8;motor('n'+i,c.tipo,(1050+(v>.5?700+g*2100:0))*(1-clamp(vr/343*1.7,-.12,.12)),O.g*(.55+.45*min(1,v/6)),min(O.f,2200+v*260),O.p,1)}}
let SIR_=0;const sirene=s=>{SIR_=tempo+s};
function somSirene(){let b=null,m=230;for(const c of CARROS)if(c.ia==='cacador'&&c.gente==='policial'&&c.hp>0){const d=hypot(c.x-J.x,c.z-J.z);if(d<m){m=d;b=c}}if(b&&!SALA.on){const O=ouve(b.x,b.z,.42,.030),dx=(b.x-cam.position.x)/(O?O.d:1),dz=(b.z-cam.position.z)/(O?O.d:1),vr=b.vx*dx+b.vz*dz;if(O)volta_('sr','sr',O.g,1-clamp(vr/343*1.4,-.1,.1),O.f,O.p,'sfx',.12)}else volta_('sr','sr',SIR_>tempo?.30:0,1,SALA.on?1500:9000,0,'sfx',.3)}
/* buzina de quem está preso no trânsito: um toque duplo ou um mais comprido */
const buzina=c=>{const b=c.tipo==='setenta'||c.tipo==='quadrado'?'by':'bz',r={van:.86,suv:.93,moto:1.25}[c.tipo]||.97+random()*.1;if(random()<.5&&b==='bz')somEm('bc',c.x,c.z,.42,{k:.045,r,par:1});else somEm(b,c.x,c.z,.40,{k:.045,r,l:.28+random()*.5,par:1})};
/* ---------- rua ---------- */
const AMBI={t:0,pas:4,cao:12,gal:20,fog:80,lon:16,hora:-1,tro:30};
/* uma árvore de verdade perto daqui, sorteada */
function umaArv(x,z,r){const L=[];for(let i=floor((x-r)/20);i<=floor((x+r)/20);i++)for(let j=floor((z-r)/20);j<=floor((z+r)/20);j++)for(const p of AGR.get(i*4096+j)||[])if(p[2]!==2&&(p[0]-x)**2+(p[1]-z)**2<r*r)L.push(p);return L.length?L[floor(random()*L.length)]:null}
function ambiente(dt){const A=AMBI,h=RELO.h,dia=sst(5.2,6.6,h)*(1-sst(17.9,18.9,h)),dn=SALA.on?.12:jog.carro&&!jog.carro.mm&&jogFP()?.35:1,f=SALA.on?900:jog.carro&&!jog.carro.mm&&jogFP()?2200:0,manha=1-.45*sst(9,12,h);if((A.t-=dt)<=0){A.t=.25;
  const mata=SALA.on?0:sst(2,16,sdf(J.x,J.z)),y=clamp((alt(J.x,J.z)-20)/90,0,1);volta_('noi','noi',.30*(1-dia)*(.30+.70*mata)*dn,1,f,0,'amb',.6);volta_('cid','cid',(.15+.22*dia)*(1-.4*mata)*(SALA.on?.4:1),1,f||(7000-3500*mata),0,'amb',.6);volta_('ven','ven',(.07+.13*y+.10*mata+.06*sin(tempo*.13)*sin(tempo*.047))*dn,.95+.06*sin(tempo*.09),f,0,'amb',.8);
  if(!SALA.on&&EST==='jogo'){const longe=(n,v,a,b,o={})=>{const g=random()*2*PI,d=a+random()*(b-a);somEm(n,J.x+sin(g)*d,J.z+cos(g)*d,v,{k:.022,b:'amb',...o})};
   /* bicho e gente ao longe: cachorro o dia todo, galo de madrugada, moto e buzina na avenida, foguete à noite */
   if((A.cao-=.25)<0){A.cao=14+random()*34;const n=sorteia('ca',3),r=.85+random()*.35;longe(n,.62,18,75,{r});if(random()<.4)setTimeout(()=>longe(sorteia('ca',3),.45,50,110,{r:.8+random()*.4}),1700)}
   /* passarinho só canta onde tem árvore, e o canto sai dela: um trecho curto, depois um bom silêncio. Sem árvore por perto, nada */
   if(dia>.3&&CLIMA.molha<.5&&(A.pas-=.25)<0){const p=h<17.6&&!(jog.carro&&abs(jog.carro.f||0)>2)?umaArv(J.x,J.z,30):null;A.pas=p?(h<9?5:9)+random()*(h<9?9:17):2.5;if(p){const d=2.2+random()*2.6;somEm('dia',p[0],p[1],.30*manha*(jog.carro&&jogFP()?.4:1),{k:.045,b:'amb',d,de:random()*(9-d-.1),fi:.35,r:.92+random()*.22,y:alt(p[0],p[1])+5})}}
   if(h>4.6&&h<8.2&&(A.gal-=.25)<0){A.gal=24+random()*40;longe('gal',.55,35,110)}
   if((A.lon-=.25)<0){A.lon=22+random()*46;if(dia>.4)longe('bc',.5,90,170,{f:2600,r:.9+random()*.2})}
   if((h>18.4||h<.6)&&(A.fog-=.25)<0){A.fog=130+random()*200;longe('fgt',.9,140,260,{f:3200})}
   if(CLIMA.molha>.4&&(A.tro-=.25)<0){A.tro=60+random()*90;tocaSom('tro',.45,{b:'amb',f:900,p:random()-.5})}
   /* o sino da matriz marca a hora cheia */const H=floor(h),mz=POI.matriz;if(A.hora!==H){if(A.hora>=0&&mz&&H>5&&H<22)for(let i=0;i<min(3,1+H%3);i++)setTimeout(()=>{if(EST==='jogo'&&!SALA.on)somEm('sn',wx(mz[0]),wz(mz[1]),1.1,{k:.012,r:1,b:'amb'})},i*2300);A.hora=H}}}}
/* ---------- música: treze faixas inteiras em quatro estações, mais as do próprio celular de quem joga. Cada faixa vem em pedaços de meio minuto, emendados
   na hora certa; só ficam na memória o que toca e o próximo. As estações seguem tocando sozinhas: quem volta pega a música mais adiante ---------- */
const ESTA=[['','Desligado'],['bat','Batida'],['mad','Madrugada'],['pis','Pista'],['est','Estrada'],['meu','Minhas músicas']],FAIXAS={bat:[['hip',[38.939,38.939,38.879]],['thu',[34.46,34.46,34.46,34.46,34.4]],['bea',[38.058,38.058,38.058,37.998]]],mad:[['tre',[35.66,35.66,35.66,35.66,35.6]],['med',[39.31,39.31,39.31,39.25]],['fro',[32.856,32.856,32.856,32.856,32.796]]],pis:[['fav',[40.31,40.31,40.31,40.25]],['fir',[31.56,31.56,31.56,31.5]],['arp',[40.56,40.56,40.56,40.5]],['syn',[34.06,34.06,34.06,34.06,34]]],est:[['cro',[35.26,35.26,35.26,35.26,35.2]],['fam',[34.06,34.06,34.06,34.06,34]],['def',[32.86,32.86,32.86,32.86,32.8]]]},MUS={},REL_R={};
const NOMEF={hip:'Hippety Hop',thu:'Thugs',bea:'Beat One',tre:'3 AM West End',med:'Meditating Beat',fro:'From Here',fav:'Favorite',fir:'Fireworks',arp:'Arpent',syn:'Syntheticity',cro:'Crossroads',fam:'Familiar Roads',def:'Defiance'};
/* em que ponto a estação está agora: [faixa, pedaço, segundos dentro do pedaço] */
function pontoEsta(n){const L=FAIXAS[n],tot=L.reduce((a,f)=>a+f[1].reduce((x,y)=>x+y-.06,0),0),R=REL_R[n]||(REL_R[n]={z:random()*tot-performance.now()/1e3});let t=(performance.now()/1e3+R.z)%tot;if(t<0)t+=tot;for(let i=0;i<L.length;i++)for(let k=0;k<L[i][1].length;k++){const d=L[i][1][k]-.06;if(t<d)return[i,k,min(t,d-1)];t-=d}return[0,0,0]}
function calaMus(M,c=.12){if(!AC)return;const t=AC.currentTime;for(const q of M.s){q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,c);try{q.s.stop(t+c*6)}catch(e){}}M.s=[];M.fim=0;M.tok=(M.tok||0)+1;M.vem=0;if(M.meu)MEU.solta(M)}
/* chamada sempre que a música deve soar: id é o aparelho (rádio do carro, som da casa, bar, festa), n a estação, q volume, f abafado, p lado */
function musica(id,n,q=0,f=15000,p=0){if(CFG.mus===0)n=null;let M=MUS[id];if(!M){if(!n||!AC)return;const g=AC.createGain(),l=AC.createBiquadFilter(),b=AC.createStereoPanner?AC.createStereoPanner():null;l.type='lowpass';l.Q.value=.3;g.gain.value=0;g.connect(l);if(b){l.connect(b);b.connect(BUS.mus)}else l.connect(BUS.mus);M=MUS[id]={n:null,g,l,b,s:[],fim:0,tok:0}}
 if(n!==M.n){calaMus(M);M.n=n;if(n&&FAIXAS[n])[M.i,M.k,M.of]=pontoEsta(n)}if(!n||!AC)return;const t=AC.currentTime;M.t=performance.now();M.g.gain.setTargetAtTime(q,t,.18);M.l.frequency.setTargetAtTime(min(f,19000),t,.12);M.b&&M.b.pan.setTargetAtTime(clamp(p,-1,1),t,.12);
 if(n==='meu'){MEU.toca(M);return}if(M.vem||M.fim-t>11||(M.esp||0)>M.t)return;const L=FAIXAS[n],F=L[M.i],ch='r_'+F[0]+M.k,tok=M.tok,k=M.k,of=M.of||0,dur=F[1][k];M.vem=1;
 abreSom(ch).then(()=>{if(tok!==M.tok){soltaPed(ch);return}M.vem=0;const S_=SONX[ch];if(!S_){M.esp=performance.now()+4000;return}const s=AC.createBufferSource(),g=AC.createGain(),emenda=M.fim>AC.currentTime,a=emenda?M.fim-.05:AC.currentTime+.05,d=min(dur,S_.d)-of;s.buffer=S_.b;s.connect(g);g.connect(M.g);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(1,a+(emenda?.05:.5));g.gain.setValueAtTime(1,max(a+.5,a+d-.05));g.gain.linearRampToValueAtTime(0,a+d);s.start(a,S_.a+of,d+.01);const Q={s,g,ch};M.s.push(Q);s.onended=()=>{g.disconnect();const i=M.s.indexOf(Q);if(i>=0)M.s.splice(i,1);soltaPed(ch)};
  M.fim=a+d;M.of=0;M.toca=F[0];if(++M.k>=F[1].length){M.k=0;M.i=(M.i+1)%L.length}})}
/* o pedaço que ninguém mais toca sai da memória */
function soltaPed(ch){for(const k in MUS)if(MUS[k].s.some(q=>q.ch===ch))return;delete SONX[ch];SOMP[ch]=null}
/* aparelho que parou de ser chamado se cala */
function tickMus(){const t=performance.now();for(const k in MUS){const M=MUS[k];if(M.n&&t-(M.t||0)>900){calaMus(M,.2);M.n=null}}}
/* pula para a próxima faixa da mesma estação */
function pulaFaixa(id='radio'){const M=MUS[id];if(!M||!M.n)return;if(M.n==='meu'){MEU.muda(1);return}const L=FAIXAS[M.n],at=L.findIndex(f=>f[0]===M.toca),i=((at<0?M.i:at)+1)%L.length,R=REL_R[M.n];calaMus(M,.08);M.i=i;M.k=0;M.of=0;/* o relógio da estação pula junto */if(R){let z=0;for(let j=0;j<i;j++)z+=L[j][1].reduce((x,y)=>x+y-.06,0);R.z=z-performance.now()/1e3}return NOMEF[L[i][0]]}
/* músicas do celular de quem joga: ficam só no aparelho dele, guardadas no navegador */
const MEU={l:[],i:0,a:null,no:null,M:null,
 banco:()=>new Promise((ok,er)=>{const r=indexedDB.open('jf-musicas',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>er(r.error)}),
 async abre(){if(MEU.ja)return;MEU.ja=1;try{const b=await MEU.banco();await new Promise(ok=>{const q=b.transaction('m').objectStore('m').getAll();q.onsuccess=()=>{MEU.l=q.result||[];ok()};q.onerror=ok});b.close()}catch(e){}},
 async poe(fs){const n=[...fs].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)).slice(0,40).map(f=>({n:f.name.replace(/\.[^.]+$/,'').slice(0,60),f}));if(!n.length){aviso('Nenhuma música nesse arquivo','Escolha um mp3, m4a ou wav',2.4);return 0}MEU.l.push(...n);try{const b=await MEU.banco(),t=b.transaction('m','readwrite'),s=t.objectStore('m');for(const x of n)s.add(x);await new Promise(ok=>{t.oncomplete=t.onerror=t.onabort=ok});b.close()}catch(e){}return n.length},
 async limpa(){MEU.l=[];MEU.i=0;if(MEU.a)MEU.a.pause();try{const b=await MEU.banco(),t=b.transaction('m','readwrite');t.objectStore('m').clear();await new Promise(ok=>{t.oncomplete=t.onerror=ok});b.close()}catch(e){}},
 /* o tocador nasce no toque do dedo: o iPhone só libera som de arquivo assim */
 acorda(){if(!MEU.a){MEU.a=new Audio();MEU.a.playsInline=true;MEU.a.onended=()=>MEU.muda(1)}if(MEU.l.length&&!MEU.a.src)MEU.arma();if(MEU.a.src){const p=MEU.a.play();p&&p.then(()=>{if(!MEU.M)MEU.a.pause()}).catch(()=>{})}},
 arma(){const x=MEU.l[MEU.i%MEU.l.length];if(!x)return;if(MEU.u)URL.revokeObjectURL(MEU.u);MEU.a.src=MEU.u=URL.createObjectURL(x.f)},
 muda(d){if(!MEU.l.length||!MEU.a)return;MEU.i=(MEU.i+d+MEU.l.length)%MEU.l.length;MEU.arma();if(MEU.M)MEU.a.play().catch(()=>{});return MEU.l[MEU.i].n},
 toca(M){if(!MEU.l.length||MEU.M===M&&!MEU.a.paused)return;if(!MEU.a||(MEU.t||0)>performance.now())return;MEU.t=performance.now()+1500;try{if(!MEU.no){MEU.no=AC.createMediaElementSource(MEU.a)}if(MEU.M!==M){if(MEU.M)MEU.no.disconnect();MEU.no.connect(M.g);MEU.M=M}M.meu=1;if(!MEU.a.src)MEU.arma();MEU.a.play().catch(()=>{})}catch(e){DIARIO.erro('minhas músicas: '+(e&&e.message||e))}},
 solta(M){M.meu=0;if(MEU.M===M){MEU.M=null;try{MEU.no.disconnect()}catch(e){}if(MEU.a)MEU.a.pause()}}};
/* rádio do carro */
function poeRadio(i,mudo){CFG.radio=i;salvaCfg();if(ESTA[i][0]==='meu')MEU.acorda();if(!mudo){ui('tecla');aviso(i?'Rádio: '+ESTA[i][1]:'Rádio desligado',ESTA[i][0]==='meu'&&!MEU.l.length?'Ponha suas músicas pelo celular do jogo':'',1.5)}radioTela()}
function trocaRadio(){const c=jog.carro;if(!c||c.mm)return;if(CFG.mus===0){CFG.mus=1;salvaCfg()}let i=((CFG.radio||0)+1)%ESTA.length;if(ESTA[i][0]==='meu'&&!MEU.l.length)i=0;poeRadio(i)}
function radioTela(){const c=jog.carro,on=!!c&&!c.mm&&c.tipo!=='viatura'&&c.hp>0,e=$('#rad');if(!e)return;const t=on?ESTA[CFG.mus===0?0:CFG.radio||0][1]:'';if(radioTela.v===t)return;radioTela.v=t;e.hidden=!on;$('#bRad b').textContent=t;$('#bProx').hidden=!on||t===ESTA[0][1]}
globalThis.celRadio=()=>[{n:'Música',d:CFG.mus===0||!CFG.radio?'Rádio desligado':'Tocando: '+ESTA[CFG.radio][1],p:'Abrir',f(){painelRadio();return'fica'}}];
function painelRadio(){painelFecha();painel({t:'Música',s:'Toca no rádio do carro. Em casa, o aparelho de som usa as mesmas estações',itens:()=>[{n:'‹ Voltar',p:'',f(){painelFecha();celular();return'fica'}},...ESTA.map((e,i)=>({n:e[1],d:i===0?'Silêncio no carro':e[0]==='meu'?MEU.l.length?MEU.l.length+(MEU.l.length>1?' músicas suas':' música sua'):'Ainda vazia: use o botão abaixo':FAIXAS[e[0]].map(f=>NOMEF[f[0]]).join(', '),p:(CFG.radio||0)===i&&CFG.mus!==0?'Ligada':'Ligar',f(){if(e[0]==='meu'&&!MEU.l.length){$('#arqMus').click();return'fica'}if(e[0]==='meu')MEU.acorda();CFG.mus=1;poeRadio(i,1)}})),{n:'Pôr músicas do seu iPhone',d:'Escolha mp3 ou m4a no app Arquivos. Elas ficam só no seu aparelho',p:'Escolher',f(){$('#arqMus').click();return'fica'}},...(MEU.l.length?[{n:'Tirar minhas músicas',d:'Apaga a lista daqui do jogo',p:'Tirar',f(){MEU.limpa();if(ESTA[CFG.radio||0][0]==='meu')poeRadio(1,1)}}]:[])]})}
/* som do lugar em que você está */
function somSala(dt){const R=SALA.on;if(!R){for(const k of['bar','mer','fri'])para_('s_'+k);musica('sala',null,0);return}abreSom('d');const r=R.def.loja?R.def.loja[3]:'',b=r==='bar'?.34:r==='pizza'||r==='lanche'||r==='pao'?.20:0,m=r==='mercado'?.26:r&&!b?.12:0,cz=r==='lanche'||r==='pizza'?.07:0;volta_('s_bar','bar',b,1,0,0,'amb',.4);volta_('s_mer','mer',m,1,0,0,'amb',.4);volta_('s_fri','fri',cz,1,0,.4,'amb',.4);const mu=r==='bar'?['bat',.13]:r==='academia'?['pis',.17]:r==='salao'||r==='roupa'?['mad',.12]:null;musica('sala',mu&&mu[0],mu?mu[1]:0,4600)}
function somTick(dt){if(!AC||AC.state!=='running')return;const n=AC.currentTime;meuMotor(dt,n);if((somTick.t=(somTick.t||0)-dt)<=0){somTick.t=.09;LIG.clear();motoresVizinhos();for(const k in VOLTA)if(k[0]==='n'&&k[1]<'9'&&!LIG.has(k))volta_(k,'',0);somSirene();
  let f=0,b=null;for(const o of FOCOS){const d=hypot(o.x-cam.position.x,o.z-cam.position.z),q=o.v*o.e/(1+d*d*.012);if(q>f){f=q;b=o}}const O=b&&f>.02?ouve(b.x,b.z,1,0):null;volta_('fogo','fg',f>.02?min(.6,f*.55):0,1,O?O.f:0,O?O.p:0,'sfx',.15)}
 /* a pé, o motor do carro se cala */if(!jog.carro)for(const k in VOLTA)if(k[0]==='m'&&k[1]!=='u')volta_(k,'',0);passosPerto();
 if((somTick.s=(somTick.s||0)-dt)<=0){somTick.s=.3;/* o que ninguém atualiza mais se apaga sozinho */for(const k in VOLTA){const L=VOLTA[k],v=n-L.q;if(v>3)soltaVolta(k);else if(v>1&&L.vg>0){L.vg=0;L.g.gain.setTargetAtTime(0,n,.15)}}somSala(.3);tickMus();radioTela()}ambiente(dt);
 if(!jog.carro)musica('radio',null,0)}
