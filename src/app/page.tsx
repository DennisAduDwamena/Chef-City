'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Bell, TrendingUp, Users, MessageSquare, Megaphone, ArrowUpRight, Flame, MapPin, Clock } from 'lucide-react'
import Link from 'next/link'
import UndoRedoButtons from '@/components/UndoRedoButtons'
import { useUndoRedo } from '@/hooks/useUndoRedo'

interface StatData {
  title: string
  value: string
  trend: string
  valueRaw: number
}

interface DashboardState {
  stats: StatData[]
  chartTimeframe: string
  notifications: number
}

export default function Dashboard() {
  const [timeframe, setTimeframe] = useState('This Week')
  const [searchQuery, setSearchQuery] = useState('')
  const [notifCount, setNotifCount] = useState(3)
  const [storeName, setStoreName] = useState("Kofie's Kitchen")

  useEffect(() => {
    const stored = localStorage.getItem('chef-city-settings')
    if (stored) {
      const parsed = JSON.parse(stored)
      setStoreName(parsed.storeName || "Kofie's Kitchen")
      setNotifCount(parsed.notifNewOrders ? 3 : 0)
    }
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'chef-city-settings' && e.newValue) {
        const parsed = JSON.parse(e.newValue)
        setStoreName(parsed.storeName || "Kofie's Kitchen")
        setNotifCount(parsed.notifNewOrders ? 3 : 0)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const { state: dashState, set: setDashState, undo, redo, canUndo, canRedo } = useUndoRedo<DashboardState>({
    stats: [
      { title: 'Total Revenue', value: '$12,450.00', trend: '+14.5%', valueRaw: 12450 },
      { title: 'Total Orders', value: '845', trend: '+8.2%', valueRaw: 845 },
      { title: 'Active Chats', value: '24', trend: '+2', valueRaw: 24 },
      { title: 'Ad Reach', value: '45.2k', trend: '+22.4%', valueRaw: 45200 },
    ],
    chartTimeframe: 'This Week',
    notifications: 3,
  })

  const chartsData: Record<string, number[]> = {
    'Today': [10, 20, 15, 40, 25, 30, 60, 20, 40, 30, 80, 50],
    'This Week': [40, 70, 45, 90, 65, 85, 120, 60, 80, 50, 110, 95],
    'This Month': [80, 120, 90, 150, 110, 130, 200, 100, 140, 110, 180, 160]
  }

  const handleNotifClick = () => {
    setNotifCount(0)
    setDashState({ ...dashState, notifications: 0 })
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Dashboard Overview</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Welcome back, {storeName}. Here&apos;s your real-time performance.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <UndoRedoButtons onUndo={undo} onRedo={redo} canUndo={canUndo} canRedo={canRedo} />
          <div className="relative group hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-accent transition-colors" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders, customers, or ads..."
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-medium w-48 lg:w-72 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all premium-shadow"
            />
          </div>
          <button onClick={handleNotifClick} className="relative p-2.5 bg-white border border-gray-200 rounded-full text-gray-600 hover:text-accent hover:border-accent/30 transition-colors premium-shadow active:scale-95">
            <Bell size={20} />
            {notifCount > 0 && <span className="absolute top-0 right-0 w-3 h-3 bg-accent rounded-full border-2 border-white animate-pulse"></span>}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-12">

          {/* Analytics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
            {dashState.stats.map((stat, idx) => (
              <StatCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                trend={stat.trend}
                icon={idx === 0 ? TrendingUp : idx === 1 ? Search : idx === 2 ? MessageSquare : Megaphone}
                color={idx === 0 ? 'text-emerald-500' : idx === 1 ? 'text-blue-500' : idx === 2 ? 'text-orange-500' : 'text-purple-500'}
                bg={idx === 0 ? 'bg-emerald-500/10' : idx === 1 ? 'bg-blue-500/10' : idx === 2 ? 'bg-orange-500/10' : 'bg-purple-500/10'}
                delay={0.1}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[300px] lg:min-h-[400px]">
            {/* Chart / Main Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="lg:col-span-2 glass-card rounded-2xl p-4 sm:p-6 flex flex-col premium-shadow border border-gray-100"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-bold text-gray-900">Revenue Overview</h2>
                <select
                  value={timeframe}
                  onChange={(e) => { setTimeframe(e.target.value); setDashState({ ...dashState, chartTimeframe: e.target.value }) }}
                  className="bg-gray-50 border border-gray-200 text-sm font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-accent"
                >
                  <option>Today</option>
                  <option>This Week</option>
                  <option>This Month</option>
                </select>
              </div>
              <div className="flex-1 min-h-[200px] bg-gray-50/50 rounded-xl border border-gray-100 flex items-end p-2 sm:p-4 pt-8 gap-1 sm:gap-2 relative overflow-visible">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={timeframe}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 w-full h-full flex items-end gap-1 sm:gap-2"
                  >
                    {chartsData[timeframe].map((h: number, i: number) => {
                      const maxVal = Math.max(...chartsData[timeframe])
                      const isMax = h === maxVal
                      return (
                        <motion.div
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${(h / maxVal) * 100}%` }}
                          transition={{ delay: i * 0.05, duration: 0.5, type: 'spring' }}
                          className={`flex-1 bg-gradient-to-t from-primary/80 to-primary/40 rounded-t-sm hover:from-accent hover:to-accent/60 transition-colors cursor-pointer group relative`}
                        >
                          <div className={`absolute left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1.5 px-2.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 ${isMax ? '-top-10' : '-top-8'}`}>
                            <span className="font-bold">${h}0</span>
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Popular Dishes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="col-span-1 glass-card rounded-2xl p-4 sm:p-6 flex flex-col premium-shadow border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Flame className="text-orange-500 shrink-0" size={20} />
                  <span className="truncate">Trending Dishes</span>
                </h2>
                <Link href="/menu">
                  <button className="text-sm text-accent font-medium hover:underline whitespace-nowrap">View All</button>
                </Link>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
                {[
                  { name: 'Spicy Jollof Rice', orders: '124', trend: '+12%', img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=150&q=80' },
                  { name: 'Grilled Tilapia', orders: '98', trend: '+5%', img: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=150&q=80' },
                  { name: 'Suya Platter', orders: '85', trend: '-2%', img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=150&q=80' },
                  { name: 'Plantain Bites', orders: '76', trend: '+18%', img: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?w=150&q=80' }
                ].map((item, idx) => (
                  <div key={idx} onClick={() => {}} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group border border-transparent hover:border-gray-100">
                    <img src={item.img} alt={item.name} className="w-12 h-12 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-sm truncate">{item.name}</h3>
                      <p className="text-xs text-gray-500 font-medium">{item.orders} orders today</p>
                    </div>
                    <div className={`text-xs font-bold shrink-0 ${item.trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>
                      {item.trend}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Live Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="glass-card rounded-2xl p-4 sm:p-6 premium-shadow border border-gray-100"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Live Activity Feed</h2>
              <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="hidden sm:inline">Live Updates</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              {[
                { type: 'order', link: '/orders', title: 'New Order #4829', desc: 'Spicy Jollof Rice (x2), Coke', time: 'Just now', icon: Search, color: 'bg-blue-500/10 text-blue-500' },
                { type: 'chat', link: '/chat', title: 'Message from Sarah', desc: 'Is the delivery on the way?', time: '2m ago', icon: MessageSquare, color: 'bg-orange-500/10 text-orange-500' },
                { type: 'ad', link: '/ads', title: 'Campaign Milestone', desc: 'Weekend Promo hit 10k views', time: '15m ago', icon: Megaphone, color: 'bg-purple-500/10 text-purple-500' },
              ].map((activity, idx) => (
                <Link href={activity.link} key={idx}>
                  <div className="flex gap-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all bg-white cursor-pointer group h-full">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activity.color} group-hover:scale-110 transition-transform`}>
                      <activity.icon size={18} />
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-sm text-gray-900 truncate">{activity.title}</h4>
                        <span className="text-xs text-gray-400 font-medium whitespace-nowrap shrink-0">{activity.time}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{activity.desc}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, trend, icon: Icon, color, bg, delay, onClick }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -5 }}
      onClick={onClick}
      className="glass-card p-4 sm:p-6 rounded-2xl flex flex-col gap-4 premium-shadow border border-gray-100 hover:border-gray-200 transition-all group"
    >
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${bg} ${color} group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        <div className="flex items-center gap-1 text-xs font-bold bg-gray-50 px-2 py-1 rounded-lg border border-gray-100 text-gray-600">
          <ArrowUpRight size={14} className={trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'} />
          <span className={trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}>{trend}</span>
        </div>
      </div>
      <div>
        <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
        <p className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
      </div>
    </motion.div>
  )
}
