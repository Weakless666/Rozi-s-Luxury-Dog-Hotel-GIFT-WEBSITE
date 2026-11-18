import { lazy, Suspense, useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, PawPrint } from 'lucide-react'
import { AdminAuthError, adminApi } from '../components/admin/adminApi'

const GalleryManager = lazy(() => import('../components/admin/GalleryManager'))
const DogsManager = lazy(() => import('../components/admin/DogsManager'))

type SessionState = 'checking' | 'anonymous' | 'unconfigured' | 'authenticated'
type AdminTab = 'gallery' | 'dogs'

const tabs: { id: AdminTab; name: string }[] = [
  { id: 'gallery', name: 'Галерия' },
  { id: 'dogs', name: 'Кучета за осиновяване' }
]

const Admin = () => {
  const [session, setSession] = useState<SessionState>('checking')
  const [activeTab, setActiveTab] = useState<AdminTab>('gallery')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    adminApi
      .getSession()
      .then((data) => {
        if (!data.configured) setSession('unconfigured')
        else setSession(data.authenticated ? 'authenticated' : 'anonymous')
      })
      .catch(() => {
        setSession('anonymous')
        setMessage('Панелът не може да се свърже със сървъра.')
      })
  }, [])

  const handleError = useCallback((error: unknown) => {
    if (error instanceof AdminAuthError) setSession('anonymous')
    setMessage(error instanceof Error ? error.message : 'Нещо се обърка. Опитайте отново.')
  }, [])

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    setIsSubmitting(true)
    setMessage(null)
    try {
      await adminApi.login(password)
      setPassword('')
      setSession('authenticated')
    } catch (error) {
      handleError(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLogout = async () => {
    await adminApi.logout().catch(handleError)
    setSession('anonymous')
  }

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <PawPrint className="w-7 h-7 text-luxury-purple" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-gray-800">Админ панел</h1>
          {session === 'authenticated' && (
            <button
              type="button"
              onClick={handleLogout}
              className="ml-auto inline-flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <LogOut className="w-5 h-5" aria-hidden="true" />
              Изход
            </button>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {message && (
          <div role="alert" className="mb-4 flex items-start justify-between gap-3 rounded-lg bg-red-50 text-red-800 px-4 py-3">
            <span>{message}</span>
            <button type="button" onClick={() => setMessage(null)} className="font-medium underline">
              Скрий
            </button>
          </div>
        )}

        {session === 'checking' && <p className="text-gray-600">Зареждане...</p>}

        {session === 'unconfigured' && (
          <p className="text-gray-700">Паролата за панела още не е настроена.</p>
        )}

        {session === 'anonymous' && (
          <form onSubmit={handleLogin} className="max-w-sm mx-auto bg-white rounded-2xl shadow-md p-6 space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Парола
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base"
              />
            </label>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-50">
              {isSubmitting ? 'Влизане...' : 'Вход'}
            </button>
            <Link to="/" className="block text-center text-sm text-gray-600 underline">
              Към сайта
            </Link>
          </form>
        )}

        {session === 'authenticated' && (
          <>
            <div role="tablist" aria-label="Раздели" className="flex flex-wrap gap-2 mb-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 rounded-xl font-medium ${
                    activeTab === tab.id ? 'bg-luxury-purple text-white' : 'bg-white text-gray-700 shadow-sm'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </div>
            <Suspense fallback={<p className="text-gray-600">Зареждане...</p>}>
              {activeTab === 'gallery' ? <GalleryManager onError={handleError} /> : <DogsManager onError={handleError} />}
            </Suspense>
          </>
        )}
      </div>
    </div>
  )
}

export default Admin
