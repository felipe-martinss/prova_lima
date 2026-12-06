
const API_URL = 'http://localhost:3000';

const tabela = document.getElementById('tabelaJogos');
const mensagemVazia = document.getElementById('mensagemVazia');
const mensagem = document.getElementById('mensagem');

const pesquisa = document.getElementById('buscaCatalogo');
const selecionarCategoria = document.getElementById('filtroCategoria');

const modalJogo = document.getElementById('modalJogo');
const formulario = document.getElementById('formJogo');
const btnCadastrar = document.getElementById('btnCadastrar');
const btnCancelar = document.getElementById('btnCancelar');
const btnSalvar = document.getElementById('btnSalvar');
const tituloModal = document.getElementById('tituloModal');

let jogos = [];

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

    if (!tipo) {
        tipo = 'erro';
    }

    mensagem.className = 'mensagem ' + tipo;
    mensagem.style.display = 'block';

    setTimeout(() => {
        mensagem.style.display = 'none';
    }, 3500);
}

function criarLinha(valor) {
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

function carregarCategorias() {
    if (!selecionarCategoria) {
        return;
    }

    const categoriaAnterior = selecionarCategoria.value;

    let categorias = [];

    jogos.forEach(function(jogo) {
        let existe = false;

        categorias.forEach(function(categoria) {
            if (categoria === jogo.categoria) {
                existe = true;
            }
        });

        if (!existe && jogo.categoria) {
            categorias.push(jogo.categoria);
        }
    });

    selecionarCategoria.innerHTML = '';

    const opcaoTodos = document.createElement('option');
    opcaoTodos.value = 'todos';
    opcaoTodos.textContent = 'Todas as categorias';

    selecionarCategoria.appendChild(opcaoTodos);

    categorias.forEach(function(categoria) {
        const opcao = document.createElement('option');

        opcao.value = categoria;
        opcao.textContent = categoria;

        selecionarCategoria.appendChild(opcao);
    });

    let categoriaExiste = false;

    categorias.forEach(function(categoria) {
        if (categoria === categoriaAnterior) {
            categoriaExiste = true;
        }
    });

    if (categoriaExiste) {
        selecionarCategoria.value = categoriaAnterior;
    } else {
        selecionarCategoria.value = 'todos';
    }
}

function renderizarTabela() {
    tabela.replaceChildren();

    if (mensagemVazia) {
        mensagemVazia.style.display = 'none';
    }

    if (jogos.length === 0) {
        if (mensagemVazia) {
            mensagemVazia.textContent = 'Nenhum jogo cadastrado';
            mensagemVazia.style.display = 'block';
        }

        return;
    }

    let jogosFiltrados = [];

    let textoBusca = '';
    let categoriaEscolhida = 'todos';

    if (pesquisa) {
        textoBusca = pesquisa.value.toLowerCase().trim();
    }

    if (selecionarCategoria) {
        categoriaEscolhida = selecionarCategoria.value;
    }

    jogos.forEach(function(jogo) {
        const nome = jogo.nome.toLowerCase();

        const bateNome = nome.includes(textoBusca);

        const bateCategoria = categoriaEscolhida === 'todos' ||
            jogo.categoria === categoriaEscolhida;

        if (bateNome && bateCategoria) {
            jogosFiltrados.push(jogo);
        }
    });

    if (jogosFiltrados.length === 0) {
        if (mensagemVazia) {
            mensagemVazia.textContent = 'Nenhum jogo encontrado';
            mensagemVazia.style.display = 'block';
        }

        return;
    }

    jogosFiltrados.forEach(jogo => {
        const linha = document.createElement('tr');

        linha.append(
            criarLinha(jogo.nome),
            criarLinha(jogo.categoria),
            criarLinha(jogo.marca),
            criarLinha(formatarPreco(jogo.preco)),
            criarLinha(jogo.quantidade),
            criarLinha(jogo.condicao)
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
            mostrarMensagem(`Erro HTTP ${resposta.status}`);
            return;
        }

        jogos = await resposta.json();

        if (!Array.isArray(jogos)) {
            jogos = [];
        }

        carregarCategorias();
        renderizarTabela();

    } catch (erro) {
        console.error('Erro ao carregar jogos:', erro);
        mostrarMensagem('Não foi possível carregar os jogos.');
    }
}

function abrirCadastro() {
    formulario.reset();

    document.getElementById('jogoId').value = '';

    tituloModal.textContent = 'Cadastrar Jogo';

    if (btnSalvar) {
        btnSalvar.textContent = 'Cadastrar';
    }

    if (modalJogo) {
        modalJogo.showModal();
    }
}

function editarJogo(jogo) {
    document.getElementById('nome').value = jogo.nome;
    document.getElementById('categoria').value = jogo.categoria;
    document.getElementById('descricao').value = jogo.descricao;
    document.getElementById('marca').value = jogo.marca;
    document.getElementById('preco').value = jogo.preco;
    document.getElementById('quantidade').value = jogo.quantidade;
    document.getElementById('imagem_url').value = jogo.imagem_url;

    let data = '';

    if (jogo.data_lancamento) {
        data = new Date(jogo.data_lancamento).toISOString().slice(0, 10);
    }

    document.getElementById('data_lancamento').value = data;

    const condicoes = document.getElementsByName('condicao');

    condicoes.forEach(function(opcao) {
        opcao.checked = false;

        if (opcao.value === jogo.condicao) {
            opcao.checked = true;
        }
    });

    if (jogo.destaque === true || Number(jogo.destaque) === 1) {
        document.getElementById('destaque').checked = true;
    } else {
        document.getElementById('destaque').checked = false;
    }

    document.getElementById('jogoId').value = jogo.id;

    tituloModal.textContent = 'Editar Jogo';

    if (btnSalvar) {
        btnSalvar.textContent = 'Salvar Alterações';
    }

    modalJogo.showModal();
}

async function salvarJogo(evento) {
    evento.preventDefault();

    const id = document.getElementById('jogoId').value;

    let condicao = '';

    const condicoes = document.getElementsByName('condicao');

    condicoes.forEach(function(opcao) {
        if (opcao.checked) {
            condicao = opcao.value;
        }
    });

    const jogo = {
        nome: document.getElementById('nome').value.trim(),
        categoria: document.getElementById('categoria').value.trim(),
        descricao: document.getElementById('descricao').value.trim(),
        marca: document.getElementById('marca').value.trim(),
        preco: Number(document.getElementById('preco').value),
        quantidade: Number(document.getElementById('quantidade').value),
        imagem_url: document.getElementById('imagem_url').value.trim(),
        data_lancamento: document.getElementById('data_lancamento').value,
        condicao: condicao,
        destaque: document.getElementById('destaque').checked
    };

    let metodo;
    let url;

    if (id) {
        metodo = 'PUT';
        url = `${API_URL}/atualizar/${id}`;
    } else {
        metodo = 'POST';
        url = `${API_URL}/cadastrar`;
    }

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jogo)
        });

        if (!resposta.ok) {
            mostrarMensagem('Erro ao salvar jogo.');
            return;
        }

        modalJogo.close();

        if (id) {
            mostrarMensagem('Jogo atualizado com sucesso!', 'sucesso');
        } else {
            mostrarMensagem('Jogo cadastrado com sucesso!', 'sucesso');
        }

        await carregarJogos();

    } catch (erro) {
        console.error('Erro ao salvar jogo:', erro);
        mostrarMensagem('Erro de conexão com o servidor.');
    }
}

async function excluirJogo(id) {
    const confirmar = confirm('Tem certeza que deseja excluir este jogo?');

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/deletar/${id}`, {
            method: 'DELETE'
        });

        if (!resposta.ok) {
            mostrarMensagem('Erro ao excluir jogo.');
            return;
        }

        mostrarMensagem('Jogo excluído com sucesso!', 'sucesso');

        await carregarJogos();

    } catch (erro) {
        console.error('Erro ao excluir jogo:', erro);
        mostrarMensagem('Erro de conexão com o servidor.');
    }
}

if (btnCadastrar) {
    btnCadastrar.addEventListener('click', abrirCadastro);
}

if (btnCancelar) {
    btnCancelar.addEventListener('click', () => {
        modalJogo.close();
    });
}

if (formulario) {
    formulario.addEventListener('submit', salvarJogo);
}

if (pesquisa) {
    pesquisa.addEventListener('input', function() {
        renderizarTabela();
    });
}

if (selecionarCategoria) {
    selecionarCategoria.addEventListener('change', function() {
        renderizarTabela();
    });
}

carregarJogos();
