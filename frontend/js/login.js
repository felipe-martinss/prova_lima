const API_URL = "http://localhost:3000"

const inputSenha = document.getElementById('senha')
const botaoMostrar = document.getElementById('mostrar-senha')
const FormData = document.getElementById('formData')

let id;
let auth;

let senhaVisivel = false;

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