import { useState, useEffect } from 'react'
import { store } from '../../lib/store'
import Modal from '../../components/Modal'

type User = { id: number; username: string; email: string; name: string; roles: string[] }

const ALL_ROLES = ['fondateur', 'co-fondateur', 'directeur-projet', 'developpeur', 'graphiste', 'monteur', 'partenaires', 'client', 'membres']

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showEdit, setShowEdit] = useState(false)

  useEffect(() => {
    loadUsers()
  }, [])

  function adminHeaders(): Record<string, string> {
    let token = ''
    try { token = sessionStorage.getItem('admin_jwt') || '' } catch { }
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  async function loadUsers() {
    setLoading(true)
    try {
      const res = await fetch(store.apiUrl('/users/admin'), { headers: adminHeaders() })
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch { }
    setLoading(false)
  }

  async function updateRoles(userId: number, roles: string[]) {
    try {
      const res = await fetch(store.apiUrl(`/users/${userId}/roles`), {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({ roles })
      })
      if (res.ok) {
        await loadUsers()
        setShowEdit(false)
        setSelectedUser(null)
      }
    } catch { }
  }

  async function deleteUser(userId: number) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return
    try {
      const res = await fetch(store.apiUrl(`/users/${userId}`), {
        method: 'DELETE',
        headers: adminHeaders()
      })
      if (res.ok) {
        await loadUsers()
      }
    } catch { }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Gestion des utilisateurs</h1>
      </div>

      {loading ? (
        <div className="text-center py-8">Chargement...</div>
      ) : (
        <div className="glass rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/5 theme-dark:bg-white/10">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">Nom</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Username</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Rôles</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-t border-black/10 theme-dark:border-white/15">
                  <td className="px-4 py-3">{user.name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{user.username}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map(role => (
                        <span key={role} className="px-2 py-1 text-xs rounded bg-blue-500/20">{role}</span>
                      ))}
                      {user.roles.length === 0 && <span className="text-xs opacity-50">Aucun rôle</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => { setSelectedUser(user); setShowEdit(true) }} className="btn btn-sm">Modifier</button>
                      <button onClick={() => deleteUser(user.id)} className="btn btn-sm bg-red-500/20 hover:bg-red-500/30">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showEdit && selectedUser && (
        <EditRolesModal
          user={selectedUser}
          onClose={() => { setShowEdit(false); setSelectedUser(null) }}
          onSave={(roles) => updateRoles(selectedUser.id, roles)}
        />
      )}
    </div>
  )
}

function EditRolesModal({ user, onClose, onSave }: { user: User; onClose: () => void; onSave: (roles: string[]) => void }) {
  const [selectedRoles, setSelectedRoles] = useState<string[]>(user.roles || [])

  function toggleRole(role: string) {
    setSelectedRoles(prev =>
      prev.includes(role)
        ? prev.filter(r => r !== role)
        : [...prev, role]
    )
  }

  return (
    <Modal open={true} title={`Modifier les rôles de ${user.name}`} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Sélectionnez les rôles :</label>
          <div className="space-y-2">
            {ALL_ROLES.map(role => (
              <label key={role} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-black/5 theme-dark:hover:bg-white/10">
                <input
                  type="checkbox"
                  checked={selectedRoles.includes(role)}
                  onChange={() => toggleRole(role)}
                  className="w-4 h-4"
                />
                <span className="text-sm capitalize">{role.replace('-', ' ')}</span>
              </label>
            ))}
          </div>
        </div>

        {selectedRoles.length > 0 && (
          <div className="p-3 rounded bg-blue-500/10">
            <p className="text-sm font-medium mb-1">Rôles sélectionnés :</p>
            <div className="flex flex-wrap gap-1">
              {selectedRoles.map(role => (
                <span key={role} className="px-2 py-1 text-xs rounded bg-blue-500/20">{role}</span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={onClose} className="btn flex-1">Annuler</button>
          <button onClick={() => onSave(selectedRoles)} className="btn btn-primary flex-1">Enregistrer</button>
        </div>
      </div>
    </Modal>
  )
}

