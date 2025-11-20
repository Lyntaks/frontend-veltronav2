export type RoleType =
  | 'fondateur'
  | 'co-fondateur'
  | 'directeur-projet'
  | 'developpeur'
  | 'graphiste'
  | 'monteur'
  | 'partenaires'
  | 'client'
  | 'membres'
  | 'designer'
  | 'contenu'
  | 'devops'
  | 'qa'
  | 'gestion'
  | 'finance'
  | 'support'
  | 'marketing'

export type Member = {
  id: string
  name: string
  role: string
  roleType: RoleType
  roles?: RoleType[]
  admin?: boolean
  moderator?: boolean
  avatar?: string // transparent PNG/SVG recommandé
  tags?: string[]
}

export const team: Member[] = [
  { id: 'm1', name: 'Kistorix', role: 'Ni parfait ni classique, juste quelqu’un qui avance, explore et laisse sa trace', roleType: 'fondateur', admin: true, avatar: 'https://pbs.twimg.com/profile_images/1971971955948482561/ucg_ZUGu_400x400.jpg', tags: ['créatif', 'conception'] },
  { id: 'm2', name: 'Camille Dupont', role: 'UI/UX Designer', roleType: 'designer', moderator: true, avatar: '', tags: ['design system', 'accessibilité'] },
  { id: 'm3', name: 'Noah Leroy', role: 'Développeur Front‑end', roleType: 'developpeur', avatar: '', tags: ['react', 'performance'] },
  { id: 'm4', name: 'Lina Moreau', role: 'Content & Docs', roleType: 'contenu', avatar: '', tags: ['docs', 'SEO'] },
  { id: 'm5', name: 'Ilan Robert', role: 'DevOps', roleType: 'devops', avatar: '', tags: ['CI/CD', 'cloud'] },
  { id: 'm6', name: 'Zoé Garnier', role: 'Qualité (QA)', roleType: 'qa', avatar: '', tags: ['tests', 'stabilité'] },
  { id: 'm7', name: 'Maya Bernard', role: 'Gestion de projet', roleType: 'gestion', avatar: '', tags: ['roadmap', 'organisation'] },
  { id: 'm8', name: 'Omar Lefèvre', role: 'Finance & Ops', roleType: 'finance', avatar: '', tags: ['budget', 'gestion'] },
  { id: 'm9', name: 'Yanis Colin', role: 'Support & Communauté', roleType: 'support', avatar: '', tags: ['discord', 'modération'] },
  { id: 'm10', name: 'Nina Marchand', role: 'Marketing', roleType: 'marketing', avatar: '', tags: ['stratégie', 'contenu'] },
]
