import { createContext } from 'react'
import type { AuthUser, LoginRequest, RegisterRequest } from '../api/client'

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  login: (data: LoginRequest) => Promise<void>
  signup: (data: RegisterRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
