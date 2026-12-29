// Conteúdo dos painéis de personagem, loja e recrutamento. Só monta o texto da página; quem liga os botões é o main.js.
import { APARENCIA, MAX_DO_NOME } from '../data/aparencia.js';
import { EQUIPAMENTOS, LUGARES } from '../data/equipamentos.js';
import { ELEMENTOS, RESISTENCIA } from '../data/elementos.js';
import { HABILIDADES } from '../data/habilidades.js';
import { compararResistencias, resistencia } from '../combat/elementos.js';
import { ITENS } from '../data/itens.js';
import { podeUsar } from '../combat/mochila.js';
import { habilidadesDe } from '../core/magias.js';
import { compararPeca } from '../core/personagem.js';
import { MAX_NO_GRUPO, PESSOAS, RECRUTAVEIS, VOCACOES } from '../data/pessoas.js';

const ATRIBUTOS = [['atk', 'ATQ'], ['vida', 'vida'], ['mp', 'MP']];
const comSinal = (n) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
const resistencias = (res) => Object.entries(res).map(([e, n]) => `${ELEMENTOS[e].icone}${comSinal(n)}`).join(' ');
const bonus = (e) =>
  [
    ...ATRIBUTOS.filter(([k]) => e[k]).map(([k, n]) => `+${e[k]} ${n}`),
    ...(e.elemento ? [`Golpe de ${ELEMENTOS[e.elemento].nome} ${ELEMENTOS[e.elemento].icone}`] : []),
    ...(e.res ? [resistencias(e.res)] : [])
  ].join(' • ') || 'Sem bônus';
// A soma da pessoa com tudo que ela veste
const tabelaDeResistencias = (m) =>
  Object.entries(ELEMENTOS).map(([e, { icone, nome }]) => {
    const r = resistencia(m, e);
    const tipo = r >= RESISTENCIA.marca ? 'boa' : r <= -RESISTENCIA.marca ? 'ruim' : '';
    return `<span class="${tipo}" aria-label="${nome}: ${r}">${icone}<b>${r ? comSinal(r) : 0}</b></span>`;
  }).join('');
const iconeDaHabilidade = (h) => ELEMENTOS[h.elemento]?.icone ?? '💚';
const nomesDasHabilidades = (m) => habilidadesDe(m).map((id) => `${iconeDaHabilidade(HABILIDADES[id])} ${HABILIDADES[id].nome}`).join(' • ');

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

const escolherPessoa = (titulo, grupo, para) =>
  `<div class="escolha"><b>${titulo}</b><div>${grupo.map((m) => `<button data-para="${m.id}" aria-pressed="${m.id === para}">${m.name}</button>`).join('')}</div></div>`;

// professor: id em PESSOAS. para: id de quem vai aprender
export function painelDoProfessor(ouro, grupo, professor, para) {
  const m = grupo.find((g) => g.id === para);
  const linhas = PESSOAS[professor].ensina.map((id) => {
    const h = HABILIDADES[id];
    const sabe = m.magias.includes(id);
    const efeito = h.cura ? `Cura ${h.cura} de vida do grupo` : `${ELEMENTOS[h.elemento].nome}, ATQ × ${String(h.poder).replace('.', ',')}`;
    return `<button class="linha" data-aprender="${id}" ${sabe || ouro < h.preco ? 'disabled' : ''}><i>${iconeDaHabilidade(h)}</i><span>${h.nome}<small>${efeito} • gasta ${h.custo} MP</small></span><em>${sabe ? 'Já sabe' : `${h.preco} 💰`}</em></button>`;
  });
  return `${escolherPessoa('Ensinar para', grupo, para)}<p class="resumo">MP máximo de ${m.name}: ${m.maxMp}</p><h3>Magias</h3>${linhas.join('')}`;
}

// para: id de quem recebe a compra
export function painelDaLoja(ouro, grupo, todos, para) {
  const usados = todos.flatMap((m) => Object.values(m.equipamento));
  return escolherPessoa('Comprar para', grupo, para) + Object.entries(LUGARES).map(([lugar, nome]) => {
    const itens = Object.entries(EQUIPAMENTOS).filter(([, e]) => e.lugar === lugar && e.preco > 0);
    return `<h3>${nome}</h3>${itens.map(([id, e]) => {
      const tem = todos.reduce((s, m) => s + (m.mochila[id] ?? 0), 0) + usados.filter((u) => u === id).length;
      return `<button class="linha" data-comprar="${id}" ${ouro < e.preco ? 'disabled' : ''}><i>${e.icone}</i><span>${e.nome}${tem ? ` (tem ${tem})` : ''}<small>${bonus(e)}</small></span><em>${e.preco} 💰</em></button>`;
    }).join('')}`;
  }).join('');
}

export function painelDeRecrutamento(ouro, grupo, reserva) {
  const cheio = grupo.length >= MAX_NO_GRUPO;
  const meus = [...grupo, ...reserva].map((m, i) => {
    const noGrupo = i < grupo.length;
    const acao = i === 0 ? 'Líder' : noGrupo ? 'Deixar aqui' : 'Levar';
    return `<button class="linha" data-trocar="${m.id}" ${i === 0 || (!noGrupo && cheio) ? 'disabled' : ''}><i>${noGrupo ? '⭐' : '⛺'}</i><span>${m.name}<small>${VOCACOES[m.vocacao].nome} • nível ${m.level}</small></span><em>${acao}</em></button>`;
  });
  const novos = RECRUTAVEIS.filter((id) => ![...grupo, ...reserva].some((m) => m.id === id)).map((id) => {
    const p = PESSOAS[id];
    const v = VOCACOES[p.vocacao];
    return `<button class="linha" data-recrutar="${id}" ${ouro < p.custo ? 'disabled' : ''}><i>👤</i><span>${p.nome} • ${v.nome}<small>${p.texto}<br>${nomesDasHabilidades(p)}</small></span><em>${p.custo} 💰</em></button>`;
  });
  return `<h3>Seu grupo (${grupo.length} de ${MAX_NO_GRUPO})</h3>${meus.join('')}${cheio ? '<p>Grupo cheio: para levar outra pessoa, deixe alguém aqui antes. Quem for recrutado agora espera em Pedra Clara.</p>' : ''}<h3>Para recrutar</h3>${novos.join('') || '<p>Todos já estão com você!</p>'}`;
}

// ------------------------------------------------------------
// Inventário: o que cada pessoa veste e carrega
// ------------------------------------------------------------
const coisa = (id) => ITENS[id] ?? EQUIPAMENTOS[id];

const medida = (tipo, tem, cheio) => `<span class="medida ${tipo}"><i style="width:${(tem / cheio) * 100}%"></i></span>`;

// Nomes do grupo no topo: tocar troca de pessoa, soltar um ícone em cima passa para ela
export const nomesDoGrupo = (grupo, id) =>
  grupo.map((m) => `<button data-ver="${m.id}" aria-pressed="${m.id === id}">${m.name}${medida('hp', m.hp, m.maxHp)}${medida('mp', m.mp, m.maxMp)}</button>`).join('');

// O que a pessoa veste, dos dois lados dela
export const vestindo = (m, escolhido) =>
  ['cabeca', 'corpo', 'bracos', 'arma', 'pernas'].map((lugar) => {
    const nome = LUGARES[lugar];
    const id = m.equipamento[lugar];
    if (!id) return `<span class="casa vaga"><small>${nome}</small></span>`;
    return `<button class="casa vaga" data-de="corpo" data-id="${id}" aria-label="${nome}: ${coisa(id).nome}" style="--cor:${coisa(id).cor ?? 'transparent'}" aria-pressed="${escolhido?.de === 'corpo' && escolhido.id === id}"><i>${coisa(id).icone}</i><small>${nome}</small></button>`;
  }).join('');

const diferenca = (d) =>
  [...ATRIBUTOS.filter(([k]) => d[k]).map(([k, n]) => `${comSinal(d[k])} ${n}`), resistencias(d.res)].filter(Boolean).join(' ') || 'Mesmos números';
const medidor = (m, item) => (item.mp ? `MP ${m.mp}/${m.maxMp}` : `HP ${m.hp}/${m.maxHp}`);

// O que acontece ao soltar em cima da pessoa: { serve, texto }
export function aoSoltarNaPessoa(m, id) {
  const e = EQUIPAMENTOS[id];
  if (!e) return podeUsar(m.mochila, id, m) ? { serve: true, texto: `Usar • ${medidor(m, ITENS[id])}` } : { serve: false, texto: 'Não faria efeito agora' };
  if (m.equipamento[e.lugar] === id) return { serve: false, texto: 'Já está usando um igual' };
  return { serve: true, texto: `Equipar • ${diferenca({ ...compararPeca(m, id), res: compararResistencias(m, id) })}` };
}

const CASAS_POR_LINHA = 5;
const MINIMO_DE_CASAS = 10;
function grade(m, escolhido) {
  const ids = [...Object.keys(ITENS), ...Object.keys(EQUIPAMENTOS)].filter((id) => m.mochila[id] > 0);
  const cheias = ids.map((id) => `<button class="casa" data-de="mochila" data-id="${id}" aria-label="${coisa(id).nome}, ${m.mochila[id]}" style="--cor:${coisa(id).cor ?? 'transparent'}" aria-pressed="${escolhido?.de === 'mochila' && escolhido.id === id}"><i>${coisa(id).icone}</i><b>${m.mochila[id]}</b></button>`);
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

const valor = (tipo, sigla, tem, cheio) => `<div>${sigla} ${tem}/${cheio}${medida(tipo, tem, cheio)}</div>`;

// onde: ouro e lugar do mundo. escolhido: { id, de: 'mochila' | 'corpo' } ou null. recado: resultado da última ação
export function painelDeInventario(m, grupo, { escolhido, confirmando, recado }, onde) {
  return `<p class="resumo ficha"><span>${VOCACOES[m.vocacao].nome} • nível ${m.level} • ⚔️ ${m.atk} ATQ</span><span>${onde}</span></p>
    <div id="medidas">${valor('hp', 'HP', m.hp, m.maxHp)}${valor('mp', 'MP', m.mp, m.maxMp)}${valor('xp', 'XP', m.xp, m.nextXp)}</div>
    <div id="inventario"><div id="grade">${grade(m, escolhido)}</div>
    <div id="detalhe"><p id="recado" role="status">${recado}</p>${detalhe(m, grupo, escolhido, confirmando)}</div></div>
    <h3>Resistências (%)</h3><div id="resistencias">${tabelaDeResistencias(m)}</div>
    <p class="resumo sobre">${nomesDasHabilidades(m)}</p>`;
}
