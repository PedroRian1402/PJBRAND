import api from './api'

export type Address = {
  id: number
  morada: string
  codigo_postal: string
  cidade: string
  pais: string
}

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
}

// Consultar os endereços do utilizador autenticado
export async function getAddresses(): Promise<Address[]> {
  const response = await api.get<ApiResponse<Address[]>>('/addresses')

  return response.data.data
}

// Adicionar um novo endereço
export async function createAddress(
  morada: string,
  codigoPostal: string,
  cidade: string,
  pais: string,
): Promise<Address> {
  const response = await api.post<ApiResponse<Address>>('/addresses', {
    morada,
    codigo_postal: codigoPostal,
    cidade,
    pais,
  })

  return response.data.data
}


// Atualizar um endereço existente
export async function updateAddress(
  id: number,
  morada: string,
  codigoPostal: string,
  cidade: string,
  pais: string,
): Promise<Address> {
  const response = await api.put<ApiResponse<Address>>('/addresses', {
    id,
    morada,
    codigo_postal: codigoPostal,
    cidade,
    pais,
  })

  return response.data.data
}

// Eliminar um endereço existente
export async function deleteAddress(id: number): Promise<void> {
  await api.delete('/addresses', {
    data: { id },
  })
}

