'use client'
// THE FIGHT MENU · Dec 28, 2026. The front of the app is a versus screen: you, him, and one tap to what beats him.
// Everything is instant: no story, no slow fades. Rooms are listed by plain names.
import { useEffect, useRef, useState, useCallback } from 'react'
import { FIGHTERS, DEC17, byName, Fighter } from '@/lib/fighters'
import { PUNISH_DATA, DRIVE_IMPACT, TIER_GUIDE } from '@/lib/punishData'
import { getMain, setMain, getRival, setRival, getMatchups, bumpMatchup } from '@/lib/dojoStore'
import { knock } from '@/lib/knock'
import TheClimb from './TheClimb'
import PunishFinder from './PunishFinder'
import CharacterDossier from './CharacterDossier'
import RivalRadar from './RivalRadar'
import LabPlaylist from './LabPlaylist'
import FrameFlashcards from './FrameFlashcards'
import VoiceDebrief from './VoiceDebrief'
import GhostRival from './GhostRival'
import CommunityTierList from './CommunityTierList'
import MotionDrill from './MotionDrill'
import DojoPay from './DojoPay'
import { NewsletterTab, RosterTab, SenseiTab, MetaTab, PredictorTab, QuizTab, EventsTab, PlayersTab, ResultsTab } from './rooms'

type RoomId = 'match' | 'punish' | 'roster' | 'challenger' | 'motion' | 'lab' | 'flashcards' | 'quiz' | 'predictor' | 'climb' | 'rivals' | 'debrief' | 'ghost' | 'sensei' | 'newsletter' | 'events' | 'players' | 'results' | 'meta' | 'tierlist'
const ROOMS: { id: RoomId; name: string; line: string; stage: string }[] = [
  { id: 'match', name: 'This fight', line: 'What beats them, right now', stage: 'ring' },
  { id: 'punish', name: 'Every punish', line: 'You blocked it. Now what?', stage: 'ring' },
  { id: 'rivals', name: 'Scout them first', line: 'Your record, and a plan before you queue', stage: 'ring' },
  { id: 'roster', name: 'All 32 fighters', line: 'Strengths, weak spots, first combo', stage: 'ring' },
  { id: 'challenger', name: 'New fighters', line: 'Yasmine, Arjun and Ingrid, day one', stage: 'ring' },
  { id: 'motion', name: 'Motion drill', line: 'Quarter circles and dragon punches, timed in frames', stage: 'dojo' },
  { id: 'lab', name: 'Tonight’s routine', line: 'Built from the fights you lose', stage: 'dojo' },
  { id: 'flashcards', name: 'Punish flashcards', line: 'Until you know them cold', stage: 'dojo' },
  { id: 'quiz', name: 'Quiz', line: 'Pros, patches and records', stage: 'dojo' },
  { id: 'climb', name: 'Log a session', line: 'Points, wins, losses, your line going up', stage: 'gym' },
  { id: 'debrief', name: 'Say what went wrong', line: 'Talk, it types. Stays on this phone', stage: 'gym' },
  { id: 'ghost', name: 'Fight like a pro', line: 'How they would play your fighter', stage: 'gym' },
  { id: 'sensei', name: 'Ask Sensei', line: 'Any question about the game', stage: 'dojo' },
  { id: 'newsletter', name: 'News', line: 'What happened, and what it means', stage: 'subway' },
  { id: 'events', name: 'Events and streams', line: 'Where to go, what to watch', stage: 'subway' },
  { id: 'players', name: 'The pros', line: 'Who they are and who they play', stage: 'subway' },
  { id: 'results', name: 'Results', line: 'Who won what', stage: 'subway' },
  { id: 'meta', name: 'Tiers and patches', line: 'Who is strong, what changed', stage: 'subway' },
  { id: 'tierlist', name: 'Vote on the tiers', line: 'Your list against everyone’s', stage: 'subway' },
  { id: 'predictor', name: 'Who wins?', line: 'Pick two, see the odds', stage: 'subway' },
]
const MENUS: { id: string; name: string; line: string; stage: string; rooms: RoomId[] }[] = [
  { id: 'fight', name: 'Fight', line: 'Punishes and fighters', stage: 'ring', rooms: ['match', 'punish', 'rivals', 'roster', 'challenger'] },
  { id: 'train', name: 'Train', line: 'Hands, eyes, routine', stage: 'dojo', rooms: ['motion', 'lab', 'flashcards', 'quiz'] },
  { id: 'log', name: 'Log', line: 'Your wins and losses', stage: 'gym', rooms: ['climb', 'debrief', 'ghost'] },
  { id: 'scene', name: 'Scene', line: 'News, pros, tiers', stage: 'subway', rooms: ['newsletter', 'meta', 'events', 'players', 'results', 'tierlist', 'predictor'] },
]
const BOOK = { name: 'The audiobook', line: 'How the game was made, read to you' }
const room = (id: string) => ROOMS.find(r => r.id === id)!
type W = Window & { FAB?: { shelf: () => void }; DOJOMENU?: unknown; DOJOSTICK?: (box: HTMLElement, o: { items: string[]; press: (i: number) => void }) => Promise<{ stop: () => void } | null> }

const Face = ({ f }: { f: Fighter }) => <img src={`/characters/s/${f.id}.webp`} alt="" draggable={false} />

/* "cr.MP xx DR, st.MP xx Tatsu" in words a new player can read, one tile a step */
function steps(c: string) {
  return c.split(/,| xx /).map(s => s.trim()).filter(Boolean).map(s => s
    .replace(/\bcr\.(\w+)/g, 'crouch $1').replace(/\bst\.(\w+)/g, 'stand $1').replace(/\bj\.(\w+)/g, 'jump $1')
    .replace(/\bHP\b/g, 'heavy punch').replace(/\bMP\b/g, 'medium punch').replace(/\bLP\b/g, 'light punch')
    .replace(/\bHK\b/g, 'heavy kick').replace(/\bMK\b/g, 'medium kick').replace(/\bLK\b/g, 'light kick')
    .replace(/\bDR\b/g, 'Drive Rush').replace(/\bSA([123])\b/g, 'Super $1'))
}

function Select({ title, now, pick, close }: { title: string; now: string; pick: (f: Fighter) => void; close: () => void }) {
  return (
    <div className="dj-full" role="dialog" aria-label={title}>
      <div className="dj-fh"><h2>{title}</h2><button className="dj-x" onClick={close}>Close</button></div>
      <div className="dj-cells">
        {FIGHTERS.map(f => (
          <button key={f.id} className={f.name === now ? 'on' : ''} style={{ ['--c' as string]: f.color }} onClick={() => { knock(); pick(f) }}>
            <span className="fc"><Face f={f} /></span><b>{f.name}</b>
          </button>
        ))}
      </div>
    </div>
  )
}

function Match({ me, him, ask, go }: { me: Fighter; him: Fighter; ask: (p: string) => void; go: (r: RoomId) => void }) {
  const [, redraw] = useState(0)
  const mu = getMatchups(me.name).find(m => m.vs === him.name) || { wins: 0, losses: 0 }
  const p = PUNISH_DATA.find(d => d.character === him.name)
  const log = (won: boolean) => { knock(); bumpMatchup(me.name, him.name, won); redraw(x => x + 1) }
  return (
    <div className="dj-match">
      <section>
        <h3>{him.name} leaves these open</h3>
        {p ? p.entries.map(e => (
          <div className={'dj-pun ' + e.tier} key={e.move}>
            <b>{e.move}</b><p>{e.situation}</p><i>{e.tier === 'launch' ? 'Everything you have' : e.tier === 'heavy' ? 'Heavy combo' : e.tier === 'medium' ? 'Medium combo' : 'Quick punish'}</i>
          </div>
        )) : <>
          {him.weaknesses.map(w => <div className="dj-pun medium" key={w}><b>{w}</b></div>)}
          <p className="dj-note">Exact punishes for {him.name} are not in the list yet. These are the weak spots.</p>
        </>}
        <div className="dj-pun light"><b>{DRIVE_IMPACT.title}</b>{DRIVE_IMPACT.lines.map(l => <p key={l}>{l}</p>)}</div>
      </section>
      <section>
        <h3>Your first combo with {me.name}</h3>
        <ol className="dj-combo">{steps(me.combo).map((s, i) => <li key={i}>{s}</li>)}</ol>
        <p className="dj-note">{TIER_GUIDE.medium.replace(/≈ \+6 to \+7 — /, 'Use it on anything marked medium or better: ')}</p>
      </section>
      <section>
        <h3>Changed on December 17</h3>
        <p><strong>{him.name}.</strong> {DEC17[him.id]}</p>
        {me.id !== him.id && <p><strong>{me.name}.</strong> {DEC17[me.id]}</p>}
      </section>
      <section>
        <h3>You against {him.name}</h3>
        <div className="dj-score"><b>{mu.wins}</b><span>won</span><b>{mu.losses}</b><span>lost</span></div>
        <div className="dj-two"><button className="dj-btn" onClick={() => log(true)}>I won</button><button className="dj-btn dk" onClick={() => log(false)}>I lost</button></div>
      </section>
      <button className="dj-bar red" onClick={() => ask(`I play ${me.name} and I am about to fight ${him.name}${mu.wins + mu.losses ? ` (I am ${mu.wins}-${mu.losses} against that fighter)` : ''}. Give me a tight plan: what to respect, what to punish, and one habit to look for.`)}><b>Ask Sensei for a plan</b></button>
      <button className="dj-bar dk" onClick={() => go('punish')}><b>Punishes for the others</b></button>
      <p className="dj-note">Frame numbers are close, not exact. Check them in training mode.</p>
    </div>
  )
}

function Panel({ press }: { press: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null), cb = useRef(press)
  cb.current = press
  const [flat, setFlat] = useState(false)
  useEffect(() => {
    let s: { stop: () => void } | null = null, dead = false
    const w = window as W
    const run = () => w.DOJOSTICK && box.current && w.DOJOSTICK(box.current, { items: PANEL, press: i => cb.current(i) }).then(r => { if (!r) setFlat(true); else if (dead) r.stop(); else s = r })
    if (w.DOJOSTICK) run()
    else { const j = document.createElement('script'); j.src = '/stick-panel.js'; j.onload = run; j.onerror = () => setFlat(true); document.head.appendChild(j) }
    return () => { dead = true; s?.stop() }
  }, [])
  return flat ? <div className="dj-flat">{PANEL.map((n, i) => <button key={n} className="dj-bar" onClick={() => press(i)}><b>{n}</b></button>)}</div> : <div className="dj-panel" ref={box} />
}
const PANEL = ['Fight', 'Train', 'Log', 'Sensei', 'Scene', 'Find']

export default function FightMenu() {
  const [at, setAt] = useState<RoomId | null>(null)
  const [menu, setMenu] = useState<string | null>(null)
  const [pop, setPop] = useState<null | 'me' | 'him' | 'panel' | 'find'>(null)
  const [me, setMe] = useState<Fighter>(byName('Ryu')), [him, setHim] = useState<Fighter>(byName('Ken'))
  const [prompt, setPrompt] = useState<string | null>(null), [q, setQ] = useState(''), [hit, setHit] = useState(0)
  useEffect(() => { setMe(byName(getMain())); setHim(byName(getRival())) }, [])
  const st = useRef({ at, menu, pop }); st.current = { at, menu, pop }

  const push = () => { try { if (!(history.state && history.state.dj)) history.pushState({ ...history.state, dj: 1 }, '') } catch {} }
  const go = useCallback((r: RoomId) => { knock(); setPop(null); setAt(r); setHit(x => x + 1); push(); requestAnimationFrame(() => scrollTo(0, 0)) }, [])
  const open = (m: string) => { knock(); setPop(null); setAt(null); setMenu(m); setHit(x => x + 1); push(); requestAnimationFrame(() => scrollTo(0, 0)) }
  const home = () => { setPop(null); setAt(null); setMenu(null); setHit(x => x + 1); scrollTo(0, 0) }
  const back = useCallback(() => {
    const s = st.current
    if (s.pop) setPop(null)
    else if (s.at) { const m = MENUS.find(m => m.rooms.includes(s.at!)); setAt(null); setMenu(m ? m.id : null) }
    else setMenu(null)
    scrollTo(0, 0)
  }, [])
  const ask = (p: string) => { setPrompt(p); go('sensei') }
  const book = () => { setPop(null); (window as W).FAB?.shelf() }
  const press = (i: number) => { const id = PANEL[i]; if (id === 'Find') setPop('find'); else if (id === 'Sensei') go('sensei'); else open(id.toLowerCase()) }

  useEffect(() => {
    (window as W).DOJOMENU = { finder: () => { setQ(''); setPop('find'); push() }, ring: () => { setPop('panel'); push() }, back, room: () => !!(st.current.at || st.current.menu) }
    const pop = () => { const s = st.current; if (s.pop || s.at || s.menu) { const more = !!(s.pop ? s.at || s.menu : s.at); back(); if (more) push() } }
    addEventListener('popstate', pop); return () => removeEventListener('popstate', pop)
  }, [back])
  useEffect(() => { document.documentElement.classList.toggle('dj-pop', !!pop) }, [pop])

  const r = at ? room(at) : null, m = menu ? MENUS.find(x => x.id === menu)! : null, stage = r?.stage || m?.stage || 'ring'
  // finds words in the language on the screen, with or without accents
  const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const tr = (s: string) => (typeof window !== 'undefined' && (window as unknown as { AethelI18N?: { T: (s: string) => string } }).AethelI18N?.T(s)) || s
  const hits = ROOMS.filter(x => plain([x.name, x.line, x.id, tr(x.name), tr(x.line)].join(' ')).includes(plain(q.trim())))
  const fh = q.trim().length > 1 ? FIGHTERS.filter(f => f.name.toLowerCase().includes(q.trim().toLowerCase())) : []
  return (
    <div className={'dj ' + (r ? 'in' : '')}>
      <div className="dj-stage" style={{ backgroundImage: `url(/art/stage/${stage}.jpg)` }} />
      {hit > 0 && <div className="dj-hit" key={hit} aria-hidden="true" />}

      {!r && !m && (
        <main className="dj-front">
          <h1 className="sr">Dojo Dispatch</h1>
          <div className="dj-vs">
            <button className="a" style={{ ['--c' as string]: me.color }} onClick={() => { knock(); setPop('me'); push() }} aria-label={`You play ${me.name}. Change`}><Face f={me} /><span><em>You</em><b>{me.name}</b></span></button>
            <button className="b" style={{ ['--c' as string]: him.color }} onClick={() => { knock(); setPop('him'); push() }} aria-label={`Fighting ${him.name}. Change`}><Face f={him} /><span><em>Tap who you’re fighting</em><b>{him.name}</b></span></button>
            <i aria-hidden="true">VS</i>
          </div>
          <button className="dj-bar go" onClick={() => go('match')}><b>What beats {him.name}</b><small>Punishes, your combo, your record</small></button>
          <a className="dj-bar dj-mag" href="/mag/index.html"><img src="/mag/p/gs11.jpg" alt="" /><b>Quarter Circle</b><small>Our magazine. January is out</small></a>
          {MENUS.map((x, i) => <button key={x.id} className="dj-bar" style={{ ['--i' as string]: i }} onClick={() => open(x.id)}><b>{x.name}</b><small>{x.line}</small></button>)}
          <button className="dj-bar red" onClick={() => go('sensei')}><b>Sensei</b><small>Ask anything</small></button>
          <a className="dj-bar dk" href="/year2027.html"><b>Your 2027</b><small>One thing a month. Turn it over when you have done it</small></a>
          <a className="dj-bar dk" href="/prizes.html"><b>Prize counter</b><small>A claw machine, our other apps, the shop</small></a>
          <p className="dj-note"><button className="dj-lang" data-noi18n="" onClick={() => { const es = localStorage.getItem('dojo_lang') === 'es'; localStorage.setItem('dojo_lang', es ? 'en' : 'es'); location.reload() }}>Español / English</button> <a href="/privacy">Privacy</a> Fan-made. Not connected to Capcom.</p>
        </main>
      )}

      {!r && m && (
        <main className="dj-front sub">
          <h1>{m.name}</h1>
          {m.rooms.map((id, i) => <button key={id} className={'dj-bar' + (i ? '' : ' go')} onClick={() => go(id)}><b>{room(id).name}</b><small>{room(id).line}</small></button>)}
          {m.id === 'scene' && <button className="dj-bar dk" onClick={book}><b>{BOOK.name}</b><small>{BOOK.line}</small></button>}
        </main>
      )}

      {r && (
        <main className="dj-room" key={r.id}>
          <header><h1>{r.id === 'match' ? `${me.name} vs ${him.name}` : r.name}</h1>{r.id !== 'motion' && <p>{r.line}</p>}</header>
          <div className="dj-body">
            {r.id === 'match' && <Match me={me} him={him} ask={ask} go={go} />}
            {r.id === 'punish' && <PunishFinder onAskSensei={ask} />}
            {r.id === 'rivals' && <RivalRadar onAskSensei={ask} />}
            {r.id === 'roster' && <RosterTab />}
            {r.id === 'challenger' && <CharacterDossier onAskSensei={ask} />}
            {r.id === 'motion' && <MotionDrill />}
            {r.id === 'lab' && <LabPlaylist onAskSensei={ask} />}
            {r.id === 'flashcards' && <FrameFlashcards />}
            {r.id === 'quiz' && <QuizTab />}
            {r.id === 'climb' && <TheClimb />}
            {r.id === 'debrief' && <VoiceDebrief />}
            {r.id === 'ghost' && <GhostRival onAskSensei={ask} />}
            {r.id === 'sensei' && <SenseiTab pendingPrompt={prompt} onConsumePrompt={() => setPrompt(null)} />}
            {r.id === 'newsletter' && <NewsletterTab />}
            {r.id === 'events' && <EventsTab />}
            {r.id === 'players' && <PlayersTab />}
            {r.id === 'results' && <ResultsTab />}
            {r.id === 'meta' && <MetaTab />}
            {r.id === 'tierlist' && <CommunityTierList />}
            {r.id === 'predictor' && <PredictorTab />}
          </div>
        </main>
      )}

      {(pop === 'me' || pop === 'him') && <Select title={pop === 'me' ? 'Who do you play?' : 'Who is it?'} now={pop === 'me' ? me.name : him.name} close={() => setPop(null)}
        pick={f => { if (pop === 'me') { setMain(f.name); setMe(f); setPop(null) } else { setRival(f.name); setHim(f); setPop(null); go('match') } }} />}
      {pop === 'panel' && <div className="dj-full pan" role="dialog" aria-label="Every room"><div className="dj-fh"><h2>Hit a button</h2><button className="dj-x" onClick={() => setPop(null)}>Close</button></div><Panel press={press} /></div>}
      {pop === 'find' && <div className="dj-full" role="dialog" aria-label="Find"><div className="dj-fh"><h2>Find</h2><button className="dj-x" onClick={() => setPop(null)}>Close</button></div>
        <input className="dj-q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="punish, combo, Cammy, news…" aria-label="Search rooms and fighters" />
        {fh.map(f => <button key={f.id} className="dj-bar go" onClick={() => { setRival(f.name); setHim(f); go('match') }}><b>Beat {f.name}</b></button>)}
        {hits.map(x => <button key={x.id} className="dj-bar" onClick={() => go(x.id)}><b>{x.name}</b><small>{x.line}</small></button>)}
        {'magazine quarter circle reviews streamers zelda news back issues'.includes(q.trim().toLowerCase()) && <a className="dj-bar dk" href="/mag/index.html"><b>Quarter Circle</b><small>Our magazine: news, reviews, streamers, combos</small></a>}
        {'prize counter claw machine shop store follow other apps links'.includes(q.trim().toLowerCase()) && <a className="dj-bar dk" href="/prizes.html"><b>Prize counter</b><small>A claw machine, our other apps, the shop</small></a>}
        {'2027 year month new year'.includes(q.trim().toLowerCase()) && <a className="dj-bar dk" href="/year2027.html"><b>Your 2027</b><small>One thing a month</small></a>}
        {'audiobook book listen'.includes(q.trim().toLowerCase()) && <button className="dj-bar dk" onClick={book}><b>{BOOK.name}</b><small>{BOOK.line}</small></button>}
        {!hits.length && !fh.length && <p className="dj-note">Nothing by that name. <button className="dj-lk" onClick={() => ask(q)}>Ask Sensei instead</button></p>}
      </div>}

      <DojoPay />
      <nav className="dj-nav" id="skyNav" aria-label="Main">
        <button onClick={() => { knock(); home() }} className={!r && !m ? 'on' : ''}><img src="/art/stage/i-gloves.webp" alt="" /><span>Versus</span></button>
        <button onClick={() => open('fight')} className={(r ? MENUS[0].rooms.includes(r.id) : menu === 'fight') ? 'on' : ''}><img src="/art/stage/i-wraps.webp" alt="" /><span>Fight</span></button>
        <button id="cwNav" onClick={() => { knock(); setPop('panel'); push() }} aria-label="Every room"><img src="/art/stage/stick.webp" alt="" /></button>
        <button onClick={() => open('train')} className={(r ? MENUS[1].rooms.includes(r.id) : menu === 'train') ? 'on' : ''}><img src="/art/stage/i-bag.webp" alt="" /><span>Train</span></button>
        <button onClick={() => go('sensei')} className={at === 'sensei' ? 'on' : ''}><img src="/art/stage/i-belt.webp" alt="" /><span>Sensei</span></button>
      </nav>
    </div>
  )
}
