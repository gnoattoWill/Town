// Onde cada inimigo nasce. Longe das estradas e dos lugares habitados; dentro de cada bioma, os mais fracos
// ficam perto das casas e os mais fortes, longe. O mesmo resultado em toda partida: o salvamento depende disso.
import { DISTANCIA_DA_ESTRADA, DISTANCIA_SEGURA, INIMIGOS_POR_BIOMA, inimigosDoBioma } from '../data/inimigos.js';
import { LUGARES, ehHabitado } from '../data/lugares.js';
import { criarSorteio } from '../core/sorteio.js';
import { CELULA, GRADE, HALF_WORLD, acessivel, celulaEm } from './terreno.js';

const centro = (i) => (i + 0.5) * CELULA - HALF_WORLD;

// Distância até a beira do lugar habitado mais próximo; 0 dentro dele
export function distanciaDeCasa(x, z) {
  return Math.min(...LUGARES.filter(ehHabitado).map((l) => {
    const [x0, z0] = [l.cx * CELULA - HALF_WORLD, l.cz * CELULA - HALF_WORLD];
    const [x1, z1] = [x0 + l.planta[0].length * CELULA, z0 + l.planta.length * CELULA];
    return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  }));
}

export function criarNinhos(semente) {
  const sortear = criarSorteio(semente);
  const estradas = [];
  const livres = {};
  for (let cz = 0; cz < GRADE; cz++) {
    for (let cx = 0; cx < GRADE; cx++) {
      const c = celulaEm(cx, cz);
      const p = [centro(cx), centro(cz)];
      if ((c.piso === 'estrada' || c.piso === 'ponte')) estradas.push(p);
      else if (c.type === 'land' && !c.piso && !c.lugar && acessivel(...p)) (livres[c.biome] ??= []).push(p);
    }
  }
  const ninhos = [];
  for (const [bioma, quantos] of Object.entries(INIMIGOS_POR_BIOMA)) {
    const bons = livres[bioma].filter(([x, z]) => distanciaDeCasa(x, z) > DISTANCIA_SEGURA &&
      estradas.every(([ex, ez]) => Math.hypot(ex - x, ez - z) > DISTANCIA_DA_ESTRADA));
    // Entre alguns sorteados fica o mais afastado dos que já nasceram: espalha sem parecer fileira
    const doBioma = [];
    for (let i = 0; i < quantos; i++) {
      let melhor = null;
      let maior = -1;
      for (let t = 0; t < 12; t++) {
        const [x, z] = bons[Math.floor(sortear() * bons.length)];
        const d = Math.min(1e6, ...ninhos.concat(doBioma).map((n) => Math.hypot(n.x - x, n.z - z)));
        if (d > maior) [melhor, maior] = [{ x, z }, d];
      }
      doBioma.push(melhor);
    }
    const tipos = inimigosDoBioma(bioma); // do mais fraco ao mais forte
    doBioma.sort((a, b) => distanciaDeCasa(a.x, a.z) - distanciaDeCasa(b.x, b.z));
    doBioma.forEach((n, i) => ninhos.push({ ...n, tipo: tipos[Math.floor((i * tipos.length) / quantos)] }));
  }
  return ninhos;
}
