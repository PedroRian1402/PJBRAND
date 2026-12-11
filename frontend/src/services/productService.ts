import api from './api'

export type ApiProduct = {
  id: number
  categoria_id: number
  nome: string
  descricao: string | null
  preco: string | number
  imagem: string | null
  stock: number
  ativo: number
  destaque: number
  categoria_nome: string
}

type ApiResponse<T> = {
  success: boolean
  data: T
}

export async function getProducts(): Promise<ApiProduct[]> {
  const response = await api.get<ApiResponse<ApiProduct[]>>('/products')

  return response.data.data
}
