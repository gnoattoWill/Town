// O lado de dentro das casas, cavernas e masmorras. Cada um ocupa um pedaço de uma grade à parte, longe da ilha:
// assim andar, lutar e salvar funcionam lá dentro sem regra especial. Funções puras.
import { GUILDAS } from '../data/guildas.js';
import { inimigosDoBioma } from '../data/inimigos.js';
import { GRUTAS, MASMORRAS, PLANTAS_DE_CASA } from '../data/interiores.js';
import { LUGARES, lerPlanta, pontoDaPlanta } from '../data/lugares.js';

export const INICIO_DE_DENTRO = 400; // primeiro bloco da grade à parte
const FILEIRA = 200; // largura dela, em blocos
const CHAO = '.teg123';
export const MOVEIS = {
  k: 'cama', m: 'mesa', c: 'cadeira', f: 'lareira', s: 'estante', b: 'barril', v: 'vaso', o: 'fogao',
  r: 'rocha', x: 'cristal', w: 'agua', l: 'lava', p: 'coluna', T: 'tocha', U: 'bau',
  h: 'armas', a: 'boneco', j: 'moedas'
};

function plantaDe(c, lugar, bioma) {
  if (c.tipo === 'gruta') return { ambiente: 'caverna', ...GRUTAS[bioma] };
  if (c.tipo === 'masmorra') return { ambiente: 'masmorra', ...MASMORRAS[lugar.dentro] };
  const modelos = PLANTAS_DE_CASA[c.tipo];
  return { ambiente: 'casa', planta: modelos[c.variacao % modelos.length], tesouros: [] };
}

// biomaEm(x, z): bioma daquele ponto da ilha. Devolve { lista, celulas }: celulas é um Map de chaveDe(cx, cz).
export const chaveDe = (cx, cz) => cz * 4096 + cx;
export function montarInteriores(biomaEm) {
  const lista = [];
  const celulas = new Map();
  let cx = INICIO_DE_DENTRO;
  let cz = 2;
  let maisAlto = 0;
  for (const lugar of LUGARES) {
    for (const c of lerPlanta(lugar)) {
      if (!c.porta) continue;
      const biome = biomaEm(c.x, c.z);
      const modelo = plantaDe(c, lugar, biome);
      const { planta } = modelo;
      if (cx + planta[0].length > INICIO_DE_DENTRO + FILEIRA) {
        cx = INICIO_DE_DENTRO;
        cz += maisAlto + 2;
        maisAlto = 0;
      }
      const interior = { id: `${lugar.id}-${c.i}-${c.j}`, ...modelo, bioma: biome, tipo: c.tipo, lugar, variacao: c.variacao, cx, cz, porta: c.porta };
      const tipos = inimigosDoBioma(biome);
      interior.guilda = Object.keys(GUILDAS).find((g) => GUILDAS[g].construcao === c.tipo) ?? null;
      interior.inimigos = [];
      planta.forEach((linha, j) => [...linha].forEach((letra, i) => {
        const [x, z] = pontoDaPlanta(interior, i, j);
        if (letra === 'e') interior.entrada = { x, z };
        if (letra === 'g') interior.mestre = { x, z };
        if ('123'.includes(letra)) {
          interior.inimigos.push({ tipo: letra === '1' ? tipos[0] : tipos[tipos.length - 1], x, z, quantos: letra === '3' ? 3 : 0 });
        }
        celulas.set(chaveDe(cx + i, cz + j), {
          cx: cx + i, cz: cz + j, type: 'land', biome, walkable: CHAO.includes(letra), nivel: 0, nivelTerra: 0, comRampas: false, costa: 0,
          congelado: false, rio: false, praia: false, rampa: false, cantos: [0, 0, 0, 0], piso: null, lugar: null, dentro: interior, letra
        });
      }));
      lista.push(interior);
      cx += planta[0].length + 2;
      maisAlto = Math.max(maisAlto, planta.length);
    }
  }
  return { lista, celulas };
}
