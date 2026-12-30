/* imita a internet do celular entre o jogo e o servidor: bun testes/atraso.ts PORTA DESTINO ATRASO_MS TREMOR_MS */
const [P = '3901', D = '3900', A = '65', T = '25'] = process.argv.slice(2); type C = { o: any; fila: { t: number; b: Uint8Array }[]; ult: number };
const poe = (f: C['fila'], b: Uint8Array, k: { ult: number }) => { /* TCP: atrasa, mas não troca a ordem */ let t = performance.now() + +A + Math.random() * +T * (Math.random() < .06 ? 6 : 1); t = Math.max(t, k.ult); k.ult = t; f.push({ t, b: new Uint8Array(b) }); };
const vaza = (f: C['fila'], s: any) => { const n = performance.now(); while (f.length && f[0]!.t <= n) { const q = f[0]!; const w = s.write(q.b); if (w < q.b.length) { q.b = q.b.subarray(Math.max(0, w)); break; } f.shift(); } };
Bun.listen<any>({ hostname: '0.0.0.0', port: +P, socket: {
  async open(s) { const ida: any[] = [], volta: any[] = [], k1 = { ult: 0 }, k2 = { ult: 0 }; s.data = { ida, k1, t: null }; const o = await Bun.connect({ hostname: 'localhost', port: +D, socket: { data(_, b) { poe(volta, b, k2); }, close() { setTimeout(() => s.end(), 400); }, error() { s.end(); } } }); s.data.o = o; s.data.t = setInterval(() => { vaza(ida, o); vaza(volta, s); }, 3); },
  data(s, b) { poe(s.data.ida, b, s.data.k1); }, close(s) { setTimeout(() => { clearInterval(s.data.t); s.data.o?.end(); }, 400); }, error() { } } });
console.log('atraso no ar', P, '->', D, A + '+-' + T);
