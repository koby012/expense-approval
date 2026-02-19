import { NextRequest, NextResponse } from 'next/server'
import { expenses } from '@/lib/store'
import { CreateExpenseBody, ExpenseCategory } from '@/types/expense'

const VALID_CATEGORIES: ExpenseCategory[] = ['Travel', 'Meals', 'Software', 'Equipment', 'Other']

export function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const status = searchParams.get('status')
  const submittedBy = searchParams.get('submittedBy')

  let result = [...expenses]

  if (status) {
    result = result.filter(e => e.status === status)
  }
  if (submittedBy) {
    result = result.filter(e => e.submittedBy === submittedBy)
  }

  result.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())

  return NextResponse.json(result)
}

export async function POST(request: NextRequest) {
  let body: CreateExpenseBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { title, amount, category, description, date, submittedBy } = body

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return NextResponse.json({ error: 'title is required' }, { status: 400 })
  }
  if (typeof amount !== 'number' || !isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: 'amount must be a positive number' }, { status: 400 })
  }
  if (!VALID_CATEGORIES.includes(category)) {
    return NextResponse.json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` }, { status: 400 })
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'date must be in YYYY-MM-DD format' }, { status: 400 })
  }

  const newExpense = {
    id: crypto.randomUUID(),
    title: title.trim(),
    amount,
    category,
    description: description ?? '',
    date,
    submittedBy: submittedBy ?? 'Unknown',
    submittedAt: new Date().toISOString(),
    status: 'pending' as const,
  }

  expenses.push(newExpense)

  return NextResponse.json(newExpense, { status: 201 })
}
