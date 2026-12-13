import { createContext, useContext, useMemo, useState } from 'react'
import { authService } from '../services/auth/mockAuthService'
import { changeLanguage } from '../i18n/index'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession())

  const value = useMemo(
    () => ({
      user,
      async login(email, password) {
        const nextUser = await authService.login(email, password)
        setUser(nextUser)
        const preferredLanguage =
          localStorage.getItem(`nexora.userLanguage.${nextUser.id}`) ||
          nextUser.preferredLanguage ||
          'en'
        await changeLanguage(preferredLanguage, nextUser.id)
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
