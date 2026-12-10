package br.edu.unifacisa.atendimento.model;

import br.edu.unifacisa.atendimento.exception.RegraNegocioException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Consulta {
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private int id;
    private Paciente paciente;
    private Medico medico;
    private LocalDateTime dataHora;
    private StatusConsulta status;
    private String observacoes;
    
    public Consulta(Paciente paciente, Medico medico, LocalDateTime dataHora) {
        setPaciente(paciente);
        setMedico(medico);
        setDataHora(dataHora);
        this.status = StatusConsulta.AGENDADA;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public Paciente getPaciente() {
        return paciente;
    }

    public void setPaciente(Paciente paciente) {
        if (paciente == null ) throw new IllegalArgumentException("Paciente é obrigatório");
        this.paciente = paciente;
    }

    public Medico getMedico() {
        return medico;
    }

    public void setMedico(Medico medico) {
        if (medico == null ) throw new IllegalArgumentException("Médico é obrigatório");
        this.medico = medico;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }

    public void setDataHora(LocalDateTime dataHora) {
        if (dataHora == null ) throw new IllegalArgumentException("Data e hora são obrigatório");
        this.dataHora = dataHora;
    }

    public StatusConsulta getStatus() {
        return status;
    }

    public void setStatus(StatusConsulta status) {
        if (status == null ) throw new IllegalArgumentException("Status é obrigatório");
        this.status = status;
    }

    public String getObservacoes() {
        return observacoes;
    }

    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes; // opcional
    }

    public void cancelar(){
        if (this.status != StatusConsulta.AGENDADA) {
            throw  new RegraNegocioException("Não é possível cancelar uma consulta com status '" + this.status.getValor() + "'.");
        }

        this.status = StatusConsulta.CANCELADA;
    }

    public void registrarAtendimento(Medico medico, String observacoes){
        if (this.status != StatusConsulta.AGENDADA){
            throw  new RegraNegocioException("Não é possível registrar uma consulta com status '" + this.status.getValor() + "'.");
        }

        if (medico == null || !mesmoMedico(medico)){
            throw new RegraNegocioException("Somente o médico associado à consulta pode registrar o atendimento.");
        }

        if (observacoes == null || observacoes.isBlank()){
            throw new RegraNegocioException("As observações são obrigatórias para marcar a consulta como realizada.");
        }

        this.observacoes = observacoes.trim();
        this.status = StatusConsulta.REALIZADA;
    }

    public boolean mesmoMedico(Medico outro){
        if (this.medico.getId() > 0 && outro.getId() > 0){
            return this.medico.getId() == outro.getId();
        }
        return this.medico.getEmail().equalsIgnoreCase(outro.getEmail());
    }

    @Override
    public String toString() {
        return "Consulta #" + id + " | " + dataHora.format(FMT)
                + " | " + status.getValor()
                + " | Paciente: " + paciente.getNome()
                + " | Médico: " + medico.getNome();
    }


}
