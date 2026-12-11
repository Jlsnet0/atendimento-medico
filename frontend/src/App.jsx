import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import PrivateRoute from './components/PrivateRoute'
import SecretariaLayout from './pages/secretaria/SecretariaLayout'
import PainelSecretaria from './pages/secretaria/PainelSecretaria'
import CadastroPaciente from './pages/secretaria/CadastroPaciente'
import Agenda from './pages/secretaria/Agenda'
import PainelMedico from './pages/medico/PainelMedico'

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
        <Link to="/Login">Login</Link>
      </nav>

      <Route path="/medico" element={ <PrivateRoute perfil="medico"> <PainelMedico /> </PrivateRoute> } />
      <Routes>
        <Route path="/secretaria" element={ <PrivateRoute perfil="secretaria"> <SecretariaLayout /> </PrivateRoute> } >
        <Route index element={<PainelSecretaria />} /> 
        <Route path="pacientes/novo" element={<CadastroPaciente />} /> 
        <Route path="agenda" element={<Agenda />} /> </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </>
  )
}