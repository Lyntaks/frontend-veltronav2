import { useEffect, useState, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from './Icon'
import { store } from '../lib/store'

// Rôles exemptés de la maintenance
const MAINTENANCE_EXEMPT_ROLES = ['fondateur', 'co-fondateur', 'developpeur', 'graphiste']

// Helper function to get user roles from sessionStorage
function getUserRoles(): string[] {
  try {
    const roles = sessionStorage.getItem('user_roles')
    if (!roles) return []
    const parsed = JSON.parse(roles)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Helper function to get auth token
function getAuthToken(): string | null {
  try {
    // Try to get token from sessionStorage (could be user_jwt or admin_jwt)
    return sessionStorage.getItem('user_jwt') || sessionStorage.getItem('admin_jwt') || null
  } catch {
    return null
  }
}

// Check if user has exempted role
function hasExemptRole(): boolean {
  const userRoles = getUserRoles()
  return userRoles.some(role => MAINTENANCE_EXEMPT_ROLES.includes(role))
}

export default function BanGate() {
  const location = useLocation()
  const [state, setState] = useState<'idle'|'loading'|'banned'|'maintenance'|'ok'>('idle')
  const [reason, setReason] = useState<string>('')
  
  // Generate particles once
  const particles = useMemo(() => 
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      size: Math.random() * 4 + 2,
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
    }))
  , [])

  useEffect(() => {
    let mounted = true
    const run = async () => {
      try {
        setState('loading')
        const isAdminRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
        
        // Check if user has exempted role - if yes, skip maintenance check
        if (hasExemptRole()) {
          setState('ok')
          return
        }
        
        // Get auth token to send to backend
        const token = getAuthToken()
        const headers: HeadersInit = {}
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }
        
        const res = await fetch(store.apiUrl('/settings'), { 
          credentials: 'include',
          headers 
        })
        if (!mounted) return
        if (res.status === 403) {
          try {
            const ct = String(res.headers.get('content-type')||'')
            if (ct.includes('application/json')) { const j = await res.json(); if (j && j.reason) setReason(String(j.reason)) }
            else { const t = await res.text(); const m = t.match(/Raison:\s*([^<]+)/i); if (m && m[1]) setReason(m[1].trim()) }
          } catch {}
          setState('banned'); return
        }
        if (res.status === 503) { setState('maintenance'); return }
        const data = await res.json().catch(() => null)
        if (data && data.maintenance && !isAdminRoute) {
          // Check if current page is in maintenance
          const maintenance = data.maintenance
          let isInMaintenance = false
          
          // Handle both old boolean and new JSON format
          if (typeof maintenance === 'boolean') {
            isInMaintenance = maintenance
          } else if (maintenance && typeof maintenance === 'object') {
            if (maintenance.mode === 'general') {
              isInMaintenance = true
            } else if (maintenance.mode === 'pages') {
              const normalizedPath = location.pathname.replace(/\/$/, '') || '/'
              isInMaintenance = Array.isArray(maintenance.pages) && maintenance.pages.some((page: string) => {
                const normalizedPage = page.replace(/\/$/, '') || '/'
                return normalizedPath === normalizedPage || normalizedPath.startsWith(normalizedPage + '/')
              })
            }
          }
          
          if (isInMaintenance) {
            setState('maintenance'); return
          }
        }
        setState('ok')
      } catch {
        // En cas d'erreur réseau, ne bloque pas la page
        if (mounted) setState('ok')
      }
    }
    run()
    return () => { mounted = false }
  }, [location.pathname])

  if (state === 'banned') {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center" style={{background:'linear-gradient(180deg,#1a1824,#0e0d14)'}}>
        <div className="glass rounded-xl p-8 max-w-xl mx-auto text-center">
          <h1 className="text-2xl font-semibold mb-2">Accès refusé</h1>
          <p className="opacity-80">Votre IP est bannie. {reason ? (<><br/><span className="text-sm">Raison: {reason}</span></>) : null}</p>
        </div>
      </div>
    )
  }

  if (state === 'maintenance') {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden" style={{
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        position: 'relative'
      }}>
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute rounded-full opacity-20 maintenance-particle"
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                left: `${p.left}%`,
                top: `${p.top}%`,
                background: '#8b7cf6',
                animation: `maintenance-float ${p.duration}s infinite ease-in-out`,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Main content */}
        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass rounded-3xl p-10 sm:p-12 md:p-16 shadow-2xl border border-white/10 backdrop-blur-xl"
               style={{
                 background: 'linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
                 boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
               }}>
            {/* Animated icon container */}
            <div className="relative mb-8">
              <div className="mx-auto w-24 h-24 rounded-full grid place-items-center relative"
                   style={{
                     background: 'linear-gradient(135deg, rgba(139, 124, 246, 0.2) 0%, rgba(139, 124, 246, 0.1) 100%)',
                     boxShadow: '0 0 40px rgba(139, 124, 246, 0.3), inset 0 0 20px rgba(139, 124, 246, 0.1)'
                   }}>
                {/* Pulsing ring */}
                <div className="absolute inset-0 rounded-full maintenance-pulse-ring" />
                {/* Icon */}
                <div className="relative z-10 transform transition-transform duration-300 hover:scale-110">
                  <div style={{ filter: 'drop-shadow(0 0 10px rgba(139, 124, 246, 0.6))' }}>
                    <Icon name="wrench" className="w-12 h-12 text-white maintenance-icon-rotate" />
                  </div>
                </div>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent maintenance-fade-up"
                style={{
                  textShadow: '0 2px 20px rgba(139, 124, 246, 0.3)',
                }}>
              En maintenance
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl md:text-2xl text-white/80 mb-8 max-w-md mx-auto leading-relaxed maintenance-fade-up-delay-1">
              Le site est momentanément indisponible.
              <br />
              <span className="text-sm sm:text-base text-white/60 mt-2 block">
                Nous travaillons dur pour améliorer votre expérience.
              </span>
            </p>

            {/* Decorative line */}
            <div className="w-24 h-1 mx-auto mb-8 rounded-full bg-gradient-to-r from-transparent via-purple-400 to-transparent maintenance-fade-up-delay-2" />

            {/* Info badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm text-white/70 maintenance-fade-up-delay-3">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span>Retour prévu très bientôt</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 'idle' et 'loading' ne bloquent pas, l'App gère déjà un overlay de chargement
  return null
}
