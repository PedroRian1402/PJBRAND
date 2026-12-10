
import api from './api'

export interface CreateOrderItem {
  product_id: number
  quantity: number
}

export interface CreateOrderRequest {
  telefone_contacto: string
  morada_envio: string
  codigo_postal: string
  cidade: string
  pais: string
  metodo: 'cartao' | 'referencia' | 'contra_entrega'
  items: CreateOrderItem[]
}

export interface CreateOrderResponse {
  order_id: number
  subtotal: number
  custo_envio: number
  total: number
  metodo: string
  pagamento_estado: string
  referencia: string | null
}

interface ApiOrderResponse {
  success: boolean
  message: string
  data: CreateOrderResponse
}

export async function createOrder(
  orderData: CreateOrderRequest
): Promise<CreateOrderResponse> {
  const response = await api.post<ApiOrderResponse>(
    '/orders',
    orderData
  )

  return response.data.data
}
