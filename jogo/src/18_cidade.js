/* ================= A CIDADE CHEGA AOS POUCOS =================
   O Borboleta é montado na abertura. Os outros bairros chegam com o jogo rodando: o arquivo vem da rede e a montagem usa alguns
   milésimos por quadro, na mesma ordem da abertura. Enquanto um bairro não fica pronto, dali só se vê o morro; quando fica, ele aparece
   inteiro, com rua, obstáculo, gente e trânsito, e dá para entrar dirigindo. */
/* as etapas de um bairro, em ordem. Quem devolve um texto está avisando em que pé está */
function* abreLote(L){const bo=L.z==='bo',E=(n,g)=>etapaG(n+' '+L.z,g);LOTE=L;L.malhas=[];if(!bo&&L.d.rodas)RODAS.push(...L.d.rodas);L.rodas=bo?RODAS.slice():L.d.rodas||[];
 yield'Medindo o terreno';if(bo){platos()}else tenta('terreno das obras',()=>terrenoObras(L));yield*E('relevo',relevo(L));if(bo)pisosFixos();yield*E('campos',campos(L));if(bo){terraplena();yield;pisosCampo();pisosEscola();pisosFim();pisosEscadao();assentaNegocios()}else tenta('pátio do posto',()=>{patiosPosto(L);lojaDoPosto(L)});
 yield'Asfaltando';yield*E('chão',chao(L));yield'Medindo as calçadas';yield*E('calçadas',guias(L));
 yield'Levantando as casas'; yield*E('casas',casas(L));yield*E('mapa',mapaBase(L));yield;
 if(bo){tenta('marcos',marcos);tenta('campo',()=>{const x=wx(398),z=wz(643);obra(x,z,campoMenini);campoLonge(x,z)});tenta('trilha',trilha);tenta('escola',montaEscola);tenta('menini',menini);tenta('escadoes',escadoes);tenta('laje do trailer',lajeNegocios)}
 tenta('obras do bairro',()=>obrasBairro(L));if(!bo){yield*E('postos',montaPostos(L));tenta('zebras',()=>zebras(L))}yield'Subindo os muros';if(bo){tenta('muros da rua',murosReais);yield;tenta('margens',margens);yield}yield*E('muros',muros(L));yield*E('postes',mobiliario(L));if(bo){tenta('luzes',()=>{if(CLIMA.luz>.01||CLIMA.molha)FILA_M=1;montaLuzes()});postos()}yield*E('sombra dos cantos',oclusao(L));
 yield'Plantando a mata';yield*E('mata',vegetacao(L));if(!bo||FILA_M){yield'Acendendo os postes';yield*E('luz dos postes',mapaPostes(L))}yield*E('objetos',objetos(L));if(!bo&&TX.miu)yield*E('miudezas',decalques(L));
 yield'Desenhando o horizonte';yield*E('horizonte',montaLonge(L));yield*E('letreiros',montaLetreiros(L));yield;if(!bo)yield*E('carros parados',montaVagas(BMIN,L))}
/* o bairro ficou pronto: entra no mundo de uma vez */
function chegaLote(L){for(const[a,b,c,d]of L.rq)for(let j=b;j<d;j++)for(let i=a;i<c;i++)QPRONTA[i+j*64]=1;for(const m of L.malhas)m.isMesh?m.visible=true:m.isVisible=true;L.vis=1;L.ok=1;trocaSome.n=trocaChao.n=-1;L.d=null;NUC=null;SORT=null;popula.v=null;refazSujas();morros();if(L.z!=='bo'){tenta('luzes',montaLuzes);DIARIO.etapa('chegou '+L.n+' maior espera '+cidadeTick.pior.toFixed(0)+' ms')}sujaRua=1;if(SB.bairro)SB.bairro.suja=1;tuX=1e9;aX=1e9}
/* na abertura corre de uma vez, só parando para o texto da tela andar */
async function correLote(L,passo){const g=abreLote(L);let t=performance.now();for(;;){const r=g.next();if(r.done)break;if(typeof r.value==='string')await passo(r.value);else if(performance.now()-t>60)await folga(3);else continue;t=performance.now()}chegaLote(L);for(const _ of refazChao(L));}
let GER=null,FILA_L=[],vindo=0,LONGE_L=LEVE?700:1400;/* o que está longe chega sem pressa, e só com o aparelho frio */const PERTO_L=LEVE?420:1400,podeLote=d=>d<PERTO_L||d<LONGE_L&&RIT.quente<1&&EST==='jogo';
function cidadeComeca(){if(cidadeTick.on)return;cidadeTick.on=1;FILA_L=Object.values(LOTES).filter(L=>!L.ok&&L.arq)}
let GERC=null;
function cidadeTick(){if(!cidadeTick.on)return;if(GERC){const t=performance.now();do{if(GERC.next().done){GERC=null;break}}while(performance.now()-t<3);return}if(!GER){if(vindo||!FILA_L.length)return;FILA_L.sort((a,b)=>loteA(a,J.x,J.z)-loteA(b,J.x,J.z));if(!podeLote(loteA(FILA_L[0],J.x,J.z)))return;const L=FILA_L.shift();if(!L.arq)return;vindo=1;carregaBin(L.arq).then(b=>{L.d=b.d[0];L.arv=b;L.vis=0;L.prog=0;cidadeTick.pior=0;GER=abreLote(L);GER.L=L}).catch(e=>{DIARIO.erro('bairro '+L.z+': '+e.message);if((L.falha=(L.falha||0)+1)<4)setTimeout(()=>FILA_L.push(L),4000*L.falha)}).then(()=>{vindo=0});return}
 /* perto da divisa a montagem tem pressa */
 const L=GER.L,dl=loteA(L,J.x,J.z),ms=dl<140?9:EST==='menu'?8:dl<PERTO_L&&RIT.quente<2?5.5:3,t0=performance.now(),Y=SALA_Y;SALA_Y=null;let ant=t0;
 try{do{const r=GER.next(),t=performance.now();cidadeTick.pior=max(cidadeTick.pior,t-ant);ant=t;if(r.done){SALA_Y=Y;chegaLote(L);GER=null;GERC=refazChao(L);break}if(typeof r.value==='string')L.prog++}while(performance.now()-t0<ms)}catch(e){DIARIO.erro('montando '+L.z+': '+e.message+' '+(e.stack||'').slice(0,240));FALHAS.push('bairro '+L.z);GER=null}finally{SALA_Y=Y}}
cidadeTick.pior=0;
/* nome do bairro ao entrar nele, e o aviso de quem chega na beira do mapa */
/* em que bairro fica um ponto: primeiro as divisas de verdade, depois o pedaço da cidade */
const bairroEm=(x,z)=>{const d=donoDe(x,z);if(!d)return'';const u=x/K+675,v=z/K+440;for(const[n,l]of CID.nomes||[])if(dentro(l,u,v))return n;return Object.values(LOTES).find(L=>L.i===d)?.n||''};
let bairroT=0,bairroAt='Borboleta';function bairroTick(dt){if((bairroT-=dt)>0||jog.morto)return;bairroT=.4;const o=jog.carro||J,d=bairroEm(o.x,o.z);if(d&&d!==bairroAt){if(bairroTick.v===d){bairroAt=d;if(!MISSAO&&jog.proc<1)aviso(d,'',2.2)}bairroTick.v=d}else bairroTick.v=0;
 let k=null;for(const[a,b]of[[9,0],[-9,0],[0,9],[0,-9]])if(!pronto(o.x+a,o.z+b)){k=donoDe(o.x+a,o.z+b);break}if(k===null){bairroTick.b=0;return}if(bairroTick.b!==k+1||k){if(k){const L=Object.values(LOTES).find(L=>L.i===k);cidadeComeca();aviso(L.n,L.falha>3?'Sem internet para abrir este bairro':'A rua está abrindo: '+min(99,round((GER?.L===L?L.prog||0:0)/9*100))+'%',.9)}else aviso('Fim do mapa por aqui','Dê meia-volta',1.8);bairroTick.b=k+1}}
/* no celular: traça o caminho até outro bairro */
globalThis.celBairros=()=>{const l=Object.values(LOTES).filter(L=>L.i!==donoDe(J.x,J.z)&&L.ir);return l.length?[{n:'Bairros',d:'Trace o caminho para dirigir até lá',p:'Ver',f(){painel({t:'Bairros',s:'Siga a linha amarela no mapinha',itens:()=>[{n:'‹ Voltar',p:'',f(){painelFecha();celular();return'fica'}},...l.map(L=>({n:L.n,d:andaAte(...L.ir)+' m em linha reta',p:'Ir',f(){rumo(L.n,...L.ir);return'fica'}}))]});return'fica'}}]:[]};
