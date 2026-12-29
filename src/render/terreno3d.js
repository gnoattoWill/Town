// Desenha o mundo de blocos em pedaços grandes, para gastar poucos desenhos por quadro.
// Uma janela de 7 x 7 pedaços acompanha o jogador e repete o mundo ao passar da borda.
import { apareceNaTela, applyRollingLogShader } from './rollingLog.js';
import { ATLAS, PAREDES, montarPedaco } from '../world/blocos.js';
import { CELULA, GRADE, HALF_WORLD } from '../world/terreno.js';
const THREE = globalThis.THREE;

const CELULAS_POR_PEDACO = 16;
const PEDACOS = GRADE / CELULAS_POR_PEDACO;
const LADO = CELULAS_POR_PEDACO * CELULA;
const ALCANCE = 3;
const RAIO = LADO * 0.71 + 12; // metade da diagonal, mais a altura e a curva dentro do pedaço

// Cor da parede e da faixa de cima, que continua a cor do topo do bloco
const CORES = {
  terra: ['#8a5a33', '#4fa04a'],
  arenito: ['#c08a4a', '#e0bd72'],
  barro: ['#5f4327', '#1f6b34'],
  pedra: ['#6b7482', '#8d96a3'],
  fundo: ['#7d7a5c', '#8f8c6a']
};

function criarAtlas(mapa) {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS.largura;
  canvas.height = ATLAS.altura;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(mapa, 0, 0, 512, 512);
  const T = ATLAS.ladrilho;
  PAREDES.forEach((nome, linha) => {
    const [parede, faixa] = CORES[nome];
    for (const coluna of [0, 1]) {
      const x = 512 + coluna * T;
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

export function criarTerreno(mapa) {
  const grupo = new THREE.Group();
  const matChao = applyRollingLogShader(new THREE.MeshLambertMaterial({ map: criarAtlas(mapa) }));
  const matAgua = applyRollingLogShader(
    new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false })
  );
  const modelos = [];
  for (let z = 0; z < PEDACOS; z++) {
    for (let x = 0; x < PEDACOS; x++) {
      const { chao, agua } = montarPedaco(x * CELULAS_POR_PEDACO, z * CELULAS_POR_PEDACO, CELULAS_POR_PEDACO);
      modelos.push({
        solo: geometria(chao.posicoes, chao.uvs, 'uv', 2),
        agua: geometria(agua.posicoes, agua.cores, 'color', 3),
        temAgua: agua.posicoes.length > 0
      });
    }
  }

  const janela = [];
  for (let dz = -ALCANCE; dz <= ALCANCE; dz++) {
    for (let dx = -ALCANCE; dx <= ALCANCE; dx++) {
      const solo = new THREE.Mesh(modelos[0].solo, matChao);
      solo.receiveShadow = true;
      const agua = new THREE.Mesh(modelos[0].agua, matAgua);
      solo.frustumCulled = false;
      agua.frustumCulled = false;
      grupo.add(solo, agua);
      janela.push({ dx, dz, solo, agua });
    }
  }

  const volta = (i) => ((i % PEDACOS) + PEDACOS) % PEDACOS;
  let atualX = null;
  let atualZ = null;
  const atualizar = (px, pz) => {
    const cx = Math.floor((px + HALF_WORLD) / LADO);
    const cz = Math.floor((pz + HALF_WORLD) / LADO);
    if (cx === atualX && cz === atualZ) return;
    atualX = cx;
    atualZ = cz;
    for (const j of janela) {
      const m = modelos[volta(cz + j.dz) * PEDACOS + volta(cx + j.dx)];
      j.solo.geometry = m.solo;
      j.agua.geometry = m.agua;
      j.temAgua = m.temAgua;
      j.solo.position.set((cx + j.dx + 0.5) * LADO - HALF_WORLD, 0, (cz + j.dz + 0.5) * LADO - HALF_WORLD);
      j.agua.position.copy(j.solo.position);
    }
  };
  atualizar(0, 0);

  const esconderForaDaTela = () => {
    for (const j of janela) {
      const { x, z } = j.solo.position;
      j.solo.visible = apareceNaTela(x, 0, z, RAIO);
      j.agua.visible = j.solo.visible && j.temAgua;
    }
  };
  return { grupo, atualizar, esconderForaDaTela };
}
