import { api } from './client'

const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'https://by-your-side-be-58do.onrender.com'
const getToken = () => localStorage.getItem('fastapi_token')

export interface ChatUser {
  id: string
  full_name: string
  avatar_url?: string
  email: string
  status?: string | null
  last_seen?: string | null
  /** When this person last opened the conversation (per conversation). */
  last_read_at?: string | null
}
export interface Conversation {
  id: string
  participants: ChatUser[]
  last_message?: string
  last_message_at?: string
  last_message_sender_id?: string
  last_message_type?: string
  unread_count: number
}
export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  sender?: ChatUser
  content: string
  message_type: 'text' | 'image' | 'file' | string
  file_url?: string | null
  file_name?: string | null
  file_size?: number | null
  file_type?: string | null
  reply_to_id?: string | null
  created_at: string
  is_read?: boolean
  /** Client-only: message is still being sent. */
  pending?: boolean
}

// ── Backend shapes (routes/chat.py) ──────────────────────────
// Every endpoint wraps its data ({conversations}, {messages}, {users}, {message},
// {conversation}); participants are membership rows with the person in `user`
// and the row's own last_read_at; last_message is a whole message row.
interface RawParticipant { user_id?: string; last_read_at?: string | null; user?: ChatUser | null }
interface RawConversation {
  id: string
  participants?: (RawParticipant | ChatUser)[]
  last_message?: { content?: string; created_at?: string; sender_id?: string; message_type?: string } | string | null
  last_message_at?: string
  updated_at?: string
  unread_count?: number
}

function toChatUser(p: RawParticipant | ChatUser): ChatUser | null {
  if ('user' in p || 'user_id' in p) {
    const row = p as RawParticipant
    return row.user ? { ...row.user, last_read_at: row.last_read_at ?? null } : null
  }
  return (p as ChatUser).id ? (p as ChatUser) : null
}

function toConversation(c: RawConversation, myId?: string): Conversation {
  const last = typeof c.last_message === 'object' ? c.last_message : null
  const participants = (c.participants ?? []).map(toChatUser).filter((u): u is ChatUser => !!u)
  const lastAt = c.last_message_at ?? last?.created_at ?? c.updated_at
  // The list endpoint has no unread count: mark the chat unread when the newest
  // message is from someone else and came after I last opened it.
  const me = participants.find(p => p.id === myId)
  const unread = c.unread_count ?? (last && last.sender_id !== myId && last.created_at &&
    (!me?.last_read_at || new Date(last.created_at) > new Date(me.last_read_at)) ? 1 : 0)
  return {
    id: c.id,
    participants,
    last_message: typeof c.last_message === 'string' ? c.last_message : last?.content ?? undefined,
    last_message_at: lastAt,
    last_message_sender_id: last?.sender_id,
    last_message_type: last?.message_type,
    unread_count: unread,
  }
}

/** URL for an uploaded file; the backend accepts the login token as ?token=. */
export function fileSrc(url: string) {
  const t = getToken()
  return t ? `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(t)}` : url
}

export const PAGE_SIZE = 50

export const chatApi = {
  searchUsers: async (query: string) => {
    const res = await api.get<{ users?: ChatUser[] } | ChatUser[]>(`/chat/users/search?query=${encodeURIComponent(query)}`)
    return Array.isArray(res) ? res : res.users ?? []
  },
  listConversations: async (myId?: string) => {
    const res = await api.get<{ conversations?: RawConversation[] } | RawConversation[]>('/chat/conversations')
    return (Array.isArray(res) ? res : res.conversations ?? []).map(c => toConversation(c, myId))
  },
  createConversation: async (participantId: string) => {
    const res = await api.post<{ conversation: RawConversation }>('/chat/conversations', { participant_ids: [participantId], is_group: false })
    return toConversation(res.conversation)
  },
  /** Newest page first from the API; returned oldest → newest. */
  getMessages: async (conversationId: string, offset = 0) => {
    const res = await api.get<{ messages?: Message[] } | Message[]>(`/chat/conversations/${conversationId}/messages?limit=${PAGE_SIZE}&offset=${offset}`)
    return Array.isArray(res) ? res : res.messages ?? []
  },
  sendMessage: async (conversationId: string, content: string, replyToId?: string | null) => {
    const res = await api.post<{ message: Message }>('/chat/messages', {
      conversation_id: conversationId, content, message_type: 'text', reply_to_id: replyToId ?? null,
    })
    return res.message
  },
  uploadFile: async (conversationId: string, file: File) => {
    const form = new FormData()
    form.append('conversation_id', conversationId)
    form.append('message_type', file.type.startsWith('image/') ? 'image' : 'file')
    form.append('file', file)
    const token = getToken()
    const res = await fetch(`${BASE_URL}/chat/upload-file`, {
      method: 'POST', body: form, headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.detail || `Upload failed (${res.status})`)
    return data.message as Message
  },
  markRead: (conversationId: string) => api.post(`/chat/conversations/${conversationId}/mark-read`, {}),
}
