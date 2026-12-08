import api from './api'

export type ApiCategory = {
  id: number
  nome: string
  descricao: string | null
}

type ApiResponse<T> = {
  success: boolean
  data: T
}

export async function getCategories(): Promise<ApiCategory[]> {
  const response = await api.get<ApiResponse<ApiCategory[]>>('/categories')

  return response.data.data
}
