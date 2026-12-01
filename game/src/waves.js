// The 12-wave campaign: composition, pacing and the 3 Herald boss waves.
// SPDX-License-Identifier: MIT

export const TOTAL_WAVES = 12;
export const BOSS_WAVES = [4, 8, 12];

// kind counts per wave: mote, darter, weaver, splitter, bomber.
export const WAVE_TABLE = [
  { mote: 8, darter: 0, weaver: 0, splitter: 0, bomber: 0 },
  { mote: 10, darter: 4, weaver: 0, splitter: 0, bomber: 0 },
  { mote: 10, darter: 6, weaver: 3, splitter: 0, bomber: 0 },
  { mote: 6, darter: 4, weaver: 2, splitter: 0, bomber: 0 }, // + Herald boss
  { mote: 12, darter: 6, weaver: 4, splitter: 2, bomber: 0 },
  { mote: 10, darter: 8, weaver: 5, splitter: 3, bomber: 1 },
  { mote: 12, darter: 8, weaver: 6, splitter: 4, bomber: 2 },
  { mote: 8, darter: 6, weaver: 4, splitter: 3, bomber: 2 }, // + Herald boss
  { mote: 14, darter: 10, weaver: 7, splitter: 5, bomber: 3 },
  { mote: 14, darter: 12, weaver: 8, splitter: 6, bomber: 3 },
  { mote: 16, darter: 12, weaver: 9, splitter: 7, bomber: 4 },
  { mote: 10, darter: 8, weaver: 6, splitter: 5, bomber: 3 }, // + Herald boss (final)
];

export function waveSize(wave) {
  const row = WAVE_TABLE[wave - 1];
  return row.mote + row.darter + row.weaver + row.splitter + row.bomber;
}

export function isBossWave(wave) {
  return BOSS_WAVES.includes(wave);
}

// Build the spawn queue for a wave: shuffled kind list, boss first on boss waves.
export function buildSpawnQueue(wave, rng) {
  const row = WAVE_TABLE[wave - 1];
  const queue = [];
  for (const [kind, count] of Object.entries(row)) {
    for (let i = 0; i < count; i++) queue.push(kind);
  }
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  if (isBossWave(wave)) queue.unshift('herald');
  return queue;
}

// Seconds between spawns: faster as waves climb.
export function spawnInterval(wave) {
  return Math.max(0.35, 1.05 - wave * 0.055);
}
