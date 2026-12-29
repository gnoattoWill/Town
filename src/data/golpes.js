// Golpes da batalha, do grupo e dos inimigos. O grupo dá um golpe por ataque.
// Inimigo com ritmo é forte: às vezes emenda um segundo golpe. chance em %, poder é a parte do ATQ em cada golpe.
export const GOLPE_DUPLO = { chance: 60, poder: 0.65 };

// Do anúncio do ataque do inimigo até ele começar a se encolher
export const ANUNCIO_DO_INIMIGO_MS = 380;

// Menor tempo entre dois impactos do inimigo: cabe a janela inteira da esquiva e a tolerância do golpe anterior.
export const RITMO_MINIMO_MS = 520;

export const MP_POR_PARRY = 3;

// Cada parry revida na hora. poder: parte do ATQ. O golpe é sempre físico, sem precisar de toque.
export const CONTRA_ATAQUE = { poder: 1, idaMs: 70, voltaMs: 170 };

// Ataque do grupo: toque na hora certa. antes e depois: folga em volta da hora certa.
// escuta: toque mais cedo que isso é ignorado, para não gastar a tentativa sem querer.
export const JANELA_DE_ATAQUE = { antes: 140, depois: 120, escuta: 300 };

// Quanto o quadrado leva para fechar
export const PREPARO_DO_ATAQUE_MS = 450;

// Estilhaços do golpe comum, na cor do elemento, e o tranco de quem apanha
export const IMPACTO_MS = 300;
export const TRANCO_MS = 230;

// Inimigo saindo do golpe que errou o tempo
export const DESVIO_MS = 420;
