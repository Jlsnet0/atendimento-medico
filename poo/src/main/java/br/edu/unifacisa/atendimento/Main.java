package br.edu.unifacisa.atendimento;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Optional;
import java.util.Scanner;

import br.edu.unifacisa.atendimento.dao.ConsultaDAO;
import br.edu.unifacisa.atendimento.dao.UsuarioDAO;
import br.edu.unifacisa.atendimento.exception.PersistenciaException;
import br.edu.unifacisa.atendimento.exception.RegraNegocioException;
import br.edu.unifacisa.atendimento.model.Consulta;
import br.edu.unifacisa.atendimento.model.Medico;
import br.edu.unifacisa.atendimento.model.Paciente;
import br.edu.unifacisa.atendimento.model.Secretaria;
import br.edu.unifacisa.atendimento.model.Usuario;
import br.edu.unifacisa.atendimento.service.ConsultaService;

public class Main {

    private static final DateTimeFormatter FMT_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter FMT_DATA_HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private static final Scanner scanner = new Scanner(System.in);
    private static final UsuarioDAO usuarioDAO = new UsuarioDAO();
    private static final ConsultaService consultaService = new ConsultaService(new ConsultaDAO(), usuarioDAO);

    public static void main(String[] args) {
        System.out.println("=== SISTEMA DE ATENDIMENTO MÉDICO ===");

        boolean executando = true;
        while (executando) {
            System.out.println("\n--- MENU PRINCIPAL ---");
            System.out.println("1 - Gerenciar Usuários");
            System.out.println("2 - Gerenciar Consultas");
            System.out.println("0 - Sair");

            String opcao = lerTexto("Escolha uma opção: ");
            try {
                switch (opcao) {
                    case "1" -> menuUsuarios();
                    case "2" -> menuConsultas();
                    case "0" -> {
                        executando = false;
                        System.out.println("Encerrando o sistema...");
                    }
                    default -> System.out.println("Opção inválida.");
                }
            } catch (NumberFormatException e) {
                System.out.println("[AVISO] Informe um número inteiro válido.");
            } catch (RegraNegocioException | IllegalArgumentException e) {
                System.out.println("[AVISO] " + e.getMessage());
            } catch (PersistenciaException e) {
                System.out.println("[ERRO DE BANCO] " + e.getMessage());
            } catch (DateTimeParseException e) {
                System.out.println("[AVISO] Formato de data/hora inválido.");
            }
        }
        scanner.close();
    }

    private static void menuUsuarios() {
        System.out.println("\n--- USUÁRIOS ---");
        System.out.println("1 - Cadastrar usuário");
        System.out.println("2 - Editar usuário");
        System.out.println("3 - Excluir usuário");
        System.out.println("4 - Buscar usuário por ID");
        System.out.println("5 - Buscar usuário por e-mail");
        System.out.println("6 - Listar todos os usuários");
        System.out.println("0 - Voltar");

        String opcao = lerTexto("Escolha uma opção: ");
        switch (opcao) {
            case "1" -> cadastrarUsuario();
            case "2" -> editarUsuario();
            case "3" -> excluirUsuario();
            case "4" -> buscarUsuarioPorId();
            case "5" -> buscarUsuarioPorEmail();
            case "6" -> listarUsuarios();
            case "0" -> { }
            default -> System.out.println("Opção inválida.");
        }
    }

    private static void cadastrarUsuario() {
        System.out.println("\nPerfil: 1 - Médico | 2 - Secretária | 3 - Paciente");
        String tipo = lerTexto("Escolha o perfil: ");

        String nome = lerTexto("Nome: ");
        String email = lerTexto("E-mail: ");
        String senha = lerTexto("Senha (mínimo 6 caracteres): ");

        Usuario usuario = switch (tipo) {
            case "1" -> {
                String crm = lerTexto("CRM: ");
                String especialidade = lerTexto("Especialidade: ");
                yield new Medico(nome, email, senha, crm, especialidade);
            }
            case "2" -> new Secretaria(nome, email, senha);
            case "3" -> {
                String cpf = lerTexto("CPF (11 dígitos): ");
                String telefone = lerTexto("Telefone (opcional, Enter para pular): ");
                yield new Paciente(nome, email, senha, cpf, telefone);
            }
            default -> throw new RegraNegocioException("Perfil selecionado é inválido.");
        };

        usuarioDAO.inserir(usuario);
        System.out.println("Usuário cadastrado com sucesso! " + usuario);
    }

    private static void editarUsuario() {
        int id = lerInt("ID do usuário a editar: ");
        Usuario usuario = usuarioDAO.buscarPorId(id)
                .orElseThrow(() -> new RegraNegocioException("Usuário não encontrado."));

        System.out.println("Editando: " + usuario);
        System.out.println("(Deixe em branco e pressione Enter para manter o valor atual)");

        String nome = lerTexto("Novo nome [" + usuario.getNome() + "]: ");
        if (!nome.isBlank()) {
            usuario.setNome(nome);
        }

        String email = lerTexto("Novo e-mail [" + usuario.getEmail() + "]: ");
        if (!email.isBlank()) {
            usuario.setEmail(email);
        }

        String senha = lerTexto("Nova senha (mín. 6 caracteres, Enter para manter): ");
        if (!senha.isBlank()) {
            usuario.setSenha(senha);
        }

        if (usuario instanceof Medico m) {
            String crm = lerTexto("Novo CRM [" + m.getCrm() + "]: ");
            if (!crm.isBlank()) {
                m.setCrm(crm);
            }
            String esp = lerTexto("Nova especialidade [" + m.getEspecialidade() + "]: ");
            if (!esp.isBlank()) {
                m.setEspecialidade(esp);
            }
        } else if (usuario instanceof Paciente p) {
            String cpf = lerTexto("Novo CPF [" + p.getCpf() + "]: ");
            if (!cpf.isBlank()) {
                p.setCpf(cpf);
            }
            String tel = lerTexto("Novo telefone [" + (p.getTelefone() != null ? p.getTelefone() : "nenhum") + "]: ");
            if (!tel.isBlank()) {
                p.setTelefone(tel);
            }
        }

        usuarioDAO.atualizar(usuario);
        System.out.println("Usuário atualizado com sucesso! " + usuario);
    }

    private static void excluirUsuario() {
        int id = lerInt("ID do usuário a excluir: ");
        usuarioDAO.buscarPorId(id)
                .orElseThrow(() -> new RegraNegocioException("Usuário não encontrado."));

        usuarioDAO.excluir(id);
        System.out.println("Usuário #" + id + " excluído com sucesso.");
    }

    private static void buscarUsuarioPorId() {
        int id = lerInt("ID do usuário: ");
        Optional<Usuario> opt = usuarioDAO.buscarPorId(id);
        opt.ifPresentOrElse(
                System.out::println,
                () -> System.out.println("Usuário não encontrado."));
    }

    private static void buscarUsuarioPorEmail() {
        String email = lerTexto("E-mail do usuário: ");
        Optional<Usuario> opt = usuarioDAO.buscarPorEmail(email);
        opt.ifPresentOrElse(
                System.out::println,
                () -> System.out.println("Usuário não encontrado."));
    }

    private static void listarUsuarios() {
        List<Usuario> usuarios = usuarioDAO.listarTodos();
        if (usuarios.isEmpty()) {
            System.out.println("Nenhum usuário cadastrado.");
            return;
        }
        System.out.println("\n--- LISTA DE USUÁRIOS ---");
        for (Usuario u : usuarios) {
            System.out.println(u);
        }
    }

    private static void menuConsultas() {
        System.out.println("\n--- CONSULTAS ---");
        System.out.println("1 - Agendar consulta");
        System.out.println("2 - Cancelar consulta");
        System.out.println("3 - Registrar atendimento");
        System.out.println("4 - Listar todas as consultas");
        System.out.println("5 - Listar consultas por médico");
        System.out.println("6 - Listar consultas por paciente");
        System.out.println("7 - Listar consultas por data");
        System.out.println("0 - Voltar");

        String opcao = lerTexto("Escolha uma opção: ");
        switch (opcao) {
            case "1" -> agendarConsulta();
            case "2" -> cancelarConsulta();
            case "3" -> registrarAtendimento();
            case "4" -> exibirConsultas(consultaService.listarTodas());
            case "5" -> {
                int medicoId = lerInt("ID do médico: ");
                exibirConsultas(consultaService.listarPorMedico(medicoId));
            }
            case "6" -> {
                int pacienteId = lerInt("ID do paciente: ");
                exibirConsultas(consultaService.listarPorPaciente(pacienteId));
            }
            case "7" -> {
                LocalDate data = lerData("Data (dd/MM/yyyy): ");
                exibirConsultas(consultaService.listarPorData(data));
            }
            case "0" -> { }
            default -> System.out.println("Opção inválida.");
        }
    }

    private static void agendarConsulta() {
        int pacienteId = lerInt("ID do paciente: ");
        int medicoId = lerInt("ID do médico: ");
        LocalDateTime dataHora = lerDataHora("Data e hora (dd/MM/yyyy HH:mm): ");

        Consulta consulta = consultaService.agendar(pacienteId, medicoId, dataHora);
        System.out.println("Consulta agendada com sucesso! " + consulta);
    }

    private static void cancelarConsulta() {
        int consultaId = lerInt("ID da consulta a cancelar: ");
        consultaService.cancelar(consultaId);
        System.out.println("Consulta #" + consultaId + " cancelada com sucesso.");
    }

    private static void registrarAtendimento() {
        int consultaId = lerInt("ID da consulta: ");
        int medicoId = lerInt("ID do médico responsável: ");
        String observacoes = lerTexto("Observações do atendimento: ");

        consultaService.registrarAtendimento(consultaId, medicoId, observacoes);
        System.out.println("Atendimento registrado com sucesso para a consulta #" + consultaId + ".");
    }

    private static void exibirConsultas(List<Consulta> consultas) {
        if (consultas.isEmpty()) {
            System.out.println("Nenhuma consulta encontrada.");
            return;
        }
        System.out.println("\n--- LISTA DE CONSULTAS ---");
        for (Consulta c : consultas) {
            System.out.println(c);
            if (c.getObservacoes() != null && !c.getObservacoes().isBlank()) {
                System.out.println("   Observações: " + c.getObservacoes());
            }
        }
    }

    private static String lerTexto(String prompt) {
        System.out.print(prompt);
        return scanner.nextLine().trim();
    }

    private static int lerInt(String prompt) {
        return Integer.parseInt(lerTexto(prompt));
    }

    private static LocalDate lerData(String prompt) {
        return LocalDate.parse(lerTexto(prompt), FMT_DATA);
    }

    private static LocalDateTime lerDataHora(String prompt) {
        return LocalDateTime.parse(lerTexto(prompt), FMT_DATA_HORA);
    }
}