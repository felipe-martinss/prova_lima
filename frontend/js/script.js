const API_URL = "http://localhost:3000"

const lista = document.querySelector('#listarJogos')
const mensagemVazia = document.querySelector('#mensagemVazia')
const botaoAdmin = document.querySelector('#btn-admin')
const inputPesquisa = document.getElementById('buscaCatalogo')
const selectCategoria = document.getElementById('filtroCategoria')

let produtos = []

const modalDetalhes = document.createElement('dialog')
modalDetalhes.id = 'modalDetalhes'
document.body.appendChild(modalDetalhes)

const auth = sessionStorage.getItem('auth')

if (auth === '1' || auth === 'true') {
    botaoAdmin.style.display = 'block'

    botaoAdmin.addEventListener('click', () => {
        window.location.href = './admin.html'
    })
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatarData(valor) {
    if (!valor) return ''
    const data = new Date(valor)
    if (isNaN(data)) return ''
    return data.toLocaleDateString('pt-BR')
}

function mostrarMensagem(texto) {
    mensagemVazia.textContent = texto
    mensagemVazia.style.display = 'block'
}

function criarLinha(rotulo, valor) {
    const p = document.createElement('p')
    p.textContent = `${rotulo}: ${valor}`
    return p
}

function criarImagem(produto) {
    const capa = document.createElement('div')
    capa.classList.add('capa')

    const imagem = document.createElement('img')
    imagem.src = produto.imagem_url
    imagem.alt = produto.nome
    imagem.loading = 'lazy'

    imagem.addEventListener('error', () => {
        imagem.remove()
        capa.textContent = 'Sem imagem'
    })

    capa.appendChild(imagem)
    return capa
}

function abrirDetalhes(produto) {
    const titulo = document.createElement('h2')
    titulo.textContent = produto.nome

    const info = document.createElement('div')
    info.classList.add('info-jogo')
    info.style.padding = '18px 0 0'

    info.append(
        criarLinha('Categoria', produto.categoria),
        criarLinha('Marca', produto.marca),
        criarLinha('Condição', produto.condicao)
    )

    const lancamento = formatarData(produto.data_lancamento)
    if (lancamento) info.appendChild(criarLinha('Lançamento', lancamento))

    info.append(
        criarLinha('Estoque', Number(produto.quantidade) > 0 ? `${produto.quantidade} em estoque` : 'Esgotado')
    )

    const descricao = document.createElement('p')
    descricao.textContent = produto.descricao
    info.appendChild(descricao)

    const preco = document.createElement('strong')
    preco.classList.add('preco')
    preco.textContent = formatarPreco(produto.preco)
    info.appendChild(preco)

    const acoes = document.createElement('div')
    acoes.classList.add('acoes')

    const btnFechar = document.createElement('button')
    btnFechar.type = 'button'
    btnFechar.classList.add('cancelar')
    btnFechar.textContent = 'Fechar'
    btnFechar.addEventListener('click', () => modalDetalhes.close())

    const btnComprar = document.createElement('button')
    btnComprar.type = 'button'
    btnComprar.classList.add('comprar')
    btnComprar.textContent = 'Comprar'

    acoes.append(btnFechar, btnComprar)

    modalDetalhes.replaceChildren(titulo, criarImagem(produto), info, acoes)
    modalDetalhes.showModal()
}

function criarCard(produto) {
    const card = document.createElement('article')
    card.classList.add('card-jogo')
    card.style.cursor = 'pointer'
    card.tabIndex = 0
    card.setAttribute('role', 'button')
    card.setAttribute('aria-label', `Ver detalhes de ${produto.nome}`)

    const info = document.createElement('div')
    info.classList.add('info-disco')
    info.classList.add('info-jogo')

    const titulo = document.createElement('h3')
    titulo.textContent = produto.nome

    const preco = document.createElement('strong')
    preco.classList.add('preco')
    preco.textContent = formatarPreco(produto.preco)

    info.append(titulo, preco)
    card.append(criarImagem(produto), info)

    card.addEventListener('click', () => abrirDetalhes(produto))

    card.addEventListener('keydown', evento => {
        if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault()
            abrirDetalhes(produto)
        }
    })

    return card
}

function carregarCategorias() {
    if (!selectCategoria) return

    const condicaoAnterior = selectCategoria.value
    const opcoesPadrao = ['Virtual', 'Fisico', 'Fisico e Virtual']
    const condicoes = [...opcoesPadrao]

    produtos.forEach(produto => {
        if (produto.condicao && !condicoes.includes(produto.condicao)) {
            condicoes.push(produto.condicao)
        }
    })

    selectCategoria.innerHTML = '<option value="todos">Todas as opções</option>'

    condicoes.forEach(condicao => {
        const option = document.createElement('option')
        option.value = condicao
        option.textContent = condicao
        selectCategoria.appendChild(option)
    })

    if (condicoes.includes(condicaoAnterior)) {
        selectCategoria.value = condicaoAnterior
    }
}

function renderizarProdutos() {
    lista.querySelectorAll('.card-jogo').forEach(card => card.remove())

    if (produtos.length === 0) {
        mostrarMensagem('Nenhum produto cadastrado')
        return
    }

    const textoBusca = inputPesquisa ? inputPesquisa.value.trim().toLowerCase() : ''
    const condicaoEscolhida = selectCategoria ? selectCategoria.value : 'todos'

    const filtrados = produtos.filter(produto => {
        const bateCondicao = condicaoEscolhida === 'todos' || produto.condicao === condicaoEscolhida
        const bateTexto =
            produto.nome.toLowerCase().includes(textoBusca) ||
            produto.marca.toLowerCase().includes(textoBusca)
        return bateCondicao && bateTexto
    })

    if (filtrados.length === 0) {
        mostrarMensagem('Nenhum produto encontrado')
        return
    }

    mensagemVazia.style.display = 'none'

    const ordenados = [...filtrados].sort(
        (a, b) => Number(b.destaque) - Number(a.destaque)
    )

    ordenados.forEach(produto => lista.appendChild(criarCard(produto)))
}

async function carregarProdutos() {
    try {
        const resposta = await fetch(API_URL + '/listar')

        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`)

        produtos = await resposta.json()
        carregarCategorias()
        renderizarProdutos()
    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro)
        mostrarMensagem('Não foi possível carregar o catálogo. Verifique se a API está rodando.')
    }
}

if (inputPesquisa) {
    inputPesquisa.addEventListener('input', renderizarProdutos)
}

if (selectCategoria) {
    selectCategoria.addEventListener('change', renderizarProdutos)
}

carregarProdutos()