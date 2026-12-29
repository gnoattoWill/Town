// Passos das pessoas no mapa. ciclo: avança com a distância andada; forca: 0 parado, 1 correndo.
export function animarAndar(mesh, ciclo, forca) {
  const p = (mesh.userData.membros ??= ['PernaE', 'PernaD', 'BracoE', 'BracoD'].map((n) => mesh.getObjectByName(n)));
  const passo = Math.sin(ciclo) * 0.85 * forca;
  if (p[0]) {
    p[0].rotation.x = passo;
    p[1].rotation.x = -passo;
    // Cada braço vai com a perna do outro lado
    p[2].rotation.x = -passo * 0.8;
    p[3].rotation.x = passo * 0.8;
  }
  mesh.rotation.order = 'YXZ'; // inclina para a frente de quem anda, não do mundo
  mesh.rotation.x = 0.13 * forca;
  mesh.rotation.z = Math.sin(ciclo) * 0.05 * forca;
  mesh.position.y += Math.abs(Math.cos(ciclo)) * 0.1 * forca;
}
