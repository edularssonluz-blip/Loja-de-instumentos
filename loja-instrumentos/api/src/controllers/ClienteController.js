const Cliente = require('../models/Cliente');
const Categoria = require('../models/Categoria');

module.exports = {
    async index(req, res) {
        try {
            const clientes = await Cliente.findAll({
                include: { model: Categoria, as: 'categoria' },
                order: [['id', 'DESC']],
            });
            return res.status(200).json(clientes);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao listar clientes.' });
        }
    },

    async show(req, res) {
        try {
            const cliente = await Cliente.findByPk(req.params.id, {
                include: { model: Categoria, as: 'categoria' },
            });
            if (!cliente) {
                return res.status(404).json({ erro: 'Cliente não encontrado.' });
            }
            return res.status(200).json(cliente);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao buscar cliente.' });
        }
    },

    async store(req, res) {
        const { nome, email, telefone, categoria_id } = req.body;
        if (!nome || !email || !categoria_id) {
            return res.status(400).json({
                erro: 'Nome, e-mail e categoria de interesse são obrigatórios.',
            });
        }

        try {
            const categoria = await Categoria.findByPk(categoria_id);
            if (!categoria) {
                return res.status(400).json({ erro: 'Categoria de interesse não encontrada.' });
            }

            const novo = await Cliente.create({
                nome: nome.trim(),
                email: email.trim(),
                telefone: telefone ? telefone.trim() : null,
                categoria_id: parseInt(categoria_id, 10),
            });
            return res.status(201).json(novo);
        } catch (err) {
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(400).json({ erro: 'Já existe um cliente cadastrado com este e-mail.' });
            }
            return res.status(500).json({ erro: 'Erro ao cadastrar cliente.' });
        }
    },

    async update(req, res) {
        const { nome, email, telefone, categoria_id } = req.body;
        if (!nome || !email || !categoria_id) {
            return res.status(400).json({
                erro: 'Nome, e-mail e categoria de interesse são obrigatórios.',
            });
        }

        try {
            const cliente = await Cliente.findByPk(req.params.id);
            if (!cliente) {
                return res.status(404).json({ erro: 'Cliente não encontrado.' });
            }

            const categoria = await Categoria.findByPk(categoria_id);
            if (!categoria) {
                return res.status(400).json({ erro: 'Categoria de interesse não encontrada.' });
            }

            await cliente.update({
                nome: nome.trim(),
                email: email.trim(),
                telefone: telefone ? telefone.trim() : null,
                categoria_id: parseInt(categoria_id, 10),
            });
            return res.status(200).json(cliente);
        } catch (err) {
            if (err.name === 'SequelizeUniqueConstraintError') {
                return res.status(400).json({ erro: 'Já existe um cliente cadastrado com este e-mail.' });
            }
            return res.status(500).json({ erro: 'Erro ao atualizar cliente.' });
        }
    },

    async destroy(req, res) {
        try {
            const cliente = await Cliente.findByPk(req.params.id);
            if (!cliente) {
                return res.status(404).json({ erro: 'Cliente não encontrado.' });
            }

            await cliente.destroy();
            return res.status(200).json({ mensagem: 'Cliente removido com sucesso.' });
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao deletar cliente.' });
        }
    },
};
