import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { store } from '../../lib/store'

import Avatar from '../../components/Avatar'

type Ticket = { id: string; user_id: number; user_name: string; user_email: string; title: string; status: string; admin_id?: number; admin_name?: string; createdAt: number; updatedAt: number; message_count?: number }
type TicketMessage = { id: string; sender_type: string; sender_name: string; content: string; images?: string[]; createdAt: number; avatar?: string | null }
type TicketDetail = Ticket & { messages: TicketMessage[] }

export default function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<TicketDetail | null>(null)
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'closed'>('all')
  const [loadingTicket, setLoadingTicket] = useState<string | null>(null)

  const getHeaders = useCallback((): Record<string, string> => {
    let token = ''
    try { token = sessionStorage.getItem('admin_jwt') || '' } catch { }
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }, [])

  const loadTickets = useCallback(async () => {
    try {
      const headers = getHeaders()
      const res = await fetch(store.apiUrl('/tickets'), { headers })
      if (res.ok) {
        const data = await res.json()
        setTickets(data || [])
      } else {
        console.error('Failed to load tickets:', res.status, res.statusText)
        if (res.status === 401) {
          console.error('Unauthorized - check your token')
        }
      }
    } catch (error) {
      console.error('Error loading tickets:', error)
    } finally {
    }
  }, [getHeaders])

  const loadTicket = useCallback(async (id: string, showError = true) => {
    if (!id) {
      if (showError) console.error('loadTicket called with empty id')
      return
    }
    setLoadingTicket(id)
    try {
      const headers = getHeaders()
      if (!headers.Authorization) {
        console.error('No authorization token found')
        setLoadingTicket(null)
        return
      }
      const url = store.apiUrl(`/tickets/${id}`)
      const res = await fetch(url, { headers })

      if (res.ok) {
        const data = await res.json()

        // Ensure messages array exists
        if (!data.messages) {
          data.messages = []
        }

        // Ensure all required fields exist
        if (!data.id || !data.title) {
          if (showError) console.error('Invalid ticket data:', data)
          setLoadingTicket(null)
          return
        }

        setSelectedTicket(data)
      } else {
        if (showError) {
          console.error('Failed to load ticket:', res.status, res.statusText)
          if (res.status === 401) {
            console.error('Unauthorized - check your token')
          } else if (res.status === 404) {
            console.error('Ticket not found')
          } else if (res.status === 403) {
            console.error('Forbidden - you may not have permission')
          }
          try {
            const errorData = await res.json()
            console.error('Error details:', errorData)
          } catch {
            // Ignore JSON parse errors
          }
        }
      }
    } catch (error) {
      if (showError) {
        console.error('Error loading ticket:', error)
      }
    } finally {
      setLoadingTicket(null)
    }
  }, [getHeaders])

  // Load tickets on mount and when filter changes
  useEffect(() => {
    loadTickets()
  }, [filter, loadTickets])

  // Auto-refresh selected ticket every 2 seconds
  useEffect(() => {
    if (!selectedTicket) return
    const interval = setInterval(() => {
      loadTicket(selectedTicket.id, false)
    }, 2000)
    return () => clearInterval(interval)
  }, [selectedTicket?.id, loadTicket])

  async function updateStatus(id: string, status: string) {
    try {
      await fetch(store.apiUrl(`/tickets/${id}/status`), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      })
      await loadTickets()
      if (selectedTicket && selectedTicket.id === id) {
        await loadTicket(id)
      }
    } catch { }
  }

  async function sendMessage(ticketId: string, content: string, images: string[] = []) {
    if (!content.trim() && images.length === 0) return
    try {
      await fetch(store.apiUrl(`/tickets/${ticketId}/messages`), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ content, images })
      })
      await loadTicket(ticketId)
      await loadTickets()
    } catch { }
  }

  // Filter tickets based on selected filter
  const filteredTickets = useMemo(() => {
    if (filter === 'all') return tickets
    return tickets.filter(t => {
      if (filter === 'open') return t.status === 'open'
      if (filter === 'in_progress') return t.status === 'in_progress'
      if (filter === 'closed') return t.status === 'closed'
      return true
    })
  }, [tickets, filter])

  // Auto-select first ticket when tickets are loaded and no ticket is selected
  const hasAutoSelected = useRef(false)
  useEffect(() => {
    if (tickets.length > 0 && !selectedTicket && !loadingTicket && !hasAutoSelected.current && filteredTickets.length > 0) {
      const firstTicket = filteredTickets[0]
      if (firstTicket && firstTicket.id) {
        hasAutoSelected.current = true
        console.log('Auto-selecting first ticket:', firstTicket.id)
        // Direct call to avoid dependency issues
        const headers = getHeaders()
        if (headers.Authorization) {
          fetch(store.apiUrl(`/tickets/${firstTicket.id}`), { headers })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
              if (data && data.id && data.title) {
                if (!data.messages) data.messages = []
                setSelectedTicket(data)
              }
            })
            .catch(err => console.error('Auto-select error:', err))
        }
      }
    }
  }, [tickets.length, filteredTickets.length, selectedTicket, loadingTicket, getHeaders])

  // Reset auto-select flag when filter changes
  useEffect(() => {
    hasAutoSelected.current = false
    setSelectedTicket(null) // Clear selection when filter changes
  }, [filter])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Tickets</h1>
        <div className="flex gap-2">
          <button onClick={() => setFilter('all')} className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : ''}`}>Tous</button>
          <button onClick={() => setFilter('open')} className={`btn btn-sm ${filter === 'open' ? 'btn-primary' : ''}`}>Ouverts</button>
          <button onClick={() => setFilter('in_progress')} className={`btn btn-sm ${filter === 'in_progress' ? 'btn-primary' : ''}`}>En cours</button>
          <button onClick={() => setFilter('closed')} className={`btn btn-sm ${filter === 'closed' ? 'btn-primary' : ''}`}>Fermés</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Liste des tickets */}
        <div className="lg:col-span-1 space-y-3">
          <div className="text-sm opacity-70 mb-2">
            {filteredTickets.length} ticket{filteredTickets.length > 1 ? 's' : ''}
          </div>
          {filteredTickets.length === 0 ? (
            <div className="glass rounded-xl p-8 text-center opacity-70">
              <p className="text-sm">Aucun ticket</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
              {filteredTickets.map(t => (
                <div
                  key={t.id}
                  onClick={() => {
                    if (loadingTicket === t.id) return
                    if (selectedTicket?.id === t.id) return // Already selected
                    console.log('Click on ticket:', t.id, t.title)
                    loadTicket(t.id)
                  }}
                  className={`
                    glass rounded-xl p-4 cursor-pointer transition-all duration-200 relative
                    ${selectedTicket?.id === t.id
                      ? 'ring-2 ring-purple-500 bg-purple-500/10 border border-purple-500/30 shadow-lg'
                      : 'hover:bg-white/5 hover:shadow-md hover:scale-[1.02] border border-transparent hover:border-white/10'
                    }
                    ${loadingTicket === t.id ? 'opacity-50 cursor-wait' : ''}
                  `}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      if (loadingTicket !== t.id) {
                        loadTicket(t.id)
                      }
                    }
                  }}
                >
                  {loadingTicket === t.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                      <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <h3 className={`font-semibold flex-1 line-clamp-2 ${selectedTicket?.id === t.id ? 'text-purple-300' : ''}`}>
                      {t.title}
                    </h3>
                    <span className={`
                      text-xs px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0
                      ${t.status === 'open'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : t.status === 'in_progress'
                          ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                      }
                    `}>
                      {t.status === 'open' && 'Ouvert'}
                      {t.status === 'in_progress' && 'En cours'}
                      {t.status === 'closed' && 'Fermé'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                      {t.user_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm opacity-90 truncate">{t.user_name}</p>
                      <p className="text-xs opacity-60 truncate">{t.user_email}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs opacity-60">
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(t.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </span>
                    {t.message_count !== undefined && t.message_count > 0 && (
                      <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full text-xs flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        {t.message_count}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vue détaillée du ticket */}
        <div className="lg:col-span-2">
          {loadingTicket && !selectedTicket ? (
            <div className="glass rounded-xl p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">Chargement du ticket...</p>
              </div>
            </div>
          ) : selectedTicket ? (
            <TicketDetailView
              ticket={selectedTicket}
              onUpdateStatus={updateStatus}
              onSendMessage={sendMessage}
            />
          ) : (
            <div className="glass rounded-xl p-12 text-center opacity-50">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-500/20 flex items-center justify-center">
                  <svg className="w-8 h-8 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <p className="text-lg font-medium mb-2">Sélectionnez un ticket</p>
                <p className="text-sm opacity-70">Cliquez sur un ticket dans la liste pour voir les détails et les messages</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TicketDetailView({ ticket, onUpdateStatus, onSendMessage }: { ticket: TicketDetail; onUpdateStatus: (id: string, status: string) => void; onSendMessage: (id: string, content: string, images: string[]) => void }) {
  const [newMsg, setNewMsg] = useState('')
  const [images, setImages] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  function getHeaders(): Record<string, string> {
    let token = ''
    try { token = sessionStorage.getItem('admin_jwt') || '' } catch { }
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
  }, [ticket.messages])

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
            headers: getHeaders(),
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

  function handleSend() {
    if (!newMsg.trim() && images.length === 0) return
    onSendMessage(ticket.id, newMsg, images)
    setNewMsg('')
    setImages([])
  }

  return (
    <div className="glass rounded-xl p-6 space-y-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold">{ticket.title}</h2>
            <span className={`
              text-xs px-3 py-1 rounded-full font-medium
              ${ticket.status === 'open'
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : ticket.status === 'in_progress'
                  ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                  : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
              }
            `}>
              {ticket.status === 'open' && 'Ouvert'}
              {ticket.status === 'in_progress' && 'En cours'}
              {ticket.status === 'closed' && 'Fermé'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm opacity-70">
            <div className="flex items-center gap-2">
              <Avatar name={ticket.user_name} src={null} size={24} />
              <span>{ticket.user_name}</span>
            </div>
            <span className="opacity-50">•</span>
            <span>{ticket.user_email}</span>
            <span className="opacity-50">•</span>
            <span>Créé le {new Date(ticket.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            {ticket.admin_name && (
              <>
                <span className="opacity-50">•</span>
                <span>Assigné à {ticket.admin_name}</span>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {ticket.status !== 'closed' && (
            <button
              onClick={() => onUpdateStatus(ticket.id, 'closed')}
              className="btn btn-sm bg-red-500/20 hover:bg-red-500/30 text-red-400 border-red-500/30"
            >
              Fermer
            </button>
          )}
          {ticket.status === 'closed' && (
            <button
              onClick={() => onUpdateStatus(ticket.id, 'open')}
              className="btn btn-sm bg-green-500/20 hover:bg-green-500/30 text-green-400 border-green-500/30"
            >
              Rouvrir
            </button>
          )}
          {ticket.status === 'open' && (
            <button
              onClick={() => onUpdateStatus(ticket.id, 'in_progress')}
              className="btn btn-sm bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 border-yellow-500/30"
            >
              Prendre en charge
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 space-y-4 overflow-y-auto max-h-[calc(100vh-500px)] pr-2"
        style={{ scrollBehavior: 'smooth' }}
      >
        {ticket.messages.length === 0 ? (
          <div className="text-center py-8 opacity-50">
            <p className="text-sm">Aucun message pour le moment</p>
          </div>
        ) : (
          <>
            {ticket.messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender_type === 'admin' ? 'flex-row-reverse' : ''}`}
              >
                <Avatar name={msg.sender_name} src={msg.avatar} size={40} clickable={false} />
                <div className={`flex-1 ${msg.sender_type === 'admin' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`
                    rounded-2xl p-3 max-w-[80%] transition-all duration-200
                    ${msg.sender_type === 'admin'
                      ? 'bg-purple-500/20 border border-purple-500/30 rounded-br-sm'
                      : 'bg-white/5 border border-white/10 rounded-bl-sm'
                    }
                  `}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold ${msg.sender_type === 'admin' ? 'text-purple-300' : 'text-white/90'}`}>
                        {msg.sender_type === 'admin' ? '👤 Admin' : msg.sender_name}
                      </span>
                      <span className="text-xs opacity-50">
                        {new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {msg.content && (
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                    {msg.images && msg.images.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.images.map((img, i) => (
                          <img
                            key={i}
                            src={store.apiUrl(img.replace('/api/v1', ''))}
                            alt={`Image ${i + 1}`}
                            className="max-w-xs max-h-48 rounded-lg cursor-pointer hover:opacity-80 transition-opacity object-cover border border-white/10 shadow-md"
                            onClick={() => window.open(store.apiUrl(img.replace('/api/v1', '')), '_blank')}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input area */}
      {ticket.status !== 'closed' && (
        <div className="border-t border-white/10 pt-4 space-y-3">
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative group">
                  <img
                    src={store.apiUrl(img.replace('/api/v1', ''))}
                    alt={`Preview ${i + 1}`}
                    className="w-20 h-20 object-cover rounded-lg border border-white/10"
                  />
                  <button
                    onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-sm flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
              id="admin-ticket-image"
            />
            <label
              htmlFor="admin-ticket-image"
              className="btn btn-sm cursor-pointer hover:bg-white/10 transition-colors"
              title="Ajouter une image"
            >
              📷
            </label>
            <textarea
              value={newMsg}
              onChange={e => setNewMsg(e.target.value)}
              placeholder="Tapez votre message..."
              className="flex-1 px-4 py-2 rounded-lg border border-white/10 bg-white/5 focus:bg-white/10 focus:border-purple-500/50 focus:outline-none transition-colors resize-none"
              rows={2}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
            />
            <button
              onClick={handleSend}
              disabled={!newMsg.trim() && images.length === 0}
              className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Envoyer
            </button>
          </div>
        </div>
      )}

      {ticket.status === 'closed' && (
        <div className="border-t border-white/10 pt-4 text-center text-sm opacity-70">
          <p>Ce ticket est fermé. Vous ne pouvez plus envoyer de messages.</p>
        </div>
      )}
    </div>
  )
}

