'use client'
// Tells the audiobook reader (a plain script in /public) whether Dojo Pro is buyable and owned.
import { useEffect } from 'react'
import { billingLive, isPro } from '@/lib/revenuecat'

export default function BookBridge() {
  useEffect(() => {
    const w = window as unknown as { DOJO?: { billingLive: boolean; pro: boolean } }
    w.DOJO = { billingLive: billingLive(), pro: false }
    if (w.DOJO.billingLive) {
      isPro().then(v => { if (w.DOJO) w.DOJO.pro = !!v }).catch(() => {})
    }
  }, [])
  return null
}
