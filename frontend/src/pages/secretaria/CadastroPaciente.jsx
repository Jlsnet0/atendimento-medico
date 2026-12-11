import { useState } from 'react'
import { api } from '../../services/api'

const vazio = {
  nome: '',
  cpf: '',
  dataNascimento: '',
  telefone: '',
  email: '',
}

export default function CadastroPaciente() {
  const [form, setForm] = useState(vazio)
  const [loading, setLoading] = useState(false)
  const [mensagem, setMensagem] = useState(null) // { tipo, texto }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMensagem(null)
    setLoading(true)

    try {
      await api.post('/pacientes', {
        ...form,
        cpf: form.cpf.replace(/\D/g, ''),
        telefone: form.telefone.replace(/\D/g, ''),
      })
      setMensagem({ tipo: 'sucesso', texto: 'Paciente cadastrado com sucesso.' })
      setForm(vazio)
    } catch (err) {
      const texto =
        err.response?.data?.message ?? 'Não foi possível cadastrar o paciente.'
      setMensagem({ tipo: 'erro', texto })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1>Cadastrar paciente</h1>

      <form className="sec-form" onSubmit={handleSubmit}>
        <label>
          Nome completo
          <input name="nome" value={form.nome} onChange={handleChange} required />
        </label>

        <label>
          CPF
          <input
            name="cpf"
            value={form.cpf}
            onChange={handleChange}
            placeholder="000.000.000-00"
            required
          />
        </label>

        <label>
          Data de nascimento
          <input
            type="date"
            name="dataNascimento"
            value={form.dataNascimento}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Telefone
          <input
            name="telefone"
            value={form.telefone}
            onChange={handleChange}
            placeholder="(83) 90000-0000"
            required
          />
        </label>

        <label>
          E-mail
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
        </label>

        {mensagem && (
          <p className={mensagem.tipo === 'erro' ? 'login-error' : 'sec-sucesso'}>
            {mensagem.texto}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : 'Cadastrar'}
        </button>
      </form>
    </>
  )
}