import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import AuthShell, { GoogleIcon, WhatsAppIcon } from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../api/auth'

type Mode = 'email' | 'whatsapp' | 'google'
type WaStep = 'phone' | 'otp'

export default function Login() {
  const [mode, setMode] = useState<Mode>('email')

  // Email
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailError, setEmailError] = useState('')

  // WhatsApp
  const [waPhone, setWaPhone] = useState('')
  const [waStep, setWaStep] = useState<WaStep>('phone')
  const [waOtp, setWaOtp] = useState('')
  const [waLoading, setWaLoading] = useState(false)
  const [waError, setWaError] = useState('')

  // Google
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleError, setGoogleError] = useState('')

  const { login, loginWithTokens } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  // ── Email ──────────────────────────────────────────────
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailLoading(true); setEmailError('')
    try {
      await login(email, password)
      navigate(from)
    } catch (err: unknown) {
      setEmailError(err instanceof Error ? err.message : 'שגיאה בכניסה. בדקו את הפרטים.')
    } finally {
      setEmailLoading(false)
    }
  }

  // ── WhatsApp ───────────────────────────────────────────
  const handleWaSend = async () => {
    const phone = waPhone.trim()
    if (phone.length < 7) { setWaError('הזינו מספר טלפון תקין.'); return }
    setWaLoading(true); setWaError('')
    try {
      await authApi.whatsappLoginOtp(phone)
      setWaStep('otp')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'שגיאה בשליחת הקוד'
      if (msg.includes('not found') || msg.includes('no account')) {
        setWaError(`לא נמצא חשבון עם המספר הזה. האם תרצו להירשם?`)
      } else {
        setWaError(msg)
      }
    } finally {
      setWaLoading(false)
    }
  }

  const handleWaVerify = async () => {
    const code = waOtp.trim()
    if (code.length !== 6) { setWaError('הזינו קוד בן 6 ספרות.'); return }
    setWaLoading(true); setWaError('')
    try {
      const res = await authApi.whatsappLoginVerify(waPhone.trim(), code)
      loginWithTokens(res.access_token, res.user.profile)
      navigate(from)
    } catch (err: unknown) {
      setWaError(err instanceof Error ? err.message : 'קוד לא תקין')
    } finally {
      setWaLoading(false)
    }
  }

  // ── Google ─────────────────────────────────────────────
  const handleGoogle = async () => {
    setGoogleLoading(true); setGoogleError('')
    try {
      const callbackUrl = `${window.location.origin}/auth/callback`
      const { url } = await authApi.getGoogleUrl(callbackUrl)
      window.location.href = url
    } catch (err: unknown) {
      setGoogleError(err instanceof Error ? err.message : 'לא ניתן להתחיל כניסה עם Google. נסו שוב.')
      setGoogleLoading(false)
    }
  }

  const anyLoading = emailLoading || waLoading || googleLoading

  return (
    <AuthShell title="ברוכים השבים" lead="היכנסו כדי לנהל פגישות, מסלולים ושיחות עם הצוות."
      footer={<>אין לכם חשבון? <Link to="/signup" className="link">הרשמה</Link></>}>
      <button type="button" onClick={handleGoogle} disabled={anyLoading} className="btn btn-secondary btn-block btn-lg">
        {googleLoading ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
        {googleLoading ? 'פותח כניסה עם Google…' : 'המשך עם Google'}
      </button>
      {googleError && <p className="error-box mt-3" role="alert">{googleError}</p>}

      <div className="flex items-center gap-4 my-7 meta"><span className="flex-1 h-px bg-line" />או<span className="flex-1 h-px bg-line" /></div>

      <div className="seg w-full mb-6" role="tablist" aria-label="שיטת כניסה">
        {(['email', 'whatsapp'] as Mode[]).map(m => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} disabled={anyLoading}
            className={`flex-1 ${mode === m ? 'on' : ''}`} onClick={() => { setMode(m); setEmailError(''); setWaError('') }}>
            {m === 'email' ? 'אימייל וסיסמה' : 'קוד ב-WhatsApp'}
          </button>
        ))}
      </div>

      {mode === 'email' && (
        <form onSubmit={handleEmailLogin} className="space-y-5">
          <div><label className="label" htmlFor="l-email">אימייל</label>
            <input id="l-email" type="email" required autoComplete="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} className="input" dir="ltr" disabled={anyLoading} /></div>
          <div><label className="label" htmlFor="l-pass">סיסמה</label>
            <div className="relative">
              <input id="l-pass" type={showPass ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="input !pl-11" dir="ltr" disabled={anyLoading} />
              <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? 'הסתרת סיסמה' : 'הצגת סיסמה'}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-faint hover:text-brand">{showPass ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div></div>
          {emailError && <p className="error-box" role="alert">{emailError}</p>}
          <button type="submit" disabled={anyLoading} className="btn btn-primary btn-block btn-lg">
            {emailLoading && <Loader2 size={18} className="animate-spin" />}{emailLoading ? 'מתחבר…' : 'כניסה'}
          </button>
        </form>
      )}

      {mode === 'whatsapp' && (
        <div className="space-y-5">
          {waStep === 'phone' ? (
            <>
              <p className="text-muted text-[.95rem]">הזינו את מספר הטלפון שלכם. נשלח קוד כניסה ב-WhatsApp.</p>
              <div><label className="label" htmlFor="l-phone">מספר טלפון</label>
                <input id="l-phone" type="tel" autoComplete="tel" placeholder="050-000-0000" value={waPhone} onChange={e => setWaPhone(e.target.value)}
                  className="input" dir="ltr" disabled={waLoading} onKeyDown={e => e.key === 'Enter' && handleWaSend()} /></div>
              {waError && (
                <p className="error-box" role="alert">{waError}{waError.includes('להירשם') && <> <Link to="/signup" className="underline font-bold">להרשמה</Link></>}</p>
              )}
              <button type="button" onClick={handleWaSend} disabled={!waPhone || waLoading} className="btn btn-green btn-block btn-lg">
                {waLoading ? <Loader2 size={18} className="animate-spin" /> : <WhatsAppIcon />}{waLoading ? 'שולח…' : 'שליחת קוד'}
              </button>
            </>
          ) : (
            <>
              <p className="text-muted text-[.95rem]">הזינו את הקוד בן 6 הספרות שנשלח אל <span className="ltr font-semibold">{waPhone}</span>.</p>
              <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label="קוד אימות" placeholder="000000"
                value={waOtp} onChange={e => setWaOtp(e.target.value.replace(/\D/g, ''))} autoFocus disabled={waLoading}
                className="input !text-center !text-[2rem] !font-semibold !tracking-[.5em] !py-4 font-[family-name:var(--font-display)]" dir="ltr" />
              {waError && <p className="error-box" role="alert">{waError}</p>}
              <button type="button" onClick={handleWaVerify} disabled={waOtp.length !== 6 || waLoading} className="btn btn-primary btn-block btn-lg">
                {waLoading && <Loader2 size={18} className="animate-spin" />}{waLoading ? 'מאמת…' : 'אימות וכניסה'}
              </button>
              <button type="button" onClick={() => { setWaStep('phone'); setWaOtp(''); setWaError('') }} disabled={waLoading} className="btn btn-quiet btn-block">שינוי מספר</button>
            </>
          )}
        </div>
      )}
    </AuthShell>
  )
}
