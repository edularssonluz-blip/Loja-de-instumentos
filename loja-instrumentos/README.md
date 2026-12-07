# 🎸 MusicStore - Projeto Prático Full Stack

Aplicação Web completa (Full Stack) desenvolvida para a disciplina de **Programação Web II**, seguindo a estrutura do projeto base **CodeSchool** com o tema de **Loja de Instrumentos Musicais**.

## 📋 Estrutura do Projeto

- `api/`: Backend RESTful em Node.js + Express + Sequelize + SQLite (camadas `models`, `controllers` e `routes`).
- `site/`: Frontend dinâmico em HTML5, CSS3 e JavaScript puro com `fetch()`:
  - `site/index.html`: Vitrine pública da loja (categorias dinâmicas, catálogo com filtros e cadastro de interesse).
  - `site/admin/dashboard.html`: Painel administrativo com sidebar para CRUD completo de Instrumentos, Categorias e Clientes.
- `banco.sql`: Script SQL de referência com a modelagem das 3 tabelas relacionadas e carga inicial de dados.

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
   - **Vitrine da Loja:** `http://localhost:3000`
   - **Painel Administrativo:** `http://localhost:3000/admin/dashboard.html`

*Ao iniciar, o Sequelize cria automaticamente o arquivo SQLite (`api/src/config/database.sqlite`), sincroniza as 3 tabelas relacionadas e insere os dados iniciais de teste.*

## 🔗 Endpoints da API (3 CRUDs Completos)

- **Categorias:** `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` em `/api/categorias`
- **Produtos (Instrumentos):** `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` em `/api/produtos`
- **Clientes:** `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` em `/api/clientes`
