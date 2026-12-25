import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Send, Search, ArrowRight, MessageCircle, Loader2, Plus } from 'lucide-react'
import Modal from '../components/ui/Modal'
import Loading from '../components/ui/Loading'
import { useAuth } from '../context/AuthContext'
import { chatApi, type Conversation, type Message, type ChatUser } from '../api/chat'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'עכשיו'
  if (mins < 60) return `לפני ${mins} דק׳`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `לפני ${hrs} שע׳`
  return new Date(dateStr).toLocaleDateString('he-IL', { day: 'numeric', month: 'short' })
}

function getOtherParticipant(conv: Conversation, userId: string): ChatUser | undefined {
  return conv.participants.find(p => p.id !== userId)
}

function Initials({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'sm' ? 'w-8 h-8 text-[11px]' : size === 'lg' ? 'w-12 h-12 text-[16px]' : 'w-10 h-10 text-[13px]'
  return (
    <div className={`${sz} avatar !rounded-full flex-shrink-0`} aria-hidden="true">
      {name?.charAt(0)?.toUpperCase() ?? '?'}
    </div>
  )
}

function NewConversationModal({ onClose, currentUserId }: { onClose: () => void; currentUserId: string }) {
  const [search, setSearch] = useState('')
  const qc = useQueryClient()
  const navigate = useNavigate()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['chatSearch', search],
    queryFn: () => chatApi.searchUsers(search),
    enabled: search.length > 1,
  })

  const { mutate: startConv } = useMutation({
    mutationFn: (userId: string) => chatApi.createConversation(userId),
    onSuccess: (conv) => {
      qc.invalidateQueries({ queryKey: ['conversations'] })
      navigate(`/chat/${conv.id}`)
      onClose()
    },
  })

  return (
    <Modal open onClose={onClose} title="שיחה חדשה" size="sm">
        <div>
          <div className="relative mb-3">
            <Search size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input autoFocus type="search" aria-label="חיפוש משתמש" placeholder="חיפוש לפי שם או אימייל…"
              value={search} onChange={e => setSearch(e.target.value)} className="input !pr-10" />
          </div>
          {isLoading && <div className="flex justify-center py-4"><Loader2 size={20} className="animate-spin text-brand" /></div>}
          <div className="space-y-1 max-h-56 overflow-y-auto">
            {users.filter(u => u.id !== currentUserId).map(u => (
              <button key={u.id} onClick={() => startConv(u.id)}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-surface transition-colors text-right">
                <Initials name={u.full_name} size="sm" />
                <div className="min-w-0">
                  <p className="font-semibold truncate">{u.full_name}</p>
                  <p className="meta truncate ltr text-right">{u.email}</p>
                </div>
              </button>
            ))}
            {search.length > 1 && !isLoading && users.length === 0 && (
              <p className="text-center meta py-4">לא נמצאו משתמשים</p>
            )}
            {search.length <= 1 && <p className="text-center meta py-4">הקלידו לפחות שתי אותיות.</p>}
          </div>
        </div>
    </Modal>
  )
}

function ConversationView({ convId, userId }: { convId: string; userId: string }) {
  const qc = useQueryClient()
  const [text, setText] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages', convId],
    queryFn: () => chatApi.getMessages(convId),
    refetchInterval: 5000,
  })

  useEffect(() => {
    chatApi.markRead(convId).catch(() => {})
  }, [convId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const { mutate: send, isPending } = useMutation({
    mutationFn: (content: string) => chatApi.sendMessage(convId, content),
    onSuccess: () => {
      setText('')
      qc.invalidateQueries({ queryKey: ['messages', convId] })
      qc.invalidateQueries({ queryKey: ['conversations'] })
    },
  })

  const handleSend = () => {
    const content = text.trim()
    if (!content || isPending) return
    send(content)
  }

  if (isLoading) return <div className="flex-1 flex items-center justify-center"><Loading /></div>

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-3" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted">
            <MessageCircle size={40} className="mb-2 opacity-30" />
            <p>כתבו הודעה ראשונה כדי להתחיל.</p>
          </div>
        )}
        {messages.map((msg: Message) => {
          const mine = msg.sender_id === userId
          return (
            <div key={msg.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl leading-relaxed anim-fade-up ${
                mine ? 'bg-brand text-white rounded-tr-sm' : 'bg-elevated border border-line rounded-tl-sm'
              }`} dir="auto">
                {msg.content}
                <span className={`block text-[.7rem] mt-1 ltr ${mine ? 'text-white/65 text-left' : 'text-faint text-right'}`}>
                  {new Date(msg.created_at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-line p-3 md:px-8 flex gap-2 items-end bg-elevated">
        <textarea aria-label="הודעה"
          value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
          placeholder="כתבו הודעה…"
          rows={1}
          className="input flex-1 resize-none"
          dir="auto"
        />
        <button onClick={handleSend} disabled={!text.trim() || isPending} aria-label="שליחה" className="btn btn-primary !px-3.5 flex-shrink-0">
          {isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="-scale-x-100" />}
        </button>
      </div>
    </div>
  )
}

export default function Chat() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { id: convId } = useParams<{ id?: string }>()
  const [showNew, setShowNew] = useState(false)

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: chatApi.listConversations,
    enabled: !!user,
    refetchInterval: 10000,
  })

  useEffect(() => {
    if (!loading && !user) navigate('/login')
  }, [user, loading, navigate])

  if (loading || !user) return null

  const selectedConv = conversations.find(c => c.id === convId)
  const otherUser = selectedConv ? getOtherParticipant(selectedConv, user.id) : null

  return (
    <div className="h-screen flex overflow-hidden bg-canvas">
      {/* Sidebar */}
      <aside className={`${convId ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-[340px] bg-elevated border-l border-line flex-shrink-0`}>
        <div className="flex items-center justify-between px-5 h-16 border-b border-line">
          <Link to="/" aria-label="לצדכם — דף הבית"><img src="/logo.png" alt="לצדכם" className="h-9 w-auto" /></Link>
          <button onClick={() => setShowNew(true)} className="btn btn-primary btn-sm"><Plus size={15} />שיחה חדשה</button>
        </div>
        <h1 className="h3 px-5 pt-5 pb-2">הודעות</h1>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center"><Loading /></div>
        ) : conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted p-6 text-center">
            <MessageCircle size={40} className="mb-3 opacity-30" />
            <p className="font-semibold">אין שיחות עדיין</p>
            <p className="meta mt-1">לחצו על ״שיחה חדשה״ כדי להתחיל.</p>
          </div>
        ) : (
          <div className="overflow-y-auto flex-1">
            {conversations.map(conv => {
              const other = getOtherParticipant(conv, user.id)
              if (!other) return null
              return (
                <Link key={conv.id} to={`/chat/${conv.id}`}
                  aria-current={convId === conv.id ? 'page' : undefined}
                  className={`flex items-center gap-3 px-5 py-3.5 transition-colors border-b border-line relative ${convId === conv.id ? 'bg-brand-soft before:absolute before:right-0 before:inset-y-0 before:w-[3px] before:bg-brand' : 'hover:bg-surface'}`}>
                  <Initials name={other.full_name} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold truncate">{other.full_name}</span>
                      {conv.last_message_at && <span className="text-[.75rem] text-faint flex-shrink-0 mr-1">{timeAgo(conv.last_message_at)}</span>}
                    </div>
                    <p className="text-[.85rem] text-muted truncate mt-0.5">{conv.last_message ?? 'אין הודעות'}</p>
                  </div>
                  {conv.unread_count > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-warm text-white text-[.7rem] font-bold flex items-center justify-center flex-shrink-0 ltr" aria-label={`${conv.unread_count} הודעות שלא נקראו`}>
                      {conv.unread_count > 9 ? '9+' : conv.unread_count}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </aside>

      {/* Main area */}
      <div className={`${convId ? 'flex' : 'hidden md:flex'} flex-1 flex-col overflow-hidden`}>
        {convId && selectedConv ? (
          <>
            <div className="flex items-center gap-3 px-4 md:px-8 h-16 border-b border-line bg-elevated">
              <Link to="/chat" aria-label="חזרה לרשימת השיחות" className="md:hidden text-muted hover:text-ink ml-1">
                <ArrowRight size={20} />
              </Link>
              {otherUser && <Initials name={otherUser.full_name} size="sm" />}
              <div>
                <p className="font-semibold">{otherUser?.full_name}</p>
                <p className="meta ltr text-right">{otherUser?.email}</p>
              </div>
            </div>
            <ConversationView convId={convId} userId={user.id} />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted">
            <MessageCircle size={56} className="mb-4 opacity-20" />
            <p className="h3 !text-muted">בחרו שיחה</p>
            <p className="meta mt-1">או התחילו שיחה חדשה עם איש הצוות.</p>
          </div>
        )}
      </div>

      {showNew && <NewConversationModal onClose={() => setShowNew(false)} currentUserId={user.id} />}
    </div>
  )
}
