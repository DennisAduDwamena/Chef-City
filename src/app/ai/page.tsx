'use client'

import React from 'react'
import { Wand2, Sparkles, Lightbulb, TrendingUp, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'


interface AIState {
  pricingTip: string
  demandForecast: string
  adOptimization: string
  reviewed: boolean
}

export default function AIRecommendations() {
  const [state, setState] = React.useState<AIState>({
    pricingTip: "Your menu pricing is 15% below market average in your delivery zone. Our AI model analyzed competitor menus around your radius. You can safely increase the price of 'Signature Jollof Rice' by $2.00 without impacting order volume.",
    demandForecast: "Expect a 40% surge in orders this Friday due to the local sports event. Stock up on Grill Items.",
    adOptimization: "Your current 'Weekend Flash Sale' ad is performing best on Instagram. Reallocate $50 from Facebook to maximize ROI.",
    reviewed: false,
  })

  const handleReviewPricing = () => {
    setState({ ...state, reviewed: true, pricingTip: "✓ Reviewed - Prices have been updated. We recommend monitoring order volume for the next 48 hours to confirm the increase was successful." })
  }

  const handleRefreshForecast = () => {
    const forecasts = [
      "Expect a 40% surge in orders this Friday due to the local sports event. Stock up on Grill Items.",
      "Weather forecast shows rain this weekend. Indoor dining alternatives and delivery orders are expected to increase by 25%.",
      "New restaurant opening nearby next week. Consider running a promotion to retain your customer base.",
      "Holiday season approaching. Based on last year's data, expect a 60% increase in orders during the festive period."
    ]
    setState({ ...state, demandForecast: forecasts[Math.floor(Math.random() * forecasts.length)] })
  }

  const handleOptimizeAd = () => {
    const optimizations = [
      "Your current 'Weekend Flash Sale' ad is performing best on Instagram. Reallocate $50 from Facebook to maximize ROI.",
      "Your Instagram Stories are getting 3x more engagement than feed posts. Consider increasing Story ad spend.",
      "The 'Premium Suya Platter' ad has the highest conversion rate. Create a lookalike audience targeting similar demographics.",
      "Peak ad engagement is between 6-9 PM. Schedule your campaigns to run during these hours for maximum impact."
    ]
    setState({ ...state, adOptimization: optimizations[Math.floor(Math.random() * optimizations.length)] })
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)]">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">AI Recommendations</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Smart insights to grow your storefront.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar">
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-primary to-sidebarHover rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 right-0 p-8 opacity-20"><Wand2 size={120} /></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-accent font-bold mb-4 uppercase tracking-wider text-sm">
                <Sparkles size={16} /> Chef City Copilot
              </div>
              <h2 className="text-xl sm:text-3xl font-black mb-4 leading-tight">{state.pricingTip}</h2>
              <button
                onClick={handleReviewPricing}
                disabled={state.reviewed}
                className="bg-white text-gray-900 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold hover:scale-105 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                {state.reviewed ? '✓ Reviewed' : 'Review Pricing Strategy'}
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ y: -3 }}
              className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-accent/20 transition-all"
              onClick={handleRefreshForecast}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center"><Lightbulb size={20} /></div>
                <RefreshCw size={16} className="text-gray-300 hover:text-accent transition-colors" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">Demand Forecast</h3>
              <p className="text-sm text-gray-500">{state.demandForecast}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ y: -3 }}
              className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 premium-shadow cursor-pointer hover:border-accent/20 transition-all"
              onClick={handleOptimizeAd}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center"><Lightbulb size={20} /></div>
                <RefreshCw size={16} className="text-gray-300 hover:text-accent transition-colors" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">Ad Optimization</h3>
              <p className="text-sm text-gray-500">{state.adOptimization}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
