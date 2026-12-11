import { useEffect, useState } from 'react'
import { FaUserInjured, FaCalendarCheck, FaUserMd } from 'react-icons/fa'
import { api } from '../../services/api'
import { hoje, partes } from '../../utils/datas'

const rotuloStatus = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
}

export default function PainelSecretaria() {
  const [consultas, setConsultas] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    api
      .get('/consultas')
      .then((res) => {
        if (ativo) setConsultas(res.data)
      })
      .catch(() => {
        if (ativo) setErro('Erro ao carregar o painel.')
      })
      .finally(() => {
        if (ativo) setLoading(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  const hojeStr = hoje()
  const deHoje = consultas
    .filter((c) => partes(c.data_hora).dia === hojeStr)
    .sort((a, b) => partes(a.data_hora).hora.localeCompare(partes(b.data_hora).hora))

  const ativasHoje = deHoje.filter((c) => c.status !== 'cancelada')

  const resumo = [
    { titulo: 'Consultas hoje', valor: ativasHoje.length, icone: <FaCalendarCheck /> },
    {
      titulo: 'Pacientes aguardando',
      valor: deHoje.filter((c) => c.status === 'agendada').length,
      icone: <FaUserInjured />,
    },
    {
      titulo: 'Médicos com consultas hoje',
      valor: new Set(ativasHoje.map((c) => c.medico_id)).size,
      icone: <FaUserMd />,
    },
  ]

  return (
    <>
      <h1>Painel da Secretaria</h1>

      {erro && <p className="sec-erro">{erro}</p>}

      <section className="sec-cards">
        {resumo.map((item) => (
          <div className="sec-card" key={item.titulo}>
            <span className="sec-card-icon">{item.icone}</span>
            <div>
              <strong>{loading ? '...' : item.valor}</strong>
              <p>{item.titulo}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="sec-table-box">
        <h2>Atendimentos de hoje</h2>
        {loading ? (
          <p>Carregando...</p>
        ) : deHoje.length === 0 ? (
          <p>Nenhuma consulta para hoje.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Hora</th>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {deHoje.map((c) => (
                <tr key={c.id}>
                  <td>{partes(c.data_hora).hora}</td>
                  <td>{c.paciente_nome}</td>
                  <td>{c.medico_nome}</td>
                  <td>
                    <span className={`sec-status sec-status-${c.status}`}>
                      {rotuloStatus[c.status] ?? c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}