'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Expense } from '@/types/expense'
import { getStoredRole, ROLE_CHANGE_EVENT, Role } from '@/components/RoleSwitcher'
import ExpenseCard from '@/components/ExpenseCard'

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-1">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-8 h-8 bg-gray-200 rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-5 bg-gray-200 rounded w-16" />
          <div className="h-5 bg-gray-200 rounded w-14" />
        </div>
      </div>
    </div>
  )
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function Dashboard() {
  const searchParams = useSearchParams()
  const [role, setRole] = useState<Role>('employee')
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const submitted = searchParams.get('submitted') === 'true'

  async function fetchExpenses(currentRole: Role) {
    setLoading(true)
    try {
      const url =
        currentRole === 'manager'
          ? '/api/expenses'
          : '/api/expenses?submittedBy=Alice%20(Employee)'
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setExpenses(data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const initialRole = getStoredRole()
    setRole(initialRole)
    fetchExpenses(initialRole)

    function handleRoleChange(e: Event) {
      const newRole = (e as CustomEvent<Role>).detail
      setRole(newRole)
      fetchExpenses(newRole)
    }

    window.addEventListener(ROLE_CHANGE_EVENT, handleRoleChange)
    return () => window.removeEventListener(ROLE_CHANGE_EVENT, handleRoleChange)
  }, [])

  const pending = expenses.filter(e => e.status === 'pending')
  const approved = expenses.filter(e => e.status === 'approved')
  const rejected = expenses.filter(e => e.status === 'rejected')
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {role === 'manager' ? 'All Expenses' : 'My Expenses'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {role === 'manager'
              ? 'Review and manage expense submissions from all employees.'
              : 'Track and manage your submitted expenses.'}
          </p>
        </div>
        {role === 'employee' && (
          <Link
            href="/submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Submit Expense
          </Link>
        )}
      </div>

      {submitted && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-sm font-medium">
          Your expense has been submitted successfully and is pending review.
        </div>
      )}

      {role === 'manager' && !loading && pending.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-xl text-sm font-medium">
          You have {pending.length} pending expense{pending.length === 1 ? '' : 's'} awaiting your review.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Pending" value={loading ? '—' : pending.length} color="text-yellow-600" />
        <StatCard label="Approved" value={loading ? '—' : approved.length} color="text-green-600" />
        <StatCard label="Rejected" value={loading ? '—' : rejected.length} color="text-red-600" />
        <StatCard label="Total Amount" value={loading ? '—' : formatAmount(totalAmount)} color="text-indigo-600" />
      </div>

      <div className="space-y-3">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : expenses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-600 font-medium">No expenses yet</p>
            {role === 'employee' && (
              <Link
                href="/submit"
                className="mt-4 inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                Submit your first expense
              </Link>
            )}
          </div>
        ) : (
          expenses.map(expense => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              showSubmitter={role === 'manager'}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-1/3" /><div className="h-32 bg-gray-200 rounded" /></div>}>
      <Dashboard />
    </Suspense>
  )
}
