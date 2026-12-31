'use client'
// Tells the plain scripts in /public (the audiobook, the magazine) whether Dojo Pro is for sale here, and owned.
import { useEffect } from 'react'
import { billingLive, initBilling, proNow } from '@/lib/billing'

export default function BookBridge() {
  useEffect(() => {
    const w = window as unknown as { DOJO?: { billingLive: boolean; pro: boolean } }
    const tell = () => { initBilling(); w.DOJO = { billingLive: billingLive(), pro: proNow() } }
    tell()
    // Spanish: the word list and the shared engine, only for people who read Spanish
    if (localStorage.getItem('dojo_lang') === 'es' && !document.getElementById('dj-es')) {
      const add = (src: string, then?: () => void) => { const s = document.createElement('script'); s.src = src; s.id = then ? 'dj-es' : 'dj-i18n'; if (then) s.onload = then; document.head.appendChild(s) }
      add('/es.js', () => add('/aethel-i18n.js'))
    }
    addEventListener('dojo:pro', tell)
    return () => removeEventListener('dojo:pro', tell)
  }, [])
  return null
}
