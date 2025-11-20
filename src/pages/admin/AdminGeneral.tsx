import { useState, useEffect } from 'react'
import { store } from '../../lib/store'
import { noticeIconOptions, type Links, type Maintenance } from '../../config/settings'

// Liste des pages disponibles pour la maintenance
const AVAILABLE_PAGES = [
  { path: '/', label: 'Accueil' },
  { path: '/creations', label: 'Créations' },
  { path: '/partenaires', label: 'Partenaires' },
  { path: '/studio', label: 'Studio' },
  { path: '/services', label: 'Services' },
  { path: '/equipe', label: 'Équipe' },
  { path: '/support', label: 'Support' },
  { path: '/panel', label: 'Panel' },
  { path: '/login', label: 'Connexion' },
  { path: '/register', label: 'Inscription' },
]

export default function AdminGeneral() {
  const [links, setLinks] = useState<Links>(() => {
    const l = store.getLinks()
    if (!l.github && !l.discord) {
      return { github: 'https://github.com/exemple', discord: 'https://discord.gg/exemple' }
    }
    return l
  })
  const [maintenance, setMaintenance] = useState<Maintenance>(() => store.getMaintenance())
  const [customPage, setCustomPage] = useState('')
  const [notice, setNotice] = useState(() => {
    const n = store.getNotice()
    if (!n.message && n.version === 'v1') {
      return { ...n, message: 'Bienvenue sur notre site !', version: 'v1.0' }
    }
    return n
  })

  // Réécouter les changements de maintenance depuis le store
  useEffect(() => {
    const handler = () => {
      setMaintenance(store.getMaintenance())
    }
    window.addEventListener('app_maintenance_updated', handler)
    return () => window.removeEventListener('app_maintenance_updated', handler)
  }, [])

  function togglePage(path: string) {
    const pages = maintenance.pages || []
    if (pages.includes(path)) {
      setMaintenance({ ...maintenance, pages: pages.filter(p => p !== path) })
    } else {
      setMaintenance({ ...maintenance, pages: [...pages, path] })
    }
  }

  function addCustomPage() {
    if (customPage.trim() && !maintenance.pages.includes(customPage.trim())) {
      setMaintenance({ ...maintenance, pages: [...maintenance.pages, customPage.trim()] })
      setCustomPage('')
    }
  }

  function removeCustomPage(path: string) {
    setMaintenance({ ...maintenance, pages: maintenance.pages.filter(p => p !== path) })
  }

  async function save() {
    await Promise.all([
      store.setLinks(links),
      store.setMaintenance(maintenance),
      store.setNotice(notice),
    ])
    alert('Enregistré')
  }

  // Pages personnalisées (pas dans la liste principale)
  const customPages = maintenance.pages.filter(p => !AVAILABLE_PAGES.some(ap => ap.path === p))

  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <h2 className="font-semibold">Paramètres généraux</h2>

      <div className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
        <h3 className="font-medium mb-3">Maintenance</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Mode de maintenance</label>
            <select
              value={maintenance.mode}
              onChange={e => {
                const newMode = e.target.value as 'off' | 'general' | 'pages'
                if (newMode === 'pages') {
                  // Conserver les pages existantes quand on passe en mode pages
                  setMaintenance({ mode: newMode, pages: maintenance.pages || [] })
                } else {
                  // Réinitialiser les pages pour les autres modes
                  setMaintenance({ mode: newMode, pages: [] })
                }
              }}
              className="w-full px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15"
            >
              <option value="off">Désactivé</option>
              <option value="general">Maintenance générale (tout le site)</option>
              <option value="pages">Maintenance par pages</option>
            </select>
          </div>

          {maintenance.mode === 'pages' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium">Pages en maintenance</label>
              <div className="space-y-2 max-h-60 overflow-y-auto border border-black/10 theme-dark:border-white/15 rounded-md p-3">
                {AVAILABLE_PAGES.map(page => (
                  <label key={page.path} className="flex items-center gap-2 cursor-pointer hover:bg-black/5 theme-dark:hover:bg-white/5 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={maintenance.pages.includes(page.path)}
                      onChange={() => togglePage(page.path)}
                      className="rounded"
                    />
                    <span className="text-sm">{page.label} <span className="opacity-60">({page.path})</span></span>
                  </label>
                ))}
              </div>

              {customPages.length > 0 && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Pages personnalisées</label>
                  <div className="space-y-1">
                    {customPages.map(path => (
                      <div key={path} className="flex items-center justify-between bg-black/5 theme-dark:bg-white/5 p-2 rounded">
                        <span className="text-sm">{path}</span>
                        <button
                          onClick={() => removeCustomPage(path)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customPage}
                  onChange={e => setCustomPage(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && addCustomPage()}
                  placeholder="Ajouter une page (ex: /ma-page)"
                  className="flex-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15 text-sm"
                />
                <button
                  onClick={addCustomPage}
                  className="btn btn-sm"
                  disabled={!customPage.trim() || maintenance.pages.includes(customPage.trim())}
                >
                  Ajouter
                </button>
              </div>

              {maintenance.pages.length === 0 && (
                <p className="text-sm opacity-70">Aucune page sélectionnée. Sélectionnez au moins une page pour activer la maintenance par pages.</p>
              )}
            </div>
          )}

          {maintenance.mode === 'general' && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-md p-3">
              <p className="text-sm text-yellow-700 theme-dark:text-yellow-300">
                ⚠️ La maintenance générale bloque l'accès à tout le site (sauf les pages d'administration).
              </p>
              <p className="text-xs text-yellow-600 theme-dark:text-yellow-400 mt-1">
                ℹ️ Les rôles suivants sont exemptés de la maintenance : Fondateur, Co-fondateur, Développeur, Graphiste
              </p>
            </div>
          )}

          {maintenance.mode === 'pages' && maintenance.pages.length > 0 && (
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-md p-3">
              <p className="text-sm text-blue-700 theme-dark:text-blue-300">
                ℹ️ Les pages suivantes seront en maintenance : {maintenance.pages.join(', ')}
              </p>
              <p className="text-xs text-blue-600 theme-dark:text-blue-400 mt-1">
                ℹ️ Les rôles suivants sont exemptés de la maintenance : Fondateur, Co-fondateur, Développeur, Graphiste
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
        <h3 className="font-medium mb-3">Notice</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs opacity-70">Version de la notice</span>
            <input value={notice.version} onChange={e => setNotice({ ...notice, version: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Message de notice</span>
            <input value={notice.message} onChange={e => setNotice({ ...notice, message: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Icône (Light)</span>
            <select value={notice.iconLight ?? 'info'} onChange={e => setNotice({ ...notice, iconLight: e.target.value || undefined })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15">
              {noticeIconOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Icône (Dark)</span>
            <select value={notice.iconDark ?? 'info'} onChange={e => setNotice({ ...notice, iconDark: e.target.value || undefined })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15">
              {noticeIconOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
        <h3 className="font-medium mb-3">Liens</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs opacity-70">Lien GitHub</span>
            <input value={links.github} onChange={e => setLinks({ ...links, github: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70">Lien Discord</span>
            <input value={links.discord} onChange={e => setLinks({ ...links, discord: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="btn btn-primary" onClick={save}>Enregistrer</button>
      </div>
    </section>
  )
}
