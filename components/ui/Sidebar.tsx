'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { UserRole } from '@/types/database'

const MANAGER_NAV = [
  { group: 'عام', items: [
    { href: '/dashboard', icon: '📊', label: 'لوحة التحكم' },
  ]},
  { group: 'المبيعات', items: [
    { href: '/cashier',   icon: '🖥️', label: 'الكاشير' },
    { href: '/inventory', icon: '📦', label: 'المخازن' },
    { href: '/delivery',  icon: '🛵', label: 'الديليفري' },
    { href: '/debt',      icon: '💳', label: 'المديونية' },
  ]},
  { group: 'الموارد البشرية', items: [
    { href: '/employees', icon: '👥', label: 'الموظفين' },
    { href: '/salaries',  icon: '💰', label: 'المرتبات' },
  ]},
  { group: 'الإدارة', items: [
    { href: '/reports',   icon: '📈', label: 'التقارير' },
    { href: '/settings',  icon: '⚙️', label: 'الإعدادات' },
  ]},
]

const CASHIER_NAV = [
  { group: 'عمل', items: [
    { href: '/cashier',   icon: '🖥️', label: 'الكاشير' },
    { href: '/inventory', icon: '📦', label: 'المخازن' },
    { href: '/delivery',  icon: '🛵', label: 'الديليفري' },
    { href: '/debt',      icon: '💳', label: 'المديونية' },
  ]},
]

export default function Sidebar({ role }: { role: UserRole }) {
  const pathname = usePathname()
  const nav = role === 'manager' ? MANAGER_NAV : CASHIER_NAV

  return (
    <aside className="w-52 bg-white border-l border-gray-200 flex flex-col overflow-y-auto flex-shrink-0">
      {nav.map(group => (
        <div key={group.group} className="pt-3 pb-1">
          <div className="text-[10px] font-bold text-gray-400 uppercase px-4 mb-1 tracking-wider">
            {group.group}
          </div>
          {group.items.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors border-r-2
                  ${active
                    ? 'bg-[#e8f5f0] text-[#0a5c44] font-semibold border-[#0a5c44]'
                    : 'text-gray-600 border-transparent hover:bg-gray-50 hover:text-gray-900'
                  }`}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      ))}
    </aside>
  )
}
