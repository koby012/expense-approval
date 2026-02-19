import { Expense } from '@/types/expense'

export const expenses: Expense[] = []

function seed() {
  const now = new Date()
  const daysAgo = (d: number) => {
    const dt = new Date(now)
    dt.setDate(dt.getDate() - d)
    return dt.toISOString()
  }
  const dateStr = (d: number) => {
    const dt = new Date(now)
    dt.setDate(dt.getDate() - d)
    return dt.toISOString().split('T')[0]
  }

  expenses.push(
    {
      id: crypto.randomUUID(),
      title: 'Flight to NYC Conference',
      amount: 520.00,
      category: 'Travel',
      description: 'Round-trip flight for the annual product conference in New York.',
      date: dateStr(10),
      submittedBy: 'Alice (Employee)',
      submittedAt: daysAgo(9),
      status: 'pending',
    },
    {
      id: crypto.randomUUID(),
      title: 'Team Lunch',
      amount: 87.50,
      category: 'Meals',
      description: 'Lunch with the engineering team after sprint planning.',
      date: dateStr(5),
      submittedBy: 'Alice (Employee)',
      submittedAt: daysAgo(4),
      status: 'approved',
      comment: 'Looks good, approved.',
      reviewedAt: daysAgo(3),
    },
    {
      id: crypto.randomUUID(),
      title: 'Figma Annual Subscription',
      amount: 144.00,
      category: 'Software',
      description: 'Annual Figma Professional license renewal.',
      date: dateStr(15),
      submittedBy: 'Alice (Employee)',
      submittedAt: daysAgo(14),
      status: 'rejected',
      comment: 'Please use the company Figma org account instead.',
      reviewedAt: daysAgo(13),
    },
    {
      id: crypto.randomUUID(),
      title: 'Ergonomic Keyboard',
      amount: 189.99,
      category: 'Equipment',
      description: 'Logitech MX Keys for remote work setup.',
      date: dateStr(3),
      submittedBy: 'Bob (Employee)',
      submittedAt: daysAgo(2),
      status: 'pending',
    },
    {
      id: crypto.randomUUID(),
      title: 'Client Dinner',
      amount: 210.00,
      category: 'Meals',
      description: 'Dinner with Acme Corp stakeholders to discuss partnership.',
      date: dateStr(7),
      submittedBy: 'Alice (Employee)',
      submittedAt: daysAgo(6),
      status: 'pending',
    }
  )
}

if (expenses.length === 0) seed()
