// Sons e músicas gerados por código com Web Audio: nenhum arquivo de áudio é carregado.
// A música usa o relógio do próprio áudio; o combate continua no relógio do jogo.
import { frequencia, lerNotas, segundosPorPasso } from '../core/musica.js';
import { MUSICAS } from '../data/musicas.js';

const ANTECEDENCIA = 0.25; // segundos de música agendados à frente
const VOLUME_SONS = 1.2;
const VOLUME_MUSICA = 0.4;
const GANHO_CHIADO = 3; // o filtro tira quase toda a força do ruído

export function criarSom({ criarContexto = () => new AudioContext({ latencyHint: 'interactive' }) } = {}) {
  let ctx = null;
  let saida, canalSons, canalMusica, ruido;
  let sonsLigados = true;
  let musicaLigada = true;
  let suspenso = false;
  let pedida = null; // nome da música que deveria estar tocando
  let atual = null; // { nome, ganho, passo, proximo, vozes, bateria }

  function montar() {
    ctx = criarContexto();
    saida = ctx.createDynamicsCompressor(); // segura os picos quando vários sons se somam
    saida.connect(ctx.destination);
    canalSons = ctx.createGain();
    canalSons.gain.value = sonsLigados ? VOLUME_SONS : 0;
    canalSons.connect(saida);
    canalMusica = ctx.createGain();
    canalMusica.gain.value = musicaLigada ? VOLUME_MUSICA : 0;
    canalMusica.connect(saida);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // Volume que ataca rápido e some até o fim da nota.
  function envelope(volume, t, dur, destino) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(destino);
    return g;
  }

  function tom({ de, ate = de, dur, volume, onda = 'sine', atraso = 0, em = null, destino = canalSons }) {
    const t = em ?? ctx.currentTime + atraso;
    const o = ctx.createOscillator();
    o.type = onda;
    o.frequency.setValueAtTime(de, t);
    if (ate !== de) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    o.connect(envelope(volume, t, dur, destino));
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function chiado({ de, ate = de, dur, volume, filtro = 'bandpass', q = 1, atraso = 0, em = null, destino = canalSons }) {
    const t = em ?? ctx.currentTime + atraso;
    const s = ctx.createBufferSource();
    s.buffer = ruido;
    const f = ctx.createBiquadFilter();
    f.type = filtro;
    f.Q.value = q;
    f.frequency.setValueAtTime(de, t);
    if (ate !== de) f.frequency.exponentialRampToValueAtTime(ate, t + dur);
    s.connect(f);
    f.connect(envelope(volume * GANHO_CHIADO, t, dur, destino));
    s.start(t, Math.random() * 0.4);
    s.stop(t + dur + 0.02);
  }

  const melodia = (notas, passo, dur, volume, onda = 'triangle') =>
    notas.forEach((n, i) => tom({ de: frequencia(n), dur, volume, onda, atraso: i * passo }));

  const SONS = {
    porta: () => {
      tom({ de: 190, ate: 120, dur: 0.16, volume: 0.3, onda: 'triangle' });
      chiado({ de: 700, ate: 260, dur: 0.22, volume: 0.25, q: 1.5 });
    },
    botao: () => tom({ de: 660, ate: 880, dur: 0.06, volume: 0.15, onda: 'triangle' }),
    corte: () => chiado({ de: 900, ate: 4200, dur: 0.18, volume: 0.35, q: 1.2 }),
    acerto: () => {
      chiado({ de: 1800, ate: 300, dur: 0.12, volume: 0.6 });
      tom({ de: 190, ate: 70, dur: 0.16, volume: 0.6, onda: 'triangle' });
    },
    feroz: () => {
      chiado({ de: 2600, ate: 180, dur: 0.32, volume: 0.7 });
      tom({ de: 240, ate: 45, dur: 0.34, volume: 0.7, onda: 'triangle' });
    },
    raio: () => {
      tom({ de: 1900, ate: 120, dur: 0.3, volume: 0.2, onda: 'sawtooth' });
      chiado({ de: 5000, ate: 700, dur: 0.35, volume: 0.5 });
    },
    fogo: () => {
      chiado({ de: 300, ate: 1500, dur: 0.14, volume: 0.5, q: 0.7 });
      chiado({ de: 900, ate: 120, dur: 0.5, volume: 0.8, q: 0.6, atraso: 0.08 });
      tom({ de: 130, ate: 42, dur: 0.4, volume: 0.6, onda: 'triangle' });
    },
    gelo: () => {
      [2093, 2637, 3136, 4186].forEach((f, i) => tom({ de: f, dur: 0.3, volume: 0.12, atraso: i * 0.04 }));
      chiado({ de: 6500, ate: 2600, dur: 0.3, volume: 0.35, q: 2 });
    },
    vento: () => {
      chiado({ de: 500, ate: 2800, dur: 0.22, volume: 0.6, q: 2 });
      chiado({ de: 2600, ate: 400, dur: 0.36, volume: 0.6, q: 2, atraso: 0.16 });
    },
    sombra: () => {
      tom({ de: 70, ate: 190, dur: 0.45, volume: 0.45, onda: 'sawtooth' });
      tom({ de: 310, ate: 58, dur: 0.5, volume: 0.35, onda: 'square' });
    },
    luz: () => {
      melodia(['E5', 'B5', 'E6', 'G#6'], 0.035, 0.55, 0.16, 'sine');
      chiado({ de: 5000, dur: 0.35, volume: 0.15, filtro: 'highpass' });
    },
    magia: () => tom({ de: 260, ate: 780, dur: 0.4, volume: 0.16 }), // juntando força
    cura: () => melodia(['C5', 'E5', 'G5', 'C6'], 0.08, 0.4, 0.2, 'sine'),
    // Aviso: o slime se encolhe. Salto: ele parte para o golpe.
    aviso: () => tom({ de: 300, ate: 150, dur: 0.3, volume: 0.35, onda: 'triangle' }),
    salto: () => tom({ de: 180, ate: 620, dur: 0.22, volume: 0.35, onda: 'triangle' }),
    guarda: () => chiado({ de: 2400, ate: 5200, dur: 0.07, volume: 0.22, q: 2 }),
    esquiva: () => chiado({ de: 2600, ate: 420, dur: 0.24, volume: 0.6, q: 1.4 }),
    esquivaPerfeita: () => melodia(['E6', 'B6'], 0.06, 0.25, 0.18, 'sine'),
    // Parciais fora da série harmônica soam como metal. A variação evita repetir o som igual.
    parry: () => {
      const v = 0.96 + Math.random() * 0.08;
      [[1180, 0.7, 0.26], [1870, 0.55, 0.2], [2960, 0.4, 0.14], [4310, 0.25, 0.1]].forEach(([f, dur, volume]) =>
        tom({ de: f * v, dur, volume })
      );
      chiado({ de: 7000, dur: 0.05, volume: 0.3, filtro: 'highpass' });
      tom({ de: 260, ate: 110, dur: 0.12, volume: 0.45, onda: 'triangle' });
    },
    dano: () => {
      tom({ de: 220, ate: 55, dur: 0.28, volume: 0.5, onda: 'square' });
      chiado({ de: 700, ate: 160, dur: 0.22, volume: 0.7 });
    },
    encontro: () => melodia(['A4', 'C5', 'D#5', 'A5', 'D#5', 'A5'], 0.07, 0.16, 0.12, 'square'),
    vitoria: () => melodia(['G4', 'C5', 'E5', 'G5', 'E5', 'G5'], 0.12, 0.35, 0.28),
    nivel: () => {
      melodia(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.08, 0.5, 0.24, 'triangle');
      melodia(['C4', 'G4', 'C5'], 0.16, 0.6, 0.16, 'square');
    },
    derrota: () => melodia(['A4', 'G4', 'E4', 'C4', 'A3'], 0.22, 0.5, 0.3),
    descanso: () => melodia(['C4', 'G4', 'E5', 'D5', 'G5'], 0.16, 0.8, 0.25, 'sine'),
    moeda: () => melodia(['B5', 'E6'], 0.06, 0.25, 0.16),
    moedas: () => melodia(['B5', 'E6', 'B5', 'E6', 'G#6', 'B6'], 0.075, 0.2, 0.13)
  };

  function comecar(nome) {
    if (atual) {
      const velho = atual.ganho;
      velho.gain.cancelScheduledValues(ctx.currentTime);
      velho.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    }
    atual = null;
    if (!nome) return;
    const m = MUSICAS[nome];
    const ganho = ctx.createGain();
    ganho.connect(canalMusica);
    atual = {
      nome,
      ganho,
      passo: 0,
      proximo: ctx.currentTime + 0.1,
      duracao: segundosPorPasso(m.bpm),
      vozes: m.vozes.map((v) => ({ ...v, notas: lerNotas(v.notas) })),
      bateria: m.bateria.map((b) => lerNotas(b)),
      volumeBateria: m.volumeBateria
    };
  }

  function tocarPasso(a) {
    const em = a.proximo;
    const destino = a.ganho;
    for (const v of a.vozes) {
      const nota = v.notas[a.passo % v.notas.length];
      if (nota) tom({ de: frequencia(nota), dur: a.duracao * v.duracaoPassos, volume: v.volume, onda: v.onda, em, destino });
    }
    for (const b of a.bateria) {
      const peca = b[a.passo % b.length];
      const volume = a.volumeBateria;
      if (peca === 'B') tom({ de: 150, ate: 45, dur: 0.14, volume, em, destino });
      if (peca === 'C') chiado({ de: 1900, dur: 0.12, volume: volume * 0.7, q: 0.7, em, destino });
      if (peca === 'P') chiado({ de: 7000, dur: 0.04, volume: volume * 0.35, filtro: 'highpass', em, destino });
    }
    a.passo++;
    a.proximo += a.duracao;
  }

  return {
    // O navegador só libera som depois de um toque. Chamar em todo gesto é seguro.
    liberar() {
      try {
        if (!ctx) montar();
        if (!suspenso && ctx.state !== 'running') ctx.resume().catch(() => {});
      } catch (e) {
        ctx = null; // aparelho sem Web Audio: o jogo segue mudo
      }
    },
    tocar(nome) {
      if (ctx && sonsLigados && ctx.state === 'running') SONS[nome]();
    },
    musica(nome) { pedida = nome; },

    // Chamado a cada quadro: agenda as próximas notas.
    atualizar() {
      if (!ctx || ctx.state !== 'running') return;
      if ((atual ? atual.nome : null) !== pedida) comecar(pedida);
      if (!atual) return;
      // Depois de uma travada, continua de agora em vez de tocar tudo que ficou para trás
      if (atual.proximo < ctx.currentTime) atual.proximo = ctx.currentTime + 0.02;
      while (atual.proximo < ctx.currentTime + ANTECEDENCIA) tocarPasso(atual);
    },

    suspender() {
      suspenso = true;
      if (ctx) ctx.suspend().catch(() => {});
    },
    retomar() {
      suspenso = false;
      if (ctx) ctx.resume().catch(() => {});
    },
    ligarSons(sim) {
      sonsLigados = sim;
      if (ctx) canalSons.gain.value = sim ? VOLUME_SONS : 0;
    },
    ligarMusica(sim) {
      musicaLigada = sim;
      if (ctx) canalMusica.gain.value = sim ? VOLUME_MUSICA : 0;
    },
    nomes: Object.keys(SONS)
  };
}
