import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import PrivateRoute from './components/PrivateRoute'
import SecretariaLayout from './pages/secretaria/SecretariaLayout'
import PainelSecretaria from './pages/secretaria/PainelSecretaria'
import CadastroPaciente from './pages/secretaria/CadastroPaciente'

function Home() {
  return <h1>Home</h1>
}

function About() {
  return <h1>Sobre</h1>
}

export default function App() {
  return (
    <>
      <nav>
        <Link to="/home">Home</Link> | <Link to="/about">Sobre</Link> | <Link to="/Login">Login</Link>
      </nav>

      <Routes>
        <Route path="/secretaria" element={ <PrivateRoute> <SecretariaLayout /> </PrivateRoute> } >
        <Route index element={<PainelSecretaria />} /> 
        <Route path="pacientes/novo" element={<CadastroPaciente />} /> </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </>
  )
}