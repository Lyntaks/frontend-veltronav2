import { Outlet, useLocation } from 'react-router-dom'
import { useMemo } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { ThemeProvider } from './theme/ThemeProvider'
import LoadingOverlay from './components/LoadingOverlay'
import { store } from './lib/store'
import Icon from './components/Icon'
import { useTheme } from './theme/ThemeProvider'
import { noticeIconOptions } from './config/settings'
import MetaSync from './components/MetaSync'
import BanGate from './components/BanGate'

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

// Check if user has exempted role
function hasExemptRole(): boolean {
  const userRoles = getUserRoles()
  return userRoles.some(role => MAINTENANCE_EXEMPT_ROLES.includes(role))
}

function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const maintenance = store.getMaintenance()
  
  // Check if user has exempted role - if yes, skip maintenance
  const userHasExemptRole = hasExemptRole()
  
  const isInMaintenance = !isAdminRoute && !userHasExemptRole && (
    maintenance.mode === 'general' || 
    (maintenance.mode === 'pages' && store.isPageInMaintenance(location.pathname))
  )
  
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col">
        <MetaSync />
        <LoadingOverlay />
        <BanGate />
        {isInMaintenance ? (
          <div className="flex-1 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20 relative overflow-hidden"
               style={{
                 background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
               }}>
            {/* Animated background particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {useMemo(() => 
                Array.from({ length: 15 }, (_, i) => ({
                  id: i,
                  size: Math.random() * 4 + 2,
                  left: Math.random() * 100,
                  top: Math.random() * 100,
                  duration: Math.random() * 10 + 10,
                  delay: Math.random() * 5,
                }))
              , []).map((p) => (
                <div
                  key={p.id}
                  className="absolute rounded-full opacity-20"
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
            <div className="relative z-10 max-w-2xl mx-auto text-center w-full">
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
                      <div className="maintenance-icon-rotate" style={{ filter: 'drop-shadow(0 0 10px rgba(139, 124, 246, 0.6))' }}>
                        <Icon name="wrench" className="w-12 h-12 text-white" />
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
                <p className="text-lg sm:text-xl md:text-2xl text-white/80 mb-6 max-w-md mx-auto leading-relaxed maintenance-fade-up-delay-1">
                  {maintenance.mode === 'general' 
                    ? 'Le site est momentanément indisponible.'
                    : 'Cette page est momentanément indisponible.'}
                  <br />
                  <span className="text-sm sm:text-base text-white/60 mt-2 block">
                    Nous travaillons dur pour améliorer votre expérience.
                  </span>
                </p>

                {/* Decorative line */}
                <div className="w-24 h-1 mx-auto mb-8 rounded-full bg-gradient-to-r from-transparent via-purple-400 to-transparent maintenance-fade-up-delay-2" />

                {/* Discord button */}
                {store.getLinks().discord && (
                  <a 
                    href={store.getLinks().discord} 
                    className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl maintenance-fade-up-delay-3"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                    </svg>
                    Rejoindre Discord
                  </a>
                )}

                {/* Info badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm text-white/70 mt-6 maintenance-fade-up-delay-3">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span>Retour prévu très bientôt</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <Navbar />
            <NoticeGate />
            <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <Outlet />
            </main>
            <Footer />
          </>
        )}
      </div>
    </ThemeProvider>
  )
}

export default App

function NoticeGate() {
  const { isDark } = useTheme()
  const n = store.getNotice()
  // sanitize icon names
  const iconLight = (n.iconLight && noticeIconOptions.includes(n.iconLight as any) ? n.iconLight : 'info') as any
  const iconDark = (n.iconDark && noticeIconOptions.includes(n.iconDark as any) ? n.iconDark : 'info') as any
  let seen = ''
  try { seen = localStorage.getItem('notice_seen') ?? '' } catch {}
  const show = n?.version && n.version !== seen
  const dismiss = () => { try { localStorage.setItem('notice_seen', n.version) } catch {} ; const el = document.getElementById('notice'); if (el) el.style.display = 'none' }
  if (!show) return null
  return (
    <div id="notice" className="container mx-auto px-4 sm:px-6 lg:px-8 mt-4">
      <div className="glass rounded-xl p-4 flex items-start gap-3 anim-slide-up">
        <Icon name={isDark ? iconDark : iconLight} className="w-5 h-5" />
        <div className="flex-1">
          <p className="text-sm">{n.message || 'Information'}</p>
        </div>
        <button className="btn btn-sm" onClick={dismiss}>Ok</button>
      </div>
    </div>
  )
}
