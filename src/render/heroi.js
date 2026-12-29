import { malhaDaPeca } from '../core/malha.js';
import { descidaDoQuadril } from '../core/poses.js';
import { PECAS, TEXTURA_PX } from '../data/heroi.js';
const THREE = globalThis.THREE;

const COR = {
  pele: '#e8b88a', peleEscura: '#c98f62', cabelo: '#6b3a1c', cabeloEscuro: '#4a2611', cabeloClaro: '#8a5128',
  tunica: '#2f6fd0', tunicaEscura: '#1f4f9c', borda: '#e0b020', camisa: '#e5e7eb',
  couro: '#6b4423', couroEscuro: '#472b14', calca: '#3b4254', calcaEscura: '#2a3040',
  capa: '#c02626', capaEscura: '#8f1818', olho: '#1e293b', iris: '#2f6fd0', branco: '#ffffff', boca: '#a4553f'
};

// Pinta rosto, cabelo e roupas. As posições seguem a "area" de cada peça em src/data/heroi.js.
function pintarTextura() {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURA_PX;
  canvas.height = TEXTURA_PX;
  const ctx = canvas.getContext('2d');
  const r = (cor, x, y, l, a) => { ctx.fillStyle = COR[cor]; ctx.fillRect(x, y, l, a); };

  // Cabeça: o rosto fica no meio (x = 64) e a nuca nas pontas
  r('pele', 0, 0, 128, 48);
  r('peleEscura', 40, 45, 48, 3);
  r('cabelo', 0, 0, 128, 12);
  for (let x = 34; x < 94; x += 6) r('cabelo', x, 12, 4, 2 + ((x / 2) % 3) * 2); // franja
  r('cabelo', 0, 0, 34, 41);
  r('cabelo', 94, 0, 34, 41);
  for (const x of [34, 91]) r('cabelo', x, 12, 3, 16); // costeletas
  for (let x = 2; x < 128; x += 7) {
    const fundo = x < 32 || x > 94 ? 38 : 9;
    r('cabeloEscuro', x, 2, 1, fundo);
    r('cabeloClaro', x + 3, 1, 1, fundo - 5);
  }
  for (const [x, dentro] of [[52, 1], [70, 0]]) {
    r('cabeloEscuro', x - 1, 14, 8, 2); // sobrancelha
    r('branco', x, 18, 6, 10);
    r('olho', x + dentro, 18, 5, 10);
    r('iris', x + dentro + 1, 23, 3, 4);
    r('branco', x + dentro + 1, 19, 2, 3);
    r('olho', x - 1, 17, 8, 1);
  }
  r('peleEscura', 63, 28, 2, 3);
  r('boca', 60, 35, 8, 1);
  for (const x of [37, 88]) r('peleEscura', x, 22, 3, 7); // orelhas

  // Tronco: túnica com gola, faixa no peito e cinto
  r('tunica', 0, 48, 96, 40);
  for (const x of [0, 28, 66, 92]) r('tunicaEscura', x, 58, 3, 16);
  r('camisa', 40, 48, 16, 5);
  r('pele', 43, 48, 10, 3);
  for (let i = 0; i < 6; i++) { r('borda', 40 + i, 50 + i, 2, 2); r('borda', 54 - i, 50 + i, 2, 2); }
  r('borda', 47, 56, 2, 18);
  r('couro', 0, 74, 96, 5);
  r('couroEscuro', 0, 78, 96, 1);
  r('borda', 44, 73, 8, 7);
  r('couroEscuro', 46, 75, 4, 3);
  r('tunicaEscura', 0, 79, 96, 2);
  r('borda', 0, 86, 96, 2);

  // Capa
  r('capa', 96, 48, 32, 40);
  for (const x of [100, 109, 118, 125]) r('capaEscura', x, 54, 2, 31);
  r('borda', 96, 85, 32, 3);
  r('borda', 96, 48, 32, 2);

  // Manga
  r('tunica', 0, 88, 32, 24);
  r('borda', 0, 90, 32, 2);
  r('tunicaEscura', 0, 98, 32, 1);
  r('camisa', 0, 108, 32, 4);

  // Antebraço, faixa no pulso e mão
  r('pele', 32, 88, 32, 32);
  r('couro', 32, 98, 32, 12);
  for (const y of [100, 104, 108]) r('couroEscuro', 32, y, 32, 1);
  for (let x = 34; x < 64; x += 4) r('peleEscura', x, 114, 1, 6); // dedos

  // Calça
  r('calca', 64, 88, 32, 32);
  r('calcaEscura', 64, 88, 4, 32);
  r('calcaEscura', 92, 88, 4, 32);
  r('calcaEscura', 76, 113, 8, 2);

  // Canela e bota
  r('calca', 96, 88, 32, 6);
  r('couro', 96, 94, 32, 34);
  r('borda', 96, 94, 32, 2);
  for (const y of [101, 106, 111]) r('couroEscuro', 108, y, 8, 1); // cadarço
  r('couroEscuro', 96, 125, 32, 3); // sola

  // Mechas
  r('cabelo', 0, 112, 32, 16);
  for (let x = 1; x < 32; x += 8) { r('cabeloClaro', x, 114, 2, 12); r('cabeloEscuro', x + 4, 116, 2, 12); }

  const textura = new THREE.CanvasTexture(canvas);
  textura.magFilter = THREE.NearestFilter;
  textura.minFilter = THREE.NearestFilter;
  textura.generateMipmaps = false;
  return textura;
}

export function criarHeroi() {
  const heroi = new THREE.Group();
  const map = pintarTextura();
  // O brilho próprio tira o verde que a luz do chão joga no queixo
  const material = new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: 0x5a2c48, side: THREE.DoubleSide });
  const juntas = {};
  for (const peca of PECAS) {
    const { posicoes, uvs } = malhaDaPeca(peca, TEXTURA_PX);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const malha = new THREE.Mesh(geo, material);
    malha.name = peca.nome;
    malha.position.set(...peca.pos);
    malha.castShadow = true;
    (peca.pai ? juntas[peca.pai] : heroi).add(malha);
    juntas[peca.nome] = malha;
  }
  heroi.userData = { juntas, alturas: new Map(heroi.children.map((m) => [m, m.position.y])), soco: null, esquiva: null };
  return heroi;
}

export function posar(heroi, pose) {
  const { juntas, alturas } = heroi.userData;
  for (const [nome, angulos] of Object.entries(pose)) juntas[nome].rotation.set(...angulos);
  const desce = descidaDoQuadril(pose);
  for (const [malha, y] of alturas) malha.position.y = y - desce;
}
