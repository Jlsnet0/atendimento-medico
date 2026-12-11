import { Navigate } from 'react-router-dom'
import { getToken, perfilDoToken, rotaDoPerfil } from '../services/auth'

export default function PrivateRoute({ children, perfil }) {
  const token = getToken()
  if (!token) return <Navigate to="/login" replace />

  const perfilLogado = perfilDoToken(token)
  if (perfil && perfilLogado !== perfil) {
    return <Navigate to={rotaDoPerfil[perfilLogado] ?? '/login'} replace />
  }

  return children
}