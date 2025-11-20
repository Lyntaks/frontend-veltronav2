import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { store } from '../lib/store'
import Modal from '../components/Modal'
import Avatar from '../components/Avatar'

type Ticket = { id: string; title: string; status: string; createdAt: number; updatedAt: number; message_count?: number }
type TicketMessage = { id: string; sender_type: string; sender_name: string; content: string; images?: string[]; createdAt: number; avatar?: string | null }
type TicketDetail = Ticket & { messages: TicketMessage[] }

export default function Support() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<TicketDetail | null>(null)
  const [showCreate, setShowCreate] = useState(false)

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
    if (isLoggedIn) loadTickets()
  }, [isLoggedIn])

  function getHeaders(): Record<string, string> {
    const token = sessionStorage.getItem('user_jwt') || ''
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  async function loadTickets() {
    try {
      const res = await fetch(store.apiUrl('/tickets'), { headers: getHeaders() })
      if (res.ok) {
        const data = await res.json()
        setTickets(data)
      }
    } catch { }
  }

  async function loadTicket(id: string) {
    try {
      const res = await fetch(store.apiUrl(`/tickets/${id}`), { headers: getHeaders() })
      if (res.ok) {
        const data = await res.json()
        setSelectedTicket(data)
      }
    } catch { }
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-[60vh] grid place-items-center px-4">
        <div className="glass rounded-2xl p-6 shadow-xl text-center">
          <h1 className="text-2xl font-semibold mb-4">Support</h1>
          <p className="mb-4 opacity-70">Vous devez être connecté pour accéder au support.</p>
          <Link to="/login" className="btn btn-primary">Se connecter</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-semibold">Support</h1>
        <button onClick={() => setShowCreate(true)} className="btn btn-primary">Créer un ticket</button>
      </div>

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="glass rounded-xl p-8 text-center opacity-70">
            <p>Aucun ticket pour le moment.</p>
          </div>
        ) : (
          tickets.map(t => (
            <div key={t.id} className="glass rounded-xl p-4 cursor-pointer hover:opacity-90" onClick={() => loadTicket(t.id)}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="text-sm opacity-70">
                    {t.status === 'open' && '🟢 Ouvert'}
                    {t.status === 'in_progress' && '🟡 En cours'}
                    {t.status === 'closed' && '🔴 Fermé'}
                    {' • '}
                    {new Date(t.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="text-sm opacity-70">{t.message_count || 0} message(s)</div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedTicket && (
        <TicketModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdate={loadTickets} />
      )}

      {showCreate && (
        <CreateTicketModal onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); loadTickets() }} />
      )}
    </div>
  )
}

function TicketModal({ ticket, onClose, onUpdate }: { ticket: TicketDetail; onClose: () => void; onUpdate: () => void }) {
  const [newMsg, setNewMsg] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  function getHeaders(): Record<string, string> {
    const token = sessionStorage.getItem('user_jwt') || ''
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  async function handleSend() {
    if (!newMsg.trim() && images.length === 0) return
    setLoading(true)
    try {
      const res = await fetch(store.apiUrl(`/tickets/${ticket.id}/messages`), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ content: newMsg, images })
      })
      if (res.ok) {
        setNewMsg('')
        setImages([])
        await loadTicket()
        onUpdate()
      }
    } catch { }
    setLoading(false)
  }

  async function loadTicket() {
    const res = await fetch(store.apiUrl(`/tickets/${ticket.id}`), { headers: getHeaders() })
    if (res.ok) {
      const data = await res.json()
      Object.assign(ticket, data)
    }
  }

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files) return
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue
      const reader = new FileReader()
      reader.onload = async (ev) => {
        const base64 = ev.target?.result as string
        try {
          const res = await fetch(store.apiUrl('/tickets/upload'), {
            method: 'POST',
            headers: { ...getHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: base64 })
          })
          if (res.ok) {
            const data = await res.json()
            setImages(prev => [...prev, data.url])
          }
        } catch { }
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Modal open={true} title={ticket.title} onClose={onClose}>
      <div className="space-y-4 max-h-[60vh] overflow-y-auto mb-4">
        {ticket.messages.map(msg => (
          <div key={msg.id} className={`p-3 rounded-lg flex gap-3 ${msg.sender_type === 'admin' ? 'bg-blue-500/10 ml-8' : 'bg-gray-500/10 mr-8'}`}>
            <Avatar name={msg.sender_name} src={msg.avatar} size={40} />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-sm">{msg.sender_name}</span>
                <span className="text-xs opacity-70">{new Date(msg.createdAt).toLocaleString('fr-FR')}</span>
              </div>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.images && msg.images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Array.isArray(msg.images) ? msg.images : []).map((img, i) => (
                    <img key={i} src={store.apiUrl(img)} alt={`Image ${i + 1}`} className="max-w-xs rounded" />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="border-t pt-4 space-y-2">
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {images.map((img, i) => (
              <div key={i} className="relative">
                <img src={store.apiUrl(img)} alt={`Preview ${i + 1}`} className="w-20 h-20 object-cover rounded" />
                <button onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs">×</button>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" id="ticket-image" />
          <label htmlFor="ticket-image" className="btn btn-sm">📷</label>
          <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Votre message..." className="flex-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" onKeyPress={e => e.key === 'Enter' && !e.shiftKey && handleSend()} />
          <button onClick={handleSend} disabled={loading} className="btn btn-primary">Envoyer</button>
        </div>
      </div>
    </Modal>
  )
}

function CreateTicketModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  function getHeaders(): Record<string, string> {
    const token = sessionStorage.getItem('user_jwt') || ''
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  async function handleCreate() {
    if (!title.trim() || !content.trim()) return
    setLoading(true)
    try {
      const res = await fetch(store.apiUrl('/tickets'), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ title, content, images })
      })
      if (res.ok) {
        onCreated()
      }
    } catch { }
    setLoading(false)
  }

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files) return
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue
      const reader = new FileReader()
      reader.onload = async (ev) => {
        const base64 = ev.target?.result as string
        try {
          const res = await fetch(store.apiUrl('/tickets/upload'), {
            method: 'POST',
            headers: { ...getHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: base64 })
          })
          if (res.ok) {
            const data = await res.json()
            setImages(prev => [...prev, data.url])
          }
        } catch { }
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Modal open={true} title="Créer un ticket" onClose={onClose}>
      <div className="space-y-3">
        <label className="block">
          <span className="text-xs opacity-70">Titre</span>
          <input value={title} onChange={e => setTitle(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
        </label>
        <label className="block">
          <span className="text-xs opacity-70">Description</span>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={4} className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
        </label>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {images.map((img, i) => (
              <div key={i} className="relative">
                <img src={store.apiUrl(img)} alt={`Preview ${i + 1}`} className="w-20 h-20 object-cover rounded" />
                <button onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs">×</button>
              </div>
            ))}
          </div>
        )}
        <div>
          <input type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" id="create-ticket-image" />
          <label htmlFor="create-ticket-image" className="btn btn-sm">📷 Ajouter des images</label>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn flex-1">Annuler</button>
          <button onClick={handleCreate} disabled={loading} className="btn btn-primary flex-1">Créer</button>
        </div>
      </div>
    </Modal>
  )
}

