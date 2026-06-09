'use client'

import React from 'react'
import { LineChart, Users, Star, ArrowUpRight, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'


interface InsightsState {
  totalCustomers: number
  retentionRate: number
  avgRating: number
  totalReviews: number
}

export default function CustomerInsights() {
  const [state, setState] = React.useState<InsightsState>({
    totalCustomers: 1245,
    retentionRate: 68,
    avgRating: 4.9,
    totalReviews: 842,
  })

  const handleGenerateReport = () => {
    alert('Generating detailed analytics report... (Feature coming soon)')
  }

  const handleRefreshMetrics = () => {
    const newCustomers = state.totalCustomers + Math.floor(Math.random() * 10)
    const newRetention = Math.min(100, state.retentionRate + Math.random() * 2 - 0.5)
    const newRating = Math.min(5, Math.max(0, state.avgRating + (Math.random() * 0.2 - 0.1)))
    setState({
      ...state,
      totalCustomers: newCustomers,
      retentionRate: Math.round(newRetention * 10) / 10,
      avgRating: Math.round(newRating * 10) / 10,
      totalReviews: state.totalReviews + Math.floor(Math.random() * 5),
    })
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)]">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Customer Insights</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Understand your audience and retention metrics.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button onClick={handleRefreshMetrics} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors active:scale-95">
            <TrendingUp size={16} className="inline mr-1" /> Refresh
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ y: -3 }}
              onClick={() => {}}
              className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-gray-200 transition-all"
            >
              <div className="flex items-center gap-2 text-gray-500 mb-2"><Users size={18} /> Total Customers</div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">{state.totalCustomers.toLocaleString()}</h2>
              <p className="text-xs text-emerald-500 font-medium mt-2 flex items-center gap-1"><ArrowUpRight size={14} /> +{Math.floor(Math.random() * 15 + 5)} this week</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ y: -3 }}
              onClick={() => {}}
              className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-gray-200 transition-all"
            >
              <div className="flex items-center gap-2 text-gray-500 mb-2"><LineChart size={18} /> Retention Rate</div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">{state.retentionRate}%</h2>
              <p className="text-xs text-emerald-500 font-medium mt-2 flex items-center gap-1"><ArrowUpRight size={14} /> +{state.retentionRate > 65 ? '2.4' : '1.8'}% from last month</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ y: -3 }}
              onClick={() => {}}
              className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-gray-200 transition-all"
            >
              <div className="flex items-center gap-2 text-gray-500 mb-2"><Star size={18} /> Avg. Rating</div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">{state.avgRating}/5</h2>
              <p className="text-xs text-gray-500 font-medium mt-2 flex items-center gap-1">Based on {state.totalReviews} reviews</p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onClick={handleGenerateReport}
            className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 premium-shadow min-h-[300px] sm:min-h-[400px] flex items-center justify-center flex-col text-center mt-8 cursor-pointer hover:border-accent/20 transition-all group"
          >
             <LineChart size={48} className="text-gray-300 group-hover:text-accent/40 mb-4 transition-colors" />
             <h3 className="text-lg font-bold text-gray-900 mb-2">Detailed Analytics Dashboard</h3>
             <p className="text-gray-500 max-w-sm text-sm">Click to generate a full breakdown of customer demographics, ordering habits, and lifecycle stages.</p>
             <button onClick={(e) => { e.stopPropagation(); handleGenerateReport(); }} className="mt-6 bg-accent text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-accentHover transition-colors active:scale-95">
               Generate Report
             </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
