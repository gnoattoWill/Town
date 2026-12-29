// Quadrado que fecha sobre o alvo: quando encosta na moldura, é a hora de tocar.
const THREE = globalThis.THREE;
const MEIA_VOLTA = Math.PI / 4;

function moldura(dentro, fora, cor, ordem) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(dentro, fora, 4, 1, MEIA_VOLTA),
    new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthTest: false, depthWrite: false })
  );
  m.renderOrder = ordem;
  return m;
}

export function criarMiraDeAtaque() {
  const grupo = new THREE.Group();
  const fixa = moldura(1.18, 1.5, 0x0f172a, 20);
  const movel = moldura(1.24, 1.44, 0xffffff, 21);
  grupo.add(fixa, movel);
  // p: 0 no começo, 1 na hora certa. naHora: dentro da folga
  grupo.userData.mover = (p, naHora, camera) => {
    grupo.quaternion.copy(camera.quaternion);
    movel.scale.setScalar(Math.max(0.6, 1 + 1.8 * (1 - p)));
    movel.material.color.setHex(naHora ? 0xfacc15 : 0xffffff);
    movel.material.opacity = Math.min(1, 0.3 + p);
  };
  return grupo;
}
