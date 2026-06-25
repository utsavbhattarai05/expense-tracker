import { Transaction } from './types'

const KEY = 'expense_tracker_transactions'

export function getTransactions(): Transaction[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveTransaction(tx: Transaction): void {
  const all = getTransactions()
  all.unshift(tx)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function deleteTransaction(id: string): void {
  const all = getTransactions().filter((t) => t.id !== id)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
