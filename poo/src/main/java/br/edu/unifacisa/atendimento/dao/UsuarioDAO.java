package br.edu.unifacisa.atendimento.dao;

import br.edu.unifacisa.atendimento.db.ConexaoBD;
import br.edu.unifacisa.atendimento.exception.PersistenciaException;
import br.edu.unifacisa.atendimento.model.*;
import org.mindrot.jbcrypt.BCrypt;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class UsuarioDAO implements Dao<Usuario> {

    private static final String SELECT_BASE = "SELECT id, nome, email, senha, perfil, crm, especialidade, cpf, telefone, criado_em FROM usuarios";


    @Override
    public void inserir(Usuario entidade) {
        String sql = "INSERT INTO usuarios (nome, email, senha, perfil, crm, especialidade, cpf, telefone) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

        String senhaHash = gerarHashSeNecessario(entidade.getSenha());

        try (Connection connection = ConexaoBD.getConnection();
             PreparedStatement preparedStatement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)){
            preparedStatement.setString(1, entidade.getNome());
            preparedStatement.setString(2, entidade.getEmail());
            preparedStatement.setString(3, senhaHash);
            preparedStatement.setString(4, entidade.getPerfil().getValor());

            preencherCampos(preparedStatement, entidade, 5);

            preparedStatement.executeUpdate();
            entidade.setSenha(senhaHash);

            try (ResultSet keys = preparedStatement.getGeneratedKeys()){
                if (keys.next()) {
                    entidade.setId(keys.getInt(1));
                }
            }
        } catch (SQLException e){
            throw new PersistenciaException("Erro ao cadastrar o usuário.", e);
        }
    }

    @Override
    public void atualizar(Usuario entidade) {
        String sql = "UPDATE usuarios SET nome = ?, email = ?, senha = ?, "
                + "crm = ?, especialidade = ?, cpf = ?, telefone = ? WHERE id = ?";

        String senhaHash = gerarHashSeNecessario(entidade.getSenha());

        try (Connection connection = ConexaoBD.getConnection();
        PreparedStatement preparedStatement = connection.prepareStatement(sql)){

            preparedStatement.setString(1, entidade.getNome());
            preparedStatement.setString(2, entidade.getEmail());
            preparedStatement.setString(3, senhaHash);
            preencherCampos(preparedStatement, entidade, 4);
            preparedStatement.setInt(8, entidade.getId());
            
            preparedStatement.executeUpdate();
            entidade.setSenha(senhaHash);
        } catch (SQLException e){
            throw new PersistenciaException("Erro ao atualizar usuário.", e);
        }
    }

    @Override
    public void excluir(int id) {
        String sql = "DELETE FROM usuarios WHERE id = ?";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao excluir usuário.", e);
        }
    }

    @Override
    public Optional<Usuario> buscarPorId(int id) {
        String sql = SELECT_BASE + " WHERE id = ?";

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
            throw new PersistenciaException("Erro ao buscar usuário por ID.", e);
        }
    }

    @Override
    public List<Usuario> listarTodos() {
        String sql = SELECT_BASE + " ORDER BY id";
        List<Usuario> usuarios = new ArrayList<>();

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                usuarios.add(mapear(rs));
            }
            return usuarios;
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao listar usuários.", e);
        }
    }

    public Optional<Usuario> buscarPorEmail(String email) {
        if (email == null || email.isBlank()) {
            return Optional.empty();
        }

        String sql = SELECT_BASE + " WHERE email = ?";

        try (Connection conn = ConexaoBD.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, email.trim().toLowerCase());

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapear(rs));
                }
                return Optional.empty();
            }
        } catch (SQLException e) {
            throw new PersistenciaException("Erro ao buscar usuário por e-mail.", e);
        }
    }

    private String gerarHashSeNecessario(String senha){
        if (senha != null && (senha.startsWith("$2a$") || senha.startsWith("$2b$") || senha.startsWith("$2y$"))) {
            return senha;
        }
        return BCrypt.hashpw(senha, BCrypt.gensalt(10));
    }

    private void preencherCampos(PreparedStatement preparedStatement, Usuario usuario, int indiceInicial) throws SQLException {

        if (usuario instanceof Medico medico){
            preparedStatement.setString(indiceInicial, medico.getCrm());
            preparedStatement.setString(indiceInicial + 1, medico.getEspecialidade());
            preparedStatement.setNull(indiceInicial + 2, Types.VARCHAR);
            preparedStatement.setNull(indiceInicial + 3, Types.VARCHAR);
        }
        else if (usuario instanceof Paciente paciente) {
            preparedStatement.setNull(indiceInicial, Types.VARCHAR);
            preparedStatement.setNull(indiceInicial + 1, Types.VARCHAR);
            preparedStatement.setString(indiceInicial + 2, paciente.getCpf());
            if (paciente.getTelefone() != null){
                preparedStatement.setString(indiceInicial + 3, paciente.getTelefone());
            }
            else {
                preparedStatement.setNull(indiceInicial + 3, Types.VARCHAR);
            }
        } else {
            preparedStatement.setNull(indiceInicial, Types.VARCHAR);
            preparedStatement.setNull(indiceInicial + 1, Types.VARCHAR);
            preparedStatement.setNull(indiceInicial + 2, Types.VARCHAR);
            preparedStatement.setNull(indiceInicial + 3, Types.VARCHAR);
        }
    }

    private Usuario mapear(ResultSet rs) throws SQLException {
        Perfil perfil = Perfil.deTexto(rs.getString("perfil"));
        String nome = rs.getString("nome");
        String email = rs.getString("email");
        String senha = rs.getString("senha");

        Usuario usuario = switch (perfil) {
            case MEDICO -> new Medico(nome, email, senha, rs.getString("crm"), rs.getString("especialidade"));
            case SECRETARIA -> new Secretaria(nome, email, senha);
            case PACIENTE -> new Paciente(nome, email, senha, rs.getString("cpf"), rs.getString("telefone"));
        };

        usuario.setId(rs.getInt("id"));
        Timestamp criadoEm = rs.getTimestamp("criado_em");
        if (criadoEm != null) {
            usuario.setCriadoEm(criadoEm.toLocalDateTime());
        }
        return usuario;
    }
}
