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
const atributos = (m) => `❤️ ${m.maxHp} vida • 💧 ${m.maxMp} MP • ⚔️ ${m.atk} ATQ`;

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

export function painelDeEquipamento(m, bau) {
  const lugares = Object.entries(LUGARES).map(([lugar, nome]) => {
    const usando = m.equipamento[lugar];
    const ids = Object.keys(EQUIPAMENTOS).filter((id) => EQUIPAMENTOS[id].lugar === lugar && (id === usando || bau[id] > 0));
    const botoes = ids.map((id) => {
      const e = EQUIPAMENTOS[id];
      return `<button class="linha" data-equipar="${id}" data-lugar="${lugar}" aria-pressed="${id === usando}"><i>${e.icone}</i><span>${e.nome}<small>${bonus(e)}</small></span><em>${id === usando ? 'Usando' : 'Usar'}</em></button>`;
    });
    if (usando && lugar !== 'arma') botoes.push(`<button class="linha" data-equipar="" data-lugar="${lugar}"><i>✖️</i><span>Tirar</span></button>`);
    return `<h3>${nome}</h3>${botoes.join('') || '<p>Nada aqui ainda. O ferreiro do acampamento vende.</p>'}`;
  });
  return `<p class="resumo">${VOCACOES[m.vocacao].nome} • nível ${m.level}<br>${atributos(m)}<br>${afinidades(m)}<br>${nomesDasHabilidades(m.vocacao)}</p>${lugares.join('')}`;
}

export function painelDaLoja(cristais, bau, todos) {
  const usados = todos.flatMap((m) => Object.values(m.equipamento));
  return Object.entries(LUGARES).map(([lugar, nome]) => {
    const itens = Object.entries(EQUIPAMENTOS).filter(([, e]) => e.lugar === lugar && e.preco > 0);
    return `<h3>${nome}</h3>${itens.map(([id, e]) => {
      const tem = (bau[id] ?? 0) + usados.filter((u) => u === id).length;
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

// Tudo que há para mostrar na grade: itens primeiro, depois equipamentos guardados
export const conteudoDaMochila = (mochila, bau) => [
  ...Object.keys(ITENS).filter((id) => mochila[id] > 0).map((id) => ({ tipo: 'item', id, quantos: mochila[id], ...ITENS[id] })),
  ...Object.keys(EQUIPAMENTOS).filter((id) => bau[id] > 0).map((id) => ({ tipo: 'peca', id, quantos: bau[id], ...EQUIPAMENTOS[id] }))
];

const MINIMO_DE_CASAS = 15;
export function gradeDaMochila(coisas, escolhida) {
  const cheias = coisas.map((c) => `<button class="casa" data-tipo="${c.tipo}" data-id="${c.id}" aria-label="${c.nome}, ${c.quantos}" aria-pressed="${c === escolhida}"><i>${c.icone}</i><b>${c.quantos}</b></button>`);
  const total = Math.max(MINIMO_DE_CASAS, Math.ceil(coisas.length / 5) * 5);
  return cheias.join('') + '<span class="casa"></span>'.repeat(total - coisas.length);
}

const diferenca = (d) =>
  ATRIBUTOS.filter(([k]) => d[k]).map(([k, n]) => `${d[k] > 0 ? '+' : '−'}${Math.abs(d[k])} ${n}`).join(' ') || 'Igual';

// Descrição, em quem usar e descartar. confirmando: já tocou em Descartar uma vez
export function detalheDaMochila(c, mochila, grupo, confirmando) {
  if (!c) return '<p>Toque em uma casa para ver o que é.</p>';
  const pessoas = grupo.map((m, i) => {
    const usando = c.tipo === 'peca' && m.equipamento[c.lugar] === c.id;
    const serve = c.tipo === 'item' ? podeUsar(mochila, c.id, m) : !usando;
    const texto = usando ? 'Já usa' : c.tipo === 'peca' ? diferenca(compararPeca(m, c.id)) : c.mp ? `MP ${m.mp}/${m.maxMp}` : `HP ${m.hp}/${m.maxHp}`;
    return `<button data-usar="${i}" ${serve ? '' : 'disabled'}>${m.name}<small>${texto}</small></button>`;
  });
  const descartar = confirmando
    ? '<div class="descartar"><span>Jogar 1 fora?</span><button data-descartar="sim" class="perigo">Descartar</button><button data-descartar="nao">Não</button></div>'
    : '<div class="descartar"><button data-descartar="perguntar">🗑️ Descartar</button></div>';
  return `<div class="dados"><b>${c.icone} ${c.nome} × ${c.quantos}</b><span>${c.texto ?? `${LUGARES[c.lugar]} • ${bonus(c)}`}</span></div>
    <h3>${c.tipo === 'peca' ? 'Equipar em' : 'Usar em'}</h3><div class="usar">${pessoas.join('')}</div>${descartar}`;
}
