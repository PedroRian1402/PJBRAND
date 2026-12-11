import { initializeCsrfToken } from '../services/api'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import {
  type AuthUser,
  register as registerService,
  login as loginService,
  getMe,
  updateProfile as updateProfileService,
  updatePassword as updatePasswordService,
  logout as logoutService,
} from '../services/authService'

type AuthContextType = {
  user: AuthUser | null
  loading: boolean
  register: (
    nome: string,
    email: string,
    password: string,
  ) => Promise<AuthUser>
  login: (email: string, password: string) => Promise<AuthUser>
  updateProfile: (nome: string, email: string) => Promise<AuthUser>
  updatePassword: (
    passwordAtual: string,
    novaPassword: string,
    confirmarPassword: string,
  ) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkSession() {
      try {
        await initializeCsrfToken()

        const authenticatedUser = await getMe()
        setUser(authenticatedUser)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])

  async function register(
    nome: string,
    email: string,
    password: string,
  ): Promise<AuthUser> {
    return await registerService(nome, email, password)
  }

  async function login(
    email: string,
    password: string,
  ): Promise<AuthUser> {
    const authenticatedUser = await loginService(email, password)
    setUser(authenticatedUser)
    return authenticatedUser
  }

  async function updateProfile(
    nome: string,
    email: string,
  ): Promise<AuthUser> {
    const updatedUser = await updateProfileService(nome, email)
    setUser(updatedUser)
    return updatedUser
  }

  async function updatePassword(
    passwordAtual: string,
    novaPassword: string,
    confirmarPassword: string,
  ): Promise<void> {
    await updatePasswordService(
      passwordAtual,
      novaPassword,
      confirmarPassword,
    )
  }

  async function logout(): Promise<void> {
    await logoutService()
    setUser(null)
    await initializeCsrfToken()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        updateProfile,
        updatePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.')
  }

  return context
}
