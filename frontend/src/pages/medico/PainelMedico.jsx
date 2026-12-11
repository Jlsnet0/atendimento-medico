import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  FaCalendarCheck,
  FaUserInjured,
  FaCheckCircle,
  FaSignOutAlt,
} from 'react-icons/fa'
import { api } from '../../services/api'
import { logout } from '../../services/auth'
import { hoje, partes } from '../../utils/datas'
import '../secretaria/PainelSecretaria.css'

const rotuloStatus = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
}

export default function PainelMedico() {
  const navigate = useNavigate()
  const [data, setData] = useState(hoje())
  const [consultas, setConsultas] = useState([])
  const [selecionada, setSelecionada] = useState(null)
  const [observacoes, setObservacoes] = useState('')
  const [loading, setLoading] = useState(false)
  const [mensagem, setMensagem] = useState(null)
  const [modo, setModo] = useState('dia')

  useEffect(() => {
    carregar()
  }, [])

  async function carregar() {
    try {
      const res = await api.get('/consultas/medico')
      setConsultas(res.data)
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar a agenda.' })
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const hojeStr = hoje()
  const deHoje = consultas.filter((c) => partes(c.data_hora).dia === hojeStr)

  const resumo = [
    {
      titulo: 'Consultas hoje',
      valor: deHoje.filter((c) => c.status !== 'cancelada').length,
      icone: <FaCalendarCheck />,
    },
    {
      titulo: 'Aguardando atendimento',
      valor: deHoje.filter((c) => c.status === 'agendada').length,
      icone: <FaUserInjured />,
    },
    {
      titulo: 'Atendidas hoje',
      valor: deHoje.filter((c) => c.status === 'realizada').length,
      icone: <FaCheckCircle />,
    },
  ]

  const lista = consultas
    .filter((c) => {
        const { dia } = partes(c.data_hora)
        return modo === 'dia'
        ? dia === data
        : c.status === 'agendada' && dia >= hojeStr
    })
    .sort((a, b) => a.data_hora.localeCompare(b.data_hora))

  function abrir(consulta) {
    setSelecionada(consulta)
    setObservacoes('')
    setMensagem(null)
  }

  function fechar() {
    setSelecionada(null)
    setObservacoes('')
  }

  async function salvar(e) {
    e.preventDefault()
    setMensagem(null)

    const ok = window.confirm('Registrar o atendimento? Depois de salvo, não será possível editar.',)
      if (!ok) return

    setLoading(true)

    try {
      await api.patch(`/consultas/${selecionada.id}/atendimento`, {
        observacoes,
      })
      fechar()
      setMensagem({ tipo: 'sucesso', texto: 'Atendimento registrado.' })
      await carregar()
    } catch (err) {
      const texto =
        err.response?.data?.error ?? 'Não foi possível registrar o atendimento.'
      setMensagem({ tipo: 'erro', texto })
    } finally {
      setLoading(false)
    }
  }

  const realizada = selecionada?.status === 'realizada'

  return (
    <div className="sec-layout">
      <aside className="sec-sidebar">
        <h2>Médico</h2>
        <nav>
          <NavLink to="/medico" end>
            <FaCalendarCheck /> Minha agenda
          </NavLink>
        </nav>
        <button onClick={handleLogout}>
          <FaSignOutAlt /> Sair
        </button>
      </aside>

      <main className="sec-content">
        <h1>Painel do Médico</h1>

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

        <div className="sec-toolbar">
          <label>
            Mostrar
            <select value={modo} onChange={(e) => setModo(e.target.value)}>
                <option value="dia">Um dia</option>
                <option value="proximas">Próximas consultas</option>
            </select>
            </label>

            {modo === 'dia' && (
            <label>
                Dia
                <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                />
            </label>
            )}
        </div>

        {mensagem && (
          <p className={mensagem.tipo === 'erro' ? 'sec-erro' : 'sec-sucesso'}>
            {mensagem.texto}
          </p>
        )}

        {selecionada && (
          <form className="sec-form" onSubmit={salvar}>
            <h2>{realizada ? 'Atendimento registrado' : 'Registrar atendimento'}</h2>
            <p>
              <strong>{selecionada.paciente_nome}</strong> -{' '}
              {partes(selecionada.data_hora).hora}
            </p>

            {realizada ? (
              <p className="sec-obs">
                {selecionada.observacoes || 'Sem observações.'}
              </p>
            ) : (
              <>
                <label>
                  Observações
                  <textarea
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    required
                  />
                </label>
                <small>Ao salvar, a consulta passa para "Realizada".</small>
              </>
            )}

            <div className="sec-form-actions">
              {!realizada && (
                <button type="submit" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar atendimento'}
                </button>
              )}
              <button type="button" className="sec-btn-sec" onClick={fechar}>
                Fechar
              </button>
            </div>
          </form>
        )}

        <section className="sec-table-box">
          <h2>{modo === 'dia' ? 'Consultas do dia' : 'Próximas consultas'}</h2>
          {lista.length === 0 ? (
            <p>Nenhuma consulta neste dia.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Hora</th>
                  <th>Paciente</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((c) => {
                  const { dia, hora } = partes(c.data_hora)
                  return (
                    <tr key={c.id}>
                      <td>{dia.split('-').reverse().join('/')}</td>
                      <td>{hora}</td>
                      <td>{c.paciente_nome}</td>
                      <td>
                        <span className={`sec-status sec-status-${c.status}`}>
                          {rotuloStatus[c.status] ?? c.status}
                        </span>
                      </td>
                      <td className="sec-acoes">
                        {c.status === 'agendada' && dia <= hojeStr && (
                          <button onClick={() => abrir(c)}>Atender</button>
                        )}
                        {c.status === 'realizada' && (
                          <button onClick={() => abrir(c)}>Ver observações</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  )
}