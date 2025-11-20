import { Link, NavLink } from 'react-router-dom'
import Icon from './Icon'
import { useEffect, useState, useMemo } from 'react'
import { useTheme } from '../theme/ThemeProvider'
import Logo from './Logo'
import { store } from '../lib/store'
import Avatar from './Avatar'

export default function Navbar() {
  const { isDark, toggleDark } = useTheme()
  const [open, setOpen] = useState(false)
  const [links, setLinks] = useState(() => store.getLinks())
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [userName, setUserName] = useState<string>(() => {
    try { 
      return sessionStorage.getItem('user_name') || sessionStorage.getItem('admin_name') || '' 
    } catch { return '' }
  })
  const [userAvatar, setUserAvatar] = useState<string | null>(() => {
    try { 
      return sessionStorage.getItem('user_avatar') || null 
    } catch { return null }
  })
  const [userRoles, setUserRoles] = useState<string[]>(() => {
    try {
      const roles = sessionStorage.getItem('user_roles')
      const parsed = roles ? JSON.parse(roles) : []
      console.log('Rôles initiaux:', parsed)
      return parsed
    } catch { return [] }
  })
  const isLoggedIn = !!userName
  
  // Rôles qui ont accès au Dashboard (admin_panel permission)
  const adminRoles = ['fondateur', 'co-fondateur', 'directeur-projet', 'developpeur', 'graphiste', 'monteur']
  
  // Calculer hasAdminAccess à chaque rendu pour qu'il se mette à jour
  const hasAdminAccess = useMemo(() => {
    const hasAdminRole = userRoles.some((role: string) => adminRoles.includes(role))
    const hasAdminToken = (() => {
      try { return !!sessionStorage.getItem('admin_jwt') } catch { return false }
    })()
    const result = hasAdminRole || hasAdminToken
    console.log('hasAdminAccess calculé:', result, 'userRoles:', userRoles, 'hasAdminToken:', hasAdminToken)
    return result
  }, [userRoles])
  
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])
  
  useEffect(() => {
    // Fonction pour récupérer les rôles depuis l'API
    const fetchUserRoles = async () => {
      try {
        // Vérifier si on a un token admin
        const adminJwt = sessionStorage.getItem('admin_jwt')
        if (adminJwt) {
          console.log('🔍 Tentative de récupération rôles via /admin/me...')
          const res = await fetch(store.apiUrl('/admin/me'), {
            headers: { 'Authorization': `Bearer ${adminJwt}` }
          })
          if (res.ok) {
            const data = await res.json()
            console.log('📥 Réponse /admin/me:', data)
              if (data && data.roles && Array.isArray(data.roles) && data.roles.length > 0) {
                sessionStorage.setItem('user_roles', JSON.stringify(data.roles))
                setUserRoles(data.roles)
                console.log('✅ Rôles récupérés depuis /admin/me:', data.roles)
                if (data.avatar) {
                  sessionStorage.setItem('user_avatar', data.avatar)
                  setUserAvatar(data.avatar)
                }
                return data.roles
            } else {
              console.warn('⚠️ Pas de rôles dans la réponse /admin/me:', data)
            }
          } else {
            console.error('❌ Erreur /admin/me:', res.status, res.statusText)
          }
        }
        
        // Vérifier si on a un token utilisateur normal
        const userJwt = sessionStorage.getItem('user_jwt')
        if (userJwt) {
          console.log('🔍 Tentative de récupération rôles via /auth/me...')
          const res = await fetch(store.apiUrl('/auth/me'), {
            headers: { 'Authorization': `Bearer ${userJwt}` }
          })
          if (res.ok) {
            const data = await res.json()
            console.log('📥 Réponse /auth/me:', data)
              if (data && data.roles && Array.isArray(data.roles) && data.roles.length > 0) {
                sessionStorage.setItem('user_roles', JSON.stringify(data.roles))
                setUserRoles(data.roles)
                console.log('✅ Rôles récupérés depuis /auth/me:', data.roles)
                
                if (data.avatar) {
                  sessionStorage.setItem('user_avatar', data.avatar)
                  setUserAvatar(data.avatar)
                }
                
                // Si l'utilisateur a un rôle admin, aussi stocker admin_jwt
                if (data.roles.some((role: string) => adminRoles.includes(role))) {
                  sessionStorage.setItem('admin_jwt', userJwt)
                  sessionStorage.setItem('admin_name', data.name || '')
                  console.log('✅ Utilisateur admin détecté, admin_jwt stocké')
                }
                return data.roles
            } else {
              console.warn('⚠️ Pas de rôles dans la réponse /auth/me:', data)
            }
          } else {
            console.error('❌ Erreur /auth/me:', res.status, res.statusText)
          }
        }
      } catch (err) {
        console.error('❌ Erreur récupération rôles:', err)
      }
      return []
    }

    const onUpd = () => setLinks(store.getLinks())
    window.addEventListener('app_links_updated', onUpd as EventListener)
    window.addEventListener('storage', onUpd)
    
    const checkAuth = () => {
      try {
        const userName = sessionStorage.getItem('user_name') || sessionStorage.getItem('admin_name') || ''
        setUserName(userName)
        const roles = sessionStorage.getItem('user_roles')
        const parsedRoles = roles ? JSON.parse(roles) : []
        setUserRoles(parsedRoles)
        
        // Si connecté mais pas de rôles, récupérer immédiatement
        if (userName && (parsedRoles.length === 0 || !roles || roles === '[]')) {
          console.log('🔄 Pas de rôles détectés, récupération en cours...')
          fetchUserRoles()
        }
      } catch {}
    }
    
    // Vérifier immédiatement au chargement
    checkAuth()
    
    // Récupérer les rôles au chargement si nécessaire
    fetchUserRoles()
    
    // Vérifier toutes les secondes
    const interval = setInterval(() => {
      checkAuth()
      // Réessayer de récupérer les rôles si toujours pas de rôles
      const roles = sessionStorage.getItem('user_roles')
      const userName = sessionStorage.getItem('user_name') || sessionStorage.getItem('admin_name') || ''
      if (userName && (!roles || roles === '[]')) {
        console.log('🔄 Réessai de récupération des rôles...')
        fetchUserRoles()
      }
    }, 2000) // Toutes les 2 secondes pour éviter trop de requêtes
    
    // Écouter les événements de connexion
    const handleStorageChange = () => {
      checkAuth()
      fetchUserRoles()
    }
    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      window.removeEventListener('app_links_updated', onUpd as EventListener)
      window.removeEventListener('storage', onUpd)
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])
  
  function handleLogout() {
    try {
      sessionStorage.removeItem('user_jwt')
      sessionStorage.removeItem('user_name')
      sessionStorage.removeItem('user_id')
      sessionStorage.removeItem('user_roles')
      sessionStorage.removeItem('admin_jwt')
      sessionStorage.removeItem('admin_name')
      sessionStorage.removeItem('user_avatar')
    } catch {}
    setUserName('')
    setUserRoles([])
    setUserAvatar(null)
    setUserMenuOpen(false)
    window.location.href = '/'
  }
  
  return (
    <header className="sticky top-0 z-40">
      <div className="glass">
        <div className="container min-h-16 py-2 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <Logo className="h-14 w-auto md:h-16" variant="icon" />
            <span className="font-semibold tracking-wide">Veltrona</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <NavItem to="/" label="Accueil" end />
            <NavItem to="/creations" label="Créations" />
            <NavItem to="/partenaires" label="Partenaires" />
            <NavItem to="/services" label="Services" />
            <NavItem to="/equipe" label="Équipe" />
            {isLoggedIn && <NavItem to="/support" label="Support" />}
          </nav>
          <div className="flex items-center gap-3">
            <a className="hidden sm:inline-flex btn btn-sm" href={links?.discord || "#"} target="_blank" rel="noopener noreferrer">Nous contacter</a>
            <a className="hidden sm:inline-flex btn btn-sm" href={links?.github || "#"} target="_blank" rel="noopener noreferrer"><Icon name="github" /> GitHub</a>
            {!isLoggedIn ? (
              <>
                <Link to="/login" className="btn btn-sm">Connexion</Link>
                <Link to="/register" className="btn btn-sm btn-primary">Inscription</Link>
              </>
            ) : (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(v => !v)} className="btn btn-sm flex items-center gap-2">
                  <Avatar name={userName} src={userAvatar} size={24} />
                  <span>{userName}</span>
                  <Icon name={userMenuOpen ? 'chevron-up' : 'chevron-down'} className="w-4 h-4" />
                </button>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 glass rounded-lg p-2 min-w-[180px] border border-black/10 theme-dark:border-white/15 shadow-xl z-50">
                      <div className="flex items-center gap-2 mb-2 px-2">
                        <Avatar name={userName} src={userAvatar} size={32} />
                        <div className="text-sm font-medium">{userName}</div>
                      </div>
                      <div className="border-t border-black/10 theme-dark:border-white/10 my-1"></div>
                      {isLoggedIn && (
                        <Link to="/panel" onClick={() => setUserMenuOpen(false)} className="block w-full text-left px-2 py-1 text-sm hover:bg-black/5 theme-dark:hover:bg-white/10 rounded">
                          Panel
                        </Link>
                      )}
                      {hasAdminAccess && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="block w-full text-left px-2 py-1 text-sm hover:bg-black/5 theme-dark:hover:bg-white/10 rounded">
                          Dashboard
                        </Link>
                      )}
                      <div className="border-t border-black/10 theme-dark:border-white/10 my-1"></div>
                      <button onClick={handleLogout} className="w-full text-left px-2 py-1 text-sm hover:bg-black/5 theme-dark:hover:bg-white/10 rounded">Déconnexion</button>
                    </div>
                  </>
                )}
              </div>
            )}
            <button aria-label="Basculer le thème" className="btn btn-sm" onClick={toggleDark}>
              <Icon name={isDark ? 'sun' : 'moon'} /> {isDark ? 'Clair' : 'Sombre'}
            </button>
            <button className="md:hidden btn btn-sm" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="mobile-nav">
              Menu
            </button>
          </div>
        </div>
        {/* Mobile menu overlay */}
        {open && (
          <div id="mobile-nav" className="md:hidden fixed inset-0 z-50 anim-fade-in" onClick={() => setOpen(false)}>
            <button className="absolute top-3 right-3 btn btn-sm" aria-label="Fermer le menu" onClick={() => setOpen(false)}>Fermer</button>
            <div className="absolute inset-0 backdrop-blur-md bg-white/70 theme-dark:bg-black/40"></div>
            <nav className="relative container h-full flex flex-col items-start justify-center gap-4 anim-slide-up" onClick={(e) => e.stopPropagation()}>
              <NavLink onClick={() => setOpen(false)} to="/" className="text-2xl font-semibold">Accueil</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/creations" className="text-2xl font-semibold">Créations</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/partenaires" className="text-2xl font-semibold">Partenaires</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/services" className="text-2xl font-semibold">Services</NavLink>
              <NavLink onClick={() => setOpen(false)} to="/equipe" className="text-2xl font-semibold">Équipe</NavLink>
              {isLoggedIn && <NavLink onClick={() => setOpen(false)} to="/support" className="text-2xl font-semibold">Support</NavLink>}
              {isLoggedIn && <NavLink onClick={() => setOpen(false)} to="/panel" className="text-2xl font-semibold">Panel</NavLink>}
              {hasAdminAccess && <NavLink onClick={() => setOpen(false)} to="/admin" className="text-2xl font-semibold">Dashboard</NavLink>}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

function NavItem({ to, label, end = false }: { to: string; label: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `text-sm font-medium transition-opacity ${isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`}
    >
      {label}
    </NavLink>
  )
}
