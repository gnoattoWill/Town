// Salvamento em 3 espaços, com versão e cópia de segurança. Não sabe nada de tela: recebe o armazém pronto.
export const VERSAO_DO_ARQUIVO = 1;
export const ESPACOS = [1, 2, 3];
// Trocar quando os lugares dos cristais ou inimigos mudarem: o progresso do grupo fica, e o mundo recomeça.
export const MUNDO = 1;

const ATRIBUTOS = ['level', 'xp', 'nextXp', 'hp', 'maxHp', 'mp', 'maxMp', 'atk'];
const numero = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const indices = (lista) => lista.flatMap((sim, i) => (sim ? [i] : []));

export function empacotar({ grupo, cristais, mochila, coletados, vencidos, descanso, posicao, tempo, quando, bioma }) {
  return {
    versao: VERSAO_DO_ARQUIVO,
    mundo: MUNDO,
    quando,
    tempo: Math.round(tempo),
    bioma,
    grupo: grupo.map((m) => Object.fromEntries(['id', ...ATRIBUTOS].map((k) => [k, m[k]]))),
    cristais,
    mochila: { ...mochila },
    coletados: indices(coletados),
    vencidos: indices(vencidos),
    descanso,
    posicao: posicao.map((v) => Math.round(v * 100) / 100)
  };
}

// Devolve os dados prontos para usar, ou null se o arquivo não presta.
export function abrir(texto) {
  let d;
  try {
    d = JSON.parse(texto);
  } catch (e) {
    return null;
  }
  // Formatos antigos serão convertidos aqui, um passo por versão
  if (!d || d.versao !== VERSAO_DO_ARQUIVO) return null;
  const grupoBom = Array.isArray(d.grupo) && d.grupo.length > 0 &&
    d.grupo.every((m) => m && typeof m.id === 'string' && ATRIBUTOS.every((k) => numero(m[k])) && m.maxHp > 0 && m.nextXp > 0);
  const listas = Array.isArray(d.coletados) && Array.isArray(d.vencidos);
  const posicaoBoa = Array.isArray(d.posicao) && d.posicao.length === 3 && d.posicao.every(Number.isFinite);
  const mochilaBoa = d.mochila && typeof d.mochila === 'object' && Object.values(d.mochila).every(numero);
  if (!grupoBom || !listas || !posicaoBoa || !mochilaBoa || !numero(d.cristais) || !numero(d.tempo)) return null;
  return d.mundo === MUNDO ? d : { ...d, coletados: [], vencidos: [] };
}

// guarda: algo como o localStorage. Tudo aqui aguenta um armazém que falha ou não existe.
export function criarArmazem(pegarGuarda) {
  let guarda = null;
  try {
    guarda = pegarGuarda();
    guarda.setItem('town-teste', '1');
    guarda.removeItem('town-teste');
  } catch (e) {
    guarda = null;
  }
  const chave = (espaco) => `town-jogo-${espaco}`;
  const copia = (espaco) => `town-jogo-${espaco}-copia`;
  const pegar = (k) => {
    try {
      return guarda ? guarda.getItem(k) : null;
    } catch (e) {
      return null;
    }
  };
  return {
    funciona: guarda !== null,
    // { situacao: 'vazio' | 'bom' | 'copia' | 'estragado', dados }
    ler(espaco) {
      const atual = pegar(chave(espaco));
      const anterior = pegar(copia(espaco));
      if (atual === null && anterior === null) return { situacao: 'vazio', dados: null };
      const dados = atual && abrir(atual);
      if (dados) return { situacao: 'bom', dados };
      const reserva = anterior && abrir(anterior);
      return reserva ? { situacao: 'copia', dados: reserva } : { situacao: 'estragado', dados: null };
    },
    // O salvamento anterior só vira cópia se estiver bom. Devolve se deu certo.
    gravar(espaco, dados) {
      if (!guarda) return false;
      try {
        const atual = pegar(chave(espaco));
        if (atual && abrir(atual)) guarda.setItem(copia(espaco), atual);
        guarda.setItem(chave(espaco), JSON.stringify(dados));
        return true;
      } catch (e) {
        return false;
      }
    },
    apagar(espaco) {
      try {
        guarda?.removeItem(chave(espaco));
        guarda?.removeItem(copia(espaco));
      } catch (e) { /* sem armazém, nada a apagar */ }
    }
  };
}
