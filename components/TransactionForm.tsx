'use client'

import { useState } from 'react'
import { Transaction, TransactionType, Category, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/types'
import { generateId, saveTransaction } from '@/lib/storage'
import { today } from '@/lib/format'
import { X } from 'lucide-react'
import ReceiptScanner from './ReceiptScanner'

interface Props {
  onSave: (tx: Transaction) => void
  onClose: () => void
  prefill?: { amount?: number; merchant?: string; date?: string }
}

export default function TransactionForm({ onSave, onClose, prefill }: Props) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState(prefill?.amount?.toString() ?? '')
  const [category, setCategory] = useState<Category>('Other Expense')
  const [merchant, setMerchant] = useState(prefill?.merchant ?? '')
  const [date, setDate] = useState(prefill?.date ?? today())
  const [note, setNote] = useState('')
  const [showScanner, setShowScanner] = useState(false)

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(t: TransactionType) {
    setType(t)
    setCategory(t === 'income' ? 'Other Income' : 'Other Expense')
  }

  function handleScan(data: { amount?: number; merchant?: string; date?: string }) {
    if (data.amount) setAmount(data.amount.toString())
    if (data.merchant) setMerchant(data.merchant)
    if (data.date) setDate(data.date)
    setShowScanner(false)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!parsed || parsed <= 0) return

    const tx: Transaction = {
      id: generateId(),
      type,
      amount: parsed,
      category,
      merchant: merchant.trim() || 'Unknown',
      date,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    }

    saveTransaction(tx)
    onSave(tx)
  }

  if (showScanner) {
    return <ReceiptScanner onResult={handleScan} onClose={() => setShowScanner(false)} />
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Add Transaction</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Type toggle */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              type === 'expense' ? 'bg-white shadow text-red-600' : 'text-gray-500'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              type === 'income' ? 'bg-white shadow text-green-600' : 'text-gray-500'
            }`}
          >
            Income
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (AUD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full pl-8 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Merchant / Source</label>
            <input
              type="text"
              placeholder="e.g. Woolworths"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
            <input
              type="text"
              placeholder="Add a note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowScanner(true)}
              className="flex-1 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
            >
              📷 Scan Receipt
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
