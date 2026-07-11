import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../api/client'
import type { AuthUser, LoginRequest, RegisterRequest } from '../api/client'
import { AuthContext } from './auth-context'

const STORAGE_KEY = 'gig-bartending-auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      setUser(parsed.user)
      setToken(parsed.token)
    }
  }, [])

  const persist = (token: string, user: AuthUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }))
    setToken(token)
    setUser(user)
  }

  const login = async (data: LoginRequest) => {
    setIsLoading(true)
    try {
      const response = await authApi.login(data)
      persist(response.token, response.user)
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (data: RegisterRequest) => {
    setIsLoading(true)
    try {
      const response = await authApi.register(data)
      persist(response.token, response.user)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
