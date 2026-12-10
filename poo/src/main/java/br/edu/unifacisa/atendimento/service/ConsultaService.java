package br.edu.unifacisa.atendimento.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import br.edu.unifacisa.atendimento.dao.ConsultaDAO;
import br.edu.unifacisa.atendimento.dao.UsuarioDAO;
import br.edu.unifacisa.atendimento.exception.RegraNegocioException;
import br.edu.unifacisa.atendimento.model.Consulta;
import br.edu.unifacisa.atendimento.model.Medico;
import br.edu.unifacisa.atendimento.model.Paciente;
import br.edu.unifacisa.atendimento.model.Usuario;

public class ConsultaService {

    private final ConsultaDAO consultaDAO;
    private final UsuarioDAO usuarioDAO;

    public ConsultaService() {
        this(new ConsultaDAO(), new UsuarioDAO());
    }

    public ConsultaService(ConsultaDAO consultaDAO, UsuarioDAO usuarioDAO) {
        this.consultaDAO = consultaDAO;
        this.usuarioDAO = usuarioDAO;
    }

    public Consulta agendar(int pacienteId, int medicoId, LocalDateTime dataHora) {
        if (dataHora == null || !dataHora.isAfter(LocalDateTime.now())) {
            throw new RegraNegocioException(
                    "A consulta só pode ser agendada para uma data e horário futuros.");
        }

        Usuario usuarioPaciente = usuarioDAO.buscarPorId(pacienteId)
                .orElseThrow(() -> new RegraNegocioException("Paciente não encontrado."));
        if (!(usuarioPaciente instanceof Paciente paciente)) {
            throw new RegraNegocioException("O usuário informado não possui perfil de paciente.");
        }

        Usuario usuarioMedico = usuarioDAO.buscarPorId(medicoId)
                .orElseThrow(() -> new RegraNegocioException("Médico não encontrado."));
        if (!(usuarioMedico instanceof Medico medico)) {
            throw new RegraNegocioException("O usuário informado não possui perfil de médico.");
        }

        if (consultaDAO.existeConflitoHorario(medico.getId(), dataHora)) {
            throw new RegraNegocioException(
                    "O médico já possui uma consulta agendada para este horário.");
        }

        Consulta consulta = new Consulta(paciente, medico, dataHora);
        consultaDAO.inserir(consulta);
        return consulta;
    }

    public void cancelar(int consultaId) {
        Consulta consulta = consultaDAO.buscarPorId(consultaId)
                .orElseThrow(() -> new RegraNegocioException("Consulta não encontrada."));

        consulta.cancelar();
        consultaDAO.atualizar(consulta);
    }

    public void registrarAtendimento(int consultaId, int medicoId, String observacoes) {
        Consulta consulta = consultaDAO.buscarPorId(consultaId)
                .orElseThrow(() -> new RegraNegocioException("Consulta não encontrada."));

        Usuario usuarioMedico = usuarioDAO.buscarPorId(medicoId)
                .orElseThrow(() -> new RegraNegocioException("Médico não encontrado."));
        if (!(usuarioMedico instanceof Medico medico)) {
            throw new RegraNegocioException("O usuário informado não possui perfil de médico.");
        }

        consulta.registrarAtendimento(medico, observacoes);
        consultaDAO.atualizar(consulta);
    }

    public Optional<Consulta> buscarPorId(int consultaId) {
        return consultaDAO.buscarPorId(consultaId);
    }

    public List<Consulta> listarTodas() {
        return consultaDAO.listarTodos();
    }

    public List<Consulta> listarPorMedico(int medicoId) {
        return consultaDAO.listarPorMedico(medicoId);
    }

    public List<Consulta> listarPorPaciente(int pacienteId) {
        return consultaDAO.listarPorPaciente(pacienteId);
    }

    public List<Consulta> listarPorData(LocalDate data) {
        if (data == null) {
            throw new RegraNegocioException("A data é obrigatória para a busca.");
        }
        return consultaDAO.listarPorData(data);
    }
}

