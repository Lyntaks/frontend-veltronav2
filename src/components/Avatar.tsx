import { useState, useEffect } from 'react'
import { store } from '../lib/store'

export default function Avatar({ name, src, size = 32, clickable = true }: { name: string; src?: string | null; size?: number; clickable?: boolean }) {
  const [imageError, setImageError] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  
  // Réinitialiser imageError quand src change
  useEffect(() => {
    setImageError(false)
  }, [src])
  
  // Construire l'URL complète de l'avatar
  let avatarUrl: string | null = null
  if (src && !imageError) {
    if (src.startsWith('http://') || src.startsWith('https://')) {
      avatarUrl = src
    } else {
      // Nettoyer le chemin pour enlever /backend si présent
      let cleanPath = src
      if (cleanPath.startsWith('/backend/uploads/')) {
        cleanPath = cleanPath.replace('/backend', '')
      } else if (cleanPath.startsWith('backend/uploads/')) {
        cleanPath = '/' + cleanPath.replace('backend/', '')
      }
      
      // Pour /uploads/avatars/..., utiliser l'API directement
      if (cleanPath.startsWith('/uploads/avatars/')) {
        const filename = cleanPath.replace('/uploads/avatars/', '')
        avatarUrl = store.apiUrl(`/users/avatar-image/${filename}`)
      } else if (cleanPath.startsWith('/uploads/')) {
        const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000'
        const cleanBase = String(API_BASE).replace(/\/$/, '')
        avatarUrl = `${cleanBase}${cleanPath}`
      } else {
        avatarUrl = store.apiUrl(cleanPath).replace('/api/v1', '')
      }
    }
  }
  
  // Générer les initiales si pas d'avatar ou si l'image a échoué
  const raw = name.split(' ').filter(Boolean).map(n => n[0] || '').join('').slice(0, 2).toUpperCase()
  const initials = raw.replace(/[0-9]/g, '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '') || 'U'
  
  const avatarElement = avatarUrl && !imageError ? (
    <img 
      key={src}
      src={avatarUrl}
      alt={name} 
      className={`rounded-full object-cover ring-1 ring-black/10 theme-dark:ring-white/15 flex-shrink-0 ${clickable ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
      style={{ width: size, height: size }}
      loading="eager"
      referrerPolicy="no-referrer"
      onClick={clickable ? () => setIsOpen(true) : undefined}
      onError={(e) => {
        const target = e.target as HTMLImageElement
        console.error('[Avatar] ❌ Erreur chargement image')
        console.error('[Avatar] URL tentée:', avatarUrl)
        console.error('[Avatar] URL actuelle dans img:', target?.src)
        console.error('[Avatar] Natural width:', target?.naturalWidth)
        console.error('[Avatar] Natural height:', target?.naturalHeight)
        setImageError(true)
      }}
      onLoad={(e) => {
        const target = e.target as HTMLImageElement
        console.log('[Avatar] ✅ Image chargée avec succès!')
        console.log('[Avatar] URL:', avatarUrl)
        console.log('[Avatar] Dimensions:', target?.naturalWidth, 'x', target?.naturalHeight)
        setImageError(false)
      }}
    />
  ) : (
    <div 
      className={`rounded-full grid place-items-center text-xs font-semibold flex-shrink-0 ${clickable && avatarUrl ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
      style={{ 
        width: size, 
        height: size,
        background: 'radial-gradient(120% 120% at 10% 0%, rgba(140,130,252,0.35), rgba(255,122,24,0.25))' 
      }}
      onClick={clickable && avatarUrl ? () => setIsOpen(true) : undefined}
      aria-hidden
    >
      {initials}
    </div>
  )
  
  if (!clickable || !avatarUrl) {
    return avatarElement
  }
  
  return (
    <>
      {avatarElement}
      {isOpen && avatarUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 btn btn-sm bg-white/10 hover:bg-white/20 text-white border-white/20"
              aria-label="Fermer"
            >
              ✕
            </button>
            <img
              src={avatarUrl}
              alt={`Avatar de ${name}`}
              className="w-full h-full object-contain rounded-lg shadow-2xl"
              style={{ maxHeight: '90vh' }}
            />
            <div className="mt-4 text-center text-white">
              <p className="text-lg font-semibold">{name}</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
