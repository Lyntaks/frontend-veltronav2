export type Links = { github: string; discord: string }
export type Notice = { version: string; message: string; iconLight?: string; iconDark?: string }
export type Maintenance = { mode: 'off' | 'general' | 'pages'; pages: string[] }

export const defaultLinks: Links = {
  github: 'https://github.com/veltrona',
  discord: 'https://dsc.gg/veltrona',
}

export const defaultMaintenance: Maintenance = { mode: 'off', pages: [] }
export const defaultNotice: Notice = {
  version: 'v1',
  message: 'Nouvelle identité, nouvelles créations. Découvrez nos dernières réalisations.',
  iconLight: 'star',
  iconDark: 'star',
}

// Liste d'icônes autorisées pour la notice (doit correspondre aux noms supportés par <Icon />)
export const noticeIconOptions = [
  'info',
  'star',
  'megaphone',
  'check',
  'wrench',
  'book',
  'headset',
] as const
export type NoticeIcon = typeof noticeIconOptions[number]

