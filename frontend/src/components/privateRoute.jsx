import { Navigate } from 'react-router-dom'
import { getToken, perfilDoToken } from '../services/auth'

// perfil (opcional): só deixa entrar quem tem esse perfil
export default function PrivateRoute({ children, perfil }) {
  const token = getToken()

  if (!token) return <Navigate to="/login" replace />
  if (perfil && perfilDoToken(token) !== perfil) {
    return <Navigate to="/login" replace />
  }

  return children
}