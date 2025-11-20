import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { store } from '../lib/store'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    if (password.length < 6) {
      setError('Le mot de passe doit faire au moins 6 caractères')
      setBusy(false)
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Email invalide')
      setBusy(false)
      return
    }
    try {
      const res = await fetch(store.apiUrl('/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.error === 'email_taken') setError('Cet email est déjà utilisé')
        else if (data.error === 'invalid_email') setError('Format d\'email invalide')
        else if (data.error === 'invalid_format') setError('Le mot de passe doit faire au moins 6 caractères')
        else setError('Erreur d\'inscription')
        setBusy(false)
        return
      }
      sessionStorage.setItem('user_jwt', data.token)
      sessionStorage.setItem('user_name', data.user?.name || '')
      sessionStorage.setItem('user_id', String(data.user?.id || ''))
      sessionStorage.setItem('user_roles', JSON.stringify(data.user?.roles || []))
      nav('/')
    } catch {
      setError('Erreur réseau')
      setBusy(false)
    }
  }

  return (
    <div className="min-h-[60vh] grid place-items-center px-4">
      <div className="w-full max-w-md glass rounded-2xl p-6 shadow-xl">
        <h1 className="text-2xl font-semibold mb-2 text-center">Inscription</h1>
        <form onSubmit={handleRegister} className="space-y-3">
          {error && <div className="text-sm text-red-500">{error}</div>}
          <label className="block">
            <span className="text-xs opacity-70">Nom complet</span>
            <input value={name} onChange={e => setName(e.target.value)} required className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Email</span>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Mot de passe (min 6 caractères)</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
          </label>
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? '...' : 'S\'inscrire'}</button>
          <div className="text-center text-sm opacity-70">
            Déjà un compte ? <Link to="/login" className="underline">Se connecter</Link>
          </div>
        </form>
      </div>
    </div>
  )
}

