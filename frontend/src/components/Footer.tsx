
import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4 footer-main">

          {/* Identidade da loja */}
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="footer-brand">
              <i className="bi bi-paw-fill me-2"></i>
              PJBRAND
            </Link>

            <p className="footer-description">
              Tudo o que os teus animais precisam,
              com todo o carinho e cuidado que merecem.
            </p>

            <div className="footer-social">
              <a href="#" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="#" aria-label="TikTok">
                <i className="bi bi-tiktok"></i>
              </a>
            </div>
          </div>

          {/* Navegação */}
          <div className="col-lg-2 col-md-6 col-6">
            <h3>Explorar</h3>
            <ul>
              <li><Link to="/">Início</Link></li>
              <li><Link to="/produtos">Produtos</Link></li>
              <li><Link to="/sobre">Sobre nós</Link></li>
              <li><Link to="/contactos">Contactos</Link></li>
            </ul>
          </div>

          {/* Categorias */}
          <div className="col-lg-3 col-md-6 col-6">
            <h3>Categorias</h3>
            <ul>
              <li><Link to="/produtos">Cães</Link></li>
              <li><Link to="/produtos">Gatos</Link></li>
              <li><Link to="/produtos">Alimentação</Link></li>
              <li><Link to="/produtos">Brinquedos</Link></li>
              <li><Link to="/produtos">Higiene</Link></li>
            </ul>
          </div>

          {/* Contactos */}
          <div className="col-lg-3 col-md-6">
            <h3>Contactos</h3>
            <ul className="footer-contact-list">
              <li>
                <i className="bi bi-envelope"></i>
                <a href="mailto:geral@pjbrand.pt">
                  geral@pjbrand.pt
                </a>
              </li>
              <li>
                <i className="bi bi-telephone"></i>
                <span>Contacto a definir</span>
              </li>
              <li>
                <i className="bi bi-geo-alt"></i>
                <span>Portugal</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Rodapé inferior */}
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} PJBRAND.
            Todos os direitos reservados.
          </p>

          <div>
            <Link to="/privacidade">Política de Privacidade</Link>
            <Link to="/termos">Termos e Condições</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
