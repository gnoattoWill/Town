import { ITENS, TEXTURA_ESPADA_PX } from '../data/itens.js';
import { geometriaDaPeca, texturaDePixels } from './modelos.js';
import { applyRollingLogShader } from './rollingLog.js';
const THREE = globalThis.THREE;

let texturaDaEspada = null; // a mesma para todas as espadas

function pintarEspada() {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURA_ESPADA_PX;
  canvas.height = TEXTURA_ESPADA_PX;
  const ctx = canvas.getContext('2d');
  const r = (cor, x, y, l, a) => { ctx.fillStyle = cor; ctx.fillRect(x, y, l, a); };
  // Lâmina: os lados largos em x = 0 e 8, os fios em x = 4 e 12
  r('#b8c2cf', 0, 0, 16, 64);
  for (const x of [0, 8]) { r('#dfe6ee', x, 0, 1, 64); r('#dfe6ee', x + 3, 0, 1, 64); r('#7d8896', x + 1, 14, 2, 50); }
  for (const x of [4, 12]) r('#f4f7fa', x, 0, 4, 64);
  // Guarda de latão
  r('#c9962e', 16, 0, 16, 16);
  r('#8f661a', 16, 12, 16, 4);
  // Cabo com tiras de couro e pomo de latão
  r('#6b4423', 16, 16, 16, 48);
  for (let y = 18; y < 52; y += 5) r('#472b14', 16, y, 16, 2);
  r('#c9962e', 16, 52, 16, 12);
  return texturaDePixels(canvas);
}

// noChao: usa a curvatura do mapa
export function criarItem(id, noChao = false) {
  texturaDaEspada ??= pintarEspada();
  const material = new THREE.MeshLambertMaterial({ map: texturaDaEspada, emissiveMap: texturaDaEspada, emissive: 0x404040 });
  if (noChao) applyRollingLogShader(material);
  const espada = new THREE.Group();
  for (const peca of ITENS[id].pecas) {
    const malha = new THREE.Mesh(geometriaDaPeca(peca, TEXTURA_ESPADA_PX), material);
    malha.castShadow = true;
    espada.add(malha);
  }
  if (!noChao) return espada;
  // Deitada, com o lado largo para cima
  espada.rotation.z = -Math.PI / 2;
  espada.position.y = 0.06;
  const deitada = new THREE.Group();
  deitada.add(espada);
  return deitada;
}

// Desenho do item para o inventário, em 32 x 32 pixels
export function desenharIcone(canvas, id) {
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const p = (cor, x, y, l = 1, a = 1) => { ctx.fillStyle = cor; ctx.fillRect(x, y, l, a); };
  const tamanho = ITENS[id].estilo === 'longa' ? 19 : 12;
  const [x0, y0] = ITENS[id].estilo === 'longa' ? [9, 22] : [12, 19]; // onde a lâmina começa
  for (let i = 0; i < tamanho; i++) {
    p('#7d8896', x0 + i, y0 - i, 2, 2);
    p('#dfe6ee', x0 + i, y0 - i - 1, 2, 1);
    p('#f4f7fa', x0 + i - 1, y0 - i - 1);
  }
  for (let i = -3; i <= 3; i++) p('#c9962e', x0 + i, y0 + i, 2, 2);
  const cabo = ITENS[id].estilo === 'longa' ? 6 : 4;
  for (let i = 1; i <= cabo; i++) p(i % 2 ? '#6b4423' : '#472b14', x0 - i, y0 + i, 2, 2);
  p('#c9962e', x0 - cabo - 1, y0 + cabo + 1, 3, 2);
}
