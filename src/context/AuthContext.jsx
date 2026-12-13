import { createContext, useContext, useMemo, useState } from 'react'
import { authService } from '../services/auth/mockAuthService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession())

  const value = useMemo(
    () => ({
      user,
      async login(email, password) {
        const nextUser = await authService.login(email, password)
        setUser(nextUser)
        return nextUser
      },
      logout() {
        authService.logout()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider.')
  return context
}
