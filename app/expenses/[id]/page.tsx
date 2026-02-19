'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Expense } from '@/types/expense'
import { getStoredRole, ROLE_CHANGE_EVENT, Role } from '@/components/RoleSwitcher'
import StatusBadge from '@/components/StatusBadge'

const categoryIcons: Record<string, string> = {
  Travel: '✈️',
  Meals: '🍽️',
  Software: '💻',
  Equipment: '🖥️',
  Other: '📋',
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })
}

function formatDateTime(isoStr: string) {
  return new Date(isoStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  })
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

export default function ExpenseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [expense, setExpense] = useState<Expense | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState<Role>('employee')

  const [comment, setComment] = useState('')
  const [reviewing, setReviewing] = useState(false)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    setRole(getStoredRole())

    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`/api/expenses/${id}`)
        if (res.status === 404) {
          setNotFound(true)
          return
        }
        if (res.ok) {
          setExpense(await res.json())
        }
      } finally {
        setLoading(false)
      }
    }

    load()

    function handleRoleChange(e: Event) {
      setRole((e as CustomEvent<Role>).detail)
    }
    window.addEventListener(ROLE_CHANGE_EVENT, handleRoleChange)
    return () => window.removeEventListener(ROLE_CHANGE_EVENT, handleRoleChange)
  }, [id])

  async function handleReview(action: 'approve' | 'reject') {
    setReviewing(true)
    setReviewError('')
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comment: comment.trim() || undefined }),
      })
      if (!res.ok) {
        const data = await res.json()
        setReviewError(data.error ?? 'Something went wrong.')
        return
      }
      const updated = await res.json()
      setExpense(updated)
      setComment('')
    } catch {
      setReviewError('Network error. Please try again.')
    } finally {
      setReviewing(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/2" />
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-20 bg-gray-200 rounded" />
        </div>
      </div>
    )
  }

  if (notFound || !expense) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <p className="text-5xl mb-4">🔍</p>
        <h2 className="text-xl font-semibold text-gray-800">Expense Not Found</h2>
        <p className="text-gray-500 mt-2 mb-6">This expense does not exist or has been removed.</p>
        <button
          onClick={() => router.push('/')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/')}
          className="text-gray-400 hover:text-gray-600 transition-colors text-sm"
        >
          ← Back
        </button>
        <h1 className="text-xl font-bold text-gray-900 flex-1 truncate">{expense.title}</h1>
        <StatusBadge status={expense.status} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{categoryIcons[expense.category]}</span>
          <div>
            <p className="text-3xl font-bold text-gray-900">{formatAmount(expense.amount)}</p>
            <p className="text-sm text-gray-500">{expense.category}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide font-medium mb-0.5">Expense Date</p>
            <p className="text-gray-800">{formatDate(expense.date)}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide font-medium mb-0.5">Submitted By</p>
            <p className="text-gray-800">{expense.submittedBy}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide font-medium mb-0.5">Submitted At</p>
            <p className="text-gray-800">{formatDateTime(expense.submittedAt)}</p>
          </div>
        </div>

        {expense.description && (
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide font-medium mb-1">Description</p>
            <p className="text-gray-700 text-sm leading-relaxed">{expense.description}</p>
          </div>
        )}
      </div>

      {expense.status !== 'pending' && (
        <div className={`border rounded-xl p-5 ${
          expense.status === 'approved'
            ? 'bg-green-50 border-green-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{expense.status === 'approved' ? '✅' : '❌'}</span>
            <p className={`font-semibold ${expense.status === 'approved' ? 'text-green-800' : 'text-red-800'}`}>
              {expense.status === 'approved' ? 'Approved' : 'Rejected'}
            </p>
            {expense.reviewedAt && (
              <span className={`text-xs ml-auto ${expense.status === 'approved' ? 'text-green-600' : 'text-red-600'}`}>
                {formatDateTime(expense.reviewedAt)}
              </span>
            )}
          </div>
          {expense.comment && (
            <p className={`text-sm ${expense.status === 'approved' ? 'text-green-700' : 'text-red-700'}`}>
              {expense.comment}
            </p>
          )}
        </div>
      )}

      {role === 'manager' && expense.status === 'pending' && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Review this expense</h2>

          {reviewError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
              {reviewError}
            </div>
          )}

          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
              Comment <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Add a note for the employee..."
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleReview('reject')}
              disabled={reviewing}
              className="flex-1 border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-60 text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
            >
              {reviewing ? 'Processing...' : '✗ Reject'}
            </button>
            <button
              onClick={() => handleReview('approve')}
              disabled={reviewing}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
            >
              {reviewing ? 'Processing...' : '✓ Approve'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
