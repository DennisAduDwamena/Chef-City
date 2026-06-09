'use client'

import React from 'react'
import { Tag, Plus, Copy, Check, X, Edit3, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'


interface Promo {
  id: number
  title: string
  code: string
  status: string
  uses: number
  details: string
}

const INITIAL_PROMOS: Promo[] = [
  { id: 1, title: 'Weekend Feast 20% Off', code: 'FEAST20', status: 'Active', uses: 124, details: '124 uses so far' },
  { id: 2, title: 'New User Free Delivery', code: 'FREEDEL', status: 'Inactive', uses: 0, details: 'Expired on May 1' }
]

function loadPromos(): Promo[] {
  if (typeof window === 'undefined') return INITIAL_PROMOS
  const saved = localStorage.getItem('chef_city_promos')
  if (saved) {
    try { return JSON.parse(saved) } catch { return INITIAL_PROMOS }
  }
  return INITIAL_PROMOS
}

export default function Promotions() {
  const [copied, setCopied] = React.useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [editingPromo, setEditingPromo] = React.useState<Promo | null>(null)
  const [deletePromoId, setDeletePromoId] = React.useState<number | null>(null)

  const [promos, setPromos] = React.useState<Promo[]>(loadPromos)

  React.useEffect(() => {
    localStorage.setItem('chef_city_promos', JSON.stringify(promos))
  }, [promos])

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopied(code)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)
    setPromos([{
      id: Date.now(),
      title: formData.get('title') as string,
      code: (formData.get('code') as string).toUpperCase(),
      status: 'Active',
      uses: 0,
      details: '0 uses so far'
    }, ...promos])
    setIsModalOpen(false)
  }

  const handleEditPromo = () => {
    if (!editingPromo) return
    setPromos(promos.map(p => p.id === editingPromo.id ? editingPromo : p))
    setEditingPromo(null)
  }

  const handleDeletePromo = () => {
    if (deletePromoId === null) return
    setPromos(promos.filter(p => p.id !== deletePromoId))
    setDeletePromoId(null)
  }

  const handleToggleStatus = (id: number) => {
    setPromos(promos.map(p => p.id === id ? { ...p, status: p.status === 'Active' ? 'Inactive' : 'Active' } : p))
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)] relative">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Promotions & Discounts</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Create and manage your discount codes.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button onClick={() => setIsModalOpen(true)} className="bg-accent hover:bg-accentHover text-white px-4 sm:px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-accent/20 transition-all hover:scale-105 active:scale-95">
            <Plus size={18} /> <span className="hidden sm:inline">Create Promo Code</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <AnimatePresence>
              {promos.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full text-center py-12 text-gray-500">
                  No promotions yet. Create your first promo code!
                </motion.div>
              ) : (
                promos.map((promo) => (
                  <motion.div
                    key={promo.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => handleToggleStatus(promo.id)}
                    className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow relative overflow-hidden group cursor-pointer hover:border-gray-200 transition-all"
                  >
                    <div className="absolute -right-6 -top-6 text-gray-50 opacity-50 group-hover:scale-110 transition-transform"><Tag size={120} /></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-gray-900 text-base sm:text-lg truncate mr-2">{promo.title}</h3>
                        <div className="flex items-center gap-2 shrink-0">
                          <button onClick={(e) => { e.stopPropagation(); setEditingPromo(promo); }} className="p-1.5 text-gray-400 hover:text-accent hover:bg-accent/5 rounded-lg transition-colors opacity-0 group-hover:opacity-100" title="Edit">
                            <Edit3 size={14} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setDeletePromoId(promo.id); }} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100" title="Delete">
                            <Trash2 size={14} />
                          </button>
                          <span className={`text-xs font-bold px-2 sm:px-3 py-1 rounded-full whitespace-nowrap ${promo.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{promo.status}</span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mt-4">
                        <div className="bg-gray-100 text-gray-900 font-mono font-bold px-3 sm:px-4 py-2 rounded-lg flex items-center gap-3 w-full sm:w-auto">
                          <span className="text-sm">{promo.code}</span>
                          <button onClick={(e) => { e.stopPropagation(); handleCopy(promo.code); }} className="text-gray-400 hover:text-gray-900 transition-colors shrink-0">
                            {copied === promo.code ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                          </button>
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500">{promo.details}</div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add Promo Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Create Promo Code</h2>
              <form onSubmit={handleAddPromo} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Campaign Title</label>
                  <input name="title" required type="text" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" placeholder="e.g. Summer Discount" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Promo Code</label>
                  <input name="code" required type="text" className="w-full border border-gray-200 rounded-xl p-3 text-sm font-mono focus:outline-none focus:border-accent uppercase" placeholder="SUMMER20" />
                </div>
                <button type="submit" className="w-full bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors mt-4 active:scale-95">Save Promo Code</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Promo Modal */}
      <AnimatePresence>
        {editingPromo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingPromo(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setEditingPromo(null)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Edit Promo Code</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Campaign Title</label>
                  <input type="text" value={editingPromo.title} onChange={(e) => setEditingPromo({ ...editingPromo, title: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Promo Code</label>
                  <input type="text" value={editingPromo.code} onChange={(e) => setEditingPromo({ ...editingPromo, code: e.target.value.toUpperCase() })} className="w-full border border-gray-200 rounded-xl p-3 text-sm font-mono focus:outline-none focus:border-accent uppercase" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Status</label>
                  <select value={editingPromo.status} onChange={(e) => setEditingPromo({ ...editingPromo, status: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent bg-white">
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setEditingPromo(null)} className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                  <button onClick={handleEditPromo} className="flex-1 bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors">Save Changes</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Promo Confirmation */}
      <AnimatePresence>
        {deletePromoId !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeletePromoId(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm relative z-10 shadow-2xl mx-4 text-center"
            >
              <div className="w-14 h-14 mx-auto bg-red-50 rounded-full flex items-center justify-center mb-4"><Trash2 size={24} className="text-red-500" /></div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Promo Code?</h2>
              <p className="text-sm text-gray-500 mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeletePromoId(null)} className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={handleDeletePromo} className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-colors">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
