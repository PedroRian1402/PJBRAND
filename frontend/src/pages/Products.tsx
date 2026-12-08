import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './Products.css'
import { getProducts } from '../services/productService'
import { getCategories } from '../services/categoryService'

type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
  image: string
  stock: number
}

const productImages: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600',
  2: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600',
  3: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600',
  4: 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=600',
  5: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600',
  6: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=600',
  7: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600',
  8: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600',
  9: 'https://images.unsplash.com/photo-1742520660892-3f1143f6aae4?w=600',
}

function Products() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todos')
  const [maxPrice, setMaxPrice] = useState('Todos')
  const [sort, setSort] = useState('default')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState<string[]>(['Todos'])

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories()

        setCategories([
          'Todos',
          ...data.map((category) => category.nome),
        ])
      } catch (error) {
        console.error('Erro ao carregar categorias:', error)
      }
    }

    loadCategories()
  }, [])

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true)
        setError('')

        const data = await getProducts()

        const formattedProducts: Product[] = data.map((product) => ({
          id: product.id,
          name: product.nome,
          category: product.categoria_nome,
          description: product.descricao || 'Sem descrição disponível',
          price: Number(product.preco),
          image: product.imagem || productImages[product.id] || '',
          stock: Number(product.stock),
        }))

        setProducts(formattedProducts)

      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
        setError('Não foi possível carregar os produtos.')
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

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
  }, [products, search, category, maxPrice, sort])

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
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">A carregar...</span>
            </div>
            <p className="mt-3">A carregar produtos...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-danger text-center" role="alert">
            {error}
          </div>
        )}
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

        {!loading && !error && (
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
                      className={`category-filter ${category === item ? 'active' : ''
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
        )}
      </section>
    </div>
  )
}

export default Products
