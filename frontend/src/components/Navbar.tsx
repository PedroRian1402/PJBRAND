import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { cartCount } = useCart()
  const { user, logout, loading } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/')
    } catch (error) {
      console.error('Erro ao terminar sessão:', error)
    }
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
      <div className="container">

        {/* Logótipo */}
        <Link className="navbar-brand fw-bold fs-3 text-success" to="/">
          <i className="bi bi-paw me-2"></i>
          PJBRAND
        </Link>

        {/* Botão para dispositivos móveis */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Abrir navegação"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Links de navegação */}
        <div className="collapse navbar-collapse" id="navbarContent">

          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Início
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/produtos">
                Produtos
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/sobre">
                Sobre nós
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/contactos">
                Contactos
              </Link>
            </li>
          </ul>

          {/* Ações do utilizador */}
          <div className="d-flex align-items-center gap-3 flex-wrap">

            {!loading && !user && (
              <>
                <Link to="/login" className="btn btn-outline-success">
                  <i className="bi bi-person me-1"></i>
                  Entrar
                </Link>

                <Link to="/registo" className="btn btn-outline-success">
                  Criar conta
                </Link>
              </>
            )}

            {!loading && user && (
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <Link
                  to="/perfil"
                  className="text-dark text-decoration-none"
                >
                  <i className="bi bi-person-circle me-1"></i>
                  Olá, {user.nome}
                </Link>

                {user.tipo_utilizador === 'administrador' && (
                  <Link to="/admin/dashboard" className="btn btn-outline-success">
                    <i className="bi bi-speedometer2 me-1"></i>
                    Administração
                  </Link>
                )}

                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-1"></i>
                  Terminar sessão
                </button>
              </div>
            )}

            <Link to="/carrinho" className="btn btn-success">
              <i className="bi bi-cart3 me-1"></i>
              Carrinho
              <span className="ms-1">({cartCount})</span>
            </Link>

          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
