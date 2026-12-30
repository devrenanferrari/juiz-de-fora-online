/* Regras de apelido e senha. As mensagens aparecem na tela do jogador. */
const FEIOS = ['putinh', 'putaria', 'caralh', 'buceta', 'boceta', 'xoxota', 'piroca', 'foder', 'fodase', 'viadinh', 'traveco', 'crioul', 'nazis', 'hitler', 'estupr', 'pedofil', 'novinha', 'arrombad', 'cuzao', 'cuzinh', 'nigger', 'faggot', 'fuck', 'bitch', 'suicid'];
/* palavra curta só vale sozinha: "Carola" e "Disputa" são nomes normais */
const SOZINHAS = new Set(['puta', 'puto', 'rola', 'foda', 'porra', 'merda', 'viado', 'bicha', 'corno', 'nazi', 'cu', 'porn', 'porno']);
const RESERVA = new Set(['admin', 'administrador', 'suporte', 'moderador', 'servidor', 'sistema', 'oficial', 'claude', 'anthropic', 'rockstar', 'railway', 'policia', 'marreta', 'jogador', 'voce', 'null', 'undefined']);
const semAcento = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
/* a chave é o apelido sem acento, sem sinal e minúsculo: "Zé_JF" e "zejf" são a mesma pessoa */
export const chaveDe = (s: string) => semAcento(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const desfarca = (s: string) => chaveDe(s.replace(/[0134578@$]/g, c => ({ '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's' }[c]!)));
export function apelidoOk(n: string): string {
  if (n.length < 3) return 'O apelido precisa de pelo menos 3 letras';
  if (n.length > 14) return 'O apelido pode ter até 14 letras';
  if (!/^[\p{Script=Latin}0-9_.-]+$/u.test(n)) return 'Use só letras, números, ponto, traço e _ no apelido';
  const k = chaveDe(n); if (k.length < 3) return 'O apelido precisa de pelo menos 3 letras ou números';
  if (RESERVA.has(k)) return 'Esse apelido é reservado. Tente outro';
  const d = desfarca(n), junto = [k, d, d.replace(/(.)\1+/g, '$1')];
  if (junto.some(q => FEIOS.some(f => q.includes(f)) || SOZINHAS.has(q) || SOZINHAS.has(q.replace(/\d+$/, '')))) return 'Escolha outro apelido';
  return '';
}
const FRACAS = new Set(['12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', 'senha123', 'senha1234', 'password', 'password1', 'qwertyui', 'qwerty123', 'abc12345', 'abcd1234', 'brasil123', 'flamengo', 'juizdefora', 'juizdefora123', 'borboleta', 'borboleta123']);
export function senhaOk(s: string, nome: string): string {
  if (s.length < 8) return 'A senha precisa de pelo menos 8 letras ou números';
  if (s.length > 128) return 'A senha é longa demais';
  const k = s.toLowerCase(); if (FRACAS.has(k) || /^(.)\1+$/.test(s)) return 'Essa senha é fácil de adivinhar. Escolha outra';
  if (chaveDe(s) === chaveDe(nome)) return 'A senha não pode ser igual ao apelido';
  return '';
}
