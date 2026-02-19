import Link from 'next/link'
import RoleSwitcher from './RoleSwitcher'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold text-indigo-600">
            ExpenseFlow
          </Link>
          <nav className="hidden sm:flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-gray-600 hover:text-indigo-600 font-medium transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/submit"
              className="text-sm text-gray-600 hover:text-indigo-600 font-medium transition-colors"
            >
              Submit Expense
            </Link>
          </nav>
        </div>
        <RoleSwitcher />
      </div>
    </header>
  )
}
