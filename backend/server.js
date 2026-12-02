const express = require("express")
const cors = require("cors")
const db = require('./db')

const { login, listar, criar } = require('./usuario');

// Listar Jogos
const mostrarJogos = (req, res) => {
    const sql = "SELECT * from produtos"

    db.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).send("Erro ao consultar o BD")
        }
        res.send(resultados)
    })
}

// Cadastrar Jogo
const novoJogo = (req, res) => {
    const { nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque } = req.body

    if (nome && categoria && descricao && marca && preco && quantidade && imagem_url && data_lancamento && condicao && destaque) {
        const sql = "INSERT INTO produtos (nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        const valores = [nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque]

        db.query(sql, valores, (erro, resultado) => {
            if (erro) {
                console.error("Erro no INSERT:", erro.sqlMessage)
                return res.status(500).send(erro.sqlMessage)
            }
            res.send("Jogo cadastrado com sucesso")
        })
    } else {
        res.status(400).send("Erro: Preencha todos os campos")
    }
}

const atualizarJogo = (req, res) => {
    const { id } = req.params
    const { nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque } = req.body

    if (nome && categoria && descricao && marca && preco && quantidade && imagem_url && data_lancamento && condicao && destaque) {
        const sql = "UPDATE produtos SET nome = ?, categoria = ?, descricao = ?,  marca = ?, preco = ?, quantidade = ?, imagem_url = ?, data_lancamento = ?, condicao = ?, destaque = ? WHERE id = ?"
        const valores = [nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque, id]

        db.query(sql, valores, (erro, resultado) => {
            if (erro) {
                return res.status(500).send("Erro ao atualizar jogo")
            }
            res.send("Jogo atualizado com sucesso")
        })
    } else {
        res.status(400).send("Erro: Preencha todos os campos")
    }
}

const deletarJogo = (req, res) => {
    const { id } = req.params
    const sql = "DELETE FROM produtos WHERE id = ?"

    db.query(sql, [id], (erro, resultado) => {
        if (erro) {
            return res.status(500).send("Erro ao deletar jogo")
        }
        res.send("Jogo deletado com sucesso")
    })
}

// Middlewares
const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const porta = 3000

// Rotas de Produtos
app.get("/listar", mostrarJogos)
app.post("/cadastrar", novoJogo)
app.put("/atualizar/:id", atualizarJogo)
app.delete("/deletar/:id", deletarJogo)

// Rotas de Usuários / Login
app.post("/login", login)
app.get("/usuarios", listar)
app.post("/usuarios", criar)

app.listen(porta, () => {
    console.log(`Servidor rodando na porta ${porta}`)
})