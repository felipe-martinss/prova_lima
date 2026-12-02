
const API_URL = 'http://localhost:3000';

const lista = document.querySelector('#listarJogos');
const mensagemVazia = document.querySelector('#mensagemVazia');
const botaoAdmin = document.querySelector('#btn-admin');

let jogos = [];

const modalDetalhes = document.createElement('dialog');
modalDetalhes.id = 'modalDetalhes';
document.body.appendChild(modalDetalhes);

const auth = sessionStorage.getItem('auth');

if (auth === '1' || auth === 'true') {
    botaoAdmin.style.display = 'block';

    botaoAdmin.addEventListener('click', () => {
        window.location.href = './admin.html';
    });
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(valor) {
    if (!valor) return '';
    const data = new Date(valor);
    if (isNaN(data)) return '';
    return data.toLocaleDateString('pt-BR');
}

function mostrarMensagem(texto) {
    mensagemVazia.textContent = texto;
    mensagemVazia.style.display = 'block';
}

function criarLinha(rotulo, valor) {
    const p = document.createElement('p');
    p.textContent = `${rotulo}: ${valor}`;
    return p;
}

function criarImagem(jogo) {
    const capa = document.createElement('div');
    capa.className = 'capa';

    const imagem = document.createElement('img');
    imagem.src = jogo.imagem_url;
    imagem.alt = jogo.nome;
    imagem.loading = 'lazy';

    imagem.addEventListener('error', () => {
        imagem.remove();
        capa.textContent = 'Sem imagem';
    });

    capa.appendChild(imagem);
    return capa;
}

function abrirDetalhes(jogo) {
    const titulo = document.createElement('h2');
    titulo.textContent = jogo.nome;

    const info = document.createElement('div');
    info.className = 'info-jogo';
    info.style.padding = '18px 0 0';

    info.append(
        criarLinha('Categoria', jogo.categoria),
        criarLinha('Marca', jogo.marca),
        criarLinha('Condição', jogo.condicao)
    );

    const lancamento = formatarData(jogo.data_lancamento);
    if (lancamento) info.appendChild(criarLinha('Lançamento', lancamento));

    info.append(
        criarLinha('Estoque', Number(jogo.quantidade) > 0 ? `${jogo.quantidade} em estoque` : 'Esgotado')
    );

    const descricao = document.createElement('p');
    descricao.textContent = jogo.descricao;
    info.appendChild(descricao);

    const preco = document.createElement('strong');
    preco.className = 'preco';
    preco.textContent = formatarPreco(jogo.preco);
    info.appendChild(preco);

    const acoes = document.createElement('div');
    acoes.className = 'acoes';

    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.className = 'cancelar';
    btnFechar.textContent = 'Fechar';
    btnFechar.addEventListener('click', () => modalDetalhes.close());

    const btnComprar = document.createElement('button');
    btnComprar.type = 'button'
    btnComprar.className = 'comprar';
    btnComprar.textContent = 'Comprar';

    acoes.appendChild(btnFechar);
    acoes.appendChild(btnComprar);

    modalDetalhes.replaceChildren(titulo, criarImagem(jogo), info, acoes);
    modalDetalhes.showModal();
}

function criarCard(jogo) {
    const card = document.createElement('article');
    card.className = 'card-jogo';
    card.style.cursor = 'pointer';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Ver detalhes de ${jogo.nome}`);

    const info = document.createElement('div');
    info.className = 'info-jogo';

    const titulo = document.createElement('h3');
    titulo.textContent = jogo.nome;

    const preco = document.createElement('strong');
    preco.className = 'preco';
    preco.textContent = formatarPreco(jogo.preco);

    info.append(titulo, preco);
    card.append(criarImagem(jogo), info);

    card.addEventListener('click', () => abrirDetalhes(jogo));

    card.addEventListener('keydown', evento => {
        if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            abrirDetalhes(jogo);
        }
    });

    return card;
}

function renderizar() {
    lista.querySelectorAll('.card-jogo').forEach(card => card.remove());

    if (jogos.length === 0) {
        mostrarMensagem('Nenhum jogo cadastrado');
        return;
    }

    mensagemVazia.style.display = 'none';

    const ordenados = [...jogos].sort(
        (a, b) => Number(b.destaque) - Number(a.destaque)
    );

    ordenados.forEach(jogo => lista.appendChild(criarCard(jogo)));
}

async function carregarJogos() {
    try {
        const resposta = await fetch(`${API_URL}/listar`);

        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

        jogos = await resposta.json();
        renderizar();

    } catch (erro) {
        console.error(erro);
        mostrarMensagem('Não foi possível carregar o catálogo. Verifique se a API está rodando.');
    }
}

carregarJogos();
