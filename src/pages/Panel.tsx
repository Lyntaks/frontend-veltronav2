import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { store } from '../lib/store'
import Avatar from '../components/Avatar'

type UserProfile = {
  id: number
  name: string
  email: string
  username: string
  roles: string[]
  avatar?: string | null
}

export default function Panel() {
  const nav = useNavigate()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [ticketCount, setTicketCount] = useState(0)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadUser()
    loadTicketCount()
  }, [])

  function getHeaders(): Record<string, string> {
    let token = ''
    try { token = sessionStorage.getItem('user_jwt') || '' } catch { }
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  async function loadUser() {
    try {
      const res = await fetch(store.apiUrl('/auth/me'), { headers: getHeaders() })
      if (res.ok) {
        const data = await res.json()
        setUser(data)
        setName(data.name || '')
        if (data.avatar) {
          sessionStorage.setItem('user_avatar', data.avatar)
        } else {
          sessionStorage.removeItem('user_avatar')
        }
      } else if (res.status === 401) {
        nav('/login')
      }
    } catch { }
    setLoading(false)
  }

  async function loadTicketCount() {
    try {
      const res = await fetch(store.apiUrl('/tickets'), { headers: getHeaders() })
      if (res.ok) {
        const data = await res.json()
        setTicketCount(Array.isArray(data) ? data.length : 0)
      }
    } catch { }
  }

  async function saveProfile() {
    if (!user || !name.trim()) return
    setSaving(true)
    try {
      sessionStorage.setItem('user_name', name.trim())
      setUser({ ...user, name: name.trim() })
      setEditing(false)
    } catch { }
    setSaving(false)
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) {
      console.error('Aucun fichier sélectionné')
      return
    }

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner une image')
      return
    }

    // Limiter la taille du fichier (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('L\'image est trop grande (max 5MB)')
      return
    }

    setUploadingAvatar(true)
    console.log('Début upload avatar, fichier:', file.name, 'taille:', file.size)

    try {
      const reader = new FileReader()
      reader.onerror = (error) => {
        console.error('Erreur FileReader:', error)
        setUploadingAvatar(false)
        alert('Erreur lors de la lecture du fichier')
      }

      reader.onloadend = async () => {
        try {
          const base64 = reader.result as string
          if (!base64 || !base64.startsWith('data:image/')) {
            console.error('Format base64 invalide')
            alert('Erreur: format d\'image invalide')
            setUploadingAvatar(false)
            return
          }

          console.log('Envoi vers le backend...')
          const headers = getHeaders()
          console.log('Headers:', headers)

          const res = await fetch(store.apiUrl('/users/avatar'), {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({ image: base64 })
          })

          console.log('Réponse backend:', res.status, res.statusText)

          if (res.ok) {
            const data = await res.json()
            console.log('Avatar uploadé avec succès:', data)
            // Mettre à jour immédiatement l'avatar avec le nouveau chemin
            const newAvatar = data.avatar
            setUser({ ...user!, avatar: newAvatar })
            sessionStorage.setItem('user_avatar', newAvatar || '')

            // Attendre un peu pour que le fichier soit bien écrit sur le serveur
            await new Promise(resolve => setTimeout(resolve, 500))

            // Recharger l'utilisateur pour avoir les données complètes
            await loadUser()

            // Réinitialiser l'input file pour permettre de ré-uploader le même fichier
            if (fileInputRef.current) {
              fileInputRef.current.value = ''
            }
            alert('Avatar mis à jour avec succès !')
          } else {
            const errorData = await res.json().catch(() => ({ error: 'unknown' }))
            console.error('Erreur upload avatar:', res.status, errorData)
            alert(`Erreur lors de l'upload de l'avatar: ${errorData.error || 'Erreur inconnue'}`)
          }
        } catch (err: any) {
          console.error('Erreur lors de l\'envoi:', err)
          alert(`Erreur réseau: ${err.message || 'Erreur inconnue'}`)
        } finally {
          setUploadingAvatar(false)
        }
      }

      reader.readAsDataURL(file)
    } catch (err: any) {
      console.error('Erreur globale upload:', err)
      alert(`Erreur: ${err.message || 'Erreur inconnue'}`)
      setUploadingAvatar(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm opacity-70">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="text-center">
          <p className="text-lg mb-4">Vous devez être connecté pour accéder à cette page.</p>
          <button onClick={() => nav('/login')} className="btn btn-primary">Se connecter</button>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Panel utilisateur</h1>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profil */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Mon profil</h2>

          {/* Avatar */}
          <div className="flex items-center gap-4 mb-4">
            <Avatar name={user.name} src={user.avatar} size={80} clickable={true} />
            <div className="flex-1">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="btn btn-sm"
              >
                {uploadingAvatar ? 'Upload...' : 'Changer l\'avatar'}
              </button>
              {user.avatar && (
                <div className="mt-2 text-xs opacity-70">
                  Avatar actuel: {user.avatar}
                </div>
              )}
            </div>
          </div>

          {!editing ? (
            <div className="space-y-3">
              <div>
                <div className="text-sm opacity-70">Nom</div>
                <div className="font-medium">{user.name}</div>
              </div>
              <div>
                <div className="text-sm opacity-70">Email</div>
                <div className="font-medium">{user.email}</div>
              </div>
              <div>
                <div className="text-sm opacity-70">Nom d'utilisateur</div>
                <div className="font-medium">{user.username}</div>
              </div>
              <div>
                <div className="text-sm opacity-70">Rôles</div>
                <div className="font-medium">
                  {user.roles && user.roles.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {user.roles.map((role, idx) => (
                        <span key={idx} className="px-2 py-1 bg-black/5 theme-dark:bg-white/10 rounded text-xs">
                          {role}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm opacity-70">Aucun rôle</span>
                  )}
                </div>
              </div>
              <button onClick={() => setEditing(true)} className="btn btn-sm mt-4">
                Modifier le profil
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm opacity-70">Nom</span>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15"
                  disabled={saving}
                />
              </label>
              <div className="flex gap-2">
                <button onClick={saveProfile} className="btn btn-sm btn-primary" disabled={saving}>
                  {saving ? '...' : 'Enregistrer'}
                </button>
                <button onClick={() => { setEditing(false); setName(user.name) }} className="btn btn-sm" disabled={saving}>
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Support */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Support</h2>
          <div className="space-y-3">
            <div>
              <div className="text-sm opacity-70">Tickets de support</div>
              <div className="font-medium text-2xl mt-1">{ticketCount}</div>
            </div>
            <button onClick={() => nav('/support')} className="btn btn-sm btn-primary w-full">
              Voir mes tickets
            </button>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="glass rounded-xl p-6 md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Actions rapides</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <button onClick={() => nav('/support')} className="btn btn-sm">
              Créer un ticket de support
            </button>
            <button onClick={() => nav('/')} className="btn btn-sm">
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
