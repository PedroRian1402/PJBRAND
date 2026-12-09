import api from './api'

export type AuthUser = {
  id: number
  nome: string
  email: string
  tipo_utilizador: 'cliente' | 'administrador'
}

type AuthResponse = {
  success: boolean
  message: string
  data: AuthUser
}

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

// Registar um novo cliente
export async function register(
  nome: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  const response = await api.post<AuthResponse>('/register', {
    nome,
    email,
    password,
  })

  return response.data.data
}

// Iniciar sessão
export async function login(
  email: string,
  password: string,
): Promise<AuthUser> {
  const response = await api.post<AuthResponse>('/login', {
    email,
    password,
  })

  return response.data.data
}

// Consultar utilizador autenticado
export async function getMe(): Promise<AuthUser> {
  const response = await api.get<ApiResponse<AuthUser>>('/me')

  return response.data.data
}

// Atualizar nome e email
export async function updateProfile(
  nome: string,
  email: string,
): Promise<AuthUser> {
  const response = await api.put<AuthResponse>('/me', {
    nome,
    email,
  })

  return response.data.data
}

// Alterar palavra-passe
export async function updatePassword(
  passwordAtual: string,
  novaPassword: string,
  confirmarPassword: string,
): Promise<void> {
  await api.put('/me/password', {
    password_atual: passwordAtual,
    nova_password: novaPassword,
    confirmar_password: confirmarPassword,
  })
}

// Terminar sessão
export async function logout(): Promise<void> {
  await api.post('/logout')
}
