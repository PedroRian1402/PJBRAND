import { useState } from 'react'
import axios from 'axios'
import api from '../services/api'
import './Contactos.css'

type ContactForm = {
  nome: string
  email: string
  assunto: string
  mensagem: string
}

const initialForm: ContactForm = {
  nome: '',
  email: '',
  assunto: '',
  mensagem: '',
}

function Contactos() {
  const [form, setForm] = useState<ContactForm>(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="container">
          <span className="section-eyebrow">Estamos aqui para ajudar</span>
          <h1>Entra em contacto connosco</h1>
          <p>
            Tens alguma dúvida ou sugestão? Envia-nos uma mensagem.
            Teremos todo o gosto em ajudar.
          </p>
        </div>
      </section>

      <section className="contact-content section-spacing">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <div className="contact-info">
                <span className="section-eyebrow">Contactos</span>
                <h2>Fala connosco</h2>
                <p>
                  Queremos proporcionar-te uma boa experiência na PJBRAND.
                  Utiliza o formulário ou contacta-nos através do nosso email.
                </p>

                <div className="contact-info-item">
                  <div className="contact-info-icon">
                    <i className="bi bi-envelope"></i>
                  </div>
                  <div>
                    <h3>Email</h3>
                    <a href="mailto:geral@pjbrand.pt">
                      geral@pjbrand.pt
                    </a>
                  </div>
                </div>

                <div className="contact-info-item">
                  <div className="contact-info-icon">
                    <i className="bi bi-geo-alt"></i>
                  </div>
                  <div>
                    <h3>Localização</h3>
                    <p>Portugal</p>
                  </div>
                </div>

                <div className="contact-info-note">
                  <i className="bi bi-heart-fill"></i>
                  <span>
                    Estamos disponíveis para ouvir as tuas dúvidas e sugestões.
                  </span>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="contact-form-card">
                <h2>Envia-nos uma mensagem</h2>
                <p className="contact-form-description">
                  Preenche os campos abaixo para entrares em contacto.
                </p>

                {successMessage && (
                  <div className="alert alert-success" role="status">
                    {successMessage}
                  </div>
                )}

                {errorMessage && (
                  <div className="alert alert-danger" role="alert">
                    {errorMessage}
                  </div>
                )}

                <form
                  onSubmit={async (event) => {
                    event.preventDefault()
                    setSuccessMessage('')
                    setErrorMessage('')
                    setIsSubmitting(true)

                    try {
                      const response = await api.post('/contact', form)

                      setSuccessMessage(
                        response.data.message ||
                          'A tua mensagem foi enviada com sucesso.',
                      )
                      setForm(initialForm)
                    } catch (error: unknown) {
                      if (axios.isAxiosError<{ message?: string }>(error)) {
                        setErrorMessage(
                          error.response?.data?.message ||
                            'Não foi possível enviar a mensagem. Tenta novamente.',
                        )
                      } else {
                        setErrorMessage(
                          'Ocorreu um erro inesperado. Tenta novamente.',
                        )
                      }
                    } finally {
                      setIsSubmitting(false)
                    }
                  }}
                >
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact-name" className="form-label">
                        Nome
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        name="nome"
                        className="form-control"
                        placeholder="O teu nome"
                        value={form.nome}
                        onChange={handleChange}
                        maxLength={100}
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email" className="form-label">
                        Email
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        name="email"
                        className="form-control"
                        placeholder="O teu email"
                        value={form.email}
                        onChange={handleChange}
                        maxLength={150}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-subject" className="form-label">
                        Assunto
                      </label>
                      <input
                        type="text"
                        id="contact-subject"
                        name="assunto"
                        className="form-control"
                        placeholder="Assunto da mensagem"
                        value={form.assunto}
                        onChange={handleChange}
                        maxLength={150}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message" className="form-label">
                        Mensagem
                      </label>
                      <textarea
                        id="contact-message"
                        name="mensagem"
                        className="form-control"
                        rows={6}
                        placeholder="Escreve aqui a tua mensagem..."
                        value={form.mensagem}
                        onChange={handleChange}
                        maxLength={3000}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <button
                        type="submit"
                        className="btn btn-success contact-submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              aria-hidden="true"
                            ></span>
                            A enviar...
                          </>
                        ) : (
                          <>
                            Enviar mensagem
                            <i className="bi bi-send ms-2"></i>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Contactos
