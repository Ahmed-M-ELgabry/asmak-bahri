'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import toast from 'react-hot-toast'
import type { FishItem, CookMethod } from '@/types/database'

export default function SettingsPage() {
  const [fish, setFish] = useState<FishItem[]>([])
  const [cookMethods, setCookMethods] = useState<CookMethod[]>([])
  const [editFish, setEditFish] = useState<FishItem | null>(null)
  const [editCook, setEditCook] = useState<CookMethod | null>(null)
  const [newFish, setNewFish] = useState({ name: '', price_per_kg: '', emoji: '🐟', category: 'أسماك' })
  const [newCook, setNewCook] = useState({ name: '', extra_price: '0', flat_fee: '0' })
  const [restName, setRestName] = useState('أسماك بحري')
  const [restPhone, setRestPhone] = useState('')
  const [restAddress, setRestAddress] = useState('')
  const supabase = createClient()

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const [f, c] = await Promise.all([
      supabase.from('fish_items').select('*').order('name'),
      supabase.from('cook_methods').select('*').order('name'),
    ])
    if (f.data) setFish(f.data)
    if (c.data) setCookMethods(c.data)
  }

  async function saveFishPrice() {
    if (!editFish) return
    const { error } = await supabase.from('fish_items')
      .update({ name: editFish.name, price_per_kg: editFish.price_per_kg, emoji: editFish.emoji })
      .eq('id', editFish.id)
    if (error) toast.error('خطأ: ' + error.message)
    else { toast.success('تم تحديث السعر ✅'); setEditFish(null); loadData() }
  }

  async function deleteFish(id: number, name: string) {
    if (!confirm(`هل تريد حذف ${name}؟ لن يُحذف من الفواتير القديمة.`)) return
    const { error } = await supabase.from('fish_items').update({ is_active: false }).eq('id', id)
    if (error) toast.error('خطأ: ' + error.message)
    else { toast.success('تم حذف الصنف'); loadData() }
  }

  async function addFish() {
    if (!newFish.name || !newFish.price_per_kg) { toast.error('أدخل الاسم والسعر!'); return }
    const { error } = await supabase.from('fish_items').insert({
      name: newFish.name, price_per_kg: parseFloat(newFish.price_per_kg),
      emoji: newFish.emoji, category: newFish.category,
    })
    if (error) toast.error('خطأ: ' + error.message)
    else { toast.success('تمت الإضافة ✅'); setNewFish({ name: '', price_per_kg: '', emoji: '🐟', category: 'أسماك' }); loadData() }
  }

  async function saveCookMethod() {
    if (!editCook) return
    const { error } = await supabase.from('cook_methods')
      .update({ name: editCook.name, extra_price: editCook.extra_price, flat_fee: editCook.flat_fee })
      .eq('id', editCook.id)
    if (error) toast.error('خطأ: ' + error.message)
    else { toast.success('تم التحديث ✅'); setEditCook(null); loadData() }
  }

  async function deleteCookMethod(id: number, name: string) {
    if (!confirm(`هل تريد حذف طريقة "${name}"؟`)) return
    const { error } = await supabase.from('cook_methods').update({ is_active: false }).eq('id', id)
    if (error) toast.error('خطأ: ' + error.message)
    else { toast.success('تم الحذف'); loadData() }
  }

  async function addCookMethod() {
    if (!newCook.name) { toast.error('أدخل اسم الطريقة!'); return }
    const { error } = await supabase.from('cook_methods').insert({
      name: newCook.name,
      extra_price: parseFloat(newCook.extra_price) || 0,
      flat_fee: parseFloat(newCook.flat_fee) || 0,
    })
    if (error) toast.error('خطأ: ' + error.message)
    else { toast.success('تمت الإضافة ✅'); setNewCook({ name: '', extra_price: '0', flat_fee: '0' }); loadData() }
  }

  return (
    <div>
      <h1 className="page-title">⚙️ إعدادات النظام</h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Fish Items */}
        <div>
          <div className="card">
            <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">🐟 إدارة أسعار الأسماك</h2>
            <div className="overflow-x-auto mb-4">
              <table>
                <thead><tr><th>الصنف</th><th>السعر (ج/كجم)</th><th>نشط</th><th>إجراءات</th></tr></thead>
                <tbody>
                  {fish.map(f => (
                    <tr key={f.id}>
                      <td>
                        <span className="text-lg ml-1">{f.emoji}</span>
                        <span className="font-bold">{f.name}</span>
                      </td>
                      <td className="font-bold text-[#0a5c44]">{f.price_per_kg} ج</td>
                      <td><span className={f.is_active ? 'tag-green' : 'tag-red'}>{f.is_active ? 'نشط' : 'محذوف'}</span></td>
                      <td className="flex gap-1 flex-wrap">
                        <button onClick={() => setEditFish({ ...f })}
                          className="btn-secondary text-xs !py-1 !px-2">✏️ تعديل</button>
                        {f.is_active && (
                          <button onClick={() => deleteFish(f.id, f.name)}
                            className="btn-danger text-xs !py-1 !px-2">🗑️ حذف</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Edit fish modal inline */}
            {editFish && (
              <div className="bg-[#e8f5f0] rounded-xl p-4 mb-4 border border-[#c5e8da]">
                <h3 className="font-bold text-[#0a5c44] mb-3">✏️ تعديل: {editFish.name}</h3>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">الاسم</label>
                    <input value={editFish.name} onChange={e => setEditFish({ ...editFish, name: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">السعر (ج/كجم)</label>
                    <input type="number" value={editFish.price_per_kg}
                      onChange={e => setEditFish({ ...editFish, price_per_kg: parseFloat(e.target.value) })}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">الرمز</label>
                    <input value={editFish.emoji} onChange={e => setEditFish({ ...editFish, emoji: e.target.value })} className="input-field" />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setEditFish(null)} className="btn-secondary text-sm">إلغاء</button>
                  <button onClick={saveFishPrice} className="btn-primary text-sm">💾 حفظ التعديل</button>
                </div>
              </div>
            )}

            {/* Add new fish */}
            <h3 className="font-bold text-gray-600 mb-2 text-sm">➕ إضافة صنف جديد</h3>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الاسم</label>
                <input value={newFish.name} onChange={e => setNewFish({ ...newFish, name: e.target.value })} className="input-field" placeholder="اسم السمكة" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">السعر (ج/كجم)</label>
                <input type="number" value={newFish.price_per_kg}
                  onChange={e => setNewFish({ ...newFish, price_per_kg: e.target.value })}
                  className="input-field" placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الرمز</label>
                <input value={newFish.emoji} onChange={e => setNewFish({ ...newFish, emoji: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الفئة</label>
                <select value={newFish.category} onChange={e => setNewFish({ ...newFish, category: e.target.value })} className="input-field">
                  <option>أسماك</option>
                  <option>مأكولات بحرية</option>
                </select>
              </div>
            </div>
            <button onClick={addFish} className="btn-primary w-full justify-center">➕ إضافة صنف</button>
          </div>
        </div>

        {/* Cook Methods */}
        <div>
          <div className="card">
            <h2 className="font-bold text-gray-700 mb-1 flex items-center gap-2">🔥 طرق الطهي والرسوم</h2>
            <p className="text-xs text-gray-500 mb-4">
              رسوم لكل كيلو = تُضرب في الكمية | رسوم ثابتة = تُضاف مرة واحدة | 0 = مجاناً
            </p>
            <div className="overflow-x-auto mb-4">
              <table>
                <thead><tr><th>الطريقة</th><th>رسوم/كجم</th><th>رسوم ثابتة</th><th>إجراءات</th></tr></thead>
                <tbody>
                  {cookMethods.map(m => (
                    <tr key={m.id}>
                      <td className="font-bold">{m.name}</td>
                      <td>{m.extra_price > 0 ? <span className="tag-amber">+{m.extra_price} ج</span> : <span className="tag-green">مجاناً</span>}</td>
                      <td>{m.flat_fee > 0 ? <span className="tag-amber">+{m.flat_fee} ج</span> : '—'}</td>
                      <td className="flex gap-1">
                        <button onClick={() => setEditCook({ ...m })} className="btn-secondary text-xs !py-1 !px-2">✏️</button>
                        <button onClick={() => deleteCookMethod(m.id, m.name)} className="btn-danger text-xs !py-1 !px-2">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editCook && (
              <div className="bg-[#e8f5f0] rounded-xl p-4 mb-4 border border-[#c5e8da]">
                <h3 className="font-bold text-[#0a5c44] mb-3">✏️ تعديل: {editCook.name}</h3>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">الاسم</label>
                    <input value={editCook.name} onChange={e => setEditCook({ ...editCook, name: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">رسوم/كجم (ج)</label>
                    <input type="number" value={editCook.extra_price}
                      onChange={e => setEditCook({ ...editCook, extra_price: parseFloat(e.target.value) || 0 })}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">رسوم ثابتة (ج)</label>
                    <input type="number" value={editCook.flat_fee}
                      onChange={e => setEditCook({ ...editCook, flat_fee: parseFloat(e.target.value) || 0 })}
                      className="input-field" />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setEditCook(null)} className="btn-secondary text-sm">إلغاء</button>
                  <button onClick={saveCookMethod} className="btn-primary text-sm">💾 حفظ</button>
                </div>
              </div>
            )}

            <h3 className="font-bold text-gray-600 mb-2 text-sm">➕ إضافة طريقة طهي جديدة</h3>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الاسم</label>
                <input value={newCook.name} onChange={e => setNewCook({ ...newCook, name: e.target.value })} className="input-field" placeholder="مثال: بالطاجن" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">رسوم/كجم (ج)</label>
                <input type="number" value={newCook.extra_price} onChange={e => setNewCook({ ...newCook, extra_price: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">رسوم ثابتة (ج)</label>
                <input type="number" value={newCook.flat_fee} onChange={e => setNewCook({ ...newCook, flat_fee: e.target.value })} className="input-field" />
              </div>
            </div>
            <button onClick={addCookMethod} className="btn-primary w-full justify-center">➕ إضافة طريقة طهي</button>
          </div>

          {/* Restaurant info */}
          <div className="card">
            <h2 className="font-bold text-gray-700 mb-4">🏪 بيانات المطعم</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">اسم المطعم</label>
                <input value={restName} onChange={e => setRestName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">الهاتف</label>
                <input value={restPhone} onChange={e => setRestPhone(e.target.value)} className="input-field" placeholder="01x..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">العنوان</label>
                <input value={restAddress} onChange={e => setRestAddress(e.target.value)} className="input-field" placeholder="العنوان" />
              </div>
            </div>
            <button onClick={() => toast.success('تم حفظ البيانات ✅')} className="btn-primary mt-3">💾 حفظ</button>
          </div>
        </div>
      </div>
    </div>
  )
}
