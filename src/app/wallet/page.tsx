'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wallet, ArrowUpRight, ArrowDownRight, RefreshCw, Send, Download, Activity, X, Edit3, Trash2 } from 'lucide-react'


interface Transaction {
  id: number
  type: string
  desc: string
  amount: number
  date: string
  status: string
}

interface WalletState {
  availableBalance: number
  transactions: Transaction[]
}

const INITIAL_WALLET: WalletState = {
  availableBalance: 8450.00,
  transactions: [
    { id: 1, type: 'credit', desc: 'Payout from Uber Eats', amount: 1250.00, date: 'Today, 2:45 PM', status: 'Completed' },
    { id: 2, type: 'debit', desc: 'Social Ad Campaign (Meta)', amount: 150.00, date: 'Today, 10:00 AM', status: 'Completed' },
    { id: 3, type: 'credit', desc: 'Direct Order #4829', amount: 19.50, date: 'Yesterday', status: 'Completed' },
    { id: 4, type: 'credit', desc: 'Direct Order #4828', amount: 45.00, date: 'Yesterday', status: 'Completed' },
    { id: 5, type: 'debit', desc: 'Platform Fee (Chef City)', amount: 49.00, date: 'May 1', status: 'Completed' },
  ]
}

function loadWallet(): WalletState {
  if (typeof window === 'undefined') return INITIAL_WALLET
  const saved = localStorage.getItem('chef_city_wallet')
  if (saved) {
    try { return JSON.parse(saved) } catch { return INITIAL_WALLET }
  }
  return INITIAL_WALLET
}

export default function WalletRevenue() {
  const [isExporting, setIsExporting] = React.useState(false)
  const [isRequesting, setIsRequesting] = React.useState(false)
  const [modalOpen, setModalOpen] = React.useState(false)
  const [selectedTx, setSelectedTx] = React.useState<Transaction | null>(null)
  const [editingTx, setEditingTx] = React.useState<Transaction | null>(null)
  const [deleteTxId, setDeleteTxId] = React.useState<number | null>(null)

  const [wallet, setWallet] = React.useState<WalletState>(loadWallet)

  React.useEffect(() => {
    localStorage.setItem('chef_city_wallet', JSON.stringify(wallet))
  }, [wallet])

  const handleExport = () => {
    setIsExporting(true)
    setTimeout(() => {
      setIsExporting(false)
      alert('CSV exported successfully!')
    }, 1500)
  }

  const handlePayout = (e: React.FormEvent) => {
    e.preventDefault()
    setIsRequesting(true)
    setTimeout(() => {
      setIsRequesting(false)
      setModalOpen(false)
      setWallet({
        ...wallet,
        availableBalance: 0,
        transactions: [{
          id: Date.now(),
          type: 'debit',
          desc: 'Payout Withdrawal',
          amount: wallet.availableBalance,
          date: 'Just now',
          status: 'Processing'
        }, ...wallet.transactions]
      })
    }, 2000)
  }

  const handleEditTx = () => {
    if (!editingTx) return
    setWallet({
      ...wallet,
      transactions: wallet.transactions.map(tx => tx.id === editingTx.id ? editingTx : tx)
    })
    setSelectedTx(editingTx)
    setEditingTx(null)
  }

  const handleDeleteTx = () => {
    if (deleteTxId === null) return
    setWallet({
      ...wallet,
      transactions: wallet.transactions.filter(tx => tx.id !== deleteTxId)
    })
    setSelectedTx(null)
    setDeleteTxId(null)
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)] relative">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Wallet & Revenue</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Manage your payouts, transactions, and earnings.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="bg-white border border-gray-200 text-gray-700 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-gray-50 transition-colors shadow-sm active:scale-95"
          >
            {isExporting ? <RefreshCw size={16} className="animate-spin" /> : <Download size={16} />}
            <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
          <button
            onClick={() => setModalOpen(true)}
            disabled={wallet.availableBalance <= 0}
            className="bg-primary hover:bg-sidebarHover text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors shadow-md active:scale-95 disabled:opacity-50"
          >
            <Send size={16} /> <span className="hidden sm:inline">Request Payout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-8 pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <motion.div
              whileHover={{ y: -3 }}
              onClick={() => {}}
              className="bg-primary text-white rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-xl cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
              <div className="flex items-center gap-2 text-white/70 mb-4">
                <Wallet size={18} />
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider">Available Balance</h3>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black mb-2">${wallet.availableBalance.toFixed(2)}</h2>
              <p className="text-xs text-emerald-400 font-medium flex items-center gap-1 mt-4">
                <ArrowUpRight size={14} /> +12% from last week
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              onClick={() => {}}
              className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 premium-shadow group hover:border-accent/20 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <Activity size={18} />
                  <h3 className="text-sm font-bold">Total Revenue</h3>
                </div>
                <span className="bg-gray-50 text-gray-500 text-xs px-2 py-1 rounded font-medium border border-gray-100">This Month</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">$12,450.00</h2>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              onClick={() => {}}
              className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 premium-shadow group hover:border-accent/20 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <RefreshCw size={18} />
                  <h3 className="text-sm font-bold">Pending Payouts</h3>
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">$1,250.00</h2>
              <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
                <div className="bg-accent h-full w-2/3 rounded-full animate-pulse"></div>
              </div>
              <p className="text-xs text-gray-500 font-medium mt-2 text-right">Processing...</p>
            </motion.div>
          </div>

          {/* Transaction History */}
          <div className="bg-white rounded-2xl border border-gray-100 premium-shadow overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Recent Transactions</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {wallet.transactions.map((tx) => (
                <div key={tx.id} onClick={() => setSelectedTx(tx)} className="p-3 sm:p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 ${tx.type === 'credit' ? 'bg-emerald-50 text-emerald-500 group-hover:bg-emerald-100' : 'bg-red-50 text-red-500 group-hover:bg-red-100'} transition-colors`}>
                      {tx.type === 'credit' ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">{tx.desc}</h4>
                      <p className="text-[10px] sm:text-xs text-gray-500 font-medium">{tx.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <div className="text-right">
                      <div className={`text-xs sm:text-sm font-bold ${tx.type === 'credit' ? 'text-emerald-500' : 'text-gray-900'}`}>
                        {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </div>
                      <div className="text-[10px] sm:text-xs text-gray-400 font-medium mt-0.5">{tx.status}</div>
                    </div>
                    {tx.desc === 'Payout Withdrawal' && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => { e.stopPropagation(); setEditingTx(tx); }} className="p-1.5 text-gray-400 hover:text-accent hover:bg-accent/5 rounded-lg transition-colors" title="Edit">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setDeleteTxId(tx.id); }} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Detail Modal */}
      <AnimatePresence>
        {selectedTx && !editingTx && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedTx(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setSelectedTx(null)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${selectedTx.type === 'credit' ? 'bg-emerald-50 text-emerald-500' : 'bg-red-50 text-red-500'}`}>
                  {selectedTx.type === 'credit' ? <ArrowDownRight size={24} /> : <ArrowUpRight size={24} />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedTx.desc}</h2>
                  <p className="text-sm text-gray-500">{selectedTx.date}</p>
                </div>
              </div>
              <div className="space-y-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Amount</h3>
                  <p className={`text-2xl font-black ${selectedTx.type === 'credit' ? 'text-emerald-500' : 'text-gray-900'}`}>
                    {selectedTx.type === 'credit' ? '+' : '-'}${selectedTx.amount.toFixed(2)}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Status</h3>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                    selectedTx.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                    selectedTx.status === 'Processing' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {selectedTx.status}
                  </span>
                </div>
              </div>
              {selectedTx.desc === 'Payout Withdrawal' && (
                <div className="flex gap-3">
                  <button onClick={() => { setEditingTx(selectedTx); }} className="flex-1 bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors active:scale-95 flex items-center justify-center gap-2">
                    <Edit3 size={16} /> Edit
                  </button>
                  <button onClick={() => { setDeleteTxId(selectedTx.id); setSelectedTx(null); }} className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors active:scale-95 flex items-center justify-center gap-2">
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {editingTx && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingTx(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setEditingTx(null)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Edit Transaction</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Description</label>
                  <input type="text" value={editingTx.desc} onChange={(e) => setEditingTx({ ...editingTx, desc: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Amount ($)</label>
                  <input type="number" value={editingTx.amount} onChange={(e) => setEditingTx({ ...editingTx, amount: parseFloat(e.target.value) || 0 })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Date</label>
                  <input type="text" value={editingTx.date} onChange={(e) => setEditingTx({ ...editingTx, date: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Status</label>
                  <select value={editingTx.status} onChange={(e) => setEditingTx({ ...editingTx, status: e.target.value })} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent bg-white">
                    <option>Completed</option>
                    <option>Processing</option>
                    <option>Failed</option>
                  </select>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setEditingTx(null)} className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                  <button onClick={handleEditTx} className="flex-1 bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors">Save Changes</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Transaction Confirmation */}
      <AnimatePresence>
        {deleteTxId !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteTxId(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm relative z-10 shadow-2xl mx-4 text-center"
            >
              <div className="w-14 h-14 mx-auto bg-red-50 rounded-full flex items-center justify-center mb-4"><Trash2 size={24} className="text-red-500" /></div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Transaction?</h2>
              <p className="text-sm text-gray-500 mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteTxId(null)} className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={handleDeleteTx} className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-colors">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payout Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Request Payout</h2>
              <p className="text-sm text-gray-500 mb-6">Transfer available funds to your connected bank account.</p>
              <form onSubmit={handlePayout} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Amount to withdraw</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                    <input
                      required
                      type="number"
                      defaultValue={wallet.availableBalance.toFixed(2)}
                      max={wallet.availableBalance}
                      step="0.01"
                      className="w-full border border-gray-200 rounded-xl pl-8 py-3 text-sm font-bold text-gray-900 focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Destination</label>
                  <select className="w-full border border-gray-200 rounded-xl p-3 text-sm font-medium focus:outline-none focus:border-accent bg-white">
                    <option>Visa ending in 4242</option>
                    <option>Bank Account ending in 0098</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={isRequesting || wallet.availableBalance <= 0}
                  className="w-full bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors mt-4 flex justify-center items-center gap-2 disabled:opacity-50 active:scale-95"
                >
                  {isRequesting ? <RefreshCw size={18} className="animate-spin" /> : null}
                  {isRequesting ? 'Processing...' : 'Confirm Payout'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
