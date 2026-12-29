// Sequências de golpes na batalha, do grupo e dos inimigos.
export const GOLPES_POR_ATAQUE = 2;

// Menor tempo entre dois impactos do inimigo: cabe a janela inteira da esquiva e a tolerância do golpe anterior.
export const RITMO_MINIMO_MS = 520;

// MP por parry. Com os 2 golpes aparados dá 6.
export const MP_POR_PARRY = 3;

// Ataque do grupo: toque na hora certa. antes e depois: folga em volta da hora certa.
// escuta: toque mais cedo que isso é ignorado, para não gastar a tentativa sem querer.
export const JANELA_DE_ATAQUE = { antes: 140, depois: 120, escuta: 350 };

// preparoMs: quanto o quadrado leva para fechar em cada golpe. O segundo é mais rápido.
export const ATAQUE_DO_GRUPO = { preparoMs: [750, 580], recuoMs: 120 };

// Inimigo saindo do golpe que errou o tempo
export const DESVIO_MS = 420;
