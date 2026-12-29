// Atmosfera: a cor do bioma toma conta do céu e do que está longe, que vira silhueta em camadas.
import { BIOMAS } from '../data/biomas.js';
import { rollingLogUniforms } from './rollingLog.js';
const THREE = globalThis.THREE;

const cor = (hex) => ({ value: new THREE.Color(hex) });
export const ATMOSFERA = {
  uCorCeu: cor(BIOMAS.campo.ceu),
  uCorAr: cor(BIOMAS.campo.ar), // um pouco mais escura que o céu, para a silhueta aparecer contra ele
  uCorAlto: cor(BIOMAS.campo.alto),
  uForcaAr: { value: 1 } // 0 na sala de batalha
};

// Passa aos poucos para as cores do bioma em que o grupo está.
const alvo = new THREE.Color();
// b: um item de BIOMAS ou de AMBIENTES.
export function mudarAtmosfera(b, dt, luz) {
  const passo = 1 - Math.exp(-1.6 * dt);
  ATMOSFERA.uCorCeu.value.lerp(alvo.setHex(b.ceu), passo);
  ATMOSFERA.uCorAr.value.lerp(alvo.setHex(b.ar), passo);
  ATMOSFERA.uCorAlto.value.lerp(alvo.setHex(b.alto), passo);
  luz.color.lerp(alvo.setHex(b.luz), passo);
  luz.groundColor.lerp(alvo.setHex(b.luzDeBaixo), passo);
}

export const NEBLINA_GLSL = {
  declaracoes: 'uniform vec3 uCorAr;\nuniform float uNeblina;\nuniform float uForcaAr;\nvarying float vDistancia;\n',
  aplicar: `
    float ar = (1.0 - exp(-max(vDistancia - 12.0, 0.0) / 17.0)) * uNeblina * uForcaAr;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uCorAr, ar);
    gl_FragColor.a = mix(gl_FragColor.a, 1.0, ar * step(gl_FragColor.a, 0.99));
  `
};

// Esfera sempre centrada na câmera, no fundo de tudo. Desenhada depois do chão, só onde sobrou céu.
export function criarCeu() {
  const uniforms = { ...ATMOSFERA, uCurve: rollingLogUniforms.uCurve };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDirecao;
      void main() {
        vDirecao = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
        gl_Position.z = gl_Position.w * 0.99999;
      }
    `,
    fragmentShader: `
      uniform vec3 uCorCeu;
      uniform vec3 uCorAlto;
      uniform float uCurve;
      varying vec3 vDirecao;
      void main() {
        vec3 d = normalize(vDirecao);
        // Quanto mais curvo o mundo, mais baixo fica o horizonte na tela
        float horizonte = -0.12 - 0.28 * smoothstep(0.0, 0.012, uCurve);
        float t = d.y - horizonte;
        vec3 c = mix(uCorCeu, uCorAlto, smoothstep(0.08, 0.5, t));
        gl_FragColor = vec4(c, 1.0);
      }
    `
  });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), material);
  ceu.frustumCulled = false;
  ceu.renderOrder = 10;
  return ceu;
}
