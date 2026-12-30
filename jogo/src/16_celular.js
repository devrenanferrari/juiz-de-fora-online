/* ================= CELULAR =================
   Um lugar só para achar tudo: trabalho, casa à venda, comércio por tipo. Tocar num lugar traça o caminho no mapinha. */
let GPS=null;
const andaAte=(x,z)=>round(hypot(x-J.x,z-J.z)/10)*10,rumo=(n,x,z)=>{GPS={n,x,z};rotaT=0;painelFecha();aviso(n,'Siga a linha amarela no mapinha · '+andaAte(x,z)+' m',2.4);ui('ok')};
function gpsTick(){if(GPS&&hypot(GPS.x-J.x,GPS.z-J.z)<(jog.carro?12:5)){ui('marco');aviso(GPS.n,'Você chegou',1.6);GPS=null;rotaT=0}}
const TIPOS_C=[['Mercado','mercado'],['Padaria e confeitaria','pao'],['Lanchonete','lanche'],['Pizzaria','pizza'],['Bar','bar'],['Açougue','carne'],['Farmácia','saude'],['Roupas','roupa'],['Salão','salao'],['Academia','academia'],['Oficina','oficina'],['Informática (TV, som, computador)','info'],['Marcenaria (móveis)','marcenaria'],['Construção (tinta, luminária)','loja'],['Plantas e ração','agro'],['Vídeo locadora','locadora']];
function celular(){if(SALA.vai||jog.morto)return;if(PAINEL.on){painelFecha();return}ui('abre');
 const volta={n:'‹ Voltar',d:'',p:'',f(){painel(ini);return'fica'}},ini={t:'Celular',s:relogio()+' · '+nomeHora(RELO.h)+' · '+reais(jog.grana),itens:()=>[
  ...(globalThis.celOnline?.()||[]),
  {n:'Trabalhos',d:'Ganhe dinheiro de forma honesta',p:'Ver',f(){painel(trab);return'fica'}},
  ...(globalThis.celNegocio?.()||[]),
  {n:'Imóveis',d:SALVO.casa?'Você mora em: '+minhaCasa().n:'Compre sua primeira casa',p:'Ver',f(){painel(imo);return'fica'}},
  ...(globalThis.celBairros?.()||[]),
  ...(globalThis.celRadio?.()||[]),
  {n:'Comércios',d:'Ache o mais perto de cada tipo',p:'Ver',f(){painel(com);return'fica'}},
  GPS&&{n:'Parar o caminho',d:'Agora: '+GPS.n,p:'Parar',f(){GPS=null;rotaT=0}}]},
 trab={t:'Trabalhos',s:'Dinheiro limpo',itens:()=>[volta,...(globalThis.celTrabalho?.()||[]),(()=>{let b=null,m=1e9;for(const q of COMERCIO){const s=q.casa?.biz?.pos;if(!s||!EMP_R[q[3]]||!horaLoja(q[3]))continue;const d=hypot(s[0]-J.x,s[2]-J.z);if(d<m){m=d;b=q}}return b&&{n:'Balconista',d:'Vaga mais perto: '+b[0]+', '+andaAte(b.casa.biz.pos[0],b.casa.biz.pos[2])+' m. Fale no caixa',p:'Ir',f(){rumo(b[0],b.casa.biz.pos[0],b.casa.biz.pos[2]);return'fica'}}})(),{n:'Bico de entrega',d:'Três entregas contra o relógio',p:'Ir',f(){const p=pontos.find(p=>p.d===BICO);if(p)rumo('Bico de entrega',p.x,p.z);return'fica'}}]},
 imo={t:'Imóveis',s:'Vendendo a atual, você recebe 70%',itens:()=>[volta,...IMOVEIS.filter(i=>i.pos).map(i=>({n:i.n,d:(SALVO.casa?.id===i.id?'Sua casa · ':'')+(i.rua?i.rua+' · ':'')+andaAte(...i.pos)+' m',p:SALVO.casa?.id===i.id?'Ir':reais(i.p),dest:SALVO.casa?.id===i.id,f(){rumo(i.n,...i.pos);return'fica'},livre:1}))]},
 com={t:'Comércios',s:'O mais perto de você',itens:()=>[volta,...TIPOS_C.map(([n,r])=>{let b=null,m=1e9;for(const q of COMERCIO){const s=q.casa?.biz?.pos;if(!s||q[3]!==r)continue;const d=hypot(s[0]-J.x,s[2]-J.z);if(d<m){m=d;b=q}}return b&&{n,d:b[0]+' · '+andaAte(b.casa.biz.pos[0],b.casa.biz.pos[2])+' m'+(horaLoja(r)?'':' · fechado agora'),p:'Ir',f(){rumo(b[0],b.casa.biz.pos[0],b.casa.biz.pos[2]);return'fica'}}})]};
 painel(ini)}
