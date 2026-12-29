// Transforma a grade de células em triângulos: topos, paredes e água. Funções puras, sem Three.js.
import { ALTURA_NIVEL, CELULA, FOLGA_AGUA, GRADE, HALF_WORLD, NIVEL_MAR_FUNDO, celulaEm, diagonalNoroeste, temAgua } from './terreno.js';

// A textura tem o mapa à esquerda (8 pixels por bloco) e, à direita, um quadradinho por tipo de parede.
export const ATLAS = { mapa: GRADE * 8, largura: GRADE * 8 + 128, altura: GRADE * 8, ladrilho: 64 };
export const PAREDES = ['terra', 'arenito', 'barro', 'pedra', 'fundo', 'neve', 'basalto', 'lava', 'madeira'];

function materialDaParede(c) {
  if (c.type === 'lava') return 'lava';
  if (c.piso === 'ponte') return 'madeira';
  if (c.piso === 'muro') return 'pedra';
  if (c.type === 'ocean') return 'fundo';
  if (c.biome === 'vulcao') return 'basalto';
  if (c.type === 'mountain') return 'pedra';
  if (c.biome === 'gelo') return 'neve';
  if (c.praia || c.biome === 'deserto') return 'arenito';
  return c.biome === 'floresta' ? 'barro' : 'terra';
}

// A câmera olha sempre para o norte, então as paredes viradas para lá nunca aparecem e não são criadas.
// Lados do bloco vistos de fora: cantos da esquerda e da direita, e os cantos da vizinha que encostam neles.
const NO = 0;
const NE = 1;
const SE = 2;
const SO = 3;
const LADOS = [
  { dx: 0, dz: 1, esq: SO, dir: SE, vizEsq: NO, vizDir: NE },
  { dx: 1, dz: 0, esq: SE, dir: NE, vizEsq: SO, vizDir: NO },
  { dx: -1, dz: 0, esq: NO, dir: SO, vizEsq: NE, vizDir: SE }
];
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

// Mar no fundo máximo é todo igual: em vez de bloco a bloco, sai em faixas compridas.
export const ehMarFundo = (c) => c.type === 'ocean' && c.nivel === NIVEL_MAR_FUNDO;

// Faixas [x0, x1, z0, z1] do mar fundo dentro da grade, uma ou mais por fileira de blocos.
export function faixasDeMarFundo(maximo = GRADE) {
  const faixas = [];
  const borda = (i) => i * CELULA - HALF_WORLD;
  for (let cz = 0; cz < GRADE; cz++) {
    let inicio = -1;
    for (let cx = 0; cx <= GRADE; cx++) {
      const mar = cx < GRADE && ehMarFundo(celulaEm(cx, cz));
      if (mar && inicio < 0) inicio = cx;
      if (inicio >= 0 && (!mar || cx - inicio === maximo)) {
        faixas.push([borda(inicio), borda(cx), borda(cz), borda(cz + 1)]);
        inicio = mar ? cx : -1;
      }
    }
  }
  return faixas;
}

// Pela água rasa dá para ver, em diagonal, o fundo do mar que começa logo ao norte: só ali ele precisa existir.
const VISTA_SUBMERSA = 3;
export function fundoVisivel(c) {
  for (let j = 1; j <= VISTA_SUBMERSA; j++) {
    for (let i = -VISTA_SUBMERSA; i <= VISTA_SUBMERSA; i++) {
      if (!ehMarFundo(celulaEm(c.cx + i, c.cz + j))) return true;
    }
  }
  return false;
}

// Monta um pedaço quadrado do mundo, sem o mar fundo. As posições são relativas ao centro do pedaço.
export function montarPedaco(cx0, cz0, tamanho) {
  const chao = { posicoes: [], uvs: [] };
  const agua = { posicoes: [], cores: [] };
  const meio = (tamanho * CELULA) / 2;

  for (let j = 0; j < tamanho; j++) {
    for (let i = 0; i < tamanho; i++) {
      const c = celulaEm(cx0 + i, cz0 + j);
      const fundo = ehMarFundo(c);
      if (fundo && !fundoVisivel(c)) continue;
      const x0 = i * CELULA - meio;
      const z0 = j * CELULA - meio;
      const cantoX = [x0, x0 + CELULA, x0 + CELULA, x0];
      const cantoZ = [z0, z0, z0 + CELULA, z0 + CELULA];

      const u0 = (c.cx * 8) / ATLAS.largura;
      const u1 = ((c.cx + 1) * 8) / ATLAS.largura;
      const v0 = 1 - c.cz / GRADE;
      const v1 = 1 - (c.cz + 1) / GRADE;
      const cantoU = [u0, u1, u1, u0];
      const cantoV = [v0, v0, v1, v1];
      const ordem = diagonalNoroeste(c.cantos) ? [NO, SO, SE, NO, SE, NE] : [NO, SO, NE, NE, SO, SE];
      for (const k of ordem) {
        chao.posicoes.push(cantoX[k], c.cantos[k] * ALTURA_NIVEL, cantoZ[k]);
        chao.uvs.push(cantoU[k], cantoV[k]);
      }

      if (fundo) continue; // a superfície vem de faixasDeMarFundo()

      const linha = PAREDES.indexOf(materialDaParede(c));
      for (const l of LADOS) {
        const viz = celulaEm(c.cx + l.dx, c.cz + l.dz);
        const topoE = c.cantos[l.esq];
        const topoD = c.cantos[l.dir];
        const baseE = Math.min(topoE, viz.cantos[l.vizEsq]);
        const baseD = Math.min(topoD, viz.cantos[l.vizDir]);
        // Uma fatia por nível, para os blocos aparecerem empilhados
        for (let k = Math.min(baseE, baseD); k < Math.max(topoE, topoD); k++) {
          const f = [
            [l.esq, limitar(topoE, k, k + 1)],
            [l.esq, limitar(baseE, k, k + 1)],
            [l.dir, limitar(baseD, k, k + 1)],
            [l.dir, limitar(topoD, k, k + 1)]
          ];
          if (f[0][1] === f[1][1] && f[2][1] === f[3][1]) continue;
          const eTopo = k + 1 === Math.max(topoE, topoD) ? 0 : 1;
          for (const tri of [[0, 1, 2], [0, 2, 3]]) {
            const [a, b, d] = tri.map((n) => f[n]);
            // Rampa deixa um dos dois triângulos sem área
            if ((a[0] === b[0] && a[1] === b[1]) || (b[0] === d[0] && b[1] === d[1])) continue;
            for (const n of tri) {
              const [canto, nivel] = f[n];
              chao.posicoes.push(cantoX[canto], nivel * ALTURA_NIVEL, cantoZ[canto]);
              // Meio pixel de margem, para um ladrilho não vazar no outro
              const px = ATLAS.mapa + eTopo * ATLAS.ladrilho + (n < 2 ? 0.5 : ATLAS.ladrilho - 0.5);
              const py = linha * ATLAS.ladrilho + limitar((k + 1 - nivel) * ATLAS.ladrilho, 0.5, ATLAS.ladrilho - 0.5);
              chao.uvs.push(px / ATLAS.largura, 1 - py / ATLAS.altura);
            }
          }
        }
      }

      if (temAgua(c)) {
        const cor = c.type === 'ocean' ? [0.1, 0.36, 0.85] : [0.3, 0.7, 0.95];
        const nivelAgua = c.nivel < 0 ? 0 : c.nivel + 1;
        const y = (nivelAgua - FOLGA_AGUA) * ALTURA_NIVEL;
        for (const k of [NO, SO, SE, NO, SE, NE]) {
          agua.posicoes.push(cantoX[k], y, cantoZ[k]);
          agua.cores.push(...cor);
        }
        // Queda d'água onde o rio, ou a lava ao lado, fica mais baixo
        for (const l of LADOS) {
          const viz = celulaEm(c.cx + l.dx, c.cz + l.dz);
          const yViz = (temAgua(viz) ? (viz.nivel < 0 ? 0 : viz.nivel + 1) - FOLGA_AGUA : viz.nivel) * ALTURA_NIVEL;
          if (yViz >= y) continue;
          for (const [k, h] of [[l.esq, y], [l.esq, yViz], [l.dir, yViz], [l.esq, y], [l.dir, yViz], [l.dir, y]]) {
            agua.posicoes.push(cantoX[k] + l.dx * 0.03, h, cantoZ[k] + l.dz * 0.03);
            agua.cores.push(0.75, 0.92, 1);
          }
        }
      }
    }
  }
  return { chao, agua };
}
