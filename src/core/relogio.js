// Relógio único do jogo, em milissegundos. Só anda quando o loop principal chama avancar().
// Por isso a pausa no impacto e o app em segundo plano congelam também o combate.

export function criarRelogio() {
  let agora = 0;
  let ultimoReal = null;
  let congeladoAte = 0;
  let pausado = false;
  const esperas = new Set();

  return {
    agora: () => agora,
    estaPausado: () => pausado,
    pausar() { pausado = true; },
    continuar() { pausado = false; },

    // Pausa de impacto (hit stop), medida em tempo real.
    congelar(ms, real) { congeladoAte = Math.max(congeladoAte, real + ms); },

    // Devolve quantos ms de jogo passaram neste quadro.
    avancar(real) {
      if (ultimoReal === null) ultimoReal = real;
      let inicio = ultimoReal;
      ultimoReal = Math.max(ultimoReal, real);
      if (pausado) return 0;
      inicio = Math.max(inicio, Math.min(congeladoAte, ultimoReal));
      const delta = Math.min(ultimoReal - inicio, 100); // quadro travado não pula o golpe
      agora += delta;
      for (const e of [...esperas]) {
        if (agora >= e.ate) {
          esperas.delete(e);
          e.resolver();
        }
      }
      return delta;
    },

    // Converte o horário real de um toque para o tempo do jogo.
    converter(real) {
      if (ultimoReal === null || pausado || real < congeladoAte) return agora;
      return agora + Math.max(-100, Math.min(100, real - Math.max(ultimoReal, congeladoAte)));
    },

    esperarAte(ate) {
      if (agora >= ate) return Promise.resolve();
      return new Promise((resolver) => esperas.add({ ate, resolver }));
    },
    esperar(ms) { return this.esperarAte(agora + ms); }
  };
}
