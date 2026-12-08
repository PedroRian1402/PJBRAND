
import { Link } from 'react-router-dom'
import './OrderConfirmation.css'

function OrderConfirmation() {
  return (
    <div className="confirmation-page">
      <div className="container">
        <div className="confirmation-card">
          <div className="confirmation-icon">
            <i className="bi bi-check-lg"></i>
          </div>

          <span className="section-eyebrow">
            Obrigado pela tua preferência
          </span>

          <h1>Encomenda confirmada!</h1>

          <p>
            Os teus dados foram recebidos com sucesso.
            Estamos ansiosos por preparar a tua encomenda.
          </p>

          <div className="confirmation-info">
            <i className="bi bi-info-circle"></i>
            <span>
              Esta é uma confirmação demonstrativa.
              A encomenda ainda não foi registada na base de dados.
            </span>
          </div>

          <div className="confirmation-actions">
            <Link to="/produtos" className="btn btn-success">
              Continuar a comprar
            </Link>

            <Link to="/" className="btn btn-outline-success">
              Voltar ao início
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmation
