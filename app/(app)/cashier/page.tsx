'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import toast from 'react-hot-toast'
import type { FishItem, CookMethod, CartItem, Customer } from '@/types/database'

export default function CashierPage() {
  const [fish, setFish] = useState<FishItem[]>([])
  const [cookMethods, setCookMethods] = useState<CookMethod[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [selFish, setSelFish] = useState<FishItem | null>(null)
  const [qty, setQty] = useState('1')
  const [showCookModal, setShowCookModal] = useState(false)
  const [selCook, setSelCook] = useState<CookMethod | null>(null)
  const [cookNote, setCookNote] = useState('')
  const [custName, setCustName] = useState('')
  const [payMethod, setPayMethod] = useState('كاش')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [recentInvoices, setRecentInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [fishRes, cookRes, custRes, invRes] = await Promise.all([
      supabase.from('fish_items').select('*').eq('is_active', true).order('name'),
      supabase.from('cook_methods').select('*').eq('is_active', true).order('name'),
      supabase.from('customers').select('*').order('name'),
      supabase.from('invoices').select('*, invoice_items(*)').order('created_at', { ascending: false }).limit(8),
    ])
    if (fishRes.data) setFish(fishRes.data)
    if (cookRes.data) setCookMethods(cookRes.data)
    if (custRes.data) setCustomers(custRes.data)
    if (invRes.data) setRecentInvoices(invRes.data)
  }

  function openCookModal() {
    if (!selFish) { toast.error('اختر صنفاً أولاً!'); return }
    const q = parseFloat(qty)
    if (!q || q <= 0) { toast.error('أدخل كمية صحيحة!'); return }
    setSelCook(null); setCookNote('')
    setShowCookModal(true)
  }

  function confirmAdd() {
    if (!selCook) { toast.error('اختر طريقة الطهي!'); return }
    if (!selFish) return
    const q = parseFloat(qty)
    const fishSubtotal = selFish.price_per_kg * q
    const cookCostPerKg = selCook.extra_price * q
    const cookFlat = selCook.flat_fee
    const cookCost = cookCostPerKg + cookFlat
    const item_total = fishSubtotal + cookCost
    setCart(prev => [...prev, {
      fish: selFish,
      quantity_kg: q,
      cook_method: selCook,
      notes: cookNote,
      item_subtotal: fishSubtotal,
      cook_cost: cookCost,
      item_total,
    }])
    setShowCookModal(false)
    toast.success(`تمت إضافة ${selFish.name} ${q}كجم`)
  }

  const cartTotal = cart.reduce((s, x) => s + x.item_total, 0)
  const cartSubtotal = cart.reduce((s, x) => s + x.item_subtotal, 0)
  const cartCookFees = cart.reduce((s, x) => s + x.cook_cost, 0)

  async function checkout() {
    if (!cart.length) { toast.error('الطلب فارغ!'); return }
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      // Get or create customer if آجل
      let customerId: number | null = null
      if (payMethod === 'آجل' && custName) {
        const existing = customers.find(c => c.name === custName)
        if (existing) {
          customerId = existing.id
        } else {
          const { data: newCust } = await supabase
            .from('customers').insert({ name: custName, status: 'مدين' }).select().single()
          if (newCust) customerId = newCust.id
        }
      }

      // Generate invoice number
      const invNo = 'INV-' + Date.now().toString().slice(-6)

      // Create invoice
      const { data: invoice, error: invErr } = await supabase.from('invoices').insert({
        invoice_number: invNo,
        customer_id: customerId,
        customer_name: custName || 'زبون عادي',
        payment_method: payMethod,
        subtotal: cartSubtotal,
        cook_fees: cartCookFees,
        total: cartTotal,
        cashier_id: user?.id,
        status: 'مكتملة',
      }).select().single()

      if (invErr) throw invErr

      // Create invoice items
      const items = cart.map(c => ({
        invoice_id: invoice.id,
        fish_id: c.fish.id,
        fish_name: c.fish.name,
        quantity_kg: c.quantity_kg,
        price_per_kg: c.fish.price_per_kg,
        cook_method_id: c.cook_method.id,
        cook_method_name: c.cook_method.name,
        cook_extra_price: c.cook_method.extra_price,
        cook_flat_fee: c.cook_method.flat_fee,
        item_total: c.item_total,
        notes: c.notes || null,
      }))
      await supabase.from('invoice_items').insert(items)

      toast.success(`✅ تم إصدار الفاتورة ${invNo} — الإجمالي: ${cartTotal.toFixed(2)} ج`)
      setCart([]); setCustName(''); setPayMethod('كاش'); setSelFish(null)
      loadData()
    } catch (err: any) {
      toast.error('خطأ: ' + err.message)
    }
    setLoading(false)
  }

  return (
    <div>
      <h1 className="page-title">🖥️ الكاشير</h1>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Right: Fish selection */}
        <div>
          <div className="card">
            <h2 className="font-bold text-gray-700 mb-3 flex items-center gap-2">🐟 اختر الصنف</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
              {fish.map(f => (
                <div key={f.id} onClick={() => setSelFish(f)}
                  className={`border rounded-xl p-2 text-center cursor-pointer transition-all
                    ${selFish?.id === f.id
                      ? 'border-[#0a5c44] bg-[#e8f5f0] shadow-sm'
                      : 'border-gray-200 hover:border-[#1a7a5c] hover:bg-[#e8f5f0]/50'}`}>
                  <div className="text-2xl">{f.emoji}</div>
                  <div className="text-xs font-bold mt-1">{f.name}</div>
                  <div className="text-[10px] text-gray-500">{f.price_per_kg} ج/كجم</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الكمية (كجم) — عشري مسموح</label>
                <input type="number" value={qty} onChange={e => setQty(e.target.value)}
                  min="0.25" step="0.25" className="input-field" placeholder="0.500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الصنف المختار</label>
                <input readOnly value={selFish ? `${selFish.name} — ${selFish.price_per_kg} ج/كجم` : ''}
                  placeholder="اضغط على صنف أولاً" className="input-field bg-gray-100 font-bold text-[#0a5c44]" />
              </div>
            </div>
            <button onClick={openCookModal} className="btn-primary w-full mt-3 justify-center">
              🔥 اختر طريقة الطهي وأضف للطلب
            </button>
          </div>
        </div>

        {/* Left: Cart */}
        <div>
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-700 flex items-center gap-2">🛒 الطلب الحالي</h2>
              <span className="tag-blue">{cart.length} أصناف</span>
            </div>
            <div className="min-h-[80px]">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">لم تُضف أصناف بعد</div>
              ) : (
                cart.map((c, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <div className="font-bold text-sm">{c.fish.emoji} {c.fish.name} — <span className="text-[#0a5c44]">{c.quantity_kg} كجم</span></div>
                      <div className="text-xs text-gray-500">
                        🔥 {c.cook_method.name}
                        {c.cook_cost > 0 && <span className="text-amber-600 mr-2">(+ {c.cook_cost.toFixed(2)} ج رسوم طهي)</span>}
                        {c.notes && <span className="mr-2">· {c.notes}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0a5c44]">{c.item_total.toFixed(2)} ج</span>
                      <button onClick={() => setCart(prev => prev.filter((_, j) => j !== i))}
                        className="text-red-400 hover:text-red-600 text-lg">✕</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {/* Totals breakdown */}
            {cart.length > 0 && (
              <div className="mt-3 bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>سعر الأسماك</span><span>{cartSubtotal.toFixed(2)} ج</span>
                </div>
                {cartCookFees > 0 && (
                  <div className="flex justify-between text-amber-600">
                    <span>رسوم الطهي</span><span>+ {cartCookFees.toFixed(2)} ج</span>
                  </div>
                )}
              </div>
            )}
            <div className="bg-[#0a5c44] text-white rounded-xl p-3 flex justify-between items-center mt-3">
              <span className="font-bold">💰 الإجمالي الكلي</span>
              <span className="text-xl font-bold">{cartTotal.toFixed(2)} ج</span>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">اسم الزبون</label>
                <input type="text" value={custName} onChange={e => setCustName(e.target.value)}
                  className="input-field" placeholder="زبون عادي"
                  list="customers-list" />
                <datalist id="customers-list">
                  {customers.map(c => <option key={c.id} value={c.name} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">طريقة الدفع</label>
                <select value={payMethod} onChange={e => setPayMethod(e.target.value)} className="input-field">
                  <option value="كاش">💵 كاش</option>
                  <option value="فيزا">💳 فيزا</option>
                  <option value="آجل">📋 آجل (مديونية)</option>
                  <option value="ديليفري">🛵 ديليفري</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => setCart([])} className="btn-danger">🗑️ مسح</button>
              <button onClick={checkout} disabled={loading} className="btn-primary flex-1 justify-center">
                {loading ? 'جاري الحفظ...' : '🖨️ إتمام الفاتورة'}
              </button>
            </div>
          </div>

          {/* Recent invoices */}
          <div className="card">
            <h2 className="font-bold text-gray-700 mb-3">🧾 آخر الفواتير</h2>
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>رقم</th><th>الزبون</th><th>الإجمالي</th><th>الدفع</th></tr></thead>
                <tbody>
                  {recentInvoices.map(inv => (
                    <tr key={inv.id}>
                      <td className="font-bold text-[#0a5c44] text-xs">{inv.invoice_number}</td>
                      <td>{inv.customer_name}</td>
                      <td className="font-bold">{Number(inv.total).toFixed(0)} ج</td>
                      <td>
                        <span className={inv.payment_method === 'كاش' || inv.payment_method === 'فيزا' ? 'tag-green' : 'tag-amber'}>
                          {inv.payment_method}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Cook Method Modal */}
      {showCookModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-[#0a5c44] mb-4">🔥 اختر طريقة الطهي</h3>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {cookMethods.map(m => (
                <button key={m.id} onClick={() => setSelCook(m)}
                  className={`p-3 rounded-xl border-2 text-sm font-bold transition-all text-right
                    ${selCook?.id === m.id ? 'border-[#0a5c44] bg-[#e8f5f0] text-[#0a5c44]' : 'border-gray-200 hover:border-[#1a7a5c]'}`}>
                  <div>{m.name}</div>
                  {(m.extra_price > 0 || m.flat_fee > 0) && (
                    <div className="text-xs text-amber-600 font-normal mt-0.5">
                      {m.extra_price > 0 && `+${m.extra_price} ج/كجم`}
                      {m.flat_fee > 0 && ` +${m.flat_fee} ج ثابت`}
                    </div>
                  )}
                  {m.extra_price === 0 && m.flat_fee === 0 && (
                    <div className="text-xs text-[#0a5c44] font-normal mt-0.5">بدون رسوم إضافية</div>
                  )}
                </button>
              ))}
            </div>
            {selCook && (
              <div className="bg-[#e8f5f0] rounded-lg p-2 text-sm text-[#0a5c44] mb-3">
                💰 تكلفة الطهي: {(selCook.extra_price * parseFloat(qty || '0') + selCook.flat_fee).toFixed(2)} ج
                &nbsp;|&nbsp; إجمالي الصنف: {((selFish?.price_per_kg || 0) * parseFloat(qty || '0') + selCook.extra_price * parseFloat(qty || '0') + selCook.flat_fee).toFixed(2)} ج
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">ملاحظات خاصة</label>
              <input type="text" value={cookNote} onChange={e => setCookNote(e.target.value)}
                className="input-field" placeholder="مثال: حار، بدون ملح، إلخ" />
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button onClick={() => setShowCookModal(false)} className="btn-secondary">إلغاء</button>
              <button onClick={confirmAdd} className="btn-primary">✅ إضافة للطلب</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
