'use client'
// The one place Dojo Pro is sold. Anything opens it: openPay('mag'), or a page coming back with /?pay=mag
import { useEffect, useState } from 'react'
import { billingLive, buyPro, restorePro, prices, proNow, Plan } from '@/lib/billing'

const WHY: Record<string, string> = {
  mag: 'You read the free story. Dojo Pro opens the whole magazine, every month, and all the back issues.',
  sensei: 'That was the welcome. Dojo Pro lets you ask Sensei all day.',
}
export default function DojoPay() {
  const [why, setWhy] = useState<string | null>(null), [p, setP] = useState({ monthly: '$4.99', yearly: '$29.99', live: false }), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  useEffect(() => {
    const on = (e: Event) => { setMsg(''); setWhy((e as CustomEvent).detail || 'pro'); prices().then(setP) }
    addEventListener('dojo:pay', on)
    const q = new URLSearchParams(location.search).get('pay')
    if (q) { history.replaceState(history.state, '', '/'); setTimeout(() => dispatchEvent(new CustomEvent('dojo:pay', { detail: q })), 400) }
    // ask Play at launch, and again whenever the app comes back to the front
    let last = 0
    const ask = () => { if (Date.now() - last < 25000) return; last = Date.now(); restorePro().catch(() => {}) }
    const t = setTimeout(ask, 2500), see = () => { if (!document.hidden) setTimeout(ask, 400) }
    document.addEventListener('visibilitychange', see)
    return () => { removeEventListener('dojo:pay', on); document.removeEventListener('visibilitychange', see); clearTimeout(t) }
  }, [])
  if (why === null) return null
  const run = async (f: () => Promise<boolean>, no: string) => {
    if (busy) return
    setBusy(true); setMsg('')
    try { const ok = await f(); setMsg(ok ? 'You’re in. Welcome to the dojo.' : no); if (ok) setTimeout(() => { if (why === 'mag') location.href = '/mag/index.html'; else setWhy(null) }, 1100) }
    catch (e) { setMsg((e as Error).message || 'Google Play did not answer. Try again.') }
    setBusy(false)
  }
  const buy = (x: Plan) => run(() => buyPro(x), 'Nothing was bought.'), live = billingLive()
  return (
    <div className="dj-full dj-pay" role="dialog" aria-label="Dojo Pro">
      <div className="dj-fh"><h2>Dojo Pro</h2><button className="dj-x" onClick={() => setWhy(null)}>Close</button></div>
      <p className="dj-pl">{WHY[why] || 'Everything in the dojo, open.'}</p>
      <ul><li>Quarter Circle, the whole magazine</li><li>Every back issue and the yearly annual</li><li>Sensei, no limit</li></ul>
      {proNow() ? <p className="dj-pl">You’re a member. Thank you.</p> : live ? <>
        <button className="dj-bar go" disabled={busy} onClick={() => buy('yearly')}><b>{p.yearly} a year</b><small>Best price, and the annual is yours</small></button>
        <button className="dj-bar" disabled={busy} onClick={() => buy('monthly')}><b>{p.monthly} a month</b><small>Stop whenever you like</small></button>
        <p className="dj-note">Renews by itself until you cancel in Google Play. <button className="dj-lk" onClick={() => run(restorePro, 'No membership on this Google account.')}>I already paid</button></p>
      </> : <p className="dj-pl">Memberships are sold in the Android app, from Google Play. Until then this is all open.</p>}
      {msg && <p className="dj-pl" role="status">{msg}</p>}
    </div>
  )
}
