// O que acontece no modo de testes não vale no jogo: guarda tudo ao entrar e devolve ao sair.
const DA_PESSOA = ['name', 'hp', 'maxHp', 'mp', 'maxMp', 'xp', 'nextXp', 'level', 'atk', 'aparencia', 'equipamento', 'mochila', 'magias'];

export function guardarProgresso(grupo, inimigos, ouro) {
  return {
    grupo: grupo.map((m) => structuredClone(Object.fromEntries(DA_PESSOA.filter((k) => k in m).map((k) => [k, m[k]])))),
    inimigos: inimigos.map(({ defeated, baseX, baseZ }) => ({ defeated, baseX, baseZ })),
    ouro
  };
}

// Devolve quanto ouro o jogador tinha.
export function devolverProgresso(guardado, grupo, inimigos) {
  grupo.forEach((m, i) => Object.assign(m, guardado.grupo[i]));
  inimigos.forEach((e, i) => Object.assign(e, guardado.inimigos[i]));
  return guardado.ouro;
}
