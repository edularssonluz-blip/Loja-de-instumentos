const jwt = require('jsonwebtoken');

const SECRET = 'musicstore_secret_key';

const authMiddleware = (req, res, next) => {
    const tokenHeader = req.headers['authorization'];
    if (!tokenHeader) {
        return res.status(401).json({ erro: 'Acesso negado: nenhum token fornecido.' });
    }

    const token = tokenHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ erro: 'Formato de token inválido.' });
    }

    jwt.verify(token, SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ erro: 'Token inválido ou expirado.' });
        }

        req.usuarioId = decoded.id;
        next();
    });
};

module.exports = { authMiddleware, SECRET };
