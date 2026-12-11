import { Link, useLocation } from 'react-router-dom'
import './OrderConfirmation.css'

interface OrderConfirmationData {
  order_id: number
  subtotal: string
  custo_envio: string
  total: string
  metodo: string
  pagamento_estado: string
  referencia: string | null
}

function OrderConfirmation() {
  const location = useLocation()

  const order = (
    location.state as { order?: OrderConfirmationData } | null
  )?.order

  const formatPrice = (value: string | number) =>
    Number(value).toLocaleString('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    })

  const paymentMethods: Record<string, string> = {
    cartao: 'Cartão bancário (simulado)',
    referencia: 'Referência de pagamento (simulada)',
    contra_entrega: 'Contraentrega (simulada)',
  }

  return (
    <div className="confirmation-page">
      <div className="container">
        <div className="confirmation-card">
          {order ? (
            <>
              <div className="confirmation-icon">
                <i className="bi bi-check-lg"></i>
              </div>

              <span className="section-eyebrow">
                Obrigado pela tua preferência
              </span>

              <h1>Encomenda registada!</h1>

              <p>
                A tua encomenda foi criada com sucesso.
                Podes consultar os dados abaixo.
              </p>

              <div className="confirmation-info">
                <i className="bi bi-receipt"></i>
                <span>
                  Número da encomenda: <strong>#{order.order_id}</strong>
                </span>
              </div>

              <div className="confirmation-info">
                <i className="bi bi-credit-card"></i>
                <span>
                  Método de pagamento:{' '}
                  <strong>
                    {paymentMethods[order.metodo] ?? order.metodo}
                  </strong>
                </span>
              </div>

              <div className="confirmation-info">
                <i className="bi bi-info-circle"></i>
                <span>
                  Estado do pagamento:{' '}
                  <strong>{order.pagamento_estado}</strong>
                </span>
              </div>

              {order.referencia && (
                <div className="confirmation-info">
                  <i className="bi bi-upc"></i>
                  <span>
                    Referência simulada:{' '}
                    <strong>{order.referencia}</strong>
                  </span>
                </div>
              )}

              <div className="confirmation-info">
                <i className="bi bi-cash-stack"></i>
                <span>
                  Subtotal: <strong>{formatPrice(order.subtotal)}</strong>
                  <br />
                  Envio: <strong>{formatPrice(order.custo_envio)}</strong>
                  <br />
                  Total: <strong>{formatPrice(order.total)}</strong>
                </span>
              </div>

              <div className="confirmation-info">
                <i className="bi bi-shield-check"></i>
                <span>
                  Este é um processo de pagamento demonstrativo.
                  Não foi realizado qualquer pagamento real.
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="confirmation-icon">
                <i className="bi bi-info-lg"></i>
              </div>

              <span className="section-eyebrow">
                Informação
              </span>

              <h1>Dados da encomenda indisponíveis</h1>

              <p>
                Não foi possível recuperar os detalhes da confirmação.
                Consulta as tuas encomendas ou regressa à loja.
              </p>
            </>
          )}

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
