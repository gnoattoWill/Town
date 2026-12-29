import { caixa, cone, fundir, juntar, tubo, materialDeCores } from './pecas.js';
import { applyRollingLogShader } from './rollingLog.js';
const THREE = globalThis.THREE;

export function buildHeroMesh() {
  const hero = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xfde68a });
  const armorMat = new THREE.MeshLambertMaterial({ color: 0x3b82f6 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const capeMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const bladeMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });

  // Gira no quadril, para dar passos
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.24).translate(0, -0.225, 0), darkMat);
  leftLeg.name = 'PernaE';
  leftLeg.position.set(-0.15, 0.45, 0);
  leftLeg.castShadow = true;
  hero.add(leftLeg);

  // Gira no quadril, para dar passos
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.24).translate(0, -0.225, 0), darkMat);
  rightLeg.name = 'PernaD';
  rightLeg.position.set(0.15, 0.45, 0);
  rightLeg.castShadow = true;
  hero.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.36), armorMat);
  torso.position.set(0, 0.79, 0);
  torso.castShadow = true;
  hero.add(torso);

  const chestGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.1, 0),
    new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
  );
  chestGem.position.set(0, 0.85, 0.2);
  hero.add(chestGem);

  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.08), capeMat);
  cape.position.set(0, 0.74, -0.22);
  cape.rotation.x = 0.14;
  hero.add(cape);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.46), skinMat);
  head.position.set(0, 1.37, 0);
  head.castShadow = true;
  hero.add(head);

  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.2, 0.5), darkMat);
  helm.position.set(0, 1.56, 0);
  hero.add(helm);

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.32), trimMat);
  crest.position.set(0, 1.7, 0);
  hero.add(crest);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.52, 0.2), armorMat);
  leftArm.position.set(-0.42, 0.82, 0);
  hero.add(leftArm);

  // Pivô horizontal para varredura de 180° na frente (+Z)
  const slashPivot = new THREE.Group();
  slashPivot.name = 'SlashPivot';
  slashPivot.position.set(0, 0.85, 0);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.48), armorMat);
  rightArm.position.set(0.38, 0, 0.18);
  slashPivot.add(rightArm);

  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.08), trimMat);
  hilt.position.set(0.38, 0, 0.44);
  slashPivot.add(hilt);

  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 1.15), bladeMat);
  blade.position.set(0.38, 0, 1.02);
  slashPivot.add(blade);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 4), bladeMat);
  tip.rotation.x = Math.PI / 2;
  tip.position.set(0.38, 0, 1.72);
  slashPivot.add(tip);

  hero.add(slashPivot);

  const arcGeo = new THREE.RingGeometry(0.6, 2.05, 16, 1, 0, Math.PI);
  arcGeo.rotateX(Math.PI / 2);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide
  });
  const slashArc = new THREE.Mesh(arcGeo, arcMat);
  slashArc.name = 'SlashArc';
  slashArc.position.set(0, 0.82, 0.1);
  slashArc.visible = false;
  hero.add(slashArc);

  const material = materialDeCores();
  fundir(slashPivot, material);
  fundir(hero, material);
  return hero;
}

export function buildMageMesh() {
  const mage = new THREE.Group();
  const robeMat = new THREE.MeshLambertMaterial({ color: 0x7e22ce });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xfde68a });
  const staffMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
  const orbMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.05, 6), robeMat);
  robe.position.y = 0.525;
  robe.castShadow = true;
  mage.add(robe);

  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), trimMat);
  sash.position.y = 0.62;
  mage.add(sash);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), skinMat);
  head.position.y = 1.2;
  head.castShadow = true;
  mage.add(head);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 6), robeMat);
  brim.position.y = 1.42;
  mage.add(brim);

  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 6), robeMat);
  hat.position.y = 1.75;
  mage.add(hat);

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.45, 6), staffMat);
  staff.position.y = 0.72;

  // Cajado e esfera no mesmo grupo, para o parry girar os dois juntos
  const cajado = new THREE.Group();
  cajado.name = 'Cajado';
  cajado.position.set(0.45, 0, 0.15);
  cajado.add(staff);
  mage.add(cajado);

  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), orbMat);
  orb.position.y = 1.52;
  cajado.add(orb);

  const material = materialDeCores();
  fundir(cajado, material);
  fundir(mage, material);
  return mage;
}

// Marca no chão embaixo do inimigo que está na mira
export function buildMiraMesh() {
  const mira = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.3, 4, 1).rotateX(-Math.PI / 2),
    applyRollingLogShader(new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9, depthWrite: false }))
  );
  mira.visible = false;
  return mira;
}

// Ponto de descanso: fogueira com pedras em volta e uma barraca atrás.
export function buildFogueiraMesh() {
  const grupo = new THREE.Group();
  const pedras = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return caixa(0x64748b, [0.34, 0.26, 0.34], [Math.cos(a) * 0.85, 0.13, Math.sin(a) * 0.85], [0, -a, 0]);
  });
  const lenha = [0.5, 2.1].map((giro) => caixa(0x78350f, [1.2, 0.18, 0.2], [0, 0.16, 0], [0, giro, 0]));
  const barraca = cone(0xb45309, 1.5, 2, 4, [2.3, 1, -1.4], [0, Math.PI / 4, 0]);
  const porta = cone(0x451a03, 0.5, 1.1, 3, [0, 0, 0]);
  porta.geo.scale(1, 1, 0.3).translate(2.3, 0.55, -0.55);
  const base = new THREE.Mesh(
    juntar([...pedras, ...lenha, barraca, porta]),
    applyRollingLogShader(materialDeCores())
  );
  base.castShadow = true;
  grupo.add(base);

  const chama = new THREE.Mesh(
    juntar([tubo(0xf97316, 0, 0.48, 1.4, 5, [0, 0.7, 0]), tubo(0xfde047, 0, 0.28, 0.8, 5, [0, 0.42, 0.26])]),
    applyRollingLogShader(new THREE.MeshBasicMaterial({ vertexColors: true }))
  );
  chama.name = 'Chama';
  chama.position.y = 0.2;
  grupo.add(chama);
  return grupo;
}

// Libera a memória de vídeo de um modelo que não será mais usado.
export function descartar(objeto) {
  objeto.traverse((o) => {
    if (o.userData.compartilhado) return; // outras cópias ainda usam
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
}
