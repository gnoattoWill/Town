// Desenha a ilha de blocos e o mar em volta até o horizonte. Só os pedaços à vista vão para a tela.
import { applyRollingLogShader } from './rollingLog.js';
import { malhaRecortada } from './recorte.js';
import { ATLAS, PAREDES, faixasDeMarFundo, montarPedaco } from '../world/blocos.js';
import { ALTURA_NIVEL, CELULA, FOLGA_AGUA, GRADE, HALF_WORLD } from '../world/terreno.js';
const THREE = globalThis.THREE;

const MAR_ATE = 450; // bem além do horizonte
const PASSO_MAR = 3.75; // faixas estreitas, para o mar acompanhar a curva

// Cor da parede e da faixa de cima, que continua a cor do topo do bloco
const CORES = {
  terra: ['#8a5a33', '#4fa04a'],
  arenito: ['#c08a4a', '#e0bd72'],
  barro: ['#5f4327', '#1f6b34'],
  pedra: ['#6b7482', '#8d96a3'],
  fundo: ['#7d7a5c', '#8f8c6a'],
  neve: ['#8fa6bb', '#c3d3e0'],
  basalto: ['#3b3034', '#51434a'],
  lava: ['#e2571a', '#ff9a2e'],
  madeira: ['#7a5230', '#9a6b3f']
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

const PEDACO = 8; // blocos por lado de cada pedaço
const Y_AGUA = -FOLGA_AGUA * ALTURA_NIVEL;
// O mar fundo é uma camada só: a cor da água já misturada com a do fundo
const COR_AGUA = [0.1, 0.36, 0.85];
const COR_FUNDO = [0, 0.2, 0.6];
const OPACIDADE = 0.62;
const COR_MAR = COR_AGUA.map((c, i) => c * OPACIDADE + COR_FUNDO[i] * (1 - OPACIDADE));

function retangulo([x0, x1, z0, z1]) {
  const posicoes = [x0, Y_AGUA, z0, x0, Y_AGUA, z1, x1, Y_AGUA, z1, x0, Y_AGUA, z0, x1, Y_AGUA, z1, x1, Y_AGUA, z0];
  return { posicoes, extra: [0, 1, 2, 3, 4, 5].flatMap(() => COR_MAR) };
}

// Mar em volta da ilha, até além do horizonte. Faixas estreitas em z, para acompanhar a curva.
function marEmVolta() {
  const faixas = [];
  for (let z = -MAR_ATE; z < MAR_ATE; z += PASSO_MAR) {
    const z1 = z + PASSO_MAR;
    if (z1 <= -HALF_WORLD || z >= HALF_WORLD) faixas.push([-MAR_ATE, 0, z, z1], [0, MAR_ATE, z, z1]);
    else faixas.push([-MAR_ATE, -HALF_WORLD, z, z1], [HALF_WORLD, MAR_ATE, z, z1]);
  }
  return faixas;
}

// Devolve { grupo, recortar(recorte) }.
export function criarTerreno(mapa) {
  const matChao = applyRollingLogShader(new THREE.MeshLambertMaterial({ map: criarAtlas(mapa) }));
  const matMar = applyRollingLogShader(new THREE.MeshLambertMaterial({ vertexColors: true }), { neblina: 0.94 });
  const matAgua = applyRollingLogShader(
    new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: OPACIDADE, depthWrite: false }),
    { neblina: 0.94 }
  );
  const chaos = [];
  const aguas = [];
  const mover = (posicoes, dx, dz) => posicoes.map((v, i) => (i % 3 === 0 ? v + dx : i % 3 === 2 ? v + dz : v));
  for (let cz = 0; cz < GRADE; cz += PEDACO) {
    for (let cx = 0; cx < GRADE; cx += PEDACO) {
      const { chao, agua } = montarPedaco(cx, cz, PEDACO);
      const dx = (cx + PEDACO / 2) * CELULA - HALF_WORLD;
      const dz = (cz + PEDACO / 2) * CELULA - HALF_WORLD;
      chaos.push({ posicoes: mover(chao.posicoes, dx, dz), extra: chao.uvs });
      aguas.push({ posicoes: mover(agua.posicoes, dx, dz), extra: agua.cores });
    }
  }
  const solo = malhaRecortada(chaos, 'uv', 2, matChao);
  solo.receiveShadow = true;
  const mar = malhaRecortada([...faixasDeMarFundo(40), ...marEmVolta()].map(retangulo), 'color', 3, matMar);
  const agua = malhaRecortada(aguas, 'color', 3, matAgua);
  const grupo = new THREE.Group();
  grupo.add(solo, mar, agua);
  return {
    grupo,
    recortar(recorte) {
      for (const m of grupo.children) m.userData.recortar(recorte);
    }
  };
}
