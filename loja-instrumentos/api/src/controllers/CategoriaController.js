const Categoria = require('../models/Categoria');
const Produto = require('../models/Produto');
const Cliente = require('../models/Cliente');

module.exports = {
    async index(req, res) {
        try {
            const categorias = await Categoria.findAll({ order: [['id', 'ASC']] });
            return res.status(200).json(categorias);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao listar categorias.' });
        }
    },

    async show(req, res) {
        try {
            const categoria = await Categoria.findByPk(req.params.id);
            if (!categoria) {
                return res.status(404).json({ erro: 'Categoria não encontrada.' });
            }
            return res.status(200).json(categoria);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao buscar categoria.' });
        }
    },

    async store(req, res) {
        const { nome } = req.body;
        if (!nome || !nome.trim()) {
            return res.status(400).json({ erro: 'O nome da categoria é obrigatório.' });
        }

        try {
            const nova = await Categoria.create({ nome: nome.trim() });
            return res.status(201).json(nova);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao criar categoria.' });
        }
    },

    async update(req, res) {
        const { nome } = req.body;
        if (!nome || !nome.trim()) {
            return res.status(400).json({ erro: 'O nome da categoria é obrigatório.' });
        }

        try {
            const categoria = await Categoria.findByPk(req.params.id);
            if (!categoria) {
                return res.status(404).json({ erro: 'Categoria não encontrada.' });
            }

            await categoria.update({ nome: nome.trim() });
            return res.status(200).json(categoria);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao atualizar categoria.' });
        }
    },

    async destroy(req, res) {
        try {
            const categoria = await Categoria.findByPk(req.params.id);
            if (!categoria) {
                return res.status(404).json({ erro: 'Categoria não encontrada.' });
            }

            const totalProdutos = await Produto.count({ where: { categoria_id: categoria.id } });
            const totalClientes = await Cliente.count({ where: { categoria_id: categoria.id } });

            if (totalProdutos > 0 || totalClientes > 0) {
                return res.status(400).json({
                    erro: 'Não é possível excluir categoria com instrumentos ou clientes vinculados.',
                });
            }

            await categoria.destroy();
            return res.status(200).json({ mensagem: 'Categoria removida com sucesso.' });
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao excluir categoria.' });
        }
    },
};
