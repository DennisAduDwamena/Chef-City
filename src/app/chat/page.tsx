'use client'

import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react'
import { Search, Phone, Video, MoreVertical, Send, Smile, Plus, FileText, Image as ImageIcon, Music, User, Calendar, MapPin, Info, Reply as ReplyIcon, Copy, Forward, Pin, Bot, Star, Edit3, Check, Trash2, X, CheckCheck, ArrowLeft, PinOff, MoreHorizontal } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { ref, onValue, push, serverTimestamp, remove, update } from 'firebase/database'
import { rtdb } from '@/lib/firebase'

interface ReplyTo {
  id: string
  text: string
  sender: string
}

interface Message {
  id: string
  sender: string
  text: string
  time: string
  timestamp: number
  readStatus: 'sent' | 'delivered' | 'read'
  starred: boolean
  pinned: boolean
  replyTo?: ReplyTo
}

interface Chat {
  id: string
  name: string
  time: string
  unread: number
  orderId: string
  status: string
  messages: Message[]
}

const quickReactionEmojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']

const allEmojis = ['😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊','😋','😎','😍','🥰','😘','😗','😙','😚','🙂','🤗','🤩','🤔','🤨','😐','😑','😶','🙄','😏','😣','😥','😮','🤐','😯','😪','😫','😴','😌','😛','😜','😝','🤤','😒','😓','😔','😕','🙃','🤑','😲','☹️','🙁','😖','😞','😟','😤','😢','😭','😦','😧','😨','😩','🤯','😬','😰','😱','🥵','🥶','😳','🤪','😵','😡','😠','🤬','❤️','🧡','💛','💚','💙','💜','🖤','💔','❣️','💕','💞','💓','💗','💖','👍','👎','👊','✊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✌️','🤟','🤘']

const INITIAL_CHATS: Chat[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    time: '10:42 AM',
    unread: 2,
    orderId: '#4829',
    status: 'Online \u2022 Ordering right now',
    messages: [
      { id: 'm1', sender: 'them', text: 'Hi! I just placed order #4829 for the Spicy Jollof.', time: '10:40 AM', timestamp: Date.now() - 300000, readStatus: 'read', starred: false, pinned: false },
      { id: 'm2', sender: 'them', text: 'Is it possible to add extra plantains to it?', time: '10:41 AM', timestamp: Date.now() - 240000, readStatus: 'read', starred: false, pinned: false },
      { id: 'm3', sender: 'me', text: 'Hello Sarah! Absolutely, I can add extra plantains for you. That will be an additional $2.00, which you can pay upon delivery.', time: '10:42 AM', timestamp: Date.now() - 180000, readStatus: 'read', starred: false, pinned: false },
      { id: 'm4', sender: 'them', text: 'Perfect! Thank you so much. Is my order on the way?', time: '10:42 AM', timestamp: Date.now() - 120000, readStatus: 'delivered', starred: false, pinned: false }
    ]
  },
  {
    id: '2',
    name: 'Michael Chen',
    time: '09:15 AM',
    unread: 0,
    orderId: '#4828',
    status: 'Offline',
    messages: [
      { id: 'm5', sender: 'them', text: 'Thanks, the food was amazing!', time: '09:15 AM', timestamp: Date.now() - 3600000, readStatus: 'read', starred: false, pinned: false }
    ]
  },
  {
    id: '3',
    name: 'Jessica K.',
    time: 'Yesterday',
    unread: 0,
    orderId: '#4820',
    status: 'Offline',
    messages: [
      { id: 'm6', sender: 'them', text: 'Can I change the delivery address?', time: 'Yesterday', timestamp: Date.now() - 86400000, readStatus: 'read', starred: false, pinned: false }
    ]
  }
]

function formatTime(ts: number): string {
  const now = Date.now()
  const diff = now - ts
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

let messageCounter = 10

export default function LiveChat() {
  const [message, setMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeChatId, setActiveChatId] = useState<string>('customer-123')
  const [showPlusMenu, setShowPlusMenu] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)

  const [contextMenu, setContextMenu] = useState<{ messageId: string; x: number; y: number } | null>(null)
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null)

  const [replyingTo, setReplyingTo] = useState<ReplyTo | null>(null)
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  const [selectMode, setSelectMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const [showForward, setShowForward] = useState<string | null>(null)
  const [showMessageInfo, setShowMessageInfo] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)

  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS)
  const [reactions, setReactions] = useState<Record<string, string[]>>({})

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const plusMenuRef = useRef<HTMLDivElement>(null)
  const emojiPickerRef = useRef<HTMLDivElement>(null)
  const contextMenuRef = useRef<HTMLDivElement>(null)
  const reactionPickerRef = useRef<HTMLDivElement>(null)
  const messageListRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chatsRef = ref(rtdb, 'chats');
    const unsubscribe = onValue(chatsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsedChats: Chat[] = Object.keys(data).map(chatId => {
          const chatData = data[chatId];
          const msgs = chatData.messages ? Object.entries(chatData.messages).map(([mId, m]: any) => ({
            id: mId,
            sender: m.sender === 'customer' ? 'them' : 'me',
            text: m.text,
            time: formatTime(m.timestamp || Date.now()),
            timestamp: m.timestamp || Date.now(),
            readStatus: 'delivered' as const,
            starred: false,
            pinned: false
          })).sort((a, b) => a.timestamp - b.timestamp) : [];

          return {
            id: chatId,
            name: chatId === 'customer-123' ? 'Chef City Customer' : `User ${chatId.substring(0, 4)}`,
            time: msgs.length > 0 ? msgs[msgs.length - 1].time : 'Just now',
            unread: 0,
            orderId: '#NewOrder',
            status: 'Online',
            messages: msgs
          };
        });
        setChats(parsedChats);
      } else {
        setChats([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const activeChat = useMemo(() => chats.find(c => c.id === activeChatId) || chats[0] || { id: 'default', name: 'No Chats', messages: [], status: '', orderId: '', time: '', unread: 0 }, [chats, activeChatId])

  const isWithinEditWindow = useCallback((timestamp: number) => {
    return Date.now() - timestamp < 15 * 60 * 1000
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeChat?.messages])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) setShowPlusMenu(false)
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) setShowEmojiPicker(false)
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) { setContextMenu(null); setShowReactionPicker(null) }
      if (reactionPickerRef.current && !reactionPickerRef.current.contains(e.target as Node)) setShowReactionPicker(null)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleContext = (e: MouseEvent) => {
      if (e.button === 2) {
        const msgEl = (e.target as HTMLElement).closest('[data-message-id]')
        if (!msgEl) { setContextMenu(null); return }
        setContextMenu({ messageId: msgEl.getAttribute('data-message-id')!, x: e.clientX, y: e.clientY })
      }
    }
    document.addEventListener('mousedown', handleContext)
    return () => document.removeEventListener('mousedown', handleContext)
  }, [])

  const filteredChats = useMemo(() => {
    return chats.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [chats, searchQuery])

  const contextMsg = useMemo(() => {
    if (!contextMenu) return null
    return activeChat.messages.find(m => m.id === contextMenu.messageId) || null
  }, [contextMenu, activeChat.messages])

  const handleSendMessage = () => {
    if (!message.trim()) return
    
    if (editingMessageId) {
      update(ref(rtdb, `chats/${activeChatId}/messages/${editingMessageId}`), {
        text: message.trim(),
        timestamp: serverTimestamp()
      })
      setEditingMessageId(null)
      setEditText('')
      setMessage('')
      return
    }

    push(ref(rtdb, `chats/${activeChatId}/messages`), {
      text: message.trim(),
      sender: 'me',
      timestamp: serverTimestamp()
    })
    
    setMessage('')
    setReplyingTo(null)
  }

  const handleEmojiSelect = (emoji: string) => {
    if (editingMessageId) {
      setEditText(prev => prev + emoji)
      setMessage(prev => prev + emoji)
    } else {
      setMessage(prev => prev + emoji)
    }
    setShowEmojiPicker(false)
  }

  const handleReaction = (msgId: string, emoji: string) => {
    setReactions(prev => {
      const existing = prev[msgId] || []
      const idx = existing.indexOf(emoji)
      if (idx >= 0) {
        const updated = existing.filter(e => e !== emoji)
        if (updated.length === 0) {
          const { [msgId]: _, ...rest } = prev
          return rest
        }
        return { ...prev, [msgId]: updated }
      }
      return { ...prev, [msgId]: [...existing, emoji] }
    })
    setShowReactionPicker(null)
  }

  const handleContextAction = (action: string) => {
    if (!contextMenu) return
    const msgId = contextMenu.messageId
    const msg = activeChat.messages.find(m => m.id === msgId)
    if (!msg) { setContextMenu(null); return }

    switch (action) {
      case 'info':
        setShowMessageInfo(msgId)
        break
      case 'reply':
        setReplyingTo({ id: msg.id, text: msg.text, sender: msg.sender })
        setContextMenu(null)
        break
      case 'copy':
        navigator.clipboard.writeText(msg.text)
        setContextMenu(null)
        break
      case 'forward':
        setShowForward(msgId)
        setContextMenu(null)
        break
      case 'pin':
        setChats(chats.map(c => c.id === activeChatId ? { ...c, messages: c.messages.map(m => m.id === msgId ? { ...m, pinned: !m.pinned } : m) } : c))
        setContextMenu(null)
        break
      case 'ask':
        handleAskAI(msg.text)
        setContextMenu(null)
        break
      case 'star':
        setChats(chats.map(c => c.id === activeChatId ? { ...c, messages: c.messages.map(m => m.id === msgId ? { ...m, starred: !m.starred } : m) } : c))
        setContextMenu(null)
        break
      case 'edit':
        setEditingMessageId(msgId)
        setEditText(msg.text)
        setMessage(msg.text)
        setShowEmojiPicker(false)
        setContextMenu(null)
        break
      case 'select':
        setSelectMode(true)
        setSelectedIds(new Set([msgId]))
        setContextMenu(null)
        break
      case 'delete':
        setShowDeleteConfirm(msgId)
        setContextMenu(null)
        break
    }
  }

  const handleAskAI = async (text: string) => {
    const ask = prompt(`Ask AI about: "${text.substring(0, 50)}..."`)
    if (!ask) return
    const now = Date.now()
    const aiMsg: Message = { id: `m${messageCounter++}`, sender: 'me', text: `[AI] "${ask}" \u2192 Analyzing...`, time: 'Just now', timestamp: now, readStatus: 'sent', starred: false, pinned: false }
    setChats(chats.map(c => c.id === activeChatId ? { ...c, messages: [...c.messages, aiMsg] } : c))
    setTimeout(() => {
      const response = [
        `Based on the message, I'd suggest offering a discount or replacement.`,
        `The customer seems satisfied. Consider upselling with a dessert combo.`,
        `This query is common. Prepare a quick reply template for faster responses.`,
        `Sentiment: Positive. No immediate action needed.`
      ][Math.floor(Math.random() * 4)]
      setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, messages: c.messages.map(m => m.id === aiMsg.id ? { ...m, text: `[AI] "${ask}" \u2192 ${response}`, readStatus: 'read' } : m) } : c))
    }, 2000)
  }

  const handleCall = () => { alert(`Calling ${activeChat.name}... (Feature coming soon)`) }
  const handleVideo = () => { alert(`Video call with ${activeChat.name}... (Feature coming soon)`) }

  const plusMenuOptions = [
    { icon: FileText, label: 'Document', action: () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.doc,.docx,.txt'; inp.click(); setShowPlusMenu(false) } },
    { icon: ImageIcon, label: 'Photos & Videos', action: () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,video/*'; inp.multiple = true; inp.click(); setShowPlusMenu(false) } },
    { icon: Music, label: 'Audio', action: () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*'; inp.click(); setShowPlusMenu(false) } },
    { icon: User, label: 'Contact', action: () => { alert('Share contact... (Feature coming soon)'); setShowPlusMenu(false) } },
    { icon: Calendar, label: 'Event', action: () => { alert('Share event... (Feature coming soon)'); setShowPlusMenu(false) } },
    { icon: MapPin, label: 'Live Location', action: () => { alert('Live location shared! (Connected to Live Tracking)'); setShowPlusMenu(false) } },
  ]

  const handleForwardMessage = (targetChatId: string) => {
    if (!showForward) return
    const msg = activeChat.messages.find(m => m.id === showForward)
    if (!msg) return
    
    push(ref(rtdb, `chats/${targetChatId}/messages`), {
      text: msg.text,
      sender: 'me',
      timestamp: serverTimestamp()
    })
    setShowForward(null)
  }

  const handleDeleteMessage = () => {
    if (!showDeleteConfirm) return
    remove(ref(rtdb, `chats/${activeChatId}/messages/${showDeleteConfirm}`))
    setShowDeleteConfirm(null)
  }

  const handleSelectToggle = (msgId: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(msgId)) next.delete(msgId)
      else next.add(msgId)
      return next
    })
  }

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return
    setChats(chats.map(c => c.id === activeChatId ? { ...c, messages: c.messages.filter(m => !selectedIds.has(m.id)) } : c))
    setSelectedIds(new Set())
    setSelectMode(false)
  }

  const handleCancelEdit = () => {
    setEditingMessageId(null)
    setEditText('')
    setMessage('')
  }

  const pinnedMessages = useMemo(() => activeChat.messages.filter(m => m.pinned), [activeChat.messages])

  const ReadStatusIcon = ({ status, sender }: { status: string; sender: string }) => {
    if (sender !== 'me') return null
    return (
      <span className="inline-flex ml-1">
        {status === 'sent' && <Check size={12} className="text-white/60" />}
        {status === 'delivered' && <CheckCheck size={12} className="text-white/60" />}
        {status === 'read' && <CheckCheck size={12} className="text-blue-300" />}
      </span>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-gray-100 flex items-center justify-between responsive-header-padding shrink-0 z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">Live Chat Room</h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Real-time support and order updates.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0"></div>
      </header>

      <div className="flex-1 flex overflow-hidden flex-col lg:flex-row">
        {/* Chat List Sidebar */}
        <div className="w-full lg:w-80 border-r border-gray-100 flex flex-col bg-gray-50/50 shrink-0">
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {filteredChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => { setActiveChatId(chat.id); setChats(chats.map(c => c.id === chat.id ? { ...c, unread: 0 } : c)); setSelectMode(false); setSelectedIds(new Set()) }}
                className={`flex items-start gap-3 p-4 cursor-pointer transition-colors border-l-4 ${chat.id === activeChatId ? 'bg-white border-accent shadow-sm' : 'border-transparent hover:bg-gray-100'}`}
              >
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center font-bold text-gray-600 text-sm">
                    {chat.name.charAt(0)}
                  </div>
                  {chat.id === activeChatId && <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className={`text-sm font-bold truncate ${chat.id === activeChatId ? 'text-gray-900' : 'text-gray-700'}`}>{chat.name}</h3>
                    <span className="text-xs text-gray-400 shrink-0 ml-2">{chat.time}</span>
                  </div>
                  <p className={`text-xs truncate ${chat.unread > 0 ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                    {chat.messages[chat.messages.length - 1]?.text}
                  </p>
                </div>
                {chat.unread > 0 && (
                  <div className="w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center text-[10px] font-bold mt-2 shrink-0">
                    {chat.unread}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-[#fdfdfd] relative min-h-0">
          <div className="h-16 px-4 sm:px-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {selectMode ? (
                <>
                  <button onClick={() => { setSelectMode(false); setSelectedIds(new Set()) }} className="text-gray-500 hover:text-gray-900 p-1"><ArrowLeft size={20} /></button>
                  <span className="text-sm font-bold text-gray-900">{selectedIds.size} selected</span>
                  <button onClick={handleDeleteSelected} className="ml-4 text-accent hover:text-red-600 text-sm font-semibold flex items-center gap-1"><Trash2 size={16} /> Delete</button>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-orange-200 to-orange-300 flex items-center justify-center font-bold text-gray-700 shrink-0">
                    {activeChat.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-gray-900 truncate">{activeChat.name}</h2>
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-500">
                      {activeChat.status.includes('Online') && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>}
                      <span className={`truncate ${activeChat.status.includes('Online') ? 'text-emerald-500' : ''}`}>{activeChat.status}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 sm:gap-4 text-gray-400 shrink-0">
              {!selectMode && (
                <>
                  <button onClick={handleCall} className="hover:text-accent transition-colors p-1"><Phone size={20} /></button>
                  <button onClick={handleVideo} className="hover:text-accent transition-colors p-1"><Video size={20} /></button>
                  <button onClick={() => {}} className="hover:text-gray-900 transition-colors p-1"><MoreVertical size={20} /></button>
                </>
              )}
            </div>
          </div>

          {/* Pinned Messages Banner */}
          {pinnedMessages.length > 0 && (
            <div className="px-4 sm:px-6 py-2 bg-amber-50 border-b border-amber-100 flex items-center gap-2 text-xs text-amber-700">
              <Pin size={14} className="rotate-45" />
              <span className="font-semibold">Pinned:</span>
              <span className="truncate">{pinnedMessages[0].text}</span>
              {pinnedMessages.length > 1 && <span className="text-amber-500">+{pinnedMessages.length - 1} more</span>}
            </div>
          )}

          <div ref={messageListRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 flex flex-col">
            <div className="text-center text-xs text-gray-400 my-2">Conversation History</div>

            {activeChat.messages.map((msg) => {
              const msgReactions = reactions[msg.id] || []
              const isSelected = selectedIds.has(msg.id)
              return (
                <div
                  key={msg.id}
                  data-message-id={msg.id}
                  className={`flex items-end gap-2 max-w-[85%] sm:max-w-[70%] group ${msg.sender === 'me' ? 'self-end' : 'self-start'} ${selectMode ? 'cursor-pointer' : ''}`}
                  onClick={() => { if (selectMode) handleSelectToggle(msg.id) }}
                >
                  {selectMode && (
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-2 shrink-0 ${isSelected ? 'bg-accent border-accent' : 'border-gray-300'}`}>
                      {isSelected && <Check size={12} className="text-white" />}
                    </div>
                  )}
                  {msg.sender === 'them' && (
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-200 shrink-0 text-center leading-6 sm:leading-8 text-[10px] sm:text-xs font-bold">{activeChat.name.charAt(0)}</div>
                  )}
                  <div className="flex flex-col gap-1 min-w-0">
                    {msg.replyTo && (
                      <div className={`text-xs px-3 py-1.5 rounded-lg ${msg.sender === 'me' ? 'bg-white/20 text-white/80' : 'bg-gray-200/80 text-gray-600'} truncate max-w-[200px]`}>
                        <span className="font-semibold">{msg.replyTo.sender === 'me' ? 'You' : activeChat.name}: </span>
                        {msg.replyTo.text}
                      </div>
                    )}
                    <div className={`relative p-3 sm:p-4 text-xs sm:text-sm shadow-sm flex flex-col ${msg.sender === 'me' ? 'bg-primary text-white rounded-2xl rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-2xl rounded-bl-sm border border-gray-200/50'}`}>
                      {msg.starred && <Star size={12} className={`absolute -top-1 -right-1 ${msg.sender === 'me' ? 'text-yellow-300' : 'text-yellow-500'} fill-current`} />}
                      <span>{msg.text}</span>
                      <span className={`text-[10px] mt-1 inline-flex items-center gap-1 ${msg.sender === 'me' ? 'text-white/70 justify-end' : 'text-gray-400'}`}>
                        {msg.time}
                        <ReadStatusIcon status={msg.readStatus} sender={msg.sender} />
                      </span>
                    </div>
                    {msgReactions.length > 0 && (
                      <div className={`flex gap-1 -mt-1 ${msg.sender === 'me' ? 'self-end' : 'self-start'}`}>
                        {msgReactions.map((emoji, i) => (
                          <span key={i} className="text-sm cursor-default">{emoji}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {!selectMode && !contextMenu && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setContextMenu({ messageId: msg.id, x: e.clientX, y: e.clientY }) }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-gray-600"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  )}
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Reply Preview */}
          {replyingTo && (
            <div className="px-4 sm:px-6 py-2 bg-gray-50 border-t border-gray-200 flex items-center gap-3">
              <ReplyIcon size={16} className="text-accent shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold text-accent">
                  Replying to {replyingTo.sender === 'me' ? 'yourself' : activeChat.name}
                </span>
                <p className="text-xs text-gray-500 truncate">{replyingTo.text}</p>
              </div>
              <button onClick={() => setReplyingTo(null)} className="text-gray-400 hover:text-gray-600 p-1"><X size={16} /></button>
            </div>
          )}

          {/* Edit Mode Indicator */}
          {editingMessageId && (
            <div className="px-4 sm:px-6 py-2 bg-blue-50 border-t border-blue-200 flex items-center gap-3">
              <Edit3 size={16} className="text-blue-500 shrink-0" />
              <span className="text-xs text-blue-700 font-medium flex-1">Editing message</span>
              <button onClick={handleCancelEdit} className="text-blue-500 hover:text-blue-700 text-xs font-semibold">Cancel</button>
            </div>
          )}

          <div className="p-3 sm:p-4 bg-white border-t border-gray-100 shrink-0">
            <div className="flex items-center gap-2 sm:gap-3 bg-gray-50 border border-gray-200 rounded-full p-1 sm:p-2 pr-2 sm:pr-3 focus-within:bg-white focus-within:ring-2 focus-within:ring-accent/20 focus-within:border-accent transition-all">
              <div className="relative" ref={emojiPickerRef}>
                <button onClick={() => { setShowEmojiPicker(!showEmojiPicker); setShowPlusMenu(false) }} className="p-1 sm:p-2 text-gray-400 hover:text-gray-600 transition-colors"><Smile size={20} /></button>
                <AnimatePresence>
                  {showEmojiPicker && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 10 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                      className="absolute bottom-full left-0 mb-2 w-72 h-64 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-y-auto no-scrollbar p-3 z-50 grid grid-cols-7 gap-1"
                    >
                      {allEmojis.map((e, i) => (
                        <button key={i} onClick={() => handleEmojiSelect(e)} className="hover:bg-gray-100 rounded-lg p-1 text-lg transition-colors active:scale-90">
                          {e}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="relative" ref={plusMenuRef}>
                <button onClick={() => { setShowPlusMenu(!showPlusMenu); setShowEmojiPicker(false) }} className="p-1 sm:p-2 text-gray-400 hover:text-gray-600 transition-colors"><Plus size={20} /></button>
                <AnimatePresence>
                  {showPlusMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 10 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                      className="absolute bottom-full left-0 mb-2 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden z-50"
                    >
                      {plusMenuOptions.map((opt, i) => (
                        <button key={i} onClick={opt.action} className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors active:scale-[0.98]">
                          <opt.icon size={18} className="text-gray-500" />
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <input
                type="text"
                value={message}
                onChange={(e) => { setMessage(e.target.value); if (editingMessageId) setEditText(e.target.value) }}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={editingMessageId ? 'Edit your message...' : 'Type your message...'}
                className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-gray-400 min-w-0"
              />
              <button onClick={handleSendMessage} className={`p-1.5 sm:p-2 rounded-full transition-all flex items-center justify-center ${message.trim() ? 'bg-accent text-white' : 'bg-gray-200 text-gray-400'}`}>
                {editingMessageId ? <Check size={18} /> : <Send size={18} className={message.trim() ? 'translate-x-0.5' : ''} />}
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="hidden xl:block w-72 border-l border-gray-100 bg-white p-6 overflow-y-auto shrink-0">
          <h3 className="font-bold text-gray-900 text-sm mb-4">Current Order</h3>
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-gray-900">{activeChat.orderId}</span>
              <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">Preparing</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">Placed recently</p>
            <div className="space-y-2 border-t border-gray-200 pt-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">1x Main Item</span>
                <span className="font-medium">$15.00</span>
              </div>
            </div>
          </div>
          <h3 className="font-bold text-gray-900 text-sm mb-4">Customer Info</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Orders</span>
              <span className="font-medium text-gray-900">12</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Rating</span>
              <span className="font-medium text-gray-900 flex items-center gap-1">5.0 <Star size={12} className="fill-amber-400 text-amber-400"/></span>
            </div>
          </div>
        </div>
      </div>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && contextMsg && (
          <motion.div
            ref={contextMenuRef}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            style={{ left: contextMenu.x, top: contextMenu.y, transform: 'translate(-50%, 10px)' }}
            className="fixed z-[100] w-64 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Emoji Reactions Bar */}
            <div className="flex items-center gap-1 px-3 py-2.5 border-b border-gray-100 bg-gray-50/50">
              {quickReactionEmojis.map(emoji => (
                <button
                  key={emoji}
                  onClick={(e) => { e.stopPropagation(); handleReaction(contextMenu.messageId, emoji); setContextMenu(null) }}
                  className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-200 rounded-full transition-all active:scale-75 hover:scale-110"
                >
                  {emoji}
                </button>
              ))}
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowReactionPicker(showReactionPicker === contextMenu.messageId ? null : contextMenu.messageId) }}
                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-200 rounded-full transition-all text-lg"
                >
                  <Plus size={16} />
                </button>
                <AnimatePresence>
                  {showReactionPicker === contextMenu.messageId && (
                    <motion.div
                      ref={reactionPickerRef}
                      initial={{ opacity: 0, scale: 0.8, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 5 }}
                      className="absolute bottom-full left-0 mb-1 w-56 h-40 bg-white border border-gray-200 rounded-xl shadow-lg overflow-y-auto no-scrollbar p-2 grid grid-cols-7 gap-0.5"
                    >
                      {allEmojis.map((e, i) => (
                        <button key={i} onClick={() => { handleReaction(contextMenu.messageId, e) }} className="hover:bg-gray-100 rounded-md p-1 text-base transition-colors">{e}</button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Menu Actions */}
            <div className="py-1">
              {contextMsg.sender === 'me' && (
                <button onClick={() => handleContextAction('info')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <Info size={16} className="text-gray-500" /> Message Info
                </button>
              )}
              <button onClick={() => handleContextAction('reply')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <ReplyIcon size={16} className="text-gray-500" /> Reply
              </button>
              <button onClick={() => handleContextAction('copy')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <Copy size={16} className="text-gray-500" /> Copy
              </button>
              <button onClick={() => handleContextAction('forward')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <Forward size={16} className="text-gray-500" /> Forward
              </button>
              <button onClick={() => handleContextAction('pin')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                {contextMsg.pinned ? <PinOff size={16} className="text-gray-500" /> : <Pin size={16} className="text-gray-500 rotate-45" />}
                {contextMsg.pinned ? 'Unpin' : 'Pin'}
              </button>
              <button onClick={() => handleContextAction('ask')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <Bot size={16} className="text-gray-500" /> Ask (Native A.I)
              </button>
              <button onClick={() => handleContextAction('star')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <Star size={16} className={`${contextMsg.starred ? 'text-yellow-500 fill-yellow-500' : 'text-gray-500'}`} />
                {contextMsg.starred ? 'Unstar' : 'Star'}
              </button>
              {contextMsg.sender === 'me' && isWithinEditWindow(contextMsg.timestamp) && (
                <button onClick={() => handleContextAction('edit')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <Edit3 size={16} className="text-gray-500" /> Edit
                </button>
              )}
              <button onClick={() => handleContextAction('select')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <Check size={16} className="text-gray-500" /> Select
              </button>
              <div className="border-t border-gray-100 my-1"></div>
              <button onClick={() => handleContextAction('delete')} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Forward Dialog */}
      <AnimatePresence>
        {showForward && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/30" onClick={() => setShowForward(null)}></div>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-sm relative z-10 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 text-lg">Forward Message</h3>
                <button onClick={() => setShowForward(null)} className="text-gray-400 hover:text-gray-900"><X size={20} /></button>
              </div>
              <p className="text-sm text-gray-500 mb-4">Select a chat to forward to:</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {chats.filter(c => c.id !== activeChatId).map(chat => (
                  <button key={chat.id} onClick={() => handleForwardMessage(chat.id)}
                    className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-gray-50 border border-gray-100 transition-colors text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center font-bold text-gray-600 text-sm shrink-0">
                      {chat.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{chat.name}</p>
                      <p className="text-xs text-gray-400">{chat.messages.length} messages</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message Info Dialog */}
      <AnimatePresence>
        {showMessageInfo && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/30" onClick={() => setShowMessageInfo(null)}></div>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-sm relative z-10 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 text-lg">Message Info</h3>
                <button onClick={() => setShowMessageInfo(null)} className="text-gray-400 hover:text-gray-900"><X size={20} /></button>
              </div>
              {(() => {
                const msg = activeChat.messages.find(m => m.id === showMessageInfo)
                if (!msg) return null
                return (
                  <div className="space-y-3 text-sm">
                    <div className="p-3 bg-gray-50 rounded-xl text-gray-700">{msg.text}</div>
                    <div className="border-t border-gray-100 pt-3 space-y-2">
                      <div className="flex justify-between text-gray-600"><span>Sent</span><span className="text-gray-900 font-medium">{msg.time}</span></div>
                      <div className="flex justify-between text-gray-600"><span>Delivered</span><span className="text-gray-900 font-medium flex items-center gap-1"><CheckCheck size={14} className="text-gray-500" /> {msg.readStatus === 'sent' ? 'Pending...' : formatTime(msg.timestamp + 2000)}</span></div>
                      <div className="flex justify-between text-gray-600"><span>Read</span><span className="text-gray-900 font-medium flex items-center gap-1"><CheckCheck size={14} className="text-blue-500" /> {msg.readStatus === 'read' ? formatTime(msg.timestamp + 5000) : 'Not yet'}</span></div>
                    </div>
                  </div>
                )
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/30" onClick={() => setShowDeleteConfirm(null)}></div>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-3xl p-6 w-full max-w-sm relative z-10 shadow-2xl">
              <h3 className="font-bold text-gray-900 text-lg mb-2">Delete Message?</h3>
              <p className="text-sm text-gray-500 mb-6">This message will be removed for everyone. This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={handleDeleteMessage} className="flex-1 py-2.5 rounded-xl bg-red-500 text-sm font-semibold text-white hover:bg-red-600 transition-colors">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
