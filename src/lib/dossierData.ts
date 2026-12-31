// NEW CHARACTER DOSSIERS — data-driven so a new DLC drop is a data edit,
// not a rebuild. Ingrid is authored from classic-kit knowledge; verify her
// SF6 kit in-game and adjust. "Yasmien" slots are marked EDIT-ME — fill from
// in-game once you've played her (name/kit unverified at build time).

export interface Dossier {
  id: string
  name: string
  tagline: string
  archetype: string
  verified: boolean            // false = fields need in-game confirmation
  gameplan: string[]           // playing AS them
  keyTools: { name: string; why: string }[]
  counterplay: string[]        // playing AGAINST them
  dayOne: string[]             // first-hour learning path
  senseiPrompts: string[]
}

export const DOSSIERS: Dossier[] = [
  {
    id: 'ingrid',
    name: 'Ingrid',
    tagline: 'The Eternal Goddess returns',
    archetype: 'Mobile mix-up / install (classic kit: Sun-based teleports & counters — verify SF6 version in-game)',
    verified: false,
    gameplan: [
      'Control mid-range with her sun projectile, then convert fear of it into walk-up pressure.',
      'Use her mobility specials to reposition and cross up — she wins by making you guess sides.',
      'Build toward her install/power-up state and cash it in for extended pressure sequences.',
    ],
    keyTools: [
      { name: 'Sun Shot (projectile)', why: 'Screen control and plus-frame setups — her turns start here.' },
      { name: 'Sun Arch / mobility special', why: 'The side-switch threat that makes her offense ambiguous.' },
      { name: 'Counter / parry tool', why: 'Punishes autopilot pressure — respect it or feed it.' },
    ],
    counterplay: [
      'Hold your ground on side-switches — premium anti-airs and autocorrect DPs beat the acrobatics.',
      'Do not throw out predictable strings; her counter tool farms autopilot offense.',
      'When she installs, play patient — the install has a clock. Make her spend it on your block.',
    ],
    dayOne: [
      'Training mode: 15 minutes on her fireball spacing — learn where it is plus on block.',
      'Learn one BnB from her main confirm starter and one Punish Counter combo.',
      'Ranked set: play 10 matches using only fireball + normals. Add mobility mix-ups after.',
    ],
    senseiPrompts: [
      'Build me a day-one Ingrid gameplan for ranked.',
      'What are Ingrid\'s weaknesses and how do opponents exploit them?',
      'Give me a 20-minute Ingrid training-mode routine.',
    ],
  },
  // Yasmine and Arjun are filled from the roster file (their profile, strengths and weak spots) by CharacterDossier's fallback below.
]

import { FIGHTERS, DEC17 } from './fighters'
for (const id of ['arjun', 'yasmine']) {
  const f = FIGHTERS.find(x => x.id === id)!
  DOSSIERS.unshift({
    id, name: f.name, tagline: f.type, archetype: f.profile, verified: false,
    gameplan: f.strengths.map(s => `Lean on this: ${s}.`),
    keyTools: [{ name: 'First combo to learn', why: f.combo }, { name: 'Changed on December 17', why: DEC17[id] }],
    counterplay: f.weaknesses.map(s => `Make it matter: ${s}.`),
    dayOne: ['Fifteen minutes in training mode on the combo above, both sides.', 'Find which special is unsafe on block. That is what other players will fish for.', 'Ten matches with normals and anti-airs only, then add the rest.'],
    senseiPrompts: [`Build me a day one ${f.name} plan for ranked.`, `How do I fight against ${f.name}?`],
  })
}
