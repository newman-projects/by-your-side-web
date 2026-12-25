import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Loading from '../components/ui/Loading'
import { formatILS, EmptyState } from '../components/ui/page'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Loader2, Plus, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { cartApi, donationsApi, type CartItem, type Donation } from '../api/cart'


export default function Cart() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()

  // Donation form state
  const [donationAmount, setDonationAmount] = useState('')
  const [isMonthly, setIsMonthly] = useState(false)
  const [monthlyDay, setMonthlyDay] = useState(1)
  const [addingDonation, setAddingDonation] = useState(false)
  const [donationError, setDonationError] = useState('')

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    }
  }, [user, authLoading, navigate])

  const { data: cartItems = [], isLoading: cartLoading } = useQuery<CartItem[]>({
    queryKey: ['cart', user?.id],
    queryFn: () => cartApi.getUnpaid(user!.id),
    enabled: !!user,
  })

  const { data: donations = [], isLoading: donationsLoading } = useQuery<Donation[]>({
    queryKey: ['donations', user?.id],
    queryFn: () => donationsApi.getUnpaid(user!.id),
    enabled: !!user,
  })

  const { mutate: removeCartItem, isPending: removingCart } = useMutation({
    mutationFn: (id: string) => cartApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart', user?.id] }),
  })

  const { mutate: removeDonation, isPending: removingDonation } = useMutation({
    mutationFn: (id: string) => donationsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['donations', user?.id] }),
  })

  const handleAddDonation = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(donationAmount)
    if (!amount || amount <= 0) {
      setDonationError('הזינו סכום תקין')
      return
    }
    if (isMonthly && (monthlyDay < 1 || monthlyDay > 28)) {
      setDonationError('יום החיוב חייב להיות בין 1 ל-28')
      return
    }
    setAddingDonation(true)
    setDonationError('')
    try {
      await donationsApi.create({
        amount,
        is_monthly: isMonthly,
        monthly_day: isMonthly ? monthlyDay : undefined,
      })
      qc.invalidateQueries({ queryKey: ['donations', user?.id] })
      setDonationAmount('')
      setIsMonthly(false)
      setMonthlyDay(1)
    } catch (err: unknown) {
      setDonationError(err instanceof Error ? err.message : 'שגיאה בהוספת התרומה')
    } finally {
      setAddingDonation(false)
    }
  }

  if (authLoading) return <Loading fullScreen />

  if (!user) return null

  const servicesTotal = cartItems.reduce((sum, item) => sum + (item.payment_plan?.amount ?? 0), 0)
  const donationsTotal = donations.reduce((sum, d) => sum + d.amount, 0)
  const grandTotal = servicesTotal + donationsTotal

  const isEmpty = cartItems.length === 0 && donations.length === 0

  const removeBtn = (onClick: () => void, disabled: boolean, label: string) => (
    <button onClick={onClick} disabled={disabled} aria-label={`הסרת ${label}`} title="הסרה"
      className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-faint hover:text-danger hover:border-danger transition-colors"><X size={14} /></button>
  )

  return (
    <div>
      <section className="page-head" style={{ paddingBottom: 32 }}>
        <div className="wrap">
          <p className="eyebrow">הסל שלי</p>
          <h1 className="display mt-3 !text-[clamp(2rem,4vw,3rem)]">שירותים ותרומות</h1>
          <p className="text-muted mt-2">סקירה לפני תשלום.</p>
        </div>
      </section>

      <section className="section !pt-10">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10 items-start">
          <div>
            {!cartLoading && !donationsLoading && isEmpty && (
              <div className="mb-10"><EmptyState title="הסל ריק" text="אפשר להוסיף מסלול ליווי מדף השירותים, או תרומה כאן." action={<Link to="/services" className="btn btn-secondary btn-sm">לדף השירותים</Link>} /></div>
            )}

            {(cartLoading || cartItems.length > 0) && (
              <div className="mb-10">
                <div className="flex justify-between items-baseline"><h2 className="h3">מסלולי ליווי</h2><span className="meta">{cartItems.length} פריטים</span></div>
                {cartLoading ? <Loading /> : (
                  <div className="rule-top mt-3">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex items-center gap-4 py-4 border-b border-line">
                        {item.payment_plan?.image_url
                          ? <img src={item.payment_plan.image_url} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                          : <span className="w-14 h-14 rounded-lg bg-brand-soft text-brand font-[family-name:var(--font-display)] font-semibold text-[1.25rem] flex items-center justify-center shrink-0">{item.payment_plan?.title?.charAt(0) ?? '·'}</span>}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{item.payment_plan?.title ?? 'שירות'}</p>
                          {item.payment_plan?.subtitle && <p className="meta truncate">{item.payment_plan.subtitle}</p>}
                        </div>
                        <span className="font-[family-name:var(--font-display)] font-semibold text-[1.25rem] ltr">{item.payment_plan ? formatILS(item.payment_plan.amount) : '—'}</span>
                        {removeBtn(() => removeCartItem(item.id), removingCart, item.payment_plan?.title ?? 'שירות')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between items-baseline"><h2 className="h3">תרומות</h2>{donations.length > 0 && <span className="meta">{donations.length} תרומות</span>}</div>
            {donationsLoading ? <Loading /> : donations.length > 0 ? (
              <div className="rule-top mt-3">
                {donations.map((donation: Donation) => (
                  <div key={donation.id} className="flex items-center gap-4 py-4 border-b border-line">
                    <span className="w-14 h-14 rounded-lg bg-warm-soft text-warning font-semibold flex items-center justify-center shrink-0">₪</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{donation.is_monthly ? 'תרומה חודשית' : 'תרומה חד-פעמית'}</p>
                      {donation.is_monthly && donation.monthly_day && <p className="meta">חיוב ב-{donation.monthly_day} בכל חודש</p>}
                    </div>
                    <span className="font-[family-name:var(--font-display)] font-semibold text-[1.25rem] ltr">{formatILS(donation.amount)}{donation.is_monthly && <span className="text-[.8rem] text-muted font-normal">/חודש</span>}</span>
                    {removeBtn(() => removeDonation(donation.id), removingDonation, 'תרומה')}
                  </div>
                ))}
              </div>
            ) : <p className="meta mt-2">אין תרומות בסל.</p>}

            <form onSubmit={handleAddDonation} className="panel-quiet mt-6 space-y-4" data-no-reveal>
              <p className="font-semibold">הוספת תרומה</p>
              <div className="flex flex-wrap items-end gap-4">
                <div className="w-36"><label className="label" htmlFor="c-amount">סכום (₪)</label>
                  <input id="c-amount" type="number" min={1} step={1} inputMode="numeric" value={donationAmount} onChange={e => setDonationAmount(e.target.value)} placeholder="50" className="input" dir="ltr" disabled={addingDonation} /></div>
                <label className="flex items-center gap-2 cursor-pointer select-none pb-3">
                  <input type="checkbox" checked={isMonthly} onChange={e => setIsMonthly(e.target.checked)} className="w-4 h-4 accent-[var(--color-brand)]" disabled={addingDonation} />
                  <span>תרומה חודשית קבועה</span>
                </label>
                {isMonthly && (
                  <div className="w-28"><label className="label" htmlFor="c-day">יום חיוב</label>
                    <input id="c-day" type="number" min={1} max={28} value={monthlyDay} onChange={e => setMonthlyDay(Number(e.target.value))} className="input" dir="ltr" disabled={addingDonation} /></div>
                )}
              </div>
              {isMonthly && <p className="hint !mt-0">יום בחודש, בין 1 ל-28.</p>}
              {donationError && <p className="error-box" role="alert">{donationError}</p>}
              <button type="submit" disabled={addingDonation || !donationAmount} className="btn btn-secondary btn-sm">
                {addingDonation ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}{addingDonation ? 'מוסיף…' : 'הוספה לסל'}
              </button>
            </form>
          </div>

          <aside className="panel lg:sticky lg:top-24" data-no-reveal>
            <h2 className="h3">סיכום</h2>
            <dl className="mt-4 space-y-2.5 text-[.95rem]">
              <div className="flex justify-between"><dt className="text-muted">מסלולי ליווי</dt><dd className="ltr">{formatILS(servicesTotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">תרומות</dt><dd className="ltr">{formatILS(donationsTotal)}</dd></div>
              <div className="flex justify-between items-baseline pt-3 mt-1 border-t border-line"><dt className="font-semibold">סה״כ לתשלום</dt><dd className="font-[family-name:var(--font-display)] font-semibold text-[2rem] ltr">{formatILS(grandTotal)}</dd></div>
            </dl>
            <button type="button" disabled className="btn btn-primary btn-block btn-lg mt-5" aria-describedby="checkout-soon">המשך לתשלום</button>
            <p id="checkout-soon" className="meta text-center mt-2.5 flex items-center justify-center gap-1.5"><Lock size={13} />תשלום מאובטח יתווסף בקרוב</p>
          </aside>
        </div>
      </section>
    </div>
  )
}
