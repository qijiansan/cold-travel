import SEO from '../components/SEO'
import { generateStructuredData } from '../components/SEO'
import { useEffect } from 'react'

function HomePage() {
  useEffect(() => {
    // 添加网站结构化数据
    const cleanup = generateStructuredData({
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      "name": "冷门旅行",
      "alternateName": "Cold Travel",
      "url": "https://travel.3tree.top",
      "description": "专注于发现和推荐小众旅行目的地的旅行平台",
      "logo": "https://travel.3tree.top/logo.png",
      "sameAs": [
        "https://weibo.com/coldtravel",
        "https://www.xiaohongshu.com/user/coldtravel"
      ],
      "areaServed": {
        "@type": "Country",
        "name": "中国"
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://travel.3tree.top/#/search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    })
    
    return cleanup
  }, [])

  return (
    <>
      <SEO
        title="首页"
        description="发现中国各地的小众旅行目的地，探索超冷门秘境、冷门小众景点。提供 100+ 城市旅行攻略，包括西藏、新疆、云南、贵州等地的最佳旅行时间、景点推荐、美食指南。"
        keywords="冷门旅行，小众旅行，秘境探索，旅行攻略，西藏旅游，新疆旅游，云南旅游，贵州旅游，自驾游，背包客，旅行推荐"
        canonical="https://travel.3tree.top/"
      />
      
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 text-center">
            发现不一样的旅行
          </h1>
          <p className="text-xl text-gray-600 text-center max-w-2xl mx-auto">
            探索中国 100+ 个小众旅行目的地，远离喧嚣，遇见最纯粹的美好
          </p>
        </div>
      </div>
    </>
  )
}

export default HomePage
