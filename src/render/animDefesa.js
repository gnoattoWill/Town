// Poses de parry e esquiva e a faísca do parry. Quem chama informa o progresso p, de 0 a 1.
const THREE = globalThis.THREE;

// As durações seguram a pose até o impacto, mesmo no toque mais cedo que a janela aceita.
export const PARRY_MS = 420;
export const ESQUIVA_MS = 580;

// Entra rápido, segura a pose e volta. Assim o impacto encontra o personagem já na pose.
function envelope(p, entrada, saida) {
  if (p < entrada) return 1 - (1 - p / entrada) ** 2;
  if (p < saida) return 1;
  return 1 - ((p - saida) / (1 - saida)) ** 2;
}

export function posarParry(mesh, casa, p) {
  const f = envelope(p, 0.14, 0.6);
  mesh.position.set(casa.x + 0.3 * f, 0, casa.z);
  mesh.rotation.z = 0;
  const espada = mesh.getObjectByName('SlashPivot');
  if (espada) espada.rotation.set(-1.05 * f, -0.75 * f, 0);
  const cajado = mesh.getObjectByName('Cajado');
  if (cajado) {
    cajado.position.set(0.45 - 0.75 * f, 0.25 * f, 0.15 + 0.5 * f);
    cajado.rotation.z = -0.65 * f;
  }
}

export function posarEsquiva(mesh, casa, p) {
  posarParry(mesh, casa, 1); // guarda a arma, caso o dedo tenha começado como parry
  const f = envelope(p, 0.2, 0.66);
  const lado = casa.z >= 0 ? -1 : 1; // para o centro: com o celular em pé, a borda fica perto
  const pulo = p < 0.3 ? Math.sin((p / 0.3) * Math.PI) * 0.4 : 0;
  mesh.position.set(casa.x - 0.7 * f, pulo, casa.z + 0.9 * lado * f);
  mesh.rotation.z = 0.35 * lado * f;
}

// Inimigo escapando do golpe: pula para fora, inclina e volta ao lugar
export function posarDesvio(mesh, casa, p) {
  const f = envelope(p, 0.22, 0.55);
  const lado = casa.z >= 0 ? 1 : -1;
  const pulo = p < 0.4 ? Math.sin((p / 0.4) * Math.PI) * 0.5 : 0;
  mesh.position.set(casa.x + 0.5 * f, pulo, casa.z + 1.5 * lado * f);
  mesh.rotation.z = 0.4 * lado * f;
}

// Estilhaços e anel no ponto de contato.
export function criarFaisca() {
  const grupo = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.11, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true });
  const pedacos = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(geo, mat);
    const a = (i / 10) * Math.PI * 2;
    m.userData = { x: -0.5 + (i % 3) * 0.35, y: Math.sin(a) * 1.3, z: Math.cos(a) * 1.3 };
    grupo.add(m);
    pedacos.push(m);
  }
  const anel = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.55, 20),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })
  );
  anel.rotation.y = Math.PI / 2;
  grupo.add(anel);

  grupo.userData.mover = (p) => {
    const f = 1 - (1 - p) ** 3;
    for (const m of pedacos) {
      m.position.set(m.userData.x * f, m.userData.y * f, m.userData.z * f);
      m.scale.setScalar(1.6 - 1.3 * p);
    }
    anel.scale.setScalar(0.6 + 2 * f);
    mat.opacity = 1 - p * p;
    anel.material.opacity = 1 - p;
  };
  grupo.userData.mover(0);
  return grupo;
}
