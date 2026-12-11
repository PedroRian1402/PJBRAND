import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

let csrfToken: string | null = null

// Obter o token CSRF da sessão PHP.
export async function initializeCsrfToken(): Promise<void> {
  const response = await api.get<{
    success: boolean
    data: {
      token: string
    }
  }>('/csrf-token')

  csrfToken = response.data.data.token
}

// Enviar o token automaticamente nos pedidos que alteram dados.
api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase()

  if (['post', 'put', 'patch', 'delete'].includes(method ?? '')) {
    if (!csrfToken) {
      await initializeCsrfToken()
    }

    if (csrfToken) {
      config.headers.set('X-CSRF-Token', csrfToken)
    }
  }

  return config
})

export default api