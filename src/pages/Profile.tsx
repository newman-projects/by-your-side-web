import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Loading from '../components/ui/Loading'
import { WHATSAPP_URL } from '../components/ui/PhoneContactModal'
import { Loader2, LogOut, Camera, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'

export default function Profile() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [localAvatarUrl, setLocalAvatarUrl] = useState<string | undefined>(undefined)
  const [displayName, setDisplayName] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
    if (user) {
      setFullName(user.full_name ?? '')
      setPhoneNumber(user.phone_number ?? '')
      setDisplayName(user.full_name ?? '')
      setLocalAvatarUrl(user.avatar_url)
    }
  }, [user, loading, navigate])

  if (loading) return <Loading fullScreen />

  if (!user) return null

  const initials = displayName
    .split(' ')
    .map(w => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaveError('')
    setSaved(false)
    try {
      await api.put(`/users/${user.id}`, { full_name: fullName, phone_number: phoneNumber || undefined })
      setDisplayName(fullName)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'שגיאה בשמירה')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await api.postForm<{ avatar_url: string }>(`/users/${user.id}/avatar`, form)
      if (res?.avatar_url) setLocalAvatarUrl(res.avatar_url)
    } catch {
      // silently ignore avatar upload errors
    } finally {
      setAvatarUploading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div>
      <section className="page-head" style={{ paddingBottom: 32 }}>
        <div className="wrap flex flex-col sm:flex-row sm:items-end gap-6">
          <div className="relative group">
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={avatarUploading} aria-label="החלפת תמונת פרופיל"
              className="w-24 h-24 rounded-full overflow-hidden bg-navy text-white flex items-center justify-center ring-4 ring-elevated shadow-lg">
              {avatarUploading ? <Loader2 size={24} className="animate-spin" />
                : localAvatarUrl ? <img src={localAvatarUrl} alt="" className="w-full h-full object-cover" />
                : <span className="font-[family-name:var(--font-display)] font-semibold text-[2rem] select-none">{initials || '?'}</span>}
              <span className="absolute inset-0 bg-navy/50 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity rounded-full"><Camera size={20} /></span>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div className="flex-1">
            <p className="eyebrow">החשבון שלי</p>
            <h1 className="display !text-[clamp(2rem,4vw,3rem)] mt-2">{displayName || 'הפרופיל שלי'}</h1>
            <p className="meta mt-1.5"><span className="ltr">{user.email}</span>{user.is_admin && <span className="tag tag-brand mr-2">מנהל</span>}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/cart" className="btn btn-secondary btn-sm">הסל שלי</Link>
            <Link to="/chat" className="btn btn-secondary btn-sm">הודעות</Link>
            {user.is_admin && <Link to="/admin" className="btn btn-secondary btn-sm">ניהול</Link>}
          </div>
        </div>
      </section>

      <section className="section !pt-10">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10 items-start">
          <div className="panel" data-no-reveal>
            <h2 className="h3">פרטים אישיים</h2>
            {saved && <p role="status" className="mt-4 flex items-center gap-2 rounded-lg px-4 py-3 bg-success-soft text-success text-[.9rem]"><CheckCircle2 size={16} />הפרופיל עודכן</p>}
            <form onSubmit={handleSave} className="space-y-5 mt-5">
              <div><label className="label" htmlFor="p-name">שם מלא</label>
                <input id="p-name" type="text" required autoComplete="name" value={fullName} onChange={e => setFullName(e.target.value)} className="input" disabled={saving} /></div>
              <div><label className="label" htmlFor="p-phone">מספר טלפון</label>
                <input id="p-phone" type="tel" autoComplete="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="input" placeholder="050-000-0000" dir="ltr" disabled={saving} /></div>
              <div><label className="label" htmlFor="p-email">אימייל</label>
                <input id="p-email" type="email" value={user.email ?? ''} className="input" dir="ltr" disabled readOnly />
                <p className="hint">לשינוי כתובת האימייל פנו לצוות.</p></div>
              {saveError && <p className="error-box" role="alert">{saveError}</p>}
              <div className="flex justify-end"><button type="submit" disabled={saving} className="btn btn-primary">{saving && <Loader2 size={16} className="animate-spin" />}{saving ? 'שומר…' : 'שמירת שינויים'}</button></div>
            </form>
          </div>

          <div className="rule-top">
            <div className="py-5 border-b border-line">
              <h3 className="h3">סיסמה</h3>
              <p className="text-muted mt-1">לשינוי סיסמה פנו אלינו ב-<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="link">WhatsApp</a>.</p>
            </div>
            <div className="py-5 border-b border-line">
              <h3 className="h3">תמונת פרופיל</h3>
              <p className="text-muted mt-1">לחצו על התמונה למעלה כדי להחליף אותה.</p>
            </div>
            <div className="py-5">
              <button type="button" onClick={handleLogout} className="btn btn-danger"><LogOut size={16} />יציאה מהחשבון</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
