import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, LogOut, ChevronDown, User, ShoppingCart, MessageCircle, Shield, Phone } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PHONE_DISPLAY, PHONE_TEL } from '../ui/PhoneContactModal'

const navLinks = [
  { label: 'בית', href: '/' },
  { label: 'אודות', href: '/about' },
  { label: 'שירותים', href: '/services' },
  { label: 'קבוצות', href: '/groups' },
  { label: 'קהילה', href: '/community' },
  { label: 'מאמרים', href: '/articles' },
  { label: 'מדריכים', href: '/guides' },
  { label: 'צרו קשר', href: '/contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => { setMenuOpen(false); setProfileOpen(false) }, [location.pathname])

  useEffect(() => {
    if (!profileOpen) return
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setProfileOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [profileOpen])

  const handleLogout = () => { logout(); navigate('/'); setProfileOpen(false) }
  const firstName = user?.full_name?.split(' ')[0] ?? user?.email ?? ''
  const initial = user?.full_name?.charAt(0) ?? user?.email?.charAt(0) ?? '?'

  return (
    <>
      {/* support-line strip */}
      <div className="bg-navy text-[#e6ecf4] text-[.8125rem]" data-no-reveal>
        <div className="wrap flex items-center justify-between h-10 gap-4">
          <span className="truncate">צריכים לדבר עכשיו? <b className="text-white font-semibold">קו התמיכה פתוח א׳–ה׳, 20:00–00:00</b></span>
          <span className="flex items-center gap-5 shrink-0">
            <Link to="/emergency" className="hidden sm:inline hover:text-white transition-colors">מוקד חירום</Link>
            <a href={PHONE_TEL} className="ltr font-bold text-white hover:text-warm transition-colors">{PHONE_DISPLAY}</a>
          </span>
        </div>
      </div>

      <header className={`sticky top-0 z-50 border-b border-line glass transition-shadow duration-300 ${scrolled ? 'shadow-[0_6px_24px_rgba(15,39,71,0.08)]' : ''}`} data-no-reveal>
        <div className={`wrap flex items-center gap-8 transition-[height] duration-300 ${scrolled ? 'h-[62px]' : 'h-[76px]'}`}>
          <Link to="/" className="shrink-0" aria-label="לצדכם — דף הבית">
            <img src="/logo.png" alt="לצדכם — העמותה למען הגברים בישראל" className={`w-auto transition-[height] duration-300 ${scrolled ? 'h-11' : 'h-14'}`} />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 flex-1 h-full" aria-label="ניווט ראשי">
            {navLinks.map(link => (
              <NavLink key={link.href} to={link.href} end={link.href === '/'}
                className={({ isActive }) => `relative h-full flex items-center text-[1rem] transition-colors hover:text-brand group ${isActive ? 'font-semibold text-ink' : 'text-ink/85'}`}>
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span className={`absolute right-0 left-0 bottom-[14px] h-[2px] bg-brand origin-right transition-transform duration-300 ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 mr-auto lg:mr-0">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen} aria-haspopup="menu"
                  className="flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-lg border border-line bg-elevated hover:border-line-strong transition-colors">
                  <span className="avatar !w-8 !h-8 !bg-brand !text-white">{initial}</span>
                  <span className="text-[.875rem] font-semibold max-w-[90px] truncate hidden sm:block">{firstName}</span>
                  <ChevronDown size={14} className={`text-muted transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>
                {profileOpen && (
                  <div role="menu" className="absolute left-0 top-full mt-2 w-60 bg-elevated rounded-xl shadow-2xl border border-line overflow-hidden anim-fade-up">
                    <div className="p-4 bg-surface border-b border-line">
                      <p className="font-semibold text-[.9rem]">{user.full_name}</p>
                      <p className="meta truncate">{user.email}</p>
                    </div>
                    {[
                      { to: '/profile', icon: User, label: 'הפרופיל שלי' },
                      { to: '/cart', icon: ShoppingCart, label: 'סל קניות' },
                      { to: '/chat', icon: MessageCircle, label: 'הודעות' },
                    ].map(({ to, icon: Icon, label }) => (
                      <Link key={to} to={to} role="menuitem" className="flex items-center gap-2.5 px-4 py-3 text-[.9rem] hover:bg-surface transition-colors border-b border-line">
                        <Icon size={16} className="text-muted" /> {label}
                      </Link>
                    ))}
                    {isAdmin && (
                      <Link to="/admin" role="menuitem" className="flex items-center gap-2.5 px-4 py-3 text-[.9rem] font-semibold text-brand hover:bg-brand-soft transition-colors border-b border-line">
                        <Shield size={16} /> פאנל ניהול
                      </Link>
                    )}
                    <button onClick={handleLogout} role="menuitem" className="flex items-center gap-2.5 w-full px-4 py-3 text-[.9rem] text-danger hover:bg-danger-soft transition-colors">
                      <LogOut size={16} /> התנתקות
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-secondary btn-sm hidden sm:inline-flex">כניסה</Link>
            )}
            <Link to="/donate" className="btn btn-primary btn-sm">תרומה</Link>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'סגירת תפריט' : 'פתיחת תפריט'} aria-expanded={menuOpen}
              className="lg:hidden p-2 rounded-lg hover:bg-surface transition-colors">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-line bg-elevated anim-fade-in">
            <nav className="wrap py-3 flex flex-col" aria-label="ניווט נייד">
              {[...navLinks, { label: 'מוקד חירום', href: '/emergency' }].map(link => (
                <NavLink key={link.href} to={link.href} end={link.href === '/'}
                  className={({ isActive }) => `py-3.5 border-b border-line text-[1.05rem] ${isActive ? 'font-semibold text-brand' : ''}`}>
                  {link.label}
                </NavLink>
              ))}
              <div className="flex gap-2 pt-4 pb-2">
                {!user && <Link to="/login" className="btn btn-secondary flex-1">כניסה</Link>}
                <a href={PHONE_TEL} className="btn btn-quiet flex-1"><Phone size={16} />התקשרות</a>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
