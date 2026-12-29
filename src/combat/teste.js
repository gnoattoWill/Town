// O que acontece no modo de testes não vale no jogo: guarda tudo ao entrar e devolve ao sair.
export function guardarProgresso(grupo, inimigos, coletaveis, cristais) {
  return {
    grupo: grupo.map(({ hp, maxHp, mp, maxMp, xp, nextXp, level, atk }) => ({ hp, maxHp, mp, maxMp, xp, nextXp, level, atk })),
    inimigos: inimigos.map(({ defeated, baseX, baseZ }) => ({ defeated, baseX, baseZ })),
    coletados: coletaveis.map((c) => c.collected),
    cristais
  };
}

// Devolve quantos cristais o jogador tinha.
export function devolverProgresso(guardado, grupo, inimigos, coletaveis) {
  grupo.forEach((m, i) => Object.assign(m, guardado.grupo[i]));
  inimigos.forEach((e, i) => Object.assign(e, guardado.inimigos[i]));
  coletaveis.forEach((c, i) => { c.collected = guardado.coletados[i]; });
  return guardado.cristais;
}
