import { abreAoSoltar } from '../core/barra.js';
import { ESPACOS } from '../data/inventario.js';

// Barra retrátil do inventário, embaixo da tela. Abre e fecha com um toque ou puxando a alça.
export function criarInventario() {
  const barra = document.getElementById('inventario');
  const alca = document.getElementById('inventario-alca');
  const grade = document.getElementById('inventario-grade');
  for (let i = 0; i < ESPACOS; i++) {
    const espaco = document.createElement('div');
    espaco.className = 'espaco';
    grade.appendChild(espaco);
  }

  let aberta = false;
  let dedo = null;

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
    const altura = grade.offsetHeight;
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

  return { fechar: () => mudar(false) };
}
