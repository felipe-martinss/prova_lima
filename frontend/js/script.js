const API_URL = 'http://localhost:3000';

const catalogo = document.querySelector('#catalogoProdutos');
const mensagemVazia = document.querySelector('#mensagemVazia');
const mensagem = document.querySelector('#mensagem');

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function mostrarErro(texto) {
    mensagem.textContent = texto;
    mensagem.className = 'mensagem erro';
    mensagem.style.display = 'block';
}

function criarCard(produto) {
    const card = document.createElement('article');
    card.className = 'card-produto';

    const capa = document.createElement('div');
    capa.className = 'capa';
    const imagem = document.createElement('img');
    imagem.src = produto.imagem_url;
    imagem.alt = produto.nome;
    imagem.loading = 'lazy';
    imagem.addEventListener('error', () => {
        imagem.remove();
        capa.textContent = 'Sem imagem';
    });
    capa.appendChild(imagem);

    if (produto.destaque) {
        const selo = document.createElement('span');
        selo.className = 'selo';
        selo.textContent = 'Destaque';
        capa.appendChild(selo);
    }

    const info = document.createElement('div');
    info.className = 'info-produto';

    const categoria = document.createElement('span');
    categoria.className = 'categoria';
    categoria.textContent = produto.categoria;

    const titulo = document.createElement('h3');
    titulo.textContent = produto.nome;

    const marca = document.createElement('p');
    marca.className = 'marca';
    marca.textContent = `${produto.marca} • ${produto.condicao}`;

    const descricao = document.createElement('p');
    descricao.className = 'descricao';
    descricao.textContent = produto.descricao;

    const preco = document.createElement('strong');
    preco.className = 'preco';
    preco.textContent = formatarPreco(produto.preco);

    const estoque = document.createElement('span');
    estoque.className = produto.quantidade > 0 ? 'estoque' : 'estoque esgotado';
    estoque.textContent = produto.quantidade > 0 ? `${produto.quantidade} em estoque` : 'Esgotado';

    info.append(categoria, titulo, marca, descricao, preco, estoque);
    card.append(capa, info);
    return card;
}

function renderizar(produtos) {
    catalogo.innerHTML = '';
    mensagemVazia.style.display = produtos.length === 0 ? 'block' : 'none';

    const ordenados = [...produtos].sort((a, b) => Number(b.destaque) - Number(a.destaque));
    ordenados.forEach(produto => catalogo.appendChild(criarCard(produto)));
}

async function carregarProdutos() {
    try {
        const resposta = await fetch(`${API_URL}/listar`);
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
        const produtos = await resposta.json();
        mensagem.style.display = 'none';
        renderizar(produtos);
    } catch (erro) {
        console.error(erro);
        mensagemVazia.style.display = 'none';
        mostrarErro('Não foi possível carregar o catálogo. Tente novamente mais tarde.');
    }
}

carregarProdutos();
