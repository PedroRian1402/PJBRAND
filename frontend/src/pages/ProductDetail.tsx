import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './ProductDetail.css'
import { useCart } from '../context/CartContext'
import { getProducts } from '../services/productService'
import { getProductImage } from '../services/productImages'

type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
  image: string
  stock: number
}

function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProduct() {
      try {
        setLoading(true)
        setError('')
        setProduct(null)
        setQuantity(1)

        const data = await getProducts()

        const foundProduct = data.find(
          (item) => item.id === Number(id),
        )

        if (!foundProduct) {
          setProduct(null)
          return
        }

        const formattedProduct: Product = {
          id: foundProduct.id,
          name: foundProduct.nome,
          category: foundProduct.categoria_nome,
          description: foundProduct.descricao || 'Sem descrição disponível',
          price: Number(foundProduct.preco),
          image: getProductImage(foundProduct.imagem),
          stock: Number(foundProduct.stock),
        }

        if (!cancelled) {
          setProduct(formattedProduct)
        }
      } catch (error) {
        console.error('Erro ao carregar produto:', error)

        if (!cancelled) {
          setError('Não foi possível carregar o produto.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!successMessage) return

    const timeoutId = window.setTimeout(() => {
      setSuccessMessage('')
    }, 3000)

    return () => window.clearTimeout(timeoutId)
  }, [successMessage])

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">A carregar...</span>
        </div>
        <p className="mt-3">A carregar produto...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Link to="/produtos" className="btn btn-success mt-3">
          Voltar aos produtos
        </Link>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h2>Produto não encontrado</h2>
        <Link to="/produtos" className="btn btn-success mt-3">
          Voltar aos produtos
        </Link>
      </div>
    )
  }

  return (
    <>
      {successMessage && (
        <div
          className="toast-container position-fixed bottom-0 end-0 p-3"
          style={{ zIndex: 1090 }}
        >
          <div
            className="toast show text-bg-success"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="d-flex align-items-center">
              <div className="toast-body">
                <i className="bi bi-check-circle-fill me-2"></i>
                {successMessage}
              </div>

              <button
                type="button"
                className="btn-close btn-close-white me-2"
                aria-label="Fechar notificação"
                onClick={() => setSuccessMessage('')}
              ></button>
            </div>
          </div>
        </div>
      )}

      <div className="product-detail-page">
        <div className="container">
          <nav className="product-breadcrumb">
            <Link to="/">Início</Link>
            <span>/</span>
            <Link to="/produtos">Produtos</Link>
            <span>/</span>
            <span>{product.name}</span>
          </nav>

          <div className="row g-5 product-detail-content">
            <div className="col-lg-6">
              <div className="product-detail-image">
                {product.image ? (
                  <img src={product.image} alt={product.name} />
                ) : (
                  <div
                    className="d-flex align-items-center justify-content-center bg-light text-secondary h-100"
                    role="img"
                    aria-label={`Imagem indisponível: ${product.name}`}
                  >
                    <i className="bi bi-image fs-1"></i>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <span className="detail-category">{product.category}</span>

              <h1>{product.name}</h1>

              <p className="detail-description">
                {product.description}
              </p>

              <div className="detail-price">
                {product.price.toLocaleString('pt-PT', {
                  style: 'currency',
                  currency: 'EUR',
                })}
              </div>

              <div className="detail-stock">
                <i
                  className={`bi ${product.stock > 0
                    ? 'bi-check-circle-fill'
                    : 'bi-x-circle-fill'
                    }`}
                ></i>

                {product.stock > 0
                  ? `${product.stock} unidades disponíveis`
                  : 'Esgotado'}
              </div>

              <div className="detail-quantity">
                <span className="detail-quantity-label">Quantidade</span>

                <div
                  className="quantity-control"
                  role="group"
                  aria-label="Quantidade"
                >
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.max(1, q - 1))
                    }
                    disabled={quantity <= 1}
                    aria-label="Diminuir quantidade"
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(product.stock, q + 1),
                      )
                    }
                    disabled={quantity >= product.stock}
                    aria-label="Aumentar quantidade"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                className="btn btn-success detail-add-button"
                disabled={product.stock === 0 || quantity > product.stock}
                onClick={() => {
                  addToCart(
                    {
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      stock: product.stock,
                    },
                    quantity,
                  )

                  setSuccessMessage(
                    `${quantity} unidade(s) de ${product.name} adicionada(s) ao carrinho!`,
                  )
                }}
              >
                <i className="bi bi-cart-plus me-2"></i>
                Adicionar ao carrinho
              </button>

              <div className="detail-features">
                <div>
                  <i className="bi bi-truck"></i>
                  Entrega em Portugal
                </div>

                <div>
                  <i className="bi bi-shield-check"></i>
                  Compra segura
                </div>

                <div>
                  <i className="bi bi-heart"></i>
                  Qualidade para os teus animais
                </div>
              </div>

              <div className="detail-information">
                <h3>Informações do produto</h3>
                <ul>
                  <li>Categoria: {product.category}</li>
                  <li>Stock disponível: {product.stock} unidades</li>
                  <li>
                    Referência do produto: #{product.id}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ProductDetail
