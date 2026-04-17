import { useEffect } from 'react'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  image?: string
  url?: string
  type?: string
  canonical?: string
  noIndex?: boolean
}

export default function SEO({
  title,
  description,
  keywords,
  image = '/og-image.jpg',
  url = 'https://travel.3tree.top',
  type = 'website',
  canonical,
  noIndex = false
}: SEOProps) {
  useEffect(() => {
    // Title
    if (title) {
      document.title = `${title} | 冷门旅行 - 发现小众旅行目的地`
    }

    // Meta Description
    updateMeta('name', 'description', description || '探索中国 100+ 个小众旅行目的地，发现不一样的旅行体验')

    // Keywords
    if (keywords) {
      updateMeta('name', 'keywords', keywords)
    }

    // Canonical URL
    if (canonical) {
      updateCanonical(canonical)
    }

    // Robots
    updateMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')

    // Open Graph
    updateMeta('property', 'og:title', title ? `${title} | 冷门旅行` : '冷门旅行 - 发现小众旅行目的地')
    updateMeta('property', 'og:description', description || '探索中国 100+ 个小众旅行目的地')
    updateMeta('property', 'og:image', image.startsWith('http') ? image : `https://travel.3tree.top${image}`)
    updateMeta('property', 'og:url', url)
    updateMeta('property', 'og:type', type)

    // Twitter Card
    updateMeta('name', 'twitter:title', title ? `${title} | 冷门旅行` : '冷门旅行 - 发现小众旅行目的地')
    updateMeta('name', 'twitter:description', description || '探索中国 100+ 个小众旅行目的地')
    updateMeta('name', 'twitter:image', image.startsWith('http') ? image : `https://travel.3tree.top${image}`)
    updateMeta('name', 'twitter:card', 'summary_large_image')

    // Cleanup on unmount - restore defaults
    return () => {
      document.title = '冷门旅行 - 发现小众旅行目的地 | 探索中国秘境'
      updateMeta('name', 'description', '发现中国各地的小众旅行目的地，探索超冷门秘境、冷门小众景点。提供 100+ 城市旅行攻略，包括西藏、新疆、云南、贵州等地的最佳旅行时间、景点推荐、美食指南。')
      updateMeta('name', 'robots', 'index, follow')
    }
  }, [title, description, keywords, image, url, type, canonical, noIndex])

  return null // This component doesn't render anything
}

function updateMeta(attrType: string, attrValue: string, content: string) {
  let meta = document.querySelector(`meta[${attrType}="${attrValue}"]`) as HTMLMetaElement
  
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(attrType, attrValue)
    document.head.appendChild(meta)
  }
  
  meta.setAttribute('content', content)
}

function updateCanonical(href: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement
  
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  
  link.setAttribute('href', href)
}

// Helper function to generate structured data
export function generateStructuredData(data: Record<string, any>) {
  const script = document.createElement('script')
  script.type = 'application/ld+json'
  script.text = JSON.stringify(data)
  document.head.appendChild(script)
  
  return () => {
    document.head.removeChild(script)
  }
}
