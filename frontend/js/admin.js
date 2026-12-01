const API_URL = 'http://localhost:3000';

const tabelaCorpo = document.querySelector('#tabelaCorpo');
const mensagemVazia = document.querySelector('#mensagemVazia');
const mensagem = document.querySelector('#mensagem');
const campoBusca = document.querySelector('#busca');
const btnNovo = document.querySelector('#btnNovo');
const modal = document.querySelector('#modal');
const tituloModal = document.querySelector('#tituloModal');
const form = document.querySelector('#formProduto');
const btnCancelar = document.querySelector('#btnCancelar');

let produtos = [];
let idEdicao = null;
let timerMensagem;

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;
    mensagem.style.display = 'block';
    clearTimeout(timerMensagem);
    timerMensagem = setTimeout(() => (mensagem.style.display = 'none'), 4000);
}

async function carregarProdutos() {
    try {
        const resposta = await fetch(`${API_URL}/listar`);
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
        produtos = await resposta.json();
        renderizar();
    } catch (erro) {
        console.error(erro);
        mostrarMensagem('Não foi possível carregar os produtos. Verifique se a API está rodando.', 'erro');
    }
}

function renderizar() {
    const termo = campoBusca.value.trim().toLowerCase();
    const lista = produtos.filter(p => p.nome.toLowerCase().includes(termo));

    tabelaCorpo.innerHTML = '';
    mensagemVazia.style.display = lista.length === 0 ? 'block' : 'none';
    mensagemVazia.textContent = termo
        ? 'Nenhum produto encontrado para a pesquisa.'
        : 'Nenhum produto cadastrado.';

    lista.forEach(p => {
        const tr = document.createElement('tr');

        const celulas = [
            p.id,
            p.nome,
            p.categoria,
            p.marca,
            formatarPreco(p.preco),
            p.quantidade,
            p.condicao,
            p.destaque ? 'Sim' : 'Não'
        ];
        celulas.forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor;
            tr.appendChild(td);
        });

        const tdAcoes = document.createElement('td');
        const btnEditar = document.createElement('button');
        btnEditar.textContent = 'Editar';
        btnEditar.className = 'btn-editar';
        btnEditar.addEventListener('click', () => abrirModal(p));

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-excluir';
        btnExcluir.addEventListener('click', () => excluirProduto(p));

        tdAcoes.append(btnEditar, btnExcluir);
        tr.appendChild(tdAcoes);
        tabelaCorpo.appendChild(tr);
    });
}

function abrirModal(produto = null) {
    form.reset();
    idEdicao = produto ? produto.id : null;
    tituloModal.textContent = produto ? 'Editar produto' : 'Cadastrar produto';

    if (produto) {
        form.nome.value = produto.nome;
        form.categoria.value = produto.categoria;
        form.descricao.value = produto.descricao;
        form.marca.value = produto.marca;
        form.preco.value = produto.preco;
        form.quantidade.value = produto.quantidade;
        form.imagem_url.value = produto.imagem_url;
        form.data_lancamento.value = produto.data_lancamento
            ? String(produto.data_lancamento).slice(0, 10)
            : '';
        form.destaque.checked = Boolean(produto.destaque);
        const radio = form.querySelector(`input[name="condicao"][value="${produto.condicao}"]`);
        if (radio) radio.checked = true;
    } else {
        form.querySelector('input[name="condicao"][value="novo"]').checked = true;
    }

    modal.showModal();
}

function fecharModal() {
    modal.close();
    idEdicao = null;
    form.reset();
}

function validar(dados) {
    if (!dados.nome || !dados.categoria || !dados.descricao || !dados.marca || !dados.imagem_url) {
        return 'Preencha todos os campos obrigatórios.';
    }
    if (isNaN(dados.preco) || dados.preco < 0) {
        return 'O preço não pode ser negativo.';
    }
    if (!Number.isInteger(dados.quantidade) || dados.quantidade < 0) {
        return 'A quantidade deve ser um número inteiro e não negativo.';
    }
    if (!dados.condicao) {
        return 'Selecione a condição do produto.';
    }
    return null;
}

async function salvarProduto(evento) {
    evento.preventDefault();

    const condicaoSelecionada = form.querySelector('input[name="condicao"]:checked');
    const dados = {
        nome: form.nome.value.trim(),
        categoria: form.categoria.value,
        descricao: form.descricao.value.trim(),
        marca: form.marca.value.trim(),
        preco: parseFloat(form.preco.value),
        quantidade: Number(form.quantidade.value),
        imagem_url: form.imagem_url.value.trim(),
        data_lancamento: form.data_lancamento.value || null,
        condicao: condicaoSelecionada ? condicaoSelecionada.value : '',
        destaque: form.destaque.checked
    };

    const erroValidacao = validar(dados);
    if (erroValidacao) {
        mostrarMensagem(erroValidacao, 'erro');
        return;
    }

    const editando = idEdicao !== null;
    const url = editando ? `${API_URL}/atualizar/${idEdicao}` : `${API_URL}/cadastrar`;
    const metodo = editando ? 'PUT' : 'POST';

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

        fecharModal();
        await carregarProdutos();
        mostrarMensagem(editando ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!');
    } catch (erro) {
        console.error(erro);
        mostrarMensagem('Erro ao salvar o produto.', 'erro');
    }
}

async function excluirProduto(produto) {
    if (!confirm(`Deseja realmente excluir "${produto.nome}"?`)) return;

    try {
        const resposta = await fetch(`${API_URL}/deletar/${produto.id}`, { method: 'DELETE' });
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

        await carregarProdutos();
        mostrarMensagem('Produto excluído com sucesso!');
    } catch (erro) {
        console.error(erro);
        mostrarMensagem('Erro ao excluir o produto.', 'erro');
    }
}

btnNovo.addEventListener('click', () => abrirModal());
btnCancelar.addEventListener('click', fecharModal);
form.addEventListener('submit', salvarProduto);
campoBusca.addEventListener('input', renderizar);

carregarProdutos();
