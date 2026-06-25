export type TransactionType = 'income' | 'expense'

export type Category =
  | 'Salary'
  | 'Freelance'
  | 'Other Income'
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Bills & Utilities'
  | 'Health'
  | 'Entertainment'
  | 'Other Expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: Category
  merchant: string
  date: string // ISO date string YYYY-MM-DD
  note: string
  createdAt: string
}

export const INCOME_CATEGORIES: Category[] = [
  'Salary',
  'Freelance',
  'Other Income',
]

export const EXPENSE_CATEGORIES: Category[] = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Health',
  'Entertainment',
  'Other Expense',
]
