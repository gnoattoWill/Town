// Poses do Herói: ângulo de cada junta em um instante. Funções puras.
// Nas pernas e nos braços, x negativo leva para a frente. No tronco, y positivo leva o ombro direito à frente.

import { comEspada } from './empunhar.js';

const COMPRIMENTO = { coxa: 0.37, canela: 0.43, ponta: 0.2, calcanhar: 0.1 };

export const suave = (p) => {
  const q = Math.min(1, Math.max(0, p));
  return q * q * (3 - 2 * q);
};

// Mistura duas poses: 0 = a, 1 = b. Junta que falta em uma delas vale zero.
export function misturar(a, b, quanto) {
  const pose = {};
  for (const junta of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const de = a[junta] ?? [0, 0, 0];
    const ate = b[junta] ?? [0, 0, 0];
    pose[junta] = de.map((v, i) => v + (ate[i] - v) * quanto);
  }
  return pose;
}

// Quanto o quadril desce para a parte mais baixa das botas ficar no chão
export function descidaDoQuadril(pose) {
  const alcance = (lado) => {
    const [cx = 0, , cz = 0] = pose[`coxa${lado}`] ?? [];
    const [jx = 0] = pose[`canela${lado}`] ?? [];
    const pe = cx + jx;
    const sola = Math.max(COMPRIMENTO.ponta * Math.sin(pe), -COMPRIMENTO.calcanhar * Math.sin(pe));
    return (COMPRIMENTO.coxa * Math.cos(cx) + COMPRIMENTO.canela * Math.cos(pe) + sola) * Math.cos(cz);
  };
  return COMPRIMENTO.coxa + COMPRIMENTO.canela - Math.max(alcance('D'), alcance('E'));
}

export function parado(s, estilo = null) {
  const r = Math.sin(s * 2.4);
  return comEspada({
    tronco: [0.02 + r * 0.02, 0, 0],
    cabeca: [-r * 0.02, 0, 0],
    bracoD: [0.05 + r * 0.03, 0, -0.12], antebracoD: [-0.25, 0, 0],
    bracoE: [0.05 + r * 0.03, 0, 0.12], antebracoE: [-0.25, 0, 0],
    coxaD: [0, 0, -0.04], canelaD: [0, 0, 0],
    coxaE: [0, 0, 0.04], canelaE: [0, 0, 0]
  }, 'parado', estilo);
}

// "fase" anda com a distância percorrida: 2π são dois passos
export function correndo(fase, estilo = null) {
  const s = Math.sin(fase);
  const c = Math.cos(fase);
  return comEspada({
    tronco: [0.2, s * 0.22, 0],
    cabeca: [-0.14, -s * 0.2, 0],
    bracoD: [-s * 0.95, 0, -0.14], antebracoD: [-1.35, 0, 0],
    bracoE: [s * 0.95, 0, 0.14], antebracoE: [-1.35, 0, 0],
    coxaD: [s * 0.8 - 0.12, 0, 0], canelaD: [0.25 + Math.max(0, -c) * 1.2, 0, 0],
    coxaE: [-s * 0.8 - 0.12, 0, 0], canelaE: [0.25 + Math.max(0, c) * 1.2, 0, 0]
  }, 'correndo', estilo);
}

// Pronto para lutar: joelhos dobrados e punhos na frente
export function guarda(s, estilo = null) {
  const r = Math.sin(s * 4);
  return comEspada({
    tronco: [0.12 + r * 0.02, -0.35, 0],
    cabeca: [-0.08, 0.32, 0],
    bracoD: [-0.55 + r * 0.05, 0, -0.18], antebracoD: [-1.75, 0, 0],
    bracoE: [-0.85 - r * 0.05, 0, 0.14], antebracoE: [-1.35, 0, 0],
    coxaD: [0.3, 0, -0.16], canelaD: [0.42 + r * 0.04, 0, 0],
    coxaE: [-0.55, 0, 0.12], canelaE: [0.55 + r * 0.04, 0, 0]
  }, 'guarda', estilo);
}

const PREPARO = {
  tronco: [0.05, -0.85, 0], cabeca: [-0.02, 0.75, 0],
  bracoD: [0.75, 0, -0.35], antebracoD: [-2, 0, 0],
  bracoE: [-1.1, 0, 0.1], antebracoE: [-0.9, 0, 0],
  coxaD: [0.1, 0, -0.1], canelaD: [0.7, 0, 0],
  coxaE: [-0.6, 0, 0.08], canelaE: [0.75, 0, 0]
};
const ESTICADO = {
  tronco: [0.28, 0.75, 0], cabeca: [-0.15, -0.68, 0],
  bracoD: [-1.8, 0, -0.65], antebracoD: [0, 0, 0],
  bracoE: [0.55, 0, 0.3], antebracoE: [-1.9, 0, 0],
  coxaD: [0.75, 0, -0.08], canelaD: [0.2, 0, 0],
  coxaE: [-0.85, 0, 0.08], canelaE: [0.8, 0, 0]
};
// "desloca" move o boneco inteiro: [x, y, z]. A direita do Herói é x negativo.
const ABAIXADO = {
  desloca: [-1.15, 0, 0],
  tronco: [0.35, 0, 0.5], cabeca: [-0.2, 0, -0.35],
  bracoD: [-0.7, 0, -0.7], antebracoD: [-1.5, 0, 0],
  bracoE: [-0.9, 0, 0.5], antebracoE: [-1.6, 0, 0],
  coxaD: [-0.75, 0, -0.35], canelaD: [1.25, 0, 0],
  coxaE: [-0.35, 0, 0.45], canelaE: [0.75, 0, 0]
};

const BLOQUEIO = {
  tronco: [-0.05, 0.3, 0], cabeca: [0.1, -0.25, 0],
  bracoD: [-1.25, 0, 0.45], antebracoD: [-1.35, 0, 0],
  bracoE: [-1.45, 0, -0.45], antebracoE: [-1.3, 0, 0],
  coxaD: [0.55, 0, -0.14], canelaD: [0.25, 0, 0],
  coxaE: [-0.65, 0, 0.12], canelaE: [0.75, 0, 0]
};
const ATINGIDO = {
  tronco: [-0.45, 0.35, 0.1], cabeca: [0.4, -0.2, 0.15],
  bracoD: [-0.7, 0, -0.95], antebracoD: [-0.5, 0, 0],
  bracoE: [-0.5, 0, 0.95], antebracoE: [-0.6, 0, 0],
  coxaD: [0.3, 0, -0.14], canelaD: [0.6, 0, 0],
  coxaE: [-0.6, 0, 0.12], canelaE: [0.35, 0, 0]
};
// "corpo" gira o boneco inteiro a partir dos pés
const CAIDO = {
  corpo: [Math.PI / 2, 0, 0],
  tronco: [0, 0, 0], cabeca: [0, 0.7, 0],
  bracoD: [0, 0, -2.3], antebracoD: [0, 0, 0.7],
  bracoE: [0, 0, 1.2], antebracoE: [0, 0, 0.5],
  coxaD: [0, 0, -0.18], canelaD: [0.35, 0, 0],
  coxaE: [0, 0, 0.12], canelaE: [0.1, 0, 0]
};

const AGACHADO = {
  desloca: [0, 0, 0],
  tronco: [0.55, -0.75, 0], cabeca: [-0.45, 0.65, 0],
  bracoD: [0.4, 0, -0.25], antebracoD: [-1.5, 0, 0],
  bracoE: [-1, 0, 0.1], antebracoE: [-1.5, 0, 0],
  coxaD: [-0.35, 0, -0.12], canelaD: [1.35, 0, 0],
  coxaE: [-1.1, 0, 0.1], canelaE: [1.5, 0, 0]
};
const GANCHO = {
  desloca: [0, 0.45, 0],
  tronco: [-0.18, 0.8, 0], cabeca: [-0.3, -0.65, 0],
  bracoD: [-2.6, 0, -0.2], antebracoD: [-0.3, 0, 0],
  bracoE: [0.5, 0, 0.35], antebracoE: [-1.3, 0, 0],
  coxaD: [0.4, 0, -0.08], canelaD: [0.7, 0, 0],
  coxaE: [-1.15, 0, 0.08], canelaE: [1.6, 0, 0]
};

// Golpe por cima da pose em que o Herói estava. Com a espada, o corte continua depois de acertar.
function golpe(ms, base, t, [preparo, esticado, fim]) {
  if (ms < 0 || ms >= t.fimMs) return base;
  if (ms < t.preparoMs) return misturar(base, preparo, suave(ms / t.preparoMs));
  if (ms < t.esticadoMs) {
    const p = (ms - t.preparoMs) / (t.esticadoMs - t.preparoMs);
    return misturar(preparo, esticado, p * p);
  }
  if (ms < t.seguraMs) return misturar(esticado, fim, (ms - t.esticadoMs) / (t.seguraMs - t.esticadoMs));
  return misturar(fim, base, suave((ms - t.seguraMs) / (t.fimMs - t.seguraMs)));
}
const e = comEspada;
// "estilo" é o da arma na mão: 'curta', 'longa' ou null para o soco com a mão direita
export const soco = (ms, base, t, estilo = null) =>
  golpe(ms, base, t, [e(PREPARO, 'preparo', estilo), e(ESTICADO, 'esticado', estilo), e(ESTICADO, 'fim', estilo)]);
// Contra-ataque: agacha e sobe em um gancho, saindo do chão
export const contra = (ms, base, t, estilo = null) =>
  golpe(ms, base, t, [e(AGACHADO, 'agachado', estilo), e(GANCHO, 'gancho', estilo), e(GANCHO, 'fimContra', estilo)]);

// Troca as pernas de uma pose pelas de outra, para socar sem parar de correr
export function comPernasDe(pose, outra, quanto) {
  const pernas = (p) => ({ coxaD: p.coxaD, canelaD: p.canelaD, coxaE: p.coxaE, canelaE: p.canelaE });
  return { ...pose, ...misturar(pernas(pose), pernas(outra), quanto) };
}

// Entra na pose do gesto, segura e volta para a de base
function gesto(ms, base, alvo, t) {
  if (ms < 0 || ms >= t.fimMs) return base;
  const quanto = ms < t.seguraMs ? suave(ms / t.entraMs) : 1 - suave((ms - t.seguraMs) / (t.fimMs - t.seguraMs));
  return misturar(base, alvo, quanto);
}
// Salta para o lado, fica abaixado e volta com outro salto
export function esquiva(ms, base, t, estilo = null) {
  const pose = gesto(ms, base, e(ABAIXADO, 'abaixado', estilo), t);
  if (ms < 0 || ms >= t.fimMs) return pose;
  const noAr = ms < t.seguraMs ? Math.min(1, ms / t.entraMs) : (ms - t.seguraMs) / (t.fimMs - t.seguraMs);
  const [x, y, z] = pose.desloca;
  return { ...pose, desloca: [x, y + Math.sin(noAr * Math.PI) * t.saltoAlto, z] };
}
export const parry = (ms, base, t, estilo = null) => gesto(ms, base, e(BLOQUEIO, 'bloqueio', estilo), t);
export const dano = (ms, base, t, estilo = null) => gesto(ms, base, e(ATINGIDO, 'atingido', estilo), t);

// Leva o golpe, cai para a frente e fica no chão
export function queda(ms, base, t, estilo = null) {
  if (ms < 0) return base;
  const atingido = e(ATINGIDO, 'atingido', estilo);
  if (ms < t.entraMs) return misturar(base, atingido, suave(ms / t.entraMs));
  const p = Math.min(1, (ms - t.entraMs) / (t.caiMs - t.entraMs));
  return misturar(atingido, e(CAIDO, 'caido', estilo), p * p);
}
