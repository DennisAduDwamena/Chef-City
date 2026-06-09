'use client'

import { Undo2, Redo2 } from 'lucide-react'
import { motion } from 'framer-motion'

interface UndoRedoButtonsProps {
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
}

export default function UndoRedoButtons({ onUndo, onRedo, canUndo, canRedo }: UndoRedoButtonsProps) {
  return (
    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-full p-0.5 shadow-sm">
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onUndo}
        disabled={!canUndo}
        className={`p-2 rounded-full transition-all ${canUndo ? 'text-gray-700 hover:bg-gray-100 cursor-pointer' : 'text-gray-300 cursor-not-allowed'}`}
        title="Undo (Ctrl+Z)"
      >
        <Undo2 size={16} />
      </motion.button>
      <div className="w-px h-4 bg-gray-200" />
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onRedo}
        disabled={!canRedo}
        className={`p-2 rounded-full transition-all ${canRedo ? 'text-gray-700 hover:bg-gray-100 cursor-pointer' : 'text-gray-300 cursor-not-allowed'}`}
        title="Redo (Ctrl+Y)"
      >
        <Redo2 size={16} />
      </motion.button>
    </div>
  )
}
