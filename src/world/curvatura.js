// A mesma curvatura do desenho (src/render/rollingLog.js), para saber o que aparece na tela.
export const CURVATURA_PADRAO = 0.0035;
export const queda = (dz, curva) => dz * dz * curva;

// Até onde o chão plano aparece antes de sumir atrás da curva.
export function horizonte(alturaCamera, recuoCamera, curva) {
  return Math.sqrt(recuoCamera * recuoCamera + alturaCamera / curva) - recuoCamera;
}
