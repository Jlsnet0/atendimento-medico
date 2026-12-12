import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'
import { hoje, formatarDia } from '../../utils/datas'

// "12 - Ana Souza" ou "12" -> 12
const idDe = (texto) => parseInt(texto, 10)

const formVazio = () => ({ paciente: '', medico: '', data: hoje(), hora: '' })

export default function AgendarConsulta() {
  const [consultas, setConsultas] = useState([])
  const [form, setForm] = useState(formVazio())
  const [loading, setLoading] = useState(false)
  const [mensagem, setMensagem] = useState(null) // { tipo, texto }

  useEffect(() => {
    carregarConsultas()
  }, [])

  // A API não tem rota para listar pacientes/médicos, então as sugestões
  // vêm das consultas existentes. Os demais são informados pelo ID
  // (o ID do paciente aparece ao cadastrá-lo).
  async function carregarConsultas() {
    try {
      const res = await api.get('/consultas')
      setConsultas(res.data)
    } catch {
      // sem sugestões, mas ainda dá para agendar digitando o ID
    }
  }

  const pacientes = useMemo(() => {
    const mapa = new Map()
    consultas.forEach((c) => mapa.set(c.paciente_id, c.paciente_nome))
    return [...mapa].map(([id, nome]) => ({ id, nome }))
  }, [consultas])

  const medicos = useMemo(() => {
    const mapa = new Map()
    consultas.forEach((c) =>
      mapa.set(c.medico_id, { nome: c.medico_nome, esp: c.medico_especialidade }),
    )
    return [...mapa].map(([id, m]) => ({ id, ...m }))
  }, [consultas])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMensagem(null)

    const paciente_id = idDe(form.paciente)
    const medico_id = idDe(form.medico)
    if (Number.isNaN(paciente_id) || Number.isNaN(medico_id)) {
      setMensagem({
        tipo: 'erro',
        texto: 'Escolha paciente e médico da lista ou digite o ID.',
      })
      return
    }

    const agora = new Date()
    const escolhida = new Date(`${form.data}T${form.hora}:00`)
    if (escolhida < agora) {
      setMensagem({ tipo: 'erro', texto: 'Escolha uma data e hora futuras.' })
      return
    }

    setLoading(true)
    try {
      await api.post('/consultas', {
        paciente_id,
        medico_id,
        data_hora: `${form.data} ${form.hora}:00`,
      })
      setMensagem({
        tipo: 'sucesso',
        texto: `Consulta agendada para ${formatarDia(form.data)} às ${form.hora}.`,
      })
      setForm({ ...formVazio(), data: form.data })
      await carregarConsultas()
    } catch (err) {
      const texto =
        err.response?.data?.error ?? 'Não foi possível agendar a consulta.'
      setMensagem({ tipo: 'erro', texto })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1>Agendar consulta</h1>

      <form className="sec-form" onSubmit={handleSubmit}>
        <label>
          Paciente
          <input
            name="paciente"
            list="lista-pacientes"
            value={form.paciente}
            onChange={handleChange}
            placeholder="Escolha da lista ou digite o ID"
            autoComplete="off"
            required
          />
          <datalist id="lista-pacientes">
            {pacientes.map((p) => (
              <option key={p.id} value={`${p.id} - ${p.nome}`} />
            ))}
          </datalist>
        </label>

        <label>
          Médico
          <input
            name="medico"
            list="lista-medicos"
            value={form.medico}
            onChange={handleChange}
            placeholder="Escolha da lista ou digite o ID"
            autoComplete="off"
            required
          />
          <datalist id="lista-medicos">
            {medicos.map((m) => (
              <option
                key={m.id}
                value={`${m.id} - ${m.nome}${m.esp ? ` (${m.esp})` : ''}`}
              />
            ))}
          </datalist>
        </label>

        <label>
          Data
          <input
            type="date"
            name="data"
            value={form.data}
            min={hoje()}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Hora
          <input
            type="time"
            name="hora"
            value={form.hora}
            onChange={handleChange}
            required
          />
        </label>

        {mensagem && (
          <p className={mensagem.tipo === 'erro' ? 'sec-erro' : 'sec-sucesso'}>
            {mensagem.texto}
            {mensagem.tipo === 'sucesso' && (
              <>
                {' '}
                <Link to="/secretaria/agenda">Ver na agenda</Link>
              </>
            )}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Agendando...' : 'Agendar consulta'}
        </button>
      </form>
    </>
  )
}
