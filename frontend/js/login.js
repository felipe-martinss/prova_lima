
const API_URL = 'http://localhost:3000';

const inputSenha = document.getElementById('senha');
const botaoMostrar = document.getElementById('mostrar-senha');
const formulario = document.getElementById('formData');

let senhaVisivel = false;

// Mostrar ou ocultar senha
function alternarSenha() {
    senhaVisivel = !senhaVisivel;

    if (senhaVisivel) {
        inputSenha.type = 'text';
        botaoMostrar.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        inputSenha.type = 'password';
        botaoMostrar.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
}

if (botaoMostrar) {
    botaoMostrar.addEventListener('click', alternarSenha);
}

if (formulario) {
    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const loginUsuario = {
            email: document.getElementById('usuario').value.trim(),
            senha: inputSenha.value
        };

        try {
            const resposta = await fetch(API_URL + '/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginUsuario)
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                alert(dados.erro || 'E-mail ou senha incorretos.');
                return;
            }

            sessionStorage.setItem('id', dados.id);
            sessionStorage.setItem('auth', dados.auth);

            window.location.href = '../frontend/index.html';

        } catch (erro) {
            console.error('Erro na requisição:', erro);
            alert('Erro de conexão com o servidor.');
        }
    });
}
