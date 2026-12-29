// Regras puras de batalha: dano e experiência.

export function danoRecebido(bruto, defendendo) {
  return defendendo ? Math.max(2, Math.floor(bruto * 0.45)) : bruto;
}

export const GANHO_POR_NIVEL = { hp: 15, mp: 5, atk: 4 };

// Aplica XP e sobe quantos níveis forem necessários. Devolve os níveis ganhos.
export function ganharXp(membro, xp) {
  let niveis = 0;
  membro.xp += xp;
  while (membro.xp >= membro.nextXp) {
    membro.xp -= membro.nextXp;
    membro.level++;
    membro.nextXp = Math.round(membro.nextXp * 1.35);
    membro.maxHp += GANHO_POR_NIVEL.hp;
    membro.hp = membro.maxHp;
    membro.maxMp += GANHO_POR_NIVEL.mp;
    membro.mp = membro.maxMp;
    membro.atk += GANHO_POR_NIVEL.atk;
    niveis++;
  }
  return niveis;
}

// O que mudou ao subir de nível, para mostrar na tela. antes: cópia do membro de antes do XP.
export function ganhosDeNivel(antes, membro) {
  if (membro.level === antes.level) return null;
  return {
    nome: membro.name,
    de: antes.level,
    para: membro.level,
    vida: membro.maxHp - antes.maxHp,
    mp: membro.maxMp - antes.maxMp,
    atk: membro.atk - antes.atk
  };
}

// Reparte o dano de um ataque entre os golpes, sem perder nada no arredondamento. O último é o mais forte.
export function dividirDano(total, golpes) {
  return Array.from({ length: golpes }, (_, i) => Math.floor((total * (i + 1)) / golpes) - Math.floor((total * i) / golpes));
}
