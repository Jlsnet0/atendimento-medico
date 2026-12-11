import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { FaUserCircle, FaLock } from 'react-icons/fa'
import { MdEmail } from 'react-icons/md'
import { api } from '../services/api'
import { perfilDoToken, rotaDoPerfil, perfilAtual } from '../services/auth'

import './Login.css'

export default function Login(){
    const savedEmail = localStorage.getItem('rememberedEmail') ?? ''

    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [remember, setRemember] = useState(Boolean(savedEmail))
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const painel = rotaDoPerfil[perfilAtual()]
      if (painel) return <Navigate to={painel} replace />
      
    async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await api.post('/auth/login', { email, senha })

      const destino = rotaDoPerfil[perfilDoToken(data.token)]
        if (!destino) {
          setError('Este perfil ainda não tem painel disponível.')
          return
      }

      localStorage.removeItem('token')
      sessionStorage.removeItem('token')

      if (remember){
        localStorage.setItem('token', data.token)
        localStorage.setItem('rememberedEmail', email)
      } 
      else{
        sessionStorage.setItem('token', data.token)
        localStorage.removeItem('rememberedEmail')
      }

      navigate(destino)
    } catch (err) {
      setError('E-mail ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <FaUserCircle className="login-avatar" />
        <h1>Bem-vindo</h1>

        <label className="login-field">
          <MdEmail />
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="login-field">
          <FaLock />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </label>

        <label className="login-remember">
          <input type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          />
          Lembrar de mim
        </label>

        <Link to="/forgot-password" className="login-forgot">
          Esqueceu a senha?
        </Link>

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  )

}