// Modelos de blocos feitos de várias peças coloridas, juntas em uma geometria só: um desenho por modelo.
const THREE = globalThis.THREE;

export const peca = (geo, cor, [x, y, z], [rx, ry, rz] = [0, 0, 0]) => ({
  geo: geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z),
  cor
});
export const caixa = (cor, [l, a, p], pos, giro) => peca(new THREE.BoxGeometry(l, a, p), cor, pos, giro);
export const cone = (cor, raio, altura, lados, pos, giro) => peca(new THREE.ConeGeometry(raio, altura, lados), cor, pos, giro);
export const tubo = (cor, cima, baixo, altura, lados, pos, giro) =>
  peca(new THREE.CylinderGeometry(cima, baixo, altura, lados), cor, pos, giro);
export const bola = (cor, raio, [ex, ey, ez], pos, giro) =>
  peca(new THREE.IcosahedronGeometry(raio, 1).scale(ex, ey, ez), cor, pos, giro);

// A sombra sai do lado de cima das peças, porque o de baixo não existe (ver faceUtil).
export const materialDeCores = () => new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.FrontSide });

// Fora os triângulos sem área e os virados para o chão: a câmera está sempre acima.
const [a, b, d] = [0, 1, 2].map(() => new THREE.Vector3());
function faceUtil(p, i) {
  a.fromArray(p, i);
  b.fromArray(p, i + 3);
  d.fromArray(p, i + 6);
  const n = d.sub(b).cross(a.sub(b));
  const area = n.length();
  return area > 1e-7 && n.y / area > -0.9;
}

// A cor de cada peça fica guardada nos vértices: usar com vertexColors.
export function juntar(pecas) {
  const posicoes = [];
  const cores = [];
  for (const { geo, cor } of pecas) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const c = new THREE.Color(cor);
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 9) {
      if (!faceUtil(p, i)) continue;
      for (let k = i; k < i + 9; k++) posicoes.push(p[k]);
      for (let k = 0; k < 3; k++) cores.push(c.r, c.g, c.b);
    }
    g.dispose();
    geo.dispose();
  }
  const junta = new THREE.BufferGeometry();
  junta.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  junta.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  junta.computeVertexNormals();
  return junta;
}

// Troca as peças soltas de um grupo por uma só, com a mesma aparência. Grupos e peças com nome ficam de fora:
// são as partes que se mexem sozinhas.
export function fundir(grupo, material) {
  const soltas = grupo.children.filter((m) => m.isMesh && !m.name);
  const pecas = soltas.map((m) => {
    m.updateMatrix();
    return { geo: m.geometry.applyMatrix4(m.matrix), cor: m.material.color.getHex() };
  });
  for (const m of soltas) {
    grupo.remove(m);
    m.material.dispose();
  }
  const mesh = new THREE.Mesh(juntar(pecas), material);
  mesh.castShadow = true;
  grupo.add(mesh);
  return mesh;
}
