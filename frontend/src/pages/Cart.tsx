import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Cart.css'

function Cart() {
    const {
        items,
        updateQuantity,
        removeFromCart,
        subtotal,
    } = useCart()

    return (
        <div className="cart-page">
            <div className="container">
                <div className="cart-header">
                    <span className="section-eyebrow">A tua seleção</span>
                    <h1>Carrinho de compras</h1>
                    <p>Revê os produtos que escolheste.</p>
                </div>

                {items.length === 0 ? (
                    <div className="cart-empty">
                        <i className="bi bi-cart-x"></i>
                        <h2>O teu carrinho está vazio</h2>
                        <p>Ainda não adicionaste nenhum produto ao carrinho.</p>
                        <Link to="/produtos" className="btn btn-success">
                            Explorar produtos
                        </Link>
                    </div>
                ) : (
                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="cart-items">
                                {items.map((item) => (
                                    <article className="cart-item" key={item.id}>
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                            />
                                        ) : (
                                            <div
                                                className="cart-item-image-placeholder"
                                                role="img"
                                                aria-label={`Imagem indisponível: ${item.name}`}
                                            >
                                                <i className="bi bi-image"></i>
                                            </div>
                                        )}

                                        <div className="cart-item-info">
                                            <h3>{item.name}</h3>

                                            <strong>
                                                {item.price.toLocaleString('pt-PT', {
                                                    style: 'currency',
                                                    currency: 'EUR',
                                                })}
                                            </strong>

                                            <div className="cart-item-actions">
                                                <div
                                                    className="quantity-control"
                                                    role="group"
                                                    aria-label={`Quantidade de ${item.name}`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuantity(item.id, item.quantity - 1)
                                                        }
                                                        disabled={item.quantity <= 1}
                                                        aria-label={`Diminuir quantidade de ${item.name}`}
                                                    >
                                                        −
                                                    </button>

                                                    <span>{item.quantity}</span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuantity(item.id, item.quantity + 1)
                                                        }
                                                        disabled={
                                                            item.stock !== undefined &&
                                                            item.quantity >= item.stock
                                                        }
                                                        aria-label={`Aumentar quantidade de ${item.name}`}
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="cart-remove"
                                                    onClick={() => removeFromCart(item.id)}
                                                    aria-label={`Remover ${item.name} do carrinho`}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                    Remover
                                                </button>
                                            </div>

                                            {item.stock !== undefined &&
                                                item.quantity >= item.stock && (
                                                    <small className="text-muted d-block mt-2">
                                                        Quantidade máxima disponível em stock.
                                                    </small>
                                                )}
                                        </div>

                                        <div className="cart-item-total">
                                            {(item.price * item.quantity).toLocaleString('pt-PT', {
                                                style: 'currency',
                                                currency: 'EUR',
                                            })}
                                        </div>
                                    </article>
                                ))}
                            </div>

                            <Link to="/produtos" className="cart-continue">
                                <i className="bi bi-arrow-left"></i>
                                Continuar a comprar
                            </Link>
                        </div>

                        <div className="col-lg-4">
                            <div className="cart-summary">
                                <h2>Resumo da encomenda</h2>

                                <div className="cart-summary-row">
                                    <span>Subtotal</span>
                                    <strong>
                                        {subtotal.toLocaleString('pt-PT', {
                                            style: 'currency',
                                            currency: 'EUR',
                                        })}
                                    </strong>
                                </div>

                                <div className="cart-summary-row">
                                    <span>Envio</span>
                                    <span>Grátis</span>
                                </div>

                                <div className="cart-summary-total">
                                    <span>Total</span>
                                    <strong>
                                        {subtotal.toLocaleString('pt-PT', {
                                            style: 'currency',
                                            currency: 'EUR',
                                        })}
                                    </strong>
                                </div>

                                <Link
                                    to="/checkout"
                                    className="btn btn-success cart-checkout-button"
                                >
                                    Avançar para checkout
                                </Link>

                                <p className="cart-summary-note">
                                    Os custos de envio são gratuitos nesta versão da loja.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Cart