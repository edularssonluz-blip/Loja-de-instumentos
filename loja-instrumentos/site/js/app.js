const API_URL = 'http://localhost:3000/api';

let todasCategorias = [];
let todosProdutos = [];
let categoriaSelecionada = '';
let carrinho = [];

document.addEventListener('DOMContentLoaded', () => {
    carregarDadosIniciais();
});

async function carregarDadosIniciais() {
    await Promise.all([carregarCategorias(), carregarProdutos()]);
    renderizarCategoriasVitrine();
    aplicarFiltros();
    renderizarCarrinho();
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

async function carregarCategorias() {
    try {
        const res = await fetch(`${API_URL}/categorias`);
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        todasCategorias = await res.json();

        const selectFiltro = document.getElementById('filtro-categoria');
        const selectCliente = document.getElementById('cliente-categoria');

        selectFiltro.innerHTML = '<option value="">Todas as Categorias</option>';
        selectCliente.innerHTML = '<option value="">Categoria de interesse</option>';

        todasCategorias.forEach((cat) => {
            const option = `<option value="${cat.id}">${escaparHtml(cat.nome)}</option>`;
            selectFiltro.innerHTML += option;
            selectCliente.innerHTML += option;
        });
    } catch (err) {
        document.getElementById('lista-categorias-vitrine').innerHTML =
            '<p class="empty-msg">Não foi possível carregar as categorias. Verifique se a API está rodando.</p>';
    }
}

async function carregarProdutos() {
    try {
        const res = await fetch(`${API_URL}/produtos`);
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        todosProdutos = await res.json();
    } catch (err) {
        document.getElementById('lista-produtos').innerHTML =
            '<p class="empty-msg">Não foi possível carregar o catálogo. Verifique se a API está rodando.</p>';
    }
}

function renderizarCategoriasVitrine() {
    const container = document.getElementById('lista-categorias-vitrine');
    if (todasCategorias.length === 0) {
        container.innerHTML = '<p class="empty-msg">Nenhuma categoria cadastrada.</p>';
        return;
    }

    const cardTodas = `
        <button type="button" class="categoria-card ${categoriaSelecionada === '' ? 'active' : ''}" data-cat="">
            <strong>Todas</strong>
            <span>${todosProdutos.length} instrumento(s)</span>
        </button>
    `;

    const cards = todasCategorias.map((cat) => {
        const qtd = todosProdutos.filter((p) => p.categoria_id === cat.id).length;
        const ativo = String(cat.id) === String(categoriaSelecionada) ? 'active' : '';
        return `
            <button type="button" class="categoria-card ${ativo}" data-cat="${cat.id}">
                <strong>${escaparHtml(cat.nome)}</strong>
                <span>${qtd} instrumento(s)</span>
            </button>
        `;
    }).join('');

    container.innerHTML = cardTodas + cards;

    container.querySelectorAll('.categoria-card').forEach((btn) => {
        btn.addEventListener('click', () => {
            categoriaSelecionada = btn.getAttribute('data-cat');
            document.getElementById('filtro-categoria').value = categoriaSelecionada;
            renderizarCategoriasVitrine();
            aplicarFiltros();
        });
    });
}

function aplicarFiltros() {
    const termo = document.getElementById('busca-produto').value.trim().toLowerCase();
    const filtrados = todosProdutos.filter((prod) => {
        const bateCategoria = !categoriaSelecionada || String(prod.categoria_id) === String(categoriaSelecionada);
        const bateTexto =
            !termo ||
            prod.nome.toLowerCase().includes(termo) ||
            prod.marca.toLowerCase().includes(termo);
        return bateCategoria && bateTexto;
    });

    renderizarProdutos(filtrados);
}

function renderizarProdutos(lista) {
    const container = document.getElementById('lista-produtos');

    if (lista.length === 0) {
        container.innerHTML = '<p class="empty-msg">Nenhum instrumento encontrado para este filtro.</p>';
        return;
    }

    container.innerHTML = lista.map((prod) => {
        const nomeCategoria = prod.categoria ? prod.categoria.nome : 'Geral';
        const disponivel = prod.estoque > 0;
        const estoqueTexto = disponivel ? `Em estoque: ${prod.estoque} un.` : 'Indisponível';
        const estoqueClasse = disponivel ? 'estoque' : 'estoque esgotado';

        return `
            <article class="produto-card">
                <div>
                    <span class="badge">${escaparHtml(nomeCategoria)}</span>
                    <h3>${escaparHtml(prod.nome)}</h3>
                    <p class="produto-marca">Marca: ${escaparHtml(prod.marca)}</p>
                </div>
                <div>
                    <p class="preco">${formatarPreco(prod.preco)}</p>
                    <p class="${estoqueClasse}">${estoqueTexto}</p>
                    <button type="button" class="btn btn-primary btn-card-add"
                            ${disponivel ? '' : 'disabled'}
                            onclick="adicionarAoCarrinho(${prod.id})">
                        ${disponivel ? 'Adicionar ao Carrinho' : 'Esgotado'}
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

document.getElementById('filtro-categoria').addEventListener('change', (e) => {
    categoriaSelecionada = e.target.value;
    renderizarCategoriasVitrine();
    aplicarFiltros();
});

document.getElementById('busca-produto').addEventListener('input', aplicarFiltros);

// ================= CARRINHO E FINALIZAR COMPRA =================
function abrirCarrinho() {
    document.getElementById('carrinho-overlay').classList.add('open');
}

function fecharCarrinho() {
    document.getElementById('carrinho-overlay').classList.remove('open');
}

function mostrarMsgCarrinho(texto, tipo = '') {
    const msg = document.getElementById('msg-carrinho');
    msg.textContent = texto;
    msg.className = tipo ? `feedback-msg ${tipo}` : 'feedback-msg';
}

function adicionarAoCarrinho(produtoId) {
    const prod = todosProdutos.find((p) => p.id === produtoId);
    if (!prod || prod.estoque <= 0) return;

    mostrarMsgCarrinho('');
    const itemExistente = carrinho.find((i) => i.id === produtoId);

    if (itemExistente) {
        if (itemExistente.quantidade >= prod.estoque) {
            mostrarMsgCarrinho(`Limite de estoque atingido para ${prod.nome}.`, 'error');
            abrirCarrinho();
            return;
        }
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({ id: produtoId, quantidade: 1 });
    }

    renderizarCarrinho();
    abrirCarrinho();
}

function alterarQuantidade(produtoId, delta) {
    const prod = todosProdutos.find((p) => p.id === produtoId);
    const item = carrinho.find((i) => i.id === produtoId);
    if (!prod || !item) return;

    mostrarMsgCarrinho('');
    const novaQtd = item.quantidade + delta;

    if (novaQtd <= 0) {
        removerDoCarrinho(produtoId);
        return;
    }

    if (novaQtd > prod.estoque) {
        mostrarMsgCarrinho(`Estoque máximo disponível: ${prod.estoque} un.`, 'error');
        return;
    }

    item.quantidade = novaQtd;
    renderizarCarrinho();
}

function removerDoCarrinho(produtoId) {
    carrinho = carrinho.filter((i) => i.id !== produtoId);
    mostrarMsgCarrinho('');
    renderizarCarrinho();
}

function renderizarCarrinho() {
    const lista = document.getElementById('lista-carrinho');
    const contador = document.getElementById('carrinho-contador');
    const totalEl = document.getElementById('carrinho-total');
    const btnFinalizar = document.getElementById('btn-finalizar-compra');

    const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
    contador.textContent = totalItens;

    if (carrinho.length === 0) {
        lista.innerHTML = '<p class="empty-msg">Seu carrinho está vazio.</p>';
        totalEl.textContent = formatarPreco(0);
        btnFinalizar.disabled = true;
        return;
    }

    let valorTotal = 0;

    lista.innerHTML = carrinho.map((item) => {
        const prod = todosProdutos.find((p) => p.id === item.id);
        if (!prod) return '';

        const subtotal = prod.preco * item.quantidade;
        valorTotal += subtotal;

        return `
            <div class="carrinho-item">
                <div class="carrinho-item-topo">
                    <div>
                        <strong>${escaparHtml(prod.nome)}</strong>
                        <p class="carrinho-item-preco">${formatarPreco(prod.preco)} cada</p>
                    </div>
                    <button type="button" class="btn btn-delete btn-sm" onclick="removerDoCarrinho(${prod.id})">Remover</button>
                </div>
                <div class="carrinho-item-controles">
                    <div class="qtd-controle">
                        <button type="button" class="qtd-btn" onclick="alterarQuantidade(${prod.id}, -1)">-</button>
                        <span>${item.quantidade}</span>
                        <button type="button" class="qtd-btn" onclick="alterarQuantidade(${prod.id}, 1)">+</button>
                    </div>
                    <strong>${formatarPreco(subtotal)}</strong>
                </div>
            </div>
        `;
    }).join('');

    totalEl.textContent = formatarPreco(valorTotal);
    btnFinalizar.disabled = false;
}

async function finalizarCompra() {
    if (carrinho.length === 0) return;

    const btnFinalizar = document.getElementById('btn-finalizar-compra');
    btnFinalizar.disabled = true;
    mostrarMsgCarrinho('Finalizando compra...');

    try {
        let valorTotal = 0;

        for (const item of carrinho) {
            const prod = todosProdutos.find((p) => p.id === item.id);
            if (!prod || item.quantidade > prod.estoque) {
                throw new Error(`Estoque insuficiente para ${prod ? prod.nome : 'item selecionado'}.`);
            }

            valorTotal += prod.preco * item.quantidade;

            const res = await fetch(`${API_URL}/produtos/${prod.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nome: prod.nome,
                    marca: prod.marca,
                    preco: prod.preco,
                    estoque: prod.estoque - item.quantidade,
                    categoria_id: prod.categoria_id,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.erro || 'Erro ao atualizar estoque.');
            }
        }

        carrinho = [];
        await carregarProdutos();
        renderizarCategoriasVitrine();
        aplicarFiltros();
        renderizarCarrinho();
        mostrarMsgCarrinho(`Compra finalizada (${formatarPreco(valorTotal)})! Estoque atualizado.`, 'success');
    } catch (err) {
        mostrarMsgCarrinho(err.message || 'Erro ao finalizar compra.', 'error');
        btnFinalizar.disabled = false;
    }
}

document.getElementById('btn-abrir-carrinho').addEventListener('click', abrirCarrinho);
document.getElementById('btn-fechar-carrinho').addEventListener('click', fecharCarrinho);
document.getElementById('carrinho-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'carrinho-overlay') fecharCarrinho();
});
document.getElementById('btn-limpar-carrinho').addEventListener('click', () => {
    carrinho = [];
    mostrarMsgCarrinho('');
    renderizarCarrinho();
});
document.getElementById('btn-finalizar-compra').addEventListener('click', finalizarCompra);

// ================= CADASTRO DE INTERESSE (CLIENTES) =================
document.getElementById('form-cliente-publico').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('msg-cliente');
    msg.textContent = '';
    msg.className = 'feedback-msg';

    const payload = {
        nome: document.getElementById('cliente-nome').value,
        email: document.getElementById('cliente-email').value,
        telefone: document.getElementById('cliente-telefone').value,
        categoria_id: parseInt(document.getElementById('cliente-categoria').value, 10),
    };

    try {
        const res = await fetch(`${API_URL}/clientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
            msg.textContent = data.erro || 'Erro ao enviar cadastro.';
            msg.classList.add('error');
            return;
        }

        e.target.reset();
        msg.textContent = 'Cadastro realizado com sucesso! Avisaremos você sobre novidades.';
        msg.classList.add('success');
    } catch (err) {
        msg.textContent = 'Não foi possível conectar à API.';
        msg.classList.add('error');
    }
});
