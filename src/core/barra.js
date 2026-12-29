// Decide se a barra retrátil fica aberta quando o dedo solta. "puxou" é positivo para cima, em pixels.
const TOQUE_PX = 8;

export function abreAoSoltar(estavaAberta, puxou) {
  if (Math.abs(puxou) <= TOQUE_PX) return !estavaAberta; // só um toque: troca
  return puxou > 0;
}
