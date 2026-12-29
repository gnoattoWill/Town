// Atmosfera: céu em degradê e o ar azulado que clareia o que está longe.
import { rollingLogUniforms } from './rollingLog.js';
const THREE = globalThis.THREE;

const cor = (hex) => ({ value: new THREE.Color(hex) });
export const ATMOSFERA = {
  uCorAr: cor(0xc4e6fb), // horizonte
  uCorMeio: cor(0x5fb2ee),
  uCorAlto: cor(0x1f6fd0),
  uCorSol: cor(0xfff1cf)
};

// O ar só aparece depois de INICIO e cresce devagar: objetos distantes continuam nítidos.
export const NEBLINA_GLSL = {
  declaracoes: 'uniform vec3 uCorAr;\nuniform float uNeblina;\nvarying float vDistancia;\n',
  aplicar: `
    float ar = (1.0 - exp(-max(vDistancia - 34.0, 0.0) / 32.0)) * uNeblina;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uCorAr, ar);
    gl_FragColor.a = mix(gl_FragColor.a, 1.0, ar * step(gl_FragColor.a, 0.99));
  `
};

// Esfera desenhada antes de tudo, sempre centrada na câmera.
export function criarCeu() {
  const uniforms = { ...ATMOSFERA, uCurve: rollingLogUniforms.uCurve };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDirecao;
      void main() {
        vDirecao = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uCorAr;
      uniform vec3 uCorMeio;
      uniform vec3 uCorAlto;
      uniform vec3 uCorSol;
      uniform float uCurve;
      varying vec3 vDirecao;
      void main() {
        vec3 d = normalize(vDirecao);
        // Quanto mais curvo o mundo, mais baixo fica o horizonte na tela
        float horizonte = -0.12 - 0.28 * smoothstep(0.0, 0.012, uCurve);
        float t = d.y - horizonte;
        vec3 c = mix(uCorAr, uCorMeio, smoothstep(0.0, 0.17, t));
        c = mix(c, uCorAlto, smoothstep(0.1, 0.5, t));
        // Clarão quente rente ao horizonte, mais forte à direita, de onde vem o sol
        float lado = smoothstep(-0.7, 0.8, d.x);
        c = mix(c, uCorSol, 0.55 * lado * exp(-abs(t - 0.03) * 13.0));
        gl_FragColor = vec4(c, 1.0);
      }
    `
  });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), material);
  ceu.frustumCulled = false;
  ceu.renderOrder = -10;
  return ceu;
}
