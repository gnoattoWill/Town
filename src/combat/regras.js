// Regras puras de batalha: dano e experiência.

export function danoRecebido(bruto, defendendo) {
  return defendendo ? Math.max(2, Math.floor(bruto * 0.45)) : bruto;
}

// Aplica XP e sobe quantos níveis forem necessários. Devolve os níveis ganhos.
export function ganharXp(membro, xp) {
  let niveis = 0;
  membro.xp += xp;
  while (membro.xp >= membro.nextXp) {
    membro.xp -= membro.nextXp;
    membro.level++;
    membro.nextXp = Math.round(membro.nextXp * 1.35);
    membro.maxHp += 15;
    membro.hp = membro.maxHp;
    membro.maxMp += 5;
    membro.mp = membro.maxMp;
    membro.atk += 4;
    niveis++;
  }
  return niveis;
}
