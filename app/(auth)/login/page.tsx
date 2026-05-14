'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      toast.error('خطأ في تسجيل الدخول: ' + error.message)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg,#0a5c44,#1a7a5c)' }}>
      <div className="bg-white rounded-2xl p-8 w-80 shadow-2xl">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🐟</div>
          <h1 className="text-xl font-bold text-[#0a5c44]">أسماك بحري</h1>
          <p className="text-xs text-gray-500 mt-1">نظام الإدارة المتكامل</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">البريد الإلكتروني</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="input-field" placeholder="example@email.com" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">كلمة المرور</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="input-field" placeholder="••••••••" required />
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-[#0a5c44] text-white py-3 rounded-lg font-bold text-sm hover:bg-[#1a7a5c] transition-colors disabled:opacity-50">
            {loading ? 'جاري الدخول...' : '🔐 دخول النظام'}
          </button>
        </form>
        <p className="text-xs text-center text-gray-400 mt-4">
          أسماك بحري © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}
