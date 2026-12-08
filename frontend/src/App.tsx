import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'

import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'

import { CartProvider } from './context/CartContext'

function App() {
  return (
    <CartProvider>
      <Navbar />

      <main>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/produtos" element={<Products />} />
          <Route path="/produto/:id" element={<ProductDetail />} />
          <Route path="/carrinho" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/encomenda-confirmada" element={<OrderConfirmation />}
          />
        </Routes>
      </main>

      <Footer />
    </CartProvider>
  )
}

export default App
