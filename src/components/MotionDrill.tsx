'use client'
// MOTION DRILL · Dec 28, 2026. Roll the stick, hit punch. It tells you which direction you missed, and how many frames you took.
import { useEffect, useRef, useState } from 'react'
import { knock } from '@/lib/knock'

type Mv = { id: string; name: string; seq: number[]; max: number; hold?: number }
const M: Mv[] = [
  { id: 'qcf', name: 'Fireball', seq: [2, 3, 6], max: 14 },
  { id: 'qcb', name: 'Hurricane kick', seq: [2, 1, 4], max: 14 },
  { id: 'dp', name: 'Dragon punch', seq: [6, 2, 3], max: 14 },
  { id: 'hcf', name: 'Half circle', seq: [4, 1, 2, 3, 6], max: 18 },
  { id: 'chg', name: 'Charge', seq: [4, 6], max: 12, hold: 45 },
  { id: 'sup', name: 'Super', seq: [2, 3, 6, 2, 3, 6], max: 26 },
]
const A: Record<number, string> = { 1: '↙', 2: '↓', 3: '↘', 4: '←', 6: '→', 7: '↖', 8: '↑', 9: '↗' }
const N: Record<number, string> = { 1: 'down-back', 2: 'down', 3: 'down-forward', 4: 'back', 6: 'forward', 7: 'up-back', 8: 'up', 9: 'up-forward' }
const flip = (d: number) => ({ 1: 3, 3: 1, 4: 6, 6: 4, 7: 9, 9: 7 } as Record<number, number>)[d] || d
const best = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem('dojo_motion') || '{}') } catch { return {} } }

export default function MotionDrill() {
  const [mv, setMv] = useState(M[0]), [left, setLeft] = useState(false), [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [dir, setDir] = useState(5), [run, setRun] = useState(0), [b, setB] = useState<Record<string, number>>({}), [last, setLast] = useState<number[]>([])
  const log = useRef<{ d: number; t: number }[]>([]), pad = useRef<HTMLDivElement>(null), nub = useRef<HTMLDivElement>(null)
  useEffect(() => setB(best()), [])
  const seq = left ? mv.seq.map(flip) : mv.seq
  const push = (d: number) => { if (log.current[log.current.length - 1]?.d === d) return; log.current.push({ d, t: performance.now() }); log.current = log.current.slice(-24); setDir(d); if (d !== 5) setLast(l => [...l, d].slice(-9)) }
  const move = (e: React.PointerEvent) => {
    const r = pad.current!.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, l = Math.hypot(x, y), R = r.width * .3, k = Math.min(1, R / (l || 1))
    if (nub.current) nub.current.style.transform = `translate(${x * k}px,${y * k}px)`
    push(l < r.width * .13 ? 5 : [6, 3, 2, 1, 4, 7, 8, 9][(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8])
  }
  const up = () => { if (nub.current) nub.current.style.transform = ''; push(5) }
  const punch = () => {
    const now = performance.now(), L = log.current.filter(x => x.d !== 5)
    let i = L.length - 1, j = seq.length - 1, end = -1, start = -1
    while (i >= 0 && j >= 0) { if (L[i].d === seq[j]) { if (end < 0) end = i; start = i; j-- } i-- }
    log.current = []; setLast([])
    const recent = L.filter(x => now - x.t < 1200).map(x => x.d)
    if (j >= 0) { const miss = seq.find(d => !recent.includes(d)) ?? seq[j]; setRun(0); setMsg({ ok: false, t: recent.length ? `You missed ${N[left ? flip(miss) : miss]} ${A[miss]}` : 'Roll the stick first, then punch.' }); return }
    const from = mv.hold ? L[start + 1]?.t ?? L[start].t : L[start].t, fr = Math.max(1, Math.round((now - from) / 16.67))
    if (mv.hold) { const held = Math.round(((L[start + 1]?.t ?? now) - L[start].t) / 16.67); if (held < mv.hold) { setRun(0); setMsg({ ok: false, t: `Let go too early. You held ${held} frames, it needs about ${mv.hold}.` }); return } }
    if (fr > mv.max + 11) { setRun(0); setMsg({ ok: false, t: `Right motion, too slow: ${fr} frames. Aim for ${mv.max}.` }); return }
    knock(); setRun(r => r + 1); setMsg({ ok: true, t: `${fr} frames.${fr <= mv.max ? ' Clean.' : ' It comes out. Go faster.'}` })
    const o = best(); if (!o[mv.id] || fr < o[mv.id]) { o[mv.id] = fr; setB(o); try { localStorage.setItem('dojo_motion', JSON.stringify(o)) } catch {} }
  }
  return (
    <div className="dj-md">
      <div className="dj-tabs">{M.map(m => <button key={m.id} className={m.id === mv.id ? 'on' : ''} onClick={() => { setMv(m); setMsg(null); setRun(0); log.current = [] }}>{m.name}</button>)}</div>
      <div className="dj-seq" aria-label="The motion">{seq.map((d, i) => <span key={i}>{A[d]}</span>)}<span className="p">Punch</span></div>
      {mv.hold && <p className="dj-note">Hold {left ? 'right' : 'left'} for most of a second first.</p>}
      <div className={'dj-say ' + (msg ? msg.ok ? 'ok' : 'no' : '')} aria-live="polite">{msg ? msg.t : 'Roll it, then hit punch.'}</div>
      <div className="dj-ctl">
        <div className="dj-pad" ref={pad} onPointerDown={e => { try { e.currentTarget.setPointerCapture(e.pointerId) } catch {} move(e) }} onPointerMove={e => { if (e.buttons || e.pointerType !== 'mouse') move(e) }} onPointerUp={up} onPointerCancel={up}>
          {[1, 2, 3, 4, 6, 7, 8, 9].map(d => <i key={d} className={`d${d}${dir === d ? ' on' : ''}`} />)}<div className="nub" ref={nub} />
        </div>
        <button className="dj-pch" onPointerDown={e => { e.preventDefault(); punch() }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') punch() }}>Punch</button>
      </div>
      <div className="dj-hist" aria-hidden="true">{last.map((d, i) => <span key={i}>{A[d]}</span>)}</div>
      <div className="dj-score"><b>{run}</b><span>in a row</span><b>{b[mv.id] || '–'}</b><span>best, in frames</span></div>
      <button className="dj-bar dk" onClick={() => { setLeft(!left); setMsg(null) }}><b>{left ? 'Now facing left' : 'Now facing right'}</b><small>Switch sides</small></button>
      <p className="dj-note">60 frames is one second. This trains the shape and the rhythm on your phone. Your own controller will feel different.</p>
    </div>
  )
}
