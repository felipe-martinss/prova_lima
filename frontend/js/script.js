
const API_URL = "http://localhost:3000"

const lista = document.getElementById('listarJogos')
const mensagemVazia = document.getElementById('mensagemVazia')
const botaoAdmin = document.getElementById('btn-admin')
const inputPesquisa = document.getElementById('buscaCatalogo')
const selectCategoria = document.getElementById('filtroCategoria')

let produtos = []

const modalDetalhes = document.createElement('dialog')
modalDetalhes.id = 'modalDetalhes'
document.body.appendChild(modalDetalhes)

const auth = sessionStorage.getItem('auth')

if (auth === '1' || auth === 'true') {
    if (botaoAdmin) {
        botaoAdmin.hidden = false

        botaoAdmin.addEventListener('click', function() {
            window.location.href = './admin.html'
        })
    }
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    })
}

function formatarData(valor) {
    if (!valor) {
        return ''
    }

    const data = new Date(valor)

    if (isNaN(data.getTime())) {
        return ''
    }

    return data.toLocaleDateString('pt-BR')
}

function mostrarMensagem(texto) {
    mensagemVazia.textContent = texto
    mensagemVazia.style.display = 'block'
}

function criarLinha(rotulo, valor) {
    const p = document.createElement('p')
    p.textContent = rotulo + ': ' + valor

    return p
}

function criarImagem(produto) {
    const capa = document.createElement('div')
    capa.classList.add('capa')

    const imagem = document.createElement('img')
    imagem.src = produto.imagem_url
    imagem.alt = produto.nome
    imagem.loading = 'lazy'

    imagem.addEventListener('error', function() {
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

    info.appendChild(criarLinha('Categoria', produto.categoria))
    info.appendChild(criarLinha('Marca', produto.marca))
    info.appendChild(criarLinha('Condição', produto.condicao))

    const lancamento = formatarData(produto.data_lancamento)

    if (lancamento !== '') {
        info.appendChild(criarLinha('Lançamento', lancamento))
    }

    if (Number(produto.quantidade) > 0) {
        info.appendChild(criarLinha('Estoque', produto.quantidade + ' em estoque'))
    } else {
        info.appendChild(criarLinha('Estoque', 'Esgotado'))
    }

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

    btnFechar.addEventListener('click', function() {
        modalDetalhes.close()
    })

    const btnComprar = document.createElement('button')
    btnComprar.type = 'button'
    btnComprar.classList.add('comprar')
    btnComprar.textContent = 'Comprar'

    acoes.appendChild(btnFechar)
    acoes.appendChild(btnComprar)

    modalDetalhes.innerHTML = ''

    modalDetalhes.appendChild(titulo)
    modalDetalhes.appendChild(criarImagem(produto))
    modalDetalhes.appendChild(info)
    modalDetalhes.appendChild(acoes)

    modalDetalhes.showModal()
}

function criarCard(produto) {
    const card = document.createElement('article')
    card.classList.add('card-jogo')
    card.style.cursor = 'pointer'

    const info = document.createElement('div')
    info.classList.add('info-disco')
    info.classList.add('info-jogo')

    const titulo = document.createElement('h3')
    titulo.textContent = produto.nome

    const preco = document.createElement('strong')
    preco.classList.add('preco')
    preco.textContent = formatarPreco(produto.preco)

    info.appendChild(titulo)
    info.appendChild(preco)

    card.appendChild(criarImagem(produto))
    card.appendChild(info)

    card.addEventListener('click', function() {
        abrirDetalhes(produto)
    })

    return card
}

function carregarCategorias() {
    if (!selectCategoria) {
        return
    }

    const condicaoAnterior = selectCategoria.value

    let condicoes = [
        'Virtual',
        'Fisico',
        'Fisico e Virtual'
    ]

    produtos.forEach(function(produto) {
        if (produto.condicao) {
            let existe = false

            condicoes.forEach(function(condicao) {
                if (condicao === produto.condicao) {
                    existe = true
                }
            })

            if (existe === false) {
                condicoes.push(produto.condicao)
            }
        }
    })

    selectCategoria.innerHTML = ''

    const opcaoTodos = document.createElement('option')
    opcaoTodos.value = 'todos'
    opcaoTodos.textContent = 'Todas as opções'
    selectCategoria.appendChild(opcaoTodos)

    condicoes.forEach(function(condicao) {
        const option = document.createElement('option')

        option.value = condicao
        option.textContent = condicao

        selectCategoria.appendChild(option)
    })

    selectCategoria.value = condicaoAnterior
}

function renderizarProdutos() {
    lista.innerHTML = ''

    if (produtos.length === 0) {
        mostrarMensagem('Nenhum produto cadastrado')
        return
    }

    let textoBusca = ''
    let condicaoEscolhida = 'todos'

    if (inputPesquisa) {
        textoBusca = inputPesquisa.value.toLowerCase().trim()
    }

    if (selectCategoria) {
        condicaoEscolhida = selectCategoria.value
    }

    const filtrados = produtos.filter(function(produto) {
        const nome = produto.nome.toLowerCase()
        const marca = produto.marca.toLowerCase()

        const bateTexto = nome.includes(textoBusca) || marca.includes(textoBusca)

        const bateCondicao = condicaoEscolhida === 'todos' ||
            produto.condicao === condicaoEscolhida

        return bateTexto && bateCondicao
    })

    if (filtrados.length === 0) {
        mostrarMensagem('Nenhum produto encontrado')
        return
    }

    mensagemVazia.style.display = 'none'

    filtrados.sort(function(a, b) {
        if (Number(a.destaque) > Number(b.destaque)) {
            return -1
        }

        if (Number(a.destaque) < Number(b.destaque)) {
            return 1
        }

        return 0
    })

    filtrados.forEach(function(produto) {
        const card = criarCard(produto)
        lista.appendChild(card)
    })
}

async function carregarProdutos() {
    try {
        const resposta = await fetch(API_URL + '/listar')

        if (!resposta.ok) {
            mostrarMensagem('Erro ao carregar produtos')
            return
        }

        produtos = await resposta.json()

        carregarCategorias()
        renderizarProdutos()

    } catch (erro) {
        console.log('Erro ao carregar produtos:', erro)

        mostrarMensagem('Não foi possível carregar o catálogo. Verifique se a API está rodando.')
    }
}

if (inputPesquisa) {
    inputPesquisa.addEventListener('input', function() {
        renderizarProdutos()
    })
}

if (selectCategoria) {
    selectCategoria.addEventListener('change', function() {
        renderizarProdutos()
    })
}

carregarProdutos()
