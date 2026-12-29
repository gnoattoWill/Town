// Curvatura "rolling log": afasta do jogador = desce no horizonte.
import { CURVATURA_PADRAO, queda } from '../world/curvatura.js';
const THREE = globalThis.THREE;

export const rollingLogUniforms = {
  uPlayerPos: { value: new THREE.Vector3() },
  uCurve: { value: CURVATURA_PADRAO }
};

export function applyRollingLogShader(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPlayerPos = rollingLogUniforms.uPlayerPos;
    shader.uniforms.uCurve = rollingLogUniforms.uCurve;
    shader.vertexShader = 'uniform vec3 uPlayerPos;\nuniform float uCurve;\n' + shader.vertexShader;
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
      rlWorldPos.y -= min(dz * dz * uCurve, 26.0);
      gl_Position = projectionMatrix * viewMatrix * rlWorldPos;
      `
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

// Para objetos cuja visibilidade é decidida por apareceNaTela().
export function semCorteAutomatico(objeto) {
  objeto.traverse((o) => { o.frustumCulled = false; });
  return objeto;
}
