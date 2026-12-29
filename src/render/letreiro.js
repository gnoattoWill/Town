// Desenha um título com letras de blocos em um canvas pequeno, ampliado pela página sem borrar.
import { LETRAS } from '../data/letras.js';

const ALTURA = 8;
const VAO = 2; // colunas entre as letras
// cores: { cima, baixo, contorno }
export function desenharLetreiro(canvas, texto, { cima, baixo, contorno = '#0f172a' }) {
  const letras = [...texto].map((c) => LETRAS[c]);
  const largura = letras.reduce((s, l) => s + l[0].length + VAO, -VAO);
  canvas.width = largura + 2;
  canvas.height = ALTURA + 3;
  const ctx = canvas.getContext('2d');
  const pintar = (dx, dy, cor) => {
    let x = 1 + dx;
    for (const l of letras) {
      l.forEach((linha, y) => {
        ctx.fillStyle = cor(y);
        [...linha].forEach((p, i) => p === '#' && ctx.fillRect(x + i, y + 1 + dy, 1, 1));
      });
      x += l[0].length + VAO;
    }
  };
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [-1, 1], [1, 1], [-1, 2], [1, 2]]) pintar(dx, dy, () => contorno);
  pintar(0, 0, (y) => (y < 4 ? cima : baixo));
}
