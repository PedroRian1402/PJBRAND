import { useEffect, useState, type SubmitEvent } from 'react'
import axios from 'axios'

import { useAuth } from '../context/AuthContext'

import {
    type Address,
    getAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
} from '../services/addressService'
import {
    type Order,
    getOrderHistory,
} from '../services/orderService'
import ConfirmDialog from '../components/ConfirmDialog'

function Profile() {
    const { user, updateProfile, updatePassword } = useAuth()

    const [nome, setNome] = useState(user?.nome ?? '')
    const [email, setEmail] = useState(user?.email ?? '')

    const [passwordAtual, setPasswordAtual] = useState('')
    const [novaPassword, setNovaPassword] = useState('')
    const [confirmarPassword, setConfirmarPassword] = useState('')

    const [profileMessage, setProfileMessage] = useState('')
    const [profileError, setProfileError] = useState('')
    const [passwordMessage, setPasswordMessage] = useState('')
    const [passwordError, setPasswordError] = useState('')

    const [savingProfile, setSavingProfile] = useState(false)
    const [savingPassword, setSavingPassword] = useState(false)

    const [addresses, setAddresses] = useState<Address[]>([])
    const [loadingAddresses, setLoadingAddresses] = useState(true)
    const [addressError, setAddressError] = useState('')
    const [addressMessage, setAddressMessage] = useState('')
    const [savingAddress, setSavingAddress] = useState(false)
    const [editingAddressId, setEditingAddressId] = useState<number | null>(null)
    const [deletingAddressId, setDeletingAddressId] = useState<number | null>(null)
    const [addressToDelete, setAddressToDelete] = useState<number | null>(null)

    const [orders, setOrders] = useState<Order[]>([])
    const [loadingOrders, setLoadingOrders] = useState(true)
    const [orderError, setOrderError] = useState('')

    const [morada, setMorada] = useState('')
    const [codigoPostal, setCodigoPostal] = useState('')
    const [cidade, setCidade] = useState('')
    const [pais, setPais] = useState('Portugal')

    useEffect(() => {
        async function loadAddresses() {
            try {
                const data = await getAddresses()
                setAddresses(data)
            } catch {
                setAddressError('Não foi possível carregar os teus endereços.')
            } finally {
                setLoadingAddresses(false)
            }
        }

        loadAddresses()
    }, [])

    useEffect(() => {
        async function loadOrders() {
            try {
                const data = await getOrderHistory()
                setOrders(data)
            } catch {
                setOrderError(
                    'Não foi possível carregar o histórico de encomendas.',
                )
            } finally {
                setLoadingOrders(false)
            }
        }

        loadOrders()
    }, [])

    async function handleProfileSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        setProfileMessage('')
        setProfileError('')
        setSavingProfile(true)

        try {
            await updateProfile(nome, email)
            setProfileMessage('Os teus dados foram atualizados com sucesso.')
        } catch (error: unknown) {
            if (axios.isAxiosError<{ message: string }>(error)) {
                setProfileError(
                    error.response?.data?.message ||
                    'Não foi possível atualizar os teus dados.',
                )
            } else {
                setProfileError('Ocorreu um erro inesperado.')
            }
        } finally {
            setSavingProfile(false)
        }
    }

    async function handlePasswordSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        setPasswordMessage('')
        setPasswordError('')

        if (novaPassword.length < 8) {
            setPasswordError(
                'A nova palavra-passe deve ter pelo menos 8 caracteres.',
            )
            return
        }

        if (novaPassword !== confirmarPassword) {
            setPasswordError('As palavras-passe não coincidem.')
            return
        }

        setSavingPassword(true)

        try {
            await updatePassword(
                passwordAtual,
                novaPassword,
                confirmarPassword,
            )

            setPasswordMessage('A palavra-passe foi alterada com sucesso.')
            setPasswordAtual('')
            setNovaPassword('')
            setConfirmarPassword('')
        } catch (error: unknown) {
            if (axios.isAxiosError<{ message: string }>(error)) {
                setPasswordError(
                    error.response?.data?.message ||
                    'Não foi possível alterar a palavra-passe.',
                )
            } else {
                setPasswordError('Ocorreu um erro inesperado.')
            }
        } finally {
            setSavingPassword(false)
        }
    }


    function handleEditAddress(address: Address) {
        setEditingAddressId(address.id)
        setMorada(address.morada)
        setCodigoPostal(address.codigo_postal)
        setCidade(address.cidade)
        setPais(address.pais)

        setAddressMessage('')
        setAddressError('')
    }

    function cancelAddressEdit() {
        setEditingAddressId(null)
        setMorada('')
        setCodigoPostal('')
        setCidade('')
        setPais('Portugal')
        setAddressMessage('')
        setAddressError('')
    }

    async function handleAddressSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        setAddressMessage('')
        setAddressError('')
        setSavingAddress(true)

        try {
            if (editingAddressId !== null) {
                const updatedAddress = await updateAddress(
                    editingAddressId,
                    morada,
                    codigoPostal,
                    cidade,
                    pais,
                )

                setAddresses((currentAddresses) =>
                    currentAddresses.map((address) =>
                        address.id === editingAddressId ? updatedAddress : address,
                    ),
                )

                setAddressMessage('Endereço atualizado com sucesso.')
            } else {
                const newAddress = await createAddress(
                    morada,
                    codigoPostal,
                    cidade,
                    pais,
                )

                setAddresses((currentAddresses) => [
                    newAddress,
                    ...currentAddresses,
                ])

                setAddressMessage('Endereço adicionado com sucesso.')
            }

            setEditingAddressId(null)
            setMorada('')
            setCodigoPostal('')
            setCidade('')
            setPais('Portugal')
        } catch (error: unknown) {
            if (axios.isAxiosError<{ message: string }>(error)) {
                setAddressError(
                    error.response?.data?.message ||
                    'Não foi possível guardar o endereço.',
                )
            } else {
                setAddressError('Ocorreu um erro inesperado.')
            }
        } finally {
            setSavingAddress(false)
        }
    }

    function handleDeleteAddress(id: number) {
        setAddressToDelete(id)
    }

    async function confirmDeleteAddress() {
        if (addressToDelete === null) return

        const id = addressToDelete

        setAddressMessage('')
        setAddressError('')
        setDeletingAddressId(id)

        try {
            await deleteAddress(id)

            setAddresses((currentAddresses) =>
                currentAddresses.filter((address) => address.id !== id),
            )

            if (editingAddressId === id) {
                cancelAddressEdit()
            }

            setAddressMessage('Endereço eliminado com sucesso.')
        } catch (error: unknown) {
            if (axios.isAxiosError<{ message: string }>(error)) {
                setAddressError(
                    error.response?.data?.message ||
                    'Não foi possível eliminar o endereço.',
                )
            } else {
                setAddressError('Ocorreu um erro inesperado.')
            }
        } finally {
            setDeletingAddressId(null)
            setAddressToDelete(null)
        }
    }


    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-12 col-lg-9">
                    <div className="mb-4">
                        <h1 className="fw-bold">A minha conta</h1>
                        <p className="text-muted">
                            Consulta e gere os teus dados pessoais, endereços e segurança.
                        </p>
                    </div>

                    <div className="card border-0 shadow-sm p-4 mb-4">
                        <h2 className="h4 fw-bold mb-4">Dados pessoais</h2>

                        {profileMessage && (
                            <div className="alert alert-success" role="alert">
                                {profileMessage}
                            </div>
                        )}

                        {profileError && (
                            <div className="alert alert-danger" role="alert">
                                {profileError}
                            </div>
                        )}

                        <form onSubmit={handleProfileSubmit}>
                            <div className="mb-3">
                                <label htmlFor="profileNome" className="form-label">
                                    Nome completo
                                </label>
                                <input
                                    type="text"
                                    id="profileNome"
                                    className="form-control"
                                    value={nome}
                                    onChange={(event) => setNome(event.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label htmlFor="profileEmail" className="form-label">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="profileEmail"
                                    className="form-control"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={savingProfile}
                            >
                                {savingProfile ? 'A guardar...' : 'Guardar alterações'}
                            </button>
                        </form>
                    </div>

                    <div className="card border-0 shadow-sm p-4 mb-4">
                        <h2 className="h4 fw-bold mb-4">Os meus endereços</h2>

                        {addressMessage && (
                            <div className="alert alert-success" role="alert">
                                {addressMessage}
                            </div>
                        )}

                        {addressError && (
                            <div className="alert alert-danger" role="alert">
                                {addressError}
                            </div>
                        )}

                        {loadingAddresses ? (
                            <p className="text-muted">A carregar endereços...</p>
                        ) : addresses.length === 0 ? (
                            <p className="text-muted">
                                Ainda não tens endereços guardados.
                            </p>
                        ) : (
                            <div className="row g-3 mb-4">
                                {addresses.map((address) => (
                                    <div className="col-12 col-md-6" key={address.id}>

                                        <div className="border rounded p-3 h-100">
                                            <p className="fw-semibold mb-1">{address.morada}</p>

                                            <p className="text-muted mb-3">
                                                {address.codigo_postal}
                                                <br />
                                                {address.cidade}
                                                <br />
                                                {address.pais}
                                            </p>

                                            <div className="d-flex gap-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-success btn-sm"
                                                    onClick={() => handleEditAddress(address)}
                                                    disabled={savingAddress || deletingAddressId !== null}
                                                >
                                                    <i className="bi bi-pencil me-1"></i>
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => handleDeleteAddress(address.id)}
                                                    disabled={deletingAddressId !== null || savingAddress}
                                                >
                                                    <i className="bi bi-trash me-1"></i>
                                                    {deletingAddressId === address.id ? 'A eliminar...' : 'Eliminar'}
                                                </button>
                                            </div>
                                        </div>

                                    </div>
                                ))}
                            </div>
                        )}

                        <hr />

                        <h3 className="h5 fw-bold mb-3">
                            {editingAddressId !== null ? 'Editar endereço' : 'Adicionar endereço'}
                        </h3>

                        <form onSubmit={handleAddressSubmit}>
                            <div className="mb-3">
                                <label htmlFor="addressMorada" className="form-label">
                                    Morada
                                </label>
                                <input
                                    type="text"
                                    id="addressMorada"
                                    className="form-control"
                                    value={morada}
                                    onChange={(event) => setMorada(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="row">
                                <div className="col-12 col-md-6 mb-3">
                                    <label htmlFor="addressCodigoPostal" className="form-label">
                                        Código postal
                                    </label>
                                    <input
                                        type="text"
                                        id="addressCodigoPostal"
                                        className="form-control"
                                        value={codigoPostal}
                                        onChange={(event) =>
                                            setCodigoPostal(event.target.value)
                                        }
                                        placeholder="0000-000"
                                        required
                                    />
                                </div>

                                <div className="col-12 col-md-6 mb-3">
                                    <label htmlFor="addressCidade" className="form-label">
                                        Cidade
                                    </label>
                                    <input
                                        type="text"
                                        id="addressCidade"
                                        className="form-control"
                                        value={cidade}
                                        onChange={(event) => setCidade(event.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label htmlFor="addressPais" className="form-label">
                                    País
                                </label>
                                <input
                                    type="text"
                                    id="addressPais"
                                    className="form-control"
                                    value={pais}
                                    onChange={(event) => setPais(event.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={savingAddress}
                            >
                                {savingAddress
                                    ? 'A guardar...'
                                    : editingAddressId !== null
                                        ? 'Guardar alterações'
                                        : 'Adicionar endereço'}
                            </button>

                            {editingAddressId !== null && (
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary ms-2"
                                    onClick={cancelAddressEdit}
                                    disabled={savingAddress}
                                >
                                    Cancelar
                                </button>
                            )}
                        </form>
                    </div>

                    <div className="card border-0 shadow-sm p-4 mb-4">
                        <h2 className="h4 fw-bold mb-4">Histórico de encomendas</h2>

                        {loadingOrders ? (
                            <p className="text-muted mb-0">
                                A carregar histórico de encomendas...
                            </p>
                        ) : orderError ? (
                            <div className="alert alert-danger mb-0" role="alert">
                                {orderError}
                            </div>
                        ) : orders.length === 0 ? (
                            <p className="text-muted mb-0">
                                Ainda não tens encomendas.
                            </p>
                        ) : (
                            <div className="d-flex flex-column gap-4">
                                {orders.map((order) => (
                                    <div key={order.id} className="border rounded p-3">
                                        <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
                                            <div>
                                                <h3 className="h6 fw-bold mb-1">
                                                    Encomenda #{order.id}
                                                </h3>
                                                <small className="text-muted">
                                                    {new Date(order.data).toLocaleString('pt-PT')}
                                                </small>
                                            </div>

                                            <div className="text-md-end">
                                                <span className="badge bg-secondary">
                                                    {order.estado.replaceAll('_', ' ')}
                                                </span>
                                                <p className="fw-bold mb-0 mt-2">
                                                    {order.total.toFixed(2)} €
                                                </p>
                                            </div>
                                        </div>

                                        <hr />

                                        <h4 className="h6 fw-semibold mb-3">Produtos</h4>

                                        {order.items.map((item, index) => (
                                            <div
                                                key={`${order.id}-${item.product_id}-${index}`}
                                                className="d-flex justify-content-between gap-3 mb-2"
                                            >
                                                <div>
                                                    <span className="fw-medium">
                                                        {item.produto ?? 'Produto indisponível'}
                                                    </span>
                                                    <small className="text-muted d-block">
                                                        Quantidade: {item.quantidade}
                                                    </small>
                                                </div>

                                                <span className="text-nowrap">
                                                    {item.subtotal.toFixed(2)} €
                                                </span>
                                            </div>
                                        ))}

                                        <hr />

                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="text-muted">Subtotal</span>
                                            <span>{order.subtotal.toFixed(2)} €</span>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Envio</span>
                                            <span>{order.custo_envio.toFixed(2)} €</span>
                                        </div>

                                        <div className="d-flex justify-content-between fw-bold">
                                            <span>Total</span>
                                            <span>{order.total.toFixed(2)} €</span>
                                        </div>

                                        <hr />

                                        <div className="small text-muted">
                                            <p className="mb-1">
                                                <strong>Pagamento:</strong>{' '}
                                                {order.metodo_pagamento === 'cartao'
                                                    ? 'Cartão bancário'
                                                    : order.metodo_pagamento === 'referencia'
                                                        ? 'Referência de pagamento'
                                                        : order.metodo_pagamento === 'contra_entrega'
                                                            ? 'Contraentrega'
                                                            : 'Não disponível'}
                                            </p>

                                            <p className="mb-0">
                                                <strong>Estado do pagamento:</strong>{' '}
                                                {order.estado_pagamento ?? 'Não disponível'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="card border-0 shadow-sm p-4">
                        <h2 className="h4 fw-bold mb-2">Segurança</h2>
                        <p className="text-muted mb-4">
                            Altera a tua palavra-passe para manteres a conta protegida.
                        </p>

                        {passwordMessage && (
                            <div className="alert alert-success" role="alert">
                                {passwordMessage}
                            </div>
                        )}

                        {passwordError && (
                            <div className="alert alert-danger" role="alert">
                                {passwordError}
                            </div>
                        )}

                        <form onSubmit={handlePasswordSubmit}>
                            <div className="mb-3">
                                <label htmlFor="passwordAtual" className="form-label">
                                    Palavra-passe atual
                                </label>
                                <input
                                    type="password"
                                    id="passwordAtual"
                                    className="form-control"
                                    value={passwordAtual}
                                    onChange={(event) => setPasswordAtual(event.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="novaPassword" className="form-label">
                                    Nova palavra-passe
                                </label>
                                <input
                                    type="password"
                                    id="novaPassword"
                                    className="form-control"
                                    value={novaPassword}
                                    onChange={(event) => setNovaPassword(event.target.value)}
                                    minLength={8}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label htmlFor="confirmarPassword" className="form-label">
                                    Confirmar nova palavra-passe
                                </label>
                                <input
                                    type="password"
                                    id="confirmarPassword"
                                    className="form-control"
                                    value={confirmarPassword}
                                    onChange={(event) =>
                                        setConfirmarPassword(event.target.value)
                                    }
                                    minLength={8}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={savingPassword}
                            >
                                {savingPassword
                                    ? 'A alterar...'
                                    : 'Alterar palavra-passe'}
                            </button>
                        </form>
                    </div>
                </div>

            </div>
            {addressToDelete !== null && (
                <ConfirmDialog
                    title="Eliminar endereço"
                    message="Tens a certeza de que pretendes eliminar este endereço? Esta operação não pode ser desfeita."
                    confirmText="Eliminar"
                    variant="danger"
                    loading={deletingAddressId !== null}
                    onConfirm={confirmDeleteAddress}
                    onCancel={() => setAddressToDelete(null)}
                />
            )}
        </div>
    )
}

export default Profile
