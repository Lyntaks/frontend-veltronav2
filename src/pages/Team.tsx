import { useState, useEffect, useRef } from 'react'
import { store } from '../lib/store'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'

type TeamMember = {
  id: number
  name: string
  email: string
  username: string
  roles: string[]
  avatar?: string
}

// Ordre des rôles (du plus haut au plus bas)
const ROLE_ORDER: Record<string, number> = {
  'fondateur': 1,
  'co-fondateur': 2,
  'directeur-projet': 3,
  'developpeur': 4,
  'graphiste': 5,
  'monteur': 6,
  'partenaires': 7,
  'client': 8,
  'membres': 9
}

// Tous les rôles disponibles pour le filtre
const ALL_ROLES = ['fondateur', 'co-fondateur', 'directeur-projet', 'developpeur', 'graphiste', 'monteur', 'partenaires', 'client', 'membres']

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [filteredMembers, setFilteredMembers] = useState<TeamMember[]>([])
  const [selectedRole, setSelectedRole] = useState<string>('tous')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMembers()
  }, [])

  useEffect(() => {
    // Filtrer les membres selon le rôle sélectionné
    let filtered = members

    if (selectedRole !== 'tous') {
      filtered = members.filter(m =>
        m.roles && Array.isArray(m.roles) && m.roles.includes(selectedRole)
      )
    }

    // Trier par ordre de rôle (du plus haut au plus bas)
    // Prendre le rôle le plus bas dans l'ordre pour chaque membre
    filtered.sort((a, b) => {
      const rolesA = (a.roles || []).map((r: string) => ROLE_ORDER[r] || 999)
      const rolesB = (b.roles || []).map((r: string) => ROLE_ORDER[r] || 999)
      const minA = rolesA.length > 0 ? Math.min(...rolesA) : 999
      const minB = rolesB.length > 0 ? Math.min(...rolesB) : 999
      return minA - minB
    })

    setFilteredMembers(filtered)
  }, [members, selectedRole])

  async function loadMembers() {
    try {
      // Récupérer tous les utilisateurs depuis l'API (route publique)
      const res = await fetch(store.apiUrl('/users'))
      if (res.ok) {
        const data = await res.json()
        // Afficher tous les utilisateurs qui ont au moins un rôle
        const allMembers = (Array.isArray(data) ? data : []).filter((m: TeamMember) => {
          return m.roles && Array.isArray(m.roles) && m.roles.length > 0
        })
        setMembers(allMembers)
      }
    } catch (err) {
      console.error('Erreur chargement équipe:', err)
    } finally {
      setLoading(false)
    }
  }

  function getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      'fondateur': 'Fondateur',
      'co-fondateur': 'Co-fondateur',
      'directeur-projet': 'Directeur de projet',
      'developpeur': 'Développeur',
      'graphiste': 'Graphiste',
      'monteur': 'Monteur',
      'partenaires': 'Partenaire',
      'client': 'Client',
      'membres': 'Membre'
    }
    return labels[role] || role
  }



  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm opacity-70">Chargement de l'équipe...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold">Équipe</h1>

        {/* Filtre par rôle - Dropdown personnalisé */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium opacity-80">Filtrer par rôle:</label>
          <RoleDropdown
            value={selectedRole}
            onChange={setSelectedRole}
            options={[
              { value: 'tous', label: 'Tous les rôles' },
              ...ALL_ROLES.map(role => ({ value: role, label: getRoleLabel(role) }))
            ]}
          />
        </div>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="text-center py-12 glass rounded-xl border border-black/10 theme-dark:border-white/15">
          <p className="opacity-70">Aucun membre trouvé pour cette catégorie.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
          {filteredMembers.map(member => (
            <article key={member.id} className="card rounded-xl p-6 w-full h-full flex flex-col sm:flex-row sm:items-start gap-5 overflow-hidden transition-transform hover:-translate-y-0.5 hover:shadow-xl">
              <Avatar name={member.name} src={member.avatar} size={80} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="font-semibold">{member.name}</h3>
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {member.roles && Array.isArray(member.roles) && member.roles
                    .map((role, idx) => (
                      <RoleBadge key={idx} role={role} />
                    ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function RoleDropdown({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  const selectedOption = options.find(opt => opt.value === value) || options[0]

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="glass px-4 py-2.5 pr-10 rounded-xl border border-black/10 theme-dark:border-white/15 text-sm font-medium cursor-pointer transition-all hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#8c82fc]/50 focus:border-[#8c82fc]/30 bg-white/50 theme-dark:bg-black/30 backdrop-blur-sm flex items-center gap-2 min-w-[180px] justify-between"
      >
        <span>{selectedOption.label}</span>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} className="w-4 h-4 flex-shrink-0" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 z-50 glass rounded-xl border border-black/10 theme-dark:border-white/15 shadow-xl overflow-hidden min-w-[180px] max-h-[300px] overflow-y-auto">
            {options.map(option => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${value === option.value
                    ? 'bg-[#8c82fc]/20 theme-dark:bg-[#8c82fc]/30 text-[#8c82fc] theme-dark:text-[#a99dfc] font-medium'
                    : 'hover:bg-black/5 theme-dark:hover:bg-white/10'
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function RoleBadge({ role }: { role: string }) {
  const labels: Record<string, string> = {
    'fondateur': 'Fondateur',
    'co-fondateur': 'Co-fondateur',
    'directeur-projet': 'Directeur de projet',
    'developpeur': 'Développeur',
    'graphiste': 'Graphiste',
    'monteur': 'Monteur',
    'partenaires': 'Partenaire',
    'client': 'Client',
    'membres': 'Membre'
  }

  const icons: Record<string, string> = {
    'fondateur': 'star',
    'co-fondateur': 'star',
    'directeur-projet': 'briefcase',
    'developpeur': 'code',
    'graphiste': 'brush',
    'monteur': 'video',
    'partenaires': 'handshake',
    'client': 'user',
    'membres': 'users'
  }

  const label = labels[role] || role
  const icon = icons[role] || 'user'

  return (
    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border border-black/10 theme-dark:border-white/15 bg-white/20 theme-dark:bg-white/5">
      <Icon name={icon as any} className="w-3 h-3" /> {label}
    </span>
  )
}
