const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'

export interface AuthUser {
  id: string
  email: string
  role: 'Bartender' | 'Venue'
  firstName: string | null
  lastName: string | null
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  role: 'Bartender' | 'Venue'
  firstName?: string
  lastName?: string
  phoneNumber?: string
}

export interface Shift {
  id: number
  venueId: string
  venueName: string | null
  title: string
  description: string | null
  shiftDate: string
  startTime: string
  endTime: string
  hourlyRate: number
  location: string
  status: string
  requestedBy: string[]
  requests: ShiftRequestSummary[]
  acceptedBy: string | null
  acceptedByName: string | null
  createdAt: string
  updatedAt: string
}

export interface ShiftRequestSummary {
  bartenderId: string
  bartenderName: string | null
  status: string
}

export interface CreateShiftRequest {
  title: string
  description?: string
  shiftDate: string
  startTime: string
  endTime: string
  hourlyRate: number
  location: string
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const message = body?.message ?? body?.errors?.join(', ') ?? `Request failed (${response.status})`
    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

export const authApi = {
  login: (data: LoginRequest) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: RegisterRequest) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
}

export const shiftsApi = {
  list: (params: { status?: string } = {}) => {
    const query = params.status ? `?status=${encodeURIComponent(params.status)}` : ''
    return request<{ shifts: Shift[] }>(`/shifts${query}`)
  },
  create: (data: CreateShiftRequest, token: string) =>
    request<Shift>('/shifts', { method: 'POST', body: JSON.stringify(data) }, token),
  cancel: (id: number, token: string) =>
    request<{ success: boolean }>(`/shifts/${id}`, { method: 'DELETE' }, token),
  requestShift: (id: number, token: string) =>
    request<{ success: boolean; shift: Shift }>(`/shifts/${id}/request`, { method: 'POST' }, token),
  accept: (id: number, bartenderId: string, token: string) =>
    request<{ success: boolean; shift: Shift }>(
      `/shifts/${id}/accept`,
      { method: 'POST', body: JSON.stringify({ bartenderId }) },
      token,
    ),
  reject: (id: number, bartenderId: string, token: string) =>
    request<{ success: boolean; shift: Shift }>(
      `/shifts/${id}/reject`,
      { method: 'POST', body: JSON.stringify({ bartenderId }) },
      token,
    ),
}
