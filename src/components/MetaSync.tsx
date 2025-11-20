import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { defaultMeta, type MetaConfig } from '../config/meta'

function upsertMeta(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertProp(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string) {
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

let runtimeMeta: MetaConfig | null = null
let metaLoadPromise: Promise<void> | null = null

function mergeMeta(base: MetaConfig, override: Partial<MetaConfig>): MetaConfig {
  return {
    ...base,
    ...override,
    og: { ...base.og, ...(override as any)?.og },
    twitter: { ...base.twitter, ...(override as any)?.twitter },
  }
}

async function getMeta(): Promise<MetaConfig> {
  if (runtimeMeta) return runtimeMeta
  if (!metaLoadPromise) {
    metaLoadPromise = fetch('/config/meta.json', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then((data: Partial<MetaConfig> | null) => {
        if (data && typeof data === 'object') {
          runtimeMeta = mergeMeta(defaultMeta, data)
        } else {
          runtimeMeta = defaultMeta
        }
      })
      .catch(() => { runtimeMeta = defaultMeta })
  }
  await metaLoadPromise
  return runtimeMeta || defaultMeta
}

export default function MetaSync() {
  const { pathname } = useLocation()
  useEffect(() => {
    (async () => {
      const meta = await getMeta()
      const url = window.location.origin + pathname.replace(/\/$/, '/')
      document.title = meta.title
      upsertMeta('description', meta.description)
      upsertMeta('keywords', meta.keywords)
      upsertMeta('author', meta.author)
      upsertMeta('robots', meta.robots)
      upsertMeta('theme-color', meta.themeColor)
      upsertMeta('referrer', meta.referrer)

      upsertProp('og:locale', meta.og.locale)
      upsertProp('og:type', meta.og.type)
      upsertProp('og:title', meta.og.title)
      upsertProp('og:description', meta.og.description)
      upsertProp('og:site_name', meta.og.siteName)
      upsertProp('og:image', meta.og.image)
      upsertProp('og:url', url)

      upsertMeta('twitter:card', meta.twitter.card)
      upsertMeta('twitter:title', meta.twitter.title)
      upsertMeta('twitter:description', meta.twitter.description)
      upsertMeta('twitter:image', meta.twitter.image)

      upsertLink('canonical', window.location.origin + '/')
    })()
  }, [pathname])
  return null
}
