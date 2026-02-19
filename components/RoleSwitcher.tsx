'use client'

import { useState, useEffect } from 'react'

export const ROLE_CHANGE_EVENT = 'rolechange'

export type Role = 'employee' | 'manager'

export function getStoredRole(): Role {
  if (typeof window === 'undefined') return 'employee'
  return (localStorage.getItem('role') as Role) ?? 'employee'
}

export default function RoleSwitcher() {
  const [mounted, setMounted] = useState(false)
  const [role, setRole] = useState<Role>('employee')

  useEffect(() => {
    setRole(getStoredRole())
    setMounted(true)
  }, [])

  function toggle() {
    const newRole: Role = role === 'employee' ? 'manager' : 'employee'
    localStorage.setItem('role', newRole)
    setRole(newRole)
    window.dispatchEvent(new CustomEvent(ROLE_CHANGE_EVENT, { detail: newRole }))
  }

  if (!mounted) {
    return (
      <div className="h-9 w-36 rounded-full bg-gray-200 animate-pulse" />
    )
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium transition-colors shadow-sm"
    >
      <span className="text-gray-500">Role:</span>
      <span className={role === 'manager' ? 'text-indigo-600 font-semibold' : 'text-gray-700'}>
        {role === 'manager' ? 'Manager' : 'Employee'}
      </span>
      <span className="text-gray-400">↕</span>
    </button>
  )
}
