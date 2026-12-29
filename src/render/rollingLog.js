// Curvatura "rolling log": afasta do jogador = desce no horizonte.
import { ATMOSFERA, NEBLINA_GLSL } from './atmosfera.js';
import { CURVATURA_PADRAO, queda } from '../world/curvatura.js';
const THREE = globalThis.THREE;

export const rollingLogUniforms = {
  uPlayerPos: { value: new THREE.Vector3() },
  uCurve: { value: CURVATURA_PADRAO },
  uAlturaDoGrupo: { value: 0 }
};

// Abre um furo redondo no que fica entre a câmera e o grupo, para nenhuma casa esconder os personagens
const FURO = {
  vertice: `
    vec4 grupo = viewMatrix * vec4(uPlayerPos.x, uAlturaDoGrupo + 0.8, uPlayerPos.z, 1.0);
    vGrupo = vec3(grupo.xy, -grupo.z);
    vTela = vec3(gl_Position.x / projectionMatrix[0][0], gl_Position.y / projectionMatrix[1][1], gl_Position.w);
  `,
  fragmento: `
    if (vTela.z < vGrupo.z - 1.2) {
      float longe = length(vTela.xy / vTela.z * vGrupo.z - vGrupo.xy);
      if (longe < 2.0 || (longe < 2.7 && mod(floor(gl_FragCoord.x / 2.0) + floor(gl_FragCoord.y / 2.0), 2.0) < 1.0)) discard;
    }
  `
};

// neblina: quanto da cor do ar cobre o objeto mais distante, de 0 a 1. Nunca 1 em terra: a silhueta tem de aparecer.
export function applyRollingLogShader(material, { neblina = 0.84, abreParaOGrupo = false } = {}) {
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
    if (abreParaOGrupo) {
      const passa = 'varying vec3 vTela;\nvarying vec3 vGrupo;\n';
      shader.uniforms.uAlturaDoGrupo = rollingLogUniforms.uAlturaDoGrupo;
      shader.vertexShader = `uniform float uAlturaDoGrupo;\n${passa}` + shader.vertexShader.replace('// Conta a partir do grupo', `${FURO.vertice}\n// Conta a partir do grupo`);
      shader.fragmentShader = passa + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${FURO.fragmento}`);
    }
  };
  // Sem isto o Three.js reaproveita o programa de outro material igual, sem o furo
  if (abreParaOGrupo) material.customProgramCacheKey = () => 'abre-para-o-grupo';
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
