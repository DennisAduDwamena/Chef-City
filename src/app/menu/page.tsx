'use client'

import React, { useMemo, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Edit3, Trash2, MoreVertical, Flame, X } from 'lucide-react'
import UndoRedoButtons from '@/components/UndoRedoButtons'
import { useUndoRedo } from '@/hooks/useUndoRedo'
import { supabase } from '@/lib/supabase'

interface MenuItem {
  id: number
  name: string
  category: string
  price: number
  stock: string
  img: string
  trending: boolean
}

export default function MenuManagement() {
  const [activeTab, setActiveTab] = React.useState('All Items')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  const { state: items, set: setItems, undo, redo, canUndo, canRedo } = useUndoRedo<MenuItem[]>([])

  useEffect(() => {
    const fetchItems = async () => {
      const { data, error } = await supabase.from('menu_items').select('*').order('created_at', { ascending: false })
      if (!error && data) {
        setItems(data as MenuItem[])
      }
      setIsLoading(false)
    }
    fetchItems()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesTab = activeTab === 'All Items' || item.category === activeTab
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesTab && matchesSearch
    })
  }, [items, activeTab, searchQuery])

  const handleDelete = async (id: number) => {
    setItems(items.filter(item => item.id !== id)) // Optimistic UI
    await supabase.from('menu_items').delete().eq('id', id)
  }

  const handleEdit = async (item: MenuItem) => {
    const newName = prompt('Edit dish name:', item.name)
    if (newName && newName.trim()) {
      setItems(items.map(i => i.id === item.id ? { ...i, name: newName.trim() } : i)) // Optimistic UI
      await supabase.from('menu_items').update({ name: newName.trim() }).eq('id', item.id)
    }
  }

  const handleToggleTrending = async (id: number) => {
    const item = items.find(i => i.id === id)
    if (!item) return
    setItems(items.map(i => i.id === id ? { ...i, trending: !i.trending } : i)) // Optimistic UI
    await supabase.from('menu_items').update({ trending: !item.trending }).eq('id', id)
  }

  const handleAddNew = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)
    
    const newItemData = {
      name: formData.get('name') as string,
      category: formData.get('category') as string,
      price: parseFloat(formData.get('price') as string),
      stock: formData.get('stock') as string,
      img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150&q=80',
      trending: false
    }

    // Insert to DB first to get the generated ID
    const { data, error } = await supabase.from('menu_items').insert(newItemData).select().single()
    
    if (!error && data) {
      setItems([data as MenuItem, ...items])
    } else {
      console.error(error)
      // For fallback if DB is not created yet
      setItems([{ ...newItemData, id: Date.now() } as MenuItem, ...items])
    }
    
    setIsAddModalOpen(false)
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)] relative">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Menu Management</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Add, edit, or remove items from your storefront.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <UndoRedoButtons onUndo={undo} onRedo={redo} canUndo={canUndo} canRedo={canRedo} />
          <div className="relative group hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-accent transition-colors" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes..."
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-medium w-48 lg:w-64 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all premium-shadow"
            />
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="bg-accent hover:bg-accentHover text-white px-4 sm:px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-accent/20 transition-all hover:scale-105 active:scale-95">
            <Plus size={18} /> <span className="hidden sm:inline">Add New Dish</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
          <div className="flex items-center gap-2 sm:gap-4 mb-6 border-b border-gray-200 pb-4 overflow-x-auto hide-scrollbar">
            {['All Items', 'Main Course', 'Sides', 'Drinks'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 rounded-full transition-colors whitespace-nowrap ${activeTab === tab ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4">
            <AnimatePresence>
              {isLoading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 text-gray-500">
                  Loading menu items...
                </motion.div>
              ) : filteredItems.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 text-gray-500">
                  No items found matching your criteria.
                </motion.div>
              ) : (
                filteredItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between border border-gray-100 premium-shadow group hover:border-gray-300 transition-all gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-gray-100 relative shrink-0">
                        <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        {item.trending && (
                          <div className="absolute top-1 left-1 bg-white/90 backdrop-blur rounded-full p-0.5 shadow-sm text-orange-500">
                            <Flame size={12} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate">{item.name}</h3>
                        <p className="text-xs text-gray-500 font-medium">{item.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-8 sm:pl-4">
                      <div className="text-right">
                        <div className="text-sm font-bold text-gray-900">${Number(item.price).toFixed(2)}</div>
                        <div className="text-xs text-gray-500">Price</div>
                      </div>

                      <div className="w-20 sm:w-24 text-center">
                        <span className={`text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap ${
                          item.stock === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                          item.stock === 'Low Stock' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {item.stock}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2">
                        <button onClick={() => handleEdit(item)} className="p-2 text-gray-400 hover:text-blue-500 bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors active:scale-90" title="Edit">
                          <Edit3 size={18} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 rounded-lg transition-colors active:scale-90" title="Delete">
                          <Trash2 size={18} />
                        </button>
                        <button onClick={() => handleToggleTrending(item.id)} className={`p-2 rounded-lg transition-colors active:scale-90 ${item.trending ? 'text-orange-500 bg-orange-50' : 'text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100'}`} title={item.trending ? 'Remove trending' : 'Mark as trending'}>
                          <Flame size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors active:scale-90" title="More">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add New Dish Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Add New Dish</h2>
              <form onSubmit={handleAddNew} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Dish Name</label>
                  <input name="name" required type="text" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" placeholder="e.g. Spicy Wings" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Category</label>
                    <select name="category" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent bg-white">
                      <option>Main Course</option>
                      <option>Sides</option>
                      <option>Drinks</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Price ($)</label>
                    <input name="price" required type="number" step="0.01" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent" placeholder="0.00" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Stock Status</label>
                  <select name="stock" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-accent bg-white">
                    <option>Available</option>
                    <option>Low Stock</option>
                    <option>Out of Stock</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-accent text-white py-3 rounded-xl font-bold hover:bg-accentHover transition-colors mt-4 active:scale-95">Save Dish</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
