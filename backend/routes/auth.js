const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const db = require('../db.js');
const Usuario = require('../models/Usuario');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// POST /api/auth/register
router.post('/register',
    authMiddleware,
    authMiddleware.permitir('secretaria'),
    async (req, res) => {
    try {
        const nome = req.body.nome ?? req.body.name;
        const email = req.body.email?.trim().toLowerCase();
        const senha = req.body.senha ?? req.body.password;
        const perfil = req.body.perfil ?? req.body.role;
        const crm = req.body.crm ?? null;
        const especialidade = req.body.especialidade ?? null;
        const cpf = req.body.cpf ?? null;
        const telefone = req.body.telefone ?? null;

        if (!nome || !email || !senha || !perfil) {
            return res.status(400).json({
                error: 'Nome, e-mail, senha e perfil sao obrigatorios'
                }
            );
        }

        if (nome.trim().length === 0) {
            return res.status(400).json({
                error: 'Nome obrigatorio'
            });
        }

        if (typeof senha !== 'string' || senha.length < 6) {
            return res.status(400).json({
                error: 'A senha deve ter no minimo 6 caracteres'
            });
        }

        if (!['paciente', 'medico', 'secretaria'].includes(perfil)) {
            return res.status(400).json({
                error: 'Perfil invalido'
            });
        }

        if (await Usuario.findByEmail(email)) {
            return res.status(400).json({
                error: 'E-mail ja cadastrado'
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);
        const userId = await Usuario.create({
            nome: nome.trim(),
            email,
            senha: senhaHash,
            perfil,
            crm: perfil === 'medico' ? crm : null,
            especialidade: perfil === 'medico' ? especialidade : null,
            cpf: perfil === 'paciente' ? cpf : null,
            telefone: perfil === 'paciente' ? telefone : null
        });

        res.status(201).json({
            message: 'Usuario cadastrado com sucesso',
            userId
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                error: 'E-mail ou CPF ja cadastrado'
            });
        }

        res.status(500).json({
            error: 'Nao foi possivel cadastrar o usuario'
        });
    }
});


// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const senha = req.body.senha ?? req.body.password;

        if (!email || !senha) {
            return res.status(400).json({
                error: 'E-mail e senha sao obrigatorios'
            });
        }

        const [users] = await db.query(
            'SELECT * FROM usuarios WHERE email = ?',
            [email]
        );

        if (!users.length) {
            return res.status(401).json({
                error: 'E-mail ou senha invalidos'
            });
        }

        const user = users[0];

        const validPassword = await bcrypt.compare(
            senha,
            user.senha
        );

        if (!validPassword) {
            return res.status(401).json({
                error: 'E-mail ou senha invalidos'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                perfil: user.perfil
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        res.json({
            message: 'Login realizado com sucesso',
            token
        });

    } catch (error) {
        res.status(500).json({
            error: 'Nao foi possivel realizar o login'
        });
    }
});


// GET /api/auth/verify
router.get('/verify', authMiddleware, (req, res) => {
    res.json({
        authenticated: true,
        user: req.user
    });
});

module.exports = router;