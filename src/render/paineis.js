// Conteúdo dos painéis de personagem, loja e recrutamento. Só monta o texto da página; quem liga os botões é o main.js.
import { APARENCIA, MAX_DO_NOME } from '../data/aparencia.js';
import { EQUIPAMENTOS, LUGARES } from '../data/equipamentos.js';
import { AFINIDADES, ELEMENTOS } from '../data/elementos.js';
import { HABILIDADES } from '../data/habilidades.js';
import { afinidadeDaPessoa } from '../combat/elementos.js';
import { ITENS } from '../data/itens.js';
import { podeUsar } from '../combat/mochila.js';
import { compararPeca } from '../core/personagem.js';
import { MAX_NO_GRUPO, PESSOAS, RECRUTAVEIS, VOCACOES } from '../data/pessoas.js';

const ATRIBUTOS = [['atk', 'ATQ'], ['vida', 'vida'], ['mp', 'MP']];
const bonus = (e) =>
  [
    ...ATRIBUTOS.filter(([k]) => e[k]).map(([k, n]) => `+${e[k]} ${n}`),
    ...(e.elemento ? [`Golpe de ${ELEMENTOS[e.elemento].nome} ${ELEMENTOS[e.elemento].icone}`] : []),
    ...(e.resiste ? [`Resiste a ${ELEMENTOS[e.resiste].nome} ${ELEMENTOS[e.resiste].icone}`] : [])
  ].join(' • ') || 'Sem bônus';
const afinidades = (m) =>
  Object.entries(ELEMENTOS).map(([e, { icone, nome }]) => [afinidadeDaPessoa(m, e), `${icone} ${nome}`])
    .filter(([a]) => a !== 'normal').map(([a, texto]) => `${AFINIDADES[a].nome}: ${texto}`).join(' • ');
const nomesDasHabilidades = (vocacao) =>
  VOCACOES[vocacao].habilidades.map((id) => `${ELEMENTOS[HABILIDADES[id].elemento]?.icone ?? '💚'} ${HABILIDADES[id].nome}`).join(' • ');

export function painelDeAparencia(m) {
  const linhas = Object.entries(APARENCIA).map(([chave, { nome, cores, formas }]) => {
    const marcado = (v) => `data-aparencia="${chave}" data-valor="${v}" aria-pressed="${m.aparencia[chave] === v}"`;
    const botoes = cores
      ? cores.map((c, i) => `<button class="cor" style="background:${c}" aria-label="${nome} ${i + 1}" ${marcado(c)}></button>`)
      : Object.entries(formas).map(([v, texto]) => `<button ${marcado(v)}>${texto}</button>`);
    return `<div class="escolha"><b>${nome}</b><div>${botoes.join('')}</div></div>`;
  });
  return `<label class="escolha"><b>Nome</b><input id="campo-nome" maxlength="${MAX_DO_NOME}" value="${m.name}" autocomplete="off" enterkeyhint="done" /></label>${linhas.join('')}`;
}

// para: id de quem recebe a compra
export function painelDaLoja(cristais, grupo, todos, para) {
  const usados = todos.flatMap((m) => Object.values(m.equipamento));
  const quem = grupo.map((m) => `<button data-para="${m.id}" aria-pressed="${m.id === para}">${m.name}</button>`).join('');
  return `<div class="escolha"><b>Comprar para</b><div>${quem}</div></div>` + Object.entries(LUGARES).map(([lugar, nome]) => {
    const itens = Object.entries(EQUIPAMENTOS).filter(([, e]) => e.lugar === lugar && e.preco > 0);
    return `<h3>${nome}</h3>${itens.map(([id, e]) => {
      const tem = todos.reduce((s, m) => s + (m.mochila[id] ?? 0), 0) + usados.filter((u) => u === id).length;
      return `<button class="linha" data-comprar="${id}" ${cristais < e.preco ? 'disabled' : ''}><i>${e.icone}</i><span>${e.nome}${tem ? ` (tem ${tem})` : ''}<small>${bonus(e)}</small></span><em>${e.preco} 💎</em></button>`;
    }).join('')}`;
  }).join('');
}

export function painelDeRecrutamento(cristais, grupo, reserva) {
  const cheio = grupo.length >= MAX_NO_GRUPO;
  const meus = [...grupo, ...reserva].map((m, i) => {
    const noGrupo = i < grupo.length;
    const acao = i === 0 ? 'Líder' : noGrupo ? 'Deixar aqui' : 'Levar';
    return `<button class="linha" data-trocar="${m.id}" ${i === 0 || (!noGrupo && cheio) ? 'disabled' : ''}><i>${noGrupo ? '⭐' : '⛺'}</i><span>${m.name}<small>${VOCACOES[m.vocacao].nome} • nível ${m.level}</small></span><em>${acao}</em></button>`;
  });
  const novos = RECRUTAVEIS.filter((id) => ![...grupo, ...reserva].some((m) => m.id === id)).map((id) => {
    const p = PESSOAS[id];
    const v = VOCACOES[p.vocacao];
    return `<button class="linha" data-recrutar="${id}" ${cristais < p.custo ? 'disabled' : ''}><i>👤</i><span>${p.nome} • ${v.nome}<small>${p.texto}<br>${nomesDasHabilidades(p.vocacao)}</small></span><em>${p.custo} 💎</em></button>`;
  });
  return `<h3>Seu grupo (${grupo.length} de ${MAX_NO_GRUPO})</h3>${meus.join('')}${cheio ? '<p>Grupo cheio: para levar outra pessoa, deixe alguém aqui antes. Quem for recrutado agora espera no acampamento.</p>' : ''}<h3>Para recrutar</h3>${novos.join('') || '<p>Todos já estão com você!</p>'}`;
}

// ------------------------------------------------------------
// Inventário: o que cada pessoa veste e carrega
// ------------------------------------------------------------
const coisa = (id) => ITENS[id] ?? EQUIPAMENTOS[id];

// Nomes do grupo no topo: tocar troca de pessoa, soltar um ícone em cima passa para ela
export const nomesDoGrupo = (grupo, id) =>
  grupo.map((m) => `<button data-ver="${m.id}" aria-pressed="${m.id === id}">${m.name}<span class="medida hp"><i style="width:${(m.hp / m.maxHp) * 100}%"></i></span></button>`).join('');

// O que a pessoa veste, ao lado dela
export const vestindo = (m, escolhido) =>
  Object.entries(LUGARES).map(([lugar, nome]) => {
    const id = m.equipamento[lugar];
    if (!id) return `<span class="casa vaga"><small>${nome}</small></span>`;
    return `<button class="casa vaga" data-de="corpo" data-id="${id}" aria-label="${nome}: ${coisa(id).nome}" aria-pressed="${escolhido?.de === 'corpo' && escolhido.id === id}"><i>${coisa(id).icone}</i><small>${nome}</small></button>`;
  }).join('');

const diferenca = (d) =>
  ATRIBUTOS.filter(([k]) => d[k]).map(([k, n]) => `${d[k] > 0 ? '+' : '−'}${Math.abs(d[k])} ${n}`).join(' ') || 'Mesmos números';
const medidor = (m, item) => (item.mp ? `MP ${m.mp}/${m.maxMp}` : `HP ${m.hp}/${m.maxHp}`);

// O que acontece ao soltar em cima da pessoa: { serve, texto }
export function aoSoltarNaPessoa(m, id) {
  const e = EQUIPAMENTOS[id];
  if (!e) return podeUsar(m.mochila, id, m) ? { serve: true, texto: `Usar • ${medidor(m, ITENS[id])}` } : { serve: false, texto: 'Não faria efeito agora' };
  if (m.equipamento[e.lugar] === id) return { serve: false, texto: 'Já está usando um igual' };
  return { serve: true, texto: `Equipar • ${diferenca(compararPeca(m, id))}` };
}

const CASAS_POR_LINHA = 5;
const MINIMO_DE_CASAS = 10;
function grade(m, escolhido) {
  const ids = [...Object.keys(ITENS), ...Object.keys(EQUIPAMENTOS)].filter((id) => m.mochila[id] > 0);
  const cheias = ids.map((id) => `<button class="casa" data-de="mochila" data-id="${id}" aria-label="${coisa(id).nome}, ${m.mochila[id]}" aria-pressed="${escolhido?.de === 'mochila' && escolhido.id === id}"><i>${coisa(id).icone}</i><b>${m.mochila[id]}</b></button>`);
  const total = Math.max(MINIMO_DE_CASAS, Math.ceil(ids.length / CASAS_POR_LINHA) * CASAS_POR_LINHA);
  return cheias.join('') + '<span class="casa"></span>'.repeat(total - ids.length);
}

function detalhe(m, grupo, escolhido, confirmando) {
  if (!escolhido) return '<p>Arraste um ícone até a pessoa para equipar ou usar, ou até um nome lá em cima para passar. Toque para ver a descrição.</p>';
  const { id, de } = escolhido;
  const c = coisa(id);
  const peca = !!EQUIPAMENTOS[id];
  const quantos = de === 'mochila' ? ` × ${m.mochila[id]}` : ', em uso';
  const dados = `<div class="dados"><b>${c.icone} ${c.nome}${quantos}</b><span>${peca ? `${LUGARES[c.lugar]} • ${bonus(c)}` : c.texto}</span></div>`;
  if (de === 'corpo') return dados + (c.lugar === 'arma' ? '<p>Para trocar, arraste outra arma até a pessoa.</p>' : '<div class="botoes"><button data-tirar="sim">Tirar</button></div>');
  if (confirmando) return `${dados}<div class="botoes"><span>Jogar 1 fora?</span><button data-descartar="sim" class="perigo">Descartar</button><button data-descartar="nao" class="cinza">Não</button></div>`;
  const { serve, texto } = aoSoltarNaPessoa(m, id);
  const usar = peca
    ? `<button data-equipar="sim" ${serve ? '' : 'disabled'}>${texto}</button>`
    : grupo.map((g) => `<button data-usar="${g.id}" ${podeUsar(m.mochila, id, g) ? '' : 'disabled'}>${g.name}<small>${medidor(g, c)}</small></button>`).join('');
  const outros = grupo.filter((g) => g !== m).map((g) => `<button data-passar="${g.id}" class="azul">${g.name}</button>`).join('');
  return `${dados}${peca ? '' : '<h3>Usar em</h3>'}<div class="botoes">${usar}</div>
    ${outros ? '<h3>Passar 1 para</h3>' : ''}<div class="botoes">${outros}<button data-descartar="perguntar" class="cinza">🗑️ Descartar</button></div>`;
}

// escolhido: { id, de: 'mochila' | 'corpo' } ou null. recado: resultado da última ação
export function painelDeInventario(m, grupo, { escolhido, confirmando, recado }) {
  return `<p class="resumo">❤️ ${m.hp}/${m.maxHp} • 💧 ${m.mp}/${m.maxMp} • ⚔️ ${m.atk} ATQ</p>
    <div id="inventario"><div id="grade">${grade(m, escolhido)}</div>
    <div id="detalhe"><p id="recado" role="status">${recado}</p>${detalhe(m, grupo, escolhido, confirmando)}</div></div>
    <p class="resumo sobre">${VOCACOES[m.vocacao].nome} • nível ${m.level}<br>${afinidades(m)}<br>${nomesDasHabilidades(m.vocacao)}</p>`;
}
