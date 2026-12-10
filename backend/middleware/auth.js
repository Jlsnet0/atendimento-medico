const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Token de autenticacao obrigatorio'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Token invalido ou expirado'
        });
    }
}

authMiddleware.permitir = (...perfisPermitidos) => (req, res, next) => {
    if (!req.user || !perfisPermitidos.includes(req.user.perfil)) {
        return res.status(403).json({
            error: 'Permissao negada'
        });
    }

    next();
};

module.exports = authMiddleware;