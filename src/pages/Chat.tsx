import { useState, useEffect, useRef, useMemo, useLayoutEffect, lazy, Suspense, type ClipboardEvent } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Send, Search, ArrowRight, MessageCircle, Loader2, Plus, Paperclip, Smile, X, Reply, Copy,
  ChevronDown, FileText, Download, Check, CheckCheck, Clock, Image as ImageIcon, AlertCircle,
} from 'lucide-react'
import Modal from '../components/ui/Modal'
import Loading from '../components/ui/Loading'
import { useAuth } from '../context/AuthContext'
import { chatApi, fileSrc, PAGE_SIZE, type Conversation, type Message, type ChatUser } from '../api/chat'

const EmojiPanel = lazy(() => import('../components/EmojiPanel'))

// ── Helpers ──────────────────────────────────────────────────
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const timeOf = (d: string) => new Date(d).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })

function listTime(dateStr: string) {
  const d = new Date(dateStr), now = new Date()
  if (sameDay(d, now)) return timeOf(dateStr)
  const y = new Date(now); y.setDate(now.getDate() - 1)
  if (sameDay(d, y)) return 'אתמול'
  if (now.getTime() - d.getTime() < 6 * 864e5) return d.toLocaleDateString('he-IL', { weekday: 'long' })
  return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' })
}

function dayLabel(d: Date) {
  const now = new Date()
  if (sameDay(d, now)) return 'היום'
  const y = new Date(now); y.setDate(now.getDate() - 1)
  if (sameDay(d, y)) return 'אתמול'
  return d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' })
}

function presence(u?: ChatUser | null) {
  if (!u) return ''
  if (u.status === 'online') return 'מחובר/ת'
  if (!u.last_seen) return ''
  const d = new Date(u.last_seen), now = new Date()
  const when = sameDay(d, now) ? `היום ב-${timeOf(u.last_seen)}` : `${listTime(u.last_seen)} ב-${timeOf(u.last_seen)}`
  return `נראה/תה לאחרונה ${when}`
}

const fmtSize = (n?: number | null) => !n ? '' : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`
const otherOf = (conv: Conversation | undefined, userId: string) => conv?.participants.find(p => p.id !== userId)
const isImage = (m: Message) => m.message_type === 'image' || !!m.file_type?.startsWith('image/')


function Avatar({ name, size = 40, online }: { name?: string; size?: number; online?: boolean }) {
  return (
    <span className="relative flex-shrink-0" aria-hidden="true">
      <span className="avatar !rounded-full flex items-center justify-center font-bold"
        style={{ width: size, height: size, fontSize: size * 0.36 }}>{name?.charAt(0)?.toUpperCase() ?? '?'}</span>
      {online && <span className="absolute bottom-0 left-0 w-3 h-3 rounded-full bg-lime ring-2 ring-white" />}
    </span>
  )
}

/** ✓ sent, blue ✓✓ read (from the other person's last_read_at), clock while sending. */
function Ticks({ msg, readAt }: { msg: Message; readAt?: string | null }) {
  if (msg.pending) return <Clock size={13} className="opacity-70" aria-label="נשלחת" />
  const read = !!readAt && new Date(readAt) >= new Date(msg.created_at)
  return read
    ? <CheckCheck size={15} className="text-[#3a9fdc]" aria-label="נקראה" />
    : <Check size={15} className="opacity-70" aria-label="נשלחה" />
}

// ── New conversation ─────────────────────────────────────────
function NewConversationModal({ onClose, currentUserId }: { onClose: () => void; currentUserId: string }) {
  const [search, setSearch] = useState('')
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['chatSearch', search],
    queryFn: () => chatApi.searchUsers(search),
    enabled: search.length > 1,
  })
  const { mutate: startConv, isPending } = useMutation({
    mutationFn: (userId: string) => chatApi.createConversation(userId),
    onSuccess: conv => { qc.invalidateQueries({ queryKey: ['conversations'] }); navigate(`/chat/${conv.id}`); onClose() },
  })
  return (
    <Modal open onClose={onClose} title="שיחה חדשה" size="sm">
      <div className="relative mb-3">
        <Search size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
        <input autoFocus type="search" aria-label="חיפוש משתמש" placeholder="חיפוש לפי שם או אימייל…"
          value={search} onChange={e => setSearch(e.target.value)} className="input !pr-10" />
      </div>
      {(isLoading || isPending) && <div className="flex justify-center py-4"><Loader2 size={20} className="animate-spin text-brand" /></div>}
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {users.filter(u => u.id !== currentUserId).map(u => (
          <button key={u.id} onClick={() => startConv(u.id)} disabled={isPending}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-surface transition-colors text-right">
            <Avatar name={u.full_name} size={36} online={u.status === 'online'} />
            <div className="min-w-0">
              <p className="font-semibold truncate">{u.full_name}</p>
              <p className="meta truncate ltr text-right">{u.email}</p>
            </div>
          </button>
        ))}
        {search.length > 1 && !isLoading && users.length === 0 && <p className="text-center meta py-4">לא נמצאו משתמשים</p>}
        {search.length <= 1 && <p className="text-center meta py-4">הקלידו לפחות שתי אותיות.</p>}
      </div>
    </Modal>
  )
}

// ── One message bubble ───────────────────────────────────────
function Bubble({ msg, mine, readAt, quoted, quotedMine, showTail, highlight, onReply, onJump, onOpenImage }: {
  msg: Message; mine: boolean; readAt?: string | null; quoted?: Message | null; quotedMine?: boolean
  showTail: boolean; highlight?: string; onReply: () => void; onJump: (id: string) => void; onOpenImage: (src: string) => void
}) {
  const [menu, setMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const image = isImage(msg) && msg.file_url
  const file = !image && msg.file_url

  const text = useMemo(() => {
    if (!highlight || !msg.content) return msg.content
    const i = msg.content.toLowerCase().indexOf(highlight.toLowerCase())
    if (i < 0) return msg.content
    return <>{msg.content.slice(0, i)}<mark className="bg-warm/40 rounded px-0.5">{msg.content.slice(i, i + highlight.length)}</mark>{msg.content.slice(i + highlight.length)}</>
  }, [msg.content, highlight])

  const copy = async () => {
    await navigator.clipboard.writeText(msg.content ?? '').catch(() => {})
    setCopied(true); setMenu(false); setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div id={`msg-${msg.id}`} className={`flex ${mine ? 'justify-end' : 'justify-start'} ${showTail ? 'mt-2' : 'mt-0.5'} group`}
      onDoubleClick={onReply}>
      <div className={`relative max-w-[78%] md:max-w-[65%] rounded-xl shadow-[0_1px_0.5px_rgba(11,20,26,.13)] ${
        mine ? 'bg-[#dff3c9] text-ink' : 'bg-white text-ink'
      } ${showTail ? (mine ? 'rounded-tl-none' : 'rounded-tr-none') : ''} ${image ? 'p-1' : 'px-2.5 pt-1.5 pb-1'}`} dir="auto">
        {showTail && (
          <span aria-hidden="true" className={`absolute top-0 w-2 h-3 ${mine ? '-left-2 bg-[#dff3c9] [clip-path:polygon(100%_0,0_0,100%_100%)]' : '-right-2 bg-white [clip-path:polygon(0_0,100%_0,0_100%)]'}`} />
        )}

        {/* Hover menu */}
        <button type="button" aria-label="אפשרויות הודעה" onClick={() => setMenu(m => !m)}
          className={`absolute top-1 ${mine ? 'right-1' : 'left-1'} z-10 w-6 h-6 rounded-full flex items-center justify-center bg-inherit text-muted opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity`}>
          <ChevronDown size={16} />
        </button>
        {menu && (
          <div className={`absolute top-7 ${mine ? 'right-1' : 'left-1'} z-20 bg-white rounded-lg shadow-lg border border-line py-1 min-w-36 text-[.92rem]`} onMouseLeave={() => setMenu(false)}>
            <button type="button" onClick={() => { setMenu(false); onReply() }} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-surface text-right"><Reply size={15} />השב</button>
            {msg.content && !image && <button type="button" onClick={copy} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-surface text-right"><Copy size={15} />העתק</button>}
            {msg.file_url && <a href={fileSrc(msg.file_url)} target="_blank" rel="noreferrer" download={msg.file_name ?? undefined} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-surface"><Download size={15} />הורדה</a>}
          </div>
        )}

        {/* Quoted reply */}
        {msg.reply_to_id && (
          <button type="button" onClick={() => onJump(msg.reply_to_id!)}
            className={`block w-full text-right mb-1 rounded-md px-2 py-1.5 border-r-4 ${quotedMine ? 'border-[#6aa84f] bg-black/[.05]' : 'border-brand bg-black/[.05]'} ${image ? 'm-1 w-[calc(100%-.5rem)]' : ''}`}>
            <span className={`block text-[.78rem] font-bold ${quotedMine ? 'text-[#4b8a2f]' : 'text-brand'}`}>{quotedMine ? 'את/ה' : quoted?.sender?.full_name ?? 'הודעה'}</span>
            <span className="block text-[.85rem] text-muted truncate">{quoted ? (isImage(quoted) ? '📷 תמונה' : quoted.content) : 'הודעה קודמת'}</span>
          </button>
        )}

        {image && (
          <button type="button" onClick={() => onOpenImage(fileSrc(msg.file_url!))} className="block" aria-label="פתיחת תמונה">
            <img src={fileSrc(msg.file_url!)} alt={msg.file_name ?? 'תמונה'} loading="lazy"
              className="rounded-lg max-h-80 w-auto max-w-full object-cover bg-surface min-w-40 min-h-24" />
          </button>
        )}
        {file && (
          <a href={fileSrc(msg.file_url!)} target="_blank" rel="noreferrer" download={msg.file_name ?? undefined}
            className="flex items-center gap-3 rounded-lg bg-black/[.05] px-3 py-2.5 mb-1 hover:bg-black/[.08] min-w-52">
            <FileText size={28} className="text-brand flex-shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold truncate text-[.92rem]">{msg.file_name ?? 'קובץ'}</span>
              <span className="block text-[.75rem] text-muted ltr text-right">{fmtSize(msg.file_size)}</span>
            </span>
            <Download size={18} className="text-muted" />
          </a>
        )}

        {!image && !file && <span className="whitespace-pre-wrap break-words leading-relaxed text-[.97rem]">{text}</span>}

        {/* Time + ticks (float so short messages stay on one line) */}
        <span className={`${image ? 'absolute bottom-2 left-2 bg-black/45 text-white rounded-full px-1.5 py-0.5' : 'float-left mt-1.5 mr-2 -mb-0.5 text-muted'} inline-flex items-center gap-1 text-[.7rem] leading-none ltr select-none`}>
          {copied && <span className="text-lime font-semibold">הועתק</span>}
          {timeOf(msg.created_at)}
          {mine && <Ticks msg={msg} readAt={readAt} />}
        </span>
        {!image && <span className="clear-both block" />}
      </div>
    </div>
  )
}

// ── Conversation ─────────────────────────────────────────────
function ConversationView({ conv, userId, other, search }: { conv: Conversation; userId: string; other?: ChatUser; search: string }) {
  const qc = useQueryClient()
  const convId = conv.id
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [older, setOlder] = useState<Message[]>([])
  const [hasMore, setHasMore] = useState(true)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [atBottom, setAtBottom] = useState(true)
  const [flash, setFlash] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const lastCount = useRef(0)

  useEffect(() => { setOlder([]); setHasMore(true); setReplyTo(null); setText(''); setError(''); lastCount.current = 0 }, [convId])

  const { data: latest = [], isLoading } = useQuery({
    queryKey: ['messages', convId],
    queryFn: () => chatApi.getMessages(convId, 0),
    refetchInterval: 4000,
  })
  useEffect(() => { if (!isLoading && latest.length < PAGE_SIZE && older.length === 0) setHasMore(false) }, [isLoading, latest.length, older.length])

  const messages = useMemo(() => {
    const seen = new Set<string>(), out: Message[] = []
    for (const m of [...older, ...latest]) if (!seen.has(m.id)) { seen.add(m.id); out.push(m) }
    return out
  }, [older, latest])
  const byId = useMemo(() => new Map(messages.map(m => [m.id, m])), [messages])

  // Mark as read on open and whenever someone else's message arrives.
  const newestOther = [...latest].reverse().find(m => m.sender_id !== userId)?.id
  useEffect(() => {
    chatApi.markRead(convId).then(() => qc.invalidateQueries({ queryKey: ['conversations'] })).catch(() => {})
  }, [convId, newestOther, qc])

  // Stick to the bottom when new messages arrive and the user is already there.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (lastCount.current === 0 || (atBottom && latest.length !== lastCount.current)) el.scrollTop = el.scrollHeight
    lastCount.current = latest.length
  }, [latest, atBottom])

  const onScroll = () => {
    const el = scrollRef.current
    if (el) setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80)
  }
  const toBottom = () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })

  const loadOlder = async () => {
    const el = scrollRef.current
    const prevHeight = el?.scrollHeight ?? 0
    setLoadingOlder(true)
    try {
      const page = await chatApi.getMessages(convId, messages.length)
      setOlder(o => [...page, ...o])
      if (page.length < PAGE_SIZE) setHasMore(false)
      requestAnimationFrame(() => { if (el) el.scrollTop = el.scrollHeight - prevHeight })
    } finally { setLoadingOlder(false) }
  }

  const jumpTo = (id: string) => {
    const node = document.getElementById(`msg-${id}`)
    if (!node) return
    node.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setFlash(id); setTimeout(() => setFlash(null), 1400)
  }

  // Auto-grow the input from one line (same height as the send button) up to ~5 lines.
  useLayoutEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = '44px'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [text])

  const { mutate: send } = useMutation({
    mutationFn: (v: { content: string; reply: Message | null }) => chatApi.sendMessage(convId, v.content, v.reply?.id),
    onMutate: async v => {
      await qc.cancelQueries({ queryKey: ['messages', convId] })
      const temp: Message = { id: `tmp-${Date.now()}`, conversation_id: convId, sender_id: userId, content: v.content, message_type: 'text', reply_to_id: v.reply?.id ?? null, created_at: new Date().toISOString(), pending: true }
      qc.setQueryData<Message[]>(['messages', convId], old => [...(old ?? []), temp])
      setAtBottom(true)
    },
    onError: e => setError(e instanceof Error ? e.message : 'שליחת ההודעה נכשלה'),
    onSettled: () => { qc.invalidateQueries({ queryKey: ['messages', convId] }); qc.invalidateQueries({ queryKey: ['conversations'] }) },
  })

  const handleSend = () => {
    const content = text.trim()
    if (!content) return
    setError('')
    send({ content, reply: replyTo })
    setText(''); setReplyTo(null); setEmojiOpen(false)
    inputRef.current?.focus()
  }

  const upload = async (file: File) => {
    if (file.size > 20 * 1048576) { setError('הקובץ גדול מדי (עד 20MB).'); return }
    setError(''); setUploading(true)
    try {
      await chatApi.uploadFile(convId, file)
      setAtBottom(true)
      qc.invalidateQueries({ queryKey: ['messages', convId] }); qc.invalidateQueries({ queryKey: ['conversations'] })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'העלאת הקובץ נכשלה')
    } finally { setUploading(false) }
  }

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const f = [...e.clipboardData.files].find(x => x.type.startsWith('image/'))
    if (f) { e.preventDefault(); upload(f) }
  }

  const insertEmoji = (em: string) => {
    const el = inputRef.current
    const start = el?.selectionStart ?? text.length, end = el?.selectionEnd ?? text.length
    setText(t => t.slice(0, start) + em + t.slice(end))
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(start + em.length, start + em.length) })
  }

  const q = search.trim()
  const matches = q ? messages.filter(m => m.content?.toLowerCase().includes(q.toLowerCase())).length : 0

  if (isLoading) return <div className="flex-1 flex items-center justify-center bg-[#efeae2]"><Loading /></div>

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      {q && <div className="bg-elevated border-b border-line px-4 py-1.5 text-[.85rem] text-muted" role="status">{matches ? `${matches} הודעות תואמות` : 'אין הודעות תואמות'}</div>}

      {/* Messages */}
      <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-3 md:px-[6%] py-3 bg-[#efeae2] bg-[radial-gradient(rgba(15,39,71,.05)_1px,transparent_1px)] [background-size:18px_18px]" aria-live="polite">
        {hasMore && messages.length >= PAGE_SIZE && (
          <div className="flex justify-center my-2">
            <button type="button" onClick={loadOlder} disabled={loadingOlder} className="text-[.8rem] bg-white/90 rounded-full px-3 py-1 shadow-sm text-muted hover:text-ink">
              {loadingOlder ? <Loader2 size={14} className="animate-spin inline" /> : 'טעינת הודעות קודמות'}
            </button>
          </div>
        )}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted">
            <div className="bg-[#fdf4c5] text-[#54656f] text-[.85rem] rounded-lg px-4 py-2 shadow-sm text-center max-w-sm">
              <MessageCircle size={28} className="mx-auto mb-1 opacity-50" />כתבו הודעה ראשונה כדי להתחיל.
            </div>
          </div>
        )}
        {messages.map((m, i) => {
          const prev = messages[i - 1]
          const d = new Date(m.created_at)
          const newDay = !prev || !sameDay(d, new Date(prev.created_at))
          const mine = m.sender_id === userId
          const showTail = newDay || !prev || prev.sender_id !== m.sender_id
          const quoted = m.reply_to_id ? byId.get(m.reply_to_id) ?? null : null
          const dim = q && !m.content?.toLowerCase().includes(q.toLowerCase())
          return (
            <div key={m.id} className={`${dim ? 'opacity-35' : ''} ${flash === m.id ? '[&>div>div]:ring-4 [&>div>div]:ring-warm/50' : ''} transition-opacity`}>
              {newDay && (
                <div className="flex justify-center my-3 sticky top-1 z-[5]">
                  <span className="bg-white/95 text-[#54656f] text-[.78rem] rounded-lg px-3 py-1 shadow-sm">{dayLabel(d)}</span>
                </div>
              )}
              <Bubble msg={m} mine={mine} readAt={other?.last_read_at} quoted={quoted} quotedMine={quoted?.sender_id === userId}
                showTail={showTail} highlight={q || undefined}
                onReply={() => { setReplyTo(m); inputRef.current?.focus() }} onJump={jumpTo} onOpenImage={setLightbox} />
            </div>
          )
        })}
      </div>

      {!atBottom && (
        <button type="button" onClick={toBottom} aria-label="גלילה להודעה האחרונה"
          className="absolute left-4 bottom-24 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-muted hover:text-ink z-10">
          <ChevronDown size={22} />
        </button>
      )}

      {/* Composer */}
      <div className="bg-[#f0f2f5] border-t border-line px-2 md:px-4 py-2">
        {replyTo && (
          <div className="flex items-center gap-2 bg-white rounded-lg mb-2 px-3 py-2 border-r-4 border-brand">
            <div className="flex-1 min-w-0">
              <p className="text-[.78rem] font-bold text-brand">{replyTo.sender_id === userId ? 'את/ה' : other?.full_name ?? 'הודעה'}</p>
              <p className="text-[.85rem] text-muted truncate">{isImage(replyTo) ? '📷 תמונה' : replyTo.content}</p>
            </div>
            <button type="button" onClick={() => setReplyTo(null)} aria-label="ביטול תגובה" className="text-muted hover:text-ink"><X size={18} /></button>
          </div>
        )}
        {error && <p className="flex items-center gap-1.5 text-[.85rem] text-[#b91c1c] mb-1.5" role="alert"><AlertCircle size={15} />{error}</p>}
        {emojiOpen && (
          <div className="mb-2 rounded-xl overflow-hidden shadow-md bg-white [&_.EmojiPickerReact]:!border-0 [&_.EmojiPickerReact]:!rounded-xl" dir="ltr">
            <Suspense fallback={<div className="h-[360px] flex items-center justify-center"><Loader2 size={22} className="animate-spin text-brand" /></div>}>
              <EmojiPanel onPick={insertEmoji} />
            </Suspense>
          </div>
        )}
        <div className="flex items-end gap-1.5">
          <button type="button" onClick={() => setEmojiOpen(o => !o)} aria-label="אימוג׳י" aria-expanded={emojiOpen}
            className={`w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center hover:bg-black/5 ${emojiOpen ? 'text-brand' : 'text-[#54656f]'}`}>
            <Smile size={22} />
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} aria-label="צירוף תמונה או קובץ"
            className="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-[#54656f] hover:bg-black/5">
            {uploading ? <Loader2 size={20} className="animate-spin" /> : <Paperclip size={21} />}
          </button>
          <input ref={fileRef} type="file" hidden accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
            onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = '' }} />
          <textarea ref={inputRef} aria-label="הודעה" rows={1} dir="auto"
            value={text} onChange={e => setText(e.target.value)} onPaste={onPaste}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } if (e.key === 'Escape') setReplyTo(null) }}
            placeholder="הקלידו הודעה"
            className="flex-1 min-w-0 h-11 max-h-[140px] resize-none rounded-[22px] bg-white border-0 px-4 py-[10px] leading-6 text-[.97rem] outline-none focus:ring-2 focus:ring-brand/30 overflow-y-auto" />
          <button type="button" onClick={handleSend} disabled={!text.trim()} aria-label="שליחה"
            className="w-11 h-11 flex-shrink-0 rounded-full bg-brand text-white flex items-center justify-center disabled:opacity-40 hover:brightness-110 transition">
            <Send size={19} className="-scale-x-100" />
          </button>
        </div>
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4" onClick={() => setLightbox(null)} role="dialog" aria-label="תמונה">
          <button type="button" aria-label="סגירה" className="absolute top-4 left-4 text-white/80 hover:text-white"><X size={28} /></button>
          <a href={lightbox} download target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} aria-label="הורדה" className="absolute top-4 left-16 text-white/80 hover:text-white"><Download size={26} /></a>
          <img src={lightbox} alt="" className="max-w-full max-h-full rounded-lg" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────
export default function Chat() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { id: convId } = useParams<{ id?: string }>()
  const [showNew, setShowNew] = useState(false)
  const [filter, setFilter] = useState('')
  const [chatSearchOpen, setChatSearchOpen] = useState(false)
  const [chatSearch, setChatSearch] = useState('')

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: () => chatApi.listConversations(user?.id),
    enabled: !!user,
    refetchInterval: 8000,
  })

  useEffect(() => { if (!loading && !user) navigate('/login') }, [user, loading, navigate])
  useEffect(() => { setChatSearchOpen(false); setChatSearch('') }, [convId])

  if (loading || !user) return null

  const selectedConv = conversations.find(c => c.id === convId)
  const otherUser = otherOf(selectedConv, user.id)
  const f = filter.trim().toLowerCase()
  const shown = conversations.filter(c => {
    const o = otherOf(c, user.id)
    return o && (!f || o.full_name?.toLowerCase().includes(f) || c.last_message?.toLowerCase().includes(f))
  })

  return (
    <div className="h-screen flex overflow-hidden bg-canvas">
      {/* Sidebar */}
      <aside className={`${convId ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-[360px] bg-white border-l border-line flex-shrink-0`}>
        <div className="flex items-center justify-between px-4 h-16 bg-[#f0f2f5]">
          <Link to="/" aria-label="לצדכם — דף הבית"><img src="/logo.png" alt="לצדכם" className="h-9 w-auto" /></Link>
          <button onClick={() => setShowNew(true)} className="btn btn-primary btn-sm"><Plus size={15} />שיחה חדשה</button>
        </div>
        <div className="px-3 py-2 border-b border-line">
          <div className="relative">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-faint" />
            <input type="search" aria-label="חיפוש שיחות" placeholder="חיפוש או התחלת שיחה" value={filter} onChange={e => setFilter(e.target.value)}
              className="w-full h-9 rounded-lg bg-[#f0f2f5] pr-9 pl-3 text-[.92rem] outline-none focus:ring-2 focus:ring-brand/30" />
          </div>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center"><Loading /></div>
        ) : shown.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted p-6 text-center">
            <MessageCircle size={40} className="mb-3 opacity-30" />
            <p className="font-semibold">{f ? 'לא נמצאו שיחות' : 'אין שיחות עדיין'}</p>
            {!f && <p className="meta mt-1">לחצו על ״שיחה חדשה״ כדי להתחיל.</p>}
          </div>
        ) : (
          <div className="overflow-y-auto flex-1">
            {shown.map(conv => {
              const other = otherOf(conv, user.id)!
              const mineLast = conv.last_message_sender_id === user.id
              const unread = conv.unread_count > 0 && convId !== conv.id
              const readByOther = mineLast && other.last_read_at && conv.last_message_at && new Date(other.last_read_at) >= new Date(conv.last_message_at)
              return (
                <Link key={conv.id} to={`/chat/${conv.id}`} aria-current={convId === conv.id ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 transition-colors ${convId === conv.id ? 'bg-[#f0f2f5]' : 'hover:bg-[#f5f6f6]'}`}>
                  <Avatar name={other.full_name} size={48} online={other.status === 'online'} />
                  <div className="flex-1 min-w-0 py-3 border-b border-line">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate ${unread ? 'font-bold' : 'font-semibold'}`}>{other.full_name}</span>
                      {conv.last_message_at && <span className={`text-[.75rem] flex-shrink-0 ${unread ? 'text-[#1fa855] font-semibold' : 'text-faint'}`}>{listTime(conv.last_message_at)}</span>}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className={`text-[.87rem] truncate flex items-center gap-1 ${unread ? 'text-ink font-semibold' : 'text-muted'}`}>
                        {mineLast && (readByOther ? <CheckCheck size={15} className="text-[#3a9fdc] flex-shrink-0" /> : <Check size={15} className="flex-shrink-0 opacity-70" />)}
                        {conv.last_message_type === 'image' && <ImageIcon size={14} className="flex-shrink-0" />}
                        <span className="truncate">{conv.last_message ?? 'אין הודעות'}</span>
                      </p>
                      {unread && <span className="w-5 h-5 rounded-full bg-[#25d366] text-white text-[.7rem] font-bold flex items-center justify-center flex-shrink-0" aria-label="הודעה חדשה">●</span>}
                    </div>
                  </div>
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
            <div className="flex items-center gap-3 px-3 md:px-4 h-16 bg-[#f0f2f5] border-b border-line">
              <Link to="/chat" aria-label="חזרה לרשימת השיחות" className="md:hidden text-muted hover:text-ink"><ArrowRight size={22} /></Link>
              <Avatar name={otherUser?.full_name} size={40} online={otherUser?.status === 'online'} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{otherUser?.full_name}</p>
                <p className="text-[.8rem] text-muted truncate">{presence(otherUser) || otherUser?.email}</p>
              </div>
              {chatSearchOpen ? (
                <div className="flex items-center gap-1 bg-white rounded-lg px-2 h-9">
                  <Search size={15} className="text-faint" />
                  <input autoFocus type="search" aria-label="חיפוש בשיחה" placeholder="חיפוש בשיחה" value={chatSearch} onChange={e => setChatSearch(e.target.value)}
                    className="w-36 md:w-52 outline-none text-[.9rem] bg-transparent" />
                  <button type="button" onClick={() => { setChatSearchOpen(false); setChatSearch('') }} aria-label="סגירת חיפוש" className="text-muted"><X size={16} /></button>
                </div>
              ) : (
                <button type="button" onClick={() => setChatSearchOpen(true)} aria-label="חיפוש בשיחה" className="w-10 h-10 rounded-full flex items-center justify-center text-[#54656f] hover:bg-black/5"><Search size={19} /></button>
              )}
            </div>
            <ConversationView conv={selectedConv} userId={user.id} other={otherUser} search={chatSearch} />
          </>
        ) : convId && isLoading ? (
          <div className="flex-1 flex items-center justify-center"><Loading /></div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted bg-[#f0f2f5] border-b-[6px] border-[#25d366]/70">
            <MessageCircle size={64} className="mb-4 opacity-20" />
            <p className="h3 !text-muted">{convId ? 'השיחה לא נמצאה' : 'בחרו שיחה'}</p>
            <p className="meta mt-1">או התחילו שיחה חדשה עם איש הצוות.</p>
          </div>
        )}
      </div>

      {showNew && <NewConversationModal onClose={() => setShowNew(false)} currentUserId={user.id} />}
    </div>
  )
}
