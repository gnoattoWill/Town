// Curvatura "rolling log": afasta do jogador = desce no horizonte.
const THREE = globalThis.THREE;

export const rollingLogUniforms = {
  uPlayerPos: { value: new THREE.Vector3() },
  uCurve: { value: 0.012 }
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
