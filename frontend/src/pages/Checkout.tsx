import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder } from '../services/orderService'
import type { CreateOrderRequest } from '../services/orderService'
import './Checkout.css'

function Checkout() {
    const { items, subtotal, clearCart } = useCart()
    const { user } = useAuth()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setErrorMessage('')

        const formData = new FormData(event.currentTarget)

        const metodo = formData.get('payment')

        if (
            metodo !== 'cartao' &&
            metodo !== 'referencia' &&
            metodo !== 'contra_entrega'
        ) {
            setErrorMessage('Seleciona um método de pagamento.')
            return
        }

        const orderData: CreateOrderRequest = {
            telefone_contacto: String(formData.get('phone') ?? '').trim(),
            morada_envio: String(formData.get('address') ?? '').trim(),
            codigo_postal: String(formData.get('postalCode') ?? '').trim(),
            cidade: String(formData.get('city') ?? '').trim(),
            pais: 'Portugal',
            metodo,
            items: items.map((item) => ({
                product_id: item.id,
                quantity: item.quantity,
            })),
        }

        try {
            setLoading(true)

            const order = await createOrder(orderData)

            clearCart()

            navigate('/encomenda-confirmada', {
                state: { order },
            })
        } catch (error) {
            const apiError = error as {
                response?: {
                    data?: {
                        message?: string
                    }
                }
            }

            setErrorMessage(
                apiError.response?.data?.message ||
                'Não foi possível criar a encomenda. Tenta novamente.'
            )
        } finally {
            setLoading(false)
        }
    }

    if (items.length === 0) {
        return (
            <div className="container py-5 text-center">
                <h2>O teu carrinho está vazio</h2>
                <p>Adiciona produtos antes de avançar para o checkout.</p>
                <Link to="/produtos" className="btn btn-success mt-3">
                    Explorar produtos
                </Link>
            </div>
        )
    }

    return (
        <div className="checkout-page">
            <div className="container">
                <div className="checkout-header">
                    <span className="section-eyebrow">Quase a terminar</span>
                    <h1>Finalizar encomenda</h1>
                    <p>Preenche os teus dados para preparar a encomenda.</p>
                </div>

                <div className="row g-4">
                    <div className="col-lg-7">
                        <form className="checkout-form" onSubmit={handleSubmit}>
                            <section className="checkout-section">
                                <h2>Dados pessoais</h2>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label htmlFor="name">Nome completo</label>
                                        <input
                                            type="text"
                                            id="name"
                                            className="form-control"
                                            value={user?.nome ?? ''}
                                            readOnly
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="email">Email</label>
                                        <input
                                            type="email"
                                            id="email"
                                            className="form-control"
                                            value={user?.email ?? ''}
                                            readOnly
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label htmlFor="phone">Telefone</label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            className="form-control"
                                            placeholder="912 345 678"
                                            required
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="checkout-section">
                                <h2>Morada de entrega</h2>

                                <div className="row g-3">
                                    <div className="col-12">
                                        <label htmlFor="address">Morada</label>
                                        <input
                                            type="text"
                                            id="address"
                                            name="address"
                                            className="form-control"
                                            placeholder="Rua, número e andar"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="postalCode">Código postal</label>
                                        <input
                                            type="text"
                                            id="postalCode"
                                            name="postalCode"
                                            className="form-control"
                                            placeholder="0000-000"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="city">Localidade</label>
                                        <input
                                            type="text"
                                            id="city"
                                            name="city"
                                            className="form-control"
                                            placeholder="Localidade"
                                            required
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="checkout-section">
                                <h2>Método de pagamento</h2>

                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="cartao"
                                        required
                                    />
                                    <span>
                                        <strong>Cartão bancário</strong>
                                        <small>Pagamento simulado com cartão</small>
                                    </span>
                                </label>

                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="referencia"
                                    />
                                    <span>
                                        <strong>Referência de pagamento</strong>
                                        <small>Referência de pagamento simulada</small>
                                    </span>
                                </label>

                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="contra_entrega"
                                    />
                                    <span>
                                        <strong>Contraentrega</strong>
                                        <small>Pagamento no momento da entrega (simulado)</small>
                                    </span>
                                </label>
                            </section>

                            {errorMessage && (
                                <div className="alert alert-danger" role="alert">
                                    {errorMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn btn-success checkout-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? 'A processar encomenda...'
                                    : 'Confirmar encomenda'}
                            </button>
                        </form>
                    </div>

                    <div className="col-lg-5">
                        <aside className="checkout-summary">
                            <h2>Resumo da encomenda</h2>

                            {items.map((item) => (
                                <div className="checkout-product" key={item.id}>
                                    <img src={item.image} alt={item.name} />

                                    <div>
                                        <strong>{item.name}</strong>
                                        <span>Quantidade: {item.quantity}</span>
                                    </div>

                                    <strong>
                                        {(item.price * item.quantity).toLocaleString('pt-PT', {
                                            style: 'currency',
                                            currency: 'EUR',
                                        })}
                                    </strong>
                                </div>
                            ))}

                            <div className="checkout-total-row">
                                <span>Subtotal</span>
                                <strong>
                                    {subtotal.toLocaleString('pt-PT', {
                                        style: 'currency',
                                        currency: 'EUR',
                                    })}
                                </strong>
                            </div>

                            <div className="checkout-total-row">
                                <span>Envio</span>
                                <span>Grátis</span>
                            </div>

                            <div className="checkout-grand-total">
                                <span>Total</span>
                                <strong>
                                    {subtotal.toLocaleString('pt-PT', {
                                        style: 'currency',
                                        currency: 'EUR',
                                    })}
                                </strong>
                            </div>

                            <Link to="/carrinho" className="checkout-back">
                                <i className="bi bi-arrow-left"></i>
                                Voltar ao carrinho
                            </Link>
                        </aside>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Checkout
