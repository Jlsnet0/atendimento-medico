const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/auth');
const Usuario = require('../models/Usuario');
const Consulta = require('../models/Consulta');

// Authenticate all routes
router.use(authMiddleware);


// ==========================================
// RF02 - Schedule appointment
// POST /api/consultas
// Permission: Secretaria
// ==========================================

router.post('/', async (req, res) => {
    try {
        if (req.user.perfil !== 'secretaria') {
            return res.status(403).json({
                error: 'Permissao negada'
            });
        }

        const { paciente_id, medico_id, data_hora } = req.body;

        if (!paciente_id || !medico_id || !data_hora) {
            return res.status(400).json({
                error: 'Paciente, medico e data_hora sao obrigatorios'
            });
        }

        const paciente = await Usuario.findById(paciente_id);
        const medico = await Usuario.findById(medico_id);

        if (!paciente || paciente.perfil !== 'paciente') {
            return res.status(400).json({
                error: 'Paciente invalido'
            });
        }

        if (!medico || medico.perfil !== 'medico') {
            return res.status(400).json({
                error: 'Medico invalido'
            });
        }

        if (isNaN(Date.parse(data_hora))) {
            return res.status(400).json({
                error: 'Data e hora invalidas'
            });
        }

        if (await Consulta.findConflict(medico_id, data_hora)) {
            return res.status(400).json({
                error: 'O medico ja possui consulta neste horario'
            });
        }

        const id = await Consulta.create({
            paciente_id,
            medico_id,
            data_hora,
            observacoes: null
        });

        res.status(201).json({
            message: 'Consulta agendada com sucesso',
            id
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                error: 'O medico ja possui consulta neste horario'
            });
        }

        res.status(500).json({
            error: 'Nao foi possivel agendar a consulta'
        });
    }
});


// ==========================================
// RF03 - List appointments
// GET /api/consultas
//
// Secretaria: All appointments
// Médico: Own appointments
// Paciente: Own appointments
// ==========================================

router.get('/', async (req, res) => {
    try {
        let consultas;

        if (req.user.perfil === 'secretaria') {
            consultas = await Consulta.findAll();

        } else if (req.user.perfil === 'medico') {
            consultas = await Consulta.findByMedico(req.user.id);

        } else if (req.user.perfil === 'paciente') {
            consultas = await Consulta.findByPaciente(req.user.id);

        } else {
            return res.status(403).json({
                error: 'Permissao negada'
            });
        }

        res.json(consultas);

    } catch (error) {
        res.status(500).json({
            error: 'Nao foi possivel listar as consultas'
        });
    }
});

router.get('/medico',
    authMiddleware.permitir('medico'),
    async (req, res) => {
        try {
            const consultas = await Consulta.findByMedico(req.user.id);
            res.status(200).json(consultas);
        } catch (error) {
            res.status(500).json({
                error: 'Nao foi possivel listar a agenda'
            });
        }
    }
);

router.get('/minhas',
    authMiddleware.permitir('paciente'),
    async (req, res) => {
        try {
            const consultas = await Consulta.findByPaciente(req.user.id);
            res.status(200).json(consultas);
        } catch (error) {
            res.status(500).json({
                error: 'Nao foi possivel listar as consultas'
            });
        }
    }
);


// ==========================================
// Reschedule appointment
// PATCH /api/consultas/:id/remarcar
// Permission: Secretaria
// ==========================================

router.patch('/:id/remarcar', async (req, res) => {
    try {
        if (req.user.perfil !== 'secretaria') {
            return res.status(403).json({
                error: 'Permissao negada'
            });
        }

        const { data_hora } = req.body;

        if (!data_hora || isNaN(Date.parse(data_hora))) {
            return res.status(400).json({
                error: 'Valid data_hora is required'
            });
        }

        const consulta = await Consulta.findById(req.params.id);

        if (!consulta) {
            return res.status(404).json({
                error: 'Consulta não encontrada'
            });
        }

        if (consulta.status !== 'agendada') {
            return res.status(400).json({
                error: 'Apenas consultas agendadas podem ser remarcadas'
            });
        }

        if (await Consulta.findConflict(
            consulta.medico_id,
            data_hora,
            req.params.id
        )) {
            return res.status(400).json({
                error: 'O medico ja possui consulta neste horario'
            });
        }

        await Consulta.update(req.params.id, {
            data_hora,
            status: 'agendada',
            observacoes: consulta.observacoes
        });

        res.json({
            message: 'Consulta remarcada com sucesso'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                error: 'O medico ja possui consulta neste horario'
            });
        }

        res.status(500).json({
            error: 'Nao foi possivel remarcar a consulta'
        });
    }
});


// ==========================================
// Cancel appointment
// PATCH /api/consultas/:id/cancelar
// Permission: Secretaria
// ==========================================

router.patch('/:id/cancelar', async (req, res) => {
    try {
        if (req.user.perfil !== 'secretaria') {
            return res.status(403).json({
                error: 'Permissao negada'
            });
        }

        const consulta = await Consulta.findById(req.params.id);

        if (!consulta) {
            return res.status(404).json({
                error: 'Consulta não encontrada'
            });
        }

        if (consulta.status !== 'agendada') {
            return res.status(400).json({
                error: 'Apenas consultas agendadas podem ser canceladas'
            });
        }

        await Consulta.updateStatus(req.params.id, 'cancelada');

        res.json({
            message: 'Consulta cancelada com sucesso'
        });

    } catch (error) {
        res.status(500).json({
            error: 'Nao foi possivel cancelar a consulta'
        });
    }
});

// ==========================================
// RF04 - Alter situation and observations
// PATCH /api/consultas/:id
// Permission: Secretaria
// ==========================================

router.patch('/:id', async (req, res) => {
    try {
        if (req.user.perfil !== 'secretaria') {
            return res.status(403).json({
                error: 'Permissao negada'
            });
        }

        const consulta = await Consulta.findById(req.params.id);
        if (!consulta) {
            return res.status(404).json({
                error: 'Consulta nao encontrada'
            });
        }

        const status = req.body.status ?? consulta.status;
        const dataHora = req.body.data_hora ?? consulta.data_hora;
        const observacoes = Object.prototype.hasOwnProperty.call(
            req.body,
            'observacoes'
        ) ? req.body.observacoes : consulta.observacoes;

        if (!['agendada', 'realizada', 'cancelada'].includes(status)) {
            return res.status(400).json({
                error: 'Status invalido'
            });
        }

        if (isNaN(Date.parse(dataHora))) {
            return res.status(400).json({
                error: 'Data e hora invalidas'
            });
        }

        await Consulta.update(req.params.id, {
            data_hora: dataHora,
            status,
            observacoes
        });

        res.status(200).json({
            message: 'Consulta alterada com sucesso'
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                error: 'O medico ja possui consulta neste horario'
            });
        }

        res.status(500).json({
            error: 'Nao foi possivel alterar a consulta'
        });
    }
});


// ==========================================
// RF04 - Register appointment observations
// PATCH /api/consultas/:id/atendimento
// Permission: Médico (own appointments only)
// ==========================================

router.patch('/:id/atendimento', async (req, res) => {
    try {
        if (req.user.perfil !== 'medico') {
            return res.status(403).json({
                error: 'Permissao negada'
            });
        }

        const { observacoes } = req.body;

        if (typeof observacoes !== 'string' || !observacoes.trim()) {
            return res.status(400).json({
                error: 'Observações are required'
            });
        }

        const consulta = await Consulta.findById(req.params.id);

        if (!consulta) {
            return res.status(404).json({
                error: 'Consulta não encontrada'
            });
        }

        if (Number(consulta.medico_id) !== Number(req.user.id)) {
            return res.status(403).json({
                error: 'You can only register observations for your own appointments'
            });
        }

        if (consulta.status !== 'agendada') {
            return res.status(400).json({
                error: 'Only scheduled appointments can receive attendance records'
            });
        }

        await Consulta.update(req.params.id, {
            data_hora: consulta.data_hora,
            status: 'realizada',
            observacoes: observacoes.trim()
        });

        res.json({
            message: 'Atendimento registrado com sucesso'
        });

    } catch (error) {
        res.status(500).json({
            error: 'Nao foi possivel registrar o atendimento'
        });
    }
});


module.exports = router;