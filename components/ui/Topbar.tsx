'use client'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import type { User } from '@/types/database'

export default function Topbar({ user }: { user: User | null }) {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="h-14 bg-[#0a5c44] text-white flex items-center justify-between px-5 flex-shrink-0">
      <div className="flex items-center gap-3 font-bold text-lg">
        <span>🐟</span>
        <span>أسماك بحري</span>
        <span className="text-[#c5e8da] text-sm font-normal hidden sm:block">— نظام الإدارة المتكامل</span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-[#c5e8da]">
          {new Date().toLocaleDateString('ar-EG', { weekday: 'short', month: 'short', day: 'numeric' })}
        </span>
        {user && (
          <>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs">
              {user.role === 'manager' ? '👔 مدير' : '🖥️ كاشير'}
            </span>
            <span className="text-sm">{user.name}</span>
          </>
        )}
        <button onClick={handleLogout}
          className="bg-white/15 border border-white/30 px-3 py-1 rounded-full text-xs hover:bg-white/25 transition-colors">
          خروج
        </button>
      </div>
    </header>
  )
}
