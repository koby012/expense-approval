export type ExpenseCategory = 'Travel' | 'Meals' | 'Software' | 'Equipment' | 'Other'
export type ExpenseStatus = 'pending' | 'approved' | 'rejected'

export interface Expense {
  id: string
  title: string
  amount: number
  category: ExpenseCategory
  description: string
  date: string
  submittedBy: string
  submittedAt: string
  status: ExpenseStatus
  comment?: string
  reviewedAt?: string
}

export interface CreateExpenseBody {
  title: string
  amount: number
  category: ExpenseCategory
  description: string
  date: string
  submittedBy: string
}

export interface ReviewExpenseBody {
  action: 'approve' | 'reject'
  comment?: string
}
