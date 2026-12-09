# GeekStore - Wabbajack Bazaar

Projeto final da unidade curricular de Linguagem de Marcação (LIMA), curso Técnico em Desenvolvimento de Sistemas.

É um site de uma loja de jogos chamada Wabbajack Bazaar. O catálogo vem de uma API em Node.js e os dados ficam salvos em um banco MySQL. Tem também um painel administrativo para cadastrar, listar, editar, excluir e pesquisar produtos.

Feito por: Guilherme Barichello, Felipe Martins e Bruno Vascon

## Tecnologias

- HTML, CSS e JavaScript
- Node.js com Express, Cors e MySQL2
- MySQL/MariaDB (XAMPP)

## Páginas

- **index.html**: página inicial com o catálogo de produtos em cards, pesquisa e filtro por categoria
- **admin.html**: painel administrativo com a tabela de produtos e o formulário de cadastro e edição em modal
- **contato.html**: página de contato
- **login.html**: login (só o administrador acessa o painel)

## Estrutura

```text
frontend/   páginas, css, js e imagens
backend/    server.js, db.js, usuario.js e schema.sql
```

## Banco de dados

Banco `db_geekstore`, com as tabelas `produtos` e `usuarios`. O arquivo `backend/schema.sql` cria tudo e já insere 5 produtos.

Na tabela `produtos`, o campo `condicao` pode ser Físico, Virtual ou Físico e Virtual. Usamos isso no lugar de novo/usado porque não faz sentido para jogos digitais.

## Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| GET | /listar | Lista os produtos |
| POST | /cadastrar | Cadastra um produto |
| PUT | /atualizar/:id | Atualiza um produto |
| DELETE | /deletar/:id | Exclui um produto |
| POST | /login | Faz o login |

## Como executar

1. Baixe o projeto:
   ```bash
   git clone <url-do-repositorio>
   ```
2. Abra o XAMPP e inicie o MySQL.
3. No phpMyAdmin (`http://localhost/phpmyadmin`), importe o arquivo `backend/schema.sql`.
4. Abra um terminal na pasta `backend` e rode:
   ```bash
   npm install
   npm start
   ```
   Deve aparecer "Conectado ao BD com sucesso!" e a mensagem de que o servidor está rodando na porta 3000.
5. Abra o `frontend/login.html` com o Live Server.

Se o seu MySQL tiver senha, altere no arquivo `backend/db.js`.

## Login para teste

| Tipo | E-mail | Senha |
|---|---|---|
| Administrador | admin@email.com | admin123 |
| Cliente | joao@email.com | senha123 |

## Identidade visual

- Tema: fantasia/RPG, com um bobo da corte como mascote
- Cores: fundo escuro `#0b0612`, roxo `#7b2fbe`, dourado `#f0c24b` e turquesa `#2fc4b2`
- Fonte: Arial
- Público: jogadores de games físicos e digitais

## Wireframe
![wireframe](wabbajack.drawio.png)