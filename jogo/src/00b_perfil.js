/* ================= CONTA: ANTES DE TUDO =================
   O mesmo jogo roda em dois lugares: como página solta, sem servidor, e no site com contas e modo online. Aqui fica só o que precisa acontecer
   antes de o progresso ser lido: no site, com a conta aberta, vale o mais novo entre o que está no aparelho e o que está guardado nela. */
const SITE=!!window.__SITE,SALVO_K='borboleta-3',DONO_K='borboleta-dono';let CONTA=null,DONO=null,EU_TARDE=null,GENTE_ON=0;
try{DONO=JSON.parse(localStorage.getItem(DONO_K)||'null')}catch(e){}
const poeDono=o=>{DONO=o;try{o?localStorage.setItem(DONO_K,JSON.stringify(o)):localStorage.removeItem(DONO_K)}catch(e){}};
/* devolve o progresso que entra no lugar do que está no aparelho, ou null para ficar com o do aparelho */
function casaPerfil(c,p){const meu=DONO&&DONO.n===c.nome;
 if(!p){if(DONO&&!meu){poeDono({n:c.nome,v:0,s:0,t:0});return{}}poeDono({n:c.nome,v:0,s:1,t:Date.now()});return null}
 /* este aparelho mandou e não ficou sabendo que chegou */if(meu&&DONO.s&&DONO.k&&p.dados&&p.dados.k===DONO.k){poeDono({n:c.nome,v:p.v,s:0,t:p.quando});return null}
 if(meu&&DONO.s&&(DONO.v===p.v||DONO.t>p.quando)){DONO.v=p.v;poeDono(DONO);return null}
 if(meu&&!DONO.s&&DONO.v===p.v)return null;
 poeDono({n:c.nome,v:p.v,s:0,t:p.quando});return p.dados&&p.dados.salvo||{}}
if(SITE){const r=await Promise.race([window.__EU,new Promise(r=>setTimeout(()=>r('tarde'),3500))]);if(r==='tarde')EU_TARDE=window.__EU;else if(r){GENTE_ON=r.online||0;if(r.conta){CONTA=r.conta;const n=casaPerfil(r.conta,r.perfil);if(n)try{localStorage.setItem(SALVO_K,JSON.stringify(n))}catch(e){}}}}
