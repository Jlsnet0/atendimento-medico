import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'

const hoje = () => new Date().toLocaleDateString('sv-SE')

const pad = (n) => String(n).padStart(2, '0')

function partes(dataHora) {
  const d = new Date(dataHora.includes('T') ? dataHora : dataHora.replace(' ', 'T'))
  return {
    dia: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    hora: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

const rotuloStatus = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
}

const formVazio = (data) => ({ paciente: '', medico: '', data, hora: '' })

// "12 - Ana Souza" ou "12" -> 12
const idDe = (texto) => parseInt(texto, 10)

export default function Agenda() {
  const [data, setData] = useState(hoje())
  const [consultas, setConsultas] = useState([])
  const [form, setForm] = useState(null) // null = formulário fechado
  const [editando, setEditando] = useState(null) // consulta sendo remarcada
  const [loading, setLoading] = useState(false)
  const [mensagem, setMensagem] = useState(null) // { tipo, texto }

useEffect(() => {
  carregarConsultas()
}, [])

  async function carregarConsultas() {
    try {
      const res = await api.get('/consultas')
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar a agenda.' })
    }
  }

  // A API não tem rota para listar pacientes/médicos, então as sugestões
// vêm das consultas existentes. Os demais são informados pelo ID.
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

const doDia = consultas
  .filter((c) => partes(c.data_hora).dia === data)
  .sort((a, b) => partes(a.data_hora).hora.localeCompare(partes(b.data_hora).hora))

  function abrirNovo() {
    setEditando(null)
    setForm(formVazio(data))
    setMensagem(null)
  }

  function abrirRemarcar(consulta) {
    setEditando(consulta)
    setForm({
      pacienteId: consulta.pacienteId,
      medicoId: consulta.medicoId,
      data: consulta.data,
      hora: consulta.hora,
      motivo: consulta.motivo ?? '',
    })
    setMensagem(null)
  }

  function fecharForm() {
    setForm(null)
    setEditando(null)
  }

  async function handleSubmit(e) {
  e.preventDefault()
  setMensagem(null)

  const data_hora = `${form.data} ${form.hora}:00`

  if (!editando) {
    if (Number.isNaN(idDe(form.paciente)) || Number.isNaN(idDe(form.medico))) {
      setMensagem({
        tipo: 'erro',
        texto: 'Escolha paciente e médico da lista ou digite o ID.',
      })
      return
    }
  }

  setLoading(true)
  try {
    if (editando) {
      await api.patch(`/consultas/${editando.id}/remarcar`, { data_hora })
      setMensagem({ tipo: 'sucesso', texto: 'Consulta remarcada.' })
    } else {
      await api.post('/consultas', {
        paciente_id: idDe(form.paciente),
        medico_id: idDe(form.medico),
        data_hora,
      })
      setMensagem({ tipo: 'sucesso', texto: 'Consulta agendada.' })
    }

    fecharForm()
    setData(form.data) // mostra o dia da consulta salva
    await carregarConsultas()
  } catch (err) {
    const texto =
      err.response?.data?.error ?? 'Não foi possível salvar a consulta.'
    setMensagem({ tipo: 'erro', texto })
  } finally {
    setLoading(false)
  }
}

  async function handleSubmit(e) {
    e.preventDefault()
    setMensagem(null)
    setLoading(true)

    try {
      if (editando) {
        await api.patch(`/consultas/${editando.id}`, {
          data: form.data,
          hora: form.hora,
        })
        setMensagem({ tipo: 'sucesso', texto: 'Consulta remarcada.' })
      } else {
        await api.post('/consultas', form)
        setMensagem({ tipo: 'sucesso', texto: 'Consulta agendada.' })
      }

      fecharForm()
      setData(form.data)
      await carregarConsultas()
    } catch (err) {
      const texto =
        err.response?.data?.message ?? 'Não foi possível salvar a consulta.'
      setMensagem({ tipo: 'erro', texto })
    } finally {
      setLoading(false)
    }
  }

  async function cancelar(consulta) {
    const ok = window.confirm(
      `Cancelar a consulta de ${consulta.paciente_nome} às ${partes(consulta.data_hora).hora}?`,
    )
    if (!ok) return

    try {
      await api.patch(`/consultas/${consulta.id}/cancelar`)
      setMensagem({ tipo: 'sucesso', texto: 'Consulta cancelada.' })
      await carregarConsultas()
    } catch (err) {
      const texto =
        err.response?.data?.error ?? 'Não foi possível cancelar a consulta.'
      setMensagem({ tipo: 'erro', texto })
    }
  }

  return (
    <>
      <h1>Agenda</h1>

      <div className="sec-toolbar">
        <label>
          Dia
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </label>
        <Link to="/secretaria/agendar" className="sec-btn">
          + Nova consulta
        </Link>
      </div>

      {mensagem && (
        <p className={mensagem.tipo === 'erro' ? 'sec-erro' : 'sec-sucesso'}>
          {mensagem.texto}
        </p>
      )}

      {form && (
        <form className="sec-form" onSubmit={handleSubmit}>
          <h2>{editando ? 'Remarcar consulta' : 'Nova consulta'}</h2>

          <label>
            Paciente
            <input
                name="paciente"
                list="lista-pacientes"
                value={form.paciente}
                onChange={handleChange}
                placeholder="Escolha da lista ou digite o ID"
                disabled={Boolean(editando)}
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
                disabled={Boolean(editando)}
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

          <div className="sec-form-actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : editando ? 'Remarcar' : 'Agendar'}
            </button>
            <button type="button" className="sec-btn-sec" onClick={fecharForm}>
              Fechar
            </button>
          </div>
        </form>
      )}

      <section className="sec-table-box">
        <h2>Consultas do dia</h2>
        {doDia.length === 0 ? (
          <p>Nenhuma consulta neste dia.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Hora</th>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {doDia.map((c) => (
                <tr key={c.id}>
                  <td>{partes(c.data_hora).hora}</td>
                  <td>{c.paciente_nome}</td>
                  <td>{c.medico_nome}</td>
                  <td>
                    <span className={`sec-status sec-status-${c.status}`}>
                        {rotuloStatus[c.status] ?? c.status}
                    </span>
                  </td>
                  <td className="sec-acoes">
                    {c.status === 'agendada' && (
                      <>
                        <button onClick={() => abrirRemarcar(c)}>Remarcar</button>
                        <button className="perigo" onClick={() => cancelar(c)}>
                          Cancelar
                        </button>
                      </>
                    )}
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