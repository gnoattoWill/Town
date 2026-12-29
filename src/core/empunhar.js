// Como o Herói segura a espada em cada pose. Funções puras.
// "arma" é o lugar da mão direita e "fio" o giro da espada, os dois em relação ao tronco:
// x negativo é a direita do Herói, z é a frente, e o ombro fica em y = 0,4.
// Em "fio", o primeiro número deita a lâmina para a frente (1,57 = na horizontal) e o terceiro a leva para o lado direito.
// Os braços são calculados a partir daí, por isso as mãos nunca soltam o cabo.

const POSES = {
  curta: {
    parado: { arma: [-0.33, 0.0, 0.18], fio: [1.95, 0, 0.1] },
    correndo: { arma: [-0.36, 0.08, 0.12], fio: [1.5, 0, 0.6] },
    guarda: { arma: [-0.3, 0.2, 0.34], fio: [0.7, 0, 0] },
    preparo: { arma: [-0.42, 0.55, -0.1], fio: [-0.4, 0, 0.7] },
    esticado: { arma: [-0.08, 0.27, 0.42], fio: [1.5, 0, 0.3] },
    fim: { arma: [0.03, 0.13, 0.28], fio: [1.8, 0, -1.2] },
    agachado: { arma: [-0.4, 0.04, 0.02], fio: [2.2, 0, 0.6] },
    gancho: { arma: [-0.2, 0.8, 0.22], fio: [0.15, 0, 0] },
    fimContra: { arma: [-0.16, 0.84, 0.05], fio: [-0.4, 0, -0.2] },
    abaixado: { arma: [-0.4, 0.2, 0.25], fio: [1.2, 0, 0.5] },
    bloqueio: { arma: [-0.05, 0.42, 0.34], fio: [0.15, 0, -1.2] },
    atingido: { arma: [-0.55, 0.3, 0.15], fio: [1, 0, 0.9] },
    caido: { arma: [-0.55, 0.68, 0.06], fio: [0, 0, 0.4] }
  },
  longa: {
    parado: { arma: [-0.08, 0.08, 0.3], fio: [1.95, 0, 0.25] },
    correndo: { arma: [-0.15, 0.12, 0.25], fio: [1.2, 0, 1.3] },
    guarda: { arma: [-0.05, 0.22, 0.36], fio: [0.75, 0, 0.1] },
    preparo: { arma: [-0.18, 0.5, 0.2], fio: [-0.9, 0, 0.5] },
    esticado: { arma: [-0.04, 0.26, 0.38], fio: [1.5, 0, 0.25] },
    fim: { arma: [0.03, 0.14, 0.25], fio: [1.9, 0, -1] },
    agachado: { arma: [-0.16, 0.08, 0.24], fio: [2.1, 0, 0.9] },
    gancho: { arma: [-0.03, 0.74, 0.28], fio: [0.15, 0, 0] },
    fimContra: { arma: [-0.02, 0.76, 0.2], fio: [-0.5, 0, -0.1] },
    abaixado: { arma: [-0.1, 0.19, 0.31], fio: [1, 0, 0.4] },
    bloqueio: { arma: [-0.12, 0.42, 0.34], fio: [0.1, 0, 1.25] },
    atingido: { arma: [-0.1, 0.3, 0.35], fio: [0.3, 0, 0.5] },
    caido: { arma: [-0.1, 0.74, 0.08], fio: [0, 0, 0.3] }
  }
};

// Acrescenta a espada à pose. Sem estilo (mãos vazias), a pose fica como está.
export const comEspada = (pose, nome, estilo) => (estilo ? { ...pose, ...POSES[estilo][nome] } : pose);

const OMBRO = { D: [-0.25, 0.4, 0], E: [0.25, 0.4, 0] };
const BRACO = 0.24;
const ANTEBRACO = 0.26;
export const DISTANCIA_DAS_MAOS = 0.13;

const soma = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unir = (a) => { const t = Math.hypot(...a) || 1; return a.map((v) => v / t); };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Gira um ponto como o Three.js faz com rotation (x, y, z)
export function girar([x, y, z], [rx, ry, rz]) {
  [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
  [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
  [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  return [x, y, z];
}

// Onde cada mão segura o cabo
export const pegada = ({ arma, fio }) => ({ D: arma, E: soma(arma, girar([0, 1, 0], fio), -DISTANCIA_DAS_MAOS) });

// Onde a mão está, dados os ângulos do braço
export function maoDoBraco(lado, pose) {
  const antebraco = soma([0, -BRACO, 0], girar([0, -ANTEBRACO, 0], pose[`antebraco${lado}`]));
  return soma(OMBRO[lado], girar(antebraco, pose[`braco${lado}`]));
}

// Ângulos do ombro e do cotovelo para a mão chegar no alvo, com o cotovelo para baixo e para fora
function alcancar(lado, alvo) {
  const ate = soma(alvo, OMBRO[lado], -1);
  const d = Math.min(BRACO + ANTEBRACO - 0.001, Math.max(0.05, Math.hypot(...ate)));
  const reto = unir(ate);
  const paraFora = [lado === 'D' ? -0.6 : 0.6, -1, -0.2];
  const dobra = unir(soma(paraFora, reto, -escalar(paraFora, reto)));
  const noOmbro = Math.acos((BRACO ** 2 + d ** 2 - ANTEBRACO ** 2) / (2 * BRACO * d));
  const cotovelo = Math.PI - Math.acos((BRACO ** 2 + ANTEBRACO ** 2 - d ** 2) / (2 * BRACO * ANTEBRACO));
  // Eixos do braço: ele aponta para -y e o cotovelo dobra para +z
  const u = soma(reto.map((v) => v * Math.cos(noOmbro)), dobra, Math.sin(noOmbro));
  const y = u.map((v) => -v);
  const z = unir(soma(reto, u, -escalar(reto, u)));
  const x = cruz(y, z);
  return {
    [`braco${lado}`]: [Math.atan2(-z[1], z[2]), Math.asin(Math.max(-1, Math.min(1, z[0]))), Math.atan2(-y[0], x[0])],
    [`antebraco${lado}`]: [-cotovelo, 0, 0]
  };
}

// Leva as mãos ao cabo: uma na espada curta, as duas na longa
export function segurar(pose, estilo) {
  if (!estilo) return pose;
  const cabo = pegada(pose);
  return { ...pose, ...alcancar('D', cabo.D), ...(estilo === 'longa' ? alcancar('E', cabo.E) : {}) };
}
