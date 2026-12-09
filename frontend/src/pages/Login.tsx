import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login(email, password)
      navigate('/')
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        setError(
          error.response?.data?.message ||
            'Não foi possível iniciar sessão.',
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
              <h1 className="h3 fw-bold">Iniciar sessão</h1>
              <p className="text-muted">
                Bem-vindo de volta à PJBRAND!
              </p>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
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

              <div className="mb-4">
                <label htmlFor="password" className="form-label">
                  Palavra-passe
                </label>

                <input
                  type="password"
                  id="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="A tua palavra-passe"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-success w-100"
                disabled={submitting}
              >
                {submitting ? 'A iniciar sessão...' : 'Entrar'}
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="mb-0">
                Ainda não tens conta?{' '}
                <Link to="/registo" className="text-success fw-semibold">
                  Criar conta
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
