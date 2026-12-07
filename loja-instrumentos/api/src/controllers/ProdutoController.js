const Produto = require('../models/Produto');
const Categoria = require('../models/Categoria');

module.exports = {
    async index(req, res) {
        try {
            const produtos = await Produto.findAll({
                include: { model: Categoria, as: 'categoria' },
                order: [['id', 'DESC']],
            });
            return res.status(200).json(produtos);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao listar produtos.' });
        }
    },

    async show(req, res) {
        try {
            const produto = await Produto.findByPk(req.params.id, {
                include: { model: Categoria, as: 'categoria' },
            });
            if (!produto) {
                return res.status(404).json({ erro: 'Produto não encontrado.' });
            }
            return res.status(200).json(produto);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao buscar produto.' });
        }
    },

    async store(req, res) {
        const { nome, marca, preco, estoque, categoria_id } = req.body;
        if (!nome || !marca || preco == null || estoque == null || !categoria_id) {
            return res.status(400).json({
                erro: 'Todos os campos (nome, marca, preco, estoque, categoria_id) são obrigatórios.',
            });
        }
        if (Number(preco) < 0 || Number(estoque) < 0) {
            return res.status(400).json({ erro: 'Preço e estoque não podem ser negativos.' });
        }

        try {
            const categoria = await Categoria.findByPk(categoria_id);
            if (!categoria) {
                return res.status(400).json({ erro: 'Categoria informada não existe.' });
            }

            const novo = await Produto.create({
                nome: nome.trim(),
                marca: marca.trim(),
                preco: Number(preco),
                estoque: parseInt(estoque, 10),
                categoria_id: parseInt(categoria_id, 10),
            });
            return res.status(201).json(novo);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao cadastrar produto.' });
        }
    },

    async update(req, res) {
        const { nome, marca, preco, estoque, categoria_id } = req.body;
        if (!nome || !marca || preco == null || estoque == null || !categoria_id) {
            return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
        }
        if (Number(preco) < 0 || Number(estoque) < 0) {
            return res.status(400).json({ erro: 'Preço e estoque não podem ser negativos.' });
        }

        try {
            const produto = await Produto.findByPk(req.params.id);
            if (!produto) {
                return res.status(404).json({ erro: 'Produto não encontrado.' });
            }

            const categoria = await Categoria.findByPk(categoria_id);
            if (!categoria) {
                return res.status(400).json({ erro: 'Categoria informada não existe.' });
            }

            await produto.update({
                nome: nome.trim(),
                marca: marca.trim(),
                preco: Number(preco),
                estoque: parseInt(estoque, 10),
                categoria_id: parseInt(categoria_id, 10),
            });
            return res.status(200).json(produto);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao atualizar produto.' });
        }
    },

    async destroy(req, res) {
        try {
            const produto = await Produto.findByPk(req.params.id);
            if (!produto) {
                return res.status(404).json({ erro: 'Produto não encontrado.' });
            }

            await produto.destroy();
            return res.status(200).json({ mensagem: 'Produto removido com sucesso.' });
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao deletar produto.' });
        }
    },

    async comprar(req, res) {
        const quantidade = parseInt(req.body.quantidade, 10);
        if (!quantidade || quantidade <= 0) {
            return res.status(400).json({ erro: 'Informe uma quantidade válida para compra.' });
        }

        try {
            const produto = await Produto.findByPk(req.params.id);
            if (!produto) {
                return res.status(404).json({ erro: 'Produto não encontrado.' });
            }

            if (produto.estoque < quantidade) {
                return res.status(400).json({ erro: `Estoque insuficiente para ${produto.nome}.` });
            }

            await produto.update({ estoque: produto.estoque - quantidade });
            return res.status(200).json(produto);
        } catch (err) {
            return res.status(500).json({ erro: 'Erro ao processar compra.' });
        }
    },
};
