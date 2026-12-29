import { ITENS } from '../data/itens.js';

// Botão que aparece quando há um item ao alcance. aoPegar(item) recebe o item mostrado.
export function criarBotaoPegar(aoPegar) {
  const botao = document.getElementById('pegar');
  let atual = null;
  // pointerup, e não click: vale também com outro dedo no joystick
  botao.addEventListener('pointerup', () => { if (atual) aoPegar(atual); });
  return {
    mostrar(item) {
      if (item === atual) return;
      atual = item;
      botao.hidden = !item;
      if (item) botao.textContent = `Pegar ${ITENS[item.id].nome}`;
    }
  };
}
