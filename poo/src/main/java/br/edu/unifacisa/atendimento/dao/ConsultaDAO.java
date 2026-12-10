package br.edu.unifacisa.atendimento.dao;
import br.edu.unifacisa.atendimento.model.StatusConsulta;
import br.edu.unifacisa.atendimento.db.ConexaoBD;
import br.edu.unifacisa.atendimento.exception.PersistenciaException;
import br.edu.unifacisa.atendimento.model.Consulta;
import br.edu.unifacisa.atendimento.model.Medico;
import br.edu.unifacisa.atendimento.model.Paciente;

import java.sql.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class ConsultaDAO implements Dao<Consulta> {
    private static final String SELECT_BASE =
            "SELECT c.id AS c_id, c.data_hora AS c_data_hora, c.status AS c_status, c.observacoes AS c_observacoes, "
                    + "p.id AS p_id, p.nome AS p_nome, p.email AS p_email, p.senha AS p_senha, "
                    + "p.cpf AS p_cpf, p.telefone AS p_telefone, p.criado_em AS p_criado_em, "
                    + "m.id AS m_id, m.nome AS m_nome, m.email AS m_email, m.senha AS m_senha, "
                    + "m.crm AS m_crm, m.especialidade AS m_especialidade, m.criado_em AS m_criado_em "
                    + "FROM consultas c "
                    + "INNER JOIN usuarios p ON p.id = c.paciente_id "
                    + "INNER JOIN usuarios m ON m.id = c.medico_id";

    @Override
    public void inserir(Consulta entidade) {
        String sql = "INSERT INTO consultas (paciente_id, medico_id, data_hora, status, observacoes) "
                + "VALUES (?, ?, ?, ?, ?)";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setInt(1, entidade.getPaciente().getId());
            ps.setInt(2, entidade.getMedico().getId());
            ps.setTimestamp(3, Timestamp.valueOf(entidade.getDataHora()));
            ps.setString(4, entidade.getStatus().getValor());
            if (entidade.getObservacoes() != null) {
                ps.setString(5, entidade.getObservacoes());
            } else {
                ps.setNull(5, Types.VARCHAR);
            }

            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    entidade.setId(keys.getInt(1));
                }
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao cadastrar consulta.", e);
        }
    }

    @Override
    public void atualizar(Consulta entidade) {
        String sql = "UPDATE consultas SET paciente_id = ?, medico_id = ?, data_hora = ?, "
                + "status = ?, observacoes = ? WHERE id = ?";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, entidade.getPaciente().getId());
            ps.setInt(2, entidade.getMedico().getId());
            ps.setTimestamp(3, Timestamp.valueOf(entidade.getDataHora()));
            ps.setString(4, entidade.getStatus().getValor());
            if (entidade.getObservacoes() != null) {
                ps.setString(5, entidade.getObservacoes());
            } else {
                ps.setNull(5, Types.VARCHAR);
            }
            ps.setInt(6, entidade.getId());

            ps.executeUpdate();
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao atualizar consulta.", e);
        }
    }

    @Override
    public void excluir(int id) {
        String sql = "DELETE FROM consultas WHERE id = ?";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao excluir consulta.", e);
        }
    }

    @Override
    public Optional<Consulta> buscarPorId(int id) {
        String sql = SELECT_BASE + " WHERE c.id = ?";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, id);

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapear(rs));
                }
                return Optional.empty();
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao buscar consulta por ID.", e);
        }
    }

    @Override
    public List<Consulta> listarTodos() {
        String sql = SELECT_BASE + " ORDER BY c.data_hora";
        List<Consulta> consultas = new ArrayList<>();

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                consultas.add(mapear(rs));
            }
            return consultas;
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao listar consultas.", e);
        }
    }

    public List<Consulta> listarPorMedico(int medicoId) {
        String sql = SELECT_BASE + " WHERE c.medico_id = ? ORDER BY c.data_hora";
        List<Consulta> consultas = new ArrayList<>();

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, medicoId);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    consultas.add(mapear(rs));
                }
            }
            return consultas;
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao listar consultas do médico.", e);
        }
    }

    public List<Consulta> listarPorPaciente(int pacienteId) {
        String sql = SELECT_BASE + " WHERE c.paciente_id = ? ORDER BY c.data_hora";
        List<Consulta> consultas = new ArrayList<>();

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, pacienteId);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    consultas.add(mapear(rs));
                }
            }
            return consultas;
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao listar consultas do paciente.", e);
        }
    }

    public List<Consulta> listarPorData(LocalDate data) {
        String sql = SELECT_BASE + " WHERE DATE(c.data_hora) = ? ORDER BY c.data_hora";
        List<Consulta> consultas = new ArrayList<>();

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setDate(1, Date.valueOf(data));

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    consultas.add(mapear(rs));
                }
            }
            return consultas;
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao listar consultas por data.", e);
        }
    }

    public boolean existeConflitoHorario(int medicoId, LocalDateTime dataHora) {
        String sql = "SELECT 1 FROM consultas WHERE medico_id = ? AND data_hora = ? LIMIT 1";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, medicoId);
            ps.setTimestamp(2, Timestamp.valueOf(dataHora));

            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao verificar conflito de horário.", e);
        }
    }

    private Consulta mapear(ResultSet rs) throws SQLException {
        Paciente paciente = new Paciente(
                rs.getString("p_nome"),
                rs.getString("p_email"),
                rs.getString("p_senha"),
                rs.getString("p_cpf"),
                rs.getString("p_telefone"));
        paciente.setId(rs.getInt("p_id"));
        Timestamp pCriadoEm = rs.getTimestamp("p_criado_em");
        if (pCriadoEm != null) {
            paciente.setCriadoEm(pCriadoEm.toLocalDateTime());
        }

        Medico medico = new Medico(
                rs.getString("m_nome"),
                rs.getString("m_email"),
                rs.getString("m_senha"),
                rs.getString("m_crm"),
                rs.getString("m_especialidade"));
        medico.setId(rs.getInt("m_id"));
        Timestamp mCriadoEm = rs.getTimestamp("m_criado_em");
        if (mCriadoEm != null) {
            medico.setCriadoEm(mCriadoEm.toLocalDateTime());
        }

        Consulta consulta = new Consulta(
                paciente,
                medico,
                rs.getTimestamp("c_data_hora").toLocalDateTime());
        consulta.setId(rs.getInt("c_id"));
        consulta.setStatus(StatusConsulta.deTexto(rs.getString("c_status")));
        consulta.setObservacoes(rs.getString("c_observacoes"));
        return consulta;
    }
}

