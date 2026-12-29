// Movimento do grupo no mapa e mira no inimigo próximo. Tudo por tempo, igual em qualquer taxa de quadros.
import { MIRA, MOVIMENTO } from '../data/movimento.js';

// Aproxima a velocidade da desejada: arranca e para suave, mas rápido. alvo e vel: { x, z }
export function acelerar(vel, alvoX, alvoZ, dt) {
  const parando = alvoX === 0 && alvoZ === 0;
  const f = 1 - Math.exp(-(parando ? MOVIMENTO.freio : MOVIMENTO.arranque) * dt);
  vel.x += (alvoX - vel.x) * f;
  vel.z += (alvoZ - vel.z) * f;
  if (parando && Math.hypot(vel.x, vel.z) < 0.05) vel.x = vel.z = 0;
}

// Gira pelo lado mais curto
export function girar(atual, alvo, dt, rapidez = MOVIMENTO.giro) {
  const falta = Math.atan2(Math.sin(alvo - atual), Math.cos(alvo - atual));
  return atual + falta * (1 - Math.exp(-rapidez * dt));
}

// Escolhe em quem mirar. Quem já está na mira fica nela até se afastar mais ou outro chegar bem mais perto,
// para o personagem não ficar trocando de lado. serve(e): dá para lutar com ele agora?
export function escolherAlvo(inimigos, x, z, atual, serve) {
  const distancia = (e) => Math.hypot(e.baseX - x, e.baseZ - z);
  let melhor = null;
  let menor = MIRA.prende;
  for (const e of inimigos) {
    const d = distancia(e);
    if (d < menor && serve(e)) [melhor, menor] = [e, d];
  }
  if (atual && serve(atual)) {
    const d = distancia(atual);
    if (d < MIRA.solta && (!melhor || menor > d * MIRA.troca)) return atual;
  }
  return melhor;
}
