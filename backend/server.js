require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./db.js');

const authRoutes = require('./routes/auth');
const consultasRoutes = require('./routes/consultas');

const app = express();

app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use('/api/auth', authRoutes);
app.use('/api/consultas', consultasRoutes);

async function startServer() {
    try {
        await db.query('SELECT 1');

        console.log('MySQL conectado');

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`API na porta ${PORT}`);
        });

    } catch (error) {
        console.error('Falha na conexao com o MySQL:', error.message);

        process.exit(1);
    }
}

startServer();