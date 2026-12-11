import { FaUserInjured, FaCalendarCheck, FaUserMd } from 'react-icons/fa'

const resumo = [
  { titulo: 'Consultas hoje', valor: 24, icone: <FaCalendarCheck /> },
  { titulo: 'Pacientes aguardando', valor: 5, icone: <FaUserInjured /> },
  { titulo: 'Médicos em atendimento', valor: 8, icone: <FaUserMd /> },
]

const pendencias = [
  { id: 1, paciente: 'Ana Souza', assunto: 'Consulta - Cardiologia', status: 'Aguardando' },
  { id: 2, paciente: 'Carlos Lima', assunto: 'Retorno - Clínico geral', status: 'Confirmada' },
  { id: 3, paciente: 'Mariana Alves', assunto: 'Exame - Laboratório', status: 'Pendente' },
]

export default function PainelSecretaria() {
  return (
    <>
      <h1>Painel da Secretaria</h1>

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

      <section className="sec-table-box">
        <h2>Atendimentos de hoje</h2>
        <table>
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Assunto</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pendencias.map((p) => (
              <tr key={p.id}>
                <td>{p.paciente}</td>
                <td>{p.assunto}</td>
                <td>{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}