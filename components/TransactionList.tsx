'use client'

import { Transaction } from '@/lib/types'
import { formatAUD, formatDate } from '@/lib/format'
import { deleteTransaction } from '@/lib/storage'
import { Trash2 } from 'lucide-react'

const CATEGORY_ICONS: Record<string, string> = {
  'Salary': '💼',
  'Freelance': '💻',
  'Other Income': '💰',
  'Food & Dining': '🍽️',
  'Transport': '🚗',
  'Shopping': '🛍️',
  'Bills & Utilities': '⚡',
  'Health': '❤️',
  'Entertainment': '🎬',
  'Other Expense': '📦',
}

interface Props {
  transactions: Transaction[]
  onChange: () => void
}

export default function TransactionList({ transactions, onChange }: Props) {
  function handleDelete(id: string) {
    deleteTransaction(id)
    onChange()
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-4xl mb-3">💸</p>
        <p className="font-medium">No transactions yet</p>
        <p className="text-sm mt-1">Tap + to add your first one</p>
      </div>
    )
  }

  // Group by date
  const grouped = transactions.reduce<Record<string, Transaction[]>>((acc, tx) => {
    if (!acc[tx.date]) acc[tx.date] = []
    acc[tx.date].push(tx)
    return acc
  }, {})

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  return (
    <div className="space-y-6">
      {sortedDates.map((date) => (
        <div key={date}>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {formatDate(date)}
          </p>
          <div className="space-y-2">
            {grouped[date].map((tx) => (
              <div
                key={tx.id}
                className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100"
              >
                <span className="text-2xl">{CATEGORY_ICONS[tx.category] ?? '📋'}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{tx.merchant}</p>
                  <p className="text-xs text-gray-400">{tx.category}{tx.note ? ` · ${tx.note}` : ''}</p>
                </div>
                <p className={`font-bold text-sm shrink-0 ${tx.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatAUD(tx.amount)}
                </p>
                <button
                  onClick={() => handleDelete(tx.id)}
                  className="p-1.5 hover:bg-red-50 rounded-lg text-gray-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
