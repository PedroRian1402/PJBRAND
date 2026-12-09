import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type ProtectedRouteProps = {
  adminOnly?: boolean
}

function ProtectedRoute({ adminOnly = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  // Aguardar pela verificação da sessão
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">A carregar...</span>
        </div>
      </div>
    )
  }

  // Redirecionar visitantes para o login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Impedir que clientes acedam à área administrativa
  if (adminOnly && user.tipo_utilizador !== 'administrador') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
