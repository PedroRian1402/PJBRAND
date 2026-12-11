import {
    useEffect,
    useMemo,
    useState,
    type ChangeEvent,
    type SubmitEvent,
} from 'react'
import axios from 'axios'

import {
    type AdminCategory,
    type AdminCategoryData,
    getAdminCategories,
    createCategory,
    updateCategory,
    updateCategoryStatus,
} from '../services/adminCategoryService'

import './AdminCategories.css'
import ConfirmDialog from '../components/ConfirmDialog'

type CategoryForm = {
    nome: string
    descricao: string
}

const emptyForm: CategoryForm = {
    nome: '',
    descricao: '',
}

function AdminCategories() {
    const [categories, setCategories] = useState<AdminCategory[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [search, setSearch] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [form, setForm] = useState<CategoryForm>(emptyForm)
    const [categoryToToggle, setCategoryToToggle] = useState<AdminCategory | null>(null)
    const [updatingStatus, setUpdatingStatus] = useState(false)

    async function loadCategories() {
        try {
            setLoading(true)
            setError('')

            const data = await getAdminCategories()
            setCategories(data)
        } catch (err) {
            console.error('Erro ao carregar categorias:', err)

            if (axios.isAxiosError(err) && err.response?.status === 401) {
                setError('A sessão expirou. Inicia sessão novamente.')
            } else if (axios.isAxiosError(err) && err.response?.status === 403) {
                setError('Não tens permissões para consultar esta área.')
            } else {
                setError('Não foi possível carregar as categorias.')
            }
        } finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        getAdminCategories()
            .then((data) => {
                setError('')
                setCategories(data)
            })
            .catch((err) => {
                console.error('Erro ao carregar categorias:', err)

                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    setError('A sessão expirou. Inicia sessão novamente.')
                } else if (axios.isAxiosError(err) && err.response?.status === 403) {
                    setError('Não tens permissões para consultar esta área.')
                } else {
                    setError('Não foi possível carregar as categorias.')
                }
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])



    const filteredCategories = useMemo(() => {
        return categories.filter((category) =>
            category.nome.toLowerCase().includes(search.toLowerCase())
        )
    }, [categories, search])

    function openCreateForm() {
        setEditingId(null)
        setForm(emptyForm)
        setSuccess('')
        setError('')
        setShowForm(true)
    }

    function openEditForm(category: AdminCategory) {
        setEditingId(category.id)
        setForm({
            nome: category.nome,
            descricao: category.descricao ?? '',
        })
        setSuccess('')
        setError('')
        setShowForm(true)
    }

    function closeForm() {
        setShowForm(false)
        setEditingId(null)
        setForm(emptyForm)
    }

    function handleChange(
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = event.target

        setForm((current) => ({
            ...current,
            [name]: value,
        }))
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        setError('')
        setSuccess('')

        const nome = form.nome.trim()

        if (nome === '') {
            setError('O nome da categoria é obrigatório.')
            return
        }

        const categoryData: AdminCategoryData = {
            nome,
            descricao: form.descricao.trim(),
        }

        try {
            setSaving(true)

            if (editingId !== null) {
                await updateCategory(editingId, categoryData)
                setSuccess('Categoria atualizada com sucesso.')
            } else {
                await createCategory(categoryData)
                setSuccess('Categoria criada com sucesso.')
            }

            closeForm()
            await loadCategories()
        } catch (err) {
            console.error('Erro ao guardar categoria:', err)

            const message = axios.isAxiosError(err)
                ? err.response?.data?.message
                : null

            setError(message || 'Não foi possível guardar a categoria.')
        } finally {
            setSaving(false)
        }
    }

    function handleToggleStatus(category: AdminCategory) {
        setCategoryToToggle(category)
    }

    async function confirmToggleStatus() {
        if (!categoryToToggle) return

        const category = categoryToToggle
        const newStatus = category.ativo === 1 ? 0 : 1

        setError('')
        setSuccess('')
        setUpdatingStatus(true)

        try {
            await updateCategoryStatus(category.id, newStatus)

            setSuccess('Estado da categoria atualizado com sucesso.')
            await loadCategories()
        } catch (err) {
            console.error('Erro ao alterar estado da categoria:', err)

            const message = axios.isAxiosError(err)
                ? err.response?.data?.message
                : null

            setError(message || 'Não foi possível alterar o estado da categoria.')
        } finally {
            setUpdatingStatus(false)
            setCategoryToToggle(null)
        }
    }

    return (
        <div className="admin-categories-page">
            <section className="admin-categories-header">
                <div className="container">
                    <span className="section-eyebrow">Painel de administração</span>
                    <h1>Gestão de categorias</h1>
                    <p>Adiciona, edita e gere as categorias da PJBRAND.</p>
                </div>
            </section>

            <section className="container admin-categories-content">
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

                <div className="admin-categories-toolbar">
                    <div>
                        <h2>Categorias</h2>
                        <p>{categories.length} categorias registadas</p>
                    </div>

                    <button
                        type="button"
                        className="btn btn-success"
                        onClick={openCreateForm}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Adicionar categoria
                    </button>
                </div>

                {showForm && (
                    <div className="admin-category-form-card">
                        <div className="admin-form-heading">
                            <h2>
                                {editingId !== null ? 'Editar categoria' : 'Nova categoria'}
                            </h2>

                            <button
                                type="button"
                                className="admin-close-button"
                                onClick={closeForm}
                                aria-label="Fechar formulário"
                                disabled={saving}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-12">
                                    <label htmlFor="category-nome" className="form-label">
                                        Nome da categoria *
                                    </label>
                                    <input
                                        id="category-nome"
                                        name="nome"
                                        type="text"
                                        className="form-control"
                                        value={form.nome}
                                        onChange={handleChange}
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="col-12">
                                    <label htmlFor="category-descricao" className="form-label">
                                        Descrição
                                    </label>
                                    <textarea
                                        id="category-descricao"
                                        name="descricao"
                                        className="form-control"
                                        rows={3}
                                        value={form.descricao}
                                        onChange={handleChange}
                                    />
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
                                    disabled={saving}
                                >
                                    {saving ? 'A guardar...' : 'Guardar categoria'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="admin-categories-search">
                    <i className="bi bi-search"></i>
                    <input
                        type="search"
                        placeholder="Pesquisar categoria pelo nome..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Pesquisar categorias"
                    />
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-success" role="status">
                            <span className="visually-hidden">A carregar...</span>
                        </div>
                        <p className="mt-3">A carregar categorias...</p>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="admin-categories-empty">
                        <i className="bi bi-tags"></i>
                        <h3>Não existem categorias</h3>
                        <p>Não foram encontradas categorias para esta pesquisa.</p>
                    </div>
                ) : (
                    <div className="admin-categories-table-wrapper">
                        <table className="table admin-categories-table align-middle">
                            <thead>
                                <tr>
                                    <th>Categoria</th>
                                    <th>Descrição</th>
                                    <th>Produtos ativos</th>
                                    <th>Estado</th>
                                    <th className="text-end">Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.map((category) => (
                                    <tr key={category.id}>
                                        <td>
                                            <strong>{category.nome}</strong>
                                            <small className="d-block text-muted">
                                                ID: {category.id}
                                            </small>
                                        </td>

                                        <td>{category.descricao || '—'}</td>

                                        <td>{category.produtos_ativos}</td>

                                        <td>
                                            <span
                                                className={`admin-category-status ${category.ativo === 1 ? 'active' : 'inactive'
                                                    }`}
                                            >
                                                {category.ativo === 1 ? 'Ativa' : 'Inativa'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-category-actions">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => openEditForm(category)}
                                                    title="Editar categoria"
                                                    aria-label={`Editar ${category.nome}`}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className={`btn btn-sm ${category.ativo === 1
                                                        ? 'btn-outline-danger'
                                                        : 'btn-outline-success'
                                                        }`}
                                                    onClick={() => void handleToggleStatus(category)}
                                                    title={
                                                        category.ativo === 1
                                                            ? 'Desativar categoria'
                                                            : 'Ativar categoria'
                                                    }
                                                    aria-label={
                                                        category.ativo === 1
                                                            ? `Desativar ${category.nome}`
                                                            : `Ativar ${category.nome}`
                                                    }
                                                >
                                                    <i
                                                        className={`bi ${category.ativo === 1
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

            {categoryToToggle && (
                <ConfirmDialog
                    title={
                        categoryToToggle.ativo === 1
                            ? 'Desativar categoria'
                            : 'Ativar categoria'
                    }
                    message={
                        categoryToToggle.ativo === 1
                            ? `Tens a certeza de que pretendes desativar a categoria "${categoryToToggle.nome}"?`
                            : `Queres ativar a categoria "${categoryToToggle.nome}"?`
                    }
                    confirmText={
                        categoryToToggle.ativo === 1 ? 'Desativar' : 'Ativar'
                    }
                    variant={
                        categoryToToggle.ativo === 1 ? 'danger' : 'success'
                    }
                    loading={updatingStatus}
                    onConfirm={confirmToggleStatus}
                    onCancel={() => setCategoryToToggle(null)}
                />
            )}
        </div>
    )
}

export default AdminCategories
