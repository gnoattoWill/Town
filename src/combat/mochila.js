// Regras puras da mochila. Não usa Three.js nem DOM.
import { CHANCE_DE_ITEM, ITENS, MAX_POR_ITEM, MOCHILA_INICIAL } from '../data/itens.js';

export const criarMochila = () => ({ ...MOCHILA_INICIAL });

// Um item só serve se mudar alguma coisa: assim ninguém gasta à toa.
export function podeUsar(mochila, id, membro) {
  const item = ITENS[id];
  if (!mochila[id]) return false;
  if (item.levanta) return membro.hp <= 0;
  if (membro.hp <= 0) return false;
  return (!!item.vida && membro.hp < membro.maxHp) || (!!item.mp && membro.mp < membro.maxMp);
}

// Gasta um item no membro. Devolve false, sem gastar, se não servir.
export function usarItem(mochila, id, membro) {
  if (!podeUsar(mochila, id, membro)) return false;
  const item = ITENS[id];
  mochila[id]--;
  if (item.levanta) membro.hp = Math.max(1, Math.floor((membro.maxHp * item.levanta) / 100));
  if (item.vida) membro.hp = Math.min(membro.maxHp, membro.hp + item.vida);
  if (item.mp) membro.mp = Math.min(membro.maxMp, membro.mp + item.mp);
  return true;
}

// Joga fora uma unidade. Serve para a mochila e para o baú de equipamentos. Devolve false se não tem.
export function descartarUm(estoque, id) {
  if (!Object.hasOwn(estoque, id) || !(estoque[id] > 0)) return false;
  estoque[id]--;
  return true;
}

// Sorteia o que cada inimigo vencido deixou e guarda na mochila. Devolve os ids ganhos.
export function guardarAchados(mochila, vencidos, sorteio = Math.random) {
  const ganhos = [];
  for (let i = 0; i < vencidos.length; i++) {
    let dado = sorteio() * 100;
    for (const [id, chance] of Object.entries(CHANCE_DE_ITEM)) {
      if (dado < chance) {
        if ((mochila[id] ?? 0) < MAX_POR_ITEM) {
          mochila[id] = (mochila[id] ?? 0) + 1;
          ganhos.push(id);
        }
        break;
      }
      dado -= chance;
    }
  }
  return ganhos;
}
