import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  FaUserInjured,
  FaCalendarCheck,
  FaSignOutAlt,
  FaHome,
} from 'react-icons/fa'
import './PainelSecretaria.css'

export default function SecretariaLayout() {
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="sec-layout">
      <aside className="sec-sidebar">
        <h2>Secretaria</h2>
        <nav>
          <NavLink to="/secretaria" end>
            <FaHome /> Início
          </NavLink>
          <NavLink to="/secretaria/agenda">
            <FaCalendarCheck /> Agenda
          </NavLink>
          <NavLink to="/secretaria/pacientes/novo">
            <FaUserInjured /> Pacientes
          </NavLink>
        </nav>
        <button onClick={handleLogout}>
          <FaSignOutAlt /> Sair
        </button>
      </aside>

      <main className="sec-content">
        <Outlet />
      </main>
    </div>
  )
}