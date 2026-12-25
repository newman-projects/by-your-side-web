import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { cartApi } from '../api/cart'
import type { PaymentPlan } from '../types'
import { useAuth } from '../context/AuthContext'
import { formatILS } from './ui/page'

/** Payment plans as three ruled columns; the middle one is featured. Adds to the cart. */
export default function PlanCards({ plans, showDescription = false }: { plans: PaymentPlan[]; showDescription?: boolean }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [added, setAdded] = useState<string[]>([])
  const [error, setError] = useState('')
  const add = useMutation({
    mutationFn: (planId: string) => cartApi.add(planId),
    onSuccess: (_d, planId) => { setAdded(a => [...a, planId]); setError(''); qc.invalidateQueries({ queryKey: ['cart'] }) },
    onError: (e: Error) => setError(e.message || 'ההוספה לסל נכשלה'),
  })

  const choose = (plan: PaymentPlan) => {
    if (!user) { navigate('/login', { state: { from: '/services' } }); return }
    if (added.includes(plan.id)) { navigate('/cart'); return }
    add.mutate(plan.id)
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal-kids">
        {plans.map((plan, i) => {
          const featured = plans.length >= 3 ? i === 1 : false
          const inCart = added.includes(plan.id)
          return (
            <div key={plan.id} className={`p-7 border-t-2 rounded-b-lg flex flex-col ${featured ? 'border-brand bg-elevated spot' : 'border-ink'}`}>
              <p className={`meta ${featured ? '!text-brand font-semibold' : ''}`}>{plan.tag ?? (featured ? 'המסלול הנפוץ' : 'מסלול ליווי')}</p>
              <h3 className="h3">{plan.title}</h3>
              <div className="font-[family-name:var(--font-display)] font-semibold text-[2.5rem] leading-none mt-3.5 mb-1 ltr text-right">{formatILS(plan.amount)}</div>
              {plan.subtitle && <p className="meta">{plan.subtitle}</p>}
              {showDescription && plan.description && <p className="text-[.9rem] text-muted mt-3 leading-relaxed">{plan.description}</p>}
              <div className="mt-auto pt-6">
                <button type="button" onClick={() => choose(plan)} disabled={add.isPending && add.variables === plan.id}
                  className={`btn btn-sm ${inCart ? 'btn-green' : featured ? 'btn-primary' : 'btn-secondary'}`}>
                  {inCart ? <><Check size={16} />בסל — מעבר לתשלום</> : add.isPending && add.variables === plan.id ? 'מוסיף…' : user ? 'הוספה לסל' : 'כניסה ובחירת מסלול'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
      {error && <p className="error-box mt-4" role="alert">{error}</p>}
    </>
  )
}
