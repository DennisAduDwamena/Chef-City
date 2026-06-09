'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Utensils, 
  Megaphone, 
  Share2, 
  MessageSquare, 
  LineChart, 
  Tag, 
  Wallet, 
  Truck, 
  Wand2, 
  Settings, 
  Store,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const menuItems = [
  { icon: LayoutDashboard, label: 'Real-time Analytics', href: '/' },
  { icon: ShoppingCart, label: 'Orders', href: '/orders' },
  { icon: Utensils, label: 'Menu Management', href: '/menu' },
  { icon: Megaphone, label: 'Ad & Campaign Studio', href: '/ads' },
  { icon: Share2, label: 'Social Media Ad Generator', href: '/social-ads' },
  { icon: MessageSquare, label: 'Live Chat Room', href: '/chat' },
  { icon: LineChart, label: 'Customer Insights', href: '/insights' },
  { icon: Tag, label: 'Promotions', href: '/promotions' },
  { icon: Wallet, label: 'Wallet & Revenue', href: '/wallet' },
  { icon: Truck, label: 'Delivery Tracking', href: '/tracking' },
  { icon: Wand2, label: 'AI Recommendations', href: '/ai' },
  { icon: Settings, label: 'Settings', href: '/settings' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [vendorName, setVendorName] = useState("Kofie's Kitchen")
  const [vendorAvatar, setVendorAvatar] = useState("https://api.dicebear.com/7.x/avataaars/svg?seed=Felix")

  useEffect(() => {
    const stored = localStorage.getItem('chef-city-settings')
    if (stored) {
      const parsed = JSON.parse(stored)
      setVendorName(parsed.storeName || "Kofie's Kitchen")
      if (parsed.avatar) setVendorAvatar(parsed.avatar)
    }
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'chef-city-settings' && e.newValue) {
        const parsed = JSON.parse(e.newValue)
        setVendorName(parsed.storeName || "Kofie's Kitchen")
        if (parsed.avatar) setVendorAvatar(parsed.avatar)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const sidebarContent = (
    <>
      <div className="p-6 flex items-center justify-between h-20 border-b border-white/10">
        {!collapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 font-bold text-xl tracking-tight"
          >
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white">
              C
            </div>
            Chef City
          </motion.div>
        )}
        {collapsed && (
          <div className="w-8 h-8 mx-auto rounded-lg bg-accent flex items-center justify-center text-white font-bold">
            C
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 bg-white text-primary p-1 rounded-full shadow-md hover:scale-110 transition-transform z-30 hidden lg:block"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 no-scrollbar flex flex-col gap-1">
        {menuItems.map((item, idx) => {
          const isActive = pathname === item.href
          return (
            <Link key={idx} href={item.href}>
              <div className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group relative ${isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                <item.icon size={20} className={isActive ? 'text-accent' : 'group-hover:text-accent transition-colors'} />
                {!collapsed && (
                  <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>
                )}
                {isActive && (
                  <motion.div 
                    layoutId="active-nav"
                    className="absolute left-0 w-1 h-6 bg-accent rounded-r-full"
                  />
                )}
              </div>
            </Link>
          )
        })}
      </div>

      <div className="p-4 border-t border-white/10">
        <Link href="/storefront">
          <div className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 text-white/60 hover:bg-white/5 hover:text-white ${collapsed ? 'justify-center' : ''}`}>
            <Store size={20} />
            {!collapsed && <span className="font-medium text-sm whitespace-nowrap">Back to Storefront</span>}
          </div>
        </Link>
        {!collapsed && (
          <div className="mt-4 px-4 py-2 relative group">
            {isEditingProfile ? (
              <div className="flex flex-col gap-2">
                <input 
                  type="text" 
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-accent"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button onClick={() => { const existing = JSON.parse(localStorage.getItem('chef-city-settings') || '{}'); localStorage.setItem('chef-city-settings', JSON.stringify({ ...existing, storeName: vendorName, avatar: vendorAvatar })); setIsEditingProfile(false) }} className="text-xs bg-accent text-white px-2 py-1 rounded w-full">Save</button>
                  <button onClick={() => { const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`; setVendorAvatar(newAvatar); const existing = JSON.parse(localStorage.getItem('chef-city-settings') || '{}'); localStorage.setItem('chef-city-settings', JSON.stringify({ ...existing, avatar: newAvatar })) }} className="text-xs bg-white/10 text-white px-2 py-1 rounded w-full">New Avatar</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => setIsEditingProfile(true)}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-accent to-orange-400 p-[2px] group-hover:scale-105 transition-transform">
                  <div className="w-full h-full bg-primary rounded-full border-2 border-primary overflow-hidden">
                    <img src={vendorAvatar} alt="Profile" className="w-full h-full object-cover bg-white/10" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white group-hover:text-accent transition-colors">{vendorName}</span>
                  <span className="text-xs text-white/50">Premium Vendor</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 280 }}
        className="hidden lg:flex h-full bg-primary text-white flex-col shrink-0 border-r border-white/10 relative transition-all duration-300 ease-in-out z-20"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile sidebar drawer */}
      <motion.aside
        initial={false}
        animate={{ x: mobileOpen ? 0 : -320 }}
        className="lg:hidden fixed top-0 left-0 h-full w-[280px] bg-primary text-white flex flex-col border-r border-white/10 z-40 shadow-2xl"
      >
        {sidebarContent}
      </motion.aside>
    </>
  )
}
