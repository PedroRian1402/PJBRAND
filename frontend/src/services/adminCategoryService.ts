import api from './api'

export type AdminCategory = {
  id: number
  nome: string
  descricao: string | null
  ativo: number
  created_at: string
  produtos_ativos: number
}

export type AdminCategoryData = {
  nome: string
  descricao: string
}

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const response = await api.get<ApiResponse<AdminCategory[]>>(
    '/admin/categories'
  )

  return response.data.data
}

export async function createCategory(
  category: AdminCategoryData
): Promise<void> {
  await api.post<ApiResponse<{ id: number }>>(
    '/admin/categories',
    category
  )
}

export async function updateCategory(
  id: number,
  category: AdminCategoryData
): Promise<void> {
  await api.put<ApiResponse<null>>('/admin/categories', {
    id,
    ...category,
  })
}

export async function updateCategoryStatus(
  id: number,
  ativo: 0 | 1
): Promise<void> {
  await api.patch<ApiResponse<null>>('/admin/categories', {
    id,
    ativo,
  })
}
