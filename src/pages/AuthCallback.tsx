import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Loading from '../components/ui/Loading'
import { authApi } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function AuthCallback() {
  const [error, setError] = useState('')
  const { loginWithTokens } = useAuth()
  const navigate = useNavigate()

  const started = useRef(false)

  useEffect(() => {
    // StrictMode runs effects twice in development; send the tokens only once.
    if (started.current) return
    started.current = true

    const hashParams = new URLSearchParams(window.location.hash.substring(1))
    const queryParams = new URLSearchParams(window.location.search)
    const get = (k: string) => hashParams.get(k) ?? queryParams.get(k)

    const providerError = get('error_description') || get('error')
    if (providerError) {
      setError(`הכניסה עם Google נכשלה: ${providerError.replace(/\+/g, ' ')}`)
      return
    }

    const accessToken = get('access_token')
    const refreshToken = get('refresh_token')

    if (!accessToken || !refreshToken) {
      setError('לא נמצאו פרטי אימות. נסו שוב.')
      return
    }

    // Remove the tokens from the address bar and browser history.
    window.history.replaceState(null, '', '/auth/callback')

    authApi.googleCallback(accessToken, refreshToken)
      .then(res => {
        loginWithTokens(res.access_token, res.user.profile)
        navigate('/', { replace: true })
      })
      .catch(err => {
        setError(err instanceof Error ? err.message : 'אימות Google נכשל. נסו שוב.')
      })
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center px-5">
      <div className="w-full max-w-sm text-center">
        <img src="/logo.png" alt="לצדכם" className="h-14 w-auto mx-auto mb-8" />
        {error ? (
          <div className="panel" role="alert">
            <p className="h3">הכניסה לא הושלמה</p>
            <p className="text-muted mt-2">{error}</p>
            <button onClick={() => navigate('/login')} className="btn btn-primary btn-block mt-6">חזרה לכניסה</button>
          </div>
        ) : (
          <Loading label="מסיימים כניסה עם Google…" />
        )}
      </div>
    </div>
  )
}
