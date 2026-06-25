'use client'

import { useState, useEffect, useCallback } from 'react'
import { Transaction } from '@/lib/types'
import { getTransactions } from '@/lib/storage'
import Dashboard from '@/components/Dashboard'
import TransactionList from '@/components/TransactionList'
import TransactionForm from '@/components/TransactionForm'
import { Plus } from 'lucide-react'

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all')

  const load = useCallback(() => {
    setTransactions(getTransactions())
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = filter === 'all'
    ? transactions
    : transactions.filter((t) => t.type === filter)

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Expense Tracker</h1>
            <p className="text-sm text-gray-400 mt-0.5">Track your AUD spending</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center shadow-lg transition-colors"
          >
            <Plus size={22} />
          </button>
        </div>

        <Dashboard transactions={transactions} />

        <div className="flex gap-2 mb-5">
          {(['all', 'expense', 'income'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium capitalize transition-all ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-500 border border-gray-200 hover:border-blue-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <TransactionList transactions={filtered} onChange={load} />
      </div>

      {showForm && (
        <TransactionForm
          onSave={() => { load(); setShowForm(false) }}
          onClose={() => setShowForm(false)}
        />
      )}
    </main>
  )
}
