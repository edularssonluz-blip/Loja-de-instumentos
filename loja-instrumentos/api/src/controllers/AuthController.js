const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { SECRET } = require('../middlewares/auth');

module.exports = {
    async login(req, res) {
        const { email, senha } = req.body;
        if (!email || !senha) {
            return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
        }

        try {
            const usuario = await Usuario.findOne({ where: { email: email.trim() } });
            if (!usuario) {
                return res.status(404).json({ erro: 'Usuário não encontrado.' });
            }

            const senhaValida = await bcrypt.compare(senha, usuario.senha);
            if (!senhaValida) {
                return res.status(401).json({ erro: 'Senha incorreta.' });
            }

            const token = jwt.sign({ id: usuario.id }, SECRET, { expiresIn: '1d' });

            return res.status(200).json({
                usuario: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                },
                token,
            });
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao realizar login.' });
        }
    },
};
