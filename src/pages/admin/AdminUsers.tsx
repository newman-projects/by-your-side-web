import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Search, Loader2, Users, Shield, ChevronLeft } from 'lucide-react'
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
    <Link
      to={`/admin/users/${user.id}`}
      className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#F8FAFF] transition-colors border-b border-[#f3f4f6] last:border-0"
    >
      <div className="shrink-0 w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4338ca] flex items-center justify-center text-[13px] font-bold select-none overflow-hidden">
        {user.avatar_url
          ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
          : initials(user.full_name || user.email)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[14px] font-semibold text-[#1e1b4b] truncate">{user.full_name || 'ללא שם'}</span>
          {user.is_admin && (
            <span className="inline-flex items-center gap-1 bg-[#EEF2FF] text-[#4338ca] text-[10px] font-bold px-2 py-0.5 rounded-full">
              <Shield size={9} /> מנהל
            </span>
          )}
          {user.status === 'deleted' && (
            <span className="bg-red-50 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-full">נמחק</span>
          )}
        </div>
        <p className="text-[12px] text-[#6b7280] truncate mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
          {user.email}{user.phone_number ? ` · ${user.phone_number}` : ''}
        </p>
      </div>
      <span className="hidden sm:block text-[11px] text-[#9ca3af] shrink-0">{formatDate(user.created_at)}</span>
      <ChevronLeft size={18} className="text-[#9ca3af] shrink-0" />
    </Link>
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
    <AdminShell title="ניהול משתמשים" subtitle="לחצו על משתמש כדי לראות פרטים ולנהל הרשאות" backTo="/admin">
      <div className="relative max-w-sm mb-4">
        <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
        <input
          type="text"
          placeholder="חיפוש לפי שם, אימייל או טלפון..."
          value={input}
          onChange={e => setInput(e.target.value)}
          className="w-full border border-[#e5e7eb] rounded-xl pr-9 pl-4 py-2.5 text-[14px] text-[#374151] bg-white focus:outline-none focus:border-[#1e40af] shadow-sm"
        />
      </div>

      <div className="bg-white rounded-3xl border border-[#e5e7eb] overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin text-[#1e40af]" />
          </div>
        ) : isError ? (
          <p className="text-center text-red-600 text-[14px] py-16">טעינת המשתמשים נכשלה. נסו שוב.</p>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#9ca3af]">
            <Users size={32} className="mb-3 opacity-30" />
            <p className="text-[15px]">לא נמצאו משתמשים</p>
          </div>
        ) : (
          <>
            <div className="px-5 py-3 bg-[#F8FAFF] border-b border-[#f3f4f6] text-[12px] font-semibold text-[#6b7280]">
              מציג {users.length} מתוך {total} משתמשים
            </div>
            {users.map(u => <UserRow key={u.id} user={u} />)}
          </>
        )}
      </div>

      {hasNextPage && (
        <div className="flex justify-center mt-5">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white border border-[#e5e7eb] text-[#1e40af] font-semibold text-[14px] hover:bg-[#F8FAFF] disabled:opacity-60"
          >
            {isFetchingNextPage && <Loader2 size={14} className="animate-spin" />}
            טען עוד
          </button>
        </div>
      )}
    </AdminShell>
  )
}
