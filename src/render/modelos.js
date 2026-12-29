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

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.24), darkMat);
  leftLeg.position.set(-0.15, 0.225, 0);
  leftLeg.castShadow = true;
  hero.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.24), darkMat);
  rightLeg.position.set(0.15, 0.225, 0);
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

  let triCount = 0;
  hero.traverse((obj) => {
    if (obj.isMesh && obj.geometry && obj.name !== 'SlashArc') {
      const g = obj.geometry;
      triCount += g.index ? g.index.count / 3 : g.attributes.position.count / 3;
    }
  });
  document.getElementById('tri-count').textContent = `Tri: ${Math.round(triCount)} / 256`;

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

  return mage;
}

// Várias cópias de uma peça em um desenho só. posicionar(objeto, i) coloca cada uma.
function copias(geo, material, quantas, posicionar) {
  const mesh = new THREE.InstancedMesh(geo, material, quantas);
  const o = new THREE.Object3D();
  for (let i = 0; i < quantas; i++) {
    posicionar(o, i);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.frustumCulled = false;
  return mesh;
}

export function buildSlimeMesh(color, applyShader = true) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({
    color,
    transparent: true,
    opacity: 0.86
  });
  if (applyShader) applyRollingLogShader(bodyMat);

  const body = new THREE.Group();
  body.name = 'Corpo';

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68), bodyMat);
  dome.position.y = 0.28;
  dome.scale.set(1.15, 0.92, 1.05);
  dome.castShadow = true;
  body.add(dome);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 0.26, 10), bodyMat);
  base.position.y = 0.13;
  body.add(base);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  if (applyShader) applyRollingLogShader(eyeMat);

  const olhos = copias(new THREE.BoxGeometry(0.11, 0.18, 0.08), eyeMat, 2, (o, i) => {
    o.position.set(i ? 0.2 : -0.2, 0.45, 0.56);
  });
  olhos.name = 'Detalhe';
  body.add(olhos);

  group.add(body);

  const indMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  if (applyShader) applyRollingLogShader(indMat);
  const ind = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), indMat);
  ind.name = 'Indicator';
  ind.position.y = 1.55;
  group.add(ind);

  return group;
}

// Ponto de descanso: fogueira com pedras em volta e uma barraca atrás.
export function buildFogueiraMesh() {
  const grupo = new THREE.Group();
  const lambert = (color) => applyRollingLogShader(new THREE.MeshLambertMaterial({ color }));
  const basico = (color) => applyRollingLogShader(new THREE.MeshBasicMaterial({ color }));

  const pedraGeo = new THREE.BoxGeometry(0.34, 0.26, 0.34);
  const pedraMat = lambert(0x64748b);
  grupo.add(copias(pedraGeo, pedraMat, 8, (o, i) => {
    const a = (i / 8) * Math.PI * 2;
    o.position.set(Math.cos(a) * 0.85, 0.13, Math.sin(a) * 0.85);
    o.rotation.y = -a;
  }));

  const lenhaGeo = new THREE.BoxGeometry(1.2, 0.18, 0.2);
  const lenhaMat = lambert(0x78350f);
  for (const giro of [0.5, 2.1]) {
    const lenha = new THREE.Mesh(lenhaGeo, lenhaMat);
    lenha.position.y = 0.16;
    lenha.rotation.y = giro;
    grupo.add(lenha);
  }

  const chama = new THREE.Group();
  chama.name = 'Chama';
  chama.position.y = 0.2;
  const fora = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.4, 5), basico(0xf97316));
  fora.position.y = 0.7;
  chama.add(fora);
  const dentro = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 5), basico(0xfde047));
  dentro.position.set(0, 0.42, 0.26);
  chama.add(dentro);
  grupo.add(chama);

  const barraca = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 4), lambert(0xb45309));
  barraca.position.set(2.3, 1, -1.4);
  barraca.rotation.y = Math.PI / 4;
  barraca.castShadow = true;
  grupo.add(barraca);
  const porta = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 3), lambert(0x451a03));
  porta.scale.z = 0.3;
  porta.position.set(2.3, 0.55, -0.55);
  grupo.add(porta);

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
