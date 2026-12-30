/* mostra o comando de início para rodar no Railway sem Dockerfile, com a imagem pública do Bun */
import { join } from 'node:path';
const r = await Bun.build({ entrypoints: [join(import.meta.dir, '..', 'servidor', 'arranque.ts')], target: 'bun', minify: true }); if (!r.success) throw r.logs;
const b = Buffer.from(await r.outputs[0]!.text()).toString('base64'); console.log(`/bin/sh -c "echo ${b} | base64 -d > /tmp/arranque.js && exec bun --smol /tmp/arranque.js"`);
