import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle, Loader2 } from 'lucide-react'
import AuthShell, { GoogleIcon, WhatsAppIcon } from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../api/auth'

type Mode = 'email' | 'whatsapp' | 'google'
type WaStep = 'form' | 'otp'

export default function Signup() {
  const [mode, setMode] = useState<Mode>('email')

  // Email
  const [form, setForm] = useState({ full_name: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [successEmail, setSuccessEmail] = useState('')

  // WhatsApp
  const [waForm, setWaForm] = useState({ full_name: '', email: '', phone: '' })
  const [waOtp, setWaOtp] = useState('')
  const [waStep, setWaStep] = useState<WaStep>('form')
  const [waLoading, setWaLoading] = useState(false)
  const [waError, setWaError] = useState('')

  // Google
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleError, setGoogleError] = useState('')

  const { signup, loginWithTokens } = useAuth()
  const navigate = useNavigate()

  // ── Email ──────────────────────────────────────────────
  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 6) { setEmailError('הסיסמה חייבת להכיל לפחות 6 תווים'); return }
    setEmailLoading(true); setEmailError('')
    try {
      await signup(form.email, form.password, form.full_name)
      setSuccessEmail(form.email)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'שגיאה בהרשמה. נסו שוב.'
      if (msg.includes('already') || msg.includes('already_registered')) {
        setEmailError('כתובת אימייל זו כבר רשומה.')
      } else {
        setEmailError(msg)
      }
    } finally {
      setEmailLoading(false)
    }
  }

  // ── WhatsApp ───────────────────────────────────────────
  const handleWaSubmit = async () => {
    if (!waForm.full_name.trim()) { setWaError('הזינו שם מלא.'); return }
    if (waForm.phone.trim().length < 7) { setWaError('הזינו מספר טלפון תקין.'); return }
    setWaLoading(true); setWaError('')
    try {
      await authApi.whatsappSignupOtp({
        full_name: waForm.full_name.trim(),
        email: waForm.email.trim() || null,
        phone_number: waForm.phone.trim(),
      })
      setWaStep('otp')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'שגיאה בשליחת הקוד'
      if (msg.includes('already exists') || msg.includes('phone_exists')) {
        setWaError('מספר זה כבר רשום. נסו להתחבר.')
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
      const res = await authApi.whatsappSignupVerify({
        phone_number: waForm.phone.trim(),
        code,
        full_name: waForm.full_name.trim(),
        email: waForm.email.trim() || null,
      })
      loginWithTokens(res.access_token, res.user.profile)
      navigate('/')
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

  // ── Email success screen ────────────────────────────────
  if (successEmail) {
    return (
      <AuthShell title="נרשמתם בהצלחה" lead="נשאר רק לאמת את כתובת האימייל.">
        <div className="panel text-center" role="status">
          <span className="w-16 h-16 rounded-full bg-success-soft text-success flex items-center justify-center mx-auto mb-5"><CheckCircle size={32} /></span>
          <p className="font-semibold">שלחנו אימייל אימות</p>
          <p className="text-muted mt-1.5">לכתובת <span className="ltr font-semibold text-ink">{successEmail}</span>. לחצו על הקישור שבאימייל כדי להפעיל את החשבון.</p>
          <button onClick={() => navigate('/login')} className="btn btn-primary btn-block mt-6">מעבר לכניסה</button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="יצירת חשבון" lead="חשבון מאפשר לקבוע פגישות, לבחור מסלול ולשוחח עם הצוות."
      footer={<>כבר יש לכם חשבון? <Link to="/login" className="link">כניסה</Link></>}>
      <button type="button" onClick={handleGoogle} disabled={anyLoading} className="btn btn-secondary btn-block btn-lg">
        {googleLoading ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
        {googleLoading ? 'פותח הרשמה עם Google…' : 'הרשמה עם Google'}
      </button>
      {googleError && <p className="error-box mt-3" role="alert">{googleError}</p>}

      <div className="flex items-center gap-4 my-7 meta"><span className="flex-1 h-px bg-line" />או<span className="flex-1 h-px bg-line" /></div>

      <div className="seg w-full mb-6" role="tablist" aria-label="שיטת הרשמה">
        {(['email', 'whatsapp'] as Mode[]).map(m => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} disabled={anyLoading}
            className={`flex-1 ${mode === m ? 'on' : ''}`} onClick={() => { setMode(m); setEmailError(''); setWaError('') }}>
            {m === 'email' ? 'אימייל וסיסמה' : 'WhatsApp'}
          </button>
        ))}
      </div>

      {mode === 'email' && (
        <form onSubmit={handleEmailSignup} className="space-y-5">
          <div><label className="label" htmlFor="s-name">שם מלא</label>
            <input id="s-name" type="text" required autoComplete="name" placeholder="ישראל ישראלי" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="input" disabled={anyLoading} /></div>
          <div><label className="label" htmlFor="s-email">אימייל</label>
            <input id="s-email" type="email" required autoComplete="email" placeholder="name@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input" dir="ltr" disabled={anyLoading} /></div>
          <div><label className="label" htmlFor="s-pass">סיסמה</label>
            <div className="relative">
              <input id="s-pass" type={showPass ? 'text' : 'password'} required autoComplete="new-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="input !pl-11" dir="ltr" disabled={anyLoading} aria-describedby="s-pass-hint" />
              <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? 'הסתרת סיסמה' : 'הצגת סיסמה'}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-faint hover:text-brand">{showPass ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <p id="s-pass-hint" className="hint">לפחות 6 תווים.</p></div>
          {emailError && <p className="error-box" role="alert">{emailError}</p>}
          <button type="submit" disabled={anyLoading} className="btn btn-primary btn-block btn-lg">
            {emailLoading && <Loader2 size={18} className="animate-spin" />}{emailLoading ? 'יוצר חשבון…' : 'הרשמה'}
          </button>
        </form>
      )}

      {mode === 'whatsapp' && (
        <div className="space-y-5">
          {waStep === 'form' ? (
            <>
              <p className="text-muted text-[.95rem]">נשלח קוד אימות ב-WhatsApp למספר שתזינו.</p>
              <div><label className="label" htmlFor="sw-name">שם מלא</label>
                <input id="sw-name" type="text" autoComplete="name" placeholder="ישראל ישראלי" value={waForm.full_name} onChange={e => setWaForm({ ...waForm, full_name: e.target.value })} className="input" disabled={waLoading} /></div>
              <div><label className="label" htmlFor="sw-email">אימייל <span className="text-muted font-normal">(לא חובה)</span></label>
                <input id="sw-email" type="email" autoComplete="email" placeholder="name@example.com" value={waForm.email} onChange={e => setWaForm({ ...waForm, email: e.target.value })} className="input" dir="ltr" disabled={waLoading} /></div>
              <div><label className="label" htmlFor="sw-phone">מספר WhatsApp</label>
                <input id="sw-phone" type="tel" autoComplete="tel" placeholder="050-000-0000" value={waForm.phone} onChange={e => setWaForm({ ...waForm, phone: e.target.value })} className="input" dir="ltr" disabled={waLoading} /></div>
              {waError && <p className="error-box" role="alert">{waError}{waError.includes('להתחבר') && <> <Link to="/login" className="underline font-bold">לכניסה</Link></>}</p>}
              <button type="button" onClick={handleWaSubmit} disabled={!waForm.full_name || !waForm.phone || waLoading} className="btn btn-green btn-block btn-lg">
                {waLoading ? <Loader2 size={18} className="animate-spin" /> : <WhatsAppIcon />}{waLoading ? 'שולח…' : 'שליחת קוד'}
              </button>
            </>
          ) : (
            <>
              <p className="text-muted text-[.95rem]">הזינו את הקוד בן 6 הספרות שנשלח אל <span className="ltr font-semibold">{waForm.phone}</span>.</p>
              <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label="קוד אימות" placeholder="000000"
                value={waOtp} onChange={e => setWaOtp(e.target.value.replace(/\D/g, ''))} autoFocus disabled={waLoading}
                className="input !text-center !text-[2rem] !font-semibold !tracking-[.5em] !py-4 font-[family-name:var(--font-display)]" dir="ltr" />
              {waError && <p className="error-box" role="alert">{waError}</p>}
              <button type="button" onClick={handleWaVerify} disabled={waOtp.length !== 6 || waLoading} className="btn btn-primary btn-block btn-lg">
                {waLoading && <Loader2 size={18} className="animate-spin" />}{waLoading ? 'יוצר חשבון…' : 'אימות ויצירת חשבון'}
              </button>
              <button type="button" onClick={() => { setWaStep('form'); setWaOtp(''); setWaError('') }} disabled={waLoading} className="btn btn-quiet btn-block">חזרה לטופס</button>
            </>
          )}
        </div>
      )}
      <p className="meta text-center mt-6">בהרשמה אתם מסכימים לתנאי השימוש ולמדיניות הפרטיות.</p>
    </AuthShell>
  )
}
