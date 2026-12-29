// Desenho das magias e dos impactos na batalha. Cada efeito é um grupo com userData.mover(vai, fica):
// vai: de 0 a 1 até acertar; fica: de 0 a 1 depois disso. Blocos repetidos saem em um desenho só.
const THREE = globalThis.THREE;
const objeto = new THREE.Object3D();
const tinta = new THREE.Color();
const VOLTA = Math.PI * 2;

const acaso = (i, n = 0) => { // sempre o mesmo para o mesmo número: o efeito não treme de um quadro para o outro
  const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const freia = (p) => 1 - (1 - p) ** 3;
const morro = (p) => Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
const entre = (a, b, p) => a + (b - a) * p;
const parte = (p, de, ate) => Math.min(1, Math.max(0, (p - de) / (ate - de)));

const cubo = (t = 0.16) => new THREE.BoxGeometry(t, t, t);
const material = (opacidade, cor = 0xffffff) =>
  new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: opacidade, side: THREE.DoubleSide, depthWrite: opacidade === 1 });

// Muitas cópias da mesma peça. cores: usadas em rodízio
function enxame(grupo, total, geo, cores, opacidade = 1) {
  const m = new THREE.InstancedMesh(geo, material(opacidade), total);
  m.frustumCulled = false;
  for (let i = 0; i < total; i++) m.setColorAt(i, tinta.set(cores[i % cores.length]));
  grupo.add(m);
  // tamanho: número ou [x, y, z]
  const por = (i, x, y, z, tamanho, rx = 0, ry = 0, rz = 0) => {
    objeto.position.set(x, y, z);
    objeto.rotation.set(rx, ry, rz);
    if (typeof tamanho === 'number') objeto.scale.setScalar(tamanho);
    else objeto.scale.set(...tamanho);
    objeto.updateMatrix();
    m.setMatrixAt(i, objeto.matrix);
    m.instanceMatrix.needsUpdate = true;
  };
  for (let i = 0; i < total; i++) por(i, 0, -9, 0, 0);
  return { m, por, cada: (faz) => { for (let i = 0; i < total; i++) faz(i, i / total); } };
}

function solto(grupo, geo, cor, opacidade = 1) {
  const m = new THREE.Mesh(geo, material(opacidade, cor));
  grupo.add(m);
  return m;
}
const anelNoChao = (grupo, cor, dentro = 0.8, lados = 24) => {
  const m = solto(grupo, new THREE.RingGeometry(dentro, 1, lados).rotateX(-Math.PI / 2), cor, 0.9);
  m.position.y = 0.05;
  return m;
};
// Anel que se abre e some
const abrir = (m, alvo, ate, p) => {
  m.visible = p > 0 && p < 1;
  m.position.set(alvo.x, m.position.y, alvo.z);
  m.scale.setScalar(0.2 + ate * freia(p));
  m.material.opacity = 0.9 * (1 - p);
};
// Blocos que voam para todos os lados a partir do alvo
const espalhar = (e, alvo, p, { raio = 1.8, sobe = 1, cai = 1, tamanho = 1.4 } = {}) => e.cada((i) => {
  const a = i * 2.4;
  const f = freia(p) * raio * (0.5 + 0.5 * acaso(i));
  e.por(i, alvo.x + Math.cos(a) * f * 0.8, alvo.y + (acaso(i, 1) * 1.6 - 0.3) * sobe * freia(p) - cai * p * p, alvo.z + Math.sin(a) * f,
    p > 0 && p < 1 ? tamanho * (1 - p) : 0, a + p * 6, a * 2);
});

const FOGO = ['#fef08a', '#fb923c', '#f97316', '#dc2626'];
const GELO = ['#e0f2fe', '#7dd3fc', '#38bdf8'];

const EFEITOS = {
  // Golpe comum: estilhaços e risco na cor do elemento
  corte({ alvo, cor }) {
    const g = new THREE.Group();
    const cacos = enxame(g, 12, cubo(0.14), ['#ffffff', cor, cor]);
    const risco = solto(g, new THREE.PlaneGeometry(0.1, 1), '#ffffff');
    risco.position.set(alvo.x - 0.7, alvo.y, alvo.z);
    risco.rotation.set(0.8, Math.PI / 2, 0, 'YXZ');
    return [g, (vai, p) => {
      espalhar(cacos, alvo, p, { raio: 1.5 });
      risco.scale.set(1.8 * (1 - p), 1 + 2.4 * freia(p), 1);
      risco.visible = p > 0 && p < 0.7;
    }];
  },

  // Golpe Feroz: o chão racha em volta
  onda({ alvo }) {
    const g = new THREE.Group();
    const aneis = [anelNoChao(g, '#ffffff', 0.7), anelNoChao(g, '#fbbf24', 0.86)];
    const pedras = enxame(g, 14, cubo(0.3), ['#78716c', '#a8a29e', '#57534e']);
    const cacos = enxame(g, 12, cubo(0.16), ['#ffffff', '#fde047']);
    return [g, (vai, p) => {
      abrir(aneis[0], alvo, 2.6, p);
      abrir(aneis[1], alvo, 3.6, parte(p, 0.12, 1));
      pedras.cada((i, f) => {
        const a = f * VOLTA;
        const d = 0.7 + 1.5 * freia(p) * (0.7 + 0.5 * acaso(i));
        pedras.por(i, alvo.x + Math.cos(a) * d, morro(p) * (0.6 + 1.1 * acaso(i, 2)), alvo.z + Math.sin(a) * d, p > 0 ? 1 - p * p : 0, a + p * 7, a);
      });
      espalhar(cacos, alvo, p, { raio: 2 });
    }];
  },

  // Lâmina Ardente: labaredas sobem do corte
  labareda({ alvo }) {
    const g = new THREE.Group();
    const linguas = enxame(g, 16, new THREE.ConeGeometry(0.2, 0.7, 4), FOGO);
    const brasas = enxame(g, 14, cubo(0.12), FOGO);
    return [g, (vai, p) => {
      linguas.cada((i, f) => {
        const t = parte(p, f * 0.3, 0.65 + f * 0.35);
        const z = (f - 0.5) * 2.4; // em linha, no sentido do corte
        linguas.por(i, alvo.x - 0.5 + acaso(i) * 0.7, 0.35 + z * 0.35 + 0.9 * t, alvo.z + z, [morro(t) * 1.2, morro(t) * 1.9, morro(t) * 1.2], 0, i);
      });
      espalhar(brasas, alvo, p, { sobe: 1.8, cai: -0.5 });
    }];
  },

  // Punhalada: dois riscos em X
  corteCruzado({ alvo }) {
    const g = new THREE.Group();
    const riscos = [-0.8, 0.8].map((inclina) => {
      const m = solto(g, new THREE.PlaneGeometry(0.16, 1), inclina < 0 ? '#ffffff' : '#c084fc');
      m.position.set(alvo.x - 0.8, alvo.y, alvo.z);
      m.rotation.set(inclina, Math.PI / 2, 0, 'YXZ');
      return m;
    });
    const cacos = enxame(g, 14, cubo(0.13), ['#ffffff', '#c084fc', '#7c3aed']);
    return [g, (vai, p) => {
      riscos.forEach((m, i) => {
        const t = parte(p, i * 0.22, 0.75 + i * 0.25);
        m.visible = t > 0 && t < 1;
        m.scale.set(2.2 * (1 - t), 3.4 * freia(Math.min(1, t * 3)), 1);
      });
      espalhar(cacos, alvo, parte(p, 0.15, 1), { raio: 1.9 });
    }];
  },

  // Fagulha: bola de fogo que explode
  bolaDeFogo({ alvo, origem }) {
    const g = new THREE.Group();
    const bola = solto(g, new THREE.IcosahedronGeometry(0.34, 0), '#f97316');
    const miolo = solto(g, new THREE.IcosahedronGeometry(0.22, 0), '#fef08a');
    const cauda = enxame(g, 12, cubo(0.26), FOGO);
    const estouro = solto(g, new THREE.IcosahedronGeometry(1, 1), '#fdba74', 0.8);
    const brasas = enxame(g, 24, cubo(0.24), FOGO);
    const anel = anelNoChao(g, '#f97316');
    const em = (t, v) => v.lerpVectors(origem, alvo, t).setY(entre(origem.y, alvo.y, t) + morro(t) * 0.7);
    const v = new THREE.Vector3();
    estouro.position.copy(alvo);
    return [g, (vai, p) => {
      bola.visible = miolo.visible = p === 0;
      em(vai, bola.position);
      miolo.position.copy(bola.position).x -= 0.16;
      bola.rotation.set(vai * 9, vai * 7, 0);
      cauda.cada((i, f) => {
        em(Math.max(0, vai - f * 0.4), v);
        cauda.por(i, v.x, v.y + (acaso(i) - 0.5) * 0.3, v.z + (acaso(i, 1) - 0.5) * 0.3, vai > f * 0.4 && p < 0.3 ? 1.2 * (1 - f) * (1 - p / 0.3) : 0, i, i);
      });
      estouro.visible = p > 0 && p < 0.55;
      estouro.scale.setScalar(0.4 + 1.3 * freia(parte(p, 0, 0.55)));
      estouro.material.opacity = 0.85 * (1 - parte(p, 0.1, 0.55));
      espalhar(brasas, alvo, p, { raio: 2.3, sobe: 1.6, tamanho: 1.6 });
      abrir(anel, alvo, 2.4, p);
    }];
  },

  // Geada: espinhos correm pelo chão e fecham no alvo
  espinhosDeGelo({ alvo, origem }) {
    const g = new THREE.Group();
    const trilha = enxame(g, 9, new THREE.ConeGeometry(0.2, 0.9, 4), GELO);
    const coroa = enxame(g, 9, new THREE.ConeGeometry(0.34, 2.2, 4), GELO, 0.9);
    const cacos = enxame(g, 20, new THREE.OctahedronGeometry(0.14, 0), GELO);
    const chao = anelNoChao(g, '#bae6fd', 0.1);
    return [g, (vai, p) => {
      trilha.cada((i, f) => {
        const t = parte(vai, f * 0.75, f * 0.75 + 0.25) * (1 - parte(p, 0.1, 0.4));
        trilha.por(i, entre(origem.x, alvo.x - 0.6, f), 0.4 * t, entre(origem.z, alvo.z, f) + (i % 2 ? 0.18 : -0.18), t, 0, i, (acaso(i) - 0.5) * 0.6);
      });
      const quebra = parte(p, 0.55, 0.7);
      coroa.cada((i, f) => {
        const a = f * VOLTA;
        const t = freia(parte(p, f * 0.12, f * 0.12 + 0.12)) * (1 - quebra);
        const [c, s] = [Math.cos(a), Math.sin(a)];
        coroa.por(i, alvo.x + c * 0.75, 0.9 * t, alvo.z + s * 0.75, [t, t * (0.8 + 0.5 * acaso(i)), t], s * -0.35, 0, c * 0.35);
      });
      espalhar(cacos, alvo, parte(p, 0.55, 1), { raio: 2.2, sobe: 1.3, tamanho: 2 });
      chao.visible = p > 0;
      chao.position.set(alvo.x, 0.05, alvo.z);
      chao.scale.setScalar(1.6 * freia(parte(p, 0, 0.2)));
      chao.material.opacity = 0.7 * (1 - parte(p, 0.6, 1));
    }];
  },

  // Raio: nuvem escura e três descargas
  relampago({ alvo }) {
    const g = new THREE.Group();
    const TOPO = 4.4;
    const nuvem = enxame(g, 7, cubo(1), ['#475569', '#334155', '#64748b']);
    const descarga = enxame(g, 14, cubo(1), ['#fef9c3', '#fde047']);
    const faiscas = enxame(g, 16, cubo(0.14), ['#fef08a', '#ffffff', '#facc15']);
    const clarao = solto(g, new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), '#fef9c3', 0.8);
    clarao.position.set(alvo.x, 0.05, alvo.z);
    return [g, (vai, p) => {
      const some = 1 - parte(p, 0.65, 1);
      nuvem.cada((i, f) => nuvem.por(i, alvo.x + Math.cos(f * VOLTA) * 0.55, TOPO + acaso(i) * 0.3, alvo.z + (f - 0.43) * 2.4,
        [freia(vai) * some * 0.9, freia(vai) * some * 0.5, freia(vai) * some * 0.8]));
      const vez = Math.floor(p * 5); // 0, 1 e 2 são descargas
      const aceso = p > 0 && vez < 3 ? 1 - ((p * 5) % 1) * 0.8 : 0;
      descarga.cada((i) => {
        // 7 pedaços do céu ao chão; os outros 7 são o brilho em volta
        const k = i % 7;
        const canto = (n) => (n === 0 || n === 7 ? 0 : (acaso(n, vez + 3) - 0.5) * 1.1);
        const [z0, z1] = [canto(k), canto(k + 1)];
        const alto = TOPO / 7;
        const largo = (i < 7 ? 0.3 : 0.12) * aceso;
        descarga.por(i, alvo.x - (i < 7 ? 0 : 0.17), TOPO - (k + 0.5) * alto, alvo.z + (z0 + z1) / 2,
          aceso ? [largo, Math.hypot(alto, z1 - z0) * 1.08, largo] : 0, Math.atan2(z0 - z1, alto));
      });
      clarao.visible = aceso > 0;
      clarao.scale.setScalar(0.8 + aceso * 0.9);
      espalhar(faiscas, { x: alvo.x, y: 0.3, z: alvo.z }, parte(p, 0, 0.8), { raio: 2.2, sobe: 1.4 });
    }];
  },

  // Rajada: três lâminas de vento em sequência
  laminasDeVento({ alvo, origem }) {
    const g = new THREE.Group();
    const lua = () => new THREE.RingGeometry(0.62, 0.95, 14, 1, -1.1, 2.2).scale(0.9, 1.3, 1).rotateY(1.2); // quase de frente para a câmera
    const luas = ['#ffffff', '#a7f3d0', '#5eead4'].map((cor, i) => {
      const m = solto(g, lua(), cor, 0.9);
      m.rotation.x = [-0.7, 0.7 + Math.PI, 0.1][i];
      return m;
    });
    const cacos = enxame(g, 16, cubo(0.12), ['#ffffff', '#99f6e4', '#2dd4bf']);
    return [g, (vai, p) => {
      luas.forEach((m, i) => {
        const chega = vai + p * 1.3 - i * 0.28; // passa pelo alvo e segue
        m.visible = chega > 0 && chega < 1.45;
        m.position.set(entre(origem.x, alvo.x, chega), entre(origem.y, alvo.y, Math.min(1, chega)), entre(origem.z, alvo.z, chega));
        m.scale.setScalar(0.8 + 0.6 * Math.min(1, chega));
        m.material.opacity = 0.95 * (1 - parte(chega, 1.05, 1.45));
      });
      espalhar(cacos, alvo, p, { raio: 2, cai: 0.3 });
    }];
  },

  // Sombra: poça escura e garras que saem dela
  garrasDeSombra({ alvo }) {
    const g = new THREE.Group();
    const poca = solto(g, new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), '#1e1030', 0.9);
    poca.position.set(alvo.x, 0.04, alvo.z);
    const garras = enxame(g, 7, new THREE.ConeGeometry(0.2, 2.4, 4).translate(0, 1.2, 0), ['#3b0764', '#581c87', '#1e1030']);
    const almas = enxame(g, 14, cubo(0.18), ['#a855f7', '#6b21a8', '#1e1030']);
    return [g, (vai, p) => {
      poca.scale.setScalar(Math.max(0.01, 1.7 * freia(vai) * (1 - parte(p, 0.75, 1))));
      garras.cada((i, f) => {
        const a = f * VOLTA;
        const t = freia(parte(p, 0, 0.16)) * (1 - parte(p, 0.6, 0.85));
        const fecha = 0.15 + 0.4 * parte(p, 0.05, 0.4); // dobram para dentro, como uma mão
        const [c, s] = [Math.cos(a), Math.sin(a)];
        garras.por(i, alvo.x + c * 1.15, 0, alvo.z + s * 1.15, [t, t * (0.85 + 0.3 * acaso(i)), t], -s * fecha, 0, c * fecha);
      });
      almas.cada((i, f) => {
        const t = (vai * 0.6 + p * 1.4 + f) % 1;
        const a = i * 2.4 + p * 5;
        almas.por(i, alvo.x + Math.cos(a) * 1.3 * (1 - t * 0.6), t * 2.6, alvo.z + Math.sin(a) * 1.3 * (1 - t * 0.6), morro(t) * vai * (1 - parte(p, 0.7, 1)), a, a);
      });
    }];
  },

  // Clarão: estrela desce e abre uma coluna de luz
  colunaDeLuz({ alvo }) {
    const g = new THREE.Group();
    const estrela = solto(g, new THREE.OctahedronGeometry(0.4, 0), '#fef9c3');
    const coluna = solto(g, new THREE.CylinderGeometry(1, 1, 7, 16, 1, true), '#fef08a', 0.6);
    const miolo = solto(g, new THREE.CylinderGeometry(0.5, 0.5, 7, 12, 1, true), '#ffffff', 0.9);
    const aneis = [anelNoChao(g, '#fde047'), anelNoChao(g, '#ffffff', 0.9)];
    const brilhos = enxame(g, 18, new THREE.OctahedronGeometry(0.12, 0), ['#ffffff', '#fef08a', '#fde047']);
    for (const m of [coluna, miolo]) m.position.set(alvo.x, 3.5, alvo.z);
    return [g, (vai, p) => {
      estrela.visible = p === 0;
      estrela.position.set(alvo.x, entre(5, 0.9, vai * vai), alvo.z);
      estrela.rotation.y = vai * 8;
      const largo = freia(parte(p, 0, 0.2)) * (1 - parte(p, 0.55, 0.95));
      coluna.visible = miolo.visible = largo > 0.01;
      coluna.scale.set(largo * 1.1, 1, largo * 1.1);
      miolo.scale.set(largo * (0.9 + 0.15 * Math.sin(p * 40)), 1, largo);
      abrir(aneis[0], alvo, 2.8, p);
      abrir(aneis[1], alvo, 2.8, parte(p, 0.25, 1));
      brilhos.cada((i, f) => {
        const t = (p * 1.6 + f) % 1;
        brilhos.por(i, alvo.x + Math.cos(i * 2.4) * 1.15, t * 3.6, alvo.z + Math.sin(i * 2.4) * 1.15, p > 0 ? 1.5 * morro(t) * (1 - parte(p, 0.8, 1)) : 0, 0, p * 9);
      });
    }];
  },

  // Brisa: folhas voam até o alvo e viram um redemoinho
  redemoinho({ alvo, origem }) {
    const g = new THREE.Group();
    const folhas = enxame(g, 30, new THREE.PlaneGeometry(0.32, 0.18), ['#4ade80', '#16a34a', '#bbf7d0', '#facc15']);
    const voltas = [0, 1, 2, 3].map((i) => {
      const m = solto(g, new THREE.TorusGeometry(0.5 + i * 0.22, 0.05, 4, 18, 4.6).rotateX(Math.PI / 2), '#ecfdf5', 0.85);
      m.position.set(alvo.x, 0.3 + i * 0.62, alvo.z);
      return m;
    });
    return [g, (vai, p) => {
      const forca = parte(p, 0, 0.15) * (1 - parte(p, 0.75, 1));
      voltas.forEach((m, i) => {
        m.visible = forca > 0;
        m.rotation.y = -p * 22 - i;
        m.scale.setScalar(0.6 + 0.4 * forca);
        m.material.opacity = 0.85 * forca;
      });
      folhas.cada((i, f) => {
        const t = parte(vai, f * 0.4, 0.6 + f * 0.4);
        const a = i * 2.4 + vai * 4 + p * 14;
        const raio = entre(0.25, 0.5 + f * 0.8, t) + 1.4 * parte(p, 0.75, 1);
        folhas.por(i, entre(origem.x, alvo.x, t) + Math.cos(a) * raio, entre(origem.y, 0.2 + f * 2.3, t), entre(origem.z, alvo.z, t) + Math.sin(a) * raio,
          t > 0 ? 1.2 * (1 - parte(p, 0.8, 1)) : 0, a, a * 1.3, i);
      });
    }];
  },

  // Cura: cruzes verdes sobem de cada pessoa
  cruzesDeCura({ alvos }) {
    const g = new THREE.Group();
    const cruz = new THREE.ShapeGeometry(new THREE.Shape([[1, 3], [1, 1], [3, 1], [3, -1], [1, -1], [1, -3], [-1, -3], [-1, -1], [-3, -1], [-3, 1], [-1, 1], [-1, 3]]
      .map(([x, y]) => new THREE.Vector2(x * 0.05, y * 0.05)))).rotateY(-Math.PI / 2); // de frente para a câmera
    const cruzes = enxame(g, alvos.length * 8, cruz, ['#4ade80', '#bbf7d0', '#22c55e']);
    const aneis = alvos.map(() => anelNoChao(g, '#4ade80', 0.82));
    return [g, (vai, p) => {
      aneis.forEach((m, i) => {
        m.position.set(alvos[i].x, 0.05 + 1.7 * parte(p, 0, 0.7), alvos[i].z);
        m.scale.setScalar(0.85 * freia(vai));
        m.material.opacity = 0.9 * (1 - parte(p, 0.4, 0.8));
      });
      cruzes.cada((i) => {
        const [n, k] = [Math.floor(i / 8), i % 8];
        const t = parte(p, k * 0.06, 0.55 + k * 0.06);
        cruzes.por(i, alvos[n].x + Math.cos(k * 2.4) * 0.65, 0.3 + t * 2.1, alvos[n].z + Math.sin(k * 2.4) * 0.65, morro(t) * 1.4);
      });
    }];
  },

  // Cura Maior: coluna dourada em cada pessoa e pétalas caindo sobre o grupo
  chuvaDePetalas({ alvos }) {
    const g = new THREE.Group();
    const petalas = enxame(g, 44, new THREE.CircleGeometry(0.13, 5).scale(1, 1.5, 1), ['#f9a8d4', '#fbcfe8', '#fde68a', '#ffffff']);
    const colunas = alvos.map(({ x, z }) => {
      const m = solto(g, new THREE.CylinderGeometry(0.7, 0.7, 4.5, 14, 1, true), '#fde68a', 0.5);
      m.position.set(x, 2.25, z);
      return m;
    });
    const centro = alvos.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(alvos.length);
    const flor = [anelNoChao(g, '#f472b6', 0.9), anelNoChao(g, '#fde047', 0.93, 6), anelNoChao(g, '#fde047', 0.93, 6)];
    return [g, (vai, p) => {
      const some = 1 - parte(p, 0.7, 1);
      flor.forEach((m, i) => {
        m.position.set(centro.x, 0.05 + i * 0.01, centro.z);
        m.rotation.y = (i === 2 ? Math.PI / 6 : 0) + vai * 1.5 + p * 1.5;
        m.scale.setScalar(2.4 * freia(vai));
        m.material.opacity = 0.9 * some;
      });
      colunas.forEach((m) => {
        const largo = freia(parte(p, 0, 0.2)) * some;
        m.visible = largo > 0.01;
        m.scale.set(largo, 1, largo);
        m.material.opacity = 0.5 * some;
      });
      petalas.cada((i, f) => {
        const t = parte(vai * 0.35 + p * 0.9, f * 0.6, f * 0.6 + 0.55);
        const a = i * 2.4 + t * 3;
        petalas.por(i, centro.x + Math.cos(a) * 1.9 * Math.sqrt(acaso(i)), entre(4, 0.1, t), centro.z + Math.sin(a) * 2.3 * Math.sqrt(acaso(i)),
          t > 0 && t < 1 ? 1.4 * Math.min(1, morro(t) * 3) : 0, a, a * 0.6, i);
      });
    }];
  }
};
export const NOMES_DOS_EFEITOS = Object.keys(EFEITOS);

// alvo e origem: THREE.Vector3 na arena. alvos: quem recebe a cura. cor: do elemento
export function criarEfeito(nome, dados) {
  const [grupo, mover] = EFEITOS[nome](dados);
  grupo.userData.mover = mover;
  mover(0, 0);
  return grupo;
}

// Magia se formando: círculo aos pés e força juntando na ponta da arma
export function criarCarga(cor) {
  const g = new THREE.Group();
  const circulo = [anelNoChao(g, cor, 0.88), anelNoChao(g, cor, 0.86, 3), anelNoChao(g, cor, 0.86, 3)];
  const bola = solto(g, new THREE.IcosahedronGeometry(0.2, 0), cor);
  const graos = enxame(g, 12, cubo(0.1), [cor, '#ffffff']);
  // p: de 0 a 1 no preparo. pes e ponta: lugares na arena
  g.userData.mover = (p, pes, ponta) => {
    circulo.forEach((m, i) => {
      m.position.set(pes.x, 0.05 + i * 0.01, pes.z);
      m.rotation.y = (i === 2 ? Math.PI : 0) + p * 3 * (i ? 1 : -1);
      m.scale.setScalar(1.05 * freia(Math.min(1, p * 2)));
    });
    bola.position.copy(ponta);
    bola.scale.setScalar(0.2 + 1.1 * Math.min(1.1, p) + 0.12 * Math.sin(p * 30));
    bola.rotation.y = p * 8;
    graos.cada((i, f) => {
      const t = (p * 2.2 + f) % 1;
      const d = 1.1 * (1 - t);
      graos.por(i, ponta.x + Math.cos(i * 2.4) * d, ponta.y + (acaso(i) - 0.5) * 2 * d, ponta.z + Math.sin(i * 2.4) * d, morro(t) * 1.3, i, i);
    });
  };
  return g;
}

// Moedas pulam de onde cada inimigo caiu e voam até o grupo. montes: [{ x, z, ouro }]
export function criarMoedas(montes, destino) {
  const g = new THREE.Group();
  const todas = montes.flatMap(({ x, z, ouro }) => Array.from({ length: Math.min(10, ouro) }, () => ({ x, z })));
  const e = enxame(g, todas.length, new THREE.CylinderGeometry(0.17, 0.17, 0.06, 8).rotateZ(Math.PI / 2), ['#facc15', '#fde047', '#eab308']);
  g.userData.mover = (p) => e.cada((i, f) => {
    const { x, z } = todas[i];
    const cai = parte(p, 0, 0.5);
    const voa = parte(p, 0.5 + f * 0.22, 0.78 + f * 0.22) ** 2;
    const a = i * 2.4;
    const d = 1.1 * freia(cai) * (0.4 + 0.6 * acaso(i));
    const quica = cai < 0.65 ? morro(cai / 0.65) * 1.8 : morro((cai - 0.65) / 0.35) * 0.35;
    e.por(i, entre(x + Math.cos(a) * d, destino.x, voa), entre(0.18 + quica, 1, voa) + morro(voa) * 0.8, entre(z + Math.sin(a) * d, destino.z, voa),
      p > 0 && voa < 1 ? 1.25 : 0, 0, i + p * 14);
  });
  g.userData.mover(0);
  return g;
}
