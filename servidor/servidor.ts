/* Servidor do jogo: arquivos, contas, progresso salvo e salas online.
   Um processo só, sem dependências: Bun, SQLite no volume e WebSocket. */
import { Database } from 'bun:sqlite';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Salas, type Dado } from './salas';
import { apelidoOk, chaveDe, senhaOk } from './nomes';

const PORTA = +(process.env.PORT || 3000), LOCAL = process.env.LOCAL === '1';
const PUBLICO = resolve(process.env.PUBLICO || join(import.meta.dir, '..', 'publico'));
const DADOS = resolve(process.env.DADOS || process.env.RAILWAY_VOLUME_MOUNT_PATH || join(import.meta.dir, '..', 'dados'));
const log = (ev: string, o: Record<string, unknown> = {}) => console.log(JSON.stringify({ ev, ...o }));
const VERSAO_GIT = (process.env.VERSAO_GIT || process.env.RAILWAY_GIT_COMMIT_SHA || '').slice(0, 7);
const agora = () => Date.now(), LIM_CONTAS = +(process.env.LIM_CONTAS || 20);

/* ---------- banco ---------- */
mkdirSync(DADOS, { recursive: true });
const db = new Database(join(DADOS, 'jogo.db'), { create: true, strict: true });
db.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA foreign_keys=ON;PRAGMA busy_timeout=4000;PRAGMA cache_size=-4000;');
db.exec(`
CREATE TABLE IF NOT EXISTS conta(id INTEGER PRIMARY KEY, nome TEXT NOT NULL, chave TEXT NOT NULL UNIQUE, senha TEXT NOT NULL, recupera TEXT NOT NULL,
  criada INTEGER NOT NULL, vista INTEGER NOT NULL, abates INTEGER NOT NULL DEFAULT 0, mortes INTEGER NOT NULL DEFAULT 0, tempo INTEGER NOT NULL DEFAULT 0, barrada INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessao(h TEXT PRIMARY KEY, conta INTEGER NOT NULL REFERENCES conta(id) ON DELETE CASCADE, criada INTEGER NOT NULL, vence INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessao_conta ON sessao(conta);
CREATE TABLE IF NOT EXISTS perfil(conta INTEGER PRIMARY KEY REFERENCES conta(id) ON DELETE CASCADE, v INTEGER NOT NULL, quando INTEGER NOT NULL, dados TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS denuncia(id INTEGER PRIMARY KEY, de INTEGER, alvo INTEGER, motivo INTEGER, quando INTEGER NOT NULL);
`);
type Conta = { id: number; nome: string; chave: string; senha: string; recupera: string; criada: number; vista: number; abates: number; mortes: number; tempo: number; barrada: number };
const Q = {
  porChave: db.query<Conta, [string]>('SELECT * FROM conta WHERE chave=?'),
  porId: db.query<Conta, [number]>('SELECT * FROM conta WHERE id=?'),
  nova: db.query<{ id: number }, [string, string, string, string, number, number]>('INSERT INTO conta(nome,chave,senha,recupera,criada,vista) VALUES(?,?,?,?,?,?) RETURNING id'),
  vista: db.query('UPDATE conta SET vista=? WHERE id=?'),
  senha: db.query('UPDATE conta SET senha=?, recupera=? WHERE id=?'),
  apaga: db.query('DELETE FROM conta WHERE id=?'),
  placar: db.query('UPDATE conta SET abates=abates+?, mortes=mortes+?, tempo=tempo+? WHERE id=?'),
  sessao: db.query<{ conta: number; vence: number }, [string]>('SELECT conta,vence FROM sessao WHERE h=?'),
  abreS: db.query('INSERT INTO sessao(h,conta,criada,vence) VALUES(?,?,?,?)'),
  estica: db.query('UPDATE sessao SET vence=? WHERE h=?'),
  fechaS: db.query('DELETE FROM sessao WHERE h=?'),
  fechaT: db.query('DELETE FROM sessao WHERE conta=?'),
  velhas: db.query('DELETE FROM sessao WHERE vence<?'),
  perfil: db.query<{ v: number; quando: number; dados: string }, [number]>('SELECT v,quando,dados FROM perfil WHERE conta=?'),
  salva: db.query('INSERT INTO perfil(conta,v,quando,dados) VALUES(?,?,?,?) ON CONFLICT(conta) DO UPDATE SET v=excluded.v, quando=excluded.quando, dados=excluded.dados'),
  denuncia: db.query('INSERT INTO denuncia(de,alvo,motivo,quando) VALUES(?,?,?,?)'),
};

/* ---------- senha e sessão ---------- */
const ARGON = { algorithm: 'argon2id' as const, memoryCost: 19456, timeCost: 2 };
/* cada conta de senha usa 19 MB por um instante: no máximo duas de cada vez */
let contas = 0; const espera: (() => void)[] = [];
async function naVez<T>(f: () => Promise<T>): Promise<T> {
  if (contas >= 2) await new Promise<void>(r => espera.push(r));
  contas++;
  try { return await f(); } finally { contas--; espera.shift()?.(); }
}
const embaralha = (s: string) => naVez(() => Bun.password.hash(s, ARGON));
const confere = (s: string, h: string) => naVez(() => Bun.password.verify(s, h).catch(() => false));
const FALSA = await Bun.password.hash(randomBytes(12).toString('hex'), ARGON);
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const DIA = 864e5, DURA = 180 * DIA, NOME_C = LOCAL ? 'jf' : '__Host-jf';
const biscoito = (v: string, s: number) => `${NOME_C}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${s}${LOCAL ? '' : '; Secure'}`;
const lePapel = (r: Request) => { for (const p of (r.headers.get('cookie') || '').split(';')) { const i = p.indexOf('='); if (i > 0 && p.slice(0, i).trim() === NOME_C) return p.slice(i + 1).trim(); } return ''; };
function quem(r: Request): { c: Conta; h: string } | null {
  const t = lePapel(r); if (!/^[\w-]{43}$/.test(t)) return null;
  const h = sha(t), s = Q.sessao.get(h), n = agora(); if (!s || s.vence < n) return null;
  if (s.vence < n + DURA - DIA) Q.estica.run(n + DURA, h);
  const c = Q.porId.get(s.conta); return c && !c.barrada ? { c, h } : null;
}
function abreSessao(id: number) { const t = randomBytes(32).toString('base64url'), n = agora(); Q.abreS.run(sha(t), id, n, n + DURA); return biscoito(t, DURA / 1e3); }
/* código para trocar a senha esquecida: 12 letras e números sem os que se confundem */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function novoCodigo() { let s = ''; while (s.length < 12) { const b = randomBytes(1)[0]!; if (b < 248) s += LETRAS[b % 31]; } return s.replace(/(.{4})(.{4})(.{4})/, '$1-$2-$3'); }
const limpaCod = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- limites por endereço ---------- */
const BALDES = new Map<string, { n: number; t: number }>();
function passa(ch: string, max: number, seg: number) {
  const n = agora(), b = BALDES.get(ch) || { n: max, t: n };
  b.n = Math.min(max, b.n + (n - b.t) / 1e3 * max / seg); b.t = n; BALDES.set(ch, b);
  if (b.n < 1) return false; b.n--; return true;
}
setInterval(() => { const n = agora(); for (const [k, b] of BALDES) if (n - b.t > 36e5) BALDES.delete(k); Q.velhas.run(n); }, 6e5).unref();

/* ---------- arquivos ---------- */
const TIPO: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', bin: 'application/octet-stream', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8', ico: 'image/x-icon' };
type Arq = { p: string; tipo: string; tam: number; br: number; et: string; fixo: boolean };
let ARQ = new Map<string, Arq>();
function varre(M: Map<string, Arq>, dir: string, base = '') {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name), u = base + '/' + e.name;
    if (e.isDirectory()) { varre(M, p, u); continue; }
    if (/\.(br|meio)$/.test(e.name) || e.name.startsWith('.')) continue;
    const s = statSync(p), b = p + '.br', br = existsSync(b) ? statSync(b).size : 0, fixo = /^\/(g|lib)\//.test(u);
    M.set(u, { p, tipo: TIPO[e.name.split('.').pop()!] || 'application/octet-stream', tam: s.size, br, et: '', fixo });
  }
}
/* também é chamada depois que a compressão termina, para passar a entregar os arquivos menores */
export async function varreDeNovo() {
  const M = new Map<string, Arq>(); if (existsSync(PUBLICO)) varre(M, PUBLICO);
  for (const [u, a] of M) a.et = '"' + (a.fixo ? sha(u + a.tam) : createHash('sha256').update(await Bun.file(a.p).bytes()).digest('hex')).slice(0, 20) + '"';
  ARQ = M;
}
await varreDeNovo();
const SEGURO: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex, nofollow',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  ...(LOCAL ? {} : { 'Strict-Transport-Security': 'max-age=31536000' }),
};
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob: ws: wss:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
function arquivo(r: Request, u: string) {
  const a = ARQ.get(u); if (!a) return null;
  const h: Record<string, string> = { ...SEGURO, 'Content-Type': a.tipo, ETag: a.et, /* a página nunca fica guardada no caminho, só os arquivos que mudam de nome */ 'Cache-Control': a.fixo ? 'public, max-age=31536000, immutable' : 'private, no-cache' };
  if (a.tipo.startsWith('text/html')) h['Content-Security-Policy'] = CSP;
  if (a.br) h.Vary = 'Accept-Encoding';
  if (r.headers.get('if-none-match') === a.et) return new Response(null, { status: 304, headers: h });
  const br = a.br && /\bbr\b/.test(r.headers.get('accept-encoding') || '');
  if (br) h['Content-Encoding'] = 'br';
  h['Content-Length'] = String(br ? a.br : a.tam);
  return new Response(r.method === 'HEAD' ? null : Bun.file(br ? a.p + '.br' : a.p), { headers: h });
}

/* ---------- respostas ---------- */
const J = (o: unknown, status = 200, h: Record<string, string> = {}) => new Response(JSON.stringify(o), { status, headers: { ...SEGURO, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });
const nao = (erro: string, status = 400) => J({ erro }, status);
async function corpo(r: Request): Promise<any> { const t = await r.text(); if (t.length > 98304) throw 0; const o = JSON.parse(t); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; return o; }
const ficha = (c: Conta) => ({ nome: c.nome, desde: c.criada, abates: c.abates, mortes: c.mortes, tempo: c.tempo });
const doPerfil = (id: number) => { const p = Q.perfil.get(id); return p ? { v: p.v, quando: p.quando, dados: JSON.parse(p.dados) } : null; };

/* ---------- salas ---------- */
const salas = new Salas({
  placar(conta, ab, mo, tempo) { try { Q.placar.run(ab, mo, tempo, conta); } catch (e) { log('erro', { onde: 'placar', m: String(e) }); } },
  denuncia(de, alvo, motivo) { Q.denuncia.run(de, alvo, motivo, agora()); log('denuncia', { de, alvo, motivo }); },
  log,
});

/* ---------- rotas ---------- */
async function api(r: Request, u: URL, ip: string): Promise<Response> {
  const p = u.pathname, m = r.method, muda = m !== 'GET' && m !== 'HEAD';
  if (muda) { /* só o próprio site pode mandar alterações */
    const o = r.headers.get('origin'), s = r.headers.get('sec-fetch-site'), host = r.headers.get('x-forwarded-host') || r.headers.get('host');
    let ok = s === 'same-origin'; if (o) try { ok = new URL(o).host === host; } catch { ok = false; }
    if (!ok) return nao('Pedido de outro site', 403);
  }
  if (!passa('g' + ip, 240, 60)) return nao('Muitos pedidos. Espere um pouco', 429);
  if (p === '/api/online' && m === 'GET') return J(salas.resumo());
  if (p === '/api/eu' && m === 'GET') { const q = quem(r); if (!q) return J({ conta: null, online: salas.resumo().n }); Q.vista.run(agora(), q.c.id); return J({ conta: ficha(q.c), perfil: doPerfil(q.c.id), online: salas.resumo().n }); }
  if (p === '/api/conta' && m === 'POST') {
    const b = await corpo(r), nome = String(b.nome || '').trim(), senha = String(b.senha || '');
    const e = apelidoOk(nome) || senhaOk(senha, nome); if (e) return nao(e);
    if (b.adulto !== true) return nao('Confirme que você tem 18 anos ou mais');
    if (Q.porChave.get(chaveDe(nome))) return nao('Esse apelido já tem dono. Tente outro', 409);
    /* no 4G muita gente divide o mesmo endereço, então o limite por endereço é folgado e o apertado é por conta */
    if (!passa('c' + ip, LIM_CONTAS, 3600)) return nao('Muitas contas criadas daqui. Tente mais tarde', 429);
    const cod = novoCodigo(), [h, hc] = [await embaralha(senha), await embaralha(limpaCod(cod))], n = agora(); let id: number;
    try { id = Q.nova.get(nome, chaveDe(nome), h, hc, n, n)!.id; } catch { return nao('Esse apelido já tem dono. Tente outro', 409); }
    log('conta', { id }); return J({ conta: ficha(Q.porId.get(id)!), codigo: cod, perfil: null }, 201, { 'Set-Cookie': abreSessao(id) });
  }
  if (p === '/api/entrar' && m === 'POST') {
    const b = await corpo(r), nome = String(b.nome || '').trim().slice(0, 40), senha = String(b.senha || '').slice(0, 200), k = chaveDe(nome);
    if (!passa('e' + ip, 60, 600) || !passa('n' + k, 8, 600)) return nao('Muitas tentativas. Espere alguns minutos', 429);
    const c = Q.porChave.get(k), ok = await confere(senha, c ? c.senha : FALSA);
    if (!c || !ok) return nao('Apelido ou senha não conferem', 401);
    if (c.barrada) return nao('Esta conta está suspensa', 403);
    Q.vista.run(agora(), c.id); return J({ conta: ficha(c), perfil: doPerfil(c.id) }, 200, { 'Set-Cookie': abreSessao(c.id) });
  }
  if (p === '/api/recuperar' && m === 'POST') {
    const b = await corpo(r), nome = String(b.nome || '').trim().slice(0, 40), cod = limpaCod(String(b.codigo || '').slice(0, 40)), senha = String(b.senha || ''), k = chaveDe(nome);
    if (!passa('r' + ip, 30, 3600) || !passa('q' + k, 6, 3600)) return nao('Muitas tentativas. Tente mais tarde', 429);
    const e = senhaOk(senha, nome); if (e) return nao(e);
    const c = Q.porChave.get(k), ok = await confere(cod, c ? c.recupera : FALSA);
    if (!c || !ok) return nao('Apelido ou código não conferem', 401);
    if (c.barrada) return nao('Esta conta está suspensa', 403);
    const novo = novoCodigo(), h = await embaralha(senha), hc = await embaralha(limpaCod(novo));
    Q.senha.run(h, hc, c.id); Q.fechaT.run(c.id); salas.derruba(c.id);
    return J({ conta: ficha(c), codigo: novo, perfil: doPerfil(c.id) }, 200, { 'Set-Cookie': abreSessao(c.id) });
  }
  const q = quem(r); if (!q) return nao('Entre na sua conta', 401);
  if (p === '/api/sair' && m === 'POST') { Q.fechaS.run(q.h); return J({ ok: 1 }, 200, { 'Set-Cookie': biscoito('', 0) }); }
  if (p === '/api/perfil' && m === 'GET') return J({ perfil: doPerfil(q.c.id) });
  if (p === '/api/perfil' && (m === 'PUT' || m === 'POST')) {
    if (!passa('p' + q.c.id, 40, 60)) return nao('Salvando rápido demais', 429);
    const b = await corpo(r); if (!b.dados || typeof b.dados !== 'object' || Array.isArray(b.dados)) return nao('Progresso inválido');
    const t = JSON.stringify(b.dados); if (t.length > 65536) return nao('Progresso grande demais', 413);
    const a = Q.perfil.get(q.c.id), v = a ? a.v : 0; if (!b.forca && (+b.base || 0) !== v) return J({ erro: 'outro', perfil: doPerfil(q.c.id) }, 409);
    const n = agora(); Q.salva.run(q.c.id, v + 1, n, t); return J({ v: v + 1, quando: n });
  }
  if (p === '/api/senha' && m === 'POST') {
    const b = await corpo(r); if (!passa('s' + q.c.id, 6, 600)) return nao('Muitas tentativas. Espere alguns minutos', 429);
    if (!await confere(String(b.atual || '').slice(0, 200), q.c.senha)) return nao('A senha atual não confere', 401);
    const e = senhaOk(String(b.senha || ''), q.c.nome); if (e) return nao(e);
    const cod = novoCodigo(); Q.senha.run(await embaralha(String(b.senha)), await embaralha(limpaCod(cod)), q.c.id); Q.fechaT.run(q.c.id);
    return J({ ok: 1, codigo: cod }, 200, { 'Set-Cookie': abreSessao(q.c.id) });
  }
  if (p === '/api/apagar' && m === 'POST') {
    const b = await corpo(r); if (!passa('s' + q.c.id, 6, 600)) return nao('Muitas tentativas. Espere alguns minutos', 429);
    if (!await confere(String(b.senha || '').slice(0, 200), q.c.senha)) return nao('A senha não confere', 401);
    salas.derruba(q.c.id); Q.apaga.run(q.c.id); log('apagou', { id: q.c.id }); return J({ ok: 1 }, 200, { 'Set-Cookie': biscoito('', 0) });
  }
  return nao('Não existe', 404);
}

const ipDe = (r: Request, s: any) => (!LOCAL && r.headers.get('x-real-ip')) || s.requestIP(r)?.address || '?';
const srv = Bun.serve<Dado>({
  port: PORTA, hostname: '0.0.0.0', maxRequestBodySize: 131072, idleTimeout: 60, development: false,
  async fetch(r, s) {
    const u = new URL(r.url); let p = u.pathname;
    try {
      if (p === '/saude') return new Response('ok ' + VERSAO_GIT, { headers: { 'Cache-Control': 'no-store' } });
      if (p === '/ws') {
        const o = r.headers.get('origin'), host = r.headers.get('x-forwarded-host') || r.headers.get('host'); let ok = false; try { ok = !!o && new URL(o).host === host; } catch { }
        if (!ok) return nao('Pedido de outro site', 403);
        if (!passa('w' + ipDe(r, s), 40, 60)) return nao('Muitos pedidos', 429);
        const q = quem(r); if (!q) return nao('Entre na sua conta', 401);
        if (s.upgrade(r, { data: { conta: q.c.id, nome: q.c.nome, abates: q.c.abates, mortes: q.c.mortes, j: null } })) return undefined as any;
        return nao('Esperava uma conexão ao vivo', 426);
      }
      if (p === '/api/diario' && r.method === 'POST') { /* diário de abertura: diz em que etapa o jogo travou em cada aparelho, sem conta nem nome */
        if (!passa('d' + ipDe(r, s), 40, 3600)) return nao('Muitos pedidos', 429);
        const t = await r.text(); if (t.length < 12000) try { const o = JSON.parse(t); console.log(JSON.stringify({ ev: 'diario', id: String(o.id || '').slice(0, 24), d: o.d }).slice(0, 12000)); } catch { }
        return new Response(null, { status: 204, headers: SEGURO });
      }
      if (p.startsWith('/api/')) return await api(r, u, ipDe(r, s));
      if (r.method !== 'GET' && r.method !== 'HEAD') return nao('Não existe', 404);
      if (p === '/' || p === '/sala' || p.startsWith('/sala/')) p = '/index.html';
      return arquivo(r, p) || new Response('Não encontrado', { status: 404, headers: { ...SEGURO, 'Content-Type': 'text/plain; charset=utf-8' } });
    } catch (e) {
      if (e === 0 || e instanceof SyntaxError) return nao('Pedido inválido');
      log('erro', { p, m: String((e as any)?.stack || e).slice(0, 800) }); return nao('Deu erro no servidor. Tente de novo', 500);
    }
  },
  websocket: {
    idleTimeout: 60, maxPayloadLength: 4096, backpressureLimit: 262144, closeOnBackpressureLimit: true, perMessageDeflate: false, sendPings: true,
    open(ws) { salas.abre(ws); }, message(ws, m) { salas.fala(ws, m); }, close(ws) { salas.fecha(ws); },
  },
});
log('no ar', { versao: VERSAO_GIT, porta: srv.port, arquivos: ARQ.size, dados: DADOS });
let saindo = 0;
for (const s of ['SIGTERM', 'SIGINT'] as const) process.on(s, () => { if (saindo++) return; log('desligando'); salas.encerra(); setTimeout(() => { srv.stop(true); try { db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); db.close(); } catch { } process.exit(0); }, 400); });
