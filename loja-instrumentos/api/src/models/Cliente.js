const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Categoria = require('./Categoria');

const Cliente = sequelize.define('Cliente', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nome: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    telefone: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    categoria_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Categoria,
            key: 'id',
        },
    },
}, {
    tableName: 'clientes',
    timestamps: false,
});

Categoria.hasMany(Cliente, { foreignKey: 'categoria_id', as: 'clientes', onDelete: 'RESTRICT' });
Cliente.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });

module.exports = Cliente;
