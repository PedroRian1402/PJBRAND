
import { Link } from 'react-router-dom'
import './Home.css'

const categories = [
  { name: 'Cães', icon: 'bi bi-heart', description: 'Tudo para os nossos amigos de quatro patas' },
  { name: 'Gatos', icon: 'bi bi-stars', description: 'Conforto e diversão para os felinos' },
  { name: 'Alimentação', icon: 'bi bi-basket', description: 'Nutrição para uma vida saudável' },
  { name: 'Brinquedos', icon: 'bi bi-controller', description: 'Diversão para todos os dias' },
  { name: 'Higiene', icon: 'bi bi-droplet', description: 'Cuidados e bem-estar' },
  { name: 'Acessórios', icon: 'bi bi-bag-heart', description: 'Pequenos detalhes que fazem a diferença' },
]

const products = [
  {
    name: 'Ração Natural para Cães',
    description: 'Frango e arroz · 2 kg',
    price: '24,90 €',
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600',
    tag: 'Mais vendido',
  },
  {
    name: 'Brinquedo Interativo',
    description: 'Diversão para cães',
    price: '12,50 €',
    image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=600',
    tag: 'Popular',
  },
  {
    name: 'Cama Confortável',
    description: 'Conforto para cães e gatos',
    price: '34,90 €',
    image: 'https://images.unsplash.com/photo-1742520660892-3f1143f6aae4?w=600',
    tag: '',
  },
  {
    name: 'Acessório para Animais',
    description: 'Prático e confortável',
    price: '16,90 €',
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600',
    tag: '',
  },
]

function Home() {
  return (
    <>
      {/* Banner principal */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="hero-label">
                <i className="bi bi-heart-fill me-2"></i>
                Porque eles merecem o melhor
              </span>

              <h1 className="hero-title">
                Tudo o que eles precisam,
                <span> com todo o nosso carinho.</span>
              </h1>

              <p className="hero-description">
                Descobre produtos selecionados para cuidar, alimentar
                e mimar os teus animais de estimação.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link to="/produtos" className="btn btn-success btn-lg">
                  Explorar produtos
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>

                <Link to="/sobre" className="btn btn-outline-success btn-lg">
                  Conhecer a PJBRAND
                </Link>
              </div>

              <div className="hero-note">
                <i className="bi bi-truck me-2"></i>
                Produtos de qualidade para quem faz parte da família.
              </div>
            </div>

            <div className="col-lg-6">
              <div className="hero-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=1000"
                  alt="Cão feliz num ambiente exterior"
                  className="hero-image"
                />
                <div className="hero-image-badge">
                  <i className="bi bi-patch-check-fill"></i>
                  <span>O melhor para o teu companheiro</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section className="categories-section section-spacing">
        <div className="container">
          <div className="section-heading">
            <span className="section-eyebrow">Explora a nossa loja</span>
            <h2>Encontra tudo num só lugar</h2>
            <p>Temos o que precisas para cuidar de cada membro da família.</p>
          </div>

          <div className="row g-3">
            {categories.map((category) => (
              <div className="col-6 col-md-4 col-lg-2" key={category.name}>
                <Link to="/produtos" className="category-card">
                  <div className="category-icon">
                    <i className={category.icon}></i>
                  </div>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Produtos em destaque */}
      <section className="products-section section-spacing">
        <div className="container">
          <div className="section-heading section-heading-row">
            <div>
              <span className="section-eyebrow">Escolhas especiais</span>
              <h2>Produtos em destaque</h2>
              <p>Alguns dos favoritos dos nossos clientes.</p>
            </div>

            <Link to="/produtos" className="view-all-link">
              Ver todos os produtos
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>

          <div className="row g-4">
            {products.map((product) => (
              <div className="col-12 col-sm-6 col-lg-3" key={product.name}>
                <article className="product-card">
                  <div className="product-image-wrapper">
                    {product.tag && (
                      <span className="product-tag">{product.tag}</span>
                    )}
                    <img src={product.image} alt={product.name} />
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>

                    <div className="product-bottom">
                      <strong>{product.price}</strong>
                      <Link
                        to="/produtos"
                        className="product-add-button"
                        aria-label={`Ver ${product.name}`}
                      >
                        <i className="bi bi-arrow-right"></i>
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vantagens */}
      <section className="benefits-section section-spacing">
        <div className="container">
          <div className="section-heading">
            <span className="section-eyebrow">Comprar com confiança</span>
            <h2>Mais do que uma loja, um cuidado especial</h2>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="benefit-item">
                <i className="bi bi-truck"></i>
                <h3>Entrega conveniente</h3>
                <p>Recebe os produtos no conforto da tua casa.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="benefit-item">
                <i className="bi bi-shield-check"></i>
                <h3>Compra segura</h3>
                <p>Uma experiência de compra simples e de confiança.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="benefit-item">
                <i className="bi bi-heart"></i>
                <h3>Feito com carinho</h3>
                <p>Escolhemos produtos a pensar no bem-estar animal.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
