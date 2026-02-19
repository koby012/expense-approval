import { NextRequest, NextResponse } from 'next/server'
import { expenses } from '@/lib/store'
import { ReviewExpenseBody } from '@/types/expense'

export function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return params.then(({ id }) => {
    const expense = expenses.find(e => e.id === id)
    if (!expense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }
    return NextResponse.json(expense)
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const expense = expenses.find(e => e.id === id)

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
  }

  if (expense.status !== 'pending') {
    return NextResponse.json(
      { error: `Expense is already ${expense.status}` },
      { status: 409 }
    )
  }

  let body: ReviewExpenseBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { action, comment } = body

  if (action !== 'approve' && action !== 'reject') {
    return NextResponse.json({ error: 'action must be "approve" or "reject"' }, { status: 400 })
  }

  expense.status = action === 'approve' ? 'approved' : 'rejected'
  expense.comment = comment
  expense.reviewedAt = new Date().toISOString()

  return NextResponse.json(expense)
}
