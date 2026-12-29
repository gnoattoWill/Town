// Cortina de blocos que cobre e descobre a tela na entrada e na saída da batalha. Quem chama informa o progresso.
const COLUNAS = 9;
const ESPALHA = 0.65; // quanto do tempo separa o primeiro bloco do último

export function criarCortina(canvas) {
  const ctx = canvas.getContext('2d');
  // p: 0 a 1. fechando: cobre a partir das bordas. Abrindo: descobre a partir do centro.
  return function cortina(p, fechando, cor) {
    if (!fechando && p >= 1) {
      canvas.style.display = 'none';
      return;
    }
    const w = Math.ceil(window.innerWidth / 2);
    const h = Math.ceil(window.innerHeight / 2);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    canvas.style.display = 'block';
    ctx.clearRect(0, 0, w, h);
    const lado = w > h ? h / COLUNAS : w / COLUNAS;
    const nx = Math.ceil(w / lado);
    const ny = Math.ceil(h / lado);
    ctx.fillStyle = cor;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const longe = Math.max(Math.abs((i + 0.5) / nx - 0.5), Math.abs((j + 0.5) / ny - 0.5)) * 2;
        const vez = fechando ? 1 - longe : longe;
        const f = Math.min(1, Math.max(0, (p - vez * ESPALHA) / (1 - ESPALHA)));
        const t = Math.ceil(lado * (fechando ? f : 1 - f));
        if (t > 0) ctx.fillRect(Math.floor(i * lado + (lado - t) / 2), Math.floor(j * lado + (lado - t) / 2), t + 1, t + 1);
      }
    }
  };
}
