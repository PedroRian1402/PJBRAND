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
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  // Verificar se já existe uma sessão quando a aplicação abre
  useEffect(() => {
    async function checkSession() {
      try {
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

  // Registar um novo cliente
  async function register(
    nome: string,
    email: string,
    password: string,
  ): Promise<AuthUser> {
    return await registerService(nome, email, password)
  }

  // Iniciar sessão
  async function login(
    email: string,
    password: string,
  ): Promise<AuthUser> {
    const authenticatedUser = await loginService(email, password)

    setUser(authenticatedUser)

    return authenticatedUser
  }

  // Terminar sessão
  async function logout(): Promise<void> {
    await logoutService()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Hook para utilizar a autenticação nos componentes
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.')
  }

  return context
}
