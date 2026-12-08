
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './ProductDetail.css'
import { useCart } from '../context/CartContext'


const products = [
  {
    id: 1,
    name: 'Ração Natural para Cães',
    category: 'Alimentação',
    description: 'Ração natural com frango e arroz, desenvolvida para proporcionar uma alimentação equilibrada e nutritiva ao teu cão.',
    price: 24.90,
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800',
    stock: 15,
    details: ['Peso: 2 kg', 'Sabor: Frango e arroz', 'Adequado para cães adultos'],
  },
  {
    id: 2,
    name: 'Brinquedo Interativo',
    category: 'Brinquedos',
    description: 'Um brinquedo divertido que estimula a atividade física e mental do teu animal.',
    price: 12.50,
    image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=800',
    stock: 20,
    details: ['Material resistente', 'Estimula a atividade', 'Fácil de limpar'],
  },
  {
    id: 3,
    name: 'Cama Confortável',
    category: 'Acessórios',
    description: 'Uma cama confortável para proporcionar ao teu animal um espaço acolhedor para descansar.',
    price: 34.90,
    image: 'https://images.unsplash.com/photo-1742520660892-3f1143f6aae4?w=800',
    stock: 8,
    details: ['Material macio', 'Fácil de limpar', 'Adequada para cães e gatos'],
  },
  {
    id: 4,
    name: 'Brinquedo para Cão',
    category: 'Brinquedos',
    description: 'Um brinquedo resistente e divertido, ideal para manter o teu cão entretido e ativo.',
    price: 16.90,
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800',
    stock: 12,
    details: ['Material resistente', 'Ideal para brincar', 'Fácil de limpar'],
  },
  {
    id: 5,
    name: 'Ração para Gatos',
    category: 'Alimentação',
    description: 'Alimentação completa para ajudar a satisfazer as necessidades nutricionais do teu gato.',
    price: 18.90,
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800',
    stock: 18,
    details: ['Peso: 1,5 kg', 'Alimentação completa', 'Para gatos adultos'],
  },
  {
    id: 6,
    name: 'Cama para Gatos',
    category: 'Gatos',
    description: 'Um espaço confortável e acolhedor onde o teu gato pode descansar tranquilamente.',
    price: 29.90,
    image: 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=800',
    stock: 7,
    details: ['Design confortável', 'Material macio', 'Fácil de limpar'],
  },
  {
    id: 7,
    name: 'Champô para Animais',
    category: 'Higiene',
    description: 'Champô para a higiene regular do teu animal, com uma limpeza suave.',
    price: 8.90,
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800',
    stock: 25,
    details: ['Conteúdo: 250 ml', 'Limpeza suave', 'Fácil aplicação'],
  },
  {
    id: 8,
    name: 'Coleira Ajustável',
    category: 'Acessórios',
    description: 'Coleira confortável e resistente, ajustável para proporcionar um melhor encaixe.',
    price: 11.90,
    image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800',
    stock: 14,
    details: ['Tamanho ajustável', 'Material resistente', 'Fecho seguro'],
  },
  {
    id: 9,
    name: 'Comedouro para Animais',
    category: 'Cães',
    description: 'Comedouro prático para facilitar as refeições do teu animal no dia a dia.',
    price: 14.50,
    image: 'https://images.unsplash.com/photo-1582798358481-d199fb7347bb?w=800',
    stock: 10,
    details: ['Fácil de limpar', 'Design prático', 'Adequado para refeições diárias'],
  },
]


function ProductDetail() {
  const { id } = useParams()
  const product = products.find((item) => item.id === Number(id))
  const [quantity, setQuantity] = useState(1)
  const { addToCart } = useCart()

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
              <img src={product.image} alt={product.name} />
            </div>
          </div>

          <div className="col-lg-6">
            <span className="detail-category">{product.category}</span>
            <h1>{product.name}</h1>
            <p className="detail-description">{product.description}</p>

            <div className="detail-price">
              {product.price.toLocaleString('pt-PT', {
                style: 'currency',
                currency: 'EUR',
              })}
            </div>

            <div className="detail-stock">
              <i className="bi bi-check-circle-fill"></i>
              {product.stock > 0
                ? `${product.stock} unidades disponíveis`
                : 'Esgotado'}
            </div>

            <div className="detail-quantity">
              <label htmlFor="quantity">Quantidade</label>
              <div className="quantity-control">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Diminuir quantidade"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Aumentar quantidade"
                >
                  +
                </button>
              </div>
            </div>

            <button
                className="btn btn-success detail-add-button"
                disabled={product.stock === 0}
                onClick={() => {
                addToCart(
                {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                },
                quantity,
                )
                alert(`${quantity} unidade(s) de ${product.name} adicionada(s) ao carrinho!`)
                }}
            >
              <i className="bi bi-cart-plus me-2"></i>
              Adicionar ao carrinho
            </button>

            <div className="detail-features">
              <div><i className="bi bi-truck"></i> Entrega em Portugal</div>
              <div><i className="bi bi-shield-check"></i> Compra segura</div>
              <div><i className="bi bi-heart"></i> Qualidade para os teus animais</div>
            </div>

            <div className="detail-information">
              <h3>Características do produto</h3>
              <ul>
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
