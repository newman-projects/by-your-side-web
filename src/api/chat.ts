import { api } from './client'

export interface ChatUser { id: string; full_name: string; avatar_url?: string; email: string }
export interface Conversation {
  id: string
  participants: ChatUser[]
  last_message?: string
  last_message_at?: string
  unread_count: number
}
export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  sender?: ChatUser
  content: string
  message_type: 'text' | 'media'
  file_url?: string
  created_at: string
  is_read: boolean
}

// ── Backend shapes (routes/chat.py) ──────────────────────────
// Every endpoint wraps its data ({conversations}, {messages}, {users}, {message},
// {conversation}); participants are membership rows with the person in `user`;
// last_message is a whole message row.
interface RawParticipant { user_id?: string; user?: ChatUser | null }
interface RawConversation {
  id: string
  participants?: (RawParticipant | ChatUser)[]
  last_message?: { content?: string; created_at?: string } | string | null
  last_message_at?: string
  updated_at?: string
  unread_count?: number
}

function toChatUser(p: RawParticipant | ChatUser): ChatUser | null {
  if ('user' in p || 'user_id' in p) return (p as RawParticipant).user ?? null
  return (p as ChatUser).id ? (p as ChatUser) : null
}

function toConversation(c: RawConversation): Conversation {
  const last = c.last_message
  return {
    id: c.id,
    participants: (c.participants ?? []).map(toChatUser).filter((u): u is ChatUser => !!u),
    last_message: typeof last === 'string' ? last : last?.content ?? undefined,
    last_message_at: c.last_message_at ?? (typeof last === 'object' ? last?.created_at : undefined) ?? c.updated_at,
    unread_count: c.unread_count ?? 0,
  }
}

export const chatApi = {
  searchUsers: async (query: string) => {
    const res = await api.get<{ users?: ChatUser[] } | ChatUser[]>(`/chat/users/search?query=${encodeURIComponent(query)}`)
    return Array.isArray(res) ? res : res.users ?? []
  },
  listConversations: async () => {
    const res = await api.get<{ conversations?: RawConversation[] } | RawConversation[]>('/chat/conversations')
    return (Array.isArray(res) ? res : res.conversations ?? []).map(toConversation)
  },
  createConversation: async (participantId: string) => {
    const res = await api.post<{ conversation: RawConversation }>('/chat/conversations', { participant_ids: [participantId], is_group: false })
    return toConversation(res.conversation)
  },
  getMessages: async (conversationId: string) => {
    const res = await api.get<{ messages?: Message[] } | Message[]>(`/chat/conversations/${conversationId}/messages`)
    return Array.isArray(res) ? res : res.messages ?? []
  },
  sendMessage: async (conversationId: string, content: string) => {
    const res = await api.post<{ message: Message }>('/chat/messages', { conversation_id: conversationId, content, message_type: 'text' })
    return res.message
  },
  markRead: (conversationId: string) => api.post(`/chat/conversations/${conversationId}/mark-read`, {}),
}
