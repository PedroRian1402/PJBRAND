import api from './api'

export type AdminUserRole = 'cliente' | 'administrador'

export interface AdminUser {
    id: number
    nome: string
    email: string
    tipo_utilizador: AdminUserRole
    ativo: number
    created_at: string
    total_encomendas: number
}

export interface AdminUserDetail extends AdminUser {
    updated_at: string
}

export interface AdminUserChanges {
    tipo_utilizador?: AdminUserRole
    ativo?: 0 | 1
}

interface ApiResponse<T> {
    success: boolean
    message?: string
    data: T
}

export async function getAdminUsers(): Promise<AdminUser[]> {
    const response = await api.get<ApiResponse<AdminUser[]>>(
        '/admin/users'
    )

    return response.data.data
}

export async function getAdminUser(
    id: number
): Promise<AdminUserDetail> {
    const response = await api.get<ApiResponse<AdminUserDetail>>(
        '/admin/users',
        {
            params: { id }
        }
    )

    return response.data.data
}

export async function updateAdminUser(
    id: number,
    changes: AdminUserChanges
): Promise<void> {
    await api.patch<ApiResponse<null>>(
        '/admin/users',
        {
            id,
            ...changes
        }
    )
}
