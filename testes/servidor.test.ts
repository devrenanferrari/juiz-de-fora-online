/* bun test: sobe o servidor de verdade em uma pasta temporária e conversa com ele como o jogo faria */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const PORTA = 3987, U = 'http://localhost:' + PORTA, dir = mkdtempSync(join(tmpdir(), 'jf-')), pub = join(dir, 'publico'); let proc: any;
mkdirSync(join(pub, 'g'), { recursive: true }); writeFileSync(join(pub, 'index.html'), '<!DOCTYPE html><title>x</title>'); writeFileSync(join(pub, 'g', 'a.json'), '{"a":1}'.padEnd(4000)); writeFileSync(join(pub, 'g', 'a.json.br'), 'zz');
const sobe = async () => { proc = Bun.spawn(['bun', join(import.meta.dir, '..', 'servidor', 'servidor.ts')], { env: { ...process.env, PORT: String(PORTA), LOCAL: '1', LIM_CONTAS: '500', DADOS: join(dir, 'dados'), PUBLICO: pub }, stdout: 'pipe', stderr: 'inherit' }); for (let i = 0; i < 80; i++) { try { if ((await fetch(U + '/saude')).ok) return; } catch { } await Bun.sleep(50); } throw 'não subiu'; };
beforeAll(sobe); afterAll(() => proc.kill());
class C { ck = ''; nome = ''; cod = ''; id = 0; ws!: WebSocket; r: any[] = []; b: Uint8Array[] = [];
  async p(m: string, c: string, o?: any, h: any = {}) { const r = await fetch(U + c, { method: m, headers: { Origin: U, ...(this.ck ? { Cookie: this.ck } : {}), ...(o ? { 'Content-Type': 'application/json' } : {}), ...h }, body: o ? JSON.stringify(o) : undefined }); const s = r.headers.get('set-cookie'); if (s) this.ck = s.split(';')[0]!; const t = await r.text(); return { s: r.status, j: t ? JSON.parse(t) : null, h: r.headers }; }
  async nova(nome: string) { this.nome = nome; const r = await this.p('POST', '/api/conta', { nome, senha: 'abacaxi-77', adulto: true }); expect(r.s).toBe(201); this.cod = r.j.codigo; return r; }
  async liga(sala: string, x = {}) { this.r = []; this.b = []; this.ws = new WebSocket(U.replace('http', 'ws') + '/ws', { headers: { Origin: U, Cookie: this.ck } } as any); this.ws.binaryType = 'arraybuffer'; this.ws.onmessage = e => typeof e.data === 'string' ? this.r.push(JSON.parse(e.data)) : this.b.push(new Uint8Array(e.data as ArrayBuffer)); await new Promise((f, g) => { this.ws.onopen = f; this.ws.onerror = g; }); this.ws.send(JSON.stringify({ k: 'entra', v: 1, sala, ap: { av: 'Male_Adult_06', ca: 'Camisa azul', cb: 1 }, ...x })); return this.ate('bem', 'nao'); }
  async ate(...k: string[]) { for (let i = 0; i < 100; i++) { const n = this.r.findIndex(o => k.includes(o.k)); if (n >= 0) return this.r.splice(n, 1)[0]; await Bun.sleep(15); } return null; }
  est(x: number, z: number, o: any = {}) { const b = new Uint8Array(39), v = new DataView(b.buffer); b[0] = 1; v.setUint32(1, Date.now() % 4e9, true); v.setFloat32(5, x, true); v.setFloat32(9, 0, true); v.setFloat32(13, z, true); v.setUint8(28, 100); v.setUint8(29, o.f1 || 0); v.setUint8(30, o.f2 || 0); this.ws.send(b); }
  m(o: any) { this.ws.send(JSON.stringify(o)); } }

test('arquivos: comprimido, cache e cabeçalhos', async () => {
  const a = await fetch(U + '/g/a.json', { headers: { 'Accept-Encoding': 'br' }, decompress: false } as any); expect(a.headers.get('content-encoding')).toBe('br'); expect(a.headers.get('cache-control')).toContain('immutable'); await a.arrayBuffer();
  const i = await fetch(U + '/'); expect(i.headers.get('content-security-policy')).toContain("frame-ancestors 'none'"); expect(i.headers.get('cache-control')).toBe('private, no-cache'); const et = i.headers.get('etag')!; expect((await fetch(U + '/', { headers: { 'If-None-Match': et } })).status).toBe(304);
  expect((await fetch(U + '/sala/ABCDE')).status).toBe(200); expect((await fetch(U + '/../servidor/servidor.ts')).status).toBe(404); expect((await fetch(U + '/g/%2e%2e/index.html')).status).not.toBe(500); expect((await fetch(U + '/dados/jogo.db')).status).toBe(404);
});
test('conta: regras, login, sair, recuperar', async () => {
  const c = new C; for (const [n, s, e] of [['ab', 'abacaxi-77', 400], ['nome com espaço', 'abacaxi-77', 400], ['admin', 'abacaxi-77', 400], ['Puta', 'abacaxi-77', 400], ['Zeca', '123', 400], ['Zeca', '12345678', 400], ['<b>x</b>', 'abacaxi-77', 400]] as const) expect((await c.p('POST', '/api/conta', { nome: n, senha: s, adulto: true })).s).toBe(e);
  expect((await c.p('POST', '/api/conta', { nome: 'Zeca', senha: 'abacaxi-77' })).s).toBe(400);
  const r = await c.nova('Zé_JF'); expect(r.j.codigo).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/); expect(r.h.get('set-cookie')).toContain('HttpOnly'); expect((await c.p('GET', '/api/eu')).j.conta.nome).toBe('Zé_JF');
  expect((await new C().p('POST', '/api/conta', { nome: 'zejf', senha: 'abacaxi-77', adulto: true })).s).toBe(409);
  const d = new C; expect((await d.p('POST', '/api/entrar', { nome: 'ze_jf', senha: 'errada-errada' })).s).toBe(401); expect((await d.p('POST', '/api/entrar', { nome: 'ninguem', senha: 'errada-errada' })).s).toBe(401); expect((await d.p('POST', '/api/entrar', { nome: 'ZÉ_jf', senha: 'abacaxi-77' })).s).toBe(200);
  expect((await d.p('POST', '/api/sair')).s).toBe(200); expect((await d.p('GET', '/api/eu')).j.conta).toBe(null);
  const e = new C; expect((await e.p('POST', '/api/recuperar', { nome: 'ze_jf', codigo: 'AAAA-BBBB-CCCC', senha: 'laranja-88' })).s).toBe(401);
  const f = await e.p('POST', '/api/recuperar', { nome: 'ze_jf', codigo: r.j.codigo.toLowerCase().replace(/-/g, ' '), senha: 'laranja-88' }); expect(f.s).toBe(200); expect(f.j.codigo).not.toBe(r.j.codigo);
  expect((await c.p('GET', '/api/eu')).j.conta).toBe(null); /* as sessões antigas caíram */ expect((await e.p('GET', '/api/eu')).j.conta.nome).toBe('Zé_JF');
  expect((await new C().p('POST', '/api/entrar', { nome: 'ze_jf', senha: 'abacaxi-77' })).s).toBe(401);
});
test('outro site não consegue mandar nada', async () => {
  const c = new C; await c.nova('Origem'); expect((await c.p('POST', '/api/sair', undefined, { Origin: 'https://mau.exemplo' })).s).toBe(403); const r = await fetch(U + '/api/sair', { method: 'POST', headers: { Cookie: c.ck } }); expect(r.status).toBe(403);
  const w = await fetch(U + '/ws', { headers: { Origin: 'https://mau.exemplo', Cookie: c.ck, Upgrade: 'websocket', Connection: 'Upgrade' } }).catch(() => null); if (w) expect(w.status).toBe(403);
});
test('progresso: salva, conflito e tamanho', async () => {
  const c = new C; await c.nova('Salvador'); expect((await c.p('GET', '/api/eu')).j.perfil).toBe(null);
  const a = await c.p('PUT', '/api/perfil', { base: 0, dados: { salvo: { grana: 1250 } } }); expect(a.j.v).toBe(1); expect((await c.p('PUT', '/api/perfil', { base: 1, dados: { salvo: { grana: 1300 } } })).j.v).toBe(2);
  const x = await c.p('PUT', '/api/perfil', { base: 1, dados: { salvo: { grana: 5 } } }); expect(x.s).toBe(409); expect(x.j.perfil.dados.salvo.grana).toBe(1300); expect((await c.p('POST', '/api/perfil', { base: 1, forca: 1, dados: { salvo: { grana: 7 } } })).j.v).toBe(3);
  expect((await c.p('PUT', '/api/perfil', { base: 3, dados: { x: 'a'.repeat(70000) } })).s).toBe(413); expect((await c.p('PUT', '/api/perfil', { base: 3, dados: [1] })).s).toBe(400); expect((await new C().p('GET', '/api/perfil')).s).toBe(401);
});
test('apagar a conta some com tudo', async () => { const c = new C; await c.nova('Some'); await c.p('PUT', '/api/perfil', { base: 0, dados: { a: 1 } }); expect((await c.p('POST', '/api/apagar', { senha: 'nao-e-essa' })).s).toBe(401); expect((await c.p('POST', '/api/apagar', { senha: 'abacaxi-77' })).s).toBe(200); expect((await c.p('GET', '/api/eu')).j.conta).toBe(null); const d = new C; await d.nova('Some'); expect((await d.p('GET', '/api/eu')).j.perfil).toBe(null); });
test('sala: entra, vê, atira, morre e placar', async () => {
  const a = new C, b = new C; await a.nova('Atira'); await b.nova('Alvo'); const ba = await a.liga('aberta'), bb = await b.liga('aberta'); expect(ba.k).toBe('bem'); expect(bb.gente[0].n).toBe('Atira'); expect(bb.gente[0].ap.av).toBe('Male_Adult_06'); expect((await a.ate('chegou')).n).toBe('Alvo'); expect((await a.p('GET', '/api/online')).j.n).toBe(2);
  a.est(10, 10); b.est(14, 12); await Bun.sleep(200); expect(a.b.length).toBeGreaterThan(0); const q = a.b.at(-1)!; expect(q[0]).toBe(1); expect(q[1]).toBe(1); expect(q.length).toBe(42); const v = new DataView(q.buffer); expect(v.getUint16(2, true)).toBe(bb.id); expect(v.getFloat32(8, true)).toBe(14);
  /* recém-chegado está protegido */ a.m({ k: 'dano', p: bb.id, d: 30, a: 0 }); expect(await b.ate('dano')).toBe(null); await Bun.sleep(4800); a.est(10, 10); b.est(14, 12); await Bun.sleep(60); a.m({ k: 'dano', p: bb.id, d: 30, a: 0, c: 1 }); const d = await b.ate('dano'); expect(d.d).toBe(30); expect(d.de).toBe(ba.id);
  b.m({ k: 'morri', c: 1 }); const m = await a.ate('morte'); expect(m.p).toBe(bb.id); expect(m.de).toBe(ba.id); expect(m.ab).toBe(1); a.m({ k: 'dano', p: bb.id, d: 30, a: 0 }); await Bun.sleep(80); expect(b.r.some(o => o.k === 'dano')).toBe(false);
  const tiro = new Uint8Array(20); tiro[0] = 2; tiro[1] = 3; a.ws.send(tiro); await Bun.sleep(80); const t = b.b.find(x => x[0] === 2)!; expect(t.length).toBe(22); expect(t[1]! | t[2]! << 8).toBe(ba.id); expect(t[3]).toBe(3);
  a.m({ k: 'frase', i: 2 }); expect((await b.ate('frase')).i).toBe(2); a.ws.close(); expect((await b.ate('saiu')).id).toBe(ba.id); await Bun.sleep(60); expect((await a.p('GET', '/api/eu')).j.conta.abates).toBe(1); b.ws.close(); await Bun.sleep(60); expect((await b.p('GET', '/api/eu')).j.conta.mortes).toBe(1);
}, 15000);
test('sala fechada: código, longe não acerta, passivo, dono tira', async () => {
  const a = new C, b = new C; await a.nova('Dono'); await b.nova('Convidado'); const s = await a.liga('nova'); expect(s.sala).toMatch(/^[A-Z0-9]{5}$/); expect((await b.liga('ZZZZZ')).m).toContain('não encontrada'); const e = await b.liga(s.sala.toLowerCase()); expect(e.k).toBe('bem'); expect(e.sala).toBe(s.sala);
  await Bun.sleep(6200); a.est(0, 0); b.est(900, 0); await Bun.sleep(50); a.m({ k: 'dano', p: e.id, d: 30, a: 0 }); await Bun.sleep(100); expect(b.r.some(o => o.k === 'dano')).toBe(false); b.est(20, 0); await Bun.sleep(50); b.m({ k: 'passivo', on: 1 }); expect((await a.ate('passivo')).on).toBe(1); a.m({ k: 'dano', p: e.id, d: 30, a: 0 }); await Bun.sleep(100); expect(b.r.some(o => o.k === 'dano')).toBe(false);
  b.m({ k: 'expulsa', p: s.id }); await Bun.sleep(80); expect(a.r.some(o => o.k === 'fora')).toBe(false); a.m({ k: 'expulsa', p: e.id }); expect((await b.ate('fora')).m).toContain('dono'); expect((await b.liga(s.sala)).k).toBe('nao'); a.ws.close(); b.ws.close();
}, 15000);
test('mesma conta em dois aparelhos: fica o novo; excesso de recados cai', async () => {
  const a = new C; await a.nova('Duplo'); await a.liga('aberta'); const velho = a.r, w = a.ws; const b = new C; b.ck = a.ck; const n = await b.liga('aberta'); expect(n.k).toBe('bem'); await Bun.sleep(100); expect(velho.some((o: any) => o.k === 'fora')).toBe(true); expect(w.readyState).toBeGreaterThan(1);
  let caiu = 0; b.ws.onclose = () => caiu = 1; for (let i = 0; i < 1500; i++) b.m({ k: 'frase', i: 1 }); await Bun.sleep(400); expect(caiu).toBe(1);
}, 15000);
test('lixo não derruba o servidor', async () => {
  const a = new C; await a.nova('Lixeiro'); expect((await a.p('POST', '/api/entrar', undefined)).s).toBe(400); const r = await fetch(U + '/api/entrar', { method: 'POST', headers: { Origin: U }, body: '{{{' }); expect(r.status).toBe(400); await a.liga('aberta'); for (const m of ['', 'null', '[]', '{"k":1}', '{"k":"dano"}', '{"k":"gran","v":["a",{},null]}', '{"k":"ap","ap":5}', '{"k":"passivo"}', '{"k":"ping","t":{}}']) a.ws.send(m); a.ws.send(new Uint8Array(39)); a.ws.send(new Uint8Array(3)); const x = new Uint8Array(39); x[0] = 1; new DataView(x.buffer).setFloat32(5, NaN, true); a.ws.send(x); await Bun.sleep(150); expect((await fetch(U + '/saude')).ok).toBe(true); a.ws.close();
});
test('reinício: avisa, guarda o placar e a sala fechada volta com o mesmo código', async () => {
  const a = new C; await a.nova('Volta'); const s = await a.liga('nova'); await a.p('PUT', '/api/perfil', { base: 0, dados: { salvo: { grana: 42 } } }); proc.kill('SIGTERM'); expect(await a.ate('volta')).not.toBe(null); await proc.exited; await sobe(); expect((await a.p('GET', '/api/eu')).j.perfil.dados.salvo.grana).toBe(42); expect((await a.liga(s.sala)).k).toBe('nao'); expect((await a.liga(s.sala, { refaz: 1 })).sala).toBe(s.sala); a.ws.close();
}, 15000);
test('muitas tentativas de senha param', async () => { let n = 0; for (let i = 0; i < 12; i++) { const r = await new C().p('POST', '/api/entrar', { nome: 'Dono', senha: 'tentativa-' + i }); if (r.s === 429) n++; } expect(n).toBeGreaterThan(2); }, 15000);
