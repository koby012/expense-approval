import Link from 'next/link'
import { Expense } from '@/types/expense'
import StatusBadge from './StatusBadge'

const categoryIcons: Record<string, string> = {
  Travel: '✈️',
  Meals: '🍽️',
  Software: '💻',
  Equipment: '🖥️',
  Other: '📋',
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

interface ExpenseCardProps {
  expense: Expense
  showSubmitter?: boolean
}

export default function ExpenseCard({ expense, showSubmitter = false }: ExpenseCardProps) {
  return (
    <Link href={`/expenses/${expense.id}`}>
      <div className="bg-white border border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="text-2xl flex-shrink-0">{categoryIcons[expense.category]}</span>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">{expense.title}</p>
              <p className="text-sm text-gray-500 mt-0.5">
                {expense.category} · {formatDate(expense.date)}
              </p>
              {showSubmitter && (
                <p className="text-xs text-gray-400 mt-0.5">by {expense.submittedBy}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <span className="font-bold text-gray-900">{formatAmount(expense.amount)}</span>
            <StatusBadge status={expense.status} />
          </div>
        </div>
      </div>
    </Link>
  )
}
