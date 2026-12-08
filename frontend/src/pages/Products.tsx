
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './Products.css'

type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
  image: string
}

const products: Product[] = [
  {
    id: 1,
    name: 'Ração Natural para Cães',
    category: 'Alimentação',
    description: 'Frango e arroz · 2 kg',
    price: 24.90,
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600',
  },
  {
    id: 2,
    name: 'Brinquedo Interativo',
    category: 'Brinquedos',
    description: 'Diversão para cães',
    price: 12.50,
    image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=600',
  },
  {
    id: 3,
    name: 'Cama Confortável',
    category: 'Acessórios',
    description: 'Conforto para cães e gatos',
    price: 34.90,
    image: 'https://images.unsplash.com/photo-1742520660892-3f1143f6aae4?w=600',
  },
  {
    id: 4,
    name: 'Brinquedo para Cão',
    category: 'Brinquedos',
    description: 'Resistente e divertido',
    price: 16.90,
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600',
  },
  {
    id: 5,
    name: 'Ração para Gatos',
    category: 'Alimentação',
    description: 'Nutrição completa · 1,5 kg',
    price: 18.90,
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600',
  },
  {
    id: 6,
    name: 'Cama para Gatos',
    category: 'Gatos',
    description: 'Um espaço confortável',
    price: 29.90,
    image: 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=600',
  },
  {
    id: 7,
    name: 'Champô para Animais',
    category: 'Higiene',
    description: 'Limpeza suave · 250 ml',
    price: 8.90,
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600',
  },
  {
    id: 8,
    name: 'Coleira Ajustável',
    category: 'Acessórios',
    description: 'Confortável e resistente',
    price: 11.90,
    image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600',
  },
  {
    id: 9,
    name: 'Comedouro para Animais',
    category: 'Cães',
    description: 'Prático para o dia a dia',
    price: 14.50,
    image: 'https://images.unsplash.com/photo-1582798358481-d199fb7347bb?w=600',
  },
]

const categories = [
  'Todos',
  'Cães',
  'Gatos',
  'Alimentação',
  'Brinquedos',
  'Higiene',
  'Acessórios',
]

function Products() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todos')
  const [maxPrice, setMaxPrice] = useState('Todos')
  const [sort, setSort] = useState('default')

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesCategory =
        category === 'Todos' || product.category === category

      const matchesPrice =
        maxPrice === 'Todos' || product.price <= Number(maxPrice)

      return matchesSearch && matchesCategory && matchesPrice
    })

    if (sort === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price)
    } else if (sort === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price)
    } else if (sort === 'name') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [search, category, maxPrice, sort])

  function clearFilters() {
    setSearch('')
    setCategory('Todos')
    setMaxPrice('Todos')
    setSort('default')
  }

  return (
    <div className="products-page">
      <section className="catalog-header">
        <div className="container">
          <span className="section-eyebrow">Descobre a nossa seleção</span>
          <h1>Os nossos produtos</h1>
          <p>Encontra tudo o que os teus animais precisam.</p>
        </div>
      </section>

      <section className="container catalog-content">
        <div className="catalog-toolbar">
          <div className="catalog-search">
            <i className="bi bi-search"></i>
            <input
              type="search"
              placeholder="Pesquisar produtos..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Pesquisar produtos"
            />
          </div>

          <div className="catalog-sort">
            <label htmlFor="sort">Ordenar por:</label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="default">Relevância</option>
              <option value="name">Nome</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
            </select>
          </div>
        </div>

        <div className="row g-4">
          <aside className="col-lg-3">
            <div className="catalog-filters">
              <div className="filter-heading">
                <h2>Filtros</h2>
                <button onClick={clearFilters}>Limpar</button>
              </div>

              <div className="filter-group">
                <h3>Categorias</h3>

                {categories.map((item) => (
                  <button
                    key={item}
                    className={`category-filter ${
                      category === item ? 'active' : ''
                    }`}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="filter-group">
                <h3>Preço máximo</h3>
                <select
                  className="price-select"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                >
                  <option value="Todos">Qualquer preço</option>
                  <option value="10">Até 10 €</option>
                  <option value="20">Até 20 €</option>
                  <option value="30">Até 30 €</option>
                  <option value="50">Até 50 €</option>
                </select>
              </div>
            </div>
          </aside>

          <div className="col-lg-9">
            <div className="catalog-results">
              <p>
                <strong>{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
              </p>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="row g-4">
                {filteredProducts.map((product) => (
                  <div className="col-sm-6 col-xl-4" key={product.id}>
                    <article className="product-card catalog-product-card">
                      <Link
                        to={`/produto/${product.id}`}
                        className="catalog-product-image"
                      >
                        <img src={product.image} alt={product.name} />
                      </Link>

                      <div className="product-info">
                        <span className="catalog-product-category">
                          {product.category}
                        </span>

                        <h3>{product.name}</h3>
                        <p>{product.description}</p>

                        <div className="product-bottom">
                          <strong>
                            {product.price.toLocaleString('pt-PT', {
                              style: 'currency',
                              currency: 'EUR',
                            })}
                          </strong>

                          <Link
                            to={`/produto/${product.id}`}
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
            ) : (
              <div className="catalog-empty">
                <i className="bi bi-search"></i>
                <h3>Não encontrámos produtos</h3>
                <p>Tenta alterar a pesquisa ou os filtros selecionados.</p>
                <button className="btn btn-success" onClick={clearFilters}>
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Products
