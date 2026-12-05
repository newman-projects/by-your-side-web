import { api } from './client'

// These shapes match by-your-side-be/routes/admin.py.

export interface AdminUser {
  id: string
  email: string
  full_name: string | null
  phone_number?: string | null
  is_admin: boolean
  is_verified?: boolean
  status?: string
  created_at: string
  avatar_url?: string | null
}

export interface DashboardSummary {
  total_users: number
  total_revenue: number
  donations_revenue: number
  services_revenue: number
  active_volunteers: number
  total_articles: number
}

export interface MonthPoint {
  month: string // "YYYY-MM"
  label: string
  count?: number
  revenue?: number
}

export interface UsersPerMonthResponse { data: MonthPoint[]; total_users: number }
export interface RevenueResponse { data: MonthPoint[]; total_revenue: number }

export interface UsersPage {
  users: AdminUser[]
  total: number
  skip: number
  limit: number
  has_more: boolean
}

export interface AdminUserDetails {
  user: AdminUser
  purchased_services: Array<{
    id: string
    paid_at?: string | null
    payment_plans?: { title: string; tag?: string; amount: number } | null
  }>
  donations: Array<{ id: string; amount: number; is_monthly: boolean; is_paid: boolean; paid_at?: string | null; created_at?: string }>
  volunteer_applications: Array<{ id: string; profession?: string; volunteer_interests?: string[]; status: string; created_at: string }>
  articles: Array<{ id: string; title: string; subtitle?: string; created_at: string }>
  payments: Array<{ id: string; provider: string; amount: number; status: string; created_at: string }>
  statistics: {
    total_spent: number
    total_donations: number
    services_purchased: number
    donations_count: number
    volunteer_applications: number
    articles_written: number
  }
}

export const adminApi = {
  summary: () => api.get<DashboardSummary>('/admin/dashboard/summary'),
  usersPerMonth: () => api.get<UsersPerMonthResponse>('/admin/analytics/users-per-month'),
  donationsRevenue: () => api.get<RevenueResponse>('/admin/analytics/donations-revenue'),
  servicesRevenue: () => api.get<RevenueResponse>('/admin/analytics/services-revenue'),
  listUsers: (params: { search?: string; skip?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams()
    if (params.search) qs.set('search', params.search)
    if (params.skip !== undefined) qs.set('skip', String(params.skip))
    if (params.limit !== undefined) qs.set('limit', String(params.limit))
    const q = qs.toString()
    return api.get<UsersPage>(`/admin/users${q ? '?' + q : ''}`)
  },
  getUser: (id: string) => api.get<AdminUserDetails>(`/admin/users/${id}`),
  setAdmin: (id: string, is_admin: boolean) => api.patch(`/admin/users/${id}/admin`, { is_admin }),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
}
