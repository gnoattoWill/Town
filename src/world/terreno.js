// Mundo em forma de rosca: sair por um lado entra pelo outro. Funções puras.

export const WORLD_SIZE = 150;
export const HALF_WORLD = WORLD_SIZE / 2;

export function wrapCoord(v) {
  let r = (v + HALF_WORLD) % WORLD_SIZE;
  if (r < 0) r += WORLD_SIZE;
  return r - HALF_WORLD;
}

export function wrapRelativeCoord(val, playerVal, size = WORLD_SIZE) {
  const half = size / 2;
  let d = val - playerVal;
  while (d > half) d -= size;
  while (d < -half) d += size;
  return playerVal + d;
}

// Menor distância entre dois pontos, contando a passagem pela borda.
export function distanciaNoMundo(x1, z1, x2, z2) {
  return Math.hypot(wrapRelativeCoord(x1, x2) - x2, wrapRelativeCoord(z1, z2) - z2);
}

export function getTerrainInfoAt(x, z) {
  const wx = wrapCoord(x);
  const wz = wrapCoord(z);
  const u = ((wx + HALF_WORLD) / WORLD_SIZE) * Math.PI * 2;
  const v = ((wz + HALF_WORLD) / WORLD_SIZE) * Math.PI * 2;

  // Ruído periódico para emendar perfeitamente nas bordas
  const h =
    0.38 * Math.sin(u * 2.0 + 0.5) * Math.cos(v * 2.0 - 0.3) +
    0.24 * Math.sin(u * 3.0 - v * 2.0 + 1.1) +
    0.18 * Math.cos(v * 4.0 + u * 1.0) +
    0.1 * Math.sin(u * 5.0 + v * 5.0);

  const riverWave = Math.sin(u * 2.0 + 0.8) * 0.18 + Math.cos(u * 1.0 - 0.4) * 0.12;
  const riverDist = Math.abs(Math.sin(v * 1.0 - riverWave * Math.PI));
  const dOrigin = Math.hypot(wx, wz);

  let biome = 'campo';
  if (wx < -25) biome = 'deserto';
  else if (wx > 25) biome = 'floresta';

  if (h < -0.18 && dOrigin > 9) {
    return { type: 'ocean', biome, walkable: false, height: h };
  }
  if (riverDist < 0.055 && h < 0.5 && dOrigin > 7.5) {
    return { type: 'river', biome, walkable: true, height: h };
  }
  if (h > 0.56 && dOrigin > 10) {
    return { type: 'mountain', biome, walkable: false, height: h };
  }
  return { type: 'land', biome, walkable: true, height: h };
}

export function createBiomeColor(info, gx, gy) {
  const checker = (gx + gy) % 2 === 0 ? 5 : -5;
  if (info.type === 'ocean') return [28 + checker, 98 + checker, 212 + checker];
  if (info.type === 'river') return [56 + checker, 178 + checker, 240 + checker];
  if (info.type === 'mountain') return [116 + checker, 126 + checker, 138 + checker];
  if (info.biome === 'deserto') return [234 + checker, 200 + checker, 120 + checker];
  if (info.biome === 'floresta') return [34 + checker, 122 + checker, 56 + checker];
  return [94 + checker, 186 + checker, 82 + checker];
}
