import { Suspense, lazy, useEffect, useState } from 'react'

const ChatBot = lazy(() => import('./ChatBot'))

// Собственото състояние тук е нарочно: ако AppContent се пререндира, докато React
// още закача готовия HTML, страницата се изтрива и показва индикатор за зареждане (CLS).
const DeferredChatBot = () => {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) return null

  return (
    <Suspense fallback={null}>
      <ChatBot />
    </Suspense>
  )
}

export default DeferredChatBot
