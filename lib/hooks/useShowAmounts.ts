'use client'

/**
 * Whether dollar amounts are on screen. Hidden by default; the eye toggle
 * reveals them for the rest of this browser tab (sessionStorage), so moving
 * between Invoices and Summary doesn't re-hide them, but a new tab starts hidden.
 */
import { useSyncExternalStore } from 'react'
import { formatCurrency } from '@/lib/utils/calculations'

const KEY = 'clearbill.showAmounts'
export const HIDDEN_AMOUNT = '$ •••••'

const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
const read = () => sessionStorage.getItem(KEY) === '1'
const write = (shown: boolean) => {
  if (shown) sessionStorage.setItem(KEY, '1')
  else sessionStorage.removeItem(KEY)
  listeners.forEach((listener) => listener())
}

export function useShowAmounts() {
  const shown = useSyncExternalStore(subscribe, read, () => false)
  return {
    shown,
    toggle: () => write(!shown),
    /** formatCurrency, or a mask while amounts are hidden. */
    money: (amount: number) => (shown ? formatCurrency(amount) : HIDDEN_AMOUNT),
  }
}
