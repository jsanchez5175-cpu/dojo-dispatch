// DOJO PRO: Google Play Billing through the Digital Goods API, the same proven block as Shem and Bon Appétit (Dec 30, 2026).
// It replaces the RevenueCat plan, which never got its key. It works in the Play Store app once that app is the
// Trusted Web Activity shell with playBilling on. Anywhere else billingLive() is false and nothing is locked.
export const PRODUCTS = { monthly: 'dojo_premium', yearly: 'dojo_premium_yearly' } as const
export type Plan = keyof typeof PRODUCTS
const PACKAGE_NAME = 'com.aethelaps.dojodispatch', PLAY = 'https://play.google.com/billing', GRACE = 3 * 864e5
type Bought = { itemId: string; purchaseToken: string }
type Goods = { listPurchases: () => Promise<Bought[]>; getDetails: (s: string[]) => Promise<{ itemId: string; title?: string; price?: { currency: string; value: string } }[]>; acknowledge?: (t: string, k: string) => Promise<void> }
type W = Window & { getDigitalGoodsService?: (u: string) => Promise<Goods>; PaymentRequest?: new (m: unknown[], d: unknown) => { show: () => Promise<{ details?: { purchaseToken?: string; token?: string }; complete: (s: string) => Promise<void> }> } }
const w = () => window as unknown as W
const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const set = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch { /* fine */ } }
const wait = (ms: number) => new Promise(z => setTimeout(z, ms))
const mineOf = (ps: Bought[] | null) => (ps || []).filter(p => (Object.values(PRODUCTS) as string[]).includes(p.itemId))

/** true only where Play can really take a payment. The walls close only then. */
export function billingLive(): boolean { return typeof window !== 'undefined' && typeof w().getDigitalGoodsService === 'function' }
const service = () => w().getDigitalGoodsService!(PLAY)

export function setPro(v: boolean, until = 0) {
  const was = get('dojo_pro') === 'true'
  set('dojo_pro', v ? 'true' : null); set('dojo_pro_until', v && until ? String(until) : null)
  if (was !== v) dispatchEvent(new CustomEvent('dojo:pro', { detail: v }))
}
export function proNow(): boolean {
  if (get('dojo_pro') !== 'true') return false
  const u = Number(get('dojo_pro_until')) || 0
  if (u && Date.now() > u + GRACE) { setPro(false); return false }
  return true
}
/** Is this room open? Members, and everybody where Play is not there to sell a membership. */
export const canOpen = () => !billingLive() || proNow()
export const openPay = (why = '') => dispatchEvent(new CustomEvent('dojo:pay', { detail: why }))

export async function initBilling() { set('dojo_live', billingLive() ? '1' : null) }
export async function isPro(): Promise<boolean> { return proNow() }

export async function prices() {
  const out = { monthly: '$4.99', yearly: '$29.99', live: false }
  if (!billingLive()) return out
  try {
    for (const d of await (await service()).getDetails(Object.values(PRODUCTS))) {
      if (!d.price) continue
      const f = new Intl.NumberFormat(navigator.language || 'en-US', { style: 'currency', currency: d.price.currency || 'USD' }).format(parseFloat(d.price.value))
      if (d.itemId === PRODUCTS.yearly) out.yearly = f; else if (d.itemId === PRODUCTS.monthly) out.monthly = f
      out.live = true
    }
  } catch { /* the list is advice only; buying still works without it */ }
  return out
}

type Check = { valid: true; until: number } | false | null   // null: nobody answered, so nothing is taken away
async function verify(sku: string, purchaseToken: string): Promise<Check> {
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000)
    const r = await fetch('https://fleet-verify.jsanchez5175.workers.dev/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: c.signal, body: JSON.stringify({ packageName: PACKAGE_NAME, sku, purchaseToken, kind: 'sub' }) })
    clearTimeout(t); if (!r.ok) return null
    const j = await r.json()
    return j.valid === true ? { valid: true, until: Number(j.expiry) || 0 } : j.valid === false ? false : null
  } catch { return null }
}
const ack = async (s: Goods, t: string) => { if (typeof s.acknowledge === 'function') { try { await s.acknowledge(t, 'repeatable') } catch { /* the server already did */ } } }

export async function buyPro(plan: Plan = 'yearly'): Promise<boolean> {
  if (!billingLive()) throw new Error('Memberships are sold in the Android app.')
  const sku = PRODUCTS[plan], s = await service()
  // already a member on this Google account: open the door, never sell a second plan
  try { const m = mineOf(await s.listPurchases()); if (m.length) { const v = await verify(m[0].itemId, m[0].purchaseToken); setPro(true, v ? v.until : 0); return true } } catch { /* carry on to the purchase */ }
  const ask = new (w().PaymentRequest!)([{ supportedMethods: PLAY, data: { sku } }], { total: { label: 'Dojo Pro', amount: { currency: 'USD', value: '0' } } })
  let res
  try { res = await ask.show() } catch (e) { if ((e as Error).name === 'AbortError') return false; throw e }
  const token = res.details?.purchaseToken || res.details?.token || ''
  await res.complete('success')
  const v = await verify(sku, token)
  if (v === false) { let still: Bought[] = []; try { await wait(1200); still = mineOf(await s.listPurchases()) } catch { /* asked again at the next launch */ } if (!still.length) return false }
  await ack(s, token); setPro(true, v ? v.until : 0)
  return true
}

/** Play is the source of truth: opens for a live membership, closes when Play says there is none, changes nothing on an error. */
export async function restorePro(): Promise<boolean> {
  if (!billingLive()) return proNow()
  let m: Bought[]
  const s = await service().catch(() => null)
  if (!s) return proNow()
  try {
    m = mineOf(await s.listPurchases())
    // Play can answer "nothing" while it wakes up. Ask again before locking a member out.
    for (const ms of [1500, 3500, 7000]) { if (m.length || !proNow()) break; await wait(ms); m = mineOf(await s.listPurchases()) }
  } catch { return proNow() }
  if (!m.length) { setPro(false); return false }
  let until = 0
  for (const p of m) { await ack(s, p.purchaseToken); const v = await verify(p.itemId, p.purchaseToken); if (v) until = Math.max(until, v.until) }
  setPro(true, until)
  return true
}
