export type Branding = {
  // Full wordmark logos
  logoLight?: string
  logoDark?: string
  // Compact icons (square)
  iconLight?: string
  iconDark?: string
  // Alt text
  alt?: string
  // Optional public slogan/tagline
  slogan?: string
}

// Configure here the assets you want to display in Light/Dark.
// Using files from the public folder so they are served as-is.
export const branding: Branding = {
  // Light: black PNG, Dark: complete PNG (comme demandé)
  logoLight: '/images/veltrona-lgo-black-no-bg.png',
  logoDark: '/images/veltrona-lgo-cmplt-no-bg.png',
  // Navbar/icon: black in light mode, white in dark mode
  iconLight: '/images/veltrona-logo-black-no-bg.png',
  iconDark: '/images/veltrona-logo-white-no-bg.png',
  alt: 'Veltrona',
  slogan: 'Innovation, design et développement réunis sous une même signature',
}
