import api from './api'
import type { ApiProduct } from './productService'

export type AdminProductData = {
  categoria_id: number
  nome: string
  descricao: string
  preco: number
  imagem: File | null
  stock: number
  destaque: 0 | 1
}

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
}

function createProductFormData(product: AdminProductData): FormData {
  const formData = new FormData()

  formData.append('categoria_id', String(product.categoria_id))
  formData.append('nome', product.nome)
  formData.append('descricao', product.descricao)
  formData.append('preco', String(product.preco))
  formData.append('stock', String(product.stock))
  formData.append('destaque', String(product.destaque))

  if (product.imagem) {
    formData.append('imagem', product.imagem)
  }

  return formData
}

export async function getAdminProducts(): Promise<ApiProduct[]> {
  const response = await api.get<ApiResponse<ApiProduct[]>>('/admin/products')

  return response.data.data
}

export async function createProduct(
  product: AdminProductData
): Promise<void> {
  const formData = createProductFormData(product)

  await api.post<ApiResponse<{ id: number }>>(
    '/admin/products',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  )
}

export async function updateProduct(
  id: number,
  product: AdminProductData
): Promise<void> {
  const formData = createProductFormData(product)

  formData.append('id', String(id))
  formData.append('_method', 'PUT')

  await api.post<ApiResponse<null>>(
    '/admin/products',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  )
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