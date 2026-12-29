import { abreAoSoltar } from '../core/barra.js';
import { alternarEquipado, guardarItem, inventarioVazio, itemNaMao } from '../core/inventario.js';
import { ESPACOS } from '../data/inventario.js';
import { ITENS } from '../data/itens.js';
import { desenharIcone } from '../render/itens.js';

// Barra retrátil do inventário, embaixo da tela. Abre e fecha com um toque ou puxando a alça.
// aoEquipar(id) é chamado quando muda o que está na mão; id é null com as mãos vazias.
export function criarInventario(aoEquipar) {
  const achar = (id) => document.getElementById(id);
  const barra = achar('inventario');
  const alca = achar('inventario-alca');
  const conteudo = achar('inventario-conteudo');
  const grade = achar('inventario-grade');
  const texto = achar('inventario-texto');
  const equipar = achar('inventario-equipar');

  let dados = inventarioVazio(ESPACOS);
  let escolhido = null;
  let aberta = false;
  let dedo = null;

  const espacos = dados.espacos.map((_, i) => {
    const espaco = document.createElement('button');
    espaco.className = 'espaco';
    espaco.addEventListener('click', () => {
      escolhido = dados.espacos[i] === null ? null : i;
      desenhar();
    });
    grade.appendChild(espaco);
    return espaco;
  });

  function desenhar() {
    espacos.forEach((espaco, i) => {
      const id = dados.espacos[i];
      if ((espaco.dataset.item ?? null) !== id) {
        espaco.replaceChildren();
        if (id === null) delete espaco.dataset.item;
        else {
          espaco.dataset.item = id;
          const icone = document.createElement('canvas');
          desenharIcone(icone, id);
          espaco.appendChild(icone);
        }
      }
      espaco.setAttribute('aria-label', id === null ? 'Espaço vazio' : ITENS[id].nome);
      espaco.classList.toggle('escolhido', i === escolhido);
      espaco.classList.toggle('equipado', i === dados.equipado);
    });
    const item = escolhido === null ? null : ITENS[dados.espacos[escolhido]];
    const nome = document.createElement('b');
    nome.textContent = item?.nome ?? '';
    const vazio = dados.espacos.every((e) => e === null);
    texto.replaceChildren(nome, item?.descricao ?? (vazio ? 'Nenhum item ainda.' : 'Toque em um item.'));
    equipar.hidden = !item;
    equipar.textContent = escolhido !== null && escolhido === dados.equipado ? 'Desequipar' : 'Equipar';
  }

  equipar.addEventListener('click', () => {
    if (escolhido === null) return;
    dados = alternarEquipado(dados, escolhido);
    desenhar();
    aoEquipar(itemNaMao(dados));
  });

  function mudar(abrir) {
    aberta = abrir;
    barra.classList.toggle('aberta', aberta);
    alca.setAttribute('aria-expanded', String(aberta));
  }

  alca.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    dedo = { id: e.pointerId, y: e.clientY };
    alca.setPointerCapture(e.pointerId);
    barra.classList.add('puxando');
  });
  alca.addEventListener('pointermove', (e) => {
    if (dedo?.id !== e.pointerId) return;
    const altura = conteudo.offsetHeight;
    const desce = (aberta ? 0 : altura) + e.clientY - dedo.y;
    barra.style.transform = `translateY(${Math.min(altura, Math.max(0, desce))}px)`;
  });
  const soltar = (e) => {
    if (dedo?.id !== e.pointerId) return;
    const puxou = dedo.y - e.clientY;
    dedo = null;
    barra.classList.remove('puxando');
    barra.style.transform = '';
    mudar(e.type === 'pointerup' ? abreAoSoltar(aberta, puxou) : aberta);
  };
  alca.addEventListener('pointerup', soltar);
  alca.addEventListener('pointercancel', soltar);
  desenhar();

  return {
    fechar: () => mudar(false),
    // Devolve false se não couber
    guardar(id) {
      const novo = guardarItem(dados, id);
      if (!novo) return false;
      dados = novo;
      desenhar();
      return true;
    }
  };
}
