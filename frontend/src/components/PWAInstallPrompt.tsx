import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

interface InstallPromptProps {
  onDismiss: () => void
}

export default function InstallPrompt({ onDismiss }: InstallPromptProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(false)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      console.log('PWA install prompt available')
      setDeferredPrompt(e)
      
      // 检查是否已经显示过提示
      const hasDismissed = localStorage.getItem('pwa-install-dismiss')
      if (!hasDismissed) {
        // 延迟显示，让用户先体验应用
        setTimeout(() => setShowPrompt(true), 30000) // 30 秒后显示
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    console.log(`User response to the install prompt: ${outcome}`)
    
    if (outcome === 'accepted') {
      setShowPrompt(false)
      onDismiss()
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    localStorage.setItem('pwa-install-dismiss', 'true')
    onDismiss()
  }

  if (!showPrompt) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slide-up">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-start justify-between">
          <div className="flex-1 pr-8">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
              📱 安装冷门旅行
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              添加到主屏幕，随时发现小众旅行目的地
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleInstall}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            立即安装
          </button>
          <button
            onClick={handleDismiss}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors"
          >
            稍后再说
          </button>
        </div>
      </div>
    </div>
  )
}
