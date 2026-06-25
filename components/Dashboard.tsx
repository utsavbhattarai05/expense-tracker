'use client'

import { Transaction } from '@/lib/types'
import { formatAUD } from '@/lib/format'
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'

interface Props {
  transactions: Transaction[]
}

export default function Dashboard({ transactions }: Props) {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = income - expenses

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-50 rounded-xl">
            <Wallet size={20} className="text-blue-600" />
          </div>
          <span className="text-sm text-gray-500 font-medium">Balance</span>
        </div>
        <p className={`text-2xl font-bold ${balance >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
          {formatAUD(balance)}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-green-50 rounded-xl">
            <TrendingUp size={20} className="text-green-600" />
          </div>
          <span className="text-sm text-gray-500 font-medium">Income</span>
        </div>
        <p className="text-2xl font-bold text-green-600">{formatAUD(income)}</p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-red-50 rounded-xl">
            <TrendingDown size={20} className="text-red-600" />
          </div>
          <span className="text-sm text-gray-500 font-medium">Expenses</span>
        </div>
        <p className="text-2xl font-bold text-red-500">{formatAUD(expenses)}</p>
      </div>
    </div>
  )
}
