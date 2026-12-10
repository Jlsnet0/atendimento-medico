package br.edu.unifacisa.atendimento.exception;

public class PersistenciaException extends RuntimeException {
    public PersistenciaException(String message) {
        super(message);
    }

    public PersistenciaException(String mensagem, Throwable causa){
        super(mensagem, causa);
    }
}
