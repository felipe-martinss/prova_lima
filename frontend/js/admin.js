const API_URL = 'http://localhost:3000';

const tabela = document.querySelector('#tabelaJogos');
const mensagemVazia = document.querySelector('#mensagemVazia');
const mensagem = document.querySelector('#mensagem');
const busca = document.querySelector('#busca');

const modalJogo = document.querySelector('#modalJogo');
const formulario = document.querySelector('#formJogo');

const btnCadastrar = document.querySelector('#btnCadastrar');
const btnCancelar = document.querySelector('#btnCancelar');
const tituloModal = document.querySelector('#tituloModal');

let jogos = [];

// Validação de autenticação que veio do seu login anterior
const auth = sessionStorage.getItem('auth');

if (auth !== '1' && auth !== 'true') {
    window.location.href = './index.html';
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;
    mensagem.style.display = 'block';

    setTimeout(() => {
        mensagem.style.display = 'none';
    }, 3500);
}

function criarCelula(valor) {
    const td = document.createElement('td');
    td.textContent = valor;
    return td;
}

function criarBotao(texto, classe, acao) {
    const botao = document.createElement('button');

    botao.type = 'button';
    botao.textContent = texto;
    botao.className = classe;
    botao.addEventListener('click', acao);

    return botao;
}

function renderizarTabela(lista = jogos) {
    tabela.replaceChildren();

    if (lista.length === 0) {
        if (mensagemVazia) mensagemVazia.style.display = 'block';
        return;
    }

    if (mensagemVazia) mensagemVazia.style.display = 'none';

    lista.forEach(jogo => {
        const linha = document.createElement('tr');

        linha.append(
            criarCelula(jogo.id),
            criarCelula(jogo.nome),
            criarCelula(jogo.categoria),
            criarCelula(jogo.marca),
            criarCelula(formatarPreco(jogo.preco)),
            criarCelula(jogo.quantidade),
            criarCelula(jogo.condicao)
        );

        const acoes = document.createElement('td');

        const btnEditar = criarBotao(
            'Editar',
            'btn-editar',
            () => editarJogo(jogo)
        );

        const btnExcluir = criarBotao(
            'Excluir',
            'btn-excluir',
            () => excluirJogo(jogo.id)
        );

        acoes.append(btnEditar, btnExcluir);
        linha.appendChild(acoes);

        tabela.appendChild(linha);
    });
}

async function carregarJogos() {
    try {
        const resposta = await fetch(`${API_URL}/listar`);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status}`);
        }

        jogos = await resposta.json();
        
        // Garante que o retorno é um array antes de renderizar
        if (!Array.isArray(jogos)) {
            jogos = [];
        }

        renderizarTabela();

    } catch (erro) {
        console.error('Erro ao carregar jogos:', erro);
        mostrarMensagem('Não foi possível carregar os jogos.', 'erro');
    }
}

function abrirCadastro() {
    formulario.reset();

    const inputId = document.querySelector('#jogoId');
    if (inputId) inputId.value = '';

    tituloModal.textContent = 'Cadastrar Jogo';
    const btnSalvar = document.querySelector('#btnSalvar');
    if (btnSalvar) btnSalvar.textContent = 'Cadastrar';

    if (modalJogo) modalJogo.showModal();
}

function editarJogo(jogo) {
    document.querySelector('#jogoId').value = jogo.id;
    document.querySelector('#nome').value = jogo.nome;
    document.querySelector('#categoria').value = jogo.categoria;
    document.querySelector('#descricao').value = jogo.descricao;
    document.querySelector('#marca').value = jogo.marca;
    document.querySelector('#preco').value = jogo.preco;
    document.querySelector('#quantidade').value = jogo.quantidade;
    document.querySelector('#imagem_url').value = jogo.imagem_url;

    const data = jogo.data_lancamento
        ? new Date(jogo.data_lancamento).toISOString().slice(0, 10)
        : '';

    document.querySelector('#data_lancamento').value = data;
    document.querySelector('#condicao').value = jogo.condicao;
    document.querySelector('#destaque').checked =
        jogo.destaque === true || Number(jogo.destaque) === 1;

    tituloModal.textContent = 'Editar Jogo';
    document.querySelector('#btnSalvar').textContent = 'Salvar Alterações';

    modalJogo.showModal();
}

async function salvarJogo(evento) {
    evento.preventDefault();

    const id = document.querySelector('#jogoId').value;

    const jogo = {
        nome: document.querySelector('#nome').value.trim(),
        categoria: document.querySelector('#categoria').value.trim(),
        descricao: document.querySelector('#descricao').value.trim(),
        marca: document.querySelector('#marca').value.trim(),
        preco: Number(document.querySelector('#preco').value),
        quantidade: Number(document.querySelector('#quantidade').value),
        imagem_url: document.querySelector('#imagem_url').value.trim(),
        data_lancamento: document.querySelector('#data_lancamento').value,
        condicao: document.querySelector('#condicao').value,
        destaque: document.querySelector('#destaque').checked
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id
        ? `${API_URL}/atualizar/${id}`
        : `${API_URL}/cadastrar`;

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jogo)
        });

        const resultado = await resposta.text();

        if (!resposta.ok) {
            throw new Error(resultado || 'Erro ao salvar jogo.');
        }

        modalJogo.close();

        mostrarMensagem(
            id ? 'Jogo atualizado com sucesso!' : 'Jogo cadastrado com sucesso!',
            'sucesso'
        );

        await carregarJogos();

    } catch (erro) {
        console.error('Erro ao salvar jogo:', erro);
        mostrarMensagem(erro.message, 'erro');
    }
}

async function excluirJogo(id) {
    const confirmar = confirm('Tem certeza de que deseja excluir este jogo?');

    if (!confirmar) return;

    try {
        const resposta = await fetch(`${API_URL}/deletar/${id}`, {
            method: 'DELETE'
        });

        const resultado = await resposta.text();

        if (!resposta.ok) {
            throw new Error(resultado || 'Erro ao excluir jogo.');
        }

        mostrarMensagem('Jogo excluído com sucesso!', 'sucesso');

        await carregarJogos();

    } catch (erro) {
        console.error('Erro ao excluir jogo:', erro);
        mostrarMensagem(erro.message, 'erro');
    }
}

function pesquisarJogos() {
    const termo = busca.value.trim().toLowerCase();

    const filtrados = jogos.filter(jogo =>
        jogo.nome.toLowerCase().includes(termo)
    );

    renderizarTabela(filtrados);
}

// Listeners de eventos da página
if (btnCadastrar) btnCadastrar.addEventListener('click', abrirCadastro);

if (btnCancelar) {
    btnCancelar.addEventListener('click', () => {
        modalJogo.close();
    });
}

if (formulario) formulario.addEventListener('submit', salvarJogo);

if (busca) busca.addEventListener('input', pesquisarJogos);

// Carrega os dados ao iniciar a página
carregarJogos();