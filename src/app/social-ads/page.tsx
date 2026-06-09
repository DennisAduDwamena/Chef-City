'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Image as ImageIcon, Video, Type, Wand2, Download, Share2, Sparkles, LayoutTemplate, Instagram, Facebook, Twitter, Smartphone, Check, Music, MessageCircle } from 'lucide-react'


interface SocialAdState {
  caption: string
  goal: string
  format: 'story' | 'square'
  platforms: string[]
}

export default function SocialAdGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null)

  const imageInputRef = React.useRef<HTMLInputElement>(null)
  const videoInputRef = React.useRef<HTMLInputElement>(null)

  const [state, setState] = React.useState<SocialAdState>({
    caption: "Craving something spicy? 🔥 Get our signature Jollof and we'll double it for free. Tonight only! Don't miss out on the best meal in the city. 👇 Click the link to order now!\n\n#ChefCity #Jollof #Foodie",
    goal: "Drive Orders (Conversion)",
    format: 'story',
    platforms: ['Instagram', 'Facebook', 'X (Twitter)'],
  })

  const handleAI = () => {
    setIsGenerating(true)
    setTimeout(() => {
      setState({
        ...state,
        caption: "✨ AI GENERATED ✨\nReady for a feast? Our Premium Suya Platter is 20% off this weekend! Tap to order your late-night cravings straight to your door. 🚚💨\n\n#SuyaNights #AccraEats #ChefCityPromo"
      })
      setIsGenerating(false)
    }, 1500)
  }

  const handleExport = () => {
    setIsExporting(true)
    setTimeout(() => setIsExporting(false), 2000)
  }

  const handlePublish = () => {
    setIsPublishing(true)
    setTimeout(() => setIsPublishing(false), 2500)
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2 truncate">
            <Wand2 className="text-accent shrink-0" size={24} />
            <span className="truncate">Social Media Ad Studio</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Generate AI-powered creatives and publish instantly.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button onClick={handleExport} disabled={isExporting} className="px-3 sm:px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-gray-50 transition-colors shadow-sm active:scale-95">
            {isExporting ? <Check size={16} /> : <Download size={16} />}
            <span className="hidden sm:inline">{isExporting ? 'Exported' : 'Export'}</span>
          </button>
          <button onClick={handlePublish} disabled={isPublishing} className="px-3 sm:px-4 py-2 bg-primary text-white rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-md active:scale-95">
            {isPublishing ? <Check size={16} /> : <Share2 size={16} />}
            <span className="hidden sm:inline">{isPublishing ? 'Published!' : 'Publish'}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Left Sidebar Tools */}
        <div className="w-full lg:w-80 border-r border-gray-200/50 bg-white/30 backdrop-blur-md flex flex-col overflow-y-auto no-scrollbar shrink-0">
          <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center gap-2 bg-gradient-to-r from-accent/10 to-transparent">
            <Sparkles className="text-accent" size={20} />
            <span className="font-bold text-gray-900 text-sm">AI Copilot</span>
          </div>

          <div className="p-4 sm:p-6 space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Product Media</label>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => imageInputRef.current?.click()} className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-accent hover:bg-accent/5 transition-all text-gray-500 hover:text-accent active:scale-95">
                  <ImageIcon size={24} />
                  <span className="text-xs font-medium">{uploadedImage ? 'Image Selected' : 'Upload Image'}</span>
                </button>
                <button onClick={() => videoInputRef.current?.click()} className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-accent hover:bg-accent/5 transition-all text-gray-500 hover:text-accent active:scale-95">
                  <Video size={24} />
                  <span className="text-xs font-medium">{uploadedVideo ? 'Video Selected' : 'Upload Video'}</span>
                </button>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) setUploadedImage(URL.createObjectURL(file))
                  }}
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) setUploadedVideo(URL.createObjectURL(file))
                  }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">AI Content Generation</label>
              <button onClick={handleAI} disabled={isGenerating} className="w-full flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-accent/50 hover:shadow-sm transition-all group active:scale-[0.98]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                    <Type size={16} />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="text-sm font-bold text-gray-900 truncate">Generate Copy</div>
                    <div className="text-xs text-gray-500 truncate">Captions & headlines</div>
                  </div>
                </div>
                <Wand2 size={16} className={`shrink-0 text-gray-300 group-hover:text-accent transition-colors ${isGenerating ? 'animate-spin text-accent' : ''}`} />
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Campaign Goal</label>
              <select value={state.goal} onChange={(e) => setState({ ...state, goal: e.target.value })} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent">
                <option>Drive Orders (Conversion)</option>
                <option>Brand Awareness</option>
                <option>Promote Offer</option>
                <option>New Menu Launch</option>
              </select>
            </div>
          </div>
        </div>

        {/* Center Preview Canvas */}
        <div className="flex-1 bg-gray-100 flex flex-col p-4 sm:p-8 overflow-y-auto no-scrollbar relative items-center justify-center min-h-[400px]">
          <div className="absolute top-4 sm:top-6 left-1/2 -translate-x-1/2 bg-white rounded-full p-1.5 shadow-sm border border-gray-200 flex gap-1 z-20">
            <button
              onClick={() => setState({ ...state, format: 'story' })}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-bold flex items-center gap-2 transition-colors ${state.format === 'story' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Smartphone size={14} /> Story
            </button>
            <button
              onClick={() => setState({ ...state, format: 'square' })}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-bold flex items-center gap-2 transition-colors ${state.format === 'square' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <LayoutTemplate size={14} /> Square
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={state.format}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className={`bg-white shadow-2xl overflow-hidden relative border-4 sm:border-8 border-white ${state.format === 'story' ? 'w-[280px] sm:w-[360px] h-[500px] sm:h-[640px] rounded-[1.5rem] sm:rounded-[2rem]' : 'w-[280px] sm:w-[500px] h-[280px] sm:h-[500px] rounded-xl'}`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80 z-10" />
              <img
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80"
                alt="Ad preview"
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 z-20 text-white">
                {state.goal.includes('Offer') && (
                  <div className="bg-accent text-white text-[10px] sm:text-xs font-black uppercase tracking-wider px-2 sm:px-3 py-1 rounded-md inline-block mb-2 sm:mb-3">
                    Special Offer
                  </div>
                )}
                <h2 className="text-xl sm:text-3xl font-black leading-tight mb-2">Order Now!</h2>
                <p className="text-[10px] sm:text-sm text-gray-200 mb-3 sm:mb-4 line-clamp-2">{state.caption}</p>
                <button onClick={() => alert('Order Now clicked')} className="w-full bg-white text-gray-900 py-2 sm:py-3 rounded-xl font-bold text-[10px] sm:text-sm shadow-lg hover:scale-105 transition-transform active:scale-95">
                  Order Now
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Settings */}
        <div className="w-full lg:w-80 border-l border-gray-200/50 bg-white flex flex-col overflow-y-auto no-scrollbar shrink-0">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 text-sm">Publish Settings</h3>
          </div>
          <div className="p-4 sm:p-6 space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Platforms</label>
              <div className="space-y-2">
                {[
                  { name: 'Instagram', icon: Instagram, color: 'text-pink-500' },
                  { name: 'Facebook', icon: Facebook, color: 'text-blue-600' },
                  { name: 'X (Twitter)', icon: Twitter, color: 'text-gray-900' },
                  { name: 'TikTok', icon: Music, color: 'text-gray-900' },
                  { name: 'WhatsApp', icon: MessageCircle, color: 'text-emerald-500' },
                ].map((p, idx) => (
                  <label key={idx} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={state.platforms.includes(p.name)}
                      onChange={(e) => {
                        const newPlatforms = e.target.checked
                          ? [...state.platforms, p.name]
                          : state.platforms.filter(n => n !== p.name)
                        setState({ ...state, platforms: newPlatforms })
                      }}
                      className="w-4 h-4 rounded text-accent focus:ring-accent"
                    />
                    <p.icon size={18} className={p.color} />
                    <span className="text-sm font-semibold text-gray-700">{p.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Caption Preview</label>
              <div className="relative">
                <textarea
                  value={state.caption}
                  onChange={(e) => setState({ ...state, caption: e.target.value })}
                  className="w-full h-32 sm:h-40 bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs sm:text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
