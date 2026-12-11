import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  FaCalendarCheck,
  FaCheckCircle,
  FaTimesCircle,
  FaSignOutAlt,
} from 'react-icons/fa'
import { api } from '../../services/api'
import { logout } from '../../services/auth'
import { partes, formatarDia } from '../../utils/datas'
import '../secretaria/PainelSecretaria.css'

const rotuloStatus = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
}

function medicoDe(c) {
  return c.medico_especialidade
    ? `${c.medico_nome} (${c.medico_especialidade})`
    : c.medico_nome
}

export default function PainelPaciente() {
  const navigate = useNavigate()
  const [consultas, setConsultas] = useState([])
  const [selecionada, setSelecionada] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api
      .get('/consultas/minhas')
      .then((res) => setConsultas(res.data))
      .catch(() => setErro('Erro ao carregar suas consultas.'))
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const proximas = consultas
    .filter((c) => c.status === 'agendada')
    .sort((a, b) => a.data_hora.localeCompare(b.data_hora))

  const historico = consultas
    .filter((c) => c.status !== 'agendada')
    .sort((a, b) => b.data_hora.localeCompare(a.data_hora))

  const resumo = [
    { titulo: 'Próximas consultas', valor: proximas.length, icone: <FaCalendarCheck /> },
    {
      titulo: 'Consultas realizadas',
      valor: consultas.filter((c) => c.status === 'realizada').length,
      icone: <FaCheckCircle />,
    },
    {
      titulo: 'Consultas canceladas',
      valor: consultas.filter((c) => c.status === 'cancelada').length,
      icone: <FaTimesCircle />,
    },
  ]

  function linha(c, comObservacoes) {
    const { dia, hora } = partes(c.data_hora)
    return (
      <tr key={c.id}>
        <td>{formatarDia(dia)}</td>
        <td>{hora}</td>
        <td>{medicoDe(c)}</td>
        <td>
          <span className={`sec-status sec-status-${c.status}`}>
            {rotuloStatus[c.status] ?? c.status}
          </span>
        </td>
        {comObservacoes && (
          <td className="sec-acoes">
            {c.status === 'realizada' && (
              <button onClick={() => setSelecionada(c)}>Ver observações</button>
            )}
          </td>
        )}
      </tr>
    )
  }

  return (
    <div className="sec-layout">
      <aside className="sec-sidebar">
        <h2>Paciente</h2>
        <nav>
          <NavLink to="/paciente" end>
            <FaCalendarCheck /> Minhas consultas
          </NavLink>
        </nav>
        <button onClick={handleLogout}>
          <FaSignOutAlt /> Sair
        </button>
      </aside>

      <main className="sec-content">
        <h1>Minhas consultas</h1>

        <section className="sec-cards">
          {resumo.map((item) => (
            <div className="sec-card" key={item.titulo}>
              <span className="sec-card-icon">{item.icone}</span>
              <div>
                <strong>{item.valor}</strong>
                <p>{item.titulo}</p>
              </div>
            </div>
          ))}
        </section>

        {erro && <p className="sec-erro">{erro}</p>}

        {selecionada && (
          <form className="sec-form" onSubmit={(e) => e.preventDefault()}>
            <h2>Observações do atendimento</h2>
            <p>
              {formatarDia(partes(selecionada.data_hora).dia)} às{' '}
              {partes(selecionada.data_hora).hora} - {medicoDe(selecionada)}
            </p>
            <p className="sec-obs">
              {selecionada.observacoes || 'Sem observações.'}
            </p>
            <div className="sec-form-actions">
              <button
                type="button"
                className="sec-btn-sec"
                onClick={() => setSelecionada(null)}
              >
                Fechar
              </button>
            </div>
          </form>
        )}

        <section className="sec-table-box">
          <h2>Próximas consultas</h2>
          {proximas.length === 0 ? (
            <p>Você não tem consultas agendadas.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Hora</th>
                  <th>Médico</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>{proximas.map((c) => linha(c, false))}</tbody>
            </table>
          )}
        </section>

        <section className="sec-table-box" style={{ marginTop: 24 }}>
          <h2>Histórico</h2>
          {historico.length === 0 ? (
            <p>Nenhuma consulta anterior.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Hora</th>
                  <th>Médico</th>
                  <th>Status</th>
                  <th>Detalhes</th>
                </tr>
              </thead>
              <tbody>{historico.map((c) => linha(c, true))}</tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  )
}