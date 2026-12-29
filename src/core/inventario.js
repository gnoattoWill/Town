// O que o jogador carrega. Funções puras: cada uma devolve um inventário novo.

export const inventarioVazio = (total) => ({ espacos: Array(total).fill(null), equipado: null });

// Põe o item no primeiro espaço livre. Devolve null se não couber.
export function guardarItem(inventario, id) {
  const livre = inventario.espacos.indexOf(null);
  if (livre < 0) return null;
  return { ...inventario, espacos: inventario.espacos.map((e, i) => (i === livre ? id : e)) };
}

// "equipado" é o número do espaço. Equipar o que já está na mão desequipa.
export function alternarEquipado(inventario, espaco) {
  if (inventario.espacos[espaco] === null) return inventario;
  return { ...inventario, equipado: inventario.equipado === espaco ? null : espaco };
}

export const itemNaMao = ({ espacos, equipado }) => (equipado === null ? null : espacos[equipado]);

// O item mais perto do jogador, se algum estiver ao alcance
export function itemPerto(itens, x, z, alcance) {
  let perto = null;
  let menor = alcance;
  for (const item of itens) {
    const d = Math.hypot(item.x - x, item.z - z);
    if (d <= menor) [perto, menor] = [item, d];
  }
  return perto;
}
