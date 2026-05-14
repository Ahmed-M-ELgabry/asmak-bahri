import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'أسماك بحري — نظام الإدارة',
  description: 'نظام إدارة مطعم أسماك بحري المتكامل',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-gray-50 text-gray-900 font-sans">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: { fontFamily: 'inherit', direction: 'rtl' },
            success: { style: { background: '#e8f5f0', color: '#0a5c44', border: '1px solid #c5e8da' } },
            error: { style: { background: '#fdecea', color: '#b03020', border: '1px solid #f5b0a0' } },
          }}
        />
      </body>
    </html>
  )
}
