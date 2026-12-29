// Conteúdo dos painéis de personagem, loja e recrutamento. Só monta o texto da página; quem liga os botões é o main.js.
import { APARENCIA, MAX_DO_NOME } from '../data/aparencia.js';
import { EQUIPAMENTOS, LUGARES } from '../data/equipamentos.js';
import { MAX_NO_GRUPO, PESSOAS, RECRUTAVEIS, VOCACOES } from '../data/pessoas.js';

const bonus = (e) =>
  [['atk', 'ATQ'], ['vida', 'vida'], ['mp', 'MP']].filter(([k]) => e[k]).map(([k, n]) => `+${e[k]} ${n}`).join(' • ') || 'Sem bônus';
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
  return `<p class="resumo">${VOCACOES[m.vocacao].nome} • nível ${m.level}<br>${atributos(m)}</p>${lugares.join('')}`;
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
    const cura = v.cura ? `, Cura de ${v.cura.vida}` : '';
    return `<button class="linha" data-recrutar="${id}" ${cristais < p.custo ? 'disabled' : ''}><i>👤</i><span>${p.nome} • ${v.nome}<small>${p.texto}<br>${v.habilidade.nome}${cura}</small></span><em>${p.custo} 💎</em></button>`;
  });
  return `<h3>Seu grupo (${grupo.length} de ${MAX_NO_GRUPO})</h3>${meus.join('')}${cheio ? '<p>Grupo cheio: para levar outra pessoa, deixe alguém aqui antes. Quem for recrutado agora espera no acampamento.</p>' : ''}<h3>Para recrutar</h3>${novos.join('') || '<p>Todos já estão com você!</p>'}`;
}
