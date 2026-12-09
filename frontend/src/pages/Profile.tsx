import { useState, type FormEvent } from 'react'
import axios from 'axios'

import { useAuth } from '../context/AuthContext'

function Profile() {
  const { user, updateProfile, updatePassword } = useAuth()

  const [nome, setNome] = useState(user?.nome ?? '')
  const [email, setEmail] = useState(user?.email ?? '')

  const [passwordAtual, setPasswordAtual] = useState('')
  const [novaPassword, setNovaPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')

  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setProfileMessage('')
    setProfileError('')
    setSavingProfile(true)

    try {
      await updateProfile(nome, email)

      setProfileMessage('Os teus dados foram atualizados com sucesso.')
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        setProfileError(
          error.response?.data?.message ||
            'Não foi possível atualizar os teus dados.',
        )
      } else {
        setProfileError('Ocorreu um erro inesperado.')
      }
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setPasswordMessage('')
    setPasswordError('')

    if (novaPassword.length < 8) {
      setPasswordError(
        'A nova palavra-passe deve ter pelo menos 8 caracteres.',
      )
      return
    }

    if (novaPassword !== confirmarPassword) {
      setPasswordError('As palavras-passe não coincidem.')
      return
    }

    setSavingPassword(true)

    try {
      await updatePassword(
        passwordAtual,
        novaPassword,
        confirmarPassword,
      )

      setPasswordMessage('A palavra-passe foi alterada com sucesso.')

      setPasswordAtual('')
      setNovaPassword('')
      setConfirmarPassword('')
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        setPasswordError(
          error.response?.data?.message ||
            'Não foi possível alterar a palavra-passe.',
        )
      } else {
        setPasswordError('Ocorreu um erro inesperado.')
      }
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-9">
          <div className="mb-4">
            <h1 className="fw-bold">A minha conta</h1>
            <p className="text-muted">
              Consulta e gere os teus dados pessoais e de segurança.
            </p>
          </div>

          <div className="card border-0 shadow-sm p-4 mb-4">
            <h2 className="h4 fw-bold mb-4">Dados pessoais</h2>

            {profileMessage && (
              <div className="alert alert-success" role="alert">
                {profileMessage}
              </div>
            )}

            {profileError && (
              <div className="alert alert-danger" role="alert">
                {profileError}
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              <div className="mb-3">
                <label htmlFor="profileNome" className="form-label">
                  Nome completo
                </label>

                <input
                  type="text"
                  id="profileNome"
                  className="form-control"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="profileEmail" className="form-label">
                  Email
                </label>

                <input
                  type="email"
                  id="profileEmail"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-success"
                disabled={savingProfile}
              >
                {savingProfile ? 'A guardar...' : 'Guardar alterações'}
              </button>
            </form>
          </div>

          <div className="card border-0 shadow-sm p-4">
            <h2 className="h4 fw-bold mb-2">Segurança</h2>

            <p className="text-muted mb-4">
              Altera a tua palavra-passe para manteres a conta protegida.
            </p>

            {passwordMessage && (
              <div className="alert alert-success" role="alert">
                {passwordMessage}
              </div>
            )}

            {passwordError && (
              <div className="alert alert-danger" role="alert">
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit}>
              <div className="mb-3">
                <label htmlFor="passwordAtual" className="form-label">
                  Palavra-passe atual
                </label>

                <input
                  type="password"
                  id="passwordAtual"
                  className="form-control"
                  value={passwordAtual}
                  onChange={(event) => setPasswordAtual(event.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="novaPassword" className="form-label">
                  Nova palavra-passe
                </label>

                <input
                  type="password"
                  id="novaPassword"
                  className="form-control"
                  value={novaPassword}
                  onChange={(event) => setNovaPassword(event.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="confirmarPassword" className="form-label">
                  Confirmar nova palavra-passe
                </label>

                <input
                  type="password"
                  id="confirmarPassword"
                  className="form-control"
                  value={confirmarPassword}
                  onChange={(event) =>
                    setConfirmarPassword(event.target.value)
                  }
                  minLength={8}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-success"
                disabled={savingPassword}
              >
                {savingPassword
                  ? 'A alterar...'
                  : 'Alterar palavra-passe'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
