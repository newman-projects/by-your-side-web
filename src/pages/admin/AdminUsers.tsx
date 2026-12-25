import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Search, Loader2, Shield, ChevronLeft } from 'lucide-react'
import Loading from '../../components/ui/Loading'
import { EmptyState } from '../../components/ui/page'
import AdminShell from '../../components/admin/AdminShell'
import { adminApi, type AdminUser } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'

const PAGE_SIZE = 50

export function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
}

export function formatDate(iso?: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('he-IL', { year: 'numeric', month: 'short', day: 'numeric' })
}

function UserRow({ user }: { user: AdminUser }) {
  return (
    <tr>
      <td>
        <Link to={`/admin/users/${user.id}`} className="flex items-center gap-3 group">
          <span className="avatar overflow-hidden">{user.avatar_url ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" /> : initials(user.full_name || user.email)}</span>
          <span className="min-w-0">
            <span className="font-semibold group-hover:text-brand transition-colors block truncate">{user.full_name || 'ללא שם'}</span>
            <span className="meta ltr block text-right truncate">{user.email}</span>
          </span>
        </Link>
      </td>
      <td className="num ltr">{user.phone_number || '—'}</td>
      <td>
        <div className="flex gap-1.5 flex-wrap">
          {user.is_admin && <span className="tag tag-brand"><Shield size={11} />מנהל</span>}
          {user.status === 'deleted' ? <span className="tag tag-red">נמחק</span> : !user.is_admin && <span className="tag">משתמש</span>}
        </div>
      </td>
      <td className="whitespace-nowrap text-muted">{formatDate(user.created_at)}</td>
      <td className="end"><Link to={`/admin/users/${user.id}`} aria-label={`פרטי ${user.full_name || user.email}`} className="text-faint hover:text-brand"><ChevronLeft size={18} /></Link></td>
    </tr>
  )
}

export default function AdminUsers() {
  const { isAdmin } = useAuth()
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')

  // Wait until typing pauses before searching.
  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 400)
    return () => clearTimeout(t)
  }, [input])

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['admin', 'users', search],
    queryFn: ({ pageParam }) => adminApi.listUsers({ search: search || undefined, skip: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: last => (last.has_more ? last.skip + last.limit : undefined),
    enabled: isAdmin,
  })

  const users = data?.pages.flatMap(p => p.users) ?? []
  const total = data?.pages[0]?.total ?? 0

  return (
    <AdminShell title="ניהול משתמשים" subtitle="לחצו על משתמש כדי לראות פרטים ולנהל הרשאות" backTo="/admin"
      actions={total > 0 ? <span className="meta">מציג <span className="ltr">{users.length}</span> מתוך <span className="ltr">{total.toLocaleString('he-IL')}</span></span> : undefined}>
      <div className="relative max-w-md mb-6">
        <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
        <input type="search" aria-label="חיפוש משתמשים" placeholder="חיפוש לפי שם, אימייל או טלפון…" value={input} onChange={e => setInput(e.target.value)} className="input !pr-10" />
      </div>

      {isLoading ? <Loading /> : isError ? (
        <p className="error-box" role="alert">טעינת המשתמשים נכשלה. נסו שוב.</p>
      ) : users.length === 0 ? (
        <EmptyState title="לא נמצאו משתמשים" text={search ? 'נסו חיפוש אחר.' : undefined} />
      ) : (
        <div className="overflow-x-auto">
          <table className="table min-w-[720px]">
            <thead><tr><th>משתמש</th><th>טלפון</th><th>תפקיד</th><th>הצטרף</th><th /></tr></thead>
            <tbody>{users.map(u => <UserRow key={u.id} user={u} />)}</tbody>
          </table>
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center mt-6">
          <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="btn btn-secondary">
            {isFetchingNextPage && <Loader2 size={14} className="animate-spin" />}טעינת עוד
          </button>
        </div>
      )}
    </AdminShell>
  )
}
