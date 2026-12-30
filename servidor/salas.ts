/* Salas online: repassa posição, tiros e recados entre quem está na mesma sala.
   O servidor não simula a cidade. Ele confere o que dá para conferir (alcance, ritmo, quem está protegido) e guarda o placar. */
import type { ServerWebSocket } from 'bun';
import { randomBytes } from 'node:crypto';

export type Dado = { conta: number; nome: string; abates: number; mortes: number; j: Jogador | null };
type WS = ServerWebSocket<Dado>;
type Fora = { placar(conta: number, ab: number, mo: number, tempo: number): void; denuncia(de: number, alvo: number, motivo: number): void; log(ev: string, o?: Record<string, unknown>): void };

const VERSAO = 1, LOTACAO = 16, TICK = 50, TAM = 38;
/* bits do estado, iguais aos do jogo */
const F1 = { morto: 16, dirige: 32, carona: 64 }, F2 = { passivo: 1, dentro: 32, prot: 64, ausente: 128 };
/* alcance em metros e maior dano que um golpe só pode fazer, por lugar da arma: fuzil, escopeta, pistola, precisão, mão, granada, carro, tiro no carro */
const ARMA = [[170, 120], [60, 260], [100, 130], [420, 330], [5, 70], [16, 175], [9, 140]] as const;

class Jogador {
  sala: Sala; id: number; ws: WS; ap: any; nasceu = Date.now(); est = new Uint8Array(TAM); v = new DataView(this.est.buffer); tem = false; n = 0; ult = 0; visto = new Map<number, number>();
  abates: number; mortes: number; ab = 0; mo = 0; morto = false; prot = 0; passivo = false; troca = 0; balde = 140; tb = Date.now(); golpe = 400; tg = Date.now(); de = 0; deT = 0; deA = 0; ping = 0;
  constructor(ws: WS, sala: Sala, id: number, ap: any) { this.ws = ws; this.sala = sala; this.id = id; this.ap = ap; this.abates = ws.data.abates; this.mortes = ws.data.mortes; }
  get x() { return this.v.getFloat32(4, true); } get y() { return this.v.getFloat32(8, true); } get z() { return this.v.getFloat32(12, true); }
  get f1() { return this.est[28]!; } get f2() { return this.est[29]!; }
  /* gastou mais recados do que um jogo normal manda: o excesso é ignorado, e quem insiste cai */
  gasta(k = 1) { const n = Date.now(); this.balde = Math.min(140, this.balde + (n - this.tb) * .07); this.tb = n; if (this.balde < k) { this.balde -= .2; return false; } this.balde -= k; return true; }
  ficha() { return { id: this.id, n: this.ws.data.nome, ap: this.ap, ab: this.ab, mo: this.mo, ta: this.abates, ps: this.passivo ? 1 : 0 }; }
}
class Sala { cod: string; publica: boolean; gente = new Map<number, Jogador>(); vazia = Date.now(); prox = 1; h: number; hT = Date.now(); barrados = new Set<number>(); dono = 0;
  constructor(cod: string, publica: boolean, h: number) { this.cod = cod; this.publica = publica; this.h = h; }
  /* o relógio da sala anda igual ao do jogo: 1 h a cada 2 min de dia, a cada 1 min de noite */
  hora() { let t = (Date.now() - this.hT) / 1e3, h = this.h; for (let i = 0; i < 4000 && t > 0; i++) { const noite = h < 5.5 || h >= 18.5, s = noite ? 60 : 120, fim = h < 5.5 ? 5.5 : h < 18.5 ? 18.5 : 24, q = Math.min(t, (fim - h) * s); h = h + q / s; t -= q; if (h >= 24 - 1e-9) h = 0; else if (q < 1e-9) h += 1e-6; } this.h = h; this.hT = Date.now(); return h; }
}
const LET = 'BCDFGHJKLMNPQRSTVWXZ23456789';
const num = (v: unknown, a: number, b: number) => { const n = +(v as any); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : a; };
/* aparência: só o que o jogo conhece, em tamanho limitado */
const limpaAp = (a: any) => ({ av: String(a?.av || '').replace(/[^\w]/g, '').slice(0, 32), ca: String(a?.ca || '').replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 32), cb: num(a?.cb, 0, 9) });

export class Salas {
  salas = new Map<string, Sala>(); fora: Fora; relogio: ReturnType<typeof setInterval> | null = null; volta = 0; buf = new Uint8Array(2 + LOTACAO * (2 + TAM)); dv = new DataView(this.buf.buffer);
  constructor(f: Fora) { this.fora = f; }
  resumo() { let n = 0, ab = 0; for (const s of this.salas.values()) { n += s.gente.size; if (s.publica) ab += s.gente.size; } return { n, aberta: ab, salas: this.salas.size }; }
  manda(j: Jogador, o: unknown) { try { j.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { } }
  todos(s: Sala, o: unknown, menos?: Jogador) { const t = JSON.stringify(o); for (const j of s.gente.values()) if (j !== menos) this.manda(j, t); }
  abre(ws: WS) { /* uma conta joga em um aparelho de cada vez: o novo assume o lugar */ this.derruba(ws.data.conta, ws); setTimeout(() => { if (!ws.data.j) try { ws.close(4001, 'sem sala'); } catch { } }, 15000); }
  derruba(conta: number, menos?: WS) { for (const s of this.salas.values()) for (const j of s.gente.values()) if (j.ws.data.conta === conta && j.ws !== menos) { this.manda(j, { k: 'fora', m: 'Sua conta entrou em outro aparelho' }); this.tira(j); try { j.ws.close(4002, 'outro aparelho'); } catch { } } }

  escolhe(ws: WS, q: string, refaz = false): Sala | string {
    const livre = (s: Sala) => s.gente.size < LOTACAO && !s.barrados.has(ws.data.conta);
    if (q === 'aberta') { /* junta gente: a sala mais cheia que ainda tem lugar */
      let b: Sala | null = null; for (const s of this.salas.values()) if (s.publica && livre(s) && (!b || s.gente.size > b.gente.size)) b = s; if (b) return b;
      let i = 1; while (this.salas.has('aberta' + i)) i++; return this.cria('aberta' + i, true);
    }
    if (q === 'nova') { if (this.salas.size > 400) return 'O servidor está cheio. Tente mais tarde'; let c = ''; do { c = ''; for (const b of randomBytes(5)) c += LET[b % LET.length]; } while (this.salas.has(c)); const s = this.cria(c, false); s.dono = ws.data.conta; return s; }
    const c = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); let s = this.salas.get(c);
    /* o servidor reiniciou e os amigos estão voltando para a mesma sala */ if (!s && refaz && c.length === 5 && [...c].every(l => LET.includes(l)) && this.salas.size < 400) { s = this.cria(c, false); s.dono = ws.data.conta; }
    if (!s || s.publica) return 'Sala não encontrada. Confira o código'; if (!livre(s)) return s.barrados.has(ws.data.conta) ? 'Você foi tirado desta sala' : 'A sala está cheia (' + LOTACAO + ' jogadores)'; return s;
  }
  cria(c: string, publica: boolean) { const s = new Sala(c, publica, 9 + Math.random() * 6); this.salas.set(c, s); return s; }

  fala(ws: WS, m: string | Buffer) {
    const j = ws.data.j; if (typeof m !== 'string') { if (j) this.binario(j, m); return; }
    let o: any; try { o = JSON.parse(m); } catch { return; } if (!o || typeof o !== 'object') return;
    if (!j) { if (o.k === 'entra') this.entra(ws, o); return; }
    if (!j.gasta(o.k === 'ping' ? .3 : 1.5)) { if (j.balde < -60) ws.close(1008, 'excesso'); return; }
    const s = j.sala, a = () => s.gente.get(o.p | 0);
    switch (o.k) {
      case 'ping': j.ping = num(o.p, 0, 5000); this.manda(j, { k: 'pong', t: o.t, h: s.hora() }); break;
      case 'dano': this.dano(j, a(), o); break;
      case 'carro': { const q = a(); if (q && q !== j && !j.morto && !j.passivo && !q.passivo && (q.f1 & F1.dirige) && this.dist(j, q) < 430 && this.podeGolpe(j, num(o.d, 0, 200) * .5)) this.manda(q, { k: 'carro', de: j.id, d: num(o.d, 0, 200) }); break; }
      case 'morri': this.morreu(j, o); break;
      case 'renasci': j.morto = false; j.prot = Date.now() + 4500; j.golpe = 400; break;
      case 'gran': case 'gelo': case 'boom': if (!j.morto && j.gasta(4)) { const p = Array.isArray(o.v) ? o.v.slice(0, 7).map((v: unknown) => Math.round(num(v, -1e5, 1e5) * 100) / 100) : null; if (p && !(o.k !== 'gran' && Math.hypot(p[0]! - j.x, p[2]! - j.z) > 90)) this.perto(j, { k: o.k, de: j.id, v: p, ps: j.passivo ? 1 : 0 }, 320); } break;
      case 'frase': if (j.gasta(6)) this.todos(s, { k: 'frase', de: j.id, i: num(o.i, 0, 63) | 0 }); break;
      case 'ap': if (j.gasta(5)) { j.ap = limpaAp(o.ap); this.todos(s, { k: 'ap', de: j.id, ap: j.ap }, j); } break;
      case 'passivo': { /* não dá para virar intocável no meio da briga */ const n = Date.now(); if (o.on && n - Math.max(j.deT, j.troca) < 12000) { this.manda(j, { k: 'passivo', on: j.passivo ? 1 : 0, nao: 1 }); break; } j.passivo = !!o.on; this.todos(s, { k: 'passivo', de: j.id, on: j.passivo ? 1 : 0 }); break; }
      case 'denuncia': { const q = a(); if (q && q !== j && j.gasta(20)) this.fora.denuncia(j.ws.data.conta, q.ws.data.conta, num(o.m, 0, 9) | 0); break; }
      case 'expulsa': { /* quem criou a sala manda nela */ const q = a(); if (!s.publica && s.dono === j.ws.data.conta && q && q !== j) { s.barrados.add(q.ws.data.conta); this.manda(q, { k: 'fora', m: 'O dono da sala tirou você' }); this.tira(q); q.ws.close(4003, 'tirado'); } break; }
      case 'sai': this.tira(j); ws.close(1000, 'saiu'); break;
    }
  }
  entra(ws: WS, o: any) {
    if ((o.v | 0) !== VERSAO) { ws.send(JSON.stringify({ k: 'velho' })); return; }
    const s = this.escolhe(ws, String(o.sala || 'aberta'), !!o.refaz); if (typeof s === 'string') { ws.send(JSON.stringify({ k: 'nao', m: s })); return; }
    let id = s.prox; do { id = id % 65000 + 1; } while (s.gente.has(id)); s.prox = id;
    const j = new Jogador(ws, s, id, limpaAp(o.ap)); j.passivo = !!o.ps; j.prot = Date.now() + 6000; ws.data.j = j; s.gente.set(id, j);
    this.manda(j, { k: 'bem', id, sala: s.publica ? '' : s.cod, pub: s.publica ? 1 : 0, dono: s.dono === ws.data.conta ? 1 : 0, h: s.hora(), gente: [...s.gente.values()].filter(q => q !== j).map(q => q.ficha()) });
    this.todos(s, { k: 'chegou', ...j.ficha() }, j); if (!this.relogio) this.relogio = setInterval(() => this.passo(), TICK); this.fora.log('sala', { s: s.publica ? s.cod : 'fechada', n: s.gente.size });
  }
  fecha(ws: WS) { if (ws.data.j) this.tira(ws.data.j); }
  tira(j: Jogador) {
    const s = j.sala; if (s.gente.get(j.id) !== j) return; s.gente.delete(j.id); j.ws.data.j = null; this.todos(s, { k: 'saiu', id: j.id });
    this.fora.placar(j.ws.data.conta, j.ab, j.mo, Math.round((Date.now() - j.nasceu) / 1e3)); if (!s.gente.size) s.vazia = Date.now();
    this.fora.log('saiu', { n: s.gente.size, min: Math.round((Date.now() - j.nasceu) / 6e4) }); if (s.publica && !s.gente.size) this.salas.delete(s.cod);
    if (![...this.salas.values()].some(q => q.gente.size) && this.relogio) { clearInterval(this.relogio); this.relogio = null; }
  }
  dist(a: Jogador, b: Jogador) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
  podeGolpe(j: Jogador, d: number) { const n = Date.now(); j.golpe = Math.min(520, j.golpe + (n - j.tg) * .45); j.tg = n; if (j.golpe < d) return false; j.golpe -= d; return true; }
  /* pausar não salva ninguém no meio da briga: a proteção de quem está ausente só vale 8 s depois do último golpe */
  protegido(q: Jogador) { const n = Date.now(); return q.morto || q.passivo || n < q.prot || !!(q.f2 & (F2.dentro | F2.prot)) || !!(q.f2 & F2.ausente) && n - Math.max(q.deT, q.troca) > 8000 || !q.tem; }
  dano(j: Jogador, q: Jogador | undefined, o: any) {
    const a = num(o.a, 0, 6) | 0, A = ARMA[a]!, d = Math.min(A[1], num(o.d, 0, 400)); if (!q || q === j || !j.tem || j.morto || j.passivo || (j.f2 & (F2.prot | F2.dentro)) || this.protegido(q)) return;
    /* os dois aparelhos veem um ao outro com um pequeno atraso: folga de 14 m, e mais para quem está rápido */
    const v = Math.hypot(q.v.getInt16(20, true), q.v.getInt16(22, true)) / 100; if (this.dist(j, q) > A[0] + 14 + v * .8 || d <= 0 || !this.podeGolpe(j, d)) return;
    j.prot = 0; q.de = j.id; q.deT = Date.now(); q.deA = a; j.troca = Date.now(); this.manda(q, { k: 'dano', de: j.id, d: Math.round(d * 10) / 10, a, c: o.c ? 1 : 0, x: j.x, z: j.z });
  }
  morreu(j: Jogador, o: any) {
    if (j.morto) return; j.morto = true; j.mo++; const s = j.sala, q = Date.now() - j.deT < 12000 ? s.gente.get(j.de) : undefined; if (q) q.ab++;
    this.todos(s, { k: 'morte', p: j.id, de: q ? q.id : 0, a: q ? j.deA : -1, c: q && o.c ? 1 : 0, ab: q ? q.ab : 0, mo: j.mo }); j.de = 0;
  }
  perto(j: Jogador, o: unknown, r: number) { const t = JSON.stringify(o); for (const q of j.sala.gente.values()) if (q !== j && q.tem && this.dist(j, q) < r) this.manda(q, t); }
  binario(j: Jogador, m: Buffer) {
    if (m.length === 1 + TAM && m[0] === 1) { if (!j.gasta(1)) return; const v = new DataView(m.buffer, m.byteOffset + 1, TAM); for (const i of [4, 8, 12]) if (!(Math.abs(v.getFloat32(i, true)) < 3e4)) return; j.est.set(m.subarray(1)); /* o servidor é quem sabe se está passivo e se morreu */ j.est[29] = (j.est[29]! & ~F2.passivo) | (j.passivo ? F2.passivo : 0); j.tem = true; j.n = j.n + 1 & 0xffffff; j.ult = Date.now(); return; }
    if (m.length === 20 && m[0] === 2) { /* tiro: só o desenho e o som; o acerto vai em "dano" */ if (!j.gasta(.8) || j.morto || !j.tem) return; const b = new Uint8Array(22); b[0] = 2; b[1] = j.id & 255; b[2] = j.id >> 8; b[3] = m[1]!; b.set(m.subarray(2, 20), 4); for (const q of j.sala.gente.values()) if (q !== j && q.tem && this.dist(j, q) < 300) try { q.ws.send(b); } catch { } }
  }
  passo() {
    this.volta++; const n = Date.now(), lento = this.volta % 20 === 0;
    for (const s of this.salas.values()) { if (s.gente.size < 2) { if (!s.publica && !s.gente.size && n - s.vazia > 6e5) this.salas.delete(s.cod); continue; }
      for (const r of s.gente.values()) { if (!r.tem) continue; let k = 0, p = 2;
        for (const o of s.gente.values()) { if (o === r || !o.tem || r.visto.get(o.id) === o.n) continue; /* longe, uma atualização por segundo basta para o mapa */ if (!lento && this.dist(r, o) > 380) continue; r.visto.set(o.id, o.n); this.dv.setUint16(p, o.id, true); this.buf.set(o.est, p + 2); p += 2 + TAM; k++; }
        if (k) { this.buf[0] = 1; this.buf[1] = k; try { r.ws.send(this.buf.slice(0, p)); } catch { } } } }
    /* tela apagada: o aparelho para de mandar posição. Depois de 4 s aparece como ausente para os outros */
    if (lento) for (const s of this.salas.values()) for (const j of s.gente.values()) if (j.tem && n - j.ult > 4000 && !(j.f2 & F2.ausente)) { j.est[29] = j.est[29]! | F2.ausente; j.n = j.n + 1 & 0xffffff; }
    if (lento) for (const s of this.salas.values()) for (const j of s.gente.values()) if (n - Math.max(j.ult, j.nasceu) > 90000) { this.manda(j, { k: 'fora', m: 'Você ficou muito tempo parado' }); this.tira(j); try { j.ws.close(4004, 'parado'); } catch { } }
  }
  encerra() { for (const s of this.salas.values()) for (const j of [...s.gente.values()]) { this.manda(j, { k: 'volta' }); this.tira(j); try { j.ws.close(1012, 'atualizando'); } catch { } } }
}
