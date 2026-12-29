// Passa as estradas e os rios das linhas de src/data/lugares.js para a grade de blocos. Funções puras.

// Curva suave que passa por todos os pontos, em passos curtos
export function suavizar(pontos, passo = 1) {
  const saida = [];
  for (let i = 0; i < pontos.length - 1; i++) {
    const [a, b, c, d] = [pontos[i - 1] ?? pontos[i], pontos[i], pontos[i + 1], pontos[i + 2] ?? pontos[i + 1]];
    const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      saida.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)));
    }
  }
  saida.push(pontos[pontos.length - 1]);
  return saida;
}

// Altura ao longo da estrada: segue o terreno, mas nunca sobe ou desce mais que `inclinacao` por ponto,
// e sai e chega exatamente nos níveis das pontas.
export function nivelar(naturais, inicio, fim, inclinacao) {
  const n = [...naturais];
  n[0] = inicio;
  n[n.length - 1] = fim;
  for (let i = 0; i < n.length; i++) {
    const doInicio = i * inclinacao;
    const doFim = (n.length - 1 - i) * inclinacao;
    n[i] = Math.max(inicio - doInicio, fim - doFim, Math.min(inicio + doInicio, fim + doFim, n[i]));
  }
  for (let i = 1; i < n.length; i++) n[i] = Math.max(n[i - 1] - inclinacao, Math.min(n[i - 1] + inclinacao, n[i]));
  for (let i = n.length - 2; i >= 0; i--) n[i] = Math.max(n[i + 1] - inclinacao, Math.min(n[i + 1] + inclinacao, n[i]));
  return n.map(Math.round);
}

// Para cada célula da grade, o ponto mais próximo de alguma das linhas, até `alcance` células.
// Devolve { distancia, valor }: distância em unidades do mundo e o valor daquele ponto.
export function espalhar(linhas, grade, celula, alcance) {
  const distancia = new Float32Array(grade * grade).fill(Infinity);
  const valor = new Float32Array(grade * grade);
  const meio = (grade * celula) / 2;
  for (const { pontos, valores } of linhas) {
    pontos.forEach(([x, z], i) => {
      const cx = Math.floor((x + meio) / celula);
      const cz = Math.floor((z + meio) / celula);
      for (let b = Math.max(0, cz - alcance); b <= Math.min(grade - 1, cz + alcance); b++) {
        for (let a = Math.max(0, cx - alcance); a <= Math.min(grade - 1, cx + alcance); a++) {
          const d = Math.hypot((a + 0.5) * celula - meio - x, (b + 0.5) * celula - meio - z);
          const k = b * grade + a;
          if (d < distancia[k]) [distancia[k], valor[k]] = [d, valores?.[i] ?? 0];
        }
      }
    });
  }
  return { distancia, valor };
}
