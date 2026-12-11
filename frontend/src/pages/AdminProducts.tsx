import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

import type { ApiProduct } from '../services/productService'

import {
  type AdminProductData,
  getAdminProducts,
  createProduct,
  updateProduct,
  updateProductStatus,
} from '../services/adminProductService'

import {
  type ApiCategory,
  getCategories,
} from '../services/categoryService'

import './AdminProducts.css'
import ConfirmDialog from '../components/ConfirmDialog'

type AdminProductForm = Omit<
  AdminProductData,
  'preco' | 'stock' | 'destaque'
> & {
  preco: string
  stock: string
  destaque: boolean
}

const emptyForm: AdminProductForm = {
  categoria_id: 0,
  nome: '',
  descricao: '',
  preco: '0',
  imagem: null,
  stock: '0',
  destaque: false,
}

function AdminProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<AdminProductForm>(emptyForm)
  const [currentImage, setCurrentImage] = useState('')
  const [productToToggle, setProductToToggle] = useState<ApiProduct | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  async function loadData() {
    try {
      setLoading(true)
      setError('')

      const [productsData, categoriesData] = await Promise.all([
        getAdminProducts(),
        getCategories(),
      ])

      setProducts(productsData)
      setCategories(categoriesData)
    } catch (err) {
      console.error('Erro ao carregar gestão de produtos:', err)

      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('A sessão expirou. Inicia sessão novamente.')
      } else if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError('Não tens permissões para consultar esta área.')
      } else {
        setError('Não foi possível carregar os produtos.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    Promise.all([
      getAdminProducts(),
      getCategories(),
    ])
      .then(([productsData, categoriesData]) => {
        setError('')
        setProducts(productsData)
        setCategories(categoriesData)
      })
      .catch((err) => {
        console.error('Erro ao carregar gestão de produtos:', err)

        if (axios.isAxiosError(err) && err.response?.status === 401) {
          setError('A sessão expirou. Inicia sessão novamente.')
        } else if (axios.isAxiosError(err) && err.response?.status === 403) {
          setError('Não tens permissões para consultar esta área.')
        } else {
          setError('Não foi possível carregar os produtos.')
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.nome.toLowerCase().includes(search.toLowerCase())
    )
  }, [products, search])

  function openCreateForm() {
    setEditingId(null)
    setForm({
      ...emptyForm,
      categoria_id: categories[0]?.id ?? 0,
    })
    setSuccess('')
    setError('')
    setShowForm(true)
  }

  function openEditForm(product: ApiProduct) {
    setEditingId(product.id)
    setForm({
      categoria_id: product.categoria_id,
      nome: product.nome,
      descricao: product.descricao ?? '',
      preco: String(product.preco),
      imagem: null,
      stock: String(product.stock),
      destaque: product.destaque === 1,
    })
    setCurrentImage(product.imagem ?? '')
    setSuccess('')
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setCurrentImage('')
  }

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: name === 'categoria_id' ? Number(value) : value,
    }))
  }

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0] ?? null

    setForm((current) => ({
      ...current,
      imagem: file,
    }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    const preco = Number(form.preco)
    const stock = Number(form.stock)

    if (!form.categoria_id || form.nome.trim() === '') {
      setError('Preenche o nome e seleciona uma categoria.')
      return
    }

    if (
      form.preco.trim() === '' ||
      !Number.isFinite(preco) ||
      preco < 0 ||
      form.stock.trim() === '' ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError('Verifica o preço e a quantidade em stock.')
      return
    }

    if (form.imagem) {
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
      ]

      if (!allowedTypes.includes(form.imagem.type)) {
        setError('A imagem deve estar no formato JPG, PNG ou WebP.')
        return
      }

      if (form.imagem.size > 5 * 1024 * 1024) {
        setError('A imagem não pode ultrapassar 5 MB.')
        return
      }
    }

    try {
      setSaving(true)

      const productData: AdminProductData = {
        categoria_id: form.categoria_id,
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
        preco,
        imagem: form.imagem,
        stock,
        destaque: form.destaque ? 1 : 0,
      }

      if (editingId !== null) {
        await updateProduct(editingId, productData)
        setSuccess('Produto atualizado com sucesso.')
      } else {
        await createProduct(productData)
        setSuccess('Produto criado com sucesso.')
      }

      closeForm()
      await loadData()
    } catch (err) {
      console.error('Erro ao guardar produto:', err)

      const message =
        axios.isAxiosError(err)
          ? err.response?.data?.message
          : null

      setError(message || 'Não foi possível guardar o produto.')
    } finally {
      setSaving(false)
    }
  }

  function handleToggleStatus(product: ApiProduct) {
    setProductToToggle(product)
  }

  async function confirmToggleStatus() {
    if (!productToToggle) return

    const product = productToToggle
    const newStatus = product.ativo === 1 ? 0 : 1

    setError('')
    setSuccess('')
    setUpdatingStatus(true)

    try {
      await updateProductStatus(product.id, newStatus)

      setSuccess('Estado do produto atualizado com sucesso.')
      setProductToToggle(null)

      await loadData()
    } catch (err) {
      console.error('Erro ao alterar estado:', err)
      setError('Não foi possível alterar o estado do produto.')
    } finally {
      setUpdatingStatus(false)
    }
  }

  return (
    <div className="admin-products-page">
      <section className="admin-products-header">
        <div className="container">
          <span className="section-eyebrow">Painel de administração</span>
          <h1>Gestão de produtos</h1>
          <p>Adiciona, edita e gere os produtos da PJBRAND.</p>
        </div>
      </section>

      <section className="container admin-products-content">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <div className="admin-products-toolbar">
          <div>
            <h2>Produtos</h2>
            <p>{products.length} produtos registados</p>
          </div>

          <button
            type="button"
            className="btn btn-success"
            onClick={openCreateForm}
            disabled={categories.length === 0}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Adicionar produto
          </button>
        </div>

        {showForm && (
          <div className="admin-product-form-card">
            <div className="admin-form-heading">
              <h2>
                {editingId !== null ? 'Editar produto' : 'Novo produto'}
              </h2>

              <button
                type="button"
                className="admin-close-button"
                onClick={closeForm}
                aria-label="Fechar formulário"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-8">
                  <label htmlFor="nome" className="form-label">
                    Nome do produto *
                  </label>
                  <input
                    id="nome"
                    name="nome"
                    type="text"
                    className="form-control"
                    value={form.nome}
                    onChange={handleChange}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label htmlFor="categoria_id" className="form-label">
                    Categoria *
                  </label>
                  <select
                    id="categoria_id"
                    name="categoria_id"
                    className="form-select"
                    value={form.categoria_id}
                    onChange={handleChange}
                    required
                  >
                    <option value={0} disabled>
                      Seleciona uma categoria
                    </option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12">
                  <label htmlFor="descricao" className="form-label">
                    Descrição
                  </label>
                  <textarea
                    id="descricao"
                    name="descricao"
                    className="form-control"
                    rows={3}
                    value={form.descricao}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label htmlFor="preco" className="form-label">
                    Preço (€) *
                  </label>
                  <input
                    id="preco"
                    name="preco"
                    type="number"
                    className="form-control"
                    min="0"
                    step="0.01"
                    value={form.preco}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label htmlFor="stock" className="form-label">
                    Stock *
                  </label>
                  <input
                    id="stock"
                    name="stock"
                    type="number"
                    className="form-control"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label htmlFor="imagem" className="form-label">
                    Imagem do produto
                  </label>

                  <input
                    id="imagem"
                    name="imagem"
                    type="file"
                    className="form-control"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />

                  <small className="form-text text-muted">
                    Formatos JPG, PNG ou WebP. Máximo 5 MB.
                  </small>

                  {form.imagem && (
                    <small className="d-block mt-2">
                      Novo ficheiro: {form.imagem.name}
                    </small>
                  )}

                  {!form.imagem && currentImage && (
                    <small className="d-block mt-2">
                      Imagem atual: {currentImage.split('/').pop()}
                    </small>
                  )}
                </div>

                <div className="col-12">
                  <div className="form-check">
                    <input
                      id="destaque"
                      type="checkbox"
                      className="form-check-input"
                      checked={form.destaque}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          destaque: event.target.checked,
                        }))
                      }
                    />

                    <label htmlFor="destaque" className="form-check-label">
                      Mostrar na página inicial
                    </label>

                    <div className="form-text">
                      Quando ativado, este produto poderá aparecer na secção
                      de produtos em destaque.
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={saving || categories.length === 0}
                >
                  {saving ? 'A guardar...' : 'Guardar produto'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="admin-products-search">
          <i className="bi bi-search"></i>
          <input
            type="search"
            placeholder="Pesquisar produto pelo nome..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Pesquisar produtos"
          />
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">A carregar...</span>
            </div>
            <p className="mt-3">A carregar produtos...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="admin-products-empty">
            <i className="bi bi-box-seam"></i>
            <h3>Não existem produtos</h3>
            <p>Não foram encontrados produtos para esta pesquisa.</p>
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="table admin-products-table align-middle">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Preço</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th>Destaque</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.nome}</strong>
                      <small className="d-block text-muted">
                        ID: {product.id}
                      </small>
                    </td>

                    <td>{product.categoria_nome}</td>

                    <td>
                      {Number(product.preco).toLocaleString('pt-PT', {
                        style: 'currency',
                        currency: 'EUR',
                      })}
                    </td>

                    <td>{product.stock}</td>

                    <td>
                      <span
                        className={`admin-product-status ${
                          product.ativo === 1 ? 'active' : 'inactive'
                        }`}
                      >
                        {product.ativo === 1 ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    <td>
                      {product.destaque === 1 ? (
                        <span className="text-success">
                          <i className="bi bi-star-fill me-1"></i>
                          Sim
                        </span>
                      ) : (
                        <span className="text-muted">Não</span>
                      )}
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          onClick={() => openEditForm(product)}
                          title="Editar produto"
                          aria-label={`Editar ${product.nome}`}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            product.ativo === 1
                              ? 'btn-outline-danger'
                              : 'btn-outline-success'
                          }`}
                          onClick={() => void handleToggleStatus(product)}
                          title={
                            product.ativo === 1
                              ? 'Desativar produto'
                              : 'Ativar produto'
                          }
                          aria-label={
                            product.ativo === 1
                              ? `Desativar ${product.nome}`
                              : `Ativar ${product.nome}`
                          }
                        >
                          <i
                            className={`bi ${
                              product.ativo === 1
                                ? 'bi-eye-slash'
                                : 'bi-eye'
                            }`}
                          ></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {productToToggle && (
        <ConfirmDialog
          title={
            productToToggle.ativo === 1
              ? 'Desativar produto'
              : 'Ativar produto'
          }
          message={
            productToToggle.ativo === 1
              ? `Tens a certeza de que pretendes desativar o produto "${productToToggle.nome}"?`
              : `Queres ativar o produto "${productToToggle.nome}"?`
          }
          confirmText={
            productToToggle.ativo === 1 ? 'Desativar' : 'Ativar'
          }
          variant={productToToggle.ativo === 1 ? 'danger' : 'success'}
          loading={updatingStatus}
          onConfirm={confirmToggleStatus}
          onCancel={() => setProductToToggle(null)}
        />
      )}
    </div>
  )
}

export default AdminProducts