/* Arranque sem Dockerfile: o Railway roda a imagem pública do Bun com este arquivo no comando de início.
   Baixa do GitHub a versão que está em VERSAO_GIT, guarda no volume e liga o servidor. Se o GitHub falhar, liga a última guardada.
   Para gerar o comando de início: bun testes/comando.ts */
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const REPO = process.env.REPO_GIT || 'devrenanferrari/juiz-de-fora-online', V = process.env.VERSAO_GIT || 'main', BASE = (process.env.RAILWAY_VOLUME_MOUNT_PATH || '/tmp/jogo') + '/site';
const diz = (ev: string, o = {}) => console.log(JSON.stringify({ ev, ...o })); let D = BASE + '/' + V.replace(/[^\w.-]/g, '_');
async function baixa() {
  const T = D + '.meio', t0 = Date.now(); rmSync(T, { recursive: true, force: true }); mkdirSync(T, { recursive: true });
  const r = await fetch(`https://codeload.github.com/${REPO}/tar.gz/${V}`, { signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
  const b = Bun.gunzipSync(await r.bytes()), tx = new TextDecoder(), s = (o: number, n: number) => { const e = b.indexOf(0, o); return tx.decode(b.subarray(o, e < 0 || e > o + n ? o + n : e)); }; let p = 0, longo = '', n = 0;
  while (p + 512 <= b.length && b[p]) { /* lê o pacote tar: um cabeçalho de 512 bytes e o arquivo, até acabar */
    const tam = parseInt(s(p + 124, 12).trim() || '0', 8), tipo = String.fromCharCode(b[p + 156]!), pre = s(p + 345, 155), c = b.subarray(p + 512, p + 512 + tam);
    if (tipo === 'x') longo = /\d+ path=([^\n]+)\n/.exec(tx.decode(c))?.[1] || '';
    else if (tipo !== 'g') {
      const f = (longo || (pre ? pre + '/' : '') + s(p, 100)).split('/').slice(1); longo = '';
      if ((tipo === '0' || tipo === '\0') && /^(servidor|publico)$/.test(f[0]!) && !f.includes('..')) { const q = T + '/' + f.join('/'); mkdirSync(dirname(q), { recursive: true }); writeFileSync(q, c); n++; }
    }
    p += 512 + Math.ceil(tam / 512) * 512;
  }
  if (!existsSync(T + '/servidor/servidor.ts') || !existsSync(T + '/publico/index.html')) throw new Error('pacote incompleto: ' + n);
  rmSync(D, { recursive: true, force: true }); renameSync(T, D); diz('baixou', { versao: V, arquivos: n, ms: Date.now() - t0 });
}
mkdirSync(BASE, { recursive: true });
for (let k = 1; !existsSync(D + '/servidor/servidor.ts'); k++) try { await baixa(); } catch (e) {
  diz('erro', { onde: 'baixar', vez: k, m: String(e).slice(0, 300) }); if (k < 4) { await Bun.sleep(1500 * k); continue; }
  const v = readdirSync(BASE).filter(f => existsSync(BASE + '/' + f + '/servidor/servidor.ts') && !f.endsWith('.meio')).sort((a, b) => statSync(BASE + '/' + b).mtimeMs - statSync(BASE + '/' + a).mtimeMs)[0];
  if (!v) process.exit(1); D = BASE + '/' + v; diz('versão guardada', { v }); break;
}
utimesSync(D, new Date(), new Date()); /* fica a versão de agora e a anterior */
for (const f of readdirSync(BASE).filter(f => BASE + '/' + f !== D).sort((a, b) => statSync(BASE + '/' + b).mtimeMs - statSync(BASE + '/' + a).mtimeMs).filter((f, i) => i > 0 || f.endsWith('.meio'))) rmSync(BASE + '/' + f, { recursive: true, force: true });
process.env.PUBLICO = D + '/publico'; process.env.NODE_ENV = 'production';
const srv = await import(D + '/servidor/servidor.ts');
if (!existsSync(D + '/comprimido')) { /* primeira vez desta versão: comprime sem parar o jogo */
  const c = Bun.spawn(['nice', '-n', '15', process.execPath, '--smol', D + '/servidor/comprime.ts', D + '/publico'], { stdout: 'inherit', stderr: 'inherit' });
  if (await c.exited === 0) { writeFileSync(D + '/comprimido', ''); await srv.varreDeNovo(); diz('comprimiu'); }
}
