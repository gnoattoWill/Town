// Sorteio com semente: a mesma semente dá sempre a mesma sequência. Assim os cristais e inimigos
// nascem nos mesmos lugares em toda partida, e o salvamento pode lembrar deles pela ordem.
export function criarSorteio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
