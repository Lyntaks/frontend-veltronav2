import { useState, useEffect } from 'react'
import { store } from '../../lib/store'


type Conversation = { id: string; user_id: number; user_name: string; admin_id?: number; admin_name?: string; status: string; createdAt: number; updatedAt: number; unread_count?: number }
type Message = { id: string; conversation_id: string; sender_id: number; sender_type: string; content: string; createdAt: number }

export default function AdminMessages() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConv, setSelectedConv] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMsg, setNewMsg] = useState('')
  useEffect(() => {
    loadConversations()
    if (selectedConv) {
      const interval = setInterval(() => { loadMessages(selectedConv) }, 2000)
      return () => clearInterval(interval)
    }
  }, [selectedConv])

  function getHeaders(): Record<string, string> {
    let token = ''
    try { token = sessionStorage.getItem('admin_jwt') || '' } catch { }
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  async function loadConversations() {
    try {
      const res = await fetch(store.apiUrl('/messages/conversations'), { headers: getHeaders() })
      if (res.ok) setConversations(await res.json())
    } catch { }
  }

  async function loadMessages(convId: string) {
    try {
      const res = await fetch(store.apiUrl(`/messages/conversations/${convId}/messages`), { headers: getHeaders() })
      if (res.ok) setMessages(await res.json())
    } catch { }
  }

  async function sendMessage() {
    if (!selectedConv || !newMsg.trim()) return
    try {
      await fetch(store.apiUrl(`/messages/conversations/${selectedConv}/messages`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ content: newMsg.trim() })
      })
      setNewMsg('')
      loadMessages(selectedConv)
      loadConversations()
    } catch { }
  }

  async function assignConv(convId: string) {
    try {
      await fetch(store.apiUrl(`/messages/conversations/${convId}/assign`), { method: 'POST', headers: getHeaders() })
      loadConversations()
    } catch { }
  }

  const currentConv = conversations.find(c => c.id === selectedConv)

  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <h2 className="font-semibold">Messagerie</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[600px]">
        <div className="lg:col-span-1 border border-black/10 theme-dark:border-white/15 rounded-lg p-3 overflow-y-auto">
          <div className="space-y-2">
            {conversations.map(c => (
              <button key={c.id} onClick={() => { setSelectedConv(c.id); loadMessages(c.id) }}
                className={`w-full text-left p-3 rounded-lg border ${selectedConv === c.id ? 'bg-black/5 theme-dark:bg-white/10' : ''} ${c.unread_count ? 'border-blue-500' : ''}`}>
                <div className="font-medium">{c.user_name}</div>
                <div className="text-xs opacity-70">{c.status === 'open' ? 'Ouvert' : 'Fermé'}</div>
                {c.admin_name && <div className="text-xs opacity-70">Assigné à: {c.admin_name}</div>}
                {c.unread_count ? <div className="text-xs text-blue-500">{c.unread_count} non lu</div> : null}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2 border border-black/10 theme-dark:border-white/15 rounded-lg flex flex-col">
          {currentConv ? (
            <>
              <div className="p-3 border-b border-black/10 theme-dark:border-white/15 flex items-center justify-between">
                <div>
                  <div className="font-medium">{currentConv.user_name}</div>
                  {!currentConv.admin_id && <button className="btn btn-sm" onClick={() => assignConv(currentConv.id)}>Prendre en charge</button>}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {messages.map(m => (
                  <div key={m.id} className={`flex ${m.sender_type === 'admin' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-2 rounded-lg ${m.sender_type === 'admin' ? 'bg-blue-500 text-white' : 'bg-black/5 theme-dark:bg-white/10'}`}>
                      <div className="text-sm">{m.content}</div>
                      <div className="text-xs opacity-70 mt-1">{new Date(m.createdAt).toLocaleTimeString()}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-black/10 theme-dark:border-white/15 flex gap-2">
                <input value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') sendMessage() }}
                  placeholder="Tapez votre message..." className="flex-1 px-3 py-2 rounded-lg border border-black/10 theme-dark:border-white/15" />
                <button className="btn btn-primary" onClick={sendMessage}>Envoyer</button>
              </div>
            </>
          ) : (
            <div className="flex-1 grid place-items-center text-sm opacity-70">Sélectionnez une conversation</div>
          )}
        </div>
      </div>
    </section>
  )
}

