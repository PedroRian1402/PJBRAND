import { Routes, Route, Link } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import AdminProducts from './pages/AdminProducts'
import AdminCategories from './pages/AdminCategories'
import AdminOrders from './pages/AdminOrders'
import AdminUsers from './pages/AdminUsers'
import Sobre from './pages/Sobre'
import Contactos from './pages/Contactos'

import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Navbar />

        <main>
          <ScrollToTop />

          <Routes>
            {/* Páginas públicas */}
            <Route path="/" element={<Home />} />
            <Route path="/produtos" element={<Products />} />
            <Route path="/produto/:id" element={<ProductDetail />} />
            <Route path="/carrinho" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registo" element={<Register />} />
            <Route path="/sobre" element={<Sobre />} />
            <Route path="/contactos" element={<Contactos />} />

            {/* Páginas reservadas a utilizadores autenticados */}
            <Route element={<ProtectedRoute />}>
              <Route
                path="/checkout"
                element={<Checkout />}
              />
              <Route
                path="/encomenda-confirmada"
                element={<OrderConfirmation />}
              />
              <Route
                path="/perfil"
                element={<Profile />}
              />
            </Route>

            {/* Futuras páginas exclusivas de administradores */}
            <Route element={<ProtectedRoute adminOnly />}>
              <Route
                path="/admin/dashboard"
                element={
                  <div className="container py-5">
                    <h1>Área administrativa</h1>
                    <p>Painel de gestão da PJBRAND.</p>

                    <div className="d-flex flex-wrap gap-3 mt-3">
                      <Link to="/admin/produtos" className="btn btn-success">
                        Gerir produtos
                      </Link>

                      <Link to="/admin/categorias" className="btn btn-outline-success">
                        Gerir categorias
                      </Link>

                      <Link to="/admin/encomendas" className="btn btn-outline-success">
                        Gerir encomendas
                      </Link>

                      <Link to="/admin/utilizadores" className="btn btn-outline-success">
                        Gerir utilizadores
                      </Link>
                    </div>
                  </div>
                }
              />

              <Route path="/admin/produtos" element={<AdminProducts />} />
              <Route path="/admin/categorias" element={<AdminCategories />} />
              <Route path="/admin/encomendas" element={<AdminOrders />} />
              <Route path="/admin/utilizadores" element={<AdminUsers />} />
            </Route>
          </Routes>
        </main>

        <Footer />
      </CartProvider>
    </AuthProvider>
  )
}

export default App
