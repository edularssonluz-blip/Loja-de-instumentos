# 🎸 MusicStore - Projeto Prático Full Stack

Aplicação Web completa (Full Stack) desenvolvida para a disciplina de **Programação Web II**, seguindo a estrutura do projeto base **CodeSchool** com o tema de **Loja de Instrumentos Musicais**.

## 📋 Estrutura do Projeto

- `api/`: Backend RESTful em Node.js + Express + Sequelize + SQLite + Autenticação JWT (camadas `models`, `controllers`, `middlewares` e `routes`).
- `site/`: Frontend dinâmico em HTML5, CSS3 e JavaScript puro com `fetch()`:
  - `site/index.html`: **Vitrine pública do cliente** (primeiro acesso aberto — categorias dinâmicas, catálogo com filtros, carrinho com baixa de estoque e cadastro de interesse).
  - `site/admin/index.html`: **Tela de Login Administrativo** (autenticação JWT exclusiva para o administrador).
  - `site/admin/dashboard.html`: **Painel Administrativo protegido** com sidebar para CRUD completo de Instrumentos, Categorias e Clientes.
- `banco.sql`: Script SQL de referência com a modelagem das tabelas relacionadas e carga inicial de dados.

## 🚀 Como Executar o Projeto

1. Abra o terminal na pasta `api`:
   ```bash
   cd api
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor:
   ```bash
   npm start
   ```
4. Acesse no navegador:
   - **Vitrine do Cliente (Acesso Público):** `http://localhost:3000`
   - **Painel Administrativo (Requer Login):** `http://localhost:3000/admin/index.html`

## 🔐 Credenciais do Administrador Padrão

- **E-mail:** `admin@musicstore.com`
- **Senha:** `admin123`

*Ao iniciar, o Sequelize cria automaticamente o arquivo SQLite (`api/src/config/database.sqlite`), sincroniza as tabelas, cria o administrador padrão com senha criptografada (`bcryptjs`) e insere os dados iniciais de teste.*

## 🔗 Endpoints da API

- **Autenticação Admin:** `POST /api/login` (retorna Token JWT)
- **Categorias:** `GET`, `GET /:id` (públicos) | `POST`, `PUT /:id`, `DELETE /:id` (protegidos por JWT) em `/api/categorias`
- **Produtos (Instrumentos):** `GET`, `GET /:id`, `POST /:id/comprar` (públicos) | `POST`, `PUT /:id`, `DELETE /:id` (protegidos por JWT) em `/api/produtos`
- **Clientes:** `POST` (público) | `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id` (protegidos por JWT) em `/api/clientes`
