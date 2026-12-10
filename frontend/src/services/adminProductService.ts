import api from './api'
import type { ApiProduct } from './productService'

export type AdminProductData = {
  categoria_id: number
  nome: string
  descricao: string
  preco: number
  imagem: string
  stock: number
}

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
}

export async function getAdminProducts(): Promise<ApiProduct[]> {
  const response = await api.get<ApiResponse<ApiProduct[]>>('/admin/products')

  return response.data.data
}

export async function createProduct(
  product: AdminProductData
): Promise<void> {
  await api.post<ApiResponse<{ id: number }>>('/admin/products', product)
}

export async function updateProduct(
  id: number,
  product: AdminProductData
): Promise<void> {
  await api.put<ApiResponse<null>>('/admin/products', {
    id,
    ...product,
  })
}

export async function updateProductStatus(
  id: number,
  ativo: 0 | 1
): Promise<void> {
  await api.patch<ApiResponse<null>>('/admin/products', {
    id,
    ativo,
  })
}
