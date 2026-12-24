import { useEffect, useState } from 'react'
import AuthForm from './AuthForm.jsx'
import Dashboard from './Dashboard.jsx'

function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', {
          signal: controller.signal,
        })

        if (response.status === 401) {
          return
        }

        if (!response.ok) {
          throw new Error('Session check failed')
        }

        const data = await response.json()
        setUser(data.user)
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not check your session. Please refresh the page.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setCheckingSession(false)
        }
      }
    }

    checkSession()
    return () => controller.abort()
  }, [])

  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError('')

    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })

      if (response.ok || response.status === 401) {
        setUser(null)
      } else {
        setLogoutError('Could not log out. Please try again.')
      }
    } catch {
      setLogoutError('Could not reach the server. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <main>
      <h1>Sweety</h1>
      {checkingSession ? (
        <p role="status">Checking your session…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : user ? (
        <>
          <p>Welcome, {user.name}!</p>
          <Dashboard />
          <button onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
          {logoutError && <p role="alert">{logoutError}</p>}
        </>
      ) : (
        <AuthForm onLogin={setUser} />
      )}
    </main>
  )
}

export default App