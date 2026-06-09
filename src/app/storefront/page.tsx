'use client'

import React, { useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ShoppingBag, Plus, Minus, ChevronRight, MessageCircle, Star, Clock } from 'lucide-react'
import UndoRedoButtons from '@/components/UndoRedoButtons'
import { useUndoRedo } from '@/hooks/useUndoRedo'
import CustomerChatWidget from '@/components/CustomerChatWidget'

interface Meal {
  id: number
  name: string
  category: string
  price: number
  rating: number
  time: string
  img: string
  desc: string
}

interface StoreState {
  cartCount: number
  claimedOffer: boolean
}

const meals: Meal[] = [
  { id: 1, name: 'Signature Jollof Rice', category: 'Signature Dishes', price: 15.00, rating: 4.9, time: '20-30 min', img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80', desc: 'Authentic party jollof with grilled chicken, plantains, and coleslaw.' },
  { id: 2, name: 'Spicy Grilled Tilapia', category: 'Grills & BBQ', price: 22.50, rating: 4.8, time: '35-45 min', img: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=600&q=80', desc: 'Fresh tilapia marinated in spicy peppers, served with banku or yam chips.' },
  { id: 3, name: 'Premium Suya Platter', category: 'Grills & BBQ', price: 18.00, rating: 4.9, time: '15-20 min', img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', desc: 'Sliced beef coated in spicy peanut mix, grilled to perfection.' },
  { id: 4, name: 'Plantain Bites', category: 'Sides', price: 5.00, rating: 4.7, time: '10-15 min', img: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?w=600&q=80', desc: 'Sweet, ripe fried plantains.' },
]

const categories = ['All', 'Signature Dishes', 'Grills & BBQ', 'Soups', 'Sides', 'Drinks']
const portions = [
  { name: 'Regular', extra: 0 },
  { name: 'Large', extra: 4.00 },
  { name: 'Family Size', extra: 12.00 }
]

export default function Storefront() {
  const [selectedMeal, setSelectedMeal] = React.useState<Meal | null>(null)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [activeCategory, setActiveCategory] = React.useState('All')
  const [quantity, setQuantity] = React.useState(1)
  const [selectedPortion, setSelectedPortion] = React.useState(0)
  const [storeName, setStoreName] = useState("Kofie's Kitchen")
  const [storeAvatar, setStoreAvatar] = useState("https://api.dicebear.com/7.x/avataaars/svg?seed=Felix")

  useEffect(() => {
    const stored = localStorage.getItem('chef-city-settings')
    if (stored) {
      const parsed = JSON.parse(stored)
      setStoreName(parsed.storeName || "Kofie's Kitchen")
      if (parsed.avatar) setStoreAvatar(parsed.avatar)
    }
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'chef-city-settings' && e.newValue) {
        const parsed = JSON.parse(e.newValue)
        setStoreName(parsed.storeName || "Kofie's Kitchen")
        if (parsed.avatar) setStoreAvatar(parsed.avatar)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const { state, set: setState, undo, redo, canUndo, canRedo } = useUndoRedo<StoreState>({
    cartCount: 0,
    claimedOffer: false,
  })

  const filteredMeals = useMemo(() => {
    return meals.filter(meal => {
      const matchCat = activeCategory === 'All' || meal.category === activeCategory
      const matchSearch = meal.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCat && matchSearch
    })
  }, [activeCategory, searchQuery])

  const handleWhatsAppOrder = (meal: Meal) => {
    const totalPrice = (meal.price + portions[selectedPortion].extra) * quantity
    const text = `Hello ${storeName}! 👋\n\nI'd like to order:\n*${quantity}x ${meal.name}*\nPortion: ${portions[selectedPortion].name}\nTotal Price: $${totalPrice.toFixed(2)}\n\nPlease let me know the delivery details.`
    const url = `https://wa.me/1234567890?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  const handleAddToCart = () => {
    setState({ ...state, cartCount: state.cartCount + quantity })
    setSelectedMeal(null)
    setQuantity(1)
    setSelectedPortion(0)
  }

  const handleClaimOffer = () => {
    setState({ ...state, claimedOffer: true })
    const code = prompt('Promo code FEAST20 applied! Enter your email to receive the offer:')
    if (code) {
      alert(`Offer claimed! Check ${code} for your coupon.`)
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#fafafa] relative overflow-y-auto no-scrollbar">
      {/* Storefront Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 responsive-header-padding py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-gray-100 shrink-0">
            <img src={storeAvatar} alt="Store Logo" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-black text-gray-900 tracking-tight truncate">{storeName}</h1>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs text-gray-500 font-medium mt-0.5">
              <span className="flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded whitespace-nowrap"><Star size={12} className="mr-1 fill-emerald-600" /> 4.9 (1.2k)</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:flex items-center"><Clock size={12} className="mr-1" /> 25-40 min</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <UndoRedoButtons onUndo={undo} onRedo={redo} canUndo={canUndo} canRedo={canRedo} />
          <div className="relative group hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-accent transition-colors" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu..."
              className="pl-10 pr-4 py-2.5 bg-gray-100 border-transparent rounded-full text-sm font-medium w-48 lg:w-64 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="relative p-2.5 sm:p-3 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl"
          >
            <ShoppingBag size={20} />
            <AnimatePresence>
              {state.cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white"
                >
                  {state.cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </header>

      {/* Mobile search */}
      <div className="px-4 sm:px-8 pt-4 sm:hidden">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Hero Banner */}
      <div className="px-4 sm:px-8 py-4 sm:py-6">
        <div className="w-full h-48 sm:h-64 rounded-2xl sm:rounded-3xl bg-gray-900 relative overflow-hidden group cursor-pointer">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" alt="Promo" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
          <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-center">
            <span className="bg-accent text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest px-2 sm:px-3 py-1 rounded-full w-max mb-2 sm:mb-4">Limited Time Offer</span>
            <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-2">Weekend<br />Feast Combo</h2>
            <p className="text-gray-200 text-xs sm:text-sm max-w-sm mb-4 sm:mb-6 hidden sm:block">Get 20% off all family platters this weekend. Use code FEAST20.</p>
            <button onClick={handleClaimOffer} disabled={state.claimedOffer} className="bg-white text-gray-900 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold w-max hover:bg-gray-100 transition-colors active:scale-95 disabled:opacity-50">
              {state.claimedOffer ? '✓ Offer Claimed' : 'Claim Offer'}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Categories */}
      <div className="px-4 sm:px-8 py-2 flex items-center gap-2 sm:gap-3 overflow-x-auto hide-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-gray-900 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="p-4 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 pb-32">
        <AnimatePresence>
          {filteredMeals.map((meal) => (
            <motion.div
              key={meal.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[1.5rem] sm:rounded-[2rem] p-4 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col"
              onClick={() => { setSelectedMeal(meal); setQuantity(1); setSelectedPortion(0); }}
            >
              <div className="w-full h-40 sm:h-48 rounded-xl sm:rounded-2xl overflow-hidden mb-4 relative shrink-0">
                <img src={meal.img} alt={meal.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <button onClick={(e) => { e.stopPropagation(); setState({ ...state, cartCount: state.cartCount + 1 }); }} className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-gray-900 hover:bg-accent hover:text-white transition-colors active:scale-90">
                  <Plus size={18} />
                </button>
              </div>
              <div className="px-2 pb-2 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <h3 className="font-bold text-gray-900 text-sm sm:text-lg leading-tight truncate">{meal.name}</h3>
                  <span className="font-black text-gray-900 text-sm sm:text-lg shrink-0">${meal.price.toFixed(2)}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{meal.desc}</p>
                <button
                  onClick={(e) => { e.stopPropagation(); handleWhatsAppOrder(meal); }}
                  className="w-full py-2.5 sm:py-3 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 active:scale-95"
                >
                  <MessageCircle size={18} /> Order via WhatsApp
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Floating Modal for Details */}
      <AnimatePresence>
        {selectedMeal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setSelectedMeal(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden w-full max-w-lg relative z-10 shadow-2xl flex flex-col max-h-[90vh] mx-4"
            >
              <div className="w-full h-48 sm:h-64 relative shrink-0">
                <img src={selectedMeal.img} className="w-full h-full object-cover" />
                <button
                  onClick={() => setSelectedMeal(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-gray-900 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 sm:p-8 flex-1 overflow-y-auto no-scrollbar">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900">{selectedMeal.name}</h2>
                  <span className="text-xl sm:text-2xl font-black text-accent">${(selectedMeal.price + portions[selectedPortion].extra).toFixed(2)}</span>
                </div>
                <p className="text-sm sm:text-base text-gray-500 mb-6">{selectedMeal.desc}</p>

                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex justify-between text-sm sm:text-base">
                      <span>Choose Portion</span>
                      <span className="text-[10px] sm:text-xs text-gray-400 font-medium bg-gray-100 px-2 py-1 rounded">Required</span>
                    </h4>
                    <div className="space-y-2">
                      {portions.map((opt, i) => (
                        <label key={i} className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-colors ${selectedPortion === i ? 'border-accent bg-accent/5' : 'border-gray-200 hover:border-gray-300'}`}>
                          <div className="flex items-center gap-3 min-w-0">
                            <input type="radio" name="portion" checked={selectedPortion === i} onChange={() => setSelectedPortion(i)} className="text-accent focus:ring-accent w-4 h-4 shrink-0" />
                            <span className="text-xs sm:text-sm font-semibold text-gray-700">{opt.name} {opt.extra > 0 && `(+$${opt.extra.toFixed(2)})`}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-6 border-t border-gray-100 bg-gray-50 flex items-center gap-4 shrink-0">
                <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-gray-500 hover:text-gray-900"><Minus size={18} /></button>
                  <span className="w-6 sm:w-8 text-center font-bold text-gray-900 text-sm sm:text-base">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-gray-500 hover:text-gray-900"><Plus size={18} /></button>
                </div>
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-gray-900 text-white py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-base hover:bg-gray-800 transition-colors shadow-lg active:scale-95"
                >
                  Add to Cart • ${((selectedMeal.price + portions[selectedPortion].extra) * quantity).toFixed(2)}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Chat Widget */}
      <CustomerChatWidget />
    </div>
  )
}
