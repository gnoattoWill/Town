import { criarSom } from './audio/som.js';
import { JANELA, avaliarDefesa, calcularToque, esperarDecisao } from './combat/defesa.js';
import { descansar, perderBatalha, recompensa, recuperarMpDoAtaque } from './combat/descanso.js';
import { danoRecebido, ganharXp } from './combat/regras.js';
import { criarRelogio } from './core/relogio.js';
import { DISTANCIA_SEGURA, MP_ATAQUE_BASICO, PONTOS_DE_DESCANSO, RAIO_DESCANSO } from './data/descanso.js';
import { SLIMES } from './data/inimigos.js';
import { PARTY_INICIAL } from './data/party.js';
import {
  WORLD_SIZE,
  HALF_WORLD,
  wrapCoord,
  wrapRelativeCoord,
  distanciaNoMundo,
  getTerrainInfoAt,
  createBiomeColor
} from './world/terreno.js';
import { rollingLogUniforms, applyRollingLogShader } from './render/rollingLog.js';
import { ESQUIVA_MS, PARRY_MS, criarFaisca, posarEsquiva, posarParry } from './render/animDefesa.js';
import { buildHeroMesh, buildMageMesh, buildSlimeMesh, buildFogueiraMesh, descartar } from './render/modelos.js';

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
    const CAMERA_MS = 380;

    const state = {
      mode: 'EXPLORE', // EXPLORE | BATTLE
      playerPos: new THREE.Vector3(0, 0, 0),
      playerAngle: 0,
      moveSpeed: 7.4,
      zoomLevel: 2.15, // Padrão: zoom out máximo
      curveStrength: 0.012,
      crystals: 0,
      ultimoDescanso: PONTOS_DE_DESCANSO[0],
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
    scene.background = new THREE.Color(0x93d5f5);
    scene.fog = new THREE.Fog(0x93d5f5, 28, 86);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 220);
    const baseCameraOffset = new THREE.Vector3(0, 7.6, 12.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x65a30d, 0.92);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 0.95);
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
    // 4. FUNÇÕES TOROIDAIS E TERRENO PROCEDURAL QUADRADO (MINECRAFT)
    // ============================================================
    // Gera textura procedural periódica 512x512 em blocos (estilo Minecraft)
    const mapCanvas = document.createElement('canvas');
    mapCanvas.width = 512;
    mapCanvas.height = 512;
    const mapCtx = mapCanvas.getContext('2d');
    const GRID_CELLS = 64;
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

    const groundTex = new THREE.CanvasTexture(mapCanvas);
    groundTex.wrapS = THREE.RepeatWrapping;
    groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.magFilter = THREE.NearestFilter;
    groundTex.minFilter = THREE.NearestFilter;
    groundTex.generateMipmaps = false;
    groundTex.needsUpdate = true;

    // Grade 3x3 de terreno compartilhando a mesma geometria e material (zero bordas vazias)
    const groundGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, 64, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ map: groundTex }));

    for (let gz = -1; gz <= 1; gz++) {
      for (let gx = -1; gx <= 1; gx++) {
        const tile = new THREE.Mesh(groundGeo, groundMat);
        tile.position.set(gx * WORLD_SIZE, 0, gz * WORLD_SIZE);
        tile.receiveShadow = true;
        overworldGroup.add(tile);
      }
    }

    // Decorações 3D: montanhas intransponíveis e árvores com wrap relativo toroidal
    const worldProps = [];
    const mountainMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0x64748b }));
    const snowCapMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    const trunkMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0x78350f }));
    const leafMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0x22c55e }));
    const pineMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0x15803d }));
    const cactusMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0x4d7c0f }));

    for (let z = -70; z <= 70; z += 9) {
      for (let x = -70; x <= 70; x += 9) {
        const jx = x + Math.sin(x * 1.7 + z * 0.9) * 2.0;
        const jz = z + Math.cos(z * 1.3 - x * 0.7) * 2.0;
        if (Math.hypot(jx, jz) < 9.5) continue;
        const info = getTerrainInfoAt(jx, jz);

        if (info.type === 'mountain') {
          const mGroup = new THREE.Group();
          const h = 3.2 + (info.height - 0.54) * 7.5;
          const peak = new THREE.Mesh(new THREE.ConeGeometry(2.6, h, 5), mountainMat);
          peak.position.y = h / 2;
          peak.castShadow = true;
          mGroup.add(peak);

          const cap = new THREE.Mesh(new THREE.ConeGeometry(1.15, h * 0.35, 5), snowCapMat);
          cap.position.y = h * 0.84;
          mGroup.add(cap);

          mGroup.position.set(jx, 0, jz);
          mGroup.userData = { baseX: jx, baseZ: jz };
          overworldGroup.add(mGroup);
          worldProps.push(mGroup);
        } else if (info.type === 'land' && Math.abs(x * 3 + z * 5) % 3 === 0) {
          const prop = new THREE.Group();
          if (info.biome === 'deserto') {
            const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.8, 6), cactusMat);
            c.position.y = 0.9;
            c.castShadow = true;
            prop.add(c);
          } else {
            const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.1, 6), trunkMat);
            t.position.y = 0.55;
            t.castShadow = true;
            prop.add(t);

            const fMat = info.biome === 'floresta' ? pineMat : leafMat;
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.9, 6), fMat);
            c1.position.y = 1.95;
            c1.castShadow = true;
            prop.add(c1);

            const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 6), fMat);
            c2.position.y = 2.95;
            c2.castShadow = true;
            prop.add(c2);
          }
          prop.position.set(jx, 0, jz);
          prop.userData = { baseX: jx, baseZ: jz };
          overworldGroup.add(prop);
          worldProps.push(prop);
        }
      }
    }

    // ============================================================
    // 5. PERSONAGEM PRINCIPAL (Herói <= 256 tri) + MAGA (Party)
    // ============================================================
    const player = buildHeroMesh();
    overworldGroup.add(player);

    const mageFollower = buildMageMesh();
    mageFollower.position.set(0, 0, -1.6);
    overworldGroup.add(mageFollower);

    // ============================================================
    // 6. CRISTAIS COLETÁVEIS (com shader Rolling Log + wrap relativo)
    // ============================================================
    const crystals = [];
    const crystalGeo = new THREE.OctahedronGeometry(0.42, 0);
    const crystalMat = applyRollingLogShader(new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));

    for (let i = 0; i < 18; i++) {
      let cx = 0;
      let cz = 0;
      for (let tries = 0; tries < 20; tries++) {
        const tx = (Math.random() - 0.5) * 120;
        const tz = (Math.random() - 0.5) * 120;
        if (Math.hypot(tx, tz) > 7 && getTerrainInfoAt(tx, tz).walkable) {
          cx = tx;
          cz = tz;
          break;
        }
      }
      const c = new THREE.Mesh(crystalGeo, crystalMat);
      c.position.set(cx, 0.65, cz);
      c.userData = { collected: false, phase: Math.random() * Math.PI * 2, baseX: cx, baseZ: cz };
      overworldGroup.add(c);
      crystals.push(c);
    }

    // Pontos de descanso
    const fogueiras = PONTOS_DE_DESCANSO.map((ponto) => {
      const mesh = buildFogueiraMesh();
      overworldGroup.add(mesh);
      return { ponto, mesh, chama: mesh.getObjectByName('Chama') };
    });
    const longeDasFogueiras = (x, z) =>
      PONTOS_DE_DESCANSO.every((p) => distanciaNoMundo(x, z, p.x, p.z) > DISTANCIA_SEGURA);

    // ============================================================
    // 7. SLIMES COLORIDOS (corpo + olhos + indicador com Rolling Log)
    // ============================================================
    const enemies = [];
    for (let i = 0; i < 12; i++) {
      const tpl = SLIMES[i % SLIMES.length];
      let ex = 12;
      let ez = 0;
      for (let tries = 0; tries < 25; tries++) {
        const tx = (Math.random() - 0.5) * 120;
        const tz = (Math.random() - 0.5) * 120;
        if (Math.hypot(tx, tz) > 10 && longeDasFogueiras(tx, tz) && getTerrainInfoAt(tx, tz).walkable) {
          ex = tx;
          ez = tz;
          break;
        }
      }
      const mesh = buildSlimeMesh(tpl.color, true);
      mesh.position.set(ex, 0, ez);
      overworldGroup.add(mesh);

      enemies.push({
        id: i,
        template: tpl,
        mesh,
        baseX: ex,
        baseZ: ez,
        origemX: ex,
        origemZ: ez,
        defeated: false,
        cooldownUntil: 0,
        phase: Math.random() * Math.PI * 2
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
      ctx.fillStyle = biome === 'deserto' ? '#ecc978' : biome === 'floresta' ? '#257039' : '#5cb852';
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

    const battleHero = buildHeroMesh();
    battleHero.position.set(-4.2, 0, -1.2);
    battleHero.rotation.y = Math.PI / 2;
    battleRoom.add(battleHero);

    const battleMage = buildMageMesh();
    battleMage.position.set(-4.2, 0, 1.2);
    battleMage.rotation.y = Math.PI / 2;
    battleRoom.add(battleMage);

    // ============================================================
    // 9. PARTY E SISTEMA DE BATALHA JRPG (Multi-inimigo + Câmera 2 Fases)
    // ============================================================
    const partyMeshes = { hero: battleHero, mage: battleMage };
    const party = PARTY_INICIAL.map((dados) => ({
      ...dados,
      defending: false,
      mesh: partyMeshes[dados.id],
      homePos: partyMeshes[dados.id].position.clone()
    }));

    const damageLayer = document.getElementById('damage-layer');
    const overheadLayer = document.getElementById('overhead-hp-layer');
    const battleHud = document.getElementById('battle-hud');
    const battleLog = document.getElementById('battle-log');
    const battlePlayerPanel = document.getElementById('battle-player-panel');
    const battleActions = document.getElementById('battle-actions');
    const battleTargets = document.getElementById('battle-targets');
    const battleFlash = document.getElementById('battle-flash');
    const battleTransition = document.getElementById('battle-transition');
    const reactionUi = document.getElementById('reaction-ui');
    const reactionTimingFill = document.getElementById('reaction-timing-fill');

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
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      damageLayer.appendChild(el);
      setTimeout(() => el.remove(), 920);
    }

    function playSlash180Animation(heroMesh, onSweepMid) {
      const pivot = heroMesh.getObjectByName('SlashPivot');
      const arc = heroMesh.getObjectByName('SlashArc');
      if (!pivot) return Promise.resolve();

      return (async () => {
        if (arc) arc.visible = true;
        let midFired = false;
        await animar(520, (t) => {
          pivot.rotation.y = -Math.PI / 2 + Math.PI * t;
          if (!midFired && t >= 0.45) {
            midFired = true;
            if (onSweepMid) onSweepMid();
          }
        });
        await relogio.esperar(260);
        pivot.rotation.y = 0;
        if (arc) arc.visible = false;
      })();
    }

    // Com o celular em pé a tela é estreita: a câmera recua e sobe para caber o grupo inteiro.
    const CAMERA_EM_PE = { pos: new THREE.Vector3(-15, 6.6, 202.2), lookAt: new THREE.Vector3(-0.6, 0.2, 200) };
    const CAMERA_DEITADO = { pos: new THREE.Vector3(-9.5, 3.6, 201.2), lookAt: new THREE.Vector3(1.5, 0.8, 200) };
    const cameraBatalha = () => (camera.aspect < 1 ? CAMERA_EM_PE : CAMERA_DEITADO);

    const battleSystem = {
      phase: 'IDLE', // IDLE | PLAYER_TURN | ANIMATING | ENEMY_TURN
      sourceEnemy: null,
      activeEnemies: [],
      activePartyIdx: 0,
      selectedTargetIdx: 0,
      cameraOverride: null,
      golpe: null, // golpe em andamento: { impacto, inicio, defensor, tentativa, dedo, gestoFeito }

      openReactionWindow(inicio, impacto, defensor) {
        const g = { inicio, impacto, defensor, tentativa: null, dedo: null, pose: null };
        g.gestoFeito = new Promise((resolver) => { g.avisarGesto = resolver; });
        this.golpe = g;
        reactionUi.classList.add('active');
        this.atualizarBarra();
      },

      atualizarBarra() {
        const g = this.golpe;
        if (!g) return;
        const falta = g.impacto - relogio.agora();
        const pct = Math.max(0, Math.min(1, falta / (g.impacto - g.inicio)));
        reactionTimingFill.style.transform = `scaleX(${pct})`;
        reactionUi.classList.toggle('na-janela', !g.tentativa && falta <= janela.parryAntes);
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
        animar(acao === 'parry' ? PARRY_MS : ESQUIVA_MS, (p) => {
          if (g.pose === acao) posar(mesh, homePos, p);
        });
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
        reactionUi.classList.remove('active', 'na-janela');
        return g ? g.tentativa : null;
      },

      vencer(texto) {
        const { xp, cristais } = recompensa(this.activeEnemies);
        party.forEach((m) => ganharXp(m, xp));
        state.crystals += cristais;
        som.musica(null);
        som.tocar('vitoria');
        battleLog.textContent = `${texto} +${xp} XP e +${cristais} 💎`;
      },

      setUiVisible(visible) {
        battlePlayerPanel.classList.toggle('actions-hidden', !visible);
        battleActions.classList.toggle('actions-hidden', !visible);
        battleTargets.classList.toggle('actions-hidden', !visible);
      },

      renderPartyPanel() {
        battlePlayerPanel.innerHTML = party
          .map((m, idx) => {
            const isTurn = this.phase === 'PLAYER_TURN' && idx === this.activePartyIdx;
            const hpPct = Math.max(0, (m.hp / m.maxHp) * 100);
            const mpPct = Math.max(0, (m.mp / m.maxMp) * 100);
            return `
              <div class="glass-pill rounded-2xl p-2 text-xs ${isTurn ? 'party-card-active' : ''}">
                <div class="flex justify-between font-extrabold text-slate-800">
                  <span>${m.name} • NV ${m.level}</span>
                  <span class="text-emerald-600">${m.hp}/${m.maxHp}</span>
                </div>
                <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                  <div class="h-full bg-emerald-500" style="width:${hpPct}%"></div>
                </div>
                <div class="flex justify-between text-[10px] font-bold text-sky-700 mt-1">
                  <span>MP</span><span>${m.mp}/${m.maxMp}</span>
                </div>
                <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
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
            return `<button data-target-idx="${idx}" class="glass-pill px-3 py-1 rounded-full text-[11px] font-bold text-slate-800 border ${active ? 'target-pill-active' : ''}">${e.name}</button>`;
          })
          .join('');

        battleTargets.querySelectorAll('button').forEach((b) => {
          b.addEventListener('click', () => {
            this.selectedTargetIdx = Number(b.getAttribute('data-target-idx'));
            this.renderTargetPills();
          });
        });
      },

      updateActionLabels() {
        const m = party[this.activePartyIdx];
        if (!m) return;
        if (m.id === 'hero') {
          btnAttack.textContent = `⚔️ Atacar (+${MP_ATAQUE_BASICO} MP)`;
          btnSkill.textContent = '🔥 Feroz (10 MP)';
          btnDefend.textContent = '🛡️ Defender';
          btnFlee.textContent = '💨 Fugir';
        } else {
          btnAttack.textContent = `🪄 Cajado (+${MP_ATAQUE_BASICO} MP)`;
          btnSkill.textContent = '⚡ Raio (10 MP)';
          btnDefend.textContent = '💚 Cura (10 MP)';
          btnFlee.textContent = '🛡️ Defender';
        }
      },

      async triggerEncounterTransition(enemyObj, initiator) {
        if (state.mode === 'BATTLE' || state.isTransitioningToBattle) return;
        state.isTransitioningToBattle = true;
        state.moveInput.set(0, 0);
        triggerHitStop(130);
        som.musica(null);
        som.tocar('encontro');

        battleFlash.classList.add('active');
        battleTransition.classList.add('active');
        state.battleTransitionZoomOffset = -0.35;

        await relogio.esperar(220);
        battleFlash.classList.remove('active');
        await relogio.esperar(540);

        battleTransition.classList.remove('active');
        state.battleTransitionZoomOffset = 0;
        state.isTransitioningToBattle = false;
        this.startBattle(enemyObj, initiator);
      },

      startBattle(enemyObj, initiator) {
        state.mode = 'BATTLE';
        som.musica('batalha');
        this.sourceEnemy = enemyObj;

        overworldGroup.visible = false;
        battleRoom.visible = true;
        rollingLogUniforms.uCurve.value = 0;

        document.getElementById('top-hud').style.display = 'none';
        document.getElementById('minimap-wrapper').style.display = 'none';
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

        const count = 1 + Math.floor(Math.random() * 3);
        const zSlots = count === 1 ? [0] : count === 2 ? [-1.35, 1.35] : [-2.2, 0, 2.2];
        for (let i = 0; i < count; i++) {
          const tpl = i === 0 ? enemyObj.template : SLIMES[Math.floor(Math.random() * SLIMES.length)];
          const mesh = buildSlimeMesh(tpl.color, false);
          const homePos = new THREE.Vector3(4.2, 0, zSlots[i]);
          mesh.position.copy(homePos);
          mesh.rotation.y = -Math.PI / 2;
          const ind = mesh.getObjectByName('Indicator');
          if (ind) ind.visible = false;
          battleRoom.add(mesh);

          const hpEl = document.createElement('div');
          hpEl.className = 'enemy-overhead-hp glass-pill rounded-xl px-2 py-1';
          hpEl.innerHTML = `
            <div class="text-[9px] font-extrabold text-slate-800 truncate text-center">${tpl.name}</div>
            <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-0.5">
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
            cristais: tpl.cristais,
            golpe: tpl.golpe,
            mesh,
            homePos,
            hpEl
          });
        }

        party.forEach((m) => {
          m.defending = false;
          m.mesh.position.copy(m.homePos);
          m.mesh.visible = m.hp > 0;
        });

        this.selectedTargetIdx = 0;
        this.activePartyIdx = party.findIndex((m) => m.hp > 0);
        this.cameraOverride = null;

        if (initiator === 'ENEMY') {
          battleLog.textContent = 'Emboscada! Os Slimes atacam primeiro!';
          this.phase = 'ENEMY_TURN';
          this.setUiVisible(false);
          this.renderPartyPanel();
          this.renderTargetPills();
          relogio.esperar(700).then(() => this.runEnemyTurns());
        } else {
          battleLog.textContent = count > 1 ? `${count} Slimes apareceram!` : `${this.activeEnemies[0].name} apareceu!`;
          this.beginPlayerTurn();
        }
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
        this.cameraOverride = null;
        this.updateActionLabels();
        this.renderPartyPanel();
        this.renderTargetPills();
        this.setUiVisible(true);
        battleLog.textContent = `Turno de ${party[this.activePartyIdx].name}!`;
      },

      // Investida com câmera em 2 fases. Todos os tempos saem de um único início,
      // para o impacto acontecer exatamente quando a defesa espera.
      async investir({ mesh, casa, alvo, defensor, doJogador, preparoMs = 0, avancoMs = 260, aoAvancar, aoImpacto }) {
        const inicio = relogio.agora();
        const inicioAvanco = inicio + CAMERA_MS + preparoMs;
        const impacto = inicioAvanco + avancoMs;
        if (!doJogador) this.openReactionWindow(inicio, impacto, defensor);

        // Fase 1: frente do atacante
        this.cameraOverride = {
          pos: new THREE.Vector3(doJogador ? -1.2 : 1.2, doJogador ? 2.1 : 2.0, 202.2 + casa.z * 0.5),
          lookAt: new THREE.Vector3(casa.x, 1.0, 200 + casa.z)
        };
        await relogio.esperarAte(inicio + CAMERA_MS);

        // Fase 2: sempre atrás do grupo no ataque inimigo, para o golpe vir de frente
        this.cameraOverride = {
          pos: cameraBatalha().pos,
          lookAt: cameraBatalha().lookAt
        };
        if (preparoMs > 0) {
          som.tocar('aviso');
          // Aviso visual: o inimigo se encolhe e recua antes de saltar
          await animar(
            preparoMs,
            (p) => {
              const f = Math.sin((p * Math.PI) / 2);
              mesh.scale.set(1 + 0.22 * f, 1 - 0.35 * f, 1 + 0.22 * f);
              mesh.position.x = casa.x + (doJogador ? -0.5 : 0.5) * f;
            },
            inicio + CAMERA_MS
          );
          mesh.scale.set(1, 1, 1);
        }

        const partida = mesh.position.clone();
        const chegada = casa.clone().lerp(alvo, 0.86);
        if (aoAvancar) aoAvancar();
        som.tocar(doJogador ? 'corte' : 'salto');
        await animar(avancoMs, (p) => mesh.position.lerpVectors(partida, chegada, p), inicioAvanco);

        if (!doJogador) await esperarDecisao(relogio, impacto, janela, this.golpe.gestoFeito);
        aoImpacto(doJogador ? null : this.closeReactionWindow());
        triggerHitStop(130);
        await relogio.esperar(260);
        await animar(480, (p) => mesh.position.lerpVectors(chegada, casa, p));
        this.cameraOverride = null;
      },

      async performPartyAction(slot) {
        if (this.phase !== 'PLAYER_TURN') return;
        const member = party[this.activePartyIdx];
        const target = this.activeEnemies[this.selectedTargetIdx];
        if (!member || !target) return;

        if (member.id === 'mage' && slot === 'flee') {
          member.defending = true;
          battleLog.textContent = `${member.name} assumiu postura defensiva!`;
          this.activePartyIdx++;
          this.setUiVisible(false);
          await relogio.esperar(600);
          this.beginPlayerTurn();
          return;
        }

        if (slot === 'flee') {
          battleLog.textContent = 'Você fugiu da batalha!';
          this.setUiVisible(false);
          await relogio.esperar(650);
          this.endBattle(false);
          return;
        }

        if (slot === 'defend' && member.id === 'hero') {
          member.defending = true;
          battleLog.textContent = `${member.name} se protegeu!`;
          this.activePartyIdx++;
          this.setUiVisible(false);
          await relogio.esperar(600);
          this.beginPlayerTurn();
          return;
        }

        this.phase = 'ANIMATING';
        this.setUiVisible(false);

        if (member.id === 'mage' && slot === 'defend') {
          if (member.mp < 10) {
            battleLog.textContent = 'MP insuficiente!';
            await relogio.esperar(500);
            this.beginPlayerTurn();
            return;
          }
          member.mp -= 10;
          som.tocar('cura');
          battleLog.textContent = `${member.name} lançou Cura no grupo!`;
          party.forEach((m) => {
            if (m.hp > 0) {
              m.hp = Math.min(m.maxHp, m.hp + 34);
              spawnDamagePopup(new THREE.Vector3(m.homePos.x, 1.8, 200 + m.homePos.z), '+34', '#4ade80');
            }
          });
          await relogio.esperar(800);
          this.activePartyIdx++;
          this.beginPlayerTurn();
          return;
        }

        const isSkill = slot === 'skill';
        if (isSkill && member.mp < 10) {
          battleLog.textContent = 'MP insuficiente!';
          await relogio.esperar(500);
          this.beginPlayerTurn();
          return;
        }
        if (isSkill) member.mp -= 10;

        const baseDmg = isSkill ? Math.round(member.atk * 1.65) : member.atk;
        const dmg = baseDmg + Math.floor(Math.random() * 6);

        battleLog.textContent = `${member.name} usou ${isSkill ? (member.id === 'hero' ? 'Golpe Feroz' : 'Raio') : 'Ataque'}!`;

        await this.investir({
          mesh: member.mesh,
          casa: member.homePos,
          alvo: target.homePos,
          doJogador: true,
          aoAvancar: () => {
            if (member.id === 'hero') playSlash180Animation(member.mesh);
          },
          aoImpacto: () => {
            target.hp = Math.max(0, target.hp - dmg);
            som.tocar(!isSkill ? 'acerto' : member.id === 'hero' ? 'feroz' : 'raio');
            spawnDamagePopup(
              new THREE.Vector3(target.homePos.x, 1.7, 200 + target.homePos.z),
              `-${dmg}`,
              isSkill ? '#fb923c' : '#fef08a'
            );
            const mpGanho = isSkill ? 0 : recuperarMpDoAtaque(member);
            if (mpGanho > 0) battleLog.textContent = `${member.name} usou Ataque! +${mpGanho} MP`;
            if (target.hp <= 0) {
              target.mesh.visible = false;
              target.hpEl.style.display = 'none';
            }
          }
        });

        if (this.activeEnemies.every((e) => e.hp <= 0)) {
          this.vencer('Vitória!');
          await relogio.esperar(950);
          this.endBattle(true);
          return;
        }

        this.activePartyIdx++;
        this.beginPlayerTurn();
      },

      async runEnemyTurns() {
        this.phase = 'ENEMY_TURN';
        this.setUiVisible(false);

        for (const en of this.activeEnemies) {
          if (en.hp <= 0) continue;
          const livingAllies = party.filter((m) => m.hp > 0);
          if (livingAllies.length === 0) break;

          const victim = livingAllies[Math.floor(Math.random() * livingAllies.length)];
          const raw = en.atk + Math.floor(Math.random() * 4);
          const dmg = danoRecebido(raw, victim.defending);

          battleLog.textContent = `${en.name} atacou ${victim.name}!`;
          let triggeredParry = false;

          await this.investir({
            mesh: en.mesh,
            casa: en.homePos,
            alvo: victim.homePos,
            defensor: victim,
            doJogador: false,
            ...en.golpe,
            aoImpacto: (tentativa) => {
              const resultado = tentativa ? tentativa.resultado : 'falhou';
              const aviso = (texto, cor) =>
                spawnDamagePopup(new THREE.Vector3(victim.homePos.x, 1.95, 200 + victim.homePos.z), texto, cor);

              if (resultado === 'parry') {
                triggeredParry = true;
                som.tocar('parry');
                this.soltarFaisca(victim.homePos.x + 1, victim.homePos.z);
                victim.mp = Math.min(victim.maxMp, victim.mp + 5);
                battleFlash.classList.add('parry');
                setTimeout(() => battleFlash.classList.remove('parry'), 160);
                triggerHitStop(160);
                if (navigator.vibrate) navigator.vibrate(20);
                aviso('PARRY!', '#fde047');
                battleLog.textContent = `${victim.name} deu PARRY! +5 MP`;
              } else if (resultado === 'esquiva' || resultado === 'esquivaPerfeita') {
                const perfeita = resultado === 'esquivaPerfeita';
                aviso(perfeita ? 'PERFEITA!' : 'ESQUIVA!', '#38bdf8');
                battleLog.textContent = perfeita
                  ? 'Esquiva perfeita! Nesse tempo, o parry também acerta.'
                  : `${victim.name} esquivou!`;
                if (perfeita) som.tocar('esquivaPerfeita');
              } else {
                victim.hp = Math.max(0, victim.hp - dmg);
                som.tocar('dano');
                aviso(`-${dmg}`, '#f43f5e');
                if (tentativa) {
                  const ms = Math.abs(Math.round(tentativa.toque));
                  battleLog.textContent =
                    tentativa.toque > 0 ? `Cedo demais (${ms} ms antes)` : `Tarde demais (${ms} ms depois)`;
                }
                if (victim.hp <= 0) victim.mesh.visible = false;
              }
            }
          });

          if (triggeredParry && en.hp > 0 && victim.hp > 0) {
            const counterDmg = Math.round(victim.atk * 1.45) + Math.floor(Math.random() * 5);
            battleLog.textContent = `CONTRA-ATAQUE de ${victim.name}!`;
            await this.investir({
              mesh: victim.mesh,
              casa: victim.homePos,
              alvo: en.homePos,
              doJogador: true,
              aoAvancar: () => {
                if (victim.id === 'hero') playSlash180Animation(victim.mesh);
              },
              aoImpacto: () => {
                en.hp = Math.max(0, en.hp - counterDmg);
                som.tocar('feroz');
                spawnDamagePopup(
                  new THREE.Vector3(en.homePos.x, 1.85, 200 + en.homePos.z),
                  `-${counterDmg}`,
                  '#fde047'
                );
                if (en.hp <= 0) {
                  en.mesh.visible = false;
                  en.hpEl.style.display = 'none';
                }
              }
            });

            if (this.activeEnemies.every((e) => e.hp <= 0)) {
              this.vencer('Vitória com contra-ataque!');
              await relogio.esperar(950);
              this.endBattle(true);
              return;
            }
          }

          if (party.every((m) => m.hp <= 0)) {
            som.musica(null);
            som.tocar('derrota');
            battleLog.textContent = 'O grupo caiu! Voltando ao último descanso...';
            await relogio.esperar(1400);
            const perdidos = perderBatalha(party, enemies, state.crystals);
            state.crystals -= perdidos;
            this.endBattle(false);
            acordarNoDescanso();
            avisarNoMapa(
              perdidos > 0 ? `Vocês perderam ${perdidos} 💎 na derrota` : 'Vocês acordaram no acampamento'
            );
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
          } else {
            this.sourceEnemy.cooldownUntil = relogio.agora() + 2600;
          }
        }
        for (const e of this.activeEnemies) {
          battleRoom.remove(e.mesh);
          descartar(e.mesh);
          if (e.hpEl) e.hpEl.remove();
        }
        this.activeEnemies = [];
        this.cameraOverride = null;
        this.phase = 'IDLE';

        battleRoom.visible = false;
        overworldGroup.visible = true;
        rollingLogUniforms.uCurve.value = state.curveStrength;

        battleHud.classList.remove('active');
        document.getElementById('top-hud').style.display = 'flex';
        document.getElementById('minimap-wrapper').style.display = 'block';
        state.mode = 'EXPLORE';
        som.musica('mapa');
      }
    };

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
      if (state.mode !== 'EXPLORE' || state.isTransitioningToBattle || state.worldMapOpen) return null;
      const { x, z } = state.playerPos;
      return PONTOS_DE_DESCANSO.find((p) => distanciaNoMundo(x, z, p.x, p.z) < RAIO_DESCANSO) || null;
    }

    // Depois de perder: o grupo aparece ao lado da última fogueira usada, virado para ela.
    function acordarNoDescanso() {
      const p = state.ultimoDescanso;
      state.moveInput.set(0, 0);
      state.playerPos.set(p.chegadaX, 0, p.chegadaZ);
      state.playerAngle = Math.atan2(p.x - p.chegadaX, p.z - p.chegadaZ);
      player.rotation.y = state.playerAngle;
      mageFollower.position.set(p.chegadaX - 1.2, 0, p.chegadaZ + 0.8);
    }

    btnDescansar.addEventListener('click', () => {
      const ponto = fogueiraPerto();
      if (!ponto) return;
      state.ultimoDescanso = ponto;
      som.tocar('descanso');
      const voltaram = descansar(party, enemies);
      for (const en of enemies) en.mesh.visible = true;
      const slimes = voltaram === 1 ? '1 slime reapareceu' : `${voltaram} slimes reapareceram`;
      avisarNoMapa(`Vida e MP cheios!${voltaram > 0 ? ` ${slimes}.` : ''}`);
    });

    btnAttack.addEventListener('click', () => battleSystem.performPartyAction('attack'));
    btnSkill.addEventListener('click', () => battleSystem.performPartyAction('skill'));
    btnDefend.addEventListener('click', () => battleSystem.performPartyAction('defend'));
    btnFlee.addEventListener('click', () => battleSystem.performPartyAction('flee'));

    // Gestos de reação: toque = PARRY, deslizar para baixo = ESQUIVA.
    // O tempo é o de quando o dedo ENCOSTA; o gesto só decide qual é a ação.
    const DESLIZE_PX = 28;
    window.addEventListener('pointerdown', (e) => {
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
      if (state.mode !== 'EXPLORE' || state.isOverworldAttacking || state.isTransitioningToBattle || state.worldMapOpen)
        return;
      state.isOverworldAttacking = true;

      som.tocar('corte');
      playSlash180Animation(player, () => {
        const forward = new THREE.Vector3(Math.sin(state.playerAngle), 0, Math.cos(state.playerAngle));
        for (const en of enemies) {
          if (en.defeated || relogio.agora() < en.cooldownUntil) continue;
          const toEn = en.mesh.position.clone().sub(state.playerPos);
          toEn.y = 0;
          const d = toEn.length();
          if (d <= 2.9 && toEn.normalize().dot(forward) >= 0) {
            battleSystem.triggerEncounterTransition(en, 'PLAYER');
            break;
          }
        }
      }).then(() => {
        state.isOverworldAttacking = false;
      });
    }

    joystickZone.addEventListener(
      'touchstart',
      (e) => {
        if (state.mode !== 'EXPLORE' || state.worldMapOpen) return;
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
    document.getElementById('btn-toggle-controls').addEventListener('click', () => {
      controlsPanel.classList.toggle('open');
    });
    document.getElementById('btn-close-controls').addEventListener('click', () => {
      controlsPanel.classList.remove('open');
    });

    document.getElementById('zoom-slider').addEventListener('input', (e) => {
      setZoom(parseFloat(e.target.value));
    });
    document.getElementById('curve-slider').addEventListener('input', (e) => {
      state.curveStrength = parseFloat(e.target.value);
      document.getElementById('curve-label').textContent = state.curveStrength.toFixed(3);
      if (state.mode === 'EXPLORE') rollingLogUniforms.uCurve.value = state.curveStrength;
    });

    document.getElementById('btn-export-obj').addEventListener('click', () => {
      let obj = '# Exported Hero Low-Poly\n';
      let vOffset = 1;
      player.updateMatrixWorld(true);
      player.traverse((m) => {
        if (!m.isMesh || !m.geometry || m.name === 'SlashArc') return;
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

    function drawFogueirasOnMap(ctx, size) {
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      for (const p of PONTOS_DE_DESCANSO) {
        ctx.beginPath();
        ctx.arc(((p.x + HALF_WORLD) / WORLD_SIZE) * size, ((p.z + HALF_WORLD) / WORLD_SIZE) * size, size * 0.026, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    function drawPlayerArrowOnMap(ctx, size) {
      const px = ((state.playerPos.x + HALF_WORLD) / WORLD_SIZE) * size;
      const py = ((state.playerPos.z + HALF_WORLD) / WORLD_SIZE) * size;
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

    function renderMaps() {
      minimapCtx.imageSmoothingEnabled = false;
      minimapCtx.drawImage(mapCanvas, 0, 0, 92, 92);
      drawFogueirasOnMap(minimapCtx, 92);
      drawPlayerArrowOnMap(minimapCtx, 92);
      if (state.worldMapOpen) {
        worldmapCtx.imageSmoothingEnabled = false;
        worldmapCtx.drawImage(mapCanvas, 0, 0, 320, 320);
        drawFogueirasOnMap(worldmapCtx, 320);
        drawPlayerArrowOnMap(worldmapCtx, 320);
      }
    }

    function openWorldMap() {
      state.worldMapOpen = true;
      worldMapModal.classList.add('open');
      renderMaps();
    }

    document.getElementById('btn-open-map').addEventListener('click', openWorldMap);
    document.getElementById('minimap-wrapper').addEventListener('click', openWorldMap);
    document.getElementById('btn-close-map').addEventListener('click', () => {
      state.worldMapOpen = false;
      worldMapModal.classList.remove('open');
    });

    function updateExploreHud() {
      document.getElementById('crystal-count').textContent = String(state.crystals);
      for (const m of party) {
        document.getElementById(`hud-${m.id}`).textContent =
          `${m.name} NV ${m.level} • HP ${m.hp}/${m.maxHp} • MP ${m.mp}/${m.maxMp}`;
      }
      btnDescansar.classList.toggle('active', fogueiraPerto() !== null);
      const info = getTerrainInfoAt(state.playerPos.x, state.playerPos.z);
      const biomeEl = document.getElementById('hud-biome');
      if (info.biome === 'deserto') biomeEl.textContent = '🏜️ Deserto';
      else if (info.biome === 'floresta') biomeEl.textContent = '🌲 Floresta';
      else biomeEl.textContent = '🌿 Campo';
    }

    // ============================================================
    // 12. LOOP PRINCIPAL
    // ============================================================
    let elapsedTotal = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      try {
        const dt = relogio.avancar(now) / 1000;
        atualizarAnimacoes();
        battleSystem.atualizarBarra();
        som.atualizar();
        atualizarDebug(now);
        if (dt === 0) {
          renderer.render(scene, camera);
          return;
        }
        elapsedTotal += dt;

        if (state.mode === 'EXPLORE') {
          let mx = state.moveInput.x;
          let my = state.moveInput.y;
          if (state.keys.a) mx -= 1;
          if (state.keys.d) mx += 1;
          if (state.keys.w) my -= 1;
          if (state.keys.s) my += 1;

          const inputLen = Math.hypot(mx, my);
          const curInfo = getTerrainInfoAt(state.playerPos.x, state.playerPos.z);
          const speedMult = curInfo.type === 'river' ? 0.85 : 1.0;

          if (inputLen > 0.08 && !state.isTransitioningToBattle && !state.worldMapOpen) {
            const nx = mx / Math.max(1, inputLen);
            const nz = my / Math.max(1, inputLen);
            const stepDist = state.moveSpeed * speedMult * dt;

            const nextX = wrapCoord(state.playerPos.x + nx * stepDist);
            const nextZ = wrapCoord(state.playerPos.z + nz * stepDist);

            const prevPlayerX = state.playerPos.x;
            const prevPlayerZ = state.playerPos.z;

            if (getTerrainInfoAt(nextX, state.playerPos.z).walkable) state.playerPos.x = nextX;
            if (getTerrainInfoAt(state.playerPos.x, nextZ).walkable) state.playerPos.z = nextZ;

            // Se o Herói atravessou a borda toroidal (-75 <-> +75), aplica o mesmo deslocamento à Maga
            const shiftX = state.playerPos.x - prevPlayerX;
            const shiftZ = state.playerPos.z - prevPlayerZ;
            if (shiftX > HALF_WORLD) mageFollower.position.x += WORLD_SIZE;
            else if (shiftX < -HALF_WORLD) mageFollower.position.x -= WORLD_SIZE;
            if (shiftZ > HALF_WORLD) mageFollower.position.z += WORLD_SIZE;
            else if (shiftZ < -HALF_WORLD) mageFollower.position.z -= WORLD_SIZE;

            state.playerAngle = Math.atan2(nx, nz);
            player.rotation.y = state.playerAngle;
          }

          const wadeOffset = curInfo.type === 'river' ? -0.14 : 0;
          player.position.set(state.playerPos.x, wadeOffset, state.playerPos.z);

          // Maga seguindo o Herói usando o menor delta toroidal
          const followDist = 1.55;
          const targetMageX = state.playerPos.x - Math.sin(state.playerAngle) * followDist;
          const targetMageZ = state.playerPos.z - Math.cos(state.playerAngle) * followDist;

          let mageDx = targetMageX - mageFollower.position.x;
          let mageDz = targetMageZ - mageFollower.position.z;
          if (mageDx > HALF_WORLD) mageDx -= WORLD_SIZE;
          else if (mageDx < -HALF_WORLD) mageDx += WORLD_SIZE;
          if (mageDz > HALF_WORLD) mageDz -= WORLD_SIZE;
          else if (mageDz < -HALF_WORLD) mageDz += WORLD_SIZE;

          const followLerp = Math.min(1, dt * 6);
          mageFollower.position.x = wrapRelativeCoord(mageFollower.position.x + mageDx * followLerp, state.playerPos.x);
          mageFollower.position.z = wrapRelativeCoord(mageFollower.position.z + mageDz * followLerp, state.playerPos.z);
          mageFollower.position.y =
            getTerrainInfoAt(mageFollower.position.x, mageFollower.position.z).type === 'river' ? -0.14 : 0;
          mageFollower.rotation.y = state.playerAngle;

          rollingLogUniforms.uPlayerPos.value.copy(state.playerPos);

          const effZoom = Math.max(0.55, state.zoomLevel + state.battleTransitionZoomOffset);
          camera.position.set(
            state.playerPos.x,
            baseCameraOffset.y * effZoom,
            state.playerPos.z + baseCameraOffset.z * effZoom
          );
          camera.lookAt(state.playerPos.x, 1.0, state.playerPos.z);
          camera.rotation.z = 0;

          sunLight.position.set(state.playerPos.x + 16, 26, state.playerPos.z + 14);
          sunLight.target.position.copy(state.playerPos);

          for (const p of worldProps) {
            p.position.x = wrapRelativeCoord(p.userData.baseX, state.playerPos.x);
            p.position.z = wrapRelativeCoord(p.userData.baseZ, state.playerPos.z);
          }

          for (const f of fogueiras) {
            f.mesh.position.x = wrapRelativeCoord(f.ponto.x, state.playerPos.x);
            f.mesh.position.z = wrapRelativeCoord(f.ponto.z, state.playerPos.z);
            f.chama.scale.y = 1 + Math.sin(elapsedTotal * 9) * 0.12;
            f.chama.rotation.y = elapsedTotal * 1.5;
          }

          for (const c of crystals) {
            if (c.userData.collected) continue;
            c.rotation.y += dt * 1.8;
            c.position.x = wrapRelativeCoord(c.userData.baseX, state.playerPos.x);
            c.position.z = wrapRelativeCoord(c.userData.baseZ, state.playerPos.z);
            c.position.y = 0.65 + Math.sin(elapsedTotal * 2.5 + c.userData.phase) * 0.15;
            if (state.playerPos.distanceTo(c.position) < 1.35) {
              c.userData.collected = true;
              c.visible = false;
              state.crystals++;
              som.tocar('cristal');
            }
          }

          for (const en of enemies) {
            if (en.defeated) continue;
            const body = en.mesh.getObjectByName('SlimeBody');
            const ind = en.mesh.getObjectByName('Indicator');
            const hop = Math.sin(elapsedTotal * 4.2 + en.phase);
            if (body) {
              const sY = 0.9 + Math.max(0, hop) * 0.22;
              const sXZ = 1 / Math.sqrt(sY);
              body.scale.set(sXZ, sY, sXZ);
              body.position.y = Math.max(0, hop) * 0.22;
            }
            if (ind) {
              ind.rotation.y += dt * 2.5;
              ind.position.y = 1.55 + Math.sin(elapsedTotal * 3 + en.phase) * 0.12;
            }

            const dispX = wrapRelativeCoord(en.baseX, state.playerPos.x);
            const dispZ = wrapRelativeCoord(en.baseZ, state.playerPos.z);
            const dx = state.playerPos.x - dispX;
            const dz = state.playerPos.z - dispZ;
            const dist = Math.hypot(dx, dz);

            if (relogio.agora() >= en.cooldownUntil && !state.isTransitioningToBattle && !state.worldMapOpen) {
              if (dist < 7.5 && dist > 0.1) {
                const nx = dx / dist;
                const nz = dz / dist;
                const tx = wrapCoord(en.baseX + nx * 2.35 * dt);
                const tz = wrapCoord(en.baseZ + nz * 2.35 * dt);
                if (getTerrainInfoAt(tx, tz).walkable) {
                  en.baseX = tx;
                  en.baseZ = tz;
                }
                en.mesh.rotation.y = Math.atan2(nx, nz);
              }
              if (dist < 1.25) {
                battleSystem.triggerEncounterTransition(en, 'ENEMY');
              }
            }

            en.mesh.position.set(
              wrapRelativeCoord(en.baseX, state.playerPos.x),
              0,
              wrapRelativeCoord(en.baseZ, state.playerPos.z)
            );
          }

          updateExploreHud();
          renderMaps();
        } else {
          if (battleSystem.cameraOverride) {
            camera.position.lerp(battleSystem.cameraOverride.pos, 1 - Math.exp(-19.7 * dt));
            camera.lookAt(battleSystem.cameraOverride.lookAt);
          } else {
            camera.position.lerp(cameraBatalha().pos, 1 - Math.exp(-10.5 * dt));
            camera.lookAt(cameraBatalha().lookAt);
          }

          for (const en of battleSystem.activeEnemies) {
            if (en.hp <= 0) {
              en.hpEl.style.display = 'none';
              continue;
            }
            const body = en.mesh.getObjectByName('SlimeBody');
            if (body) {
              const hop = Math.sin(elapsedTotal * 4.0);
              const sY = 0.92 + Math.max(0, hop) * 0.18;
              body.scale.set(1 / Math.sqrt(sY), sY, 1 / Math.sqrt(sY));
            }
            const proj = new THREE.Vector3(en.mesh.position.x, 1.9, 200 + en.mesh.position.z).project(camera);
            if (proj.z < 1) {
              en.hpEl.style.display = 'block';
              en.hpEl.style.left = `${(proj.x * 0.5 + 0.5) * window.innerWidth}px`;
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

    // App em segundo plano durante a batalha: pausa e volta com contagem
    const pausa = document.getElementById('pausa');
    const pausaTexto = document.getElementById('pausa-texto');
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) som.suspender();
      else if (!relogio.estaPausado()) som.retomar();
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

    // Escolhas de som, lembradas neste aparelho
    function botaoDeSom(id, chave, ligado, desligado, aplicar) {
      const botao = document.getElementById(id);
      let valor = true;
      try {
        valor = localStorage.getItem(chave) !== 'nao';
      } catch (e) { /* sem armazenamento: começa ligado */ }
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
    botaoDeSom('btn-musica', 'town-musica', 'Música: ligada', 'Música: desligada', som.ligarMusica);
    botaoDeSom('btn-sons', 'town-sons', 'Sons: ligados', 'Sons: desligados', som.ligarSons);

    // Medidor de desempenho, ligado no painel de Controles
    const debugEl = document.getElementById('debug');
    let debugAtivo = false;
    document.getElementById('btn-debug').addEventListener('click', () => {
      debugAtivo = !debugAtivo;
      debugEl.style.display = debugAtivo ? 'block' : 'none';
    });
    let quadros = 0;
    let inicioContagem = 0;
    function atualizarDebug(now) {
      if (!debugAtivo) return;
      quadros++;
      if (now - inicioContagem < 500) return;
      const fps = Math.round((quadros * 1000) / (now - inicioContagem));
      const i = renderer.info;
      debugEl.textContent = `${fps} fps | ${i.render.calls} desenhos | ${i.render.triangles} tri | geo ${i.memory.geometries} | toque ${state.ultimoToque ?? '-'} ms`;
      quadros = 0;
      inicioContagem = now;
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
