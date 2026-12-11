import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

import {
    type AdminUser,
    type AdminUserDetail,
    type AdminUserRole,
    getAdminUsers,
    getAdminUser,
    updateAdminUser,
} from '../services/adminUserService'


import './AdminUsers.css'
import ConfirmDialog from '../components/ConfirmDialog'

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

function getRoleLabel(role: AdminUserRole): string {
    return role === 'administrador' ? 'Administrador' : 'Cliente'
}

function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
            return 'A sua sessão expirou. Inicie sessão novamente.'
        }

        if (error.response?.status === 403) {
            return 'Não tem permissões para realizar esta operação.'
        }

        if (error.response?.status === 409) {
            return error.response?.data?.message
                ?? 'Não foi possível realizar a alteração.'
        }

        return error.response?.data?.message
            ?? 'Ocorreu um erro ao comunicar com o servidor.'
    }

    return 'Ocorreu um erro inesperado.'
}

function AdminUsers() {
    const { user } = useAuth()

    const [users, setUsers] = useState<AdminUser[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState('')

    const [selectedUser, setSelectedUser] = useState<AdminUserDetail | null>(null)
    const [detailLoading, setDetailLoading] = useState(false)
    const [detailError, setDetailError] = useState('')

    const [newRole, setNewRole] = useState<AdminUserRole>('cliente')
    const [newStatus, setNewStatus] = useState<0 | 1>(1)

    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')
    const [updateError, setUpdateError] = useState('')
    const [confirmationStep, setConfirmationStep] = useState<
        'deactivate' | 'role' | 'activate' | null
    >(null)

    async function loadUsers() {
        try {
            setLoading(true)
            setError('')

            const data = await getAdminUsers()
            setUsers(data)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getAdminUsers()
            .then((data) => {
                setError('')
                setUsers(data)
            })
            .catch((err) => {
                setError(getErrorMessage(err))
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const searchValue = search.trim().toLowerCase()

            const matchesSearch =
                !searchValue ||
                String(user.id).includes(searchValue) ||
                user.nome.toLowerCase().includes(searchValue) ||
                user.email.toLowerCase().includes(searchValue)

            const matchesRole =
                !roleFilter || user.tipo_utilizador === roleFilter

            const matchesStatus =
                !statusFilter ||
                (statusFilter === 'ativo' && user.ativo === 1) ||
                (statusFilter === 'inativo' && user.ativo === 0)

            return matchesSearch && matchesRole && matchesStatus
        })
    }, [users, search, roleFilter, statusFilter])

    async function openUserDetails(id: number) {
        try {
            setSelectedUser(null)
            setDetailLoading(true)
            setDetailError('')
            setSuccess('')
            setUpdateError('')

            const detail = await getAdminUser(id)

            setSelectedUser(detail)
            setNewRole(detail.tipo_utilizador)
            setNewStatus(detail.ativo === 1 ? 1 : 0)
        } catch (err) {
            setDetailError(getErrorMessage(err))
        } finally {
            setDetailLoading(false)
        }
    }

    function closeUserDetails() {
        setSelectedUser(null)
        setDetailError('')
        setUpdateError('')
        setSuccess('')
    }

    function handleUpdateUser() {
        if (!selectedUser) {
            return
        }

        const roleChanged = newRole !== selectedUser.tipo_utilizador
        const statusChanged = newStatus !== selectedUser.ativo

        if (!roleChanged && !statusChanged) {
            return
        }

        if (statusChanged && newStatus === 0) {
            setConfirmationStep('deactivate')
        } else if (roleChanged) {
            setConfirmationStep('role')
        } else if (statusChanged && newStatus === 1) {
            setConfirmationStep('activate')
        }
    }

    async function confirmUpdateUser() {
        if (!selectedUser) {
            setConfirmationStep(null)
            return
        }

        const roleChanged = newRole !== selectedUser.tipo_utilizador
        const statusChanged = newStatus !== selectedUser.ativo

        // Depois de confirmar a desativação, confirmar também a alteração de tipo, se existir.
        if (confirmationStep === 'deactivate' && roleChanged) {
            setConfirmationStep('role')
            return
        }

        // Depois de confirmar a alteração de tipo, confirmar a reativação, se existir.
        if (
            confirmationStep === 'role' &&
            statusChanged &&
            newStatus === 1
        ) {
            setConfirmationStep('activate')
            return
        }

        // Ainda falta confirmar a alteração de tipo após a desativação?
        if (confirmationStep === 'deactivate' && !roleChanged) {
            // Não é necessário outro passo.
        } else if (confirmationStep === 'role' && !roleChanged) {
            // Não é necessário outro passo.
        }

        try {
            setSaving(true)
            setUpdateError('')
            setSuccess('')

            await updateAdminUser(selectedUser.id, {
                ...(roleChanged ? { tipo_utilizador: newRole } : {}),
                ...(statusChanged ? { ativo: newStatus } : {}),
            })

            const updatedDetail = await getAdminUser(selectedUser.id)

            setSelectedUser(updatedDetail)
            setNewRole(updatedDetail.tipo_utilizador)
            setNewStatus(updatedDetail.ativo === 1 ? 1 : 0)

            await loadUsers()

            setSuccess('Utilizador atualizado com sucesso.')
        } catch (err) {
            setUpdateError(getErrorMessage(err))
        } finally {
            setSaving(false)
            setConfirmationStep(null)
        }
    }

    const isCurrentUser = selectedUser?.id === user?.id

    return (
        <main className="admin-users-page">
            <section className="admin-users-header">
                <div className="container">
                    <span className="text-uppercase small fw-semibold">
                        Administração
                    </span>
                    <h1>Gestão de utilizadores</h1>
                    <p>
                        Consulte os utilizadores registados e gira as suas permissões e contas.
                    </p>
                </div>
            </section>

            <section className="admin-users-content container">
                <div className="admin-users-toolbar">
                    <div>
                        <h2>Utilizadores</h2>
                        <p>{users.length} utilizador(es) registado(s)</p>
                    </div>

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => void loadUsers()}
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

                <div className="admin-users-filters">
                    <div className="admin-users-search">
                        <i className="bi bi-search" />
                        <input
                            type="search"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Pesquisar por nome, email ou número..."
                            aria-label="Pesquisar utilizadores"
                        />
                    </div>

                    <select
                        className="form-select"
                        value={roleFilter}
                        onChange={event => setRoleFilter(event.target.value)}
                        aria-label="Filtrar por tipo"
                    >
                        <option value="">Todos os tipos</option>
                        <option value="cliente">Clientes</option>
                        <option value="administrador">Administradores</option>
                    </select>

                    <select
                        className="form-select"
                        value={statusFilter}
                        onChange={event => setStatusFilter(event.target.value)}
                        aria-label="Filtrar por estado"
                    >
                        <option value="">Todos os estados</option>
                        <option value="ativo">Ativos</option>
                        <option value="inativo">Inativos</option>
                    </select>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border" role="status">
                            <span className="visually-hidden">A carregar...</span>
                        </div>
                        <p className="mt-3">A carregar utilizadores...</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="admin-users-empty">
                        <i className="bi bi-people" />
                        <h3>Não foram encontrados utilizadores</h3>
                        <p>
                            Experimente alterar os critérios de pesquisa ou os filtros.
                        </p>
                    </div>
                ) : (
                    <div className="admin-users-table-wrapper">
                        <table className="table admin-users-table align-middle">
                            <thead>
                                <tr>
                                    <th>Utilizador</th>
                                    <th>Email</th>
                                    <th>Tipo</th>
                                    <th>Encomendas</th>
                                    <th>Estado</th>
                                    <th>Registo</th>
                                    <th className="text-end">Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id}>
                                        <td>
                                            <strong>#{user.id} — {user.nome}</strong>
                                        </td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className={`admin-user-role ${user.tipo_utilizador}`}>
                                                {getRoleLabel(user.tipo_utilizador)}
                                            </span>
                                        </td>
                                        <td>{user.total_encomendas}</td>
                                        <td>
                                            <span className={`admin-user-status ${user.ativo === 1 ? 'ativo' : 'inativo'}`}>
                                                {user.ativo === 1 ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </td>
                                        <td>{formatDate(user.created_at)}</td>
                                        <td>
                                            <div className="admin-user-actions">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => void openUserDetails(user.id)}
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

                {(detailLoading || detailError || selectedUser) && (
                    <section className="admin-user-detail">
                        <div className="admin-user-detail-heading">
                            <h2>
                                {selectedUser
                                    ? `Detalhes do utilizador #${selectedUser.id}`
                                    : 'Detalhes do utilizador'}
                            </h2>

                            <button
                                type="button"
                                className="admin-user-close-button"
                                onClick={closeUserDetails}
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

                        {selectedUser && !detailLoading && (
                            <>
                                <div className="admin-user-detail-grid">
                                    <div className="admin-user-info-card">
                                        <h3>Dados do utilizador</h3>
                                        <p><strong>Nome:</strong> {selectedUser.nome}</p>
                                        <p><strong>Email:</strong> {selectedUser.email}</p>
                                        <p><strong>ID:</strong> {selectedUser.id}</p>
                                    </div>

                                    <div className="admin-user-info-card">
                                        <h3>Conta</h3>
                                        <p>
                                            <strong>Tipo:</strong>{' '}
                                            {getRoleLabel(selectedUser.tipo_utilizador)}
                                        </p>
                                        <p>
                                            <strong>Estado:</strong>{' '}
                                            {selectedUser.ativo === 1 ? 'Ativo' : 'Inativo'}
                                        </p>
                                        <p>
                                            <strong>Encomendas:</strong>{' '}
                                            {selectedUser.total_encomendas}
                                        </p>
                                    </div>

                                    <div className="admin-user-info-card">
                                        <h3>Datas</h3>
                                        <p>
                                            <strong>Registo:</strong>{' '}
                                            {formatDate(selectedUser.created_at)}
                                        </p>
                                        <p>
                                            <strong>Última atualização:</strong>{' '}
                                            {formatDate(selectedUser.updated_at)}
                                        </p>
                                    </div>
                                </div>

                                <h3 className="admin-user-edit-title">
                                    Gerir conta e permissões
                                </h3>

                                <div className="admin-user-edit-form">
                                    <div>
                                        <label htmlFor="admin-user-role">
                                            Tipo de utilizador
                                        </label>
                                        <select
                                            id="admin-user-role"
                                            className="form-select"
                                            value={newRole}
                                            onChange={event =>
                                                setNewRole(event.target.value as AdminUserRole)
                                            }
                                            disabled={saving || isCurrentUser}
                                        >
                                            <option value="cliente">Cliente</option>
                                            <option value="administrador">Administrador</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="admin-user-status">
                                            Estado da conta
                                        </label>
                                        <select
                                            id="admin-user-status"
                                            className="form-select"
                                            value={newStatus}
                                            onChange={event =>
                                                setNewStatus(Number(event.target.value) as 0 | 1)
                                            }
                                            disabled={saving || isCurrentUser}
                                        >
                                            <option value={1}>Ativa</option>
                                            <option value={0}>Inativa</option>
                                        </select>
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={() => void handleUpdateUser()}
                                        disabled={
                                            saving ||
                                            (
                                                newRole === selectedUser.tipo_utilizador &&
                                                newStatus === selectedUser.ativo
                                            )
                                        }
                                    >
                                        {saving ? 'A guardar...' : 'Guardar alterações'}
                                    </button>
                                </div>

                                {selectedUser.id === user?.id && (
                                    <small className="admin-user-security-note">
                                        Não pode alterar as próprias permissões de administrador nem desativar a própria conta.
                                    </small>
                                )}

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
            {confirmationStep !== null && selectedUser && (
                <ConfirmDialog
                    title={
                        confirmationStep === 'deactivate'
                            ? 'Desativar conta'
                            : confirmationStep === 'role'
                                ? 'Alterar tipo de utilizador'
                                : 'Reativar conta'
                    }
                    message={
                        confirmationStep === 'deactivate'
                            ? 'Tens a certeza de que pretendes desativar esta conta? O utilizador deixará de poder iniciar sessão e as sessões existentes serão invalidadas.'
                            : confirmationStep === 'role'
                                ? `Confirma a alteração do tipo de utilizador para "${getRoleLabel(newRole)}"?`
                                : 'Confirma a reativação desta conta?'
                    }
                    confirmText={
                        confirmationStep === 'deactivate'
                            ? 'Desativar conta'
                            : confirmationStep === 'role'
                                ? 'Confirmar alteração'
                                : 'Reativar conta'
                    }
                    variant={confirmationStep === 'deactivate' ? 'danger' : 'warning'}
                    loading={saving}
                    onConfirm={confirmUpdateUser}
                    onCancel={() => setConfirmationStep(null)}
                />
            )}
        </main>
    )
}

export default AdminUsers
