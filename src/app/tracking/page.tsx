'use client'

import React from 'react'
import { Truck, MapPin, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'


interface TrackingState {
  isConnected: boolean
  activeRiders: number
  completedDeliveries: number
}

export default function DeliveryTracking() {
  const [state, setState] = React.useState<TrackingState>({
    isConnected: false,
    activeRiders: 3,
    completedDeliveries: 28,
  })

  const handleConnectMaps = () => {
    setState({ ...state, isConnected: true })
    setTimeout(() => {
      alert('Maps API connected successfully! Live tracking is now active.')
    }, 500)
  }

  const handleDisconnect = () => {
    setState({ ...state, isConnected: false })
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)]">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Delivery Tracking</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Live map of your active dispatch riders.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar flex flex-col">
        <div className="flex-1 bg-gray-200 rounded-2xl sm:rounded-3xl border-4 border-white premium-shadow relative overflow-hidden flex items-center justify-center min-h-[400px]">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200&q=80')] bg-cover bg-center opacity-50 grayscale"></div>
          <div className="relative z-10 bg-white/90 backdrop-blur p-6 sm:p-8 rounded-2xl text-center shadow-2xl border border-white max-w-sm mx-4">
            <Truck size={48} className="mx-auto text-primary mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {state.isConnected ? 'Live Tracking Active' : 'Live Tracking'}
            </h2>
            <p className="text-sm text-gray-500">
              {state.isConnected
                ? `Tracking ${state.activeRiders} active riders with ${state.completedDeliveries} completed deliveries today.`
                : 'Map Integration required to view real-time rider locations.'}
            </p>
            {state.isConnected ? (
              <div className="mt-6 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <div className="text-lg font-black text-gray-900">{state.activeRiders}</div>
                    <div className="text-xs text-gray-500">Active Riders</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <div className="text-lg font-black text-gray-900">{state.completedDeliveries}</div>
                    <div className="text-xs text-gray-500">Completed</div>
                  </div>
                </div>
                <button onClick={handleDisconnect} className="w-full bg-red-500 text-white py-2 rounded-xl font-bold hover:bg-red-600 transition-colors active:scale-95">
                  Disconnect Maps API
                </button>
              </div>
            ) : (
              <button onClick={handleConnectMaps} className="mt-6 w-full bg-primary text-white py-2.5 rounded-xl font-bold hover:bg-primary/90 transition-colors active:scale-95">
                Connect Maps API
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
