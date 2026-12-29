// Magias aprendidas com professores. Não usa Three.js nem DOM.
import { HABILIDADES } from '../data/habilidades.js';
import { PESSOAS, VOCACOES } from '../data/pessoas.js';

// Magia é a habilidade que se compra de um professor. As outras são técnicas da vocação.
export const ehMagia = (id) => Object.hasOwn(HABILIDADES, id) && HABILIDADES[id].preco > 0;

// Técnicas da vocação e depois as magias que a pessoa aprendeu
export const habilidadesDe = (m) => [...VOCACOES[m.vocacao].habilidades, ...(m.magias ?? [])];

// Qualquer pessoa aprende qualquer magia, uma vez só. Devolve quanto ouro sobra, ou null se não dá.
export function aprender(m, ouro, professor, id) {
  if (!PESSOAS[professor]?.ensina?.includes(id) || !ehMagia(id) || m.magias.includes(id) || ouro < HABILIDADES[id].preco) return null;
  m.magias.push(id);
  return ouro - HABILIDADES[id].preco;
}

// Do arquivo salvo: só o que existe, sem repetir
export const limparMagias = (lista, padrao = []) => [...new Set(Array.isArray(lista) ? lista : padrao)].filter(ehMagia);
