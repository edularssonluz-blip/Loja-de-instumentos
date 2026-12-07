const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const sequelize = require('./src/config/database');

const Usuario = require('./src/models/Usuario');
const Categoria = require('./src/models/Categoria');
const Produto = require('./src/models/Produto');
const Cliente = require('./src/models/Cliente');

const authRoutes = require('./src/routes/authRoutes');
const categoriaRoutes = require('./src/routes/categoriaRoutes');
const produtoRoutes = require('./src/routes/produtoRoutes');
const clienteRoutes = require('./src/routes/clienteRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'site')));

app.use('/api', authRoutes);
app.use('/api', categoriaRoutes);
app.use('/api', produtoRoutes);
app.use('/api', clienteRoutes);

app.get('/api', (req, res) => {
    res.status(200).json({ mensagem: 'API da Loja de Instrumentos Musicais rodando com sucesso!' });
});

async function seedInicial() {
    const adminExistente = await Usuario.findOne({ where: { email: 'admin@musicstore.com' } });
    if (!adminExistente) {
        const senhaHash = await bcrypt.hash('admin123', 10);
        await Usuario.create({
            nome: 'Administrador',
            email: 'admin@musicstore.com',
            senha: senhaHash,
        });
        console.log('Admin padrão criado: admin@musicstore.com / admin123');
    }

    const totalCategorias = await Categoria.count();
    if (totalCategorias > 0) return;

    const categorias = await Categoria.bulkCreate([
        { nome: 'Cordas' },
        { nome: 'Percussão' },
        { nome: 'Teclas' },
        { nome: 'Sopro' },
    ]);

    await Produto.bulkCreate([
        { nome: 'Violão Acústico C40', marca: 'Yamaha', preco: 890.0, estoque: 12, categoria_id: categorias[0].id },
        { nome: 'Guitarra Stratocaster', marca: 'Fender', preco: 5400.0, estoque: 4, categoria_id: categorias[0].id },
        { nome: 'Bateria Acústica Stage Custom', marca: 'Yamaha', preco: 6200.0, estoque: 2, categoria_id: categorias[1].id },
        { nome: 'Teclado Arranjador PSR-E373', marca: 'Yamaha', preco: 1750.0, estoque: 7, categoria_id: categorias[2].id },
    ]);

    await Cliente.bulkCreate([
        { nome: 'Carlos Santana', email: 'carlos@musica.com', telefone: '(47) 99999-1111', categoria_id: categorias[0].id },
        { nome: 'Ana Carolina', email: 'ana@violao.com', telefone: '(47) 98888-2222', categoria_id: categorias[2].id },
    ]);

    console.log('Dados iniciais inseridos com sucesso.');
}

sequelize.sync({ force: false })
    .then(async () => {
        await sequelize.query('PRAGMA foreign_keys = ON;');
        console.log('Banco de dados SQLite conectado e sincronizado via Sequelize.');
        await seedInicial();

        app.listen(PORT, () => {
            console.log(`Servidor rodando em http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Erro ao conectar no banco de dados:', err);
    });
