// Movimento da arma e do corpo no ataque, e o rastro que a arma deixa. Os quadros ficam em src/data/movimento.js.
// Quem chama informa o progresso, de 0 a 1.
import { CONJURAR, JEITOS } from '../data/movimento.js';
const THREE = globalThis.THREE;

const PONTOS = 14; // do rastro
const PASSO = 0.05; // quanto do golpe há entre um ponto e o outro
const matriz = new THREE.Matrix4();
const giro = new THREE.Quaternion();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const lugar = new THREE.Vector3();
const UM = new THREE.Vector3(1, 1, 1);
const ponta = new THREE.Vector3();
const PARADO = [0, 0, 0, 0, 0, 0];

// Faixa que segue a ponta da arma e some no fim. Um desenho só, e só durante o golpe.
export function criarRastro() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS * 6), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PONTOS * 8), 4)); // o quarto número é a transparência
  const faces = [];
  for (let i = 0; i < PONTOS - 1; i++) faces.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  geo.setIndex(faces);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.name = 'SlashArc';
  m.frustumCulled = false;
  m.visible = false;
  return m;
}

function quadroEm(quadros, t) {
  let i = 1;
  while (i < quadros.length - 1 && t > quadros[i][0]) i++;
  const [a, b] = [quadros[i - 1], quadros[i]];
  const f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  return a.map((v, k) => v + (b[k] - v) * f);
}

// base: para onde o corpo olha, ou null para mexer só a arma (no mapa, o corpo segue quem anda)
function aplicar(mesh, [, altura, lado, avanco, inclina, torce], base) {
  const pivo = mesh.getObjectByName('SlashPivot');
  pivo.rotation.set(altura, lado, 0);
  pivo.position.z = avanco;
  if (base === null) return;
  mesh.rotation.x = inclina;
  mesh.rotation.y = base + torce;
}

export const jeitoDaArma = (mesh) => JEITOS[mesh.getObjectByName('SlashPivot').userData.modelo];

// Do descanso até o preparo do golpe
export function armarGolpe(mesh, { quadros }, p, base) {
  aplicar(mesh, PARADO.map((v, k) => v + (quadros[0][k] - v) * p), base);
}

export function posarGolpe(mesh, { quadros, fita }, t, base, cor) {
  aplicar(mesh, quadroEm(quadros, t), base);
  const rastro = mesh.getObjectByName('SlashArc');
  const pivo = mesh.getObjectByName('SlashPivot');
  const pos = rastro.geometry.attributes.position;
  const cores = rastro.geometry.attributes.color;
  const agora = quadroEm(quadros, t);
  for (let i = 0; i < PONTOS; i++) {
    const q = quadroEm(quadros, Math.max(0, t - i * PASSO));
    // O rastro anda junto com o corpo: o que o corpo já girou desde então entra na conta
    euler.set(q[1], q[2] + (base === null ? 0 : q[5] - agora[5]), 0);
    matriz.compose(lugar.set(0, pivo.position.y, q[3]), giro.setFromEuler(euler), UM);
    fita.forEach((f, k) => {
      ponta.fromArray(f).applyMatrix4(matriz);
      pos.setXYZ(i * 2 + k, ponta.x, ponta.y, ponta.z);
      const fraco = (1 - i / (PONTOS - 1)) ** 0.7;
      cores.setXYZW(i * 2 + k, cor.r, cor.g, cor.b, fraco * (k ? 1 : 0.45));
    });
  }
  pos.needsUpdate = cores.needsUpdate = true;
  rastro.material.opacity = 1;
  rastro.visible = true;
}

export function sumirRastro(mesh, p) {
  const rastro = mesh.getObjectByName('SlashArc');
  rastro.material.opacity = 1 - p;
  rastro.visible = p < 1;
}

export const posarMagia = (mesh, p, base) => aplicar(mesh, quadroEm(CONJURAR.quadros, p), base);
export const erguerArma = (mesh, p, base) => armarGolpe(mesh, CONJURAR, p, base);

// Ponta da arma, em coordenadas do mundo
export const pontaDaArma = (mesh) =>
  mesh.getObjectByName('SlashPivot').localToWorld(new THREE.Vector3().fromArray(jeitoDaArma(mesh).fita[1]));

// Corpo de volta ao normal
export function endireitar(mesh, base) {
  mesh.rotation.set(0, base, 0);
  mesh.position.y = 0;
}

// Tranco de quem leva o golpe: joga o corpo para trás e volta
export function posarTranco(mesh, forca, p) {
  mesh.rotation.order = 'YXZ';
  mesh.rotation.x = -forca * Math.sin(Math.PI * Math.min(1, p) ** 0.6);
}
