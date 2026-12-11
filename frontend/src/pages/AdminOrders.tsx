import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

import {
    type AdminOrder,
    type AdminOrderDetail,
    type AdminOrderStatus,
    getAdminOrders,
    getAdminOrder,
    updateAdminOrderStatus,
} from '../services/adminOrderService'

import './AdminOrders.css'
import ConfirmDialog from '../components/ConfirmDialog'

const orderStatuses: { value: AdminOrderStatus; label: string }[] = [
    { value: 'pendente', label: 'Pendente' },
    { value: 'em_preparacao', label: 'Em preparação' },
    { value: 'enviada', label: 'Enviada' },
    { value: 'em_distribuicao', label: 'Em distribuição' },
    { value: 'entregue', label: 'Entregue' },
    { value: 'cancelada', label: 'Cancelada' },
]

function formatPrice(value: number): string {
    return new Intl.NumberFormat('pt-PT', {
        style: 'currency',
        currency: 'EUR',
    }).format(value)
}

function formatDate(value: string): string {
    const date = new Date(value.replace(' ', 'T'))

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat('pt-PT', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(date)
}

function getStatusLabel(status: string): string {
    return orderStatuses.find(item => item.value === status)?.label ?? status
}

function getPaymentMethodLabel(method: string | null): string {
    if (method === 'cartao') return 'Cartão'
    if (method === 'referencia') return 'Referência'
    if (method === 'contra_entrega') return 'Pagamento contra entrega'

    return method ?? 'Não disponível'
}

function getPaymentStatusLabel(status: string | null): string {
    if (status === 'pendente') return 'Pendente'
    if (status === 'aprovado') return 'Aprovado'
    if (status === 'recusado') return 'Recusado'
    if (status === 'reembolsado') return 'Reembolsado'

    return status ?? 'Não disponível'
}

function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
            return 'A sua sessão expirou. Inicie sessão novamente.'
        }

        if (error.response?.status === 403) {
            return 'Não tem permissões para aceder a esta área.'
        }

        return error.response?.data?.message
            ?? 'Ocorreu um erro ao comunicar com o servidor.'
    }

    return 'Ocorreu um erro inesperado.'
}

function AdminOrders() {
    const [orders, setOrders] = useState<AdminOrder[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')

    const [selectedOrder, setSelectedOrder] = useState<AdminOrderDetail | null>(null)
    const [detailLoading, setDetailLoading] = useState(false)
    const [detailError, setDetailError] = useState('')

    const [newStatus, setNewStatus] = useState<AdminOrderStatus>('pendente')
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')
    const [updateError, setUpdateError] = useState('')
    const [confirmationStep, setConfirmationStep] = useState<
        'cancel-warning' | 'status-change' | null
    >(null)

    async function loadOrders() {
        try {
            setLoading(true)
            setError('')

            const data = await getAdminOrders()
            setOrders(data)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getAdminOrders()
            .then((data) => {
                setError('')
                setOrders(data)
            })
            .catch((err) => {
                setError(getErrorMessage(err))
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const searchValue = search.trim().toLowerCase()

            const matchesSearch =
                !searchValue ||
                String(order.id).includes(searchValue) ||
                order.cliente_nome.toLowerCase().includes(searchValue) ||
                order.cliente_email.toLowerCase().includes(searchValue)

            const matchesStatus =
                !statusFilter || order.estado === statusFilter

            return matchesSearch && matchesStatus
        })
    }, [orders, search, statusFilter])

    async function openOrderDetails(id: number) {
        try {
            setSelectedOrder(null)
            setDetailLoading(true)
            setDetailError('')
            setSuccess('')
            setUpdateError('')

            const detail = await getAdminOrder(id)

            setSelectedOrder(detail)
            setNewStatus(detail.estado)
        } catch (err) {
            setDetailError(getErrorMessage(err))
        } finally {
            setDetailLoading(false)
        }
    }

    function closeOrderDetails() {
        setSelectedOrder(null)
        setDetailError('')
        setUpdateError('')
        setSuccess('')
    }

    function handleUpdateStatus() {
        if (!selectedOrder || newStatus === selectedOrder.estado) {
            return
        }

        if (newStatus === 'cancelada') {
            setConfirmationStep('cancel-warning')
        } else {
            setConfirmationStep('status-change')
        }
    }

    async function confirmUpdateStatus() {
        if (confirmationStep === 'cancel-warning') {
            setConfirmationStep('status-change')
            return
        }

        if (!selectedOrder || newStatus === selectedOrder.estado) {
            setConfirmationStep(null)
            return
        }

        try {
            setSaving(true)
            setUpdateError('')
            setSuccess('')

            await updateAdminOrderStatus(selectedOrder.id, newStatus)

            const updatedDetail = await getAdminOrder(selectedOrder.id)

            setSelectedOrder(updatedDetail)
            setNewStatus(updatedDetail.estado)

            await loadOrders()

            setSuccess('Estado da encomenda atualizado com sucesso.')
        } catch (err) {
            setUpdateError(getErrorMessage(err))
        } finally {
            setSaving(false)
            setConfirmationStep(null)
        }
    }

    const canCancelOrder =
        selectedOrder?.estado === 'pendente' ||
        selectedOrder?.estado === 'em_preparacao'

    const canChangeStatus =
        selectedOrder !== null &&
        selectedOrder.estado !== 'cancelada'

    return (
        <main className="admin-orders-page">
            <section className="admin-orders-header">
                <div className="container">
                    <span className="text-uppercase small fw-semibold">
                        Administração
                    </span>
                    <h1>Gestão de encomendas</h1>
                    <p>
                        Consulte encomendas, acompanhe os pagamentos e atualize os estados.
                    </p>
                </div>
            </section>

            <section className="admin-orders-content container">
                <div className="admin-orders-toolbar">
                    <div>
                        <h2>Encomendas</h2>
                        <p>
                            {orders.length} encomenda(s) registada(s)
                        </p>
                    </div>

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => void loadOrders()}
                        disabled={loading}
                    >
                        <i className="bi bi-arrow-clockwise me-2" />
                        Atualizar
                    </button>
                </div>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <div className="admin-orders-filters">
                    <div className="admin-orders-search">
                        <i className="bi bi-search" />
                        <input
                            type="search"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Pesquisar por número, cliente ou email..."
                            aria-label="Pesquisar encomendas"
                        />
                    </div>

                    <select
                        className="form-select admin-orders-status-filter"
                        value={statusFilter}
                        onChange={event => setStatusFilter(event.target.value)}
                        aria-label="Filtrar por estado"
                    >
                        <option value="">Todos os estados</option>
                        {orderStatuses.map(status => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border" role="status">
                            <span className="visually-hidden">A carregar...</span>
                        </div>
                        <p className="mt-3">A carregar encomendas...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="admin-orders-empty">
                        <i className="bi bi-receipt" />
                        <h3>Não foram encontradas encomendas</h3>
                        <p>
                            Experimente alterar os critérios de pesquisa ou o filtro de estado.
                        </p>
                    </div>
                ) : (
                    <div className="admin-orders-table-wrapper">
                        <table className="table admin-orders-table align-middle">
                            <thead>
                                <tr>
                                    <th>Encomenda</th>
                                    <th>Cliente</th>
                                    <th>Data</th>
                                    <th>Total</th>
                                    <th>Pagamento</th>
                                    <th>Estado</th>
                                    <th className="text-end">Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map(order => (
                                    <tr key={order.id}>
                                        <td>
                                            <strong>#{order.id}</strong>
                                        </td>
                                        <td>
                                            <strong>{order.cliente_nome}</strong>
                                            <small className="d-block">
                                                {order.cliente_email}
                                            </small>
                                        </td>
                                        <td>{formatDate(order.data)}</td>
                                        <td>
                                            <strong>{formatPrice(order.total)}</strong>
                                        </td>
                                        <td>
                                            <span>{getPaymentMethodLabel(order.metodo_pagamento)}</span>
                                            <small className="d-block">
                                                {getPaymentStatusLabel(order.estado_pagamento)}
                                            </small>
                                        </td>
                                        <td>
                                            <span className={`admin-order-status ${order.estado}`}>
                                                {getStatusLabel(order.estado)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="admin-order-actions">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => void openOrderDetails(order.id)}
                                                >
                                                    <i className="bi bi-eye me-1" />
                                                    Ver
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {(detailLoading || detailError || selectedOrder) && (
                    <section className="admin-order-detail">
                        <div className="admin-order-detail-heading">
                            <h2>
                                {selectedOrder
                                    ? `Detalhes da encomenda #${selectedOrder.id}`
                                    : 'Detalhes da encomenda'}
                            </h2>

                            <button
                                type="button"
                                className="admin-close-button"
                                onClick={closeOrderDetails}
                                aria-label="Fechar detalhes"
                            >
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>

                        {detailLoading && (
                            <div className="text-center py-4">
                                <div className="spinner-border" role="status">
                                    <span className="visually-hidden">A carregar...</span>
                                </div>
                                <p className="mt-2">A carregar detalhes...</p>
                            </div>
                        )}

                        {detailError && (
                            <div className="alert alert-danger">{detailError}</div>
                        )}

                        {selectedOrder && !detailLoading && (
                            <>
                                <div className="admin-order-detail-grid">
                                    <div className="admin-order-info-card">
                                        <h3>Dados do cliente</h3>
                                        <p><strong>Nome:</strong> {selectedOrder.cliente_nome}</p>
                                        <p><strong>Email:</strong> {selectedOrder.cliente_email}</p>
                                        <p>
                                            <strong>Telefone:</strong>{' '}
                                            {selectedOrder.telefone_contacto ?? 'Não disponível'}
                                        </p>
                                    </div>

                                    <div className="admin-order-info-card">
                                        <h3>Morada de envio</h3>
                                        <p>{selectedOrder.morada_envio}</p>
                                        <p>
                                            {selectedOrder.codigo_postal} {selectedOrder.cidade}
                                        </p>
                                        <p>{selectedOrder.pais}</p>
                                    </div>

                                    <div className="admin-order-info-card">
                                        <h3>Pagamento</h3>
                                        <p>
                                            <strong>Método:</strong>{' '}
                                            {getPaymentMethodLabel(selectedOrder.metodo_pagamento)}
                                        </p>
                                        <p>
                                            <strong>Estado:</strong>{' '}
                                            {getPaymentStatusLabel(selectedOrder.estado_pagamento)}
                                        </p>
                                        <p>
                                            <strong>Valor:</strong>{' '}
                                            {selectedOrder.valor_pagamento !== null
                                                ? formatPrice(selectedOrder.valor_pagamento)
                                                : 'Não disponível'}
                                        </p>
                                        {selectedOrder.referencia_pagamento && (
                                            <p>
                                                <strong>Referência:</strong>{' '}
                                                {selectedOrder.referencia_pagamento}
                                            </p>
                                        )}
                                        {selectedOrder.data_pagamento && (
                                            <p>
                                                <strong>Data:</strong>{' '}
                                                {formatDate(selectedOrder.data_pagamento)}
                                            </p>
                                        )}
                                    </div>

                                    <div className="admin-order-info-card">
                                        <h3>Dados da encomenda</h3>
                                        <p><strong>Data:</strong> {formatDate(selectedOrder.data)}</p>
                                        <p>
                                            <strong>Estado:</strong>{' '}
                                            {getStatusLabel(selectedOrder.estado)}
                                        </p>
                                    </div>
                                </div>

                                <h3 className="admin-order-items-title">
                                    Produtos encomendados
                                </h3>

                                <div className="admin-order-items-wrapper">
                                    <table className="table admin-order-items-table">
                                        <thead>
                                            <tr>
                                                <th>Produto</th>
                                                <th>Preço unitário</th>
                                                <th>Quantidade</th>
                                                <th>Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedOrder.items.map((item, index) => (
                                                <tr key={`${item.product_id}-${index}`}>
                                                    <td>{item.produto ?? 'Produto indisponível'}</td>
                                                    <td>{formatPrice(item.preco_unitario)}</td>
                                                    <td>{item.quantidade}</td>
                                                    <td>{formatPrice(item.subtotal)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="admin-order-totals">
                                    <p>
                                        <span>Subtotal</span>
                                        <strong>{formatPrice(selectedOrder.subtotal)}</strong>
                                    </p>
                                    <p>
                                        <span>Envio</span>
                                        <strong>{formatPrice(selectedOrder.custo_envio)}</strong>
                                    </p>
                                    <p className="admin-order-grand-total">
                                        <span>Total</span>
                                        <strong>{formatPrice(selectedOrder.total)}</strong>
                                    </p>
                                </div>

                                <div className="admin-order-status-editor">
                                    <div>
                                        <label htmlFor="admin-order-new-status">
                                            Alterar estado da encomenda
                                        </label>
                                        <select
                                            id="admin-order-new-status"
                                            className="form-select"
                                            value={newStatus}
                                            onChange={event =>
                                                setNewStatus(event.target.value as AdminOrderStatus)
                                            }
                                            disabled={!canChangeStatus || saving}
                                        >
                                            {orderStatuses.map(status => (
                                                <option
                                                    key={status.value}
                                                    value={status.value}
                                                    disabled={
                                                        status.value === 'cancelada' &&
                                                        !canCancelOrder
                                                    }
                                                >
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                        {selectedOrder.estado === 'cancelada' && (
                                            <small>
                                                Uma encomenda cancelada não pode ser reativada.
                                            </small>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={() => void handleUpdateStatus()}
                                        disabled={
                                            saving ||
                                            !canChangeStatus ||
                                            newStatus === selectedOrder.estado
                                        }
                                    >
                                        {saving ? 'A guardar...' : 'Guardar estado'}
                                    </button>
                                </div>

                                {updateError && (
                                    <div className="alert alert-danger mt-3">
                                        {updateError}
                                    </div>
                                )}

                                {success && (
                                    <div className="alert alert-success mt-3">
                                        {success}
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                )}
            </section>

            {confirmationStep !== null && selectedOrder && (
                <ConfirmDialog
                    title={
                        confirmationStep === 'cancel-warning'
                            ? 'Atenção: cancelar encomenda'
                            : 'Confirmar alteração de estado'
                    }
                    message={
                        confirmationStep === 'cancel-warning'
                            ? 'Tens a certeza de que pretendes cancelar esta encomenda? Esta operação irá repor o stock dos produtos e não poderá ser revertida.'
                            : `Confirma a alteração do estado da encomenda #${selectedOrder.id} para "${getStatusLabel(newStatus)}"?`
                    }
                    confirmText={
                        confirmationStep === 'cancel-warning'
                            ? 'Continuar'
                            : newStatus === 'cancelada'
                                ? 'Cancelar encomenda'
                                : 'Confirmar alteração'
                    }
                    variant="danger"
                    loading={saving}
                    onConfirm={confirmUpdateStatus}
                    onCancel={() => setConfirmationStep(null)}
                />
            )}
        </main>
    )
}

export default AdminOrders
