import { useEffect, useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { store } from '../../lib/store'

export default function AdminLayout() {
  const nav = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    try {
      const token = sessionStorage.getItem('admin_jwt')
      if (!token) {
        if (location.pathname !== '/admin/login') {
          nav('/admin/login')
        }
        setLoading(false)
        return
      }

      // Vérifier que le token est valide
      const res = await fetch(store.apiUrl('/admin/me'), {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        setAuthenticated(true)
        // Si on est sur /admin/login, rediriger vers /admin
        if (location.pathname === '/admin/login') {
          nav('/admin')
        }
      } else {
        // Token invalide
        sessionStorage.removeItem('admin_jwt')
        sessionStorage.removeItem('admin_name')
        sessionStorage.removeItem('user_roles')
        if (location.pathname !== '/admin/login') {
          nav('/admin/login')
        }
      }
    } catch (err) {
      console.error('Erreur vérification auth:', err)
      if (location.pathname !== '/admin/login') {
        nav('/admin/login')
      }
    }
    setLoading(false)
  }

  // Si on est sur la page de login, ne pas vérifier l'auth
  if (location.pathname === '/admin/login') {
    return <Outlet />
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

  if (!authenticated) {
    return null // La redirection va se faire
  }

  return (
    <div className="container py-8 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Dashboard Admin</h1>
        <p className="text-sm opacity-70 mt-1">Gestion du site</p>
      </div>
      
      {/* Navigation */}
      <nav className="mb-6 flex flex-wrap gap-2">
        <NavLink to="/admin" label="Général" />
        <NavLink to="/admin/users" label="Utilisateurs" />
        <NavLink to="/admin/projects" label="Projets" />
        <NavLink to="/admin/partners" label="Partenaires" />
        <NavLink to="/admin/trust" label="Trust" />
        <NavLink to="/admin/tickets" label="Tickets" />
        <NavLink to="/admin/bans" label="Bans" />
      </nav>

      <Outlet />
    </div>
  )
}

function NavLink({ to, label }: { to: string; label: string }) {
  const location = useLocation()
  const nav = useNavigate()
  const isActive = location.pathname === to || (to !== '/admin' && location.pathname.startsWith(to))

  return (
    <button
      onClick={() => nav(to)}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'bg-black/10 theme-dark:bg-white/10 text-black theme-dark:text-white'
          : 'hover:bg-black/5 theme-dark:hover:bg-white/5 opacity-70 hover:opacity-100'
      }`}
    >
      {label}
    </button>
  )
}



