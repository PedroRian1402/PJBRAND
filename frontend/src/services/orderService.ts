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

export interface OrderItem {
    product_id: number
    produto: string | null
    quantidade: number
    preco_unitario: number
    subtotal: number
}

export interface Order {
    id: number
    data: string
    estado: string
    subtotal: number
    custo_envio: number
    total: number
    morada_envio: string
    codigo_postal: string
    cidade: string
    pais: string
    metodo_pagamento: string | null
    estado_pagamento: string | null
    items: OrderItem[]
}

interface OrderHistoryResponse {
    success: boolean
    data: Order[]
}

export async function getOrderHistory(): Promise<Order[]> {
    const response = await api.get<OrderHistoryResponse>('/orders')

    return response.data.data
}
