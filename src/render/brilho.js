// Cubinhos dourados que sobem em volta de quem subiu de nível. Um desenho só.
const THREE = globalThis.THREE;
const TOTAL = 26;
const objeto = new THREE.Object3D();

export function criarBrilho() {
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.13, 0.13, 0.13),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    TOTAL
  );
  mesh.frustumCulled = false;
  mesh.userData.mover = (p) => {
    for (let i = 0; i < TOTAL; i++) {
      const vez = (p * 2 + i / TOTAL) % 1;
      const a = i * 2.4 + p * 5;
      objeto.position.set(Math.cos(a) * 0.85, vez * 2.8, Math.sin(a) * 0.85);
      objeto.rotation.set(a, a * 0.7, 0);
      objeto.scale.setScalar(Math.sin(vez * Math.PI) * Math.min(1, (1 - p) * 5));
      objeto.updateMatrix();
      mesh.setMatrixAt(i, objeto.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  mesh.userData.mover(0);
  return mesh;
}
