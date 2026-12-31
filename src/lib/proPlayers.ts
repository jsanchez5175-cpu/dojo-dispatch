// GHOST RIVAL — lightweight pro-player reference data. Kept separate from the
// full Players tab dossiers (page.tsx) since this only needs enough to seed a
// Sensei prompt, not full bios/timelines.

export interface ProPlayer {
  key: string
  name: string
  flag: string
  main: string
  style: string // one-line playstyle summary Sensei can build a gameplan from
}

export const PRO_PLAYERS: ProPlayer[] = [
  { key: 'endingwalker', name: 'EndingWalker', flag: '🇬🇧', main: 'Ryu', style: 'patient, methodical neutral; never takes risks; wins on anti-air discipline and punish accuracy' },
  { key: 'punk', name: 'Punk', flag: '🇺🇸', main: 'Cammy', style: 'overwhelming confidence, frame-perfect Drive Rush pressure, elite corner carry and reads' },
  { key: 'tokido', name: 'Tokido', flag: '🇯🇵', main: 'JP', style: 'adapts mid-set based on what he sees; patient zoning; gets more dangerous when losing' },
  { key: 'menard', name: 'MenaRD', flag: '🇩🇴', main: 'Blanka', style: 'explosive all-in offense, elite execution, highest damage-per-touch in the world' },
  { key: 'daigo', name: 'Daigo Umehara', flag: '🇯🇵', main: 'Ryu/Ken', style: 'pure fundamentals — purposeful inputs, superior spacing, unmatched mid-set adaptation' },
  { key: 'justinwong', name: 'Justin Wong', flag: '🇺🇸', main: 'Various', style: 'supernatural reads built from decades of experience; uses character-switching as a mind game' },
  { key: 'angrybird', name: 'AngryBird', flag: '🇦🇪', main: 'Ken', style: 'clean pressure, crisp Drive Rush confirms, changes the plan when he sees a pattern' },
  { key: 'nuckledu', name: 'NuckleDu', flag: '🇺🇸', main: 'Guile', style: 'textbook defensive wall — perfectly timed Sonic Booms, frame-perfect Flash Kick, punishes overextension' },
  { key: 'sahara', name: 'Sahara', flag: '🇯🇵', main: 'Ed', style: 'controls space with Psycho Flicker, stays calm, closes rounds out in the corner' },
  { key: 'kawano', name: 'Kawano', flag: '🇯🇵', main: 'Akuma', style: 'all-out attack with low health, big punishes, takes risks on purpose' },
  { key: 'nemo', name: 'Nemo', flag: '🇯🇵', main: 'M. Bison', style: 'creative and a little chaotic, attacks from odd timings, hard to prepare for' },
  { key: 'fuudo', name: 'Fuudo', flag: '🇯🇵', main: 'Ed', style: 'spacing chess — controls where the match happens, punishes any approach before it lands' },
]
