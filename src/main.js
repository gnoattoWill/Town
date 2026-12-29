import { JANELA, avaliarDefesa, calcularToque, toleranciaFinal } from './combat/defesa.js';
import { danoRecebido, ganharXp } from './combat/regras.js';
import { lugarNoCarrossel, opcaoNoMeio } from './core/carrossel.js';
import { comPernasDe, contra, correndo, dano, esquiva, guarda, misturar, parado, parry, queda, soco } from './core/poses.js';
import { itemPerto } from './core/inventario.js';
import { criarRelogio } from './core/relogio.js';
import { ALCANCE_PEGAR, ITENS } from './data/itens.js';
import { DANO, ESQUIVA, PARRY, QUEDA, SOCO } from './data/heroi.js';
import { SLIMES } from './data/inimigos.js';
import { PARTY_INICIAL } from './data/party.js';
import { SALA } from './data/sala.js';
import { BLOCO, LADO, MEIA_SALA, acharNaPlanta, podeAndar } from './world/terreno.js';
import { rollingLogUniforms, applyRollingLogShader } from './render/rollingLog.js';
import { criarHeroi, equipar, posar } from './render/heroi.js';
import { criarItem } from './render/itens.js';
import { buildSlimeMesh, descartar } from './render/modelos.js';
import { criarInventario } from './ui/inventario.js';
import { criarBotaoPegar } from './ui/pegar.js';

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
    const ESPERA_MS = 380; // do começo da investida até o atacante se mexer

    const [inicio] = acharNaPlanta('@');
    const state = {
      mode: 'EXPLORE', // EXPLORE | BATTLE
      playerPos: new THREE.Vector3(inicio.x, 0, inicio.z),
      playerAngle: Math.PI, // de frente para os slimes
      moveSpeed: 7.4,
      zoomLevel: 0.9, // a pinça vai de 0,55 (perto) a 2,15 (longe)
      curveStrength: 0.012,
      moveInput: new THREE.Vector2(0, 0),
      isOverworldAttacking: false,
      isTransitioningToBattle: false,
      battleTransitionZoomOffset: 0,
      calibracaoMs: 0,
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
    // 4. DEBUG ROOM: chão quadriculado
    // ============================================================
    // Xadrez com um pixel por bloco
    function criarXadrez(lado) {
      const c = document.createElement('canvas');
      c.width = lado;
      c.height = lado;
      const ctx = c.getContext('2d');
      for (let j = 0; j < lado; j++) {
        for (let i = 0; i < lado; i++) {
          ctx.fillStyle = SALA.cores[(i + j) % 2];
          ctx.fillRect(i, j, 1, 1);
        }
      }
      return c;
    }
    function texturaDeXadrez(canvas) {
      const textura = new THREE.CanvasTexture(canvas);
      textura.magFilter = THREE.NearestFilter;
      textura.minFilter = THREE.NearestFilter;
      textura.generateMipmaps = false;
      return textura;
    }
    const groundTex = texturaDeXadrez(criarXadrez(LADO));

    const groundGeo = new THREE.PlaneGeometry(LADO * BLOCO, LADO * BLOCO, LADO, LADO);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, applyRollingLogShader(new THREE.MeshLambertMaterial({ map: groundTex })));
    ground.receiveShadow = true;
    overworldGroup.add(ground);

    // ============================================================
    // 5. PERSONAGEM PRINCIPAL (Herói, 256 tri)
    // ============================================================
    const player = criarHeroi();
    overworldGroup.add(player);

    // ============================================================
    // 6. SLIMES COLORIDOS (corpo + olhos + indicador com Rolling Log)
    // ============================================================
    const enemies = [];
    SLIMES.forEach((tpl, i) => {
      const [{ x, z }] = acharNaPlanta(String(i + 1));
      const mesh = buildSlimeMesh(tpl.color, true);
      mesh.position.set(x, 0, z);
      overworldGroup.add(mesh);
      enemies.push({ id: i, template: tpl, mesh, origem: { x, z }, baseX: x, baseZ: z, cooldownUntil: 0, phase: Math.random() * Math.PI * 2 });
    });

    // ============================================================
    // 7. SALA DE BATALHA (z = 200)
    // ============================================================
    const battleGroundTex = texturaDeXadrez(criarXadrez(2));
    battleGroundTex.wrapS = THREE.RepeatWrapping;
    battleGroundTex.wrapT = THREE.RepeatWrapping;
    battleGroundTex.repeat.set(42 / (BLOCO * 2), 32 / (BLOCO * 2));
    const battleGroundMat = new THREE.MeshLambertMaterial({ map: battleGroundTex });
    const battleGround = new THREE.Mesh(new THREE.PlaneGeometry(42, 32), battleGroundMat);
    battleGround.rotation.x = -Math.PI / 2;
    battleGround.receiveShadow = true;
    battleRoom.add(battleGround);

    const battleHero = criarHeroi();
    battleHero.position.set(-4.2, 0, 0);
    battleHero.rotation.y = Math.PI / 2;
    battleRoom.add(battleHero);

    // ============================================================
    // 8. PARTY E SISTEMA DE BATALHA JRPG (Multi-inimigo + Câmera 2 Fases)
    // ============================================================
    const party = PARTY_INICIAL.map((dados) => ({
      ...dados,
      defending: false,
      mesh: battleHero,
      homePos: battleHero.position.clone()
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
      if (state.mode === 'BATTLE') return; // na luta a câmera não treme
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

    // Golpe do Herói: 'soco' ou 'contra'. O corpo se move em moverHeroi(); aqui fica o momento em que acerta.
    async function animarGolpe(heroi, golpe, aoAcertar) {
      heroi.userData[golpe] = relogio.agora();
      let acertou = false;
      await animar(520, (t) => {
        if (!acertou && t >= 0.45) {
          acertou = true;
          if (aoAcertar) aoAcertar();
        }
      });
      await relogio.esperar(260);
    }

    // Põe o Herói na pose deste instante: a de base e, por cima, o gesto que estiver acontecendo
    function moverHeroi(heroi, base, correndoQuanto = 0) {
      const desde = (inicio) => (inicio === null ? -1 : relogio.agora() - inicio);
      const em = heroi.userData;
      const { estilo } = em; // da arma na mão
      let pose = comPernasDe(soco(desde(em.soco), base, SOCO, estilo), base, correndoQuanto);
      pose = contra(desde(em.contra), pose, SOCO, estilo);
      pose = parry(desde(em.parry), pose, PARRY, estilo);
      pose = esquiva(desde(em.esquiva), pose, ESQUIVA, estilo);
      pose = dano(desde(em.dano), pose, DANO, estilo);
      posar(heroi, queda(desde(em.queda), pose, QUEDA, estilo));
    }

    // Começa o gesto já na pose cheia, para ela aparecer durante a pausa do impacto
    const jaNaPose = (tempos) => relogio.agora() - tempos.entraMs;

    // Com o celular em pé a tela é estreita: a câmera recua e sobe para caber o grupo inteiro.
    const CAMERA_EM_PE = { pos: new THREE.Vector3(-15, 6.6, 202.2), lookAt: new THREE.Vector3(-0.6, 0.2, 200) };
    const CAMERA_DEITADO = { pos: new THREE.Vector3(-9.5, 3.6, 201.2), lookAt: new THREE.Vector3(1.5, 0.8, 200) };
    const cameraBatalha = () => (camera.aspect < 1 ? CAMERA_EM_PE : CAMERA_DEITADO);

    const inventario = criarInventario((id) => {
      equipar(player, id);
      equipar(battleHero, id);
    });

    // Itens no chão da sala
    let itensNoChao = Object.entries(ITENS).map(([id, { letra }], i) => {
      const [{ x, z }] = acharNaPlanta(letra);
      const mesh = criarItem(id, true);
      mesh.position.set(x, 0, z);
      mesh.rotation.y = i ? 2.6 : 0.5;
      overworldGroup.add(mesh);
      return { id, x, z, mesh };
    });
    const botaoPegar = criarBotaoPegar((item) => {
      if (!inventario.guardar(item.id)) return;
      itensNoChao = itensNoChao.filter((i) => i !== item);
      overworldGroup.remove(item.mesh);
      descartar(item.mesh);
      botaoPegar.mostrar(null);
    });

    const battleSystem = {
      phase: 'IDLE', // IDLE | PLAYER_TURN | ANIMATING | ENEMY_TURN
      sourceEnemy: null,
      activeEnemies: [],
      activePartyIdx: 0,
      selectedTargetIdx: 0,
      golpe: null, // golpe em andamento: { impacto, inicio, alvo, tentativa, dedo }

      openReactionWindow(inicio, impacto, alvo) {
        this.golpe = { inicio, impacto, alvo, tentativa: null, dedo: null };
      },

      // Uma tentativa por golpe. O que vale é o instante em que o dedo encostou na tela.
      triggerReactionInput(acao, toqueMs) {
        const g = this.golpe;
        if (!g || g.tentativa || toqueMs < g.inicio) return;
        const toque = calcularToque(g.impacto, toqueMs, state.calibracaoMs);
        g.tentativa = { toque, resultado: avaliarDefesa(acao, toque, janela) };
        g.alvo.mesh.userData[acao] = relogio.agora(); // 'parry' ou 'esquiva'
      },

      // Fecha o golpe e devolve a tentativa, ou null se o jogador não reagiu.
      closeReactionWindow() {
        const g = this.golpe;
        if (g && !g.tentativa && g.dedo) this.triggerReactionInput('parry', g.dedo.inicio);
        this.golpe = null;
        return g ? g.tentativa : null;
      },

      vencer(texto) {
        const totalXp = this.activeEnemies.reduce((soma, e) => soma + e.xp, 0);
        party.forEach((m) => ganharXp(m, totalXp));
        battleLog.textContent = `${texto} +${totalXp} XP!`;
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
              <div class="glass-pill p-2 text-xs ${isTurn ? 'party-card-active' : ''}">
                <div class="flex justify-between font-extrabold text-slate-800">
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
            return `<button data-target-idx="${idx}" class="glass-pill px-3 py-1 text-[11px] font-bold text-slate-800 border ${active ? 'target-pill-active' : ''}">${e.name}</button>`;
          })
          .join('');

        battleTargets.querySelectorAll('button').forEach((b) => {
          b.addEventListener('click', () => {
            this.selectedTargetIdx = Number(b.getAttribute('data-target-idx'));
            this.renderTargetPills();
          });
        });
      },

      async triggerEncounterTransition(enemyObj, initiator) {
        if (state.mode === 'BATTLE' || state.isTransitioningToBattle) return;
        state.isTransitioningToBattle = true;
        state.moveInput.set(0, 0);
        inventario.fechar();
        botaoPegar.mostrar(null);
        triggerHitStop(130);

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
        this.sourceEnemy = enemyObj;

        overworldGroup.visible = false;
        battleRoom.visible = true;
        rollingLogUniforms.uCurve.value = 0;

        battleHud.classList.add('active');
        desenharCarrossel(0);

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
          Object.assign(m.mesh.userData, { soco: null, contra: null, esquiva: null, parry: null, dano: null, queda: null });
        });

        this.selectedTargetIdx = 0;
        this.activePartyIdx = party.findIndex((m) => m.hp > 0);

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
        this.renderPartyPanel();
        this.renderTargetPills();
        this.setUiVisible(true);
        battleLog.textContent = `Turno de ${party[this.activePartyIdx].name}!`;
      },

      // Investida com câmera em 2 fases. Todos os tempos saem de um único início,
      // para o impacto acontecer exatamente quando a defesa espera.
      async investir({ mesh, casa, alvo, doJogador, vitima, preparoMs = 0, avancoMs = 260, aoAvancar, aoImpacto }) {
        const inicio = relogio.agora();
        const inicioAvanco = inicio + ESPERA_MS + preparoMs;
        const impacto = inicioAvanco + avancoMs;
        if (!doJogador) this.openReactionWindow(inicio, impacto, vitima);

        await relogio.esperarAte(inicio + ESPERA_MS);

        if (preparoMs > 0) {
          // Aviso visual: o inimigo se encolhe e recua antes de saltar
          await animar(
            preparoMs,
            (p) => {
              const f = Math.sin((p * Math.PI) / 2);
              mesh.scale.set(1 + 0.22 * f, 1 - 0.35 * f, 1 + 0.22 * f);
              mesh.position.x = casa.x + (doJogador ? -0.5 : 0.5) * f;
            },
            inicio + ESPERA_MS
          );
          mesh.scale.set(1, 1, 1);
        }

        const partida = mesh.position.clone();
        const chegada = casa.clone().lerp(alvo, 0.86);
        if (aoAvancar) aoAvancar();
        await animar(avancoMs, (p) => mesh.position.lerpVectors(partida, chegada, p), inicioAvanco);

        if (!doJogador) await relogio.esperarAte(impacto + toleranciaFinal(janela));
        aoImpacto(doJogador ? null : this.closeReactionWindow());
        triggerHitStop(130);
        await relogio.esperar(260);
        await animar(480, (p) => mesh.position.lerpVectors(chegada, casa, p));
      },

      async performPartyAction(slot) {
        if (this.phase !== 'PLAYER_TURN') return;
        const member = party[this.activePartyIdx];
        const target = this.activeEnemies[this.selectedTargetIdx];
        if (!member || !target) return;

        if (slot === 'flee') {
          battleLog.textContent = 'Você fugiu da batalha!';
          this.setUiVisible(false);
          await relogio.esperar(650);
          this.endBattle(false);
          return;
        }

        if (slot === 'defend') {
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

        battleLog.textContent = `${member.name} usou ${isSkill ? 'Golpe Feroz' : 'Ataque'}!`;

        await this.investir({
          mesh: member.mesh,
          casa: member.homePos,
          alvo: target.homePos,
          doJogador: true,
          aoAvancar: () => {
            animarGolpe(member.mesh, 'soco');
          },
          aoImpacto: () => {
            target.hp = Math.max(0, target.hp - dmg);
            spawnDamagePopup(
              new THREE.Vector3(target.homePos.x, 1.7, 200 + target.homePos.z),
              `-${dmg}`,
              isSkill ? '#fb923c' : '#fef08a'
            );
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
            vitima: victim,
            doJogador: false,
            ...en.golpe,
            aoImpacto: (tentativa) => {
              const resultado = tentativa ? tentativa.resultado : 'falhou';
              const aviso = (texto, cor) =>
                spawnDamagePopup(new THREE.Vector3(victim.homePos.x, 1.95, 200 + victim.homePos.z), texto, cor);

              if (resultado === 'parry') {
                triggeredParry = true;
                victim.mesh.userData.parry = jaNaPose(PARRY);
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
                // Gesto de última hora: já aparece fora do caminho do slime
                if (relogio.agora() - victim.mesh.userData.esquiva < ESQUIVA.entraMs) victim.mesh.userData.esquiva = jaNaPose(ESQUIVA);
              } else {
                victim.hp = Math.max(0, victim.hp - dmg);
                victim.mesh.userData[victim.hp > 0 ? 'dano' : 'queda'] = jaNaPose(victim.hp > 0 ? DANO : QUEDA);
                aviso(`-${dmg}`, '#f43f5e');
                if (tentativa) {
                  const ms = Math.abs(Math.round(tentativa.toque));
                  battleLog.textContent =
                    tentativa.toque > 0 ? `Cedo demais (${ms} ms antes)` : `Tarde demais (${ms} ms depois)`;
                }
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
                victim.mesh.userData.parry = null; // o bloqueio vira o gancho
                animarGolpe(victim.mesh, 'contra');
              },
              aoImpacto: () => {
                en.hp = Math.max(0, en.hp - counterDmg);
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
            battleLog.textContent = 'Você foi derrotado! Restaurando...';
            await relogio.esperar(1000);
            party.forEach((m) => {
              m.hp = m.maxHp;
              m.mp = m.maxMp;
            });
            this.endBattle(false);
            return;
          }
        }

        this.activePartyIdx = 0;
        this.beginPlayerTurn();
      },

      endBattle(victory) {
        if (this.sourceEnemy) {
          // Na debug room o slime sempre volta para o lugar dele
          Object.assign(this.sourceEnemy, { baseX: this.sourceEnemy.origem.x, baseZ: this.sourceEnemy.origem.z });
          this.sourceEnemy.cooldownUntil = relogio.agora() + 2600;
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

        battleHud.classList.remove('active');
        state.mode = 'EXPLORE';
      }
    };

    // Carrossel de opções na direita da tela
    const CARROSSEL = { passoPx: 56, recuoPx: 14, encolhe: 0.16, giroMs: 140, arrastePx: 8, puxaoPx: 18 };
    const opcoes = [...battleActions.children];
    const carrossel = { posicao: 0, giro: 0, dedo: null, arrastou: false };

    function desenharCarrossel(posicao) {
      carrossel.posicao = posicao;
      const meio = opcaoNoMeio(posicao, opcoes.length);
      opcoes.forEach((botao, i) => {
        const lugar = lugarNoCarrossel(i, posicao, opcoes.length);
        const longe = Math.abs(lugar);
        botao.style.transform = `translate(${longe * CARROSSEL.recuoPx}px, ${lugar * CARROSSEL.passoPx}px) scale(${1 - longe * CARROSSEL.encolhe})`;
        botao.style.opacity = Math.max(0, longe <= 1 ? 1 - longe * 0.35 : 0.65 * (2 - longe) - 0.1);
        botao.style.zIndex = i === meio ? 1 : 0;
        botao.style.pointerEvents = longe > 1.4 ? 'none' : '';
        botao.classList.toggle('no-meio', i === meio);
      });
    }
    function girarCarrossel(ate) {
      const de = carrossel.posicao;
      const este = ++carrossel.giro; // um giro novo cancela o anterior
      animar(CARROSSEL.giroMs, (p) => {
        if (este === carrossel.giro) desenharCarrossel(de + (ate - de) * p * (2 - p));
      });
    }
    battleActions.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      carrossel.giro++;
      carrossel.arrastou = false;
      carrossel.dedo = { id: e.pointerId, y: e.clientY, de: carrossel.posicao };
    });
    window.addEventListener('pointermove', (e) => {
      const { dedo } = carrossel;
      if (dedo?.id !== e.pointerId) return;
      const andou = dedo.y - e.clientY;
      if (Math.abs(andou) > CARROSSEL.arrastePx) carrossel.arrastou = true;
      if (carrossel.arrastou) desenharCarrossel(dedo.de + andou / CARROSSEL.passoPx);
    });
    function soltarCarrossel(e) {
      const { dedo } = carrossel;
      if (dedo?.id !== e.pointerId) return;
      carrossel.dedo = null;
      // Um puxão curto já passa uma opção
      const andou = dedo.y - e.clientY;
      let ate = Math.round(carrossel.posicao);
      if (carrossel.arrastou && ate === Math.round(dedo.de) && Math.abs(andou) > CARROSSEL.puxaoPx) ate += Math.sign(andou);
      if (ate !== carrossel.posicao) girarCarrossel(ate);
    }
    window.addEventListener('pointerup', soltarCarrossel);
    window.addEventListener('pointercancel', soltarCarrossel);
    battleActions.addEventListener('click', (e) => {
      const i = opcoes.indexOf(e.target.closest('button'));
      if (i < 0 || carrossel.arrastou) return; // o arraste termina com um clique, que não conta
      const lugar = lugarNoCarrossel(i, Math.round(carrossel.posicao), opcoes.length);
      if (lugar === 0) battleSystem.performPartyAction(opcoes[i].dataset.acao);
      else girarCarrossel(Math.round(carrossel.posicao) + lugar);
    });

    // Gestos de reação: toque = PARRY, deslizar para baixo = ESQUIVA.
    // O tempo é o de quando o dedo ENCOSTA; o gesto só decide qual é a ação.
    const DESLIZE_PX = 28;
    window.addEventListener('pointerdown', (e) => {
      const g = battleSystem.golpe;
      if (!g || g.dedo || !e.isPrimary || relogio.estaPausado()) return;
      g.dedo = { id: e.pointerId, y: e.clientY, inicio: relogio.converter(e.timeStamp) };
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
    // 9. CONTROLES: JOYSTICK FLUTUANTE, PINCH-TO-ZOOM, TECLADO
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
    }

    function triggerOverworldAttack() {
      if (state.mode !== 'EXPLORE' || state.isOverworldAttacking || state.isTransitioningToBattle)
        return;
      state.isOverworldAttacking = true;

      animarGolpe(player, 'soco', () => {
        const forward = new THREE.Vector3(Math.sin(state.playerAngle), 0, Math.cos(state.playerAngle));
        for (const en of enemies) {
          if (relogio.agora() < en.cooldownUntil) continue;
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
        if (state.mode !== 'EXPLORE') return;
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
    // 10. LOOP PRINCIPAL
    // ============================================================
    let elapsedTotal = 0;
    const corrida = { fase: 0, quanto: 0 }; // quanto: 0 parado, 1 correndo

    function animate(now) {
      requestAnimationFrame(animate);
      try {
        const dt = relogio.avancar(now) / 1000;
        atualizarAnimacoes();
        // Antes da checagem de pausa, para a pose do impacto aparecer enquanto o jogo congela
        if (state.mode === 'BATTLE') moverHeroi(battleHero, guarda(elapsedTotal, battleHero.userData.estilo));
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
          const andando = inputLen > 0.08 && !state.isTransitioningToBattle;

          if (andando) {
            const nx = mx / Math.max(1, inputLen);
            const nz = my / Math.max(1, inputLen);
            const stepDist = state.moveSpeed * dt;

            const nextX = state.playerPos.x + nx * stepDist;
            const nextZ = state.playerPos.z + nz * stepDist;

            if (podeAndar(nextX, state.playerPos.z)) state.playerPos.x = nextX;
            if (podeAndar(state.playerPos.x, nextZ)) state.playerPos.z = nextZ;

            state.playerAngle = Math.atan2(nx, nz);
            corrida.fase += Math.hypot(nx, nz) * stepDist * 2.1;
          }
          player.rotation.y = state.playerAngle;

          player.position.set(state.playerPos.x, 0, state.playerPos.z);
          const { estilo } = player.userData;
          corrida.quanto += ((andando ? 1 : 0) - corrida.quanto) * Math.min(1, dt * 12);
          moverHeroi(player, misturar(parado(elapsedTotal, estilo), correndo(corrida.fase, estilo), corrida.quanto), corrida.quanto);

          rollingLogUniforms.uPlayerPos.value.copy(state.playerPos);
          if (!state.isTransitioningToBattle) {
            botaoPegar.mostrar(itemPerto(itensNoChao, state.playerPos.x, state.playerPos.z, ALCANCE_PEGAR));
          }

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

          for (const en of enemies) {
            const body = en.mesh.getObjectByName('SlimeBody');
            const hop = Math.sin(elapsedTotal * 4.2 + en.phase);
            if (body) {
              const sY = 0.9 + Math.max(0, hop) * 0.22;
              const sXZ = 1 / Math.sqrt(sY);
              body.scale.set(sXZ, sY, sXZ);
              body.position.y = Math.max(0, hop) * 0.22;
            }

            const dx = state.playerPos.x - en.baseX;
            const dz = state.playerPos.z - en.baseZ;
            const dist = Math.hypot(dx, dz);

            if (relogio.agora() >= en.cooldownUntil && !state.isTransitioningToBattle) {
              if (dist < 7.5 && dist > 0.1) {
                const nx = dx / dist;
                const nz = dz / dist;
                const tx = en.baseX + nx * 2.35 * dt;
                const tz = en.baseZ + nz * 2.35 * dt;
                if (podeAndar(tx, tz)) {
                  en.baseX = tx;
                  en.baseZ = tz;
                }
                en.mesh.rotation.y = Math.atan2(nx, nz);
              }
              if (dist < 1.25) {
                battleSystem.triggerEncounterTransition(en, 'ENEMY');
              }
            }

            en.mesh.position.set(en.baseX, 0, en.baseZ);
          }

        } else {
          // Parada durante a luta toda
          camera.position.copy(cameraBatalha().pos);
          camera.lookAt(cameraBatalha().lookAt);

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
    });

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
