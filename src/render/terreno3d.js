// Desenha a ilha de blocos em uma peça só, fixa, e o mar aberto em volta até o horizonte.
import { applyRollingLogShader } from './rollingLog.js';
import { ATLAS, PAREDES, faixasDeMarFundo, montarPedaco } from '../world/blocos.js';
import { ALTURA_NIVEL, FOLGA_AGUA, GRADE, HALF_WORLD, NIVEL_MAR_FUNDO } from '../world/terreno.js';
const THREE = globalThis.THREE;

const MAR_ATE = 450; // bem além do horizonte
const PASSO_MAR = 3; // faixas estreitas, para o mar acompanhar a curva

// Cor da parede e da faixa de cima, que continua a cor do topo do bloco
const CORES = {
  terra: ['#8a5a33', '#4fa04a'],
  arenito: ['#c08a4a', '#e0bd72'],
  barro: ['#5f4327', '#1f6b34'],
  pedra: ['#6b7482', '#8d96a3'],
  fundo: ['#7d7a5c', '#8f8c6a'],
  neve: ['#8fa6bb', '#c3d3e0'],
  basalto: ['#3b3034', '#51434a'],
  lava: ['#e2571a', '#ff9a2e']
};

function criarAtlas(mapa) {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS.largura;
  canvas.height = ATLAS.altura;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(mapa, 0, 0, ATLAS.mapa, ATLAS.mapa);
  const T = ATLAS.ladrilho;
  PAREDES.forEach((nome, linha) => {
    const [parede, faixa] = CORES[nome];
    for (const coluna of [0, 1]) {
      const x = ATLAS.mapa + coluna * T;
      const y = linha * T;
      ctx.fillStyle = parede;
      ctx.fillRect(x, y, T, T);
      for (let n = 0; n < 22; n++) {
        ctx.fillStyle = n % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.13)';
        ctx.fillRect(x + ((n * 29 + linha * 7) % 14) * 4, y + ((n * 17 + coluna * 5) % 15) * 4, 8, 4);
      }
      if (coluna === 0) {
        ctx.fillStyle = faixa;
        ctx.fillRect(x, y, T, 12);
        for (let n = 0; n < T; n += 8) ctx.fillRect(x + n, y + 12, 4, 4 + ((n * 3) % 8));
      }
      ctx.fillStyle = 'rgba(15,23,42,0.28)';
      ctx.fillRect(x, y + T - 3, T, 3);
      ctx.fillRect(x, y, 2, T);
      ctx.fillRect(x + T - 2, y, 2, T);
    }
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

function geometria(posicoes, extra, nome, tamanho) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  g.setAttribute(nome, new THREE.Float32BufferAttribute(extra, tamanho));
  g.computeVertexNormals(); // sem índices: cada face fica com a sua própria luz
  return g;
}

// Um plano feito de faixas: o mar fundo da grade e o mar aberto em volta dela.
function planoDoMar(y, cor) {
  const posicoes = [];
  const cores = [];
  const faixa = (x0, x1, z0, z1) => {
    posicoes.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
    for (let i = 0; i < 6; i++) cores.push(...cor);
  };
  for (let z = -MAR_ATE; z < MAR_ATE; z += PASSO_MAR) {
    const z1 = z + PASSO_MAR;
    if (z1 <= -HALF_WORLD || z >= HALF_WORLD) {
      faixa(-MAR_ATE, MAR_ATE, z, z1);
    } else {
      faixa(-MAR_ATE, -HALF_WORLD, z, z1);
      faixa(HALF_WORLD, MAR_ATE, z, z1);
    }
  }
  for (const f of faixasDeMarFundo()) faixa(...f);
  return { posicoes, cores };
}

export function criarTerreno(mapa) {
  const grupo = new THREE.Group();
  const matChao = applyRollingLogShader(new THREE.MeshLambertMaterial({ map: criarAtlas(mapa) }));
  const matFundo = applyRollingLogShader(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const matAgua = applyRollingLogShader(
    new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false }),
    { neblina: 0.94 }
  );
  const { chao, agua } = montarPedaco(0, 0, GRADE);
  const solo = new THREE.Mesh(geometria(chao.posicoes, chao.uvs, 'uv', 2), matChao);
  solo.receiveShadow = true;

  const fundo = planoDoMar(NIVEL_MAR_FUNDO * ALTURA_NIVEL, [0, 0.2, 0.6]);
  const aberto = planoDoMar(-FOLGA_AGUA * ALTURA_NIVEL, [0.1, 0.36, 0.85]);
  // A água da ilha e a do mar aberto ficam juntas, para não aparecer emenda.
  // concat, e não push(...): são valores demais para passar como argumentos.
  const posicoes = agua.posicoes.concat(aberto.posicoes);
  const cores = agua.cores.concat(aberto.cores);
  grupo.add(
    solo,
    new THREE.Mesh(geometria(fundo.posicoes, fundo.cores, 'color', 3), matFundo),
    new THREE.Mesh(geometria(posicoes, cores, 'color', 3), matAgua)
  );
  // Sempre desenhado inteiro: nenhum pedaço da ilha pode sumir
  for (const m of grupo.children) m.frustumCulled = false;
  return grupo;
}
