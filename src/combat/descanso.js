// Regras puras de descanso, derrota e recompensa. Não usa Three.js nem DOM.
import { MP_ATAQUE_BASICO, PERDA_CRISTAIS_PORCENTO } from '../data/descanso.js';

// Ataque básico devolve MP, sem passar do máximo. Devolve quanto foi recuperado de verdade.
export function recuperarMpDoAtaque(membro) {
  const antes = membro.mp;
  membro.mp = Math.min(membro.maxMp, membro.mp + MP_ATAQUE_BASICO);
  return membro.mp - antes;
}

// Descansar: vida e MP cheios para todos, inclusive quem caiu, e os vencidos reaparecem.
// Devolve quantos inimigos reapareceram.
export function descansar(grupo, inimigos) {
  for (const m of grupo) {
    m.hp = m.maxHp;
    m.mp = m.maxMp;
  }
  let reapareceram = 0;
  for (const e of inimigos) {
    if (e.defeated) reapareceram++;
    e.defeated = false;
  }
  mandarParaCasa(inimigos);
  return reapareceram;
}

// Arredonda para baixo: o jogador nunca perde mais do que a porcentagem combinada.
export function cristaisPerdidos(cristais) {
  return Math.floor((cristais * PERDA_CRISTAIS_PORCENTO) / 100);
}

// Perder: vida cheia, MP como estava e parte dos cristais perdida. Os vencidos continuam vencidos.
// Devolve quantos cristais foram perdidos.
export function perderBatalha(grupo, inimigos, cristais) {
  for (const m of grupo) m.hp = m.maxHp;
  mandarParaCasa(inimigos);
  return cristaisPerdidos(cristais);
}

// Quem perseguia o grupo volta ao lugar de origem, para ninguém ser emboscado na fogueira.
function mandarParaCasa(inimigos) {
  for (const e of inimigos) {
    e.baseX = e.origemX;
    e.baseZ = e.origemZ;
    e.cooldownUntil = 0;
  }
}

export function recompensa(vencidos) {
  return {
    xp: vencidos.reduce((soma, e) => soma + e.xp, 0),
    cristais: vencidos.reduce((soma, e) => soma + e.cristais, 0)
  };
}
