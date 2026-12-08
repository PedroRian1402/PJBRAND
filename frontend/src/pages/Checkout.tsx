
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Checkout.css'

function Checkout() {
    const { items, subtotal } = useCart()
    const navigate = useNavigate()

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
                        <form className="checkout-form">
                            <section className="checkout-section">
                                <h2>Dados pessoais</h2>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label htmlFor="name">Nome completo</label>
                                        <input
                                            type="text"
                                            id="name"
                                            className="form-control"
                                            placeholder="O teu nome"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="email">Email</label>
                                        <input
                                            type="email"
                                            id="email"
                                            className="form-control"
                                            placeholder="email@exemplo.pt"
                                            required
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label htmlFor="phone">Telefone</label>
                                        <input
                                            type="tel"
                                            id="phone"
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
                                        value="mbway"
                                        required
                                    />
                                    <span>
                                        <strong>MB WAY</strong>
                                        <small>Pagamento através de MB WAY</small>
                                    </span>
                                </label>

                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="card"
                                    />
                                    <span>
                                        <strong>Cartão bancário</strong>
                                        <small>Visa ou Mastercard</small>
                                    </span>
                                </label>

                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="transfer"
                                    />
                                    <span>
                                        <strong>Transferência bancária</strong>
                                        <small>Pagamento por transferência</small>
                                    </span>
                                </label>
                            </section>

                            <button
                                type="submit"
                                className="btn btn-success checkout-submit"
                                onClick={(event) => {
                                    event.preventDefault()
                                    navigate('/encomenda-confirmada')
                                }}
                            >
                                Confirmar dados da encomenda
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
                                <span>A calcular</span>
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
