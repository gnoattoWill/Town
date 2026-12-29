// Transforma as peças de src/data/ em triângulos. Funções puras.
// Devolve { posicoes, uvs }: 9 e 6 números por triângulo, sem índice.

export function malhaDaPeca(peca, texturaPx) {
  const posicoes = [];
  const uvs = [];
  const [ax, ay, largura, altura] = peca.area;
  // u e v vão de 0 a 1 dentro da área da peça; v = 1 é o topo. A folga evita pegar cor da vizinha.
  const ponto = (x, y, z, u, v) => ({
    p: [x, y, z],
    t: [(ax + 0.2 + u * (largura - 0.4)) / texturaPx, 1 - (ay + 0.2 + (1 - v) * (altura - 0.4)) / texturaPx]
  });
  const triangulo = (...pontos) => pontos.forEach((q) => { posicoes.push(...q.p); uvs.push(...q.t); });
  const quadro = (a, b, c, d) => { triangulo(a, b, c); triangulo(a, c, d); };

  if (peca.forma === 'tubo') {
    const { lados, aneis } = peca;
    const base = aneis[0][0];
    const alto = aneis[aneis.length - 1][0] - base;
    const folga = 1 / Math.cos(Math.PI / lados);
    // O anel começa e termina atrás; u = 0,5 é a frente
    const voltas = aneis.map(([y, rx, rz, avanco = 0]) =>
      Array.from({ length: lados + 1 }, (_, i) => {
        const passo = i + (peca.quinaNaFrente ? 0 : 0.5);
        const a = (passo / lados) * Math.PI * 2 - Math.PI;
        return ponto(Math.sin(a) * rx * folga, y, Math.cos(a) * rz * folga + avanco, i / lados, (y - base) / alto);
      })
    );
    if (!peca.quinaNaFrente) {
      // Metade de um lado para trás, para a emenda ficar no meio das costas da textura
      for (const volta of voltas) volta.forEach((q, i) => { q.t[0] = (ax + 0.2 + (((i + 0.5) / lados) % 1.0001) * (largura - 0.4)) / texturaPx; });
    }
    for (let k = 0; k < voltas.length - 1; k++) {
      for (let i = 0; i < lados; i++) quadro(voltas[k][i], voltas[k][i + 1], voltas[k + 1][i + 1], voltas[k + 1][i]);
    }
    const topo = voltas[voltas.length - 1];
    for (let i = 1; i < lados - 1; i++) {
      if (peca.tampaBaixo) triangulo(voltas[0][0], voltas[0][i + 1], voltas[0][i]);
      if (peca.tampaCima) triangulo(topo[0], topo[i], topo[i + 1]);
    }
  } else if (peca.forma === 'pontas') {
    for (const [centro, raio, ponta] of peca.pontas) {
      const d = ponta.map((v, i) => v - centro[i]);
      const tam = Math.hypot(...d);
      const [dx, dy, dz] = d.map((v) => v / tam);
      // Dois eixos que cruzam a direção da mecha
      const h = Math.hypot(dx, dz) || 1;
      const l = [dz / h, 0, -dx / h];
      const c = [dy * l[2], dz * l[0] - dx * l[2], -dy * l[0]];
      const canto = (i) => {
        const a = (i / 4) * Math.PI * 2;
        const q = [0, 1, 2].map((e) => centro[e] + (l[e] * Math.cos(a) + c[e] * Math.sin(a)) * raio);
        return ponto(...q, i / 4, 0);
      };
      for (let i = 0; i < 4; i++) triangulo(canto(i), canto(i + 1), ponto(...ponta, (i + 0.5) / 4, 1));
    }
  } else if (peca.forma === 'pano') {
    const { colunas, faixas } = peca;
    const base = faixas[0][0];
    const alto = faixas[faixas.length - 1][0] - base;
    // Visto de trás, por isso x diminui quando u aumenta
    const linhas = faixas.map(([y, meia, z]) =>
      Array.from({ length: colunas + 1 }, (_, i) => {
        const u = i / colunas;
        return ponto((1 - 2 * u) * meia, y, z - 0.03 * Math.sin(u * Math.PI), u, (y - base) / alto);
      })
    );
    for (let k = 0; k < linhas.length - 1; k++) {
      for (let i = 0; i < colunas; i++) quadro(linhas[k][i], linhas[k][i + 1], linhas[k + 1][i + 1], linhas[k + 1][i]);
    }
  }
  return { posicoes, uvs };
}
