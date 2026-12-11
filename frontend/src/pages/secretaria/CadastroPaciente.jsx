import { useState } from 'react'
import { api } from '../../services/api'

const vazio = { nome: '', email: '', senha: '', cpf: '', telefone: '' }

export default function CadastroPaciente() {
  const [form, setForm] = useState(vazio)
  const [loading, setLoading] = useState(false)
  const [mensagem, setMensagem] = useState(null) // { tipo, texto }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
        const cpf = form.cpf.replace(/\D/g, '')
    if (cpf.length !== 11) {
      setMensagem({ tipo: 'erro', texto: 'O CPF deve ter 11 dígitos.' })
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', {
        nome: form.nome,
        email: form.email,
        senha: form.senha,
        perfil: 'paciente',
        cpf,
        telefone: form.telefone.replace(/\D/g, ''),
      })
      setMensagem({
        tipo: 'sucesso',
        texto: `Paciente cadastrado com sucesso. ID: ${data.userId}`,
      })
      setForm(vazio)
    } catch (err) {
      const texto =
        err.response?.data?.error ?? 'Não foi possível cadastrar o paciente.'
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
          Telefone
          <input
            name="telefone"
            value={form.telefone}
            onChange={handleChange}
            placeholder="(83) 90000-0000"
          />
        </label>

        <label>
          E-mail
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Senha inicial (mínimo 6 caracteres)
          <input
            type="password"
            name="senha"
            value={form.senha}
            onChange={handleChange}
            minLength={6}
            required
          />
        </label>

        {mensagem && (
          <p className={mensagem.tipo === 'erro' ? 'sec-erro' : 'sec-sucesso'}>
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