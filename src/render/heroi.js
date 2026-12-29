import { segurar } from '../core/empunhar.js';
import { descidaDoQuadril } from '../core/poses.js';
import { PECAS, TEXTURA_PX } from '../data/heroi.js';
import { ITENS } from '../data/itens.js';
import { criarItem } from './itens.js';
import { descartar, geometriaDaPeca, texturaDePixels } from './modelos.js';
const THREE = globalThis.THREE;

const COR = {
  pele: '#d69c6c', peleEscura: '#b0744a', cabelo: '#6b3a1c', cabeloEscuro: '#4a2611', cabeloClaro: '#8a5128',
  pano: '#727a4e', panoEscuro: '#565d39', panoClaro: '#8a9263', remendo: '#8a6a45', linha: '#3a3322',
  calca: '#5b4a3c', calcaEscura: '#44372c', corda: '#d8c48c', cordaEscura: '#8f7a45',
  couro: '#6b4423', couroEscuro: '#472b14', olho: '#1e293b', iris: '#2f6fd0', branco: '#ffffff', boca: '#a4553f'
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

  // Nas peças sem quina na frente, cada lado tem sua faixa. Tronco: a frente vai de x = 32 a 48.
  // Camisa de pano cru com gola aberta, cordão, remendo e corda na cintura
  r('pano', 0, 48, 96, 40);
  for (const x of [5, 19, 27, 52, 60, 74, 86]) { r('panoEscuro', x, 56, 1, 17); r('panoEscuro', x + 2, 80, 1, 7); }
  for (const x of [11, 35, 45, 67, 80]) r('panoClaro', x, 58, 1, 14);
  for (let i = 0; i < 7; i++) { r('pele', 33 + i, 48 + i, 14 - i * 2, 1); r('panoEscuro', 32 + i, 48 + i, 1, 2); r('panoEscuro', 47 - i, 48 + i, 1, 2); }
  for (const y of [56, 59]) { r('linha', 38, y, 1, 1); r('linha', 40, y + 1, 1, 1); r('linha', 39, y, 1, 3); }
  r('remendo', 50, 63, 7, 7);
  for (const [x, y] of [[49, 64], [49, 68], [57, 64], [57, 68], [52, 62], [55, 62], [52, 70], [55, 70]]) r('linha', x, y, 1, 1);
  r('corda', 0, 74, 96, 3);
  for (let x = 0; x < 96; x += 3) r('cordaEscura', x, 75, 1, 2);
  r('corda', 42, 73, 4, 5); // nó e pontas
  r('corda', 42, 78, 1, 6);
  r('corda', 45, 78, 1, 4);
  r('panoEscuro', 0, 86, 96, 2);

  // Manga curta, com a barra dobrada
  r('pano', 0, 88, 32, 24);
  for (const x of [3, 14, 21, 28]) r('panoEscuro', x, 92, 1, 13);
  r('panoClaro', 0, 106, 32, 4);
  r('panoEscuro', 0, 105, 32, 1);
  r('pele', 0, 110, 32, 2);

  // Antebraço e mão, sem luvas
  r('pele', 32, 88, 32, 32);
  for (let x = 34; x < 64; x += 4) r('peleEscura', x, 114, 1, 6); // dedos

  // Calça
  r('calca', 64, 88, 32, 32);
  for (const x of [64, 71, 80, 87]) r('calcaEscura', x, 88, 1, 32);
  r('remendo', 74, 111, 5, 6);
  for (const y of [111, 114, 116]) { r('linha', 73, y, 1, 1); r('linha', 79, y, 1, 1); }

  // Calça até o meio da canela e, no pé, a sandália pintada. A frente vai de x = 104 a 112.
  r('pele', 96, 88, 32, 40);
  r('calca', 96, 88, 32, 14);
  r('calcaEscura', 96, 101, 32, 1);
  for (let x = 97; x < 128; x += 5) r('calca', x, 102, 2, 1); // barra desfiada
  r('couro', 96, 114, 32, 2); // tira do tornozelo
  r('couro', 107, 116, 2, 8);
  r('couro', 96, 120, 24, 2); // tira do peito do pé
  r('couro', 120, 116, 8, 9); // calcanhar
  for (const x of [105, 107, 109, 111]) r('peleEscura', x, 123, 1, 2); // dedos
  r('couroEscuro', 96, 125, 32, 3); // sola

  // Mechas
  r('cabelo', 0, 112, 32, 16);
  for (let x = 1; x < 32; x += 8) { r('cabeloClaro', x, 114, 2, 12); r('cabeloEscuro', x + 4, 116, 2, 12); }

  return texturaDePixels(canvas);
}

export function criarHeroi() {
  const heroi = new THREE.Group();
  const map = pintarTextura();
  // O brilho próprio tira o verde que a luz do chão joga no queixo
  const material = new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: 0x5a2c48 });
  const corpo = new THREE.Group();
  heroi.add(corpo);
  const juntas = { corpo };
  for (const peca of PECAS) {
    const malha = new THREE.Mesh(geometriaDaPeca(peca, TEXTURA_PX), material);
    malha.name = peca.nome;
    malha.position.set(...peca.pos);
    malha.castShadow = true;
    juntas[peca.pai ?? 'corpo'].add(malha);
    juntas[peca.nome] = malha;
  }
  // Os gestos guardam o horário em que começaram, ou null
  heroi.userData = {
    juntas, alturas: new Map(corpo.children.map((m) => [m, m.position.y])),
    arma: null, estilo: null,
    soco: null, contra: null, esquiva: null, parry: null, dano: null, queda: null
  };
  return heroi;
}

const MEIA_ESPESSURA = 0.17; // do corpo deitado, para ele não entrar no chão

// Põe o item na mão do Herói, ou nada com id null
export function equipar(heroi, id) {
  const dados = heroi.userData;
  if (dados.arma) {
    dados.juntas.tronco.remove(dados.arma);
    descartar(dados.arma);
  }
  dados.arma = id ? criarItem(id) : null;
  dados.estilo = id ? ITENS[id].estilo : null;
  if (dados.arma) dados.juntas.tronco.add(dados.arma);
}

export function posar(heroi, poseInteira) {
  const { juntas, alturas, arma: espada, estilo } = heroi.userData;
  const { desloca = [0, 0, 0], arma, fio, ...pose } = segurar(poseInteira, estilo);
  if (espada) {
    espada.position.set(...arma);
    espada.rotation.set(...fio);
  }
  juntas.corpo.rotation.set(0, 0, 0);
  for (const [nome, angulos] of Object.entries(pose)) juntas[nome].rotation.set(...angulos);
  juntas.corpo.position.set(...desloca);
  juntas.corpo.position.y += Math.abs(Math.sin(juntas.corpo.rotation.x)) * MEIA_ESPESSURA;
  const desce = descidaDoQuadril(pose);
  for (const [malha, y] of alturas) malha.position.y = y - desce;
}
