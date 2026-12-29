// Conta quadros por segundo. Só mede a tela: o combate continua no relogio.
const JANELA_MS = 10000;
const PARADO_MS = 1000; // intervalo maior que isto é aba escondida, não lentidão

export function criarMedidor() {
  let quadros = []; // [instante, duração]
  let ultimo = null;
  return {
    quadro(agora) {
      if (ultimo !== null && agora - ultimo < PARADO_MS && agora > ultimo) quadros.push([agora, agora - ultimo]);
      ultimo = agora;
      if (quadros.length > 4000 || (quadros.length && agora - quadros[0][0] > JANELA_MS + 1000)) {
        quadros = quadros.filter(([t]) => agora - t <= JANELA_MS);
      }
    },
    // fps: último meio segundo. media e minimo: últimos 10 s. minimo é o do quadro mais lento.
    ler() {
      if (!quadros.length) return { fps: 0, media: 0, minimo: 0 };
      const fim = quadros[quadros.length - 1][0];
      const fps = (lista) => Math.round((lista.length * 1000) / lista.reduce((s, q) => s + q[1], 0));
      const janela = quadros.filter(([t]) => fim - t <= JANELA_MS);
      const pior = janela.reduce((m, q) => Math.max(m, q[1]), 0);
      return { fps: fps(janela.filter(([t]) => fim - t < 500)), media: fps(janela), minimo: Math.round(1000 / pior) };
    },
    zerar() {
      quadros = [];
      ultimo = null;
    }
  };
}

// Resolução automática: baixa um degrau quando o jogo fica 2 s seguidos abaixo de 50 quadros. Se baixar não
// deixar mais rápido (celular limitado a 30 quadros, por exemplo), volta ao degrau anterior e para de mexer.
export const RESOLUCOES = [1.5, 1.25, 1, 0.8];
export function criarAjusteDeResolucao() {
  let degrau = 0;
  let lentoDesde = null;
  let soma = 0;
  let leituras = 0;
  let mediaAntes = null;
  let parado = false;
  return {
    atual: () => RESOLUCOES[degrau],
    // Chamar a cada meio segundo. Devolve a nova resolução quando muda, ou null
    avaliar(fps, agora) {
      if (parado || fps === 0) return null;
      if (fps >= 50) {
        lentoDesde = null;
        return null;
      }
      if (lentoDesde === null) {
        lentoDesde = agora;
        soma = leituras = 0;
        return null; // a primeira leitura ainda mistura quadros de antes
      }
      soma += fps;
      leituras++;
      if (agora - lentoDesde < 2000) return null;
      const media = soma / leituras;
      lentoDesde = null;
      if (mediaAntes !== null && media < mediaAntes * 1.05) {
        parado = true;
        degrau--;
        return RESOLUCOES[degrau];
      }
      if (degrau === RESOLUCOES.length - 1) return null;
      mediaAntes = media;
      degrau++;
      return RESOLUCOES[degrau];
    }
  };
}
