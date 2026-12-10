package br.edu.unifacisa.atendimento.dao;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mindrot.jbcrypt.BCrypt;

import br.edu.unifacisa.atendimento.model.Medico;
import br.edu.unifacisa.atendimento.model.Paciente;
import br.edu.unifacisa.atendimento.model.Secretaria;
import br.edu.unifacisa.atendimento.model.Usuario;

class UsuarioDAOTest {
    private UsuarioDAO usuarioDAO;
    private List<Integer> idsParaLimpar;

    @BeforeEach
    void preparar() {
        usuarioDAO = new UsuarioDAO();
        idsParaLimpar = new ArrayList<>();
    }

    @AfterEach
    void limparDadosCriados() {
        for (Integer id : idsParaLimpar) {
            usuarioDAO.excluir(id);
        }
    }

    private String emailUnico() {
        return "teste-" + UUID.randomUUID() + "@clinica.com";
    }

    @Test
    void deveInserirEBuscarMedicoComSenhaEmHashBCrypt() {
        String email = emailUnico();
        Medico medico = new Medico("Dr. Teste", email, "senha123", "CRM-PB 9999", "Ortopedia");

        usuarioDAO.inserir(medico);
        idsParaLimpar.add(medico.getId());

        assertTrue(medico.getId() > 0);

        Usuario encontrado = usuarioDAO.buscarPorId(medico.getId()).orElseThrow();
        Medico medicoEncontrado = assertInstanceOf(Medico.class, encontrado);
        assertEquals("CRM-PB 9999", medicoEncontrado.getCrm());
        assertTrue(medicoEncontrado.getSenha().startsWith("$2a$10$"));
        assertTrue(BCrypt.checkpw("senha123", medicoEncontrado.getSenha()));
    }

    @Test
    void deveInserirEBuscarPacientePorEmail() {
        String email = emailUnico();
        Paciente paciente = new Paciente("Ana Teste", email, "minhasenha", "52998224725", "83988887777");

        usuarioDAO.inserir(paciente);
        idsParaLimpar.add(paciente.getId());

        Usuario encontrado = usuarioDAO.buscarPorEmail(email).orElseThrow();
        Paciente pacienteEncontrado = assertInstanceOf(Paciente.class, encontrado);
        assertEquals("52998224725", pacienteEncontrado.getCpf());
        assertEquals("83988887777", pacienteEncontrado.getTelefone());
    }

    @Test
    void deveAtualizarUsuarioSemDuplicarHashBCrypt() {
        String email = emailUnico();
        Secretaria secretaria = new Secretaria("Julia Teste", email, "segredo123");

        usuarioDAO.inserir(secretaria);
        idsParaLimpar.add(secretaria.getId());

        secretaria.setNome("Julia Atualizada");
        usuarioDAO.atualizar(secretaria);

        Usuario atualizada = usuarioDAO.buscarPorId(secretaria.getId()).orElseThrow();
        assertEquals("Julia Atualizada", atualizada.getNome());
        assertTrue(BCrypt.checkpw("segredo123", atualizada.getSenha()));
    }

    @Test
    void deveExcluirUsuario() {
        String email = emailUnico();
        Secretaria secretaria = new Secretaria("Temporaria", email, "123456");

        usuarioDAO.inserir(secretaria);
        int id = secretaria.getId();

        usuarioDAO.excluir(id);

        Optional<Usuario> resultado = usuarioDAO.buscarPorId(id);
        assertTrue(resultado.isEmpty());
    }
}