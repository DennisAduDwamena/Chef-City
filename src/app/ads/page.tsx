'use client'

import React from 'react'
import { Megaphone, Plus, TrendingUp, Users, Activity, Edit3, Trash2, MoreHorizontal, X, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'


interface Campaign {
  name: string
  platform: string
  reach: string
  spend: string
  status: string
  conversion: string
}

const INITIAL_CAMPAIGNS: Campaign[] = [
  { name: 'Weekend Flash Sale', platform: 'Instagram', reach: '45.2k', spend: '$150.00', status: 'Active', conversion: '4.2%' },
  { name: 'New Menu Launch', platform: 'Facebook', reach: '12.8k', spend: '$50.00', status: 'Paused', conversion: '2.1%' }
]

export default function AdCampaignStudio() {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>(INITIAL_CAMPAIGNS)
  const [editingIdx, setEditingIdx] = React.useState<number | null>(null)
  const [editForm, setEditForm] = React.useState<Campaign | null>(null)
  const [deleteConfirmIdx, setDeleteConfirmIdx] = React.useState<number | null>(null)
  const [openMoreIdx, setOpenMoreIdx] = React.useState<number | null>(null)

  const toggleStatus = (idx: number) => {
    setCampaigns(campaigns.map((c, i) =>
      i === idx ? { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' } : c
    ))
    setOpenMoreIdx(null)
  }

  const addCampaign = () => {
    const name = prompt('Campaign name:')
    if (name && name.trim()) {
      setCampaigns([...campaigns, {
        name: name.trim(),
        platform: 'Instagram',
        reach: '0',
        spend: '$0.00',
        status: 'Active',
        conversion: '0%'
      }])
    }
  }

  const handleEdit = (idx: number) => {
    setEditForm({ ...campaigns[idx] })
    setEditingIdx(idx)
  }

  const handleEditSave = () => {
    if (editingIdx === null || !editForm) return
    setCampaigns(campaigns.map((c, i) => i === editingIdx ? editForm : c))
    setEditingIdx(null)
    setEditForm(null)
  }

  const handleDelete = (idx: number) => {
    setCampaigns(campaigns.filter((_, i) => i !== idx))
    setDeleteConfirmIdx(null)
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)]">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Ad & Campaign Studio</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Manage and track your active advertisements.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button onClick={addCampaign} className="bg-accent hover:bg-accentHover text-white px-4 sm:px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-accent/20 transition-all hover:scale-105 active:scale-95">
            <Plus size={18} /> <span className="hidden sm:inline">New Campaign</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              { icon: Users, label: 'Total Reach', value: '58.0k', color: 'text-gray-900' },
              { icon: Activity, label: 'Avg. Conversion', value: '3.8%', color: 'text-emerald-500' },
              { icon: TrendingUp, label: 'Total Spend', value: '$200.00', color: 'text-gray-900' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -3 }}
                onClick={() => {}}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-gray-200 transition-all"
              >
                <div className="flex items-center gap-2 text-gray-500 mb-2"><stat.icon size={18} /> {stat.label}</div>
                <h2 className={`text-2xl sm:text-3xl font-black ${stat.color}`}>{stat.value}</h2>
              </motion.div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 premium-shadow overflow-hidden mt-8">
            <div className="p-4 sm:p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Active Campaigns</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {campaigns.map((camp, i) => (
                <div key={i} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-gray-50 transition-colors gap-4 relative">
                  <div className="flex items-center gap-4 flex-1 min-w-0" onClick={() => toggleStatus(i)}>
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 ${camp.status === 'Active' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
                      <Megaphone size={24} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate">{camp.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">{camp.platform}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-8 text-xs sm:text-sm shrink-0">
                    <div className="text-center">
                      <div className="font-bold text-gray-900">{camp.reach}</div>
                      <div className="text-[10px] sm:text-xs text-gray-500">Reach</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-gray-900">{camp.spend}</div>
                      <div className="text-[10px] sm:text-xs text-gray-500">Spend</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-emerald-500">{camp.conversion}</div>
                      <div className="text-[10px] sm:text-xs text-gray-500">Conv.</div>
                    </div>
                    <div className="w-20 sm:w-24 flex justify-end">
                      <span className={`text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 rounded-full ${camp.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                        {camp.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(i); }} className="p-1.5 text-gray-400 hover:text-accent hover:bg-accent/5 rounded-lg transition-colors" title="Edit">
                        <Edit3 size={15} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setDeleteConfirmIdx(i); }} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={15} />
                      </button>
                      <div className="relative">
                        <button onClick={(e) => { e.stopPropagation(); setOpenMoreIdx(openMoreIdx === i ? null : i); }} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="More">
                          <MoreHorizontal size={15} />
                        </button>
                        {openMoreIdx === i && (
                          <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-30 py-1 min-w-[140px]">
                            <button onClick={(e) => { e.stopPropagation(); toggleStatus(i); }} className="w-full text-left px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                              {camp.status === 'Active' ? 'Pause' : 'Activate'}
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); setCampaigns([...campaigns]); setOpenMoreIdx(null); }} className="w-full text-left px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                              Duplicate
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Edit Campaign Modal */}
      <AnimatePresence>
        {editingIdx !== null && editForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingIdx(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setEditingIdx(null)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Edit Campaign</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Campaign Name</label>
                  <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Platform</label>
                  <select value={editForm.platform} onChange={(e) => setEditForm({ ...editForm, platform: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent bg-white">
                    <option>Instagram</option>
                    <option>Facebook</option>
                    <option>X (Twitter)</option>
                    <option>Google</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Reach</label>
                  <input type="text" value={editForm.reach} onChange={(e) => setEditForm({ ...editForm, reach: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Spend</label>
                  <input type="text" value={editForm.spend} onChange={(e) => setEditForm({ ...editForm, spend: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Conversion</label>
                  <input type="text" value={editForm.conversion} onChange={(e) => setEditForm({ ...editForm, conversion: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setEditingIdx(null)} className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                  <button onClick={handleEditSave} className="flex-1 bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors">Save Changes</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmIdx !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteConfirmIdx(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm relative z-10 shadow-2xl mx-4 text-center"
            >
              <div className="w-14 h-14 mx-auto bg-red-50 rounded-full flex items-center justify-center mb-4"><Trash2 size={24} className="text-red-500" /></div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Campaign?</h2>
              <p className="text-sm text-gray-500 mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirmIdx(null)} className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirmIdx)} className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-colors">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
