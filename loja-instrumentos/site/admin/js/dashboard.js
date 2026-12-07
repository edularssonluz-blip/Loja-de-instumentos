const API_URL = 'http://localhost:3000/api';
const token = localStorage.getItem('adminToken');

if (!token) {
    window.location.replace('index.html');
}

let categorias = [];
let produtos = [];
let clientes = [];

function logout() {
    localStorage.removeItem('adminToken');
    window.location.replace('index.html');
}

async function fetchAdmin(url, options = {}) {
    const headers = {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
    };

    const res = await fetch(url, { ...options, headers });

    if (res.status === 401) {
        logout();
        throw new Error('Sessão expirada.');
    }

    return res;
}

document.addEventListener('DOMContentLoaded', async () => {
    if (!token) return;
    await carregarCategorias();
    await carregarProdutos();
    await carregarClientes();
});

function showPanel(panelName) {
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach((m) => m.classList.remove('active'));

    document.getElementById(`panel-${panelName}`).classList.add('active');
    document.getElementById(`menu-${panelName}`).classList.add('active');

    if (panelName === 'produtos') carregarProdutos();
    if (panelName === 'categorias') carregarCategorias();
    if (panelName === 'clientes') carregarClientes();
}

function mostrarFeedback(elementId, texto, tipo) {
    const el = document.getElementById(elementId);
    el.textContent = texto;
    el.className = `feedback-msg ${tipo}`;
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
}

function escaparHtml(texto) {
    return String(texto ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// ================= CATEGORIAS =================
async function carregarCategorias() {
    try {
        const res = await fetch(`${API_URL}/categorias`);
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        categorias = await res.json();

        const selectProd = document.getElementById('produto-categoria');
        const selectCli = document.getElementById('cliente-categoria');
        const valorProdAtual = selectProd.value;
        const valorCliAtual = selectCli.value;

        selectProd.innerHTML = '<option value="">Selecione a Categoria</option>';
        selectCli.innerHTML = '<option value="">Interesse (Categoria)</option>';

        categorias.forEach((cat) => {
            const opt = `<option value="${cat.id}">${escaparHtml(cat.nome)}</option>`;
            selectProd.innerHTML += opt;
            selectCli.innerHTML += opt;
        });

        selectProd.value = valorProdAtual;
        selectCli.value = valorCliAtual;

        const tbody = document.getElementById('tbody-categorias');
        if (categorias.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3">Nenhuma categoria cadastrada.</td></tr>';
            return;
        }

        tbody.innerHTML = categorias.map((cat) => `
            <tr>
                <td>${cat.id}</td>
                <td>${escaparHtml(cat.nome)}</td>
                <td class="table-actions">
                    <button class="btn btn-edit btn-sm" onclick="editarCategoria(${cat.id})">Editar</button>
                    <button class="btn btn-delete btn-sm" onclick="excluirCategoria(${cat.id})">Excluir</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        mostrarFeedback('msg-categoria', 'Erro ao carregar categorias.', 'error');
    }
}

document.getElementById('form-categoria').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('categoria-id').value;
    const nome = document.getElementById('categoria-nome').value;
    const url = id ? `${API_URL}/categorias/${id}` : `${API_URL}/categorias`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetchAdmin(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome }),
        });
        const data = await res.json();

        if (!res.ok) {
            mostrarFeedback('msg-categoria', data.erro || 'Erro ao salvar categoria.', 'error');
            return;
        }

        resetarFormCategoria();
        mostrarFeedback('msg-categoria', id ? 'Categoria atualizada!' : 'Categoria cadastrada!', 'success');
        await carregarCategorias();
        await carregarProdutos();
        await carregarClientes();
    } catch (err) {
        mostrarFeedback('msg-categoria', 'Erro de conexão com a API.', 'error');
    }
});

function editarCategoria(id) {
    const cat = categorias.find((c) => c.id === id);
    if (!cat) return;
    document.getElementById('categoria-id').value = cat.id;
    document.getElementById('categoria-nome').value = cat.nome;
    document.getElementById('titulo-form-categoria').textContent = 'Editar Categoria';
    document.getElementById('btn-cancelar-categoria').style.display = 'inline-block';
}

function resetarFormCategoria() {
    document.getElementById('form-categoria').reset();
    document.getElementById('categoria-id').value = '';
    document.getElementById('titulo-form-categoria').textContent = 'Nova Categoria';
    document.getElementById('btn-cancelar-categoria').style.display = 'none';
}

document.getElementById('btn-cancelar-categoria').addEventListener('click', resetarFormCategoria);

async function excluirCategoria(id) {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;

    try {
        const res = await fetchAdmin(`${API_URL}/categorias/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (!res.ok) {
            mostrarFeedback('msg-categoria', data.erro || 'Erro ao excluir categoria.', 'error');
            return;
        }

        mostrarFeedback('msg-categoria', 'Categoria removida com sucesso.', 'success');
        await carregarCategorias();
    } catch (err) {
        mostrarFeedback('msg-categoria', 'Erro de conexão com a API.', 'error');
    }
}

// ================= PRODUTOS =================
async function carregarProdutos() {
    try {
        const res = await fetch(`${API_URL}/produtos`);
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        produtos = await res.json();

        const tbody = document.getElementById('tbody-produtos');
        if (produtos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7">Nenhum instrumento cadastrado.</td></tr>';
            return;
        }

        tbody.innerHTML = produtos.map((prod) => `
            <tr>
                <td>${prod.id}</td>
                <td>${escaparHtml(prod.nome)}</td>
                <td>${escaparHtml(prod.marca)}</td>
                <td><span class="badge">${escaparHtml(prod.categoria ? prod.categoria.nome : 'Geral')}</span></td>
                <td>${formatarPreco(prod.preco)}</td>
                <td>${prod.estoque}</td>
                <td class="table-actions">
                    <button class="btn btn-edit btn-sm" onclick="editarProduto(${prod.id})">Editar</button>
                    <button class="btn btn-delete btn-sm" onclick="excluirProduto(${prod.id})">Excluir</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        mostrarFeedback('msg-produto', 'Erro ao carregar instrumentos.', 'error');
    }
}

document.getElementById('form-produto').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('produto-id').value;
    const payload = {
        nome: document.getElementById('produto-nome').value,
        marca: document.getElementById('produto-marca').value,
        preco: parseFloat(document.getElementById('produto-preco').value),
        estoque: parseInt(document.getElementById('produto-estoque').value, 10),
        categoria_id: parseInt(document.getElementById('produto-categoria').value, 10),
    };

    const url = id ? `${API_URL}/produtos/${id}` : `${API_URL}/produtos`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetchAdmin(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
            mostrarFeedback('msg-produto', data.erro || 'Erro ao salvar instrumento.', 'error');
            return;
        }

        resetarFormProduto();
        mostrarFeedback('msg-produto', id ? 'Instrumento atualizado!' : 'Instrumento cadastrado!', 'success');
        await carregarProdutos();
    } catch (err) {
        mostrarFeedback('msg-produto', 'Erro de conexão com a API.', 'error');
    }
});

function editarProduto(id) {
    const prod = produtos.find((p) => p.id === id);
    if (!prod) return;
    document.getElementById('produto-id').value = prod.id;
    document.getElementById('produto-nome').value = prod.nome;
    document.getElementById('produto-marca').value = prod.marca;
    document.getElementById('produto-preco').value = prod.preco;
    document.getElementById('produto-estoque').value = prod.estoque;
    document.getElementById('produto-categoria').value = prod.categoria_id;
    document.getElementById('titulo-form-produto').textContent = 'Editar Instrumento';
    document.getElementById('btn-cancelar-produto').style.display = 'inline-block';
}

function resetarFormProduto() {
    document.getElementById('form-produto').reset();
    document.getElementById('produto-id').value = '';
    document.getElementById('titulo-form-produto').textContent = 'Novo Instrumento';
    document.getElementById('btn-cancelar-produto').style.display = 'none';
}

document.getElementById('btn-cancelar-produto').addEventListener('click', resetarFormProduto);

async function excluirProduto(id) {
    if (!confirm('Tem certeza que deseja excluir este instrumento?')) return;

    try {
        const res = await fetchAdmin(`${API_URL}/produtos/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (!res.ok) {
            mostrarFeedback('msg-produto', data.erro || 'Erro ao excluir instrumento.', 'error');
            return;
        }

        mostrarFeedback('msg-produto', 'Instrumento removido com sucesso.', 'success');
        await carregarProdutos();
    } catch (err) {
        mostrarFeedback('msg-produto', 'Erro de conexão com a API.', 'error');
    }
}

// ================= CLIENTES =================
async function carregarClientes() {
    try {
        const res = await fetchAdmin(`${API_URL}/clientes`);
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        clientes = await res.json();

        const tbody = document.getElementById('tbody-clientes');
        if (clientes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">Nenhum cliente cadastrado.</td></tr>';
            return;
        }

        tbody.innerHTML = clientes.map((cli) => `
            <tr>
                <td>${cli.id}</td>
                <td>${escaparHtml(cli.nome)}</td>
                <td>${escaparHtml(cli.email)}</td>
                <td>${escaparHtml(cli.telefone || '-')}</td>
                <td><span class="badge">${escaparHtml(cli.categoria ? cli.categoria.nome : 'Geral')}</span></td>
                <td class="table-actions">
                    <button class="btn btn-edit btn-sm" onclick="editarCliente(${cli.id})">Editar</button>
                    <button class="btn btn-delete btn-sm" onclick="excluirCliente(${cli.id})">Excluir</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        mostrarFeedback('msg-cliente', 'Erro ao carregar clientes.', 'error');
    }
}

document.getElementById('form-cliente').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('cliente-id').value;
    const payload = {
        nome: document.getElementById('cliente-nome').value,
        email: document.getElementById('cliente-email').value,
        telefone: document.getElementById('cliente-telefone').value,
        categoria_id: parseInt(document.getElementById('cliente-categoria').value, 10),
    };

    const url = id ? `${API_URL}/clientes/${id}` : `${API_URL}/clientes`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetchAdmin(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
            mostrarFeedback('msg-cliente', data.erro || 'Erro ao salvar cliente.', 'error');
            return;
        }

        resetarFormCliente();
        mostrarFeedback('msg-cliente', id ? 'Cliente atualizado!' : 'Cliente cadastrado!', 'success');
        await carregarClientes();
    } catch (err) {
        mostrarFeedback('msg-cliente', 'Erro de conexão com a API.', 'error');
    }
});

function editarCliente(id) {
    const cli = clientes.find((c) => c.id === id);
    if (!cli) return;
    document.getElementById('cliente-id').value = cli.id;
    document.getElementById('cliente-nome').value = cli.nome;
    document.getElementById('cliente-email').value = cli.email;
    document.getElementById('cliente-telefone').value = cli.telefone || '';
    document.getElementById('cliente-categoria').value = cli.categoria_id;
    document.getElementById('titulo-form-cliente').textContent = 'Editar Cliente';
    document.getElementById('btn-cancelar-cliente').style.display = 'inline-block';
}

function resetarFormCliente() {
    document.getElementById('form-cliente').reset();
    document.getElementById('cliente-id').value = '';
    document.getElementById('titulo-form-cliente').textContent = 'Novo Cliente';
    document.getElementById('btn-cancelar-cliente').style.display = 'none';
}

document.getElementById('btn-cancelar-cliente').addEventListener('click', resetarFormCliente);

async function excluirCliente(id) {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) return;

    try {
        const res = await fetchAdmin(`${API_URL}/clientes/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (!res.ok) {
            mostrarFeedback('msg-cliente', data.erro || 'Erro ao excluir cliente.', 'error');
            return;
        }

        mostrarFeedback('msg-cliente', 'Cliente removido com sucesso.', 'success');
        await carregarClientes();
    } catch (err) {
        mostrarFeedback('msg-cliente', 'Erro de conexão com a API.', 'error');
    }
}
