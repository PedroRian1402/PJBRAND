import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import './Products.css'
import { getProducts } from '../services/productService'
import { getCategories } from '../services/categoryService'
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

function Products() {
  const [search, setSearch] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('categoria') ?? 'Todos'
  const [maxPrice, setMaxPrice] = useState('Todos')
  const [sort, setSort] = useState('default')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState<string[]>(['Todos'])

  // Carregar categorias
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

  // Carregar produtos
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
          image: getProductImage(product.imagem),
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

  // Pesquisar, filtrar e ordenar produtos
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('pt-PT')

    let result = products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.category,
        product.description,
      ].some((value) =>
        value.toLocaleLowerCase('pt-PT').includes(normalizedSearch)
      )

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
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-PT')
      )
    }

    return result
  }, [products, search, category, maxPrice, sort])

  // Limpar filtros
  function clearFilters() {
    setSearch('')
    setSearchParams({})
    setMaxPrice('Todos')
    setSort('default')
  }

  // Alterar categoria mantendo os restantes parâmetros do URL
  function handleCategoryChange(item: string) {
    const nextParams = new URLSearchParams(searchParams)

    if (item === 'Todos') {
      nextParams.delete('categoria')
    } else {
      nextParams.set('categoria', item)
    }

    setSearchParams(nextParams)
  }

  return (
    <div className="products-page">
      <section className="catalog-header">
        <div className="container">
          <span className="section-eyebrow">
            Descobre a nossa seleção
          </span>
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
              aria-label="Pesquisar produtos por nome, categoria ou descrição"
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
                  <button type="button" onClick={clearFilters}>
                    Limpar
                  </button>
                </div>

                <div className="filter-group">
                  <h3>Categorias</h3>

                  {categories.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={`category-filter ${
                        category === item ? 'active' : ''
                      }`}
                      onClick={() => handleCategoryChange(item)}
                      aria-pressed={category === item}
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
                  {filteredProducts.length === 1
                    ? 'produto encontrado'
                    : 'produtos encontrados'}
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
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                            />
                          ) : (
                            <div
                              className="d-flex align-items-center justify-content-center bg-light text-secondary h-100"
                              role="img"
                              aria-label={`Imagem indisponível: ${product.name}`}
                            >
                              <i className="bi bi-image fs-1"></i>
                            </div>
                          )}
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
                  <p>
                    Tenta alterar a pesquisa ou os filtros selecionados.
                  </p>
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={clearFilters}
                  >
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