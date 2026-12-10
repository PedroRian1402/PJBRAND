import api from './api'

export type AdminOrderStatus =
    | 'pendente'
    | 'em_preparacao'
    | 'enviada'
    | 'em_distribuicao'
    | 'entregue'
    | 'cancelada'

export interface AdminOrder {
    id: number
    user_id: number
    cliente_nome: string
    cliente_email: string
    data: string
    estado: AdminOrderStatus
    total: number
    metodo_pagamento: string | null
    estado_pagamento: string | null
}

export interface AdminOrderItem {
    product_id: number
    produto: string | null
    quantidade: number
    preco_unitario: number
    subtotal: number
}

export interface AdminOrderDetail extends AdminOrder {
    telefone_contacto: string | null
    morada_envio: string
    codigo_postal: string
    cidade: string
    pais: string
    subtotal: number
    custo_envio: number
    valor_pagamento: number | null
    referencia_pagamento: string | null
    data_pagamento: string | null
    items: AdminOrderItem[]
}

interface ApiResponse<T> {
    success: boolean
    message?: string
    data: T
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
    const response = await api.get<ApiResponse<AdminOrder[]>>(
        '/admin/orders'
    )

    return response.data.data
}

export async function getAdminOrder(
    id: number
): Promise<AdminOrderDetail> {
    const response = await api.get<ApiResponse<AdminOrderDetail>>(
        '/admin/orders',
        {
            params: { id },
        }
    )

    return response.data.data
}

export async function updateAdminOrderStatus(
    id: number,
    estado: AdminOrderStatus
): Promise<void> {
    await api.patch<ApiResponse<null>>(
        '/admin/orders',
        {
            id,
            estado,
        }
    )
}
