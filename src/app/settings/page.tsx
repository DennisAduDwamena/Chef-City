'use client'

import React from 'react'
import { Settings as SettingsIcon, Bell, Shield, Store, CreditCard, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'


interface SettingsState {
  storeName: string
  description: string
  email: string
  phone: string
  notifNewOrders: boolean
  notifChatMessages: boolean
  notifPayouts: boolean
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [activeTab, setActiveTab] = React.useState('Store Profile')
  const [isSaving, setIsSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  const [settings, setSettings] = React.useState<SettingsState>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('chef-city-settings')
      if (stored) return JSON.parse(stored)
    }
    return {
      storeName: "Kofie's Kitchen",
      description: 'Authentic Ghanaian cuisine delivered fresh and hot.',
      email: 'hello@kofieskitchen.com',
      phone: '+233 24 123 4567',
      notifNewOrders: true,
      notifChatMessages: true,
      notifPayouts: true,
    }
  })

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      localStorage.setItem('chef-city-settings', JSON.stringify(settings))
      setIsSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }, 1000)
  }

  const handleEditPayment = (method: string) => {
    alert(`Editing ${method}... (Full payment management coming soon)`)
  }

  const handleAddPayment = () => {
    alert('Add new payment method... (Full payment management coming soon)')
  }

  const handleUpdatePassword = () => {
    alert('Password update request submitted! (Full security features coming soon)')
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)] relative">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Settings</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Manage your store preferences and account.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-accent text-white px-4 sm:px-6 py-2.5 rounded-full text-sm font-bold shadow-md hover:bg-accentHover transition-colors flex items-center gap-2 active:scale-95"
          >
            {isSaving ? 'Saving...' : saved ? <><Check size={16} /> Saved</> : 'Save Changes'}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
        <div className="w-full lg:w-64 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible hide-scrollbar shrink-0">
          {[
            { icon: Store, label: 'Store Profile' },
            { icon: SettingsIcon, label: 'Appearance' },
            { icon: CreditCard, label: 'Payment Methods' },
            { icon: Bell, label: 'Notifications' },
            { icon: Shield, label: 'Security' },
          ].map((item, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(item.label)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 ${activeTab === item.label ? 'bg-white premium-shadow text-accent' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}
            >
              <item.icon size={18} /> {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 w-full max-w-2xl bg-white rounded-2xl border border-gray-100 premium-shadow p-4 sm:p-8 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'Store Profile' && (
              <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Store Profile</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Store Name</label>
                    <input
                      type="text"
                      value={settings.storeName}
                      onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</label>
                    <textarea
                      value={settings.description}
                      onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                      rows={3}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Contact Email</label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={settings.phone}
                        onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'Appearance' && (
              <motion.div key="appearance" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Appearance</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-gray-900">Dark Mode</div>
                      <div className="text-xs text-gray-500">Toggle dark mode manually.</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
                      <input
                        type="checkbox"
                        checked={theme === 'dark'}
                        onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                    </label>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'Payment Methods' && (
              <motion.div key="payments" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Payment Methods & Payouts</h2>
                
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center font-bold text-xs uppercase tracking-wider border border-blue-100">Paystack</div>
                      <div>
                        <div className="font-bold text-sm text-gray-900">Paystack Mobile Money</div>
                        <div className="text-xs text-gray-500">MTN MoMo: 024 *** 4567</div>
                      </div>
                    </div>
                    <button onClick={() => handleEditPayment('Paystack')} className="text-sm font-bold text-accent hover:text-accentHover transition-colors">
                      Edit
                    </button>
                  </div>

                  <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center font-bold text-gray-500">MC</div>
                      <div>
                        <div className="font-bold text-sm text-gray-900">Mastercard</div>
                        <div className="text-xs text-gray-500">Ending in 4242 • Expires 12/28</div>
                      </div>
                    </div>
                    <button onClick={() => handleEditPayment('Mastercard')} className="text-sm font-bold text-accent hover:text-accentHover transition-colors">
                      Edit
                    </button>
                  </div>
                </div>
                
                <button onClick={handleAddPayment} className="mt-6 w-full border-2 border-dashed border-gray-200 rounded-xl py-3 text-sm font-bold text-gray-500 hover:text-gray-900 hover:border-gray-400 transition-colors active:scale-[0.99]">
                  + Add Payment Method
                </button>
              </motion.div>
            )}

            {activeTab === 'Notifications' && (
              <motion.div key="notifs" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Notifications</h2>
                <div className="space-y-4">
                  {[
                    { key: 'notifNewOrders' as const, title: 'New Orders', desc: 'Get push notifications for incoming orders.' },
                    { key: 'notifChatMessages' as const, title: 'Chat Messages', desc: 'Receive alerts when customers message you.' },
                    { key: 'notifPayouts' as const, title: 'Payouts', desc: 'Get notified when payouts are processed.' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-gray-900">{item.title}</div>
                        <div className="text-xs text-gray-500">{item.desc}</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
                        <input
                          type="checkbox"
                          checked={settings[item.key]}
                          onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'Security' && (
              <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Security</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Current Password</label>
                    <input type="password" placeholder="••••••••" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent" />
                  </div>
                  <button onClick={handleUpdatePassword} className="bg-gray-900 text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors active:scale-95">
                    Update Password
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
