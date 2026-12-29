// A mesma curvatura do desenho (src/render/rollingLog.js), para saber o que aparece na tela.
export const CURVATURA_PADRAO = 0.0035;
export const queda = (dz, curva) => dz * dz * curva;

// Até onde o chão plano aparece antes de sumir atrás da curva.
export function horizonte(alturaCamera, recuoCamera, curva) {
  return Math.sqrt(recuoCamera * recuoCamera + alturaCamera / curva) - recuoCamera;
}

// Até onde, à frente do grupo, algo com essa altura ainda pode aparecer por cima do horizonte.
// Vale para qualquer coisa da ilha se topo for o ponto mais alto dela.
export function alcanceDaVista(alturaCamera, recuoCamera, curva, topo) {
  return horizonte(alturaCamera, recuoCamera, curva) + Math.sqrt(topo / curva);
}
