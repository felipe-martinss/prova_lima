const API_URL = 'http://localhost:3000';

const lista = document.querySelector('#listarJogos');
const mensagemVazia = document.querySelector('#mensagemVazia');

let jogos = [];

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function mostrarMensagem(texto) {
    mensagemVazia.textContent = texto;
    mensagemVazia.style.display = 'block';
}

function criarCard(jogo) {
    const card = document.createElement('article');
    card.className = 'card-jogo';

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

    const info = document.createElement('div');
    info.className = 'info-jogo';

    const titulo = document.createElement('h3');
    titulo.textContent = jogo.nome;

    const detalhes = document.createElement('p');
    detalhes.textContent = `${jogo.marca} • ${jogo.condicao}`;

    const descricao = document.createElement('p');
    descricao.textContent = jogo.descricao;

    const preco = document.createElement('strong');
    preco.className = 'preco';
    preco.textContent = formatarPreco(jogo.preco);

    info.append(titulo, detalhes, descricao, preco);
    card.append(capa, info);
    return card;
}

function renderizar() {
    lista.querySelectorAll('.card-jogo').forEach(card => card.remove());

    if (jogos.length === 0) {
        mostrarMensagem('Nenhum jogo cadastrado');
        return;
    }

    mensagemVazia.style.display = 'none';
    const ordenados = [...jogos].sort((a, b) => Number(b.destaque) - Number(a.destaque));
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