// O "!" que flutua sobre quem tem missão: amarelo para missão nova, verde para receber o prêmio.
import { applyRollingLogShader } from './rollingLog.js';
import { caixa, juntar } from './pecas.js';
const THREE = globalThis.THREE;

let feito = null;
export function criarMarca() {
  feito ??= {
    geo: juntar([caixa(0xffffff, [0.26, 0.62, 0.26], [0, 0.62, 0]), caixa(0xffffff, [0.26, 0.24, 0.26], [0, 0.1, 0])]),
    nova: applyRollingLogShader(new THREE.MeshBasicMaterial({ color: 0xfacc15 })),
    pronta: applyRollingLogShader(new THREE.MeshBasicMaterial({ color: 0x4ade80 }))
  };
  const mesh = new THREE.Mesh(feito.geo, feito.nova);
  mesh.frustumCulled = false;
  mesh.userData.pintar = (qual) => { mesh.material = feito[qual]; };
  return mesh;
}
