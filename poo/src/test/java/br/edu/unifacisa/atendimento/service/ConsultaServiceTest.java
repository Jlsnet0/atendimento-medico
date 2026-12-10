package br.edu.unifacisa.atendimento.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import br.edu.unifacisa.atendimento.dao.ConsultaDAO;
import br.edu.unifacisa.atendimento.dao.UsuarioDAO;
import br.edu.unifacisa.atendimento.exception.RegraNegocioException;
import br.edu.unifacisa.atendimento.model.Consulta;
import br.edu.unifacisa.atendimento.model.Medico;
import br.edu.unifacisa.atendimento.model.Paciente;
import br.edu.unifacisa.atendimento.model.StatusConsulta;
import br.edu.unifacisa.atendimento.model.Usuario;

class ConsultaServiceTest {
    private ConsultaService service;
    private UsuarioDAOFake usuarioDAO;
    private ConsultaDAOFake consultaDAO;

    private Paciente paciente;
    private Medico medico1;
    private Medico medico2;

    @BeforeEach
    void prepararDados() {
        usuarioDAO = new UsuarioDAOFake();
        consultaDAO = new ConsultaDAOFake();
        service = new ConsultaService(consultaDAO, usuarioDAO);

        paciente = new Paciente("João Silva", "joao@teste.com", "123456", "12345678909", "83999990001");
        usuarioDAO.inserir(paciente);

        medico1 = new Medico("Dr. Carlos", "carlos@teste.com", "123456", "CRM-PB 1111", "Cardiologia");
        usuarioDAO.inserir(medico1);

        medico2 = new Medico("Dra. Helena", "helena@teste.com", "123456", "CRM-PB 2222", "Pediatria");
        usuarioDAO.inserir(medico2);
    }

    @Test
    void deveAgendarConsultaFuturaComSucesso() {
        LocalDateTime amanha = LocalDateTime.now().plusDays(1).withSecond(0).withNano(0);

        Consulta consulta = service.agendar(paciente.getId(), medico1.getId(), amanha);

        assertTrue(consulta.getId() > 0);
        assertEquals(StatusConsulta.AGENDADA, consulta.getStatus());
        assertEquals(paciente.getId(), consulta.getPaciente().getId());
        assertEquals(medico1.getId(), consulta.getMedico().getId());
    }

    @Test
    void naoDeveAgendarConsultaNoPassado_RN03() {
        LocalDateTime passado = LocalDateTime.now().minusHours(1);

        assertThrows(RegraNegocioException.class,
                () -> service.agendar(paciente.getId(), medico1.getId(), passado));
    }

    @Test
    void naoDevePermitirConflitoDeHorarioParaMesmoMedico_RN04() {
        LocalDateTime horario = LocalDateTime.now().plusDays(2).withHour(10).withMinute(0).withSecond(0).withNano(0);
        service.agendar(paciente.getId(), medico1.getId(), horario);

        assertThrows(RegraNegocioException.class,
                () -> service.agendar(paciente.getId(), medico1.getId(), horario));
    }

    @Test
    void deveCancelarConsultaAgendada_RN05() {
        LocalDateTime horario = LocalDateTime.now().plusDays(1);
        Consulta consulta = service.agendar(paciente.getId(), medico1.getId(), horario);

        service.cancelar(consulta.getId());

        Consulta atualizada = consultaDAO.buscarPorId(consulta.getId()).orElseThrow();
        assertEquals(StatusConsulta.CANCELADA, atualizada.getStatus());
    }

    @Test
    void naoDeveCancelarConsultaJaCanceladaOuRealizada_RN05() {
        LocalDateTime horario1 = LocalDateTime.now().plusDays(1);
        Consulta cCancelada = service.agendar(paciente.getId(), medico1.getId(), horario1);
        service.cancelar(cCancelada.getId());

        assertThrows(RegraNegocioException.class, () -> service.cancelar(cCancelada.getId()));

        LocalDateTime horario2 = LocalDateTime.now().plusDays(2);
        Consulta cRealizada = service.agendar(paciente.getId(), medico1.getId(), horario2);
        service.registrarAtendimento(cRealizada.getId(), medico1.getId(), "Paciente sem febre.");

        assertThrows(RegraNegocioException.class, () -> service.cancelar(cRealizada.getId()));
    }

    @Test
    void deveRegistrarAtendimentoPeloMedicoCorretoComObservacoes_RN06() {
        LocalDateTime horario = LocalDateTime.now().plusDays(1);
        Consulta consulta = service.agendar(paciente.getId(), medico1.getId(), horario);

        service.registrarAtendimento(consulta.getId(), medico1.getId(), "Pressão normal.");

        Consulta atualizada = consultaDAO.buscarPorId(consulta.getId()).orElseThrow();
        assertEquals(StatusConsulta.REALIZADA, atualizada.getStatus());
        assertEquals("Pressão normal.", atualizada.getObservacoes());
    }

    @Test
    void naoDeveRegistrarAtendimentoPorOutroMedico_RN06() {
        LocalDateTime horario = LocalDateTime.now().plusDays(1);
        Consulta consulta = service.agendar(paciente.getId(), medico1.getId(), horario);

        assertThrows(RegraNegocioException.class,
                () -> service.registrarAtendimento(consulta.getId(), medico2.getId(), "Tentativa indevida."));
    }

    @Test
    void naoDeveRegistrarAtendimentoSemObservacoes_RN06() {
        LocalDateTime horario = LocalDateTime.now().plusDays(1);
        Consulta consulta = service.agendar(paciente.getId(), medico1.getId(), horario);

        assertThrows(RegraNegocioException.class,
                () -> service.registrarAtendimento(consulta.getId(), medico1.getId(), "   "));
        assertThrows(RegraNegocioException.class,
                () -> service.registrarAtendimento(consulta.getId(), medico1.getId(), null));
    }

    @Test
    void naoDeveRegistrarAtendimentoEmConsultaCanceladaOuJaRealizada_RN05() {
        LocalDateTime horario = LocalDateTime.now().plusDays(1);
        Consulta consulta = service.agendar(paciente.getId(), medico1.getId(), horario);
        service.cancelar(consulta.getId());

        assertThrows(RegraNegocioException.class,
                () -> service.registrarAtendimento(consulta.getId(), medico1.getId(), "Observação."));
    }

    private static class UsuarioDAOFake extends UsuarioDAO {
        private final Map<Integer, Usuario> banco = new HashMap<>();
        private int sequencia = 1;

        @Override
        public void inserir(Usuario entidade) {
            entidade.setId(sequencia++);
            banco.put(entidade.getId(), entidade);
        }

        @Override
        public Optional<Usuario> buscarPorId(int id) {
            return Optional.ofNullable(banco.get(id));
        }
    }

    private static class ConsultaDAOFake extends ConsultaDAO {
        private final Map<Integer, Consulta> banco = new HashMap<>();
        private int sequencia = 1;

        @Override
        public void inserir(Consulta entidade) {
            entidade.setId(sequencia++);
            banco.put(entidade.getId(), entidade);
        }

        @Override
        public void atualizar(Consulta entidade) {
            banco.put(entidade.getId(), entidade);
        }

        @Override
        public Optional<Consulta> buscarPorId(int id) {
            return Optional.ofNullable(banco.get(id));
        }

        @Override
        public boolean existeConflitoHorario(int medicoId, LocalDateTime dataHora) {
            return banco.values().stream()
                    .anyMatch(c -> c.getMedico().getId() == medicoId && c.getDataHora().equals(dataHora));
        }
    }
}
