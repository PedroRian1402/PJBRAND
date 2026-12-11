import { Link } from 'react-router-dom'
import './Sobre.css'

function Sobre() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container">
          <span className="section-eyebrow">Quem somos</span>
          <h1>Mais carinho e cuidado para os teus animais.</h1>
          <p>
            Na PJBRAND acreditamos que os animais merecem o melhor.
            Criámos este espaço para reunir produtos dedicados ao seu
            bem-estar, conforto e felicidade.
          </p>

          <Link to="/produtos" className="btn btn-success">
            Explorar produtos
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>
        </div>
      </section>

      <section className="about-intro section-spacing">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="section-eyebrow">Sobre a PJBRAND</span>
              <h2>Um espaço pensado para quem cuida.</h2>
              <p>
                A PJBRAND é um projeto de loja online dedicado ao universo
                dos animais de estimação. O objetivo é proporcionar uma
                experiência de compra simples e intuitiva, onde seja fácil
                encontrar produtos para diferentes necessidades.
              </p>
              <p>
                Desde a alimentação aos acessórios, passando pelos
                brinquedos e produtos de higiene, queremos tornar a
                experiência de escolha mais prática para quem procura
                cuidar dos seus animais.
              </p>
            </div>

            <div className="col-lg-6">
              <div className="about-highlight">
                <i className="bi bi-heart-fill"></i>
                <h3>O bem-estar em primeiro lugar</h3>
                <p>
                  Porque cuidar de um animal é também cuidar de um membro
                  da família.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-values section-spacing">
        <div className="container">
          <div className="section-heading">
            <span className="section-eyebrow">Os nossos pilares</span>
            <h2>O que nos inspira</h2>
            <p>
              Princípios que orientam a experiência que queremos oferecer.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="about-value-card">
                <i className="bi bi-heart"></i>
                <h3>Cuidado</h3>
                <p>
                  Valorizamos o bem-estar e as necessidades dos animais
                  de estimação.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="about-value-card">
                <i className="bi bi-stars"></i>
                <h3>Qualidade</h3>
                <p>
                  Procuramos apresentar uma seleção de produtos úteis
                  para o dia a dia dos animais.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="about-value-card">
                <i className="bi bi-shield-check"></i>
                <h3>Confiança</h3>
                <p>
                  Queremos proporcionar uma experiência de compra clara,
                  simples e acessível.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="container text-center">
          <h2>Descobre a PJBRAND</h2>
          <p>
            Explora os nossos produtos e encontra o que procuras
            para o teu companheiro.
          </p>
          <Link to="/produtos" className="btn btn-success">
            Ver produtos
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Sobre
