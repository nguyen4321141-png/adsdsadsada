'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts'

type Category = 'Ăn uống' | 'Giải trí' | 'Học tập' | 'Đi lại' | 'Khác'
type VoteType = 'hop_ly' | 'khong_hop_ly'

interface Expense {
  id: string
  title: string
  amount: number
  category: Category
  createdAt: string
  votes: { hop_ly: number; khong_hop_ly: number }
  myVote?: VoteType
}

const CATEGORIES: Category[] = ['Ăn uống', 'Giải trí', 'Học tập', 'Đi lại', 'Khác']
const CAT_COLORS: Record<Category, string> = {
  'Ăn uống': '#f97316', 'Giải trí': '#a855f7', 'Học tập': '#3b82f6', 'Đi lại': '#10b981', 'Khác': '#6b7280',
}
const CAT_ICONS: Record<Category, string> = {
  'Ăn uống': '🍜', 'Giải trí': '🎮', 'Học tập': '📚', 'Đi lại': '🚌', 'Khác': '📦',
}

const formatVND = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

function getUserId(): string {
  if (typeof window === 'undefined') return 'anon'
  let id = localStorage.getItem('expense_user_id')
  if (!id) { id = 'user_' + Math.random().toString(36).slice(2, 10); localStorage.setItem('expense_user_id', id) }
  return id
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'list' | 'charts'>('list')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ title: '', amount: '', category: 'Ăn uống' as Category })
  const [filterCat, setFilterCat] = useState<Category | 'Tất cả'>('Tất cả')
  const [userId] = useState(() => typeof window !== 'undefined' ? getUserId() : 'anon')

  const fetchExpenses = useCallback(async () => {
    try {
      const res = await fetch('/api/expenses')
      const data = await res.json()
      const localVotes: Record<string, VoteType> = JSON.parse(localStorage.getItem('my_votes') || '{}')
      setExpenses(data.map((e: Expense) => ({ ...e, myVote: localVotes[e.id] })))
    } catch { console.error('Không thể tải dữ liệu') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchExpenses()
    const interval = setInterval(fetchExpenses, 5000)
    return () => clearInterval(interval)
  }, [fetchExpenses])

  const filtered = filterCat === 'Tất cả' ? expenses : expenses.filter(e => e.category === filterCat)
  const catData = CATEGORIES.map(cat => ({ name: cat, value: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0) })).filter(d => d.value > 0)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    return { label: `${d.getDate()}/${d.getMonth() + 1}`, total: expenses.filter(e => new Date(e.createdAt).toDateString() === d.toDateString()).reduce((s, e) => s + e.amount, 0) }
  })
  const voteData = expenses.slice(0, 8).map(e => ({ name: e.title.length > 10 ? e.title.slice(0, 10) + '…' : e.title, 'Hợp lý': e.votes.hop_ly, 'Không hợp lý': e.votes.khong_hop_ly }))

  const addExpense = async () => {
    if (!form.title || !form.amount) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/expenses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: form.title, amount: Number(form.amount), category: form.category }) })
      if (res.ok) { setForm({ title: '', amount: '', category: 'Ăn uống' }); setShowForm(false); fetchExpenses() }
    } finally { setSubmitting(false) }
  }

  const vote = async (id: string, type: VoteType) => {
    const exp = expenses.find(e => e.id === id)
    if (!exp) return
    const localVotes: Record<string, VoteType> = JSON.parse(localStorage.getItem('my_votes') || '{}')
    if (exp.myVote === type) {
      await fetch('/api/votes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expenseId: id, userId }) })
      delete localVotes[id]
    } else {
      await fetch('/api/votes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expenseId: id, type, userId }) })
      localVotes[id] = type
    }
    localStorage.setItem('my_votes', JSON.stringify(localVotes))
    fetchExpenses()
  }

  const deleteExpense = async (id: string) => {
    await fetch(`/api/expenses/${id}`, { method: 'DELETE' })
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const ttStyle = { background: '#1a1a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }

  return (
    <div className="min-h-screen bg-[#0f0f13] text-white">
      <header className="sticky top-0 z-50 bg-[#0f0f13]/95 backdrop-blur border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-tight">💸 Chi Tiêu FPT</h1>
          <p className="text-xs text-white/40">Hòa Lạc · Quản lý thông minh</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-400 active:scale-95 transition-all text-white text-sm font-semibold px-4 py-2 rounded-xl">+ Thêm</button>
      </header>

      <div className="px-4 pt-4 grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-orange-500/20 to-orange-500/5 rounded-2xl p-4 border border-orange-500/20">
          <p className="text-xs text-white/50 mb-1">Tổng chi tiêu</p>
          <p className="text-xl font-bold text-orange-400">{formatVND(total)}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 rounded-2xl p-4 border border-purple-500/20">
          <p className="text-xs text-white/50 mb-1">Số khoản</p>
          <p className="text-xl font-bold text-purple-400">{expenses.length} khoản</p>
        </div>
      </div>

      <div className="px-4 pt-4 flex gap-2">
        {(['list', 'charts'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${tab === t ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
            {t === 'list' ? '📋 Danh sách' : '📊 Biểu đồ'}
          </button>
        ))}
      </div>

      {tab === 'list' && (
        <div className="px-4 pt-4 pb-24">
          <div className="flex gap-2 overflow-x-auto pb-2" style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
            {(['Tất cả', ...CATEGORIES] as const).map(cat => (
              <button key={cat} onClick={() => setFilterCat(cat)} className={`whitespace-nowrap text-xs px-3 py-1.5 rounded-full font-medium transition ${filterCat === cat ? 'bg-orange-500 text-white' : 'bg-white/8 text-white/50 hover:bg-white/10'}`}>
                {cat !== 'Tất cả' ? CAT_ICONS[cat as Category] + ' ' : ''}{cat}
              </button>
            ))}
          </div>

          {loading && <div className="text-center py-16 text-white/30 text-sm"><div className="text-3xl mb-3 animate-spin">⏳</div>Đang tải...</div>}
          {!loading && filtered.length === 0 && <div className="text-center py-16 text-white/30 text-sm"><div className="text-4xl mb-3">🎉</div>Chưa có khoản chi tiêu nào!</div>}

          <div className="mt-3 space-y-3">
            {filtered.map(exp => {
              const tv = exp.votes.hop_ly + exp.votes.khong_hop_ly
              const pct = tv ? Math.round((exp.votes.hop_ly / tv) * 100) : 0
              const s = tv === 0 ? null : pct >= 60 ? 'good' : pct <= 40 ? 'bad' : 'mixed'
              return (
                <div key={exp.id} className={`rounded-2xl p-4 border ${s === 'good' ? 'bg-emerald-500/5 border-emerald-500/20' : s === 'bad' ? 'bg-red-500/5 border-red-500/20' : 'bg-white/5 border-white/8'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ backgroundColor: CAT_COLORS[exp.category] + '22' }}>{CAT_ICONS[exp.category]}</div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{exp.title}</p>
                        <p className="text-xs text-white/40 mt-0.5">{exp.category} · {new Date(exp.createdAt).toLocaleDateString('vi-VN')}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-orange-400 text-sm">{formatVND(exp.amount)}</p>
                      <button onClick={() => deleteExpense(exp.id)} className="text-xs text-white/20 hover:text-red-400 transition mt-0.5">xóa</button>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs text-white/40">{tv} lượt bình chọn</p>
                      {tv > 0 && <span className={`text-xs font-semibold ${pct >= 60 ? 'text-emerald-400' : pct <= 40 ? 'text-red-400' : 'text-yellow-400'}`}>{pct}% hợp lý</span>}
                    </div>
                    {tv > 0 && (
                      <div className="flex rounded-full overflow-hidden h-1.5 mb-3">
                        <div className="bg-emerald-500 transition-all duration-700" style={{ width: `${pct}%` }} />
                        <div className="bg-red-500 flex-1" />
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => vote(exp.id, 'hop_ly')} className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${exp.myVote === 'hop_ly' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/8 text-white/50 hover:bg-emerald-500/20'}`}>✅ Hợp lý · {exp.votes.hop_ly}</button>
                      <button onClick={() => vote(exp.id, 'khong_hop_ly')} className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${exp.myVote === 'khong_hop_ly' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-white/8 text-white/50 hover:bg-red-500/20'}`}>❌ Không hợp lý · {exp.votes.khong_hop_ly}</button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'charts' && (
        <div className="px-4 pt-4 pb-24 space-y-4">
          <div className="bg-white/5 border border-white/8 rounded-2xl p-4">
            <h3 className="text-sm font-semibold text-white/70 mb-4">🍕 Chi tiêu theo danh mục</h3>
            {catData.length === 0 ? <p className="text-center text-white/30 text-sm py-8">Chưa có dữ liệu</p> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={35}>
                    {catData.map((entry, i) => <Cell key={i} fill={CAT_COLORS[entry.name as Category]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => [formatVND(v), 'Chi tiêu']} contentStyle={ttStyle} itemStyle={{ color: 'white' }} labelStyle={{ color: 'rgba(255,255,255,0.6)' }} />
                  <Legend iconType="circle" formatter={v => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="bg-white/5 border border-white/8 rounded-2xl p-4">
            <h3 className="text-sm font-semibold text-white/70 mb-4">📅 Chi tiêu 7 ngày qua</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="label" tick={{ fill: '#ffffff40', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#ffffff40', fontSize: 10 }} tickFormatter={v => `${v / 1000}k`} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [formatVND(v), 'Chi tiêu']} contentStyle={ttStyle} itemStyle={{ color: 'white' }} labelStyle={{ color: 'rgba(255,255,255,0.6)' }} />
                <Bar dataKey="total" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white/5 border border-white/8 rounded-2xl p-4">
            <h3 className="text-sm font-semibold text-white/70 mb-4">🗳️ Kết quả bình chọn</h3>
            {voteData.length === 0 ? <p className="text-center text-white/30 text-sm py-8">Chưa có dữ liệu</p> : (
              <ResponsiveContainer width="100%" height={Math.max(180, voteData.length * 35)}>
                <BarChart data={voteData} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                  <XAxis type="number" tick={{ fill: '#ffffff40', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" width={75} tick={{ fill: '#ffffff60', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={ttStyle} itemStyle={{ color: 'white' }} labelStyle={{ color: 'rgba(255,255,255,0.6)' }} />
                  <Bar dataKey="Hợp lý" fill="#10b981" radius={[0, 4, 4, 0]} stackId="v" />
                  <Bar dataKey="Không hợp lý" fill="#ef4444" radius={[0, 4, 4, 0]} stackId="v" />
                  <Legend iconType="circle" formatter={v => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{v}</span>} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="w-full bg-[#1a1a24] rounded-t-3xl p-6 border-t border-white/10">
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-base font-bold">Thêm khoản chi tiêu</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white text-lg">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-white/50 mb-1.5 block font-medium">Tên khoản chi</label>
                <input className="w-full bg-white/8 border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm outline-none transition placeholder:text-white/20" placeholder="VD: Bún bò sáng" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block font-medium">Số tiền (VNĐ)</label>
                <input type="number" inputMode="numeric" className="w-full bg-white/8 border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm outline-none transition placeholder:text-white/20" placeholder="VD: 35000" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
                {form.amount && <p className="text-xs text-orange-400 mt-1 ml-1">{formatVND(Number(form.amount))}</p>}
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block font-medium">Danh mục</label>
                <div className="grid grid-cols-5 gap-2">
                  {CATEGORIES.map(cat => (
                    <button key={cat} onClick={() => setForm(p => ({ ...p, category: cat }))} className={`flex flex-col items-center gap-1 py-2 rounded-xl text-xs transition border ${form.category === cat ? 'border-orange-500 bg-orange-500/15' : 'border-white/10 bg-white/5'}`}>
                      <span className="text-lg">{CAT_ICONS[cat]}</span>
                      <span className="text-white/60" style={{ fontSize: 9 }}>{cat.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={addExpense} disabled={submitting || !form.title || !form.amount} className="w-full bg-orange-500 hover:bg-orange-400 disabled:opacity-40 disabled:cursor-not-allowed transition py-3.5 rounded-xl font-semibold text-sm mt-1">
                {submitting ? 'Đang thêm...' : '✅ Thêm khoản chi tiêu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
