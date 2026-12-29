// Curvatura "rolling log": afasta do jogador = desce no horizonte.
import { ATMOSFERA, NEBLINA_GLSL } from './atmosfera.js';
import { CURVATURA_PADRAO, queda } from '../world/curvatura.js';
const THREE = globalThis.THREE;

export const rollingLogUniforms = {
  uPlayerPos: { value: new THREE.Vector3() },
  uCurve: { value: CURVATURA_PADRAO }
};

// neblina: quanto da cor do ar cobre o objeto mais distante, de 0 a 1. Nunca 1 em terra: a silhueta tem de aparecer.
export function applyRollingLogShader(material, { neblina = 0.84 } = {}) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPlayerPos = rollingLogUniforms.uPlayerPos;
    shader.uniforms.uCurve = rollingLogUniforms.uCurve;
    shader.vertexShader = 'uniform vec3 uPlayerPos;\nuniform float uCurve;\nvarying float vDistancia;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `
      #include <worldpos_vertex>
      vec4 rlWorldPos = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        rlWorldPos = instanceMatrix * rlWorldPos;
      #endif
      rlWorldPos = modelMatrix * rlWorldPos;
      float dz = rlWorldPos.z - uPlayerPos.z;
      rlWorldPos.y -= dz * dz * uCurve;
      gl_Position = projectionMatrix * viewMatrix * rlWorldPos;
      // Conta a partir do grupo e só para a frente: perto dele tudo fica nítido, com qualquer zoom
      vDistancia = length(vec2((rlWorldPos.x - uPlayerPos.x) * 0.7, min(dz, 0.0)));
      `
    );
    shader.uniforms.uCorAr = ATMOSFERA.uCorAr;
    shader.uniforms.uForcaAr = ATMOSFERA.uForcaAr;
    shader.uniforms.uNeblina = { value: neblina };
    shader.fragmentShader = NEBLINA_GLSL.declaracoes + shader.fragmentShader.replace(
      '#include <fog_fragment>',
      NEBLINA_GLSL.aplicar
    );
  };
  material.needsUpdate = true;
  return material;
}

// O Three.js decide o que está fora da tela sem saber da curvatura e apagaria objetos distantes.
// Aqui a conta usa a posição já curvada. Chamar mirar() uma vez por quadro, depois de mover a câmera.
const visao = new THREE.Frustum();
const matriz = new THREE.Matrix4();
const esfera = new THREE.Sphere();

export function mirar(camera) {
  camera.updateMatrixWorld();
  visao.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
}

export function apareceNaTela(x, y, z, raio) {
  const dz = z - rollingLogUniforms.uPlayerPos.value.z;
  esfera.center.set(x, y - queda(dz, rollingLogUniforms.uCurve.value), z);
  esfera.radius = raio;
  return visao.intersectsSphere(esfera);
}

// Longe do grupo a sombra cai fora da área iluminada e os detalhes somem na silhueta: desligar poupa desenhos.
const ALCANCE_DOS_DETALHES = 32;
export function detalheSoPerto(objeto) {
  const p = rollingLogUniforms.uPlayerPos.value;
  const perto = Math.hypot(objeto.position.x - p.x, objeto.position.z - p.z) < ALCANCE_DOS_DETALHES;
  if (objeto.userData.perto === perto) return;
  objeto.userData.perto = perto;
  objeto.traverse((o) => {
    o.userData.fazSombra ??= o.castShadow;
    o.castShadow = perto && o.userData.fazSombra;
    if (o.name === 'Detalhe' || o.name === 'Indicator') o.visible = perto;
  });
}

// Para objetos cuja visibilidade é decidida por apareceNaTela().
export function semCorteAutomatico(objeto) {
  objeto.traverse((o) => { o.frustumCulled = false; });
  return objeto;
}
