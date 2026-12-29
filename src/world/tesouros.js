// Os baús da ilha, das cavernas e das masmorras. Cada um só se abre uma vez por jogo.
import { MAX_POR_ITEM } from '../data/itens.js';
import { LUGARES, pontoDaPlanta } from '../data/lugares.js';
import { INTERIORES } from './terreno.js';

const bausDe = (dono, id, dentro) => {
  const lista = [];
  dono.planta.forEach((linha, j) => [...linha].forEach((letra, i) => {
    if (letra !== 'U') return;
    const [x, z] = pontoDaPlanta(dono, i, j);
    lista.push({ id: `bau-${id}-${lista.length}`, x, z, dentro, tesouro: dono.tesouros[lista.length] });
  }));
  return lista;
};
export const BAUS = [
  ...LUGARES.filter((l) => l.tesouros).flatMap((l) => bausDe(l, l.id, null)),
  ...INTERIORES.flatMap((i) => bausDe(i, i.id, i))
];

// Põe os itens na mochila. Devolve o ouro ganho, ou null se já estava aberto.
export function abrirBau(bau, achados, mochila) {
  if (achados.includes(bau.id)) return null;
  achados.push(bau.id);
  for (const id of bau.tesouro.itens ?? []) mochila[id] = Math.min(MAX_POR_ITEM, (mochila[id] ?? 0) + 1);
  return bau.tesouro.ouro;
}
