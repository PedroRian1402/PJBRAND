import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { useAuth } from '../context/AuthContext'

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('As palavras-passe não coincidem.')
      return
    }

    if (password.length < 8) {
      setError('A palavra-passe deve ter pelo menos 8 caracteres.')
      return
    }

    setSubmitting(true)

    try {
      await register(nome, email, password)
      navigate('/login', {
        state: { message: 'Conta criada com sucesso. Já podes iniciar sessão.' },
      })
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        setError(
          error.response?.data?.message ||
            'Não foi possível criar a conta.',
        )
      } else {
        setError('Ocorreu um erro inesperado.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card border-0 shadow-sm p-4">
            <div className="text-center mb-4">
              <h1 className="h3 fw-bold">Criar conta</h1>
              <p className="text-muted">
                Junta-te à família PJBRAND!
              </p>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="nome" className="form-label">
                  Nome completo
                </label>

                <input
                  type="text"
                  id="nome"
                  className="form-control"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  placeholder="O teu nome"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email
                </label>

                <input
                  type="email"
                  id="email"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="O teu email"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Palavra-passe
                </label>

                <input
                  type="password"
                  id="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  minLength={8}
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirmar palavra-passe
                </label>

                <input
                  type="password"
                  id="confirmPassword"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repete a palavra-passe"
                  minLength={8}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-success w-100"
                disabled={submitting}
              >
                {submitting ? 'A criar conta...' : 'Criar conta'}
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="mb-0">
                Já tens conta?{' '}
                <Link to="/login" className="text-success fw-semibold">
                  Iniciar sessão
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register