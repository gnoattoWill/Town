import { malhaDaPeca } from '../core/malha.js';
import { CORPO_SLIME } from '../data/slime.js';
import { applyRollingLogShader } from './rollingLog.js';
const THREE = globalThis.THREE;

export function texturaDePixels(canvas) {
  const textura = new THREE.CanvasTexture(canvas);
  textura.magFilter = THREE.NearestFilter;
  textura.minFilter = THREE.NearestFilter;
  textura.generateMipmaps = false;
  return textura;
}

export function geometriaDaPeca(peca, texturaPx) {
  const { posicoes, uvs } = malhaDaPeca(peca, texturaPx);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

const SLIME_PX = 128;
const texturasDeSlime = new Map(); // uma por cor, usada por todos os slimes dela

function texturaDeSlime(cor) {
  if (texturasDeSlime.has(cor)) return texturasDeSlime.get(cor);
  const canvas = document.createElement('canvas');
  canvas.width = SLIME_PX;
  canvas.height = SLIME_PX;
  const ctx = canvas.getContext('2d');
  const r = (c, x, y, l, a) => { ctx.fillStyle = c; ctx.fillRect(x, y, l, a); };
  const tom = (outra, quanto) => `#${new THREE.Color(cor).multiplyScalar(0.82).lerp(new THREE.Color(outra), quanto).getHexString()}`;
  const [base, claro, escuro, fundo] = [tom(0x000000, 0), tom(0xffffff, 0.28), tom(0x000000, 0.2), tom(0x000000, 0.38)];

  // Do topo (y = 0) ao chão (y = 64); o rosto fica no meio (x = 64)
  r(base, 0, 0, 128, 64);
  r(claro, 0, 0, 128, 10);
  for (let x = 0; x < 128; x += 8) r(claro, x, 10, 4, 3 + ((x * 5) % 7));
  r(escuro, 0, 50, 128, 14);
  for (let x = 0; x < 128; x += 8) r(escuro, x + 2, 47 - ((x * 3) % 5), 4, 6);
  r(fundo, 0, 59, 128, 5);
  for (const [x, y, t] of [[14, 30, 3], [24, 42, 2], [34, 24, 2], [98, 36, 3], [110, 26, 2], [118, 44, 3], [88, 48, 2]]) {
    r(claro, x, y, t, t); // bolhas
  }
  r('#ffffff', 40, 21, 5, 2); // brilho
  r('#ffffff', 39, 23, 2, 4);
  for (const [x, dentro] of [[53, 1], [69, 0]]) {
    r('#ffffff', x, 28, 6, 12);
    r('#1e293b', x + dentro, 28, 5, 12);
    r('#ffffff', x + dentro + 1, 30, 2, 3);
    r('#1e293b', x - 1, 27, 8, 1);
  }
  r('#1e293b', 60, 44, 8, 1); // boca
  r('#1e293b', 59, 43, 1, 1);
  r('#1e293b', 68, 43, 1, 1);

  const textura = texturaDePixels(canvas);
  texturasDeSlime.set(cor, textura);
  return textura;
}

export function buildSlimeMesh(color, applyShader = true) {
  const group = new THREE.Group();
  const map = texturaDeSlime(color);
  const material = new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: 0x383838 });
  if (applyShader) applyRollingLogShader(material);
  const body = new THREE.Mesh(geometriaDaPeca(CORPO_SLIME, SLIME_PX), material);
  body.name = 'SlimeBody';
  body.castShadow = true;
  group.add(body);
  return group;
}

// Libera a memória de vídeo de um modelo que não será mais usado.
export function descartar(objeto) {
  objeto.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
}
