import { useState } from 'react'
import { Link } from 'react-router-dom'
import { store } from '../lib/store'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')


  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const url = store.apiUrl('/auth/login')
      console.log('Login URL:', url) // Debug
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error === 'invalid_credentials' ? 'Email ou mot de passe incorrect' : 'Erreur de connexion')
        setBusy(false)
        return
      }
      sessionStorage.setItem('user_jwt', data.token)
      sessionStorage.setItem('user_name', data.user?.name || '')
      sessionStorage.setItem('user_id', String(data.user?.id || ''))

      // Toujours stocker les rôles
      if (data.user?.roles && Array.isArray(data.user.roles)) {
        sessionStorage.setItem('user_roles', JSON.stringify(data.user.roles))
        console.log('✅ Rôles stockés lors de la connexion:', data.user.roles)

        // Si l'utilisateur a un rôle admin, aussi stocker admin_jwt pour compatibilité
        const adminRoles = ['fondateur', 'co-fondateur', 'directeur-projet', 'developpeur', 'graphiste', 'monteur']
        if (data.user.roles.some((role: string) => adminRoles.includes(role))) {
          sessionStorage.setItem('admin_jwt', data.token)
          sessionStorage.setItem('admin_name', data.user?.name || '')
          console.log('✅ Utilisateur admin détecté, admin_jwt stocké')
        }
      } else {
        // Si pas de rôles dans la réponse, récupérer depuis /auth/me
        try {
          const meRes = await fetch(store.apiUrl('/auth/me'), {
            headers: { 'Authorization': `Bearer ${data.token}` }
          })
          if (meRes.ok) {
            const meData = await meRes.json()
            if (meData?.roles && Array.isArray(meData.roles)) {
              sessionStorage.setItem('user_roles', JSON.stringify(meData.roles))
              console.log('✅ Rôles récupérés depuis /auth/me:', meData.roles)

              const adminRoles = ['fondateur', 'co-fondateur', 'directeur-projet', 'developpeur', 'graphiste', 'monteur']
              if (meData.roles.some((role: string) => adminRoles.includes(role))) {
                sessionStorage.setItem('admin_jwt', data.token)
                sessionStorage.setItem('admin_name', meData.name || '')
                console.log('✅ Utilisateur admin détecté depuis /auth/me')
              }
            }
          }
        } catch (err) {
          console.error('Erreur récupération rôles:', err)
        }
      }

      // Forcer le rechargement pour mettre à jour la Navbar
      window.location.href = '/'
    } catch (err: any) {
      console.error('Login error:', err) // Debug
      setError('Erreur réseau. Vérifiez que le backend est démarré.')
      setBusy(false)
    }
  }

  return (
    <div className="min-h-[60vh] grid place-items-center px-4">
      <div className="w-full max-w-md glass rounded-2xl p-6 shadow-xl">
        <h1 className="text-2xl font-semibold mb-2 text-center">Connexion</h1>
        <form onSubmit={handleLogin} className="space-y-3">
          {error && <div className="text-sm text-red-500">{error}</div>}
          <label className="block">
            <span className="text-xs opacity-70">Email</span>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Mot de passe</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full mt-1 px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15" />
          </label>
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? '...' : 'Se connecter'}</button>
          <div className="text-center text-sm opacity-70">
            Pas de compte ? <Link to="/register" className="underline">S'inscrire</Link>
          </div>
        </form>
      </div>
    </div>
  )
}

