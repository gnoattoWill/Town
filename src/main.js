import { criarSom } from './audio/som.js';
import { JANELA, avaliarDefesa, calcularToque, esperarDecisao, toleranciaFinal } from './combat/defesa.js';
import { descansar, perderBatalha, recompensa, recuperarMpDoAtaque } from './combat/descanso.js';
import { danoRecebido, ganharXp, ganhosDeNivel } from './combat/regras.js';
import { criarRelogio } from './core/relogio.js';
import { MP_ATAQUE_BASICO, PONTOS_DE_DESCANSO, RAIO_DESCANSO } from './data/descanso.js';
import { inimigosDoBioma } from './data/inimigos.js';
import { LUGARES, ehHabitado, pontoDaPlanta } from './data/lugares.js';
import { BAUS, abrirBau } from './world/tesouros.js';
import { criarNinhos } from './world/ninhos.js';
import { EQUIPAMENTOS } from './data/equipamentos.js';
import { GRUPO_INICIAL, LUGARES_DAS_PESSOAS, MAX_NO_GRUPO, PESSOAS, RAIO_DE_CONVERSA } from './data/pessoas.js';
import { comprar, criarMembro, equipar, limparNome, recalcular, recrutar, trocarDeLugar } from './core/personagem.js';
import { empunhar, vestir } from './render/pessoas.js';
import { aoSoltarNaPessoa, nomesDoGrupo, painelDaLoja, painelDoProfessor, painelDeAparencia, painelDeInventario, painelDeMissoes, painelDeRecrutamento, painelDoDiario, vestindo } from './render/paineis.js';
import { criarTerreno } from './render/terreno3d.js';
import {
  ALTURA_NIVEL,
  TOPO_DA_ILHA,
  GRADE,
  INTERIORES,
  caminhoLivre,
  celulaEm,
  CELULA,
  acessivel,
  acompanharChao,
  alturaDoChao,
  criarPasso,
  inclinacaoParaVer,
  mesmoAlcance,
  podePassar,
  WORLD_SIZE,
  HALF_WORLD,
  distanciaNoMundo,
  getTerrainInfoAt,
  createBiomeColor
} from './world/terreno.js';
import { SALA } from './data/salaDeTestes.js';
import { devolverProgresso, guardarProgresso } from './combat/teste.js';
import { ATLAS } from './world/blocos.js';
import { CURVATURA_PADRAO } from './world/curvatura.js';
import { ATMOSFERA, criarCeu, mudarAtmosfera } from './render/atmosfera.js';
import { AMBIENTES, BIOMAS } from './data/biomas.js';
import { criarRecorte } from './render/recorte.js';
import { criarAjusteDeResolucao, criarMedidor } from './core/medidor.js';
import { VERSAO } from './versao.js';
import { ITENS } from './data/itens.js';
import { descartarUm, guardarAchados, passarUm, usarItem } from './combat/mochila.js';
import { mapaReduzido } from './world/mapa.js';
import { ESPACOS, MUNDO, criarArmazem, empacotar } from './core/salvamento.js';
import { TITULOS } from './data/letras.js';
import { desenharLetreiro } from './render/letreiro.js';
import { criarCortina } from './render/cortina.js';
import { criarCarga, criarEfeito, criarMoedas } from './render/efeitos.js';
import { armarGolpe, endireitar, erguerArma, jeitoDaArma, pontaDaArma, posarGolpe, posarMagia, posarTranco, sumirRastro } from './render/animAtaque.js';
import { criarBrilho } from './render/brilho.js';
import { ANUNCIO_DO_INIMIGO_MS, CONTRA_ATAQUE, DESVIO_MS, GOLPE_DUPLO, IMPACTO_MS, JANELA_DE_ATAQUE, MP_POR_PARRY, PREPARO_DO_ATAQUE_MS, TRANCO_MS } from './data/golpes.js';
import { AFINIDADES, ELEMENTOS } from './data/elementos.js';
import { aprender, habilidadesDe } from './core/magias.js';
import { aceitar, criarMissoes, entrarNaGuilda, entregar, limparMissoes, missao, missaoDaVez, registrar, situacao, vantagem } from './core/missoes.js';
import { GUILDAS } from './data/guildas.js';
import { criarMarca } from './render/marca.js';
import { HABILIDADES } from './data/habilidades.js';
import { afinidadeDaPessoa, afinidadeDoInimigo, anotarDescoberta, danoNaPessoa, elementoDaArma, ganhaTurno, resolverGolpe } from './combat/elementos.js';
import { avaliarAtaque } from './combat/ataque.js';
import { criarMiraDeAtaque } from './render/mira.js';
import { CONJURAR, ESPADA, INVESTIDA_DO_GRUPO, JEITOS, MOVIMENTO } from './data/movimento.js';
import { acelerar, escolherAlvo, girar } from './world/movimento.js';
import { animarAndar } from './render/animAndar.js';
import { criarConstrucoes } from './render/construcoes.js';
import { criarBau, criarInterior } from './render/interior.js';
import { criarDecoracao } from './render/decoracao.js';
import { apareceNaTela, detalheSoPerto, mirar, rollingLogUniforms, semCorteAutomatico } from './render/rollingLog.js';
import { ESQUIVA_MS, PARRY_MS, criarFaisca, posarDesvio, posarEsquiva, posarParry } from './render/animDefesa.js';
import { buildFogueiraMesh, buildMiraMesh, descartar } from './render/modelos.js';
import { alturaDoMob, animarMob, criarMob } from './render/mobs.js';

const THREE = globalThis.THREE;

window.addEventListener('DOMContentLoaded', () => {
  const errorBanner = document.getElementById('error-banner');
  function showError(err) {
    console.error(err);
    if (errorBanner) {
      errorBanner.textContent = 'Erro na engine: ' + (err && err.message ? err.message : String(err));
      errorBanner.style.display = 'block';
    }
  }

  try {
    if (typeof THREE === 'undefined') {
      throw new Error('Three.js não carregou corretamente.');
    }

    // ============================================================
    // 1. CONSTANTES E ESTADO GLOBAL
    // ============================================================

    const relogio = criarRelogio();
    const janela = JANELA;
    const som = criarSom();
    som.musica('mapa');

    const state = {
      mode: 'TITULO', // TITULO | EXPLORE | BATTLE
      espaco: null, // espaço de salvamento em uso
      tempo: 0, // segundos de jogo
      playerPos: new THREE.Vector3(0, 0, 0),
      playerAngle: 0,
      vel: { x: 0, z: 0 },
      rumo: 0, // para onde o grupo anda; playerAngle é para onde o Herói olha
      alvo: null, // inimigo na mira
      zoomLevel: 2.15, // Padrão: zoom out máximo
      curveStrength: CURVATURA_PADRAO,
      ouro: 0,
      reserva: [], // recrutados que esperam em Pedra Clara
      achados: [], // baús abertos e lugares visitados
      missoes: criarMissoes(), // ver src/core/missoes.js
      descobertas: {}, // afinidades que o jogador já viu: { inimigo: [elementos] }
      painel: null, // painel aberto: { tipo: 'pessoa' | 'loja' | 'recrutar' | 'professor', ... }
      ultimoDescanso: PONTOS_DE_DESCANSO[0],
      teste: null, // modo de testes: { guardado, posicao, descanso, quantos, imortal }
      moveInput: new THREE.Vector2(0, 0),
      isOverworldAttacking: false,
      isTransitioningToBattle: false,
      worldMapOpen: false,
      battleTransitionZoomOffset: 0,
      calibracaoMs: 0,
      ultimoToque: null,
      keys: { w: false, a: false, s: false, d: false }
    };

    // ============================================================
    // 2. CENA, CÂMERA E RENDERER
    // ============================================================
    const container = document.getElementById('canvas-container');
    const scene = new THREE.Scene();
    scene.add(criarCeu());

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 220);
    const baseCameraOffset = new THREE.Vector3(0, 7.6, 12.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const ajusteDeResolucao = criarAjusteDeResolucao();
    const usarResolucao = (r) => renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, r));
    usarResolucao(ajusteDeResolucao.atual());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap; // borda seca: suavizar custava metade do tempo de desenho
    renderer.shadowMap.autoUpdate = false; // refeita um quadro sim, um não
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x65a30d, 0.92);
    scene.add(hemiLight);

    const LUZ_DO_SOL = 0.95;
    const LUZ_NA_CAVERNA = 0.55;
    const sunLight = new THREE.DirectionalLight(0xfff7ed, LUZ_DO_SOL);
    sunLight.position.set(16, 26, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -26;
    sunLight.shadow.camera.right = 26;
    sunLight.shadow.camera.top = 26;
    sunLight.shadow.camera.bottom = -26;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const overworldGroup = new THREE.Group();
    scene.add(overworldGroup);

    const battleRoom = new THREE.Group();
    battleRoom.position.set(0, 0, 200);
    battleRoom.visible = false;
    scene.add(battleRoom);

    // ============================================================
    // 3. SHADER ROLLING LOG (Eixo Z puro, ancorado em uPlayerPos.z)
    // ============================================================
    // ============================================================
    // 4. TERRENO EM BLOCOS
    // ============================================================
    // Gera textura procedural em blocos (estilo Minecraft)
    const mapCanvas = document.createElement('canvas');
    mapCanvas.width = ATLAS.mapa;
    mapCanvas.height = ATLAS.mapa;
    const mapCtx = mapCanvas.getContext('2d');
    const GRID_CELLS = GRADE;
    const CELL_PX = mapCanvas.width / GRID_CELLS;

    for (let gy = 0; gy < GRID_CELLS; gy++) {
      const wz = ((gy + 0.5) / GRID_CELLS) * WORLD_SIZE - HALF_WORLD;
      for (let gx = 0; gx < GRID_CELLS; gx++) {
        const wx = ((gx + 0.5) / GRID_CELLS) * WORLD_SIZE - HALF_WORLD;
        const info = getTerrainInfoAt(wx, wz);
        const [r, g, b] = createBiomeColor(info, gx, gy);

        mapCtx.fillStyle = `rgb(${Math.max(0, Math.min(255, Math.round(r)))}, ${Math.max(0, Math.min(255, Math.round(g)))}, ${Math.max(0, Math.min(255, Math.round(b)))})`;
        mapCtx.fillRect(gx * CELL_PX, gy * CELL_PX, CELL_PX, CELL_PX);

        // Ruído sutil pixel-art 2x2 dentro de cada bloco
        for (let sy = 0; sy < 2; sy++) {
          for (let sx = 0; sx < 2; sx++) {
            const n = Math.sin((gx * 3 + sx) * 12.9898 + (gy * 3 + sy) * 78.233) * 43758.5453;
            const frac = n - Math.floor(n);
            if (frac > 0.65) {
              mapCtx.fillStyle = 'rgba(255,255,255,0.08)';
              mapCtx.fillRect(
                gx * CELL_PX + sx * (CELL_PX / 2),
                gy * CELL_PX + sy * (CELL_PX / 2),
                CELL_PX / 2,
                CELL_PX / 2
              );
            } else if (frac < 0.25) {
              mapCtx.fillStyle = 'rgba(0,0,0,0.08)';
              mapCtx.fillRect(
                gx * CELL_PX + sx * (CELL_PX / 2),
                gy * CELL_PX + sy * (CELL_PX / 2),
                CELL_PX / 2,
                CELL_PX / 2
              );
            }
          }
        }

        // Borda escura sutil para destacar o quadriculado
        mapCtx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        mapCtx.lineWidth = 1;
        mapCtx.strokeRect(gx * CELL_PX + 0.5, gy * CELL_PX + 0.5, CELL_PX - 1, CELL_PX - 1);
      }
    }

    // Chão, paredes e água em blocos
    const terreno = criarTerreno(mapCanvas);
    overworldGroup.add(terreno.grupo);
    const recorte = criarRecorte(TOPO_DA_ILHA + 6.5);

    // Árvores e cactos
    const decoracao = criarDecoracao();
    overworldGroup.add(decoracao.grupo);

    // Casas, torres, poços e bancas
    const construcoes = criarConstrucoes();
    overworldGroup.add(construcoes.grupo);

    // ============================================================
    // 5. PERSONAGEM PRINCIPAL (Herói <= 256 tri) + MAGA (Party)
    // ============================================================
    // Cada lugar do grupo é um grupo vazio que veste a pessoa da vez (montarGrupo)
    const player = new THREE.Group();
    overworldGroup.add(player);
    const seguidores = Array.from({ length: MAX_NO_GRUPO - 1 }, () => new THREE.Group());
    overworldGroup.add(...seguidores);
    function juntarSeguidores(x, z) {
      seguidores.forEach((s, i) => s.position.set(x - 1.2 - i * 0.9, 0, z + 0.8 - i * 1.4));
    }

    // NPCs, quem dá para recrutar e quem ficou de fora do grupo
    const emCasa = Object.entries(GUILDAS).map(([guilda, { mestre }]) => [mestre, INTERIORES.find((i) => i.guilda === guilda)]);
    const lugaresDeTodos = [
      ...Object.entries(LUGARES_DAS_PESSOAS).map(([id, [x, z]]) => ({ id, x, z, dentro: null })),
      ...emCasa.map(([id, dentro]) => ({ id, ...dentro.mestre, dentro }))
    ];
    const moradores = lugaresDeTodos.map(({ id, x, z, dentro }) => {
      const mesh = semCorteAutomatico(new THREE.Group());
      mesh.position.set(x, alturaDoChao(x, z), z);
      const [fogo] = [...PONTOS_DE_DESCANSO].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      mesh.rotation.y = dentro || PESSOAS[id].funcao === 'missao' ? 0 : Math.atan2(fogo.x - x, fogo.z + 6 - z); // de frente para quem chega
      overworldGroup.add(mesh);
      // Quem dá missão, e a marca que flutua sobre a cabeça
      const { funcao } = PESSOAS[id];
      const dono = funcao === 'guilda' ? Object.keys(GUILDAS).find((g) => GUILDAS[g].mestre === id) : funcao === 'missao' ? id : null;
      const marca = dono && criarMarca();
      return { id, mesh, x, z, dentro, dono, marca, aqui: true };
    });

    const mira = buildMiraMesh();
    overworldGroup.add(mira);

    // ============================================================
    // 6. PONTOS DE DESCANSO
    // ============================================================
    const fogueiras = PONTOS_DE_DESCANSO.map((ponto) => {
      const mesh = semCorteAutomatico(buildFogueiraMesh());
      mesh.position.set(ponto.x, alturaDoChao(ponto.x, ponto.z), ponto.z);
      overworldGroup.add(mesh);
      return { ponto, mesh, chama: mesh.getObjectByName('Chama') };
    });

    // ============================================================
    // 7. INIMIGOS (cada bioma tem os seus)
    // ============================================================
    const enemies = [];
    // O mesmo mundo em toda partida: o salvamento depende disso
    for (const { tipo, x, z } of criarNinhos(MUNDO)) porInimigo(tipo, x, z);
    // Os de dentro das cavernas e masmorras. quantos: o guardião sempre luta em trio
    for (const dentro of INTERIORES) {
      for (const { tipo, x, z, quantos } of dentro.inimigos) Object.assign(porInimigo(tipo, x, z), { dentro, quantos });
    }

    function porInimigo(tpl, x, z, daSala = false) {
      const mesh = semCorteAutomatico(criarMob(tpl, true));
      mesh.position.set(x, 0, z);
      overworldGroup.add(mesh);
      const novo = {
        id: enemies.length,
        dentro: null,
        template: tpl,
        mesh,
        baseX: x,
        baseZ: z,
        origemX: x,
        origemZ: z,
        daSala, // os da sala de testes ficam parados e voltam logo depois de vencidos
        defeated: false,
        cooldownUntil: 0,
        phase: Math.random() * Math.PI * 2,
        passo: criarPasso()
      };
      enemies.push(novo);
      return novo;
    }

    const baus = BAUS.map((b) => {
      const { grupo, tampa } = criarBau();
      semCorteAutomatico(grupo);
      grupo.position.set(b.x, alturaDoChao(b.x, b.z), b.z);
      return { ...b, mesh: grupo, tampa };
    });

    // Um de cada na sala de testes, em fila, cada um no seu bioma
    const naSala = (bx, bz) => [(SALA.cx + bx) * CELULA - HALF_WORLD, (SALA.cz + bz) * CELULA - HALF_WORLD];
    for (const bioma of Object.keys(BIOMAS)) {
      const colunas = SALA.biomas.flatMap((b, i) => (b === bioma ? [i] : []));
      const tipos = inimigosDoBioma(bioma);
      const largura = (colunas.length * SALA.blocosPorBioma) / tipos.length;
      tipos.forEach((tpl, i) => {
        porInimigo(tpl, ...naSala(colunas[0] * SALA.blocosPorBioma + (i + 0.5) * largura, SALA.filaDeInimigos), true);
      });
    }

    // ============================================================
    // 8. SALA DE BATALHA (z = 200)
    // ============================================================
    function makeBattleBiomeTexture(biome) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = BIOMAS[biome].arena;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 40; i++) {
        ctx.fillRect((i * 53) % 256, (i * 37) % 256, 18, 6);
      }
      return new THREE.CanvasTexture(c);
    }

    const battleGroundMat = new THREE.MeshLambertMaterial({ map: makeBattleBiomeTexture('campo') });
    const battleGround = new THREE.Mesh(new THREE.PlaneGeometry(42, 32), battleGroundMat);
    battleGround.rotation.x = -Math.PI / 2;
    battleGround.receiveShadow = true;
    battleRoom.add(battleGround);

    const lutadores = Array.from({ length: MAX_NO_GRUPO }, () => {
      const g = new THREE.Group();
      battleRoom.add(g);
      return g;
    });
    // Lugares na batalha, conforme quantos são
    const FILAS = [[], [[-4.2, 0]], [[-4.2, -1.2], [-4.2, 1.2]], [[-3.7, -1.3], [-2.5, 0.25], [-3.9, 1.7]]];

    // ============================================================
    // 9. PARTY E SISTEMA DE BATALHA JRPG (Multi-inimigo + Câmera 2 Fases)
    // ============================================================
    const party = GRUPO_INICIAL.map((id) => criarMembro(id));

    // Veste todo mundo de novo. Chamar quando o grupo, a aparência ou o equipamento mudar.
    function montarGrupo() {
      const fila = FILAS[party.length];
      [player, ...seguidores].forEach((g, i) => vestir(g, party[i]));
      lutadores.forEach((g, i) => vestir(g, party[i]));
      party.forEach((m, i) => {
        m.defending = false;
        m.mesh = lutadores[i];
        m.homePos = new THREE.Vector3(fila[i][0], 0, fila[i][1]);
      });
      for (const n of moradores) {
        n.aqui = !party.some((m) => m.id === n.id);
        const pessoa = state.reserva.find((m) => m.id === n.id) ?? PESSOAS[n.id];
        const roupa = n.aqui ? JSON.stringify([pessoa.aparencia, pessoa.equipamento]) : '';
        if (roupa === n.roupa) continue;
        n.roupa = roupa;
        vestir(n.mesh, n.aqui ? pessoa : null, true);
        semCorteAutomatico(n.mesh);
      }
      montarFichas();
    }

    const damageLayer = document.getElementById('damage-layer');
    const overheadLayer = document.getElementById('overhead-hp-layer');
    const battleHud = document.getElementById('battle-hud');
    const battleLog = document.getElementById('battle-log');
    const battlePlayerPanel = document.getElementById('battle-player-panel');
    const battleActions = document.getElementById('battle-actions');
    const battleTargets = document.getElementById('battle-targets');
    const battleFlash = document.getElementById('battle-flash');

    // Títulos grandes, cortina e subida de nível: tudo anda com animar(), então para junto com a pausa
    const cortina = criarCortina(document.getElementById('cortina'));
    const COR_DA_CORTINA = '#0f172a';
    const fecharCortina = () => animar(420, (p) => cortina(p, true, COR_DA_CORTINA));
    const abrirCortina = () => animar(420, (p) => cortina(p, false, COR_DA_CORTINA));

    const CORES_DE_TITULO = {
      jogo: { cima: '#ffffff', baixo: '#fde047' },
      batalha: { cima: '#ffffff', baixo: '#fca5a5' },
      emboscada: { cima: '#fca5a5', baixo: '#ef4444' },
      vitoria: { cima: '#fef9c3', baixo: '#facc15' },
      derrota: { cima: '#cbd5e1', baixo: '#64748b' },
      fuga: { cima: '#ffffff', baixo: '#93c5fd' },
      turno: { cima: '#fef9c3', baixo: '#fb923c' },
      nivel: { cima: '#fef9c3', baixo: '#facc15' }
    };
    const titulo = (canvas, qual) => desenharLetreiro(canvas, TITULOS[qual], CORES_DE_TITULO[qual]);
    // Entra crescendo depressa, fica e some
    const presenca = (p) => ({ escala: 1 + 1.6 * Math.max(0, 1 - p / 0.14) ** 2, opacidade: Math.min(1, p / 0.08, (1 - p) / 0.14) });

    const faixa = document.getElementById('faixa');
    let faixaAtual = 0;
    function mostrarFaixa(qual, texto, ms) {
      const esta = ++faixaAtual;
      titulo(faixa.querySelector('canvas'), qual);
      faixa.querySelector('p').textContent = texto;
      return animar(ms, (p) => {
        if (esta !== faixaAtual) return;
        const { escala, opacidade } = presenca(p);
        faixa.style.display = p < 1 ? 'flex' : 'none';
        faixa.style.transform = `scale(${escala})`;
        faixa.style.opacity = opacidade;
      });
    }

    // Subiu de nível: fica 2,6 s na tela, ou até um toque
    const subida = document.getElementById('subida');
    titulo(subida.querySelector('canvas'), 'nivel');
    let pularSubida = () => {};
    subida.addEventListener('pointerdown', () => pularSubida());
    async function mostrarSubida(subidas, aoAvancar = () => {}) {
      som.tocar('nivel');
      subida.querySelector('div').innerHTML = subidas
        .map((s) => `<section><b>${s.nome}</b><strong>${s.de} ➜ ${s.para}</strong><span>+${s.vida} vida</span><span>+${s.mp} MP</span><span>+${s.atk} ataque</span></section>`)
        .join('');
      subida.style.display = 'flex';
      let ativa = true;
      await Promise.race([
        new Promise((resolver) => { pularSubida = resolver; }),
        animar(2600, (p) => {
          if (!ativa) return;
          const { escala, opacidade } = presenca(p);
          subida.style.opacity = opacidade;
          subida.querySelector('canvas').style.transform = `scale(${escala})`;
          aoAvancar(p);
        })
      ]);
      ativa = false;
      subida.style.display = 'none';
    }

    const btnAttack = document.getElementById('btn-attack');
    const btnSkill = document.getElementById('btn-skill');
    const btnDefend = document.getElementById('btn-defend');
    const btnFlee = document.getElementById('btn-flee');

    // Animações ligadas ao relógio do jogo: param junto com a pausa e o hit stop.
    const animacoes = new Set();
    function animar(ms, aoAvancar, inicio = relogio.agora()) {
      return new Promise((resolver) => animacoes.add({ inicio, ms, aoAvancar, resolver }));
    }
    function atualizarAnimacoes() {
      for (const a of [...animacoes]) {
        const p = Math.min(1, Math.max(0, (relogio.agora() - a.inicio) / a.ms));
        a.aoAvancar(p);
        if (p >= 1) {
          animacoes.delete(a);
          a.resolver();
        }
      }
    }

    function triggerHitStop(ms = 130) {
      relogio.congelar(ms, performance.now());
      container.classList.remove('shake-screen');
      void container.offsetWidth;
      container.classList.add('shake-screen');
    }

    function spawnDamagePopup(worldPos, text, color = '#fef08a') {
      const p = worldPos.clone().project(camera);
      const x = (p.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-p.y * 0.5 + 0.5) * window.innerHeight;
      const el = document.createElement('div');
      el.className = 'damage-popup';
      el.textContent = text;
      el.style.color = color;
      el.style.top = `${y}px`;
      damageLayer.appendChild(el);
      // Texto comprido perto da borda: puxa para dentro da tela (1,2 é o quanto a animação cresce)
      const meio = (el.offsetWidth * 1.2) / 2 + 8;
      el.style.left = `${Math.min(window.innerWidth - meio, Math.max(meio, x))}px`;
      setTimeout(() => el.remove(), 920);
    }

    const COR_DO_RASTRO = new THREE.Color('#fffbeb');
    // Um golpe com a arma. Um golpe novo toma o lugar do anterior. aoPassar: no instante em que o golpe pega.
    // base: para onde o corpo olha, ou null para mexer só a arma. Quem chama guarda a arma depois.
    async function golpear(mesh, { jeito = jeitoDaArma(mesh), base = null, cor = COR_DO_RASTRO, aoPassar = null } = {}) {
      const este = (mesh.userData.corte = (mesh.userData.corte ?? 0) + 1);
      const valendo = () => este === mesh.userData.corte;
      empunhar(mesh, true);
      let passou = false;
      await animar(jeito.giroMs ?? ESPADA.giroMs, (t) => {
        if (valendo()) posarGolpe(mesh, jeito, t, base, cor);
        if (passou || t < ESPADA.acertoEm) return;
        passou = true;
        aoPassar?.();
      });
      animar(ESPADA.rastroMs, (p) => { if (valendo()) sumirRastro(mesh, p); });
      await relogio.esperar(ESPADA.seguraMs);
    }

    // Com o celular em pé a tela é estreita: a câmera recua e sobe para caber o grupo inteiro.
    const CAMERA_EM_PE = { pos: new THREE.Vector3(-15, 6.6, 202.2), lookAt: new THREE.Vector3(-0.6, 0.2, 200) };
    const CAMERA_DEITADO = { pos: new THREE.Vector3(-9.5, 3.6, 201.2), lookAt: new THREE.Vector3(1.5, 0.8, 200) };
    const cameraBatalha = () => (camera.aspect < 1 ? CAMERA_EM_PE : CAMERA_DEITADO);

    const listaDeHabilidades = document.getElementById('battle-skills');
    // Nos testes, todas as afinidades aparecem
    const conheceAfinidade = (nome, elemento) => !!state.teste || !!state.descobertas[nome]?.includes(elemento);
    const fraquezasConhecidas = (e) =>
      Object.keys(ELEMENTOS).filter((el) => afinidadeDoInimigo(e.template, el) === 'fraco' && conheceAfinidade(e.name, el))
        .map((el) => ELEMENTOS[el].icone).join('');

    const battleSystem = {
      phase: 'IDLE', // IDLE | PLAYER_TURN | ANIMATING | ENEMY_TURN
      sourceEnemy: null,
      activeEnemies: [],
      activePartyIdx: 0,
      selectedTargetIdx: 0,
      poseAtual: 0,
      ataque: null, // golpe do grupo esperando o toque
      golpe: null, // golpe em andamento: { impacto, inicio, defensor, tentativa, dedo, gestoFeito }

      openReactionWindow(inicio, impacto, defensor) {
        const g = { inicio, impacto, defensor, tentativa: null, dedo: null, pose: null };
        g.gestoFeito = new Promise((resolver) => { g.avisarGesto = resolver; });
        this.golpe = g;
      },

      // A pose acontece no instante do gesto, acerte ou não. O resultado só sai no impacto.
      // Todo toque começa levantando a guarda; se o dedo deslizar, a guarda vira esquiva.
      posarDefesa(acao) {
        const g = this.golpe;
        if (!g || g.pose === acao) return;
        g.pose = acao;
        const { mesh, homePos } = g.defensor;
        const posar = acao === 'parry' ? posarParry : posarEsquiva;
        som.tocar(acao === 'parry' ? 'guarda' : 'esquiva');
        const esta = ++this.poseAtual; // a pose de um golpe não atrapalha a do seguinte
        empunhar(mesh, acao === 'parry');
        animar(acao === 'parry' ? PARRY_MS : ESQUIVA_MS, (p) => {
          if (esta === this.poseAtual) posar(mesh, homePos, p);
        }).then(() => {
          if (esta === this.poseAtual) empunhar(mesh, false);
        });
      },

      // Mostra um efeito na arena até o fim. aoChegar: quando ele acerta
      async mostrarEfeito(nome, dados, { vaiMs = 0, ficaMs }, aoChegar = () => {}) {
        const efeito = criarEfeito(nome, dados);
        battleRoom.add(efeito);
        if (vaiMs) await animar(vaiMs, (p) => efeito.userData.mover(p, 0));
        aoChegar();
        await animar(ficaMs, (p) => efeito.userData.mover(1, p));
        battleRoom.remove(efeito);
        descartar(efeito);
      },

      soltarFaisca(x, z) {
        const faisca = criarFaisca();
        faisca.position.set(x, 1, z);
        battleRoom.add(faisca);
        animar(320, faisca.userData.mover).then(() => {
          battleRoom.remove(faisca);
          descartar(faisca);
        });
      },

      // Uma tentativa por golpe. O que vale é o instante em que o dedo encostou na tela.
      triggerReactionInput(acao, toqueMs) {
        const g = this.golpe;
        if (!g || g.tentativa || toqueMs < g.inicio) return;
        const toque = calcularToque(g.impacto, toqueMs, state.calibracaoMs);
        g.tentativa = { toque, resultado: avaliarDefesa(acao, toque, janela) };
        state.ultimoToque = Math.round(toque);
        this.posarDefesa(acao);
        g.avisarGesto();
      },

      // Fecha o golpe e devolve a tentativa, ou null se o jogador não reagiu.
      closeReactionWindow() {
        const g = this.golpe;
        if (g && !g.tentativa && g.dedo) this.triggerReactionInput('parry', g.dedo.inicio);
        this.golpe = null;
        return g ? g.tentativa : null;
      },

      // Vencido encolhe girando, em vez de sumir de repente
      sumir(en) {
        en.hpEl.style.display = 'none';
        animar(240, (p) => {
          en.mesh.scale.setScalar(Math.max(0.01, 1 - p));
          en.mesh.rotation.y = -Math.PI / 2 + p * 5;
          if (p >= 1) en.mesh.visible = false;
        });
      },

      // Grupo e inimigos entram em cena
      async entrar(emboscada) {
        const pe = cameraBatalha().pos;
        camera.position.set(pe.x * 1.5, pe.y * 2.2, pe.z + 7);
        const queda = this.activeEnemies.map((e, i) => animar(420, (p) => {
          const t = Math.min(1, Math.max(0, p * 1.4 - i * 0.2));
          e.mesh.position.y = 7 * (1 - t * t);
          const amassa = t >= 1 ? 0 : 0.25;
          e.mesh.scale.set(1 - amassa * 0.5, 1 + amassa, 1 - amassa * 0.5);
        }));
        const corrida = party.map((m) => animar(420, (p) => {
          m.mesh.position.x = m.homePos.x - 5 * (1 - p) ** 2;
          m.mesh.position.y = Math.abs(Math.sin(p * Math.PI * 3)) * 0.18 * (1 - p);
        }));
        mostrarFaixa(emboscada ? 'emboscada' : 'batalha', '', 700);
        await Promise.all([...queda, ...corrida]);
        for (const e of this.activeEnemies) e.mesh.scale.set(1, 1, 1);
        await relogio.esperar(280);
      },

      async vencer(texto) {
        const { xp, ouro } = recompensa(this.activeEnemies, state.teste ? 0 : vantagem(state.missoes, 'ouro'));
        const antes = party.map((m) => ({ ...m }));
        party.forEach((m) => ganharXp(m, xp));
        if (!state.teste) state.reserva.forEach((m) => ganharXp(m, xp)); // quem espera em Pedra Clara não fica para trás
        const ganhos = party.map((m, i) => ganhosDeNivel(antes[i], m));
        const subidas = ganhos.filter(Boolean);
        state.ouro += ouro;
        som.musica(null);
        som.tocar('vitoria');
        const achados = guardarAchados(party[0].mochila, this.activeEnemies).map((id) => ITENS[id].icone).join('');
        const premio = `+${xp} XP, +${ouro} 💰${achados && ` e ${achados} para ${party[0].name}`}`;
        battleLog.textContent = `${texto} ${premio}`;
        mostrarFaixa('vitoria', premio, 1500);
        const dePe = party.filter((m) => m.hp > 0);
        for (const m of dePe) m.mesh.visible = true;
        const moedas = criarMoedas(this.activeEnemies.map((e) => ({ ...e.homePos, ouro: e.ouro })), dePe[0].homePos);
        battleRoom.add(moedas);
        let pegou = false;
        await animar(1500, (p) => {
          moedas.userData.mover(p);
          if (!pegou && p > 0.6) {
            pegou = true;
            som.tocar('moedas');
          }
          for (const m of dePe) m.mesh.position.y = Math.abs(Math.sin(p * Math.PI * 4)) * 0.7 * (1 - p * 0.5);
        });
        battleRoom.remove(moedas);
        descartar(moedas);
        for (const m of dePe) m.mesh.position.y = 0;
        if (subidas.length) {
          const brilhos = dePe.filter((m) => ganhos[party.indexOf(m)]).map((m) => {
            const b = criarBrilho();
            b.position.copy(m.homePos);
            battleRoom.add(b);
            return b;
          });
          await mostrarSubida(subidas, (p) => brilhos.forEach((b) => b.userData.mover(p)));
          for (const b of brilhos) {
            battleRoom.remove(b);
            descartar(b);
          }
        }
        for (const e of this.activeEnemies) contarNaMissao('vencer', [e.name, e.template.bioma]);
        if (this.sourceEnemy?.quantos) contarNaMissao('guardiao', [this.sourceEnemy.dentro.lugar.id]);
        await this.sair(true, avisarProntas);
      },

      // Fecha a cortina, volta ao mapa e abre. noEscuro: o que muda enquanto ninguém vê
      async sair(vitoria, noEscuro = () => {}) {
        await fecharCortina();
        this.endBattle(vitoria);
        noEscuro();
        salvar();
        await abrirCortina();
      },

      setUiVisible(visible) {
        battlePlayerPanel.classList.toggle('actions-hidden', !visible);
        battleActions.classList.toggle('actions-hidden', !visible);
        if (!visible) this.abrirHabilidades(false);
        battleTargets.classList.toggle('actions-hidden', !visible);
      },

      renderPartyPanel() {
        battlePlayerPanel.style.gridTemplateColumns = `repeat(${party.length}, minmax(0, 1fr))`;
        battlePlayerPanel.innerHTML = party
          .map((m, idx) => {
            const isTurn = this.phase === 'PLAYER_TURN' && idx === this.activePartyIdx;
            const hpPct = Math.max(0, (m.hp / m.maxHp) * 100);
            const mpPct = Math.max(0, (m.mp / m.maxMp) * 100);
            return `
              <div class="glass-pill p-2 text-xs ${isTurn ? 'party-card-active' : ''}">
                <div class="cabeca-da-ficha font-extrabold text-slate-800">
                  <span>${m.name} • NV ${m.level}</span>
                  <span class="text-emerald-600">${m.hp}/${m.maxHp}</span>
                </div>
                <div class="w-full h-1.5 bg-slate-200 overflow-hidden mt-1">
                  <div class="h-full bg-emerald-500" style="width:${hpPct}%"></div>
                </div>
                <div class="flex justify-between text-[10px] font-bold text-sky-700 mt-1">
                  <span>MP</span><span>${m.mp}/${m.maxMp}</span>
                </div>
                <div class="w-full h-1.5 bg-slate-200 overflow-hidden">
                  <div class="h-full bg-sky-500" style="width:${mpPct}%"></div>
                </div>
              </div>
            `;
          })
          .join('');
      },

      renderTargetPills() {
        const alive = this.activeEnemies.filter((e) => e.hp > 0);
        if (alive.length <= 1) {
          battleTargets.style.display = 'none';
          return;
        }
        battleTargets.style.display = 'flex';
        battleTargets.innerHTML = this.activeEnemies
          .map((e, idx) => {
            if (e.hp <= 0) return '';
            const active = idx === this.selectedTargetIdx;
            return `<button data-target-idx="${idx}" class="glass-pill px-3 py-1 text-[11px] font-bold text-slate-800 border ${active ? 'target-pill-active' : ''}">${e.name} ${fraquezasConhecidas(e)}</button>`;
          })
          .join('');

        battleTargets.querySelectorAll('button').forEach((b) => {
          b.addEventListener('click', () => {
            this.selectedTargetIdx = Number(b.getAttribute('data-target-idx'));
            this.renderTargetPills();
            if (listaDeHabilidades.style.display === 'grid') this.abrirHabilidades(true);
          });
        });
      },

      updateActionLabels() {
        const m = party[this.activePartyIdx];
        if (!m) return;
        const elemento = ELEMENTOS[elementoDaArma(m)];
        btnAttack.textContent = `${elemento.icone} Atacar (+${MP_ATAQUE_BASICO} MP)`;
        btnSkill.textContent = '✨ Habilidades';
        this.abrirHabilidades(false);
      },

      // Lista de habilidades no lugar dos botões. Mostra o que já se sabe do alvo escolhido.
      abrirHabilidades(sim) {
        battleActions.style.display = sim ? 'none' : '';
        listaDeHabilidades.style.display = sim ? 'grid' : 'none';
        if (!sim) return;
        const m = party[this.activePartyIdx];
        const alvo = this.activeEnemies[this.selectedTargetIdx];
        const botoes = habilidadesDe(m).map((id) => {
          const h = HABILIDADES[id];
          const sabe = h.elemento && conheceAfinidade(alvo.name, h.elemento);
          const afinidade = sabe && afinidadeDoInimigo(alvo.template, h.elemento);
          const nota = h.cura ? `+${h.cura} vida` : sabe ? AFINIDADES[afinidade].nome || 'Normal' : '?';
          return `<button data-habilidade="${id}" data-afinidade="${afinidade || ''}" ${m.mp < h.custo ? 'disabled' : ''}><b>${h.cura ? '💚' : ELEMENTOS[h.elemento].icone} ${h.nome}</b><small>${h.custo} MP • ${nota}</small></button>`;
        });
        listaDeHabilidades.innerHTML = `${botoes.join('')}<button data-voltar="sim">Voltar</button>`;
      },

      async triggerEncounterTransition(enemyObj, initiator) {
        if (state.mode === 'BATTLE' || state.isTransitioningToBattle) return;
        state.isTransitioningToBattle = true;
        state.moveInput.set(0, 0);
        triggerHitStop(130);
        som.musica(null);
        som.tocar('encontro');

        battleFlash.classList.add('active');
        state.battleTransitionZoomOffset = -0.6;
        await relogio.esperar(140);
        battleFlash.classList.remove('active');
        await fecharCortina();
        state.battleTransitionZoomOffset = 0;
        state.isTransitioningToBattle = false;
        this.startBattle(enemyObj, initiator);
        abrirCortina();
      },

      startBattle(enemyObj, initiator) {
        state.mode = 'BATTLE';
        som.musica('batalha');
        this.sourceEnemy = enemyObj;

        overworldGroup.visible = false;
        battleRoom.visible = true;
        rollingLogUniforms.uCurve.value = 0;
        ATMOSFERA.uForcaAr.value = 0;

        document.getElementById('minimap-wrapper').style.display = 'none';
        document.getElementById('barra-config').style.display = 'none';
        mostrarTestes(false);
        document.getElementById('controls-panel').classList.remove('open');
        btnDescansar.classList.remove('active');
        avisoMapa.classList.remove('active');
        battleHud.classList.add('active');

        const biome = getTerrainInfoAt(state.playerPos.x, state.playerPos.z).biome;
        if (battleGroundMat.map) battleGroundMat.map.dispose();
        battleGroundMat.map = makeBattleBiomeTexture(biome);
        battleGroundMat.needsUpdate = true;

        for (const old of this.activeEnemies) {
          battleRoom.remove(old.mesh);
          descartar(old.mesh);
          if (old.hpEl) old.hpEl.remove();
        }
        this.activeEnemies = [];

        // No modo de testes dá para escolher quantos, todos iguais ao que foi tocado
        const escolhido = state.teste?.quantos;
        const vizinhos = escolhido ? [enemyObj.template] : inimigosDoBioma(enemyObj.template.bioma);
        const count = escolhido || enemyObj.quantos || 1 + Math.floor(Math.random() * 3);
        const zSlots = count === 1 ? [0] : count === 2 ? [-1.35, 1.35] : [-2.2, 0, 2.2];
        for (let i = 0; i < count; i++) {
          const tpl = i === 0 ? enemyObj.template : vizinhos[Math.floor(Math.random() * vizinhos.length)];
          const mesh = criarMob(tpl, false);
          const homePos = new THREE.Vector3(4.2, 0, zSlots[i]);
          mesh.position.copy(homePos);
          mesh.rotation.y = -Math.PI / 2;
          const ind = mesh.getObjectByName('Indicator');
          if (ind) ind.visible = false;
          battleRoom.add(mesh);

          const hpEl = document.createElement('div');
          hpEl.className = 'enemy-overhead-hp glass-pill px-2 py-1';
          hpEl.innerHTML = `
            <div class="text-[9px] font-extrabold text-slate-800 truncate text-center">${tpl.name}</div>
            <div class="w-full h-1.5 bg-slate-200 overflow-hidden mt-0.5">
              <div class="hp-fill h-full bg-rose-500" style="width:100%"></div>
            </div>
          `;
          overheadLayer.appendChild(hpEl);

          this.activeEnemies.push({
            name: tpl.name,
            hp: tpl.hp,
            maxHp: tpl.hp,
            atk: tpl.atk,
            xp: tpl.xp,
            ouro: tpl.ouro,
            golpe: tpl.golpe,
            template: tpl,
            mesh,
            homePos,
            hpEl
          });
        }

        party.forEach((m) => {
          m.defending = false;
          m.turnoExtra = false;
          m.mesh.position.copy(m.homePos);
          m.mesh.rotation.set(0, Math.PI / 2, 0);
          m.mesh.visible = m.hp > 0;
          empunhar(m.mesh, false);
        });

        this.selectedTargetIdx = 0;
        this.activePartyIdx = party.findIndex((m) => m.hp > 0);

        this.phase = 'INTRO';
        this.setUiVisible(false);
        this.renderPartyPanel();
        const emboscada = initiator === 'ENEMY';
        battleLog.textContent = emboscada
          ? 'Emboscada! Os inimigos atacam primeiro!'
          : count > 1 ? `${count} inimigos apareceram!` : `${this.activeEnemies[0].name} apareceu!`;
        this.entrar(emboscada).then(() => {
          if (!emboscada) return this.beginPlayerTurn();
          this.phase = 'ENEMY_TURN';
          this.renderTargetPills();
          return this.runEnemyTurns();
        });
      },

      beginPlayerTurn() {
        while (this.activePartyIdx < party.length && party[this.activePartyIdx].hp <= 0) {
          this.activePartyIdx++;
        }
        if (this.activePartyIdx >= party.length) {
          this.activePartyIdx = 0;
          this.runEnemyTurns();
          return;
        }
        if (!this.activeEnemies[this.selectedTargetIdx] || this.activeEnemies[this.selectedTargetIdx].hp <= 0) {
          this.selectedTargetIdx = this.activeEnemies.findIndex((e) => e.hp > 0);
        }
        this.phase = 'PLAYER_TURN';
        party[this.activePartyIdx].defending = false;
        this.updateActionLabels();
        this.renderPartyPanel();
        this.renderTargetPills();
        this.setUiVisible(true);
        battleLog.textContent = `Turno de ${party[this.activePartyIdx].name}!`;
      },

      // Ataque do grupo: um golpe, que pede um toque quando o quadrado fecha no alvo. O golpe sai na hora do toque.
      // Fora do tempo, ou sem toque, o alvo desvia. habilidade: null no ataque comum; sem jeito, é magia e sai de longe.
      // aoAcertar devolve true se o alvo sentiu o golpe.
      async atacar({ membro, alvo, habilidade, elemento, aoAcertar, aoErrar }) {
        const { mesh, homePos: casa } = membro;
        const frente = Math.PI / 2;
        const magia = !!habilidade && !habilidade.jeito;
        const jeito = JEITOS[habilidade?.jeito] ?? jeitoDaArma(mesh);
        const chegada = casa.clone().lerp(alvo.homePos, 0.86);
        const posto = magia ? casa.clone() : chegada.clone().setX(chegada.x - 1.4);
        if (magia) chegada.copy(casa);
        const carga = magia ? criarCarga(ELEMENTOS[elemento].cor) : null;
        // A arena só está deslocada no fundo da cena
        const pontaNaArena = () => pontaDaArma(mesh).sub(battleRoom.position);
        const carregar = (p) => carga?.userData.mover(p, casa, pontaNaArena());
        const preparar = (f) => (magia ? erguerArma(mesh, f, frente) : armarGolpe(mesh, jeito, f, frente));
        empunhar(mesh, true);
        if (magia) {
          som.tocar('magia');
          preparar(0);
          carregar(0);
          battleRoom.add(carga);
        } else {
          som.tocar('salto');
          await animar(INVESTIDA_DO_GRUPO.avancoMs, (p) => {
            mesh.position.lerpVectors(casa, posto, p);
            animarAndar(mesh, p * Math.PI * 2, 1 - p * 0.5);
          });
          animarAndar(mesh, 0, 0);
          endireitar(mesh, frente);
        }

        const mira = criarMiraDeAtaque();
        mira.position.set(alvo.homePos.x, 0.9, alvo.homePos.z);
        const fecha = PREPARO_DO_ATAQUE_MS;
        const a = { hora: relogio.agora() + fecha, toque: null };
        const tocou = new Promise((resolver) => { a.avisar = resolver; });
        this.ataque = a;
        battleRoom.add(mira);
        animar(fecha + JANELA_DE_ATAQUE.depois, (t) => {
          if (this.ataque !== a) return;
          const passou = t * (fecha + JANELA_DE_ATAQUE.depois);
          mira.userData.mover(passou / fecha, avaliarAtaque(fecha - passou, JANELA_DE_ATAQUE) === 'acertou', camera);
          const f = 1 - (1 - Math.min(1, passou / 240)) ** 2;
          preparar(f);
          carregar(passou / fecha);
          if (!magia) mesh.position.x = posto.x - 0.35 * f;
        });
        await Promise.race([tocou, relogio.esperarAte(a.hora + JANELA_DE_ATAQUE.depois)]);
        this.ataque = null;
        battleRoom.remove(mira);
        descartar(mira);

        const acertou = a.toque !== null && avaliarAtaque(a.toque, JANELA_DE_ATAQUE) === 'acertou';
        const centro = new THREE.Vector3(alvo.homePos.x, 0.9, alvo.homePos.z);
        const { cor } = ELEMENTOS[elemento];
        let desvio = null;
        if (!acertou) {
          som.tocar('esquiva');
          // Fica fora do lugar até a magia acabar
          const dura = magia ? (habilidade.vaiMs + habilidade.ficaMs) * 1.5 : DESVIO_MS;
          desvio = animar(dura, (p) => posarDesvio(alvo.mesh, alvo.homePos, p));
          aoErrar(a.toque);
        }
        const pegar = () => {
          if (!acertou) return;
          if (aoAcertar()) {
            const { x } = alvo.homePos;
            animar(TRANCO_MS, (p) => {
              posarTranco(alvo.mesh, 0.35, p);
              alvo.mesh.position.x = x + 0.55 * Math.sin(Math.PI * p ** 0.6);
            });
          }
          triggerHitStop(magia ? 90 : 130);
        };

        if (magia) {
          const origem = pontaNaArena();
          battleRoom.remove(carga);
          descartar(carga);
          som.tocar(habilidade.som);
          animar(CONJURAR.soltaMs, (p) => posarMagia(mesh, p, frente));
          await this.mostrarEfeito(habilidade.efeito, { alvo: centro, origem, cor }, habilidade, pegar);
        } else {
          const atravessa = habilidade?.atravessa;
          if (atravessa) chegada.x = alvo.homePos.x + 1.7;
          const partida = mesh.position.clone();
          const giroMs = jeito.giroMs ?? ESPADA.giroMs;
          let efeito = null;
          som.tocar('corte');
          golpear(mesh, {
            jeito,
            base: frente,
            cor: habilidade || elemento !== 'fisico' ? new THREE.Color(cor) : undefined,
            aoPassar: () => {
              pegar();
              if (acertou) efeito = this.mostrarEfeito(habilidade?.efeito ?? 'corte', { alvo: centro, cor }, { ficaMs: habilidade?.ficaMs ?? IMPACTO_MS });
            }
          });
          await animar(giroMs, (p) => {
            const f = Math.min(1, p / (atravessa ? 0.7 : ESPADA.acertoEm));
            mesh.position.lerpVectors(partida, chegada, f);
            // Sobe durante o preparo do golpe e já está no chão quando ele pega
            mesh.position.y = jeito.pulo * Math.sin(Math.PI * f) ** 0.8;
          });
          await relogio.esperar(INVESTIDA_DO_GRUPO.pausaMs);
          empunhar(mesh, false);
          endireitar(mesh, frente);
          // Volta de um pulo
          const alto = atravessa ? 2.2 : 0.5;
          await animar(INVESTIDA_DO_GRUPO.voltaMs, (p) => {
            mesh.position.lerpVectors(chegada, casa, p);
            mesh.position.y = Math.sin(Math.PI * p) * alto;
          });
          await efeito;
        }
        empunhar(mesh, false);
        endireitar(mesh, frente);
        await desvio;
      },

      // Uma tentativa por golpe, contada pelo instante em que o dedo encostou
      tocarAtaque(toqueMs) {
        const a = this.ataque;
        if (!a || a.toque !== null) return;
        const toque = calcularToque(a.hora, toqueMs, state.calibracaoMs);
        if (avaliarAtaque(toque, JANELA_DE_ATAQUE) === 'ignorado') return;
        a.toque = toque;
        a.avisar();
      },

      // Ataque do inimigo. Todos os tempos saem de um único início, para o impacto acontecer exatamente quando a
      // defesa espera. ritmo: ms até o segundo impacto; vazio é um golpe só.
      // aoImpacto(tentativa) devolve (ou promete) true para encerrar antes do fim.
      async investir({ mesh, casa, alvo, defensor, preparoMs, avancoMs, ritmo, aoImpacto }) {
        const inicio = relogio.agora();
        const inicioAvanco = inicio + ANUNCIO_DO_INIMIGO_MS + preparoMs;
        let impacto = inicioAvanco + avancoMs;
        this.openReactionWindow(inicio, impacto, defensor);

        await relogio.esperarAte(inicio + ANUNCIO_DO_INIMIGO_MS);
        som.tocar('aviso');
        // Aviso visual: o inimigo se encolhe e recua antes de saltar
        await animar(
          preparoMs,
          (p) => {
            const f = Math.sin((p * Math.PI) / 2);
            mesh.scale.set(1 + 0.22 * f, 1 - 0.35 * f, 1 + 0.22 * f);
            mesh.position.x = casa.x + 0.5 * f;
          },
          inicio + ANUNCIO_DO_INIMIGO_MS
        );
        mesh.scale.set(1, 1, 1);

        const partida = mesh.position.clone();
        const chegada = casa.clone().lerp(alvo, 0.86);
        som.tocar('salto');
        await animar(avancoMs, (p) => mesh.position.lerpVectors(partida, chegada, p), inicioAvanco);

        const recuado = chegada.clone();
        recuado.x += 1.5;
        for (let i = 0; ; i++) {
          await esperarDecisao(relogio, impacto, janela, this.golpe.gestoFeito);
          const acabou = (await aoImpacto(this.closeReactionWindow())) || i === ritmo.length;
          if (acabou) break;

          // O próximo impacto conta a partir do anterior, ou do fim do contra-ataque. A janela abre já:
          // nenhum toque se perde no meio
          impacto = Math.max(impacto, relogio.agora() - toleranciaFinal(janela)) + ritmo[i];
          this.openReactionWindow(relogio.agora(), impacto, defensor);
          const salto = Math.min(avancoMs, ritmo[i] * 0.4);
          const comeco = relogio.agora();
          som.tocar('aviso');
          await animar(impacto - salto - comeco, (p) => {
            const f = Math.sin((p * Math.PI) / 2);
            mesh.position.lerpVectors(chegada, recuado, f);
            mesh.scale.set(1 + 0.18 * f, 1 - 0.3 * f, 1 + 0.18 * f);
          }, comeco);
          mesh.scale.set(1, 1, 1);
          som.tocar('salto');
          await animar(salto, (p) => mesh.position.lerpVectors(recuado, chegada, p), impacto - salto);
        }
        await relogio.esperar(260);
        await animar(480, (p) => mesh.position.lerpVectors(chegada, casa, p));
      },

      // Contra-ataque: revida ali mesmo, com o inimigo ainda perto. Sempre acerta e é sempre físico.
      async revidar(membro, inimigo) {
        this.poseAtual++; // solta a pose de guarda
        const { mesh, homePos } = membro;
        posarParry(mesh, homePos, 1);
        const alvoX = inimigo.mesh.position.x;
        som.tocar('corte');
        golpear(mesh, { base: Math.PI / 2 });
        await animar(CONTRA_ATAQUE.idaMs, (p) => { mesh.position.x = homePos.x + 0.6 * p; });
        som.tocar('feroz');
        this.ferir(inimigo, Math.round(membro.atk * CONTRA_ATAQUE.poder) + Math.floor(Math.random() * 5), 'fisico');
        triggerHitStop(90);
        this.mostrarEfeito('corte', { alvo: new THREE.Vector3(alvoX, 0.9, inimigo.mesh.position.z), cor: '#fde047' }, { ficaMs: IMPACTO_MS });
        await animar(CONTRA_ATAQUE.voltaMs, (p) => {
          mesh.position.x = homePos.x + 0.6 * (1 - p);
          inimigo.mesh.position.x = alvoX + Math.sin(p * Math.PI) * 0.7;
        });
        empunhar(mesh, false);
        endireitar(mesh, Math.PI / 2);
      },

      // Aplica um golpe do grupo em um inimigo, com o elemento. atacante: quem leva o golpe de volta, se refletir.
      // Devolve a afinidade.
      ferir(inimigo, bruto, elemento, atacante = null) {
        const afinidade = afinidadeDoInimigo(inimigo.template, elemento);
        const { dano, cura, volta } = resolverGolpe(bruto, afinidade);
        const { cor } = ELEMENTOS[elemento];
        const { x, z } = inimigo.mesh.position;
        const por = (texto, corDoTexto, y) => spawnDamagePopup(new THREE.Vector3(x, y, 200 + z), texto, corDoTexto);
        if (AFINIDADES[afinidade].aviso) por(AFINIDADES[afinidade].aviso, afinidade === 'fraco' ? '#fde047' : '#cbd5e1', 1.95);
        if (dano) por(`-${dano}`, cor, 1.15);
        if (cura) por(`+${cura}`, '#4ade80', 1.15);
        inimigo.hp = Math.min(inimigo.maxHp, Math.max(0, inimigo.hp - dano + cura));
        if (volta && atacante) {
          // Golpe refletido machuca, mas nunca derruba
          atacante.hp = Math.max(1, atacante.hp - volta);
          spawnDamagePopup(new THREE.Vector3(atacante.mesh.position.x, 1.9, 200 + atacante.mesh.position.z), `-${volta}`, '#f43f5e');
          som.tocar('dano');
        }
        if (!state.teste) anotarDescoberta(state.descobertas, inimigo.name, elemento);
        if (afinidade === 'fraco') contarNaMissao('fraqueza');
        if (inimigo.hp <= 0) this.sumir(inimigo);
        return afinidade;
      },

      async performPartyAction(slot, idDaHabilidade) {
        if (this.phase !== 'PLAYER_TURN') return;
        const member = party[this.activePartyIdx];
        const target = this.activeEnemies[this.selectedTargetIdx];
        if (!member || !target) return;

        if (slot === 'flee') {
          battleLog.textContent = 'Você fugiu da batalha!';
          this.phase = 'ANIMATING';
          this.setUiVisible(false);
          mostrarFaixa('fuga', '', 700);
          await animar(520, (p) => {
            for (const m of party) {
              m.mesh.rotation.y = -Math.PI / 2;
              m.mesh.position.x = m.homePos.x - 7 * p * p;
            }
          });
          await this.sair(false);
          return;
        }

        if (slot === 'defend') {
          member.defending = true;
          this.phase = 'ANIMATING'; // um segundo toque não abre outro turno
          battleLog.textContent = `${member.name} se protegeu!`;
          this.activePartyIdx++;
          this.setUiVisible(false);
          await relogio.esperar(600);
          this.beginPlayerTurn();
          return;
        }

        this.phase = 'ANIMATING';
        this.setUiVisible(false);

        const habilidade = slot === 'skill' ? HABILIDADES[idDaHabilidade] : null;
        if (habilidade && member.mp < habilidade.custo) {
          battleLog.textContent = 'MP insuficiente!';
          await relogio.esperar(500);
          this.beginPlayerTurn();
          return;
        }
        if (habilidade) member.mp -= habilidade.custo;

        if (habilidade?.cura) {
          battleLog.textContent = `${member.name} usou ${habilidade.nome} no grupo!`;
          som.tocar(habilidade.som);
          empunhar(member.mesh, true);
          animar(CONJURAR.ergueMs, (p) => erguerArma(member.mesh, p, Math.PI / 2));
          const dePe = party.filter((m) => m.hp > 0);
          const cura = this.mostrarEfeito(habilidade.efeito, { alvos: dePe.map((m) => m.homePos) }, habilidade, () => {
            for (const m of dePe) {
              m.hp = Math.min(m.maxHp, m.hp + habilidade.cura);
              spawnDamagePopup(new THREE.Vector3(m.homePos.x, 1.8, 200 + m.homePos.z), `+${habilidade.cura}`, '#4ade80');
            }
            this.renderPartyPanel();
          });
          await cura;
          empunhar(member.mesh, false);
          endireitar(member.mesh, Math.PI / 2);
          this.activePartyIdx++;
          this.beginPlayerTurn();
          return;
        }

        const elemento = habilidade ? habilidade.elemento : elementoDaArma(member);
        const bruto = Math.round(member.atk * (habilidade?.poder ?? 1)) + Math.floor(Math.random() * 6);
        const nome = `${member.name} usou ${habilidade ? habilidade.nome : 'Ataque'}!`;
        battleLog.textContent = `${nome} Toque quando o quadrado fechar`;
        let afinidade = null;
        await this.atacar({
          membro: member,
          alvo: target,
          habilidade,
          elemento,
          aoErrar: (toque) => {
            spawnDamagePopup(new THREE.Vector3(target.homePos.x, 1.85, 200 + target.homePos.z), 'ERROU!', '#e2e8f0');
            const ms = Math.abs(Math.round(toque));
            battleLog.textContent =
              toque === null ? `${target.name} desviou! Faltou tocar`
              : toque > 0 ? `${target.name} desviou! Cedo demais (${ms} ms antes)`
              : `${target.name} desviou! Tarde demais (${ms} ms depois)`;
          },
          aoAcertar: () => {
            afinidade = this.ferir(target, bruto, elemento, member);
            if (habilidade?.jeito) som.tocar(habilidade.som);
            else som.tocar('acerto');
            const mpGanho = habilidade ? 0 : recuperarMpDoAtaque(member);
            battleLog.textContent = `${nome}${mpGanho ? ` +${mpGanho} MP` : ''}`;
            return target.hp > 0 && ['normal', 'fraco', 'resiste'].includes(afinidade);
          }
        });

        if (this.activeEnemies.every((e) => e.hp <= 0)) {
          await this.vencer('Vitória!');
          return;
        }

        if (ganhaTurno(afinidade, member.turnoExtra)) {
          member.turnoExtra = true;
          som.tocar('esquivaPerfeita');
          mostrarFaixa('turno', `${member.name} age de novo`, 750);
          await relogio.esperar(450);
        } else {
          this.activePartyIdx++;
        }
        this.beginPlayerTurn();
      },

      async runEnemyTurns() {
        this.phase = 'ENEMY_TURN';
        this.setUiVisible(false);
        for (const m of party) m.turnoExtra = false;

        for (const en of this.activeEnemies) {
          if (en.hp <= 0) continue;
          const livingAllies = party.filter((m) => m.hp > 0);
          if (livingAllies.length === 0) break;

          const victim = livingAllies[Math.floor(Math.random() * livingAllies.length)];
          const { elemento } = en.template;
          const { icone, nome: nomeDoElemento, cor: corDoElemento } = ELEMENTOS[elemento];
          // Inimigo forte às vezes emenda um segundo golpe. Só dá para saber vendo.
          const duplo = en.golpe.ritmo.length > 0 && Math.random() * 100 < GOLPE_DUPLO.chance;

          battleLog.textContent = `${en.name} atacou ${victim.name}! ${icone} ${nomeDoElemento}`;

          await this.investir({
            mesh: en.mesh,
            casa: en.homePos,
            alvo: victim.homePos,
            defensor: victim,
            ...en.golpe,
            ritmo: duplo ? en.golpe.ritmo : [],
            aoImpacto: async (tentativa) => {
              const resultado = tentativa ? tentativa.resultado : 'falhou';
              const aviso = (texto, cor, y = 1.95) =>
                spawnDamagePopup(new THREE.Vector3(victim.homePos.x, y, 200 + victim.homePos.z), texto, cor);

              if (resultado === 'parry') {
                som.tocar('parry');
                contarNaMissao('aparar');
                this.soltarFaisca(victim.homePos.x + 1, victim.homePos.z);
                victim.mp = Math.min(victim.maxMp, victim.mp + MP_POR_PARRY);
                battleFlash.classList.add('parry');
                setTimeout(() => battleFlash.classList.remove('parry'), 160);
                triggerHitStop(160);
                if (navigator.vibrate) navigator.vibrate(20);
                aviso('PARRY!', '#fde047', 2.6);
                battleLog.textContent = `${victim.name} deu PARRY e revidou! +${MP_POR_PARRY} MP`;
                await this.revidar(victim, en);
                return en.hp <= 0;
              } else if (resultado === 'esquiva' || resultado === 'esquivaPerfeita') {
                const perfeita = resultado === 'esquivaPerfeita';
                contarNaMissao('esquivar');
                aviso(perfeita ? 'PERFEITA!' : 'ESQUIVA!', '#38bdf8');
                battleLog.textContent = perfeita
                  ? 'Esquiva perfeita! Nesse tempo, o parry também acerta.'
                  : `${victim.name} esquivou!`;
                if (perfeita) som.tocar('esquivaPerfeita');
              } else {
                const afinidade = afinidadeDaPessoa(victim, elemento);
                const bruto = (en.atk + Math.floor(Math.random() * 4)) * (duplo ? GOLPE_DUPLO.poder : 1);
                const dano = danoNaPessoa(danoRecebido(Math.round(bruto), victim.defending), victim, elemento);
                victim.hp = Math.max(state.teste?.imortal ? 1 : 0, victim.hp - dano);
                som.tocar('dano');
                const { x, z } = victim.mesh.position;
                this.mostrarEfeito('corte', { alvo: new THREE.Vector3(x + 0.2, 0.9, z), cor: corDoElemento }, { ficaMs: IMPACTO_MS });
                if (victim.hp > 0) animar(TRANCO_MS, (p) => posarTranco(victim.mesh, 0.45, p));
                aviso(`-${dano}`, '#f43f5e');
                if (AFINIDADES[afinidade].aviso) aviso(AFINIDADES[afinidade].aviso, corDoElemento, 2.7);
                if (tentativa) {
                  const ms = Math.abs(Math.round(tentativa.toque));
                  battleLog.textContent =
                    tentativa.toque > 0 ? `Cedo demais (${ms} ms antes)` : `Tarde demais (${ms} ms depois)`;
                }
                if (victim.hp <= 0) victim.mesh.visible = false;
              }
              triggerHitStop(130);
              return victim.hp <= 0;
            }
          });

          if (this.activeEnemies.every((e) => e.hp <= 0)) {
            await this.vencer('Vitória com contra-ataque!');
            return;
          }

          if (party.every((m) => m.hp <= 0)) {
            som.musica(null);
            som.tocar('derrota');
            battleLog.textContent = 'O grupo caiu! Voltando ao último descanso...';
            mostrarFaixa('derrota', '', 1500);
            await relogio.esperar(1500);
            if (state.teste) {
              // Nos testes, perder só cura o grupo e deixa onde estava
              for (const m of party) m.hp = m.maxHp;
              await this.sair(false);
              return;
            }
            await this.sair(false, () => {
              const perdidos = perderBatalha(party, enemies, state.ouro);
              state.ouro -= perdidos;
              acordarNoDescanso();
              avisarNoMapa(
                perdidos > 0 ? `Vocês perderam ${perdidos} 💰 na derrota` : `Vocês acordaram: ${state.ultimoDescanso.nome}`
              );
            });
            return;
          }
        }

        this.activePartyIdx = 0;
        this.beginPlayerTurn();
      },

      endBattle(victory) {
        if (this.sourceEnemy) {
          if (victory) {
            this.sourceEnemy.defeated = true;
            this.sourceEnemy.mesh.visible = false;
          }
          if (!victory || this.sourceEnemy.daSala) {
            if (this.sourceEnemy.daSala) this.sourceEnemy.defeated = false;
            this.sourceEnemy.cooldownUntil = relogio.agora() + 2600;
          }
        }
        for (const e of this.activeEnemies) {
          battleRoom.remove(e.mesh);
          descartar(e.mesh);
          if (e.hpEl) e.hpEl.remove();
        }
        this.activeEnemies = [];
        this.phase = 'IDLE';

        battleRoom.visible = false;
        overworldGroup.visible = true;
        rollingLogUniforms.uCurve.value = state.curveStrength;
        ATMOSFERA.uForcaAr.value = 1;

        battleHud.classList.remove('active');
        document.getElementById('minimap-wrapper').style.display = 'block';
        document.getElementById('barra-config').style.display = '';
        mostrarTestes(state.teste !== null);
        state.mode = 'EXPLORE';
        som.musica('mapa');
      }
    };

    const porId = (id) => document.getElementById(id);
    // Mapa grande ou painel por cima do jogo: ninguém anda nem é atacado
    const telaAberta = () => state.worldMapOpen || state.painel !== null;

    // Descanso no mapa
    const btnDescansar = document.getElementById('btn-descansar');
    const avisoMapa = document.getElementById('aviso-mapa');
    let avisoAtual = 0;
    function avisarNoMapa(texto) {
      const este = ++avisoAtual;
      avisoMapa.textContent = texto;
      avisoMapa.classList.add('active');
      relogio.esperar(3500).then(() => {
        if (este === avisoAtual) avisoMapa.classList.remove('active');
      });
    }

    function fogueiraPerto() {
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle || telaAberta()) return null;
      const { x, z } = state.playerPos;
      return PONTOS_DE_DESCANSO.find((p) => distanciaNoMundo(x, z, p.x, p.z) < RAIO_DESCANSO) || null;
    }

    // Depois de perder: o grupo aparece ao lado da última fogueira usada, virado para ela.
    function acordarNoDescanso() {
      const p = state.ultimoDescanso;
      state.moveInput.set(0, 0);
      state.playerPos.set(p.chegadaX, 0, p.chegadaZ);
      state.playerAngle = state.rumo = Math.atan2(p.x - p.chegadaX, p.z - p.chegadaZ);
      state.vel.x = state.vel.z = 0;
      player.rotation.y = state.playerAngle;
      juntarSeguidores(p.chegadaX, p.chegadaZ);
    }

    btnDescansar.addEventListener('click', () => {
      const ponto = fogueiraPerto();
      if (!ponto) return;
      state.ultimoDescanso = ponto;
      som.tocar('descanso');
      const voltaram = descansar([...party, ...state.reserva], enemies);
      for (const en of enemies) en.mesh.visible = true;
      const inimigos = voltaram === 1 ? '1 inimigo reapareceu' : `${voltaram} inimigos reapareceram`;
      avisarNoMapa(`Vida e MP cheios!${voltaram > 0 ? ` ${inimigos}.` : ''}`);
      salvar();
    });

    // ------------------------------------------------------------
    // Pessoas: conversar e painéis de personagem, loja e recrutamento
    // ------------------------------------------------------------
    const btnConversar = document.getElementById('btn-conversar');
    const painelPessoas = document.getElementById('painel-pessoas');
    const corpoDoPainel = document.getElementById('painel-corpo');
    const todos = () => [...party, ...state.reserva];
    const nomeDoMorador = ({ id }) => state.reserva.find((m) => m.id === id)?.name ?? PESSOAS[id].nome;

    function moradorPerto() {
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle || telaAberta() || state.teste) return null;
      const { x, z } = state.playerPos;
      const longe = (n) => distanciaNoMundo(x, z, n.x, n.z);
      const [perto] = moradores.filter((n) => n.aqui && n.dentro === interiorAtual && longe(n) < RAIO_DE_CONVERSA).sort((a, b) => longe(a) - longe(b));
      return perto ?? null;
    }

    // Quem a câmera mostra enquanto o painel está aberto
    function focoDoPainel() {
      if (!state.painel) return null;
      if (state.painel.tipo !== 'pessoa') return moradores.find((n) => n.id === state.painel.morador).mesh;
      return [player, ...seguidores][party.findIndex((m) => m.id === state.painel.id)];
    }

    function abrirPainel(painel) {
      state.painel = painel;
      state.moveInput.set(0, 0);
      abrirBarra(false);
      document.body.classList.add('com-painel');
      desenharPainel();
      corpoDoPainel.scrollTop = 0;
    }
    function fecharPainel() {
      if (!state.painel) return;
      guardarNome();
      state.painel = null;
      document.body.classList.remove('com-painel');
      avisarProntas(); // aprender magia pode completar uma missão
      salvar();
    }

    function ondeEstamos() {
      const { biome, lugar } = getTerrainInfoAt(state.playerPos.x, state.playerPos.z);
      return `💰 ${state.ouro} • ${BIOMAS[biome].icone} ${(interiorAtual?.lugar ?? lugar)?.nome ?? BIOMAS[biome].nome}`;
    }
    const pessoaDoPainel = () => party.find((m) => m.id === state.painel.id);
    function guardarNome() {
      const campo = document.getElementById('campo-nome');
      if (state.painel?.tipo !== 'pessoa' || !campo) return;
      const m = pessoaDoPainel();
      m.name = limparNome(campo.value, PESSOAS[m.id].nome);
      porId('painel-titulo').textContent = m.name;
      if (!state.painel.novo) porId('painel-nomes').innerHTML = nomesDoGrupo(party, m.id);
    }

    function desenharPainel() {
      const { tipo, aba, novo } = state.painel;
      const naPessoa = tipo === 'pessoa';
      porId('painel-titulo').textContent = naPessoa ? (novo ? 'Crie seu Herói' : pessoaDoPainel().name) : tipo === 'loja' ? 'Ferreiro Tião' : tipo === 'recrutar' ? 'Rosa, recrutadora' : PESSOAS[state.painel.morador].titulo ?? PESSOAS[state.painel.morador].nome;
      porId('painel-ouro').textContent = naPessoa ? '' : `💰 ${state.ouro}`;
      porId('painel-fechar').textContent = novo ? 'Começar' : 'Fechar';
      porId('painel-abas').hidden = !naPessoa || !!novo;
      for (const b of porId('painel-abas').querySelectorAll('[data-aba]')) b.setAttribute('aria-pressed', String(b.dataset.aba === aba));
      const comNomes = naPessoa && !novo;
      porId('painel-titulo').classList.toggle('so-leitor', comNomes);
      porId('painel-nomes').innerHTML = comNomes ? nomesDoGrupo(party, state.painel.id) : '';
      porId('vestindo').innerHTML = aba === 'inventario' ? vestindo(pessoaDoPainel(), inventario.escolhido) : '';
      corpoDoPainel.innerHTML = tipo === 'loja' ? painelDaLoja(state.ouro, party, todos(), state.painel.para, vantagem(state.missoes, 'loja'))
        : tipo === 'professor' ? painelDoProfessor(state.ouro, party, state.painel.morador, state.painel.para, vantagem(state.missoes, 'magia'))
        : tipo === 'recrutar' ? painelDeRecrutamento(state.ouro, party, state.reserva)
        : !naPessoa ? painelDeMissoes(state.missoes, mundoDasMissoes(), state.painel.morador)
        : aba === 'missoes' ? painelDoDiario(state.missoes, mundoDasMissoes())
        : aba === 'inventario' ? painelDeInventario(pessoaDoPainel(), party, inventario, ondeEstamos())
        : painelDeAparencia(pessoaDoPainel());
    }

    // ------------------------------------------------------------
    // Guildas e missões
    // ------------------------------------------------------------
    const mundoDasMissoes = () => ({ achados: state.achados, magias: new Set(todos().flatMap((m) => m.magias)).size });
    const missoesProntas = () => Object.keys(state.missoes.ativas).filter((id) => situacao(state.missoes, missao(id), mundoDasMissoes()) === 'pronta');
    let jaAvisadas = [];
    function contarNaMissao(tipo, alvos) {
      if (!state.teste) registrar(state.missoes, tipo, alvos);
    }
    // Avisa uma vez só quando uma missão fica pronta. antes: aviso que divide o espaço com este
    function avisarProntas(antes = '') {
      const novas = state.teste ? [] : missoesProntas().filter((id) => !jaAvisadas.includes(id));
      jaAvisadas.push(...novas);
      const textos = [antes, ...novas.map((id) => `📜 Missão pronta: ${missao(id).nome}`)].filter(Boolean);
      if (novas.length) som.tocar('nivel');
      if (textos.length) avisarNoMapa(textos.join('\n'));
    }
    // 'nova' (pode aceitar), 'pronta' (pode receber) ou null
    function marcaDe(dono) {
      const m = missaoDaVez(state.missoes, dono);
      const s = m && situacao(state.missoes, m, mundoDasMissoes());
      return s === 'fechada' ? 'nova' : s === 'andando' ? null : s;
    }

    // ------------------------------------------------------------
    // Baús, portas e lugares visitados
    // ------------------------------------------------------------
    const RAIO_DO_BAU = 2.6;
    function bauPerto() {
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle || telaAberta() || state.teste) return null;
      const { x, z } = state.playerPos;
      return baus.find((b) => !state.achados.includes(b.id) && distanciaNoMundo(x, z, b.x, b.z) < RAIO_DO_BAU && b.dentro === interiorAtual) ?? null;
    }
    function abrirOBau(bau) {
      const ouro = abrirBau(bau, state.achados, party[0].mochila);
      if (ouro === null) return;
      state.ouro += ouro;
      som.tocar('moedas');
      const coisas = (bau.tesouro.itens ?? []).map((id) => ITENS[id] ?? EQUIPAMENTOS[id]).map((c) => `${c.icone} ${c.nome}`);
      avisarProntas(`Baú: ${[`${ouro} 💰`, ...coisas].join(', ')}`);
      animar(260, (p) => { bau.tampa.rotation.x = -1.9 * p; }).then(mostrarTampas);
      salvar();
    }
    const mostrarTampas = () => baus.forEach((b) => { b.tampa.rotation.x = state.achados.includes(b.id) ? -1.9 : 0; });

    // O lado de dentro só existe enquanto o grupo está nele. Tudo sai da posição: vale também ao abrir um jogo salvo.
    let interiorAtual = null;
    let cenaDeDentro = null;
    function trocarInterior(novo) {
      if (cenaDeDentro) {
        overworldGroup.remove(cenaDeDentro);
        descartar(cenaDeDentro);
        cenaDeDentro = null;
      }
      interiorAtual = novo;
      if (novo) overworldGroup.add(cenaDeDentro = criarInterior(novo));
      for (const g of [terreno.grupo, decoracao.grupo, construcoes.grupo]) g.visible = !novo;
      sunLight.intensity = novo && novo.ambiente !== 'casa' ? LUZ_NA_CAVERNA : LUZ_DO_SOL;
      mudarAtmosfera(ambienteAqui(), 99, hemiLight);
    }
    function ambienteAqui() {
      if (interiorAtual) return AMBIENTES[interiorAtual.ambiente];
      return BIOMAS[getTerrainInfoAt(state.playerPos.x, state.playerPos.z).biome];
    }

    // Andar contra a porta atravessa. my: para onde o jogador empurra, negativo é norte.
    const NA_PORTA = { lado: 0.85, frente: 0.4 };
    function portaAtravessada(my) {
      const { x, z } = state.playerPos;
      if (interiorAtual) {
        const { entrada } = interiorAtual;
        return my > 0.3 && Math.abs(x - entrada.x) < CELULA / 2 && entrada.z + CELULA / 2 - z < NA_PORTA.frente ? interiorAtual : null;
      }
      if (my > -0.3) return null;
      return INTERIORES.find(({ porta }) => Math.abs(x - porta.x) < NA_PORTA.lado && z >= porta.z && z - porta.z < NA_PORTA.frente) ?? null;
    }
    async function atravessar({ porta, entrada }) {
      state.isTransitioningToBattle = true; // segura o jogo durante a cortina
      const saindo = interiorAtual !== null;
      som.tocar('porta');
      await fecharCortina();
      if (saindo) levarGrupo(porta.x, porta.z + 1.1, 0);
      else levarGrupo(entrada.x, entrada.z, Math.PI);
      state.isTransitioningToBattle = false;
      await abrirCortina();
      salvar();
    }

    // Passar por uma caverna, masmorra ou ponto de interesse marca o lugar no mapa
    function visitar(lugar) {
      if (!lugar || ehHabitado(lugar) || state.teste || state.mode !== 'EXPLORE' || state.achados.includes(lugar.id)) return;
      state.achados.push(lugar.id);
      avisarProntas(`Lugar achado: ${lugar.icone} ${lugar.nome}`);
    }

    btnConversar.addEventListener('click', () => {
      const bau = bauPerto();
      if (bau) return abrirOBau(bau);
      const n = moradorPerto();
      if (!n) return;
      const { funcao } = PESSOAS[n.id]; // quem é do grupo e ficou aqui abre o painel da Rosa
      abrirPainel({ tipo: funcao ?? 'recrutar', para: party[0].id, morador: funcao ? n.id : 'rosa' });
    });
    porId('painel-fechar').addEventListener('click', fecharPainel);
    porId('painel-abas').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      guardarNome();
      state.painel.aba = b.dataset.aba;
      limparInventario();
      desenharPainel();
      corpoDoPainel.scrollTop = 0;
    });
    corpoDoPainel.addEventListener('change', guardarNome);
    corpoDoPainel.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !state.painel || state.painel.aba === 'inventario') return;
      const { aparencia, valor, para, comprar: compra, recrutar: novato, trocar, aprender: magia, entrar, aceitar: aceita, entregar: entrega } = b.dataset;
      let mudou = true;
      if (aparencia) {
        guardarNome();
        pessoaDoPainel().aparencia[aparencia] = valor;
      } else if (para) {
        state.painel.para = para;
      } else if (compra) {
        const sobra = comprar(party.find((m) => m.id === state.painel.para).mochila, state.ouro, compra, vantagem(state.missoes, 'loja'));
        mudou = sobra !== null;
        if (mudou) state.ouro = sobra;
      } else if (magia) {
        const sobra = aprender(party.find((m) => m.id === state.painel.para), state.ouro, state.painel.morador, magia, vantagem(state.missoes, 'magia'));
        mudou = sobra !== null;
        if (mudou) state.ouro = sobra;
      } else if (novato) {
        const sobra = recrutar(party, state.reserva, state.ouro, novato);
        mudou = sobra !== null;
        if (mudou) state.ouro = sobra;
      } else if (trocar) {
        mudou = trocarDeLugar(party, state.reserva, trocar);
      } else if (entrar) {
        mudou = entrarNaGuilda(state.missoes, entrar);
      } else if (aceita) {
        mudou = aceitar(state.missoes, aceita);
        jaAvisadas = missoesProntas(); // a que já estava feita aparece pronta no painel
      } else if (entrega) {
        const ouro = entregar(state.missoes, entrega, mundoDasMissoes(), party[0].mochila);
        mudou = ouro !== null;
        if (mudou) state.ouro += ouro;
      }
      if (!mudou) return;
      if (compra || novato || magia || entrar || aceita) som.tocar('moeda');
      if (entrega) som.tocar('moedas');
      if (aparencia || novato || trocar) montarGrupo();
      if (novato || trocar) juntarSeguidores(state.playerPos.x, state.playerPos.z);
      desenharPainel();
      salvar();
    });
    // ------------------------------------------------------------
    // Inventário: arrastar até a pessoa equipa ou usa; até outro nome, passa; de volta à grade, tira
    // ------------------------------------------------------------
    const inventario = { escolhido: null, confirmando: false, recado: '' };
    function limparInventario() {
      Object.assign(inventario, { escolhido: null, confirmando: false, recado: '' });
    }
    function abrirInventario(id) {
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle) return;
      limparInventario();
      abrirPainel({ tipo: 'pessoa', id, aba: 'inventario' });
    }
    // Tocar abre; puxar para cima também
    let puxarDe = null;
    porId('btn-mochila').addEventListener('click', () => abrirInventario(party[0].id));
    porId('btn-mochila').addEventListener('pointerdown', (e) => {
      puxarDe = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    });
    porId('btn-mochila').addEventListener('pointermove', (e) => {
      if (puxarDe === null || puxarDe - e.clientY < 14) return;
      puxarDe = null;
      abrirInventario(party[0].id);
    });

    // Arma nova sai da bainha um instante, para dar para ver
    let vezDaArma = 0;
    async function mostrarArma() {
      const esta = ++vezDaArma;
      const mesh = focoDoPainel();
      empunhar(mesh, true);
      await relogio.esperar(1500);
      if (esta === vezDaArma) for (const g of [player, ...seguidores]) empunhar(g, false);
    }

    const nomeDaCoisa = (id) => (ITENS[id] ?? EQUIPAMENTOS[id]).nome;
    // acao: 'usar' | 'equipar' | 'tirar' | 'passar' | 'descartar'. quem: id de quem recebe, em usar e passar
    function mexerNoInventario(acao, id, quem) {
      const m = pessoaDoPainel();
      const outro = party.find((p) => p.id === quem);
      const lugar = EQUIPAMENTOS[id]?.lugar;
      let foi;
      let recado;
      if (acao === 'usar') {
        foi = usarItem(m.mochila, id, outro);
        recado = foi ? `${nomeDaCoisa(id)} usada em ${outro.name}` : `${nomeDaCoisa(id)} não faria efeito em ${outro.name} agora`;
      } else if (acao === 'equipar') {
        foi = equipar(m, lugar, id);
        recado = foi ? `${m.name} equipou ${nomeDaCoisa(id)}` : `${m.name} já usa ${nomeDaCoisa(id)}`;
      } else if (acao === 'tirar') {
        foi = equipar(m, lugar, null);
        recado = foi ? `${nomeDaCoisa(id)} voltou para a mochila` : 'Ninguém luta de mãos vazias: troque por outra arma';
      } else if (acao === 'passar') {
        foi = passarUm(m.mochila, outro.mochila, id);
        recado = foi ? `${nomeDaCoisa(id)} foi para ${outro.name}` : `Não cabe mais ${nomeDaCoisa(id)} com ${outro.name}`;
      } else {
        foi = descartarUm(m.mochila, id);
        recado = `1 ${nomeDaCoisa(id)} foi para o lixo`;
      }
      if (foi) {
        if (acao !== 'descartar') som.tocar('moeda');
        if (acao === 'equipar' || acao === 'tirar') montarGrupo();
        if (acao === 'equipar' && lugar === 'arma') mostrarArma();
        salvar();
      }
      const { escolhido } = inventario;
      const aindaTem = escolhido && (escolhido.de === 'mochila' ? m.mochila[escolhido.id] > 0 : Object.values(m.equipamento).includes(escolhido.id));
      Object.assign(inventario, { recado, confirmando: false, escolhido: aindaTem ? escolhido : null });
      desenharPainel();
      return foi;
    }

    painelPessoas.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (arraste?.andou) return; // o arraste termina com um clique, que não conta
      if (!b || state.painel?.tipo !== 'pessoa' || state.painel.novo) return;
      const { ver, id, de, usar, equipar: vestirPeca, tirar, passar, descartar: jogar } = b.dataset;
      if (ver) {
        guardarNome();
        state.painel.id = ver;
        limparInventario();
        return desenharPainel();
      }
      if (state.painel.aba !== 'inventario') return;
      const atual = inventario.escolhido?.id;
      if (id) Object.assign(inventario, { escolhido: { id, de }, confirmando: false, recado: '' });
      else if (usar) return mexerNoInventario('usar', atual, usar);
      else if (vestirPeca) return mexerNoInventario('equipar', atual);
      else if (tirar) return mexerNoInventario('tirar', atual);
      else if (passar) return mexerNoInventario('passar', atual, passar);
      else if (jogar === 'sim') return mexerNoInventario('descartar', atual);
      else if (jogar) inventario.confirmando = jogar === 'perguntar';
      else return;
      desenharPainel();
    });

    const soltarAqui = porId('soltar-aqui');
    const iconeSolto = porId('icone-solto');
    const ANDOU_PX = 8; // menos que isso é toque
    let arraste = null; // { id, de, dedo, x, y, andou, alvo }

    // Onde o dedo está: 'pessoa', 'mochila' ou o botão com o nome de outra pessoa
    function alvoDoArraste(x, y) {
      const embaixo = document.elementFromPoint(x, y);
      const nome = embaixo?.closest('[data-ver]');
      if (nome) return nome.dataset.ver === state.painel.id ? 'pessoa' : nome;
      return embaixo?.closest('#painel-pessoas') && !embaixo.closest('#vestindo') ? 'mochila' : 'pessoa';
    }
    function pararArraste() {
      document.body.classList.remove('arrastando');
      soltarAqui.className = '';
      for (const n of porId('painel-nomes').children) n.classList.remove('alvo');
    }
    painelPessoas.addEventListener('pointerdown', (e) => {
      if (arraste?.dedo !== undefined && document.body.classList.contains('arrastando')) return; // segundo dedo
      arraste = null;
      const b = e.target.closest('[data-de]');
      if (b) arraste = { id: b.dataset.id, de: b.dataset.de, dedo: e.pointerId, x: e.clientX, y: e.clientY, andou: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!arraste || e.pointerId !== arraste.dedo || arraste.soltou) return;
      if (!arraste.andou) {
        if (Math.hypot(e.clientX - arraste.x, e.clientY - arraste.y) < ANDOU_PX) return;
        arraste.andou = true;
        iconeSolto.textContent = (ITENS[arraste.id] ?? EQUIPAMENTOS[arraste.id]).icone;
        const { serve, texto } = arraste.de === 'corpo' ? { serve: true, texto: 'Solte na mochila para tirar' } : aoSoltarNaPessoa(pessoaDoPainel(), arraste.id);
        soltarAqui.firstElementChild.textContent = texto;
        soltarAqui.classList.toggle('nao', !serve);
        document.body.classList.add('arrastando');
      }
      iconeSolto.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const alvo = alvoDoArraste(e.clientX, e.clientY);
      soltarAqui.classList.toggle('alvo', alvo === 'pessoa' && arraste.de === 'mochila');
      for (const n of porId('painel-nomes').children) n.classList.toggle('alvo', n === alvo);
    });
    window.addEventListener('pointerup', (e) => {
      if (!arraste?.andou || arraste.soltou || e.pointerId !== arraste.dedo) return;
      arraste.soltou = true;
      const { id, de } = arraste;
      const alvo = alvoDoArraste(e.clientX, e.clientY);
      pararArraste();
      if (alvo === 'mochila') {
        if (de === 'corpo') mexerNoInventario('tirar', id);
      } else if (alvo === 'pessoa') {
        if (de === 'mochila') mexerNoInventario(EQUIPAMENTOS[id] ? 'equipar' : 'usar', id, state.painel.id);
      } else if (de === 'mochila' || mexerNoInventario('tirar', id)) {
        mexerNoInventario('passar', id, alvo.dataset.ver);
      }
    });
    // Sem isto, o navegador acha que é rolagem e engole o próximo toque
    for (const tipo of ['touchmove', 'touchend']) {
      painelPessoas.addEventListener(tipo, (e) => {
        if (arraste?.andou && e.cancelable) e.preventDefault();
      }, { passive: false });
    }
    window.addEventListener('pointercancel', (e) => {
      if (e.pointerId !== arraste?.dedo) return;
      arraste = null;
      pararArraste();
    });

    // ------------------------------------------------------------
    // Modo de testes: sala com um inimigo de cada e amostras de terreno
    // ------------------------------------------------------------
    const testeUi = porId('teste-ui');
    const painelTeste = porId('painel-teste');

    function mostrarTestes(sim) {
      testeUi.classList.toggle('active', sim);
      painelTeste.classList.remove('open');
    }

    function levarGrupo(x, z, angulo) {
      state.moveInput.set(0, 0);
      state.playerPos.set(x, 0, z);
      state.playerAngle = state.rumo = angulo;
      state.vel.x = state.vel.z = 0;
      player.rotation.y = angulo;
      juntarSeguidores(x, z);
      painelTeste.classList.remove('open');
    }
    const irParaSala = () => levarGrupo(...naSala(SALA.chegada.x, SALA.chegada.z), Math.PI);

    function atualizarBotoesDeTeste() {
      const { quantos, imortal } = state.teste;
      porId('teste-quantos').textContent = quantos ? `Inimigos: ${quantos}` : 'Inimigos: sorteio';
      porId('teste-imortal').textContent = imortal ? 'Grupo não cai' : 'Grupo pode cair';
    }

    porId('btn-sala-testes').addEventListener('click', () => {
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle) return;
      abrirBarra(false);
      salvar(); // o que vem depois não vale no jogo
      state.teste ??= {
        guardado: guardarProgresso(party, enemies, state.ouro),
        posicao: [state.playerPos.x, state.playerPos.z, state.playerAngle],
        descanso: state.ultimoDescanso,
        quantos: 1,
        imortal: false
      };
      atualizarBotoesDeTeste();
      mostrarTestes(true);
      irParaSala();
    });

    porId('btn-painel-teste').addEventListener('click', () => painelTeste.classList.toggle('open'));
    porId('teste-curar').addEventListener('click', () => {
      for (const m of party) {
        m.hp = m.maxHp;
        m.mp = m.maxMp;
      }
    });
    porId('teste-nivel').addEventListener('click', () => {
      const antes = party.map((m) => ({ ...m }));
      for (const m of party) ganharXp(m, m.nextXp - m.xp);
      painelTeste.classList.remove('open');
      mostrarSubida(party.map((m, i) => ganhosDeNivel(antes[i], m)));
    });
    porId('teste-quantos').addEventListener('click', () => {
      state.teste.quantos = (state.teste.quantos + 1) % 4;
      atualizarBotoesDeTeste();
    });
    porId('teste-imortal').addEventListener('click', () => {
      state.teste.imortal = !state.teste.imortal;
      atualizarBotoesDeTeste();
    });
    const lugares = [
      ['🧪 Sala', irParaSala],
      ...PONTOS_DE_DESCANSO.map((p) => [
        `${BIOMAS[p.bioma].icone} ${BIOMAS[p.bioma].nome}`,
        () => levarGrupo(p.chegadaX, p.chegadaZ, Math.PI)
      ])
    ];
    for (const [nome, ir] of lugares) {
      const b = document.createElement('button');
      b.className = 'bg-slate-700 text-white font-bold py-2';
      b.textContent = nome;
      b.addEventListener('click', () => {
        if (!state.isTransitioningToBattle) ir();
      });
      porId('teste-lugares').appendChild(b);
    }
    porId('teste-sair').addEventListener('click', sairDosTestes);
    function sairDosTestes() {
      if (state.isTransitioningToBattle || !state.teste) return;
      const { guardado, posicao, descanso } = state.teste;
      state.ouro = devolverProgresso(guardado, party, enemies);
      montarGrupo();
      for (const en of enemies) en.mesh.visible = !en.defeated;
      state.ultimoDescanso = descanso;
      state.teste = null;
      mostrarTestes(false);
      levarGrupo(...posicao);
    }

    // Ficha do inimigo mais próximo e do chão em que o grupo pisa
    const TIPOS_DE_CHAO = { land: 'chão', river: 'rio' };
    function atualizarFichaDeTeste() {
      const { x, z } = state.playerPos;
      let perto = null;
      let menor = 5;
      for (const en of enemies) {
        const d = Math.hypot(en.baseX - x, en.baseZ - z);
        if (!en.defeated && d < menor) [perto, menor] = [en.template, d];
      }
      const c = getTerrainInfoAt(x, z);
      const chao = c.congelado ? 'gelo' : c.praia ? 'praia' : c.rampa ? 'rampa' : TIPOS_DE_CHAO[c.type];
      const linhas = [`${BIOMAS[c.biome].nome}, ${chao}, nível ${c.nivel} • x ${x.toFixed(0)}, z ${z.toFixed(0)}`];
      if (perto) {
        const { preparoMs, avancoMs, ritmo } = perto.golpe;
        linhas.unshift(`${perto.name} • Vida ${perto.hp} • ATQ ${perto.atk}\nPreparo ${preparoMs} ms • Avanço ${avancoMs} ms${ritmo.length ? `\nPode dar 2 golpes: ${ritmo[0]} ms` : ''}\nGolpe ${ELEMENTOS[perto.elemento].icone} • ${Object.entries(perto.afinidades).map(([e, a]) => `${ELEMENTOS[e].icone} ${AFINIDADES[a].nome}`).join(' • ')}`);
      }
      const texto = linhas.join('\n');
      const ficha = porId('teste-info');
      if (ficha.textContent !== texto) ficha.textContent = texto;
    }

    btnAttack.addEventListener('click', () => battleSystem.performPartyAction('attack'));
    btnSkill.addEventListener('click', () => battleSystem.phase === 'PLAYER_TURN' && battleSystem.abrirHabilidades(true));
    listaDeHabilidades.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || battleSystem.phase !== 'PLAYER_TURN') return;
      if (b.dataset.voltar) battleSystem.abrirHabilidades(false);
      else battleSystem.performPartyAction('skill', b.dataset.habilidade);
    });
    btnDefend.addEventListener('click', () => battleSystem.performPartyAction('defend'));
    btnFlee.addEventListener('click', () => battleSystem.performPartyAction('flee'));

    // Gestos de reação: toque = PARRY, deslizar para baixo = ESQUIVA.
    // O tempo é o de quando o dedo ENCOSTA; o gesto só decide qual é a ação.
    const DESLIZE_PX = 28;
    window.addEventListener('pointerdown', (e) => {
      if (e.isPrimary && !relogio.estaPausado()) battleSystem.tocarAtaque(relogio.converter(e.timeStamp));
      const g = battleSystem.golpe;
      if (!g || g.dedo || !e.isPrimary || relogio.estaPausado()) return;
      if (g.tentativa) return;
      g.dedo = { id: e.pointerId, y: e.clientY, inicio: relogio.converter(e.timeStamp) };
      if (g.dedo.inicio >= g.inicio) battleSystem.posarDefesa('parry');
    });
    window.addEventListener('pointermove', (e) => {
      const g = battleSystem.golpe;
      if (!g || !g.dedo || g.dedo.id !== e.pointerId) return;
      if (e.clientY - g.dedo.y > DESLIZE_PX) battleSystem.triggerReactionInput('esquiva', g.dedo.inicio);
    });
    window.addEventListener('pointerup', (e) => {
      const g = battleSystem.golpe;
      if (!g || !g.dedo || g.dedo.id !== e.pointerId) return;
      battleSystem.triggerReactionInput(e.clientY - g.dedo.y > DESLIZE_PX ? 'esquiva' : 'parry', g.dedo.inicio);
    });

    // ============================================================
    // 10. CONTROLES: JOYSTICK FLUTUANTE, PINCH-TO-ZOOM, TECLADO
    // ============================================================
    const joystickZone = document.getElementById('joystick-zone');
    const joystickBase = document.getElementById('joystick-base');
    const joystickKnob = document.getElementById('joystick-knob');

    let joyPointerId = null;
    let joyOrigin = { x: 0, y: 0 };
    let joyMoved = false;
    let pinchDistStart = null;
    let pinchZoomStart = state.zoomLevel;

    function setZoom(val) {
      state.zoomLevel = Math.max(0.55, Math.min(2.15, val));
      document.getElementById('zoom-slider').value = state.zoomLevel.toFixed(2);
      document.getElementById('zoom-label').textContent = state.zoomLevel.toFixed(2) + 'x';
    }

    function triggerOverworldAttack() {
      if (state.mode !== 'EXPLORE' || state.isOverworldAttacking || state.isTransitioningToBattle || telaAberta())
        return;
      state.isOverworldAttacking = true;

      som.tocar('corte');
      golpear(player, { aoPassar: () => {
        const forward = new THREE.Vector3(Math.sin(state.playerAngle), 0, Math.cos(state.playerAngle));
        for (const en of enemies) {
          if (en.defeated || relogio.agora() < en.cooldownUntil) continue;
          const toEn = en.mesh.position.clone().sub(state.playerPos);
          toEn.y = 0;
          const d = toEn.length();
          const alcanca = alcancaDaqui(en);
          if (alcanca && d <= 2.9 && toEn.normalize().dot(forward) >= 0) {
            battleSystem.triggerEncounterTransition(en, 'PLAYER');
            break;
          }
        }
      } }).then(async () => {
        state.isOverworldAttacking = false;
        const corte = player.userData.corte;
        await relogio.esperar(ESPADA.guardaMs);
        if (corte === player.userData.corte) empunhar(player, false); // atacou de novo: a arma continua na mão
      });
    }

    joystickZone.addEventListener(
      'touchstart',
      (e) => {
        if (state.mode !== 'EXPLORE' || telaAberta()) return;
        if (e.touches.length === 2) {
          pinchDistStart = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          pinchZoomStart = state.zoomLevel;
          joystickBase.style.display = 'none';
          state.moveInput.set(0, 0);
          return;
        }
        if (e.touches.length === 1) {
          const t = e.touches[0];
          joyPointerId = t.identifier;
          joyOrigin = { x: t.clientX, y: t.clientY };
          joyMoved = false;
          joystickBase.style.left = `${t.clientX}px`;
          joystickBase.style.top = `${t.clientY}px`;
          joystickBase.style.display = 'block';
          joystickKnob.style.transform = 'translate(-50%, -50%)';
        }
      },
      { passive: false }
    );

    joystickZone.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 2 && pinchDistStart !== null) {
          e.preventDefault();
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          setZoom(pinchZoomStart * (pinchDistStart / Math.max(20, d)));
          return;
        }
        if (e.touches.length === 1 && joyPointerId !== null) {
          const t = e.touches[0];
          const dx = t.clientX - joyOrigin.x;
          const dy = t.clientY - joyOrigin.y;
          const maxR = 46;
          const dist = Math.hypot(dx, dy);
          if (dist > 8) joyMoved = true;
          const clamped = Math.min(maxR, dist);
          const angle = Math.atan2(dy, dx);
          joystickKnob.style.transform = `translate(calc(-50% + ${Math.cos(angle) * clamped}px), calc(-50% + ${Math.sin(angle) * clamped}px))`;
          state.moveInput.set((Math.cos(angle) * clamped) / maxR, (Math.sin(angle) * clamped) / maxR);
        }
      },
      { passive: false }
    );

    joystickZone.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) pinchDistStart = null;
      if (e.touches.length === 0) {
        if (!joyMoved && joyPointerId !== null) triggerOverworldAttack();
        joyPointerId = null;
        joystickBase.style.display = 'none';
        state.moveInput.set(0, 0);
      }
    });

    // Ligação ou gesto do sistema cancela o toque: sem isto o herói andaria sozinho
    joystickZone.addEventListener('touchcancel', () => {
      pinchDistStart = null;
      joyPointerId = null;
      joystickBase.style.display = 'none';
      state.moveInput.set(0, 0);
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (state.mode !== 'EXPLORE') return;
        setZoom(state.zoomLevel + e.deltaY * 0.0012);
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (state.mode === 'BATTLE' && battleSystem.ataque && !e.repeat && (k === 'f' || e.code === 'Space')) {
        e.preventDefault();
        battleSystem.tocarAtaque(relogio.converter(e.timeStamp));
        return;
      }
      if (state.mode === 'BATTLE' && battleSystem.golpe && !e.repeat) {
        if (k === 'f' || e.code === 'Space') {
          e.preventDefault();
          battleSystem.triggerReactionInput('parry', relogio.converter(e.timeStamp));
          return;
        }
        if (k === 'shift' || k === 'd') {
          e.preventDefault();
          battleSystem.triggerReactionInput('esquiva', relogio.converter(e.timeStamp));
          return;
        }
      }
      if (k === 'w' || e.key === 'ArrowUp') state.keys.w = true;
      if (k === 's' || e.key === 'ArrowDown') state.keys.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') state.keys.a = true;
      if (k === 'd' || e.key === 'ArrowRight') state.keys.d = true;
      if (e.code === 'Space') triggerOverworldAttack();
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') state.keys.w = false;
      if (k === 's' || e.key === 'ArrowDown') state.keys.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') state.keys.a = false;
      if (k === 'd' || e.key === 'ArrowRight') state.keys.d = false;
    });

    // ============================================================
    // 11. PAINEL DE CONTROLES, EXPORTAÇÃO (.HTML / .OBJ) E MAPA
    // ============================================================
    const controlsPanel = document.getElementById('controls-panel');
    const btnConfig = porId('btn-toggle-controls');
    function abrirBarra(sim) {
      controlsPanel.classList.toggle('open', sim);
      btnConfig.setAttribute('aria-expanded', String(sim));
    }
    // Tocar no jogo recolhe a barra
    porId('joystick-zone').addEventListener('pointerdown', () => abrirBarra(false));
    // Tocar no botão abre; tocar de novo fecha. Puxar para cima abre; para baixo, fecha
    let inicioY = null;
    let puxou = false; // o arraste termina com um clique, que não deve valer de novo
    btnConfig.addEventListener('pointerdown', (e) => {
      inicioY = e.clientY;
      puxou = false;
      btnConfig.setPointerCapture(e.pointerId);
    });
    btnConfig.addEventListener('pointermove', (e) => {
      if (inicioY === null || Math.abs(e.clientY - inicioY) < 14) return;
      abrirBarra(e.clientY < inicioY);
      puxou = true;
      inicioY = null;
    });
    btnConfig.addEventListener('click', () => {
      if (!puxou) abrirBarra(!controlsPanel.classList.contains('open'));
      puxou = false;
    });

    document.getElementById('zoom-slider').addEventListener('input', (e) => {
      setZoom(parseFloat(e.target.value));
    });
    document.getElementById('curve-slider').addEventListener('input', (e) => {
      state.curveStrength = parseFloat(e.target.value);
      document.getElementById('curve-label').textContent = state.curveStrength.toFixed(4);
      if (state.mode === 'EXPLORE') rollingLogUniforms.uCurve.value = state.curveStrength;
    });

    document.getElementById('btn-export-obj').addEventListener('click', () => {
      let obj = '# Exported Hero Low-Poly\n';
      let vOffset = 1;
      player.updateMatrixWorld(true);
      player.traverse((m) => {
        const naMao = m.name === 'SlashArc' || m.parent.name === 'SlashPivot'; // vai com a arma guardada
        if (!m.isMesh || !m.geometry || naMao) return;
        const pos = m.geometry.attributes.position;
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
          obj += `v ${v.x.toFixed(4)} ${v.y.toFixed(4)} ${v.z.toFixed(4)}\n`;
        }
        if (m.geometry.index) {
          const idx = m.geometry.index;
          for (let i = 0; i < idx.count; i += 3) {
            obj += `f ${idx.getX(i) + vOffset} ${idx.getX(i + 1) + vOffset} ${idx.getX(i + 2) + vOffset}\n`;
          }
        } else {
          for (let i = 0; i < pos.count; i += 3) {
            obj += `f ${i + vOffset} ${i + 1 + vOffset} ${i + 2 + vOffset}\n`;
          }
        }
        vOffset += pos.count;
      });
      const blob = new Blob([obj], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'hero_lowpoly.obj';
      a.click();
    });

    const worldMapModal = document.getElementById('world-map-modal');
    const minimapCanvas = document.getElementById('minimap-canvas');
    const minimapCtx = minimapCanvas.getContext('2d');
    const worldmapCanvas = document.getElementById('worldmap-canvas');
    const worldmapCtx = worldmapCanvas.getContext('2d');

    // vista: pedaço quadrado do mundo mostrado no mapa, com o canto e o lado em unidades do mundo
    const ILHA_TODA = { x: -HALF_WORLD, z: -HALF_WORLD, lado: WORLD_SIZE };
    const PX_MINIMAPA = 2; // cada bloco vira um quadrado de 2 × 2 no minimapa
    const LADO_MINIMAPA = (minimapCanvas.width / PX_MINIMAPA) * CELULA;

    // Mapa em baixa resolução, com um pixel para cada quadrado de blocos
    function desenharReduzido(blocos) {
      const { lado, cores } = mapaReduzido(blocos);
      const tela = document.createElement('canvas');
      tela.width = tela.height = lado;
      const ctx = tela.getContext('2d');
      cores.forEach((cor, i) => {
        ctx.fillStyle = `rgb(${cor.map(Math.round).join()})`;
        ctx.fillRect(i % lado, Math.floor(i / lado), 1, 1);
      });
      return tela;
    }
    const mapaPerto = desenharReduzido(1);
    const mapaLonge = desenharReduzido(2);

    function drawTerrainOnMap(ctx, size, vista, mapa) {
      const escala = size / vista.lado;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#0a3a9c'; // mar aberto, fora da ilha
      ctx.fillRect(0, 0, size, size);
      const inicioX = Math.round((-HALF_WORLD - vista.x) * escala);
      const inicioZ = Math.round((-HALF_WORLD - vista.z) * escala);
      ctx.drawImage(mapa, inicioX, inicioZ, Math.round(WORLD_SIZE * escala), Math.round(WORLD_SIZE * escala));
      if (state.teste) return;
      // Fora do modo de testes, cobre a sala com um trecho igual de mar, do canto sudoeste
      const px = mapa.width / GRADE;
      const lado = SALA.planta.length;
      const naTela = CELULA * escala;
      ctx.drawImage(mapa, 2 * px, SALA.cz * px, lado * px, lado * px,
        inicioX + SALA.cx * naTela, inicioZ + SALA.cz * naTela, lado * naTela, lado * naTela);
    }

    function drawFogueirasOnMap(ctx, size, vista) {
      const lado = Math.round(size * 0.05);
      for (const p of PONTOS_DE_DESCANSO) {
        const x = Math.round(((p.x - vista.x) / vista.lado) * size - lado / 2);
        const y = Math.round(((p.z - vista.z) / vista.lado) * size - lado / 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 1, y - 1, lado + 2, lado + 2);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(x, y, lado, lado);
      }
    }

    // No mapa grande, o nome de cada cidade e vila, logo abaixo dela
    function drawNomesOnMap(ctx, size, vista) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.012;
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#ffffff';
      const prontas = missoesProntas();
      const estrelas = new Set(Object.keys(state.missoes.ativas).filter((id) => !prontas.includes(id)).flatMap((id) => missao(id).mapa));
      for (const l of LUGARES) {
        if (!ehHabitado(l)) {
          // Só mostra o que é depois de visitar
          const visto = state.achados.includes(l.id);
          const [x, z] = pontoDaPlanta(l, (l.planta[0].length - 1) / 2, (l.planta.length - 1) / 2);
          ctx.font = `bold ${Math.round(size * (visto ? 0.05 : 0.045))}px sans-serif`;
          ctx.textBaseline = 'middle';
          const [px, py] = [((x - vista.x) / vista.lado) * size, ((z - vista.z) / vista.lado) * size];
          if (!visto) ctx.strokeText('?', px, py);
          ctx.fillText(visto ? l.icone : '?', px, py);
          if (estrelas.has(l.id)) ctx.fillText('⭐', px, py - size * 0.05);
          ctx.textBaseline = 'top';
        }
        if (!l.nome || !ehHabitado(l)) continue;
        const [x, z] = pontoDaPlanta(l, (l.planta[0].length - 1) / 2, l.planta.length);
        const [px, py] = [((x - vista.x) / vista.lado) * size, ((z - vista.z) / vista.lado) * size];
        ctx.font = `bold ${Math.round(size * (l.tipo === 'cidade' ? 0.04 : 0.034))}px sans-serif`;
        ctx.strokeText(l.nome, px, py);
        ctx.fillText(l.nome, px, py);
      }
    }

    function drawPlayerArrowOnMap(ctx, size, vista) {
      // Lá dentro, o mapa da ilha mostra a porta por onde o grupo entrou
      const { x, z } = interiorAtual && vista === ILHA_TODA ? interiorAtual.porta : state.playerPos;
      const px = ((x - vista.x) / vista.lado) * size;
      const py = ((z - vista.z) / vista.lado) * size;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.atan2(Math.sin(state.playerAngle), -Math.cos(state.playerAngle)));
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.045);
      ctx.lineTo(size * 0.032, size * 0.038);
      ctx.lineTo(0, size * 0.02);
      ctx.lineTo(-size * 0.032, size * 0.038);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // O minimapa do lado de dentro: chão, móveis e saída
    function drawInteriorOnMap(ctx, size, vista) {
      const { planta, cx, cz } = interiorAtual;
      const px = size / (vista.lado / CELULA);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, size, size);
      planta.forEach((linha, j) => [...linha].forEach((letra, i) => {
        if (letra === '#') return;
        ctx.fillStyle = letra === 'e' ? '#fde047' : celulaEm(cx + i, cz + j).walkable ? '#94a3b8' : letra === 'l' ? '#f97316' : letra === 'w' ? '#38bdf8' : '#475569';
        ctx.fillRect(((cx + i) * CELULA - HALF_WORLD - vista.x) / CELULA * px, ((cz + j) * CELULA - HALF_WORLD - vista.z) / CELULA * px, px + 0.5, px + 0.5);
      }));
    }

    function drawMap(ctx, size, vista, mapa) {
      if (interiorAtual && vista !== ILHA_TODA) {
        drawInteriorOnMap(ctx, size, vista);
        drawPlayerArrowOnMap(ctx, size, vista);
        return;
      }
      drawTerrainOnMap(ctx, size, vista, mapa);
      drawFogueirasOnMap(ctx, size, vista);
      if (vista === ILHA_TODA) drawNomesOnMap(ctx, size, vista);
      drawPlayerArrowOnMap(ctx, size, vista);
    }

    // O minimapa muda devagar: só é refeito quando o grupo andou ou virou, e no máximo 8 vezes por segundo
    let ultimoMapa = '';
    let quandoMapa = 0;
    function renderMaps() {
      const pose = [state.playerPos.x.toFixed(1), state.playerPos.z.toFixed(1), state.playerAngle.toFixed(1), state.worldMapOpen, !!state.teste].join();
      if (pose === ultimoMapa || (elapsedTotal - quandoMapa < 0.125 && elapsedTotal > quandoMapa)) return;
      ultimoMapa = pose;
      quandoMapa = elapsedTotal;
      // Anda de bloco em bloco, para os quadrados ficarem sempre inteiros
      const canto = (v) => Math.round((v - LADO_MINIMAPA / 2 + HALF_WORLD) / CELULA) * CELULA - HALF_WORLD;
      let vista = { x: canto(state.playerPos.x), z: canto(state.playerPos.z), lado: LADO_MINIMAPA };
      if (interiorAtual) {
        // O recinto inteiro, no meio do quadro
        const { planta, cx, cz } = interiorAtual;
        const lado = Math.max(planta.length, planta[0].length) + 2;
        const de = (inicio, tamanho) => (inicio - (lado - tamanho) / 2) * CELULA - HALF_WORLD;
        vista = { x: de(cx, planta[0].length), z: de(cz, planta.length), lado: lado * CELULA };
      }
      drawMap(minimapCtx, minimapCanvas.width, vista, mapaPerto);
      if (state.worldMapOpen) drawMap(worldmapCtx, worldmapCanvas.width, ILHA_TODA, mapaLonge);
    }

    function openWorldMap() {
      state.worldMapOpen = true;
      worldMapModal.classList.add('open');
      ultimoMapa = '';
      quandoMapa = 0;
      renderMaps();
    }

    document.getElementById('minimap-wrapper').addEventListener('click', openWorldMap);
    document.getElementById('btn-close-map').addEventListener('click', () => {
      state.worldMapOpen = false;
      worldMapModal.classList.remove('open');
    });

    // Quem não aparece sai da cena, para o motor nem calcular a posição dele
    function mostrarNoMundo(mesh, sim) {
      mesh.visible = sim;
      if (sim && !mesh.parent) overworldGroup.add(mesh);
      else if (!sim && mesh.parent) overworldGroup.remove(mesh);
    }

    // Só mexe na página quando o texto muda
    const escritos = {};
    function escrever(id, texto) {
      if (escritos[id] === texto) return;
      escritos[id] = texto;
      document.getElementById(id).textContent = texto;
    }

    function medir(id, largura) {
      if (escritos[id] === largura) return;
      escritos[id] = largura;
      document.getElementById(id).style.width = largura;
    }

    // A vida de cada um em miniatura no botão da mochila
    function montarFichas() {
      for (const id of Object.keys(escritos)) delete escritos[id];
      porId('vida-na-aba').innerHTML = party.map(({ id }) => `<span class="medida hp"><i id="aba-${id}"></i></span>`).join('');
    }

    function updateExploreHud() {
      for (const m of party) medir(`aba-${m.id}`, `${(m.hp / m.maxHp) * 100}%`);
      btnDescansar.classList.toggle('active', fogueiraPerto() !== null);
      const morador = moradorPerto();
      const bau = bauPerto();
      btnConversar.classList.toggle('active', morador !== null || bau !== null);
      if (bau) escrever('btn-conversar', '📦 Abrir baú');
      else if (morador) escrever('btn-conversar', `💬 Falar com ${nomeDoMorador(morador)}`);
    }

    // ============================================================
    // 12. LOOP PRINCIPAL
    // ============================================================
    let elapsedTotal = 0;
    let vezDaSombra = false;
    let cicloDePasso = 0;
    let recuoDoTitulo = 1;
    const passoJogador = criarPasso();
    const passos = seguidores.map(() => criarPasso());
    const alcancaDaqui = (en) => en.dentro === interiorAtual && (interiorAtual ? caminhoLivre : mesmoAlcance)(state.playerPos.x, state.playerPos.z, en.baseX, en.baseZ);
    let forcaDaVitrine = 0; // 0: câmera do jogo; 1: câmera perto de quem está no painel
    const alvoDaVitrine = new THREE.Vector3();
    const [camPos, camOlhar, vitPos, vitOlhar] = [0, 1, 2, 3].map(() => new THREE.Vector3());
    let alturaCamera = 0;
    let inclinacaoCamera = baseCameraOffset.y / baseCameraOffset.z;

    function animate(now) {
      requestAnimationFrame(animate);
      try {
        const dt = relogio.avancar(now) / 1000;
        atualizarAnimacoes();
        som.atualizar();
        atualizarDebug(now);
        if (dt === 0) {
          renderer.render(scene, camera);
          return;
        }
        elapsedTotal += dt;
        vezDaSombra = !vezDaSombra;
        renderer.shadowMap.needsUpdate = vezDaSombra;

        if (state.mode !== 'TITULO') state.tempo += dt;

        if (state.mode !== 'BATTLE') {
          const noTitulo = state.mode === 'TITULO';
          let mx = state.moveInput.x;
          let my = state.moveInput.y;
          if (state.keys.a) mx -= 1;
          if (state.keys.d) mx += 1;
          if (state.keys.w) my -= 1;
          if (state.keys.s) my += 1;

          const inputLen = Math.hypot(mx, my);
          const curInfo = getTerrainInfoAt(state.playerPos.x, state.playerPos.z);
          const podeAndar = !noTitulo && !state.isTransitioningToBattle && !telaAberta();
          const andando = inputLen > 0.08 && podeAndar;
          const rapidez = andando ? (MOVIMENTO.velocidade * (curInfo.type === 'river' ? MOVIMENTO.noRio : 1)) / Math.max(1, inputLen) : 0;
          acelerar(state.vel, andando ? mx * rapidez : 0, andando ? my * rapidez : 0, dt);

          if (podeAndar) {
            const nextX = state.playerPos.x + state.vel.x * dt;
            const nextZ = state.playerPos.z + state.vel.z * dt;
            if (podePassar(state.playerPos.x, state.playerPos.z, nextX, state.playerPos.z)) state.playerPos.x = nextX;
            else state.vel.x = 0;
            if (podePassar(state.playerPos.x, state.playerPos.z, state.playerPos.x, nextZ)) state.playerPos.z = nextZ;
            else state.vel.z = 0;
            const porta = portaAtravessada(my);
            if (porta) atravessar(porta);
            visitar(curInfo.lugar);
          }
          const dentro = getTerrainInfoAt(state.playerPos.x, state.playerPos.z).dentro ?? null;
          if (dentro !== interiorAtual) trocarInterior(dentro);
          if (andando) state.rumo = girar(state.rumo, Math.atan2(mx, my), dt);

          // Perto de um inimigo, o Herói anda para onde quiser sem parar de olhar para ele
          state.alvo = escolherAlvo(enemies, state.playerPos.x, state.playerPos.z, state.alvo, (en) =>
            !noTitulo && !en.defeated && relogio.agora() >= en.cooldownUntil && alcancaDaqui(en));
          const provando = state.painel?.tipo === 'pessoa'; // no provador, o grupo fica lado a lado, de frente
          const olhar = provando ? Math.sin(elapsedTotal * 0.7) * 0.7 - 0.25 : state.alvo
            ? Math.atan2(state.alvo.baseX - state.playerPos.x, state.alvo.baseZ - state.playerPos.z)
            : state.rumo;
          state.playerAngle = girar(state.playerAngle, olhar, dt);
          player.rotation.y = state.playerAngle;
          mira.visible = !!state.alvo;
          if (state.alvo) {
            mira.position.set(state.alvo.baseX, state.alvo.passo.y + 0.08, state.alvo.baseZ);
            mira.rotation.y = elapsedTotal * 2;
          }

          const alturaJogador = acompanharChao(passoJogador, alturaDoChao(state.playerPos.x, state.playerPos.z), dt);
          player.position.set(state.playerPos.x, alturaJogador, state.playerPos.z);
          const velocidade = Math.hypot(state.vel.x, state.vel.z);
          cicloDePasso += velocidade * dt * 1.35;
          animarAndar(player, cicloDePasso, Math.min(1, velocidade / MOVIMENTO.velocidade));

          // Fila atrás do Herói, na direção em que ele vai
          for (let i = 0; i < party.length - 1; i++) {
            const seguidor = seguidores[i];
            const { x: antesX, z: antesZ } = seguidor.position;
            const followLerp = 1 - Math.exp((-11 + i * 3) * dt);
            const longe = 1.55 * (i + 1);
            const paraX = provando ? state.playerPos.x + (i ? -2.6 : 2.6) : state.playerPos.x - Math.sin(state.rumo) * longe;
            const paraZ = provando ? state.playerPos.z : state.playerPos.z - Math.cos(state.rumo) * longe;
            seguidor.position.x += (paraX - antesX) * followLerp;
            seguidor.position.z += (paraZ - antesZ) * followLerp;
            // Cortando caminho, pode passar por cima da água: não afunda até o leito do mar
            const chao = Math.max(-ALTURA_NIVEL, alturaDoChao(seguidor.position.x, seguidor.position.z));
            seguidor.position.y = acompanharChao(passos[i], chao, dt);
            seguidor.rotation.y = girar(seguidor.rotation.y, olhar, dt);
            const rapidezDele = Math.hypot(seguidor.position.x - antesX, seguidor.position.z - antesZ) / dt;
            animarAndar(seguidor, cicloDePasso + 1.2 * (i + 1), Math.min(1, rapidezDele / MOVIMENTO.velocidade));
          }

          rollingLogUniforms.uPlayerPos.value.copy(state.playerPos);
          rollingLogUniforms.uAlturaDoGrupo.value = passoJogador.y;
          mudarAtmosfera(ambienteAqui(), dt, hemiLight);

          // Na tela inicial a câmera fica perto e balança devagar; ao começar, recua até o zoom do jogador
          const zoomPedido = noTitulo ? 0.95 : state.zoomLevel + state.battleTransitionZoomOffset;
          recuoDoTitulo += ((noTitulo ? 1 : 0) - recuoDoTitulo) * (1 - Math.exp(-3 * dt));
          const effZoom = Math.max(0.55, noTitulo ? zoomPedido : zoomPedido + (0.95 - zoomPedido) * recuoDoTitulo);
          // A câmera sobe devagar, sem copiar cada pulinho
          alturaCamera += (passoJogador.alvo - alturaCamera) * (1 - Math.exp(-6 * dt));
          // e fica mais de cima quando um bloco na frente esconderia o grupo
          const inclinacao = Math.max(
            baseCameraOffset.y / baseCameraOffset.z,
            inclinacaoParaVer(state.playerPos.x, state.playerPos.z, state.curveStrength)
          );
          inclinacaoCamera += (inclinacao - inclinacaoCamera) * (1 - Math.exp(-3 * dt));
          camPos.set(
            state.playerPos.x + Math.sin(elapsedTotal * 0.3) * 3 * recuoDoTitulo,
            alturaCamera + inclinacaoCamera * baseCameraOffset.z * effZoom,
            state.playerPos.z + baseCameraOffset.z * effZoom
          );
          camOlhar.set(state.playerPos.x, alturaCamera + 1.0, state.playerPos.z);
          // Painel aberto: a câmera chega perto e deixa a pessoa na parte livre da tela
          const foco = focoDoPainel();
          // Falando com alguém, o grupo sai da frente
          const naFrente = !foco || provando;
          player.visible = naFrente;
          for (const g of seguidores) g.visible = naFrente;
          forcaDaVitrine += ((foco ? 1 : 0) - forcaDaVitrine) * (1 - Math.exp(-9 * dt));
          if (forcaDaVitrine > 0.002) {
            if (foco) alvoDaVitrine.lerp(foco.position, forcaDaVitrine < 0.05 ? 1 : 1 - Math.exp(-12 * dt));
            const deitado = camera.aspect > 1;
            const { x, y, z } = alvoDaVitrine;
            const lado = deitado ? 2.7 : 0;
            const desce = deitado ? 0.95 : -0.75;
            vitPos.set(x + lado, y + desce + (deitado ? 0.9 : 2.1), z + (deitado ? 5.4 : 6.2));
            vitOlhar.set(x + lado, y + desce, z);
            camPos.lerp(vitPos, forcaDaVitrine);
            camOlhar.lerp(vitOlhar, forcaDaVitrine);
          }
          camera.position.copy(camPos);
          camera.lookAt(camOlhar);
          camera.rotation.z = 0;

          sunLight.position.set(state.playerPos.x + 16, alturaCamera + 26, state.playerPos.z + 14);
          sunLight.target.position.set(state.playerPos.x, alturaCamera, state.playerPos.z);
          mirar(camera);
          if (recorte.atualizar(camera, state.playerPos, state.curveStrength)) {
            terreno.recortar(recorte);
            decoracao.recortar(recorte, state.playerPos.x, state.playerPos.z);
            construcoes.recortar(recorte, state.playerPos.x, state.playerPos.z);
          }

          for (const f of fogueiras) {
            detalheSoPerto(f.mesh);
            mostrarNoMundo(f.mesh, apareceNaTela(f.mesh.position.x, f.mesh.position.y + 1, f.mesh.position.z, 4));
            f.chama.scale.y = 1 + Math.sin(elapsedTotal * 9) * 0.12;
            f.chama.rotation.y = elapsedTotal * 1.5;
          }

          for (const b of baus) mostrarNoMundo(b.mesh, b.dentro === interiorAtual && apareceNaTela(b.x, b.mesh.position.y + 0.5, b.z, 1.3));

          for (const n of moradores) {
            mostrarNoMundo(n.mesh, n.aqui && n.dentro === interiorAtual && apareceNaTela(n.x, n.mesh.position.y + 1, n.z, 1.6));
            if (n.marca) {
              const qual = n.mesh.visible && !state.painel && !state.teste ? marcaDe(n.dono) : null;
              mostrarNoMundo(n.marca, qual !== null);
              if (qual) {
                n.marca.userData.pintar(qual);
                n.marca.position.set(n.x, n.mesh.position.y + 2.7 + Math.sin(elapsedTotal * 3) * 0.12, n.z);
                n.marca.rotation.y = elapsedTotal * 2;
              }
            }
            if (n.aqui) n.mesh.scale.y = 1 + Math.sin(elapsedTotal * 2.4 + n.x) * 0.018; // respira
          }

          for (const en of enemies) {
            if (en.defeated) {
              if (en.mesh.parent) mostrarNoMundo(en.mesh, false);
              continue;
            }
            // Em outro recinto, ou longe demais para aparecer ou perseguir
            if (en.dentro !== interiorAtual || Math.abs(en.baseX - state.playerPos.x) > 170 || Math.abs(en.baseZ - state.playerPos.z) > 170) {
              if (en.mesh.parent) mostrarNoMundo(en.mesh, false);
              continue;
            }
            const ind = en.mesh.children[1];
            if (en.mesh.visible) animarMob(en.mesh, en.template, elapsedTotal + en.phase);
            if (ind) {
              ind.rotation.y += dt * 2.5;
              ind.position.y = alturaDoMob(en.template) + 0.55 + Math.sin(elapsedTotal * 3 + en.phase) * 0.12;
            }

            const dispX = en.baseX;
            const dispZ = en.baseZ;
            const dx = state.playerPos.x - dispX;
            const dz = state.playerPos.z - dispZ;
            const dist = Math.hypot(dx, dz);

            if (relogio.agora() >= en.cooldownUntil && podeAndar) {
              if (dist < 7.5 && dist > 0.1 && !en.daSala && (!interiorAtual || alcancaDaqui(en))) {
                const nx = dx / dist;
                const nz = dz / dist;
                const tx = en.baseX + nx * 2.35 * dt;
                const tz = en.baseZ + nz * 2.35 * dt;
                // Nenhum entra nas cidades, nas vilas nem nos sítios
                if (podePassar(en.baseX, en.baseZ, tx, tz) && !(getTerrainInfoAt(tx, tz).lugar && ehHabitado(getTerrainInfoAt(tx, tz).lugar))) {
                  en.baseX = tx;
                  en.baseZ = tz;
                }
                en.mesh.rotation.y = Math.atan2(nx, nz);
              }
              if (dist < 1.25 && mesmoAlcance(state.playerPos.x, state.playerPos.z, en.baseX, en.baseZ)) {
                battleSystem.triggerEncounterTransition(en, 'ENEMY');
              }
            }

            en.mesh.position.set(
              en.baseX,
              acompanharChao(en.passo, alturaDoChao(en.baseX, en.baseZ), dt),
              en.baseZ
            );
            detalheSoPerto(en.mesh);
            mostrarNoMundo(en.mesh, apareceNaTela(en.mesh.position.x, en.mesh.position.y + 1, en.mesh.position.z, 1.9));
          }

          updateExploreHud();
          if (state.teste) atualizarFichaDeTeste();
          renderMaps();
        } else {
          // Parada atrás do grupo. Só se mexe na entrada da batalha e ao virar o celular
          camera.position.lerp(cameraBatalha().pos, 1 - Math.exp(-10.5 * dt));
          camera.lookAt(cameraBatalha().lookAt);

          for (const en of battleSystem.activeEnemies) {
            if (en.hp <= 0) {
              en.hpEl.style.display = 'none';
              continue;
            }
            animarMob(en.mesh, en.template, elapsedTotal);
            const proj = new THREE.Vector3(en.mesh.position.x, alturaDoMob(en.template) + 0.9, 200 + en.mesh.position.z).project(camera);
            if (proj.z < 1) {
              en.hpEl.style.display = 'block';
              // Sem sair pela borda da tela
              const meia = en.hpEl.offsetWidth / 2 + 4;
              const x = (proj.x * 0.5 + 0.5) * window.innerWidth;
              en.hpEl.style.left = `${Math.max(meia, Math.min(window.innerWidth - meia, x))}px`;
              en.hpEl.style.top = `${(-proj.y * 0.5 + 0.5) * window.innerHeight}px`;
              en.hpEl.querySelector('.hp-fill').style.width = `${Math.max(0, (en.hp / en.maxHp) * 100)}%`;
            } else {
              en.hpEl.style.display = 'none';
            }
          }
        }

        renderer.render(scene, camera);
      } catch (loopErr) {
        showError(loopErr);
      }
    }

    // ============================================================
    // 13. SALVAMENTO E TELA INICIAL
    // ============================================================
    const armazem = criarArmazem(() => window.localStorage);
    const doMundo = enemies.filter((e) => !e.daSala);

    // Salva sozinho depois de batalha, descanso, compra e item usado, e ao sair do jogo. Nunca no modo de testes.
    function salvar() {
      if (!state.espaco || state.teste || state.mode !== 'EXPLORE' || state.isTransitioningToBattle) return;
      const { x, z } = state.playerPos;
      const foi = armazem.gravar(state.espaco, empacotar({
        grupo: party,
        reserva: state.reserva,
        descobertas: state.descobertas,
        achados: state.achados,
        missoes: state.missoes,
        ouro: state.ouro,
        vencidos: doMundo.map((e) => e.defeated),
        descanso: state.ultimoDescanso.id,
        posicao: [x, z, state.playerAngle],
        tempo: state.tempo,
        quando: Date.now(),
        bioma: getTerrainInfoAt(x, z).biome
      }));
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      porId('salvo').textContent = foi ? `💾 Espaço ${state.espaco}, salvo às ${hora}` : '⚠️ Não deu para salvar neste aparelho';
    }

    // Coloca um jogo em cena. dados: salvamento, ou null para jogo novo
    function aplicarJogo(dados) {
      party.splice(0, party.length, ...(dados ? dados.grupo.map(recalcular) : GRUPO_INICIAL.map((id) => criarMembro(id))));
      state.reserva = dados ? dados.reserva.map(recalcular) : [];
      state.descobertas = { ...dados?.descobertas };
      state.achados = [...(dados?.achados ?? [])];
      state.missoes = limparMissoes(dados?.missoes);
      jaAvisadas = missoesProntas();
      mostrarTampas();
      montarGrupo();
      state.ouro = dados?.ouro ?? 0;
      state.tempo = dados?.tempo ?? 0;
      const vencidos = new Set(dados?.vencidos);
      doMundo.forEach((e, i) => { e.defeated = vencidos.has(i); });
      for (const e of enemies) Object.assign(e, { baseX: e.origemX, baseZ: e.origemZ, cooldownUntil: 0 });
      state.ultimoDescanso = PONTOS_DE_DESCANSO.find((p) => p.id === dados?.descanso) ?? PONTOS_DE_DESCANSO[0];
      state.alvo = null;
      const [x, z, angulo] = dados ? dados.posicao ?? [] : [0, 0, 0];
      if (x !== undefined && acessivel(x, z)) levarGrupo(x, z, angulo);
      else acordarNoDescanso();
      ultimoMapa = '';
    }

    const tempoDeJogo = (s) => (s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`);
    let apagando = null; // espaço que espera a confirmação para apagar
    function mostrarEspacos() {
      porId('espacos').innerHTML = ESPACOS.map((n) => {
        const { situacao, dados } = armazem.ler(n);
        if (apagando === n) {
          return `<div class="espaco"><p>Apagar o espaço ${n} para sempre?</p><button data-acao="apagar" data-n="${n}" class="perigo">Apagar</button><button data-acao="desistir" data-n="${n}">Não</button></div>`;
        }
        if (situacao === 'vazio') return `<div class="espaco"><button class="jogar" data-acao="jogar" data-n="${n}"><b>Novo jogo</b><small>Espaço ${n}, vazio</small></button></div>`;
        const apagar = `<button data-acao="perguntar" data-n="${n}" aria-label="Apagar o espaço ${n}">🗑️</button>`;
        if (!dados) return `<div class="espaco"><p>Espaço ${n}: arquivo estragado</p>${apagar}</div>`;
        const lugar = BIOMAS[dados.bioma]?.nome ?? '';
        const nivel = Math.max(...dados.grupo.map((m) => m.level));
        return `<div class="espaco"><button class="jogar" data-acao="jogar" data-n="${n}"><b>Continuar</b><small>Nível ${nivel} • ${dados.ouro} 💰 • ${lugar} • ${tempoDeJogo(dados.tempo)}${situacao === 'copia' ? ' • cópia de segurança' : ''}</small></button>${apagar}</div>`;
      }).join('');
      porId('aviso-salvar').textContent = armazem.funciona ? '' : 'Este navegador não deixa salvar: o progresso some ao fechar.';
    }

    function abrirTelaInicial() {
      sairDosTestes();
      salvar();
      state.espaco = null;
      state.mode = 'TITULO';
      apagando = null;
      abrirBarra(false);
      aplicarJogo(null);
      mostrarEspacos();
      document.body.classList.add('no-titulo');
    }

    porId('espacos').addEventListener('click', async (e) => {
      const botao = e.target.closest('button');
      if (!botao || state.mode !== 'TITULO' || state.isTransitioningToBattle) return;
      const n = Number(botao.dataset.n);
      const { acao } = botao.dataset;
      if (acao === 'apagar') armazem.apagar(n);
      if (acao !== 'jogar') {
        apagando = acao === 'perguntar' ? n : null;
        mostrarEspacos();
        return;
      }
      state.isTransitioningToBattle = true; // segura outros toques durante a cortina
      await fecharCortina();
      const { dados } = armazem.ler(n);
      aplicarJogo(dados);
      state.espaco = n;
      state.mode = 'EXPLORE';
      document.body.classList.remove('no-titulo');
      state.isTransitioningToBattle = false;
      salvar();
      if (!dados) abrirPainel({ tipo: 'pessoa', id: party[0].id, aba: 'aparencia', novo: true });
      await abrirCortina();
    });
    porId('btn-tela-inicial').addEventListener('click', async () => {
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle) return;
      await fecharCortina();
      if (state.mode === 'EXPLORE' && !state.isTransitioningToBattle) abrirTelaInicial();
      await abrirCortina();
    });
    titulo(porId('logo'), 'jogo');
    porId('versao-titulo').textContent = `v${VERSAO}`;
    aplicarJogo(null);
    mostrarEspacos();
    window.addEventListener('pagehide', salvar);

    // App em segundo plano durante a batalha: pausa e volta com contagem
    const pausa = document.getElementById('pausa');
    const pausaTexto = document.getElementById('pausa-texto');
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        som.suspender();
        salvar();
      }
      if (!document.hidden && !relogio.estaPausado()) som.retomar();
      if (!document.hidden || state.mode !== 'BATTLE') return;
      relogio.pausar();
      pausaTexto.textContent = 'Pausado. Toque para continuar';
      pausa.classList.add('active');
    });
    let contando = false;
    pausa.addEventListener('click', async () => {
      if (contando) return;
      contando = true;
      for (let n = 3; n > 0; n--) {
        pausaTexto.textContent = String(n);
        await new Promise((r) => setTimeout(r, 700));
      }
      contando = false;
      if (document.hidden) return;
      pausa.classList.remove('active');
      relogio.continuar();
      som.retomar();
    });

    // Som: o navegador só libera depois de um toque
    for (const tipo of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
      window.addEventListener(tipo, () => som.liberar(), { passive: true });
    }
    document.addEventListener('click', (e) => {
      if (e.target.closest('button') && e.target.id !== 'btn-descansar') som.tocar('botao');
    });

    // Escolhas de ligar e desligar, lembradas neste aparelho
    function botaoDeEscolha(id, chave, ligado, desligado, aplicar, padrao = true) {
      const botao = document.getElementById(id);
      let valor = padrao;
      try {
        const salvo = localStorage.getItem(chave);
        if (salvo) valor = salvo === 'sim';
      } catch (e) { /* sem armazenamento: vale o padrão */ }
      const mostrar = () => {
        aplicar(valor);
        botao.textContent = valor ? ligado : desligado;
      };
      botao.addEventListener('click', () => {
        valor = !valor;
        try {
          localStorage.setItem(chave, valor ? 'sim' : 'nao');
        } catch (e) { /* sem armazenamento: vale só agora */ }
        mostrar();
      });
      mostrar();
    }
    botaoDeEscolha('btn-musica', 'town-musica', 'Música: ligada', 'Música: desligada', som.ligarMusica);
    botaoDeEscolha('btn-sons', 'town-sons', 'Sons: ligados', 'Sons: desligados', som.ligarSons);

    document.getElementById('versao').textContent = `v${VERSAO}`;

    // Medidor de desempenho, ligado na barra de configurações
    const debugEl = document.getElementById('debug');
    const medidor = criarMedidor();
    let debugAtivo = false;
    botaoDeEscolha('btn-debug', 'town-fps', 'Medidor de FPS: ligado', 'Medidor de FPS: desligado', (sim) => {
      debugAtivo = sim;
      debugEl.style.display = sim ? 'block' : 'none';
    }, false);

    // Resolução: automática (baixa se o jogo ficar lento) ou fixa na mais alta
    let resolucaoAutomatica = true;
    botaoDeEscolha('btn-resolucao', 'town-resolucao', 'Resolução: automática', 'Resolução: alta', (sim) => {
      resolucaoAutomatica = sim;
      usarResolucao(sim ? ajusteDeResolucao.atual() : 2);
    });

    let ultimaLeitura = 0;
    let inicioDoJogo = null;
    let medindo = false;
    function atualizarDebug(now) {
      // O começo é lento por causa do carregamento e estragaria o mínimo
      inicioDoJogo ??= now;
      if (!medindo && now - inicioDoJogo > 4000) {
        medindo = true;
        medidor.zerar();
      }
      medidor.quadro(now);
      if (now - ultimaLeitura < 500) return;
      ultimaLeitura = now;
      const { fps, media, minimo } = medidor.ler();
      if (resolucaoAutomatica && medindo) {
        const nova = ajusteDeResolucao.avaliar(fps, now);
        if (nova) usarResolucao(nova);
      }
      if (!debugAtivo) return;
      const i = renderer.info;
      debugEl.textContent =
        `${fps} FPS\nmínimo ${minimo} • média ${media}\n` +
        `${i.render.calls} desenhos • ${(i.render.triangles / 1000).toFixed(1)} mil tri\n` +
        `resolução ${renderer.getPixelRatio()} • toque ${state.ultimoToque ?? '-'} ms`;
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    requestAnimationFrame(animate);
  } catch (initErr) {
    showError(initErr);
  }
});
