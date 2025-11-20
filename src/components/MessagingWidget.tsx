import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { store } from '../lib/store'
import Modal from './Modal'


type Message = { id: string; conversation_id: string; sender_id: number; sender_type: string; content: string; createdAt: number }

export default function MessagingWidget() {
  const [open, setOpen] = useState(false)
  const [convId, setConvId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMsg, setNewMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const check = () => {
      try { setIsLoggedIn(!!sessionStorage.getItem('user_jwt')) } catch { }
    }
    check()
    const interval = setInterval(check, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (open && convId) {
      const interval = setInterval(() => loadMessages(), 2000)
      return () => clearInterval(interval)
    }
  }, [open, convId])

  function getHeaders(): Record<string, string> {
    const token = sessionStorage.getItem('user_jwt') || ''
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  async function createConversation() {
    setLoading(true)
    try {
      const res = await fetch(store.apiUrl('/messages/conversations'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ name: 'Client' })
      })
      if (res.ok) {
        const data = await res.json()
        setConvId(data.id)
        setTimeout(() => loadMessages(), 100)
      }
    } catch { }
    setLoading(false)
  }

  async function loadMessages() {
    if (!convId) return
    try {
      const res = await fetch(store.apiUrl(`/messages/conversations/${convId}/messages`), {
        headers: getHeaders()
      })
      if (res.ok) setMessages(await res.json())
    } catch { }
  }

  async function sendMessage() {
    if (!convId || !newMsg.trim()) return
    try {
      await fetch(store.apiUrl(`/messages/conversations/${convId}/messages`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ content: newMsg.trim() })
      })
      setNewMsg('')
      setTimeout(() => loadMessages(), 100)
    } catch { }
  }

  if (!isLoggedIn) {
    return (
      <Link to="/login" className="fixed bottom-4 right-4 btn btn-primary rounded-full p-4 shadow-xl z-50">
        💬 Message
      </Link>
    )
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="fixed bottom-4 right-4 btn btn-primary rounded-full p-4 shadow-xl z-50">
        💬 Message
      </button>
    )
  }

  return (
    <Modal open={open} title="Messagerie" onClose={() => setOpen(false)}>
      {!convId ? (
        <div className="space-y-3">
          <p className="text-sm opacity-80">Démarrer une conversation avec notre équipe</p>
          <button className="btn btn-primary w-full" onClick={createConversation} disabled={loading}>
            {loading ? '...' : 'Créer une conversation'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col h-[400px]">
          <div className="flex-1 overflow-y-auto space-y-2 mb-3">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.sender_type === 'admin' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-2 rounded-lg ${m.sender_type === 'admin' ? 'bg-blue-500 text-white' : 'bg-black/5 theme-dark:bg-white/10'}`}>
                  <div className="text-sm">{m.content}</div>
                  <div className="text-xs opacity-70 mt-1">{new Date(m.createdAt).toLocaleTimeString()}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') sendMessage() }}
              placeholder="Tapez votre message..." className="flex-1 px-3 py-2 rounded-lg border border-black/10 theme-dark:border-white/15" />
            <button className="btn btn-primary" onClick={sendMessage}>Envoyer</button>
          </div>
        </div>
      )}
    </Modal>
  )
}

