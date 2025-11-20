import { defaultLinks, defaultMaintenance, defaultNotice, type Links, type Notice, type Maintenance } from '../config/settings'
import type { Trusted } from '../data/trusted'
import type { Project } from '../data/projects'
import type { Member } from '../data/team'


// API base: configurable via Vite env (VITE_API_BASE)
const RAW_BASE = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE) || 'http://localhost:4000'
const API_BASE = String(RAW_BASE || 'http://localhost:4000').replace(/\/$/, '')
const API = `${API_BASE}/api/v1`
console.log('API Base URL:', API_BASE, '→ Full API:', API) // Debug
const cache = {
  links: defaultLinks,
  maintenance: defaultMaintenance as Maintenance,
  notice: defaultNotice,
  team: [] as Member[],
  partners: [] as { id: string; name: string; url?: string; logo?: string }[],
  projects: [] as Project[],
  trust: [] as Trusted[],
}

let ready = false

function emit(name: string) { try { window.dispatchEvent(new CustomEvent(name)) } catch { } }
function adminHeaders(): Record<string, string> {
  let token = ''
  try { token = sessionStorage.getItem('admin_jwt') || '' } catch { }
  const h: Record<string, string> = {}
  if (token) h['Authorization'] = `Bearer ${token}`
  return h
}
function jsonHeaders(): Record<string, string> {
  return { 'Content-Type': 'application/json', ...adminHeaders() }
}

async function loadAll() {
  try {
    // Get auth token to send with requests
    let token = ''
    try {
      token = sessionStorage.getItem('user_jwt') || sessionStorage.getItem('admin_jwt') || ''
    } catch { }
    const headers: HeadersInit = {}
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const [settings, team, partners, projects, trust] = await Promise.all([
      fetch(`${API}/settings`, { headers }).then(r => r.json()),
      fetch(`${API}/team`).then(r => r.json()),
      fetch(`${API}/partners`).then(r => r.json()),
      fetch(`${API}/projects`).then(r => r.json()),
      fetch(`${API}/trust`).then(r => r.json()),
    ])
    cache.links = (settings && settings.links) ? settings.links as Links : defaultLinks
    // Handle maintenance - support both old boolean and new JSON format
    if (settings && settings.maintenance !== undefined) {
      if (typeof settings.maintenance === 'boolean') {
        // Legacy boolean format - convert to new format
        cache.maintenance = settings.maintenance
          ? { mode: 'general', pages: [] }
          : { mode: 'off', pages: [] }
      } else if (settings.maintenance && typeof settings.maintenance === 'object') {
        // New JSON format
        const maint = settings.maintenance as any
        cache.maintenance = {
          mode: (maint.mode && ['off', 'general', 'pages'].includes(maint.mode)) ? maint.mode : 'off',
          pages: Array.isArray(maint.pages) ? maint.pages : []
        }
      } else {
        cache.maintenance = defaultMaintenance
      }
    } else {
      cache.maintenance = defaultMaintenance
    }
    cache.notice = (settings && settings.notice) ? settings.notice as Notice : defaultNotice
    cache.team = (Array.isArray(team) ? team : []).map((m: any) => ({ ...m, role: typeof m?.role === 'number' ? '' : String(m?.role ?? ''), admin: !!m?.admin, moderator: !!m?.moderator }))
    cache.partners = Array.isArray(partners) ? partners : []
    cache.projects = Array.isArray(projects) ? projects : []
    cache.trust = Array.isArray(trust) ? trust : []
    emit('app_links_updated'); emit('app_team_updated'); emit('app_partners_updated'); emit('app_projects_updated'); emit('app_trust_updated'); emit('app_notice_updated'); emit('app_maintenance_updated')
  } catch {
    // ignore errors
  } finally { ready = true; emit('app_ready') }
}
void loadAll()

export const store = {
  apiUrl(path: string): string {
    const p = path.startsWith('/') ? path : `/${path}`
    return `${API}${p}`
  },
  isReady(): boolean { return ready },
  // Admin login to backend (username/password)
  async adminLoginWithPassword(username: string, password: string) {
    const res = await fetch(`${API}/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) })
    if (!res.ok) throw new Error('invalid_credentials')
    const data = await res.json()
    console.log('Réponse login admin:', data) // Debug
    try {
      sessionStorage.setItem('admin_jwt', data.token)
      sessionStorage.setItem('admin_name', data?.user?.name || 'Admin')
      // Stocker aussi les rôles pour que la Navbar puisse les utiliser
      if (data?.user?.roles && Array.isArray(data.user.roles)) {
        const rolesStr = JSON.stringify(data.user.roles)
        sessionStorage.setItem('user_roles', rolesStr)
        console.log('Rôles stockés:', data.user.roles) // Debug
      } else {
        console.warn('Aucun rôle dans la réponse:', data) // Debug
        // Essayer de récupérer les rôles depuis /admin/me
        try {
          const meRes = await fetch(`${API}/admin/me`, {
            headers: { 'Authorization': `Bearer ${data.token}` }
          })
          if (meRes.ok) {
            const meData = await meRes.json()
            if (meData?.roles && Array.isArray(meData.roles)) {
              sessionStorage.setItem('user_roles', JSON.stringify(meData.roles))
              console.log('Rôles récupérés depuis /admin/me:', meData.roles) // Debug
            }
          }
        } catch (err) {
          console.error('Erreur récupération rôles:', err)
        }
      }
    } catch (err) {
      console.error('Erreur stockage session:', err)
    }
    return true
  },
  async fetchCurrentUser() {
    try {
      const res = await fetch(`${API}/admin/me`, { headers: adminHeaders() })
      if (!res.ok) return null
      const u = await res.json()
      try {
        sessionStorage.setItem('admin_name', u?.name || 'Admin')
        if (u?.roles) {
          sessionStorage.setItem('user_roles', JSON.stringify(u.roles))
        }
      } catch { }
      return u
    } catch { return null }
  },

  // Settings
  getLinks(): Links { return cache.links },
  async setLinks(v: Links) { cache.links = v; emit('app_links_updated'); await fetch(`${API}/settings`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify({ links: v }) }) },
  getMaintenance(): Maintenance { return cache.maintenance },
  async setMaintenance(v: Maintenance) { cache.maintenance = v; emit('app_maintenance_updated'); await fetch(`${API}/settings`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify({ maintenance: v }) }) },
  isPageInMaintenance(pathname: string): boolean {
    if (cache.maintenance.mode === 'off') return false
    if (cache.maintenance.mode === 'general') return true
    if (cache.maintenance.mode === 'pages') {
      // Check if the current path matches any page in maintenance
      const normalizedPath = pathname.replace(/\/$/, '') || '/'
      return cache.maintenance.pages.some(page => {
        const normalizedPage = page.replace(/\/$/, '') || '/'
        return normalizedPath === normalizedPage || normalizedPath.startsWith(normalizedPage + '/')
      })
    }
    return false
  },
  getNotice(): Notice { return cache.notice },
  async setNotice(v: Notice) { cache.notice = v; emit('app_notice_updated'); await fetch(`${API}/settings`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify({ notice: v }) }) },

  // Data lists
  getTeam(): Member[] { return cache.team },
  async setTeam(v: Member[]) { cache.team = v; emit('app_team_updated'); await fetch(`${API}/team`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify(v) }) },

  getPartners() { return cache.partners },
  async setPartners(v: typeof cache.partners) { cache.partners = v; emit('app_partners_updated'); await fetch(`${API}/partners`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify(v) }) },

  getTrust(): Trusted[] { return cache.trust },
  async setTrust(v: Trusted[]) { cache.trust = v; emit('app_trust_updated'); await fetch(`${API}/trust`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify(v) }) },

  getProjects(): Project[] { return cache.projects },
  async setProjects(v: Project[]) { cache.projects = v; emit('app_projects_updated'); await fetch(`${API}/projects`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify(v) }) },

  // Helper methods
  adminHeaders,
}

export type Ban = { ip: string; reason: string; createdAt: number }
export const bansApi = {
  async get(): Promise<Ban[]> {
    const res = await fetch(`${API}/bans`, { headers: adminHeaders() })
    if (!res.ok) return []
    return res.json()
  },
  async set(v: Ban[]) {
    await fetch(`${API}/bans`, { method: 'PUT', headers: jsonHeaders(), body: JSON.stringify(v) })
  }
}

// Shared IP validator (mirrors backend)
export function isValidIP(ip: string): boolean {
  if (!ip || typeof ip !== 'string') return false
  const ipv4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/
  const ipv6 = /^((?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(?=(?:.*::)(?!.*::))(?:(?:[0-9a-fA-F]{1,4}:){1,7}|:):(?:[0-9a-fA-F]{1,4}){0,7})$/
  return ipv4.test(ip) || ipv6.test(ip)
}
