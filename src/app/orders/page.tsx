'use client'

import React, { useMemo, useEffect, useState } from 'react'
import { Search, Filter, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'

interface Order {
  id: string
  customer: string
  items: string
  total: number
  status: string
  time: string
  address: string
  phone: string
}

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null)
  const [orders, setOrders] = React.useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
      if (!error && data) {
        setOrders(data as Order[])
      }
      setIsLoading(false)
    }
    fetchOrders()
  }, [])

  const filteredOrders = useMemo(() => {
    return orders.filter(o =>
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [orders, searchQuery])

  const updateStatus = async (id: string, newStatus: string) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o)) // Optimistic UI
    if (selectedOrder?.id === id) {
      setSelectedOrder({ ...selectedOrder, status: newStatus })
    }
    await supabase.from('orders').update({ status: newStatus }).eq('id', id)
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)]">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Orders</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Manage incoming orders and deliveries.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="relative group hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-accent transition-colors" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders..."
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-medium w-48 lg:w-64 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all premium-shadow"
            />
          </div>
          <button onClick={() => {}} className="bg-white border border-gray-200 p-2.5 rounded-full hover:bg-gray-50 transition-colors shadow-sm active:scale-95">
            <Filter size={20} className="text-gray-600" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
          <div className="bg-white rounded-2xl border border-gray-100 premium-shadow overflow-hidden">
            <div className="hidden sm:grid sm:grid-cols-6 gap-4 p-4 border-b border-gray-100 bg-gray-50/50 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <div className="col-span-1">Order ID</div>
              <div className="col-span-1">Customer</div>
              <div className="col-span-2">Items</div>
              <div className="col-span-1 text-right">Total</div>
              <div className="col-span-1 text-right">Status</div>
            </div>
            <div className="divide-y divide-gray-100">
              <AnimatePresence>
                {isLoading ? (
                  <div className="p-8 text-center text-gray-500">Loading orders...</div>
                ) : filteredOrders.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">No orders found.</div>
                ) : (
                  filteredOrders.map((order) => (
                    <motion.div
                      layout
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-4 p-4 items-center hover:bg-gray-50 transition-colors cursor-pointer group"
                    >
                      <div className="col-span-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-0">
                        <span className="font-bold text-gray-900 group-hover:text-accent transition-colors text-sm sm:text-base">{order.id}</span>
                        <span className="text-xs text-gray-500 sm:hidden">{order.customer}</span>
                      </div>
                      <div className="hidden sm:block col-span-1 text-sm font-medium text-gray-700 truncate">{order.customer}</div>
                      <div className="col-span-2 text-xs sm:text-sm text-gray-500 truncate">{order.items}</div>
                      <div className="col-span-1 text-sm font-bold text-gray-900 text-right">${Number(order.total).toFixed(2)}</div>
                      <div className="col-span-1 flex justify-end">
                        <span className={`text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap ${
                          order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                          order.status === 'Preparing' ? 'bg-amber-100 text-amber-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-lg relative z-10 shadow-2xl mx-4"
            >
              <button onClick={() => setSelectedOrder(null)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900"><X size={20} /></button>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Order {selectedOrder.id}</h2>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                  selectedOrder.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                  selectedOrder.status === 'Preparing' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {selectedOrder.status}
                </span>
              </div>

              <div className="space-y-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Customer Details</h3>
                  <p className="font-bold text-gray-900">{selectedOrder.customer}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.phone}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.address}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Order Items</h3>
                  <p className="font-bold text-gray-900 text-sm mb-2">{selectedOrder.items}</p>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                    <span className="font-bold text-gray-500">Total</span>
                    <span className="font-black text-gray-900">${Number(selectedOrder.total).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                {selectedOrder.status === 'Preparing' && (
                  <button onClick={() => updateStatus(selectedOrder.id, 'Out for Delivery')} className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors active:scale-95">Mark Out for Delivery</button>
                )}
                {selectedOrder.status === 'Out for Delivery' && (
                  <button onClick={() => updateStatus(selectedOrder.id, 'Delivered')} className="flex-1 bg-emerald-500 text-white py-3 rounded-xl font-bold hover:bg-emerald-600 transition-colors active:scale-95">Mark Delivered</button>
                )}
                <button onClick={() => updateStatus(selectedOrder.id, 'Cancelled')} className="px-4 bg-red-50 text-red-600 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors active:scale-95">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
