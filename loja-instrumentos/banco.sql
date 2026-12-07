-- Script de Criação do Banco de Dados - Loja de Instrumentos Musicais
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    marca TEXT NOT NULL,
    preco REAL NOT NULL,
    estoque INTEGER NOT NULL,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefone TEXT,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);

-- Carga inicial de dados de teste
INSERT INTO categorias (nome) VALUES ('Cordas'), ('Percussão'), ('Teclas'), ('Sopro');

INSERT INTO produtos (nome, marca, preco, estoque, categoria_id) VALUES 
('Violão Acústico C40', 'Yamaha', 890.00, 12, 1),
('Guitarra Stratocaster', 'Fender', 5400.00, 4, 1),
('Bateria Acústica Stage Custom', 'Yamaha', 6200.00, 2, 2),
('Teclado Arranjador PSR-E373', 'Yamaha', 1750.00, 7, 3);

INSERT INTO clientes (nome, email, telefone, categoria_id) VALUES 
('Carlos Santana', 'carlos@musica.com', '(47) 99999-1111', 1),
('Ana Carolina', 'ana@violao.com', '(47) 98888-2222', 3);
