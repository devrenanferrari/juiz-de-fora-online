/* Na montagem da imagem (ou logo depois de ligar, sem Dockerfile): deixa pronta a versão comprimida (brotli) dos arquivos de texto e de malha. O servidor só entrega. */
import { existsSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { brotliCompressSync, constants as K } from 'node:zlib';
const raiz = resolve(process.argv[2] || 'publico'); let a = 0, b = 0, n = 0;
function anda(d: string): string[] { return readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? anda(join(d, e.name)) : [join(d, e.name)]); }
for (const f of anda(raiz)) {
  if (!/\.(js|json|bin|html|css|svg|webmanifest|txt)$/.test(f)) continue;
  const t = statSync(f).size; if (t < 1024 || existsSync(f + '.br')) continue; const x = await Bun.file(f).bytes(), texto = !f.endsWith('.bin');
  const c = brotliCompressSync(x, { params: { [K.BROTLI_PARAM_QUALITY]: t > 3e5 ? 9 : 11, [K.BROTLI_PARAM_LGWIN]: 22, [K.BROTLI_PARAM_MODE]: texto ? K.BROTLI_MODE_TEXT : K.BROTLI_MODE_GENERIC, [K.BROTLI_PARAM_SIZE_HINT]: t } });
  a += t; if (c.length < t * .96) { await Bun.write(f + '.meio', c); renameSync(f + '.meio', f + '.br'); b += c.length; n++; } else b += t;
}
console.log(`${n} arquivos comprimidos: ${(a / 1e6).toFixed(1)} MB viraram ${(b / 1e6).toFixed(1)} MB`);
