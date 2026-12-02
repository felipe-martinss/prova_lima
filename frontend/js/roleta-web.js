(function () {
    const API = 'http://localhost:3000';

    const btnGirar = document.querySelector('#btnGirar');
    const modalSorteio = document.querySelector('#modalSorteio');
    const resultadoSorteio = document.querySelector('#resultadoSorteio');
    const btnFecharSorteio = document.querySelector('#btnFecharSorteio');
    const btnGirarNovamente = document.querySelector('#btnGirarNovamente');

    let jogos = [];
    let girando = false;

    function calcularPesos(lista) {
        return lista.map(j => ({ ...j, peso: 1 / Math.max(Number(j.preco), 0.01) }));
    }

    function sortear(lista) {
        const itens = calcularPesos(lista);
        const total = itens.reduce((s, j) => s + j.peso, 0);
        let r = Math.random() * total;
        for (const j of itens) {
            r -= j.peso;
            if (r <= 0) return { ...j, chance: (j.peso / total) * 100 };
        }
        const ultimo = itens[itens.length - 1];
        return { ...ultimo, chance: (ultimo.peso / total) * 100 };
    }

    function dormir(ms) {
        return new Promise(resolver => setTimeout(resolver, ms));
    }

    function formatarPreco(valor) {
        return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function mostrarTexto(texto) {
        const p = document.createElement('p');
        p.textContent = texto;
        resultadoSorteio.replaceChildren(p);
    }

    function criarCardResultado(jogo) {
        const card = document.createElement('article');
        card.className = 'card-jogo';

        const capa = document.createElement('div');
        capa.className = 'capa';
        const imagem = document.createElement('img');
        imagem.src = jogo.imagem_url;
        imagem.alt = jogo.nome;
        imagem.addEventListener('error', () => {
            imagem.remove();
            capa.textContent = 'Sem imagem';
        });
        capa.appendChild(imagem);

        const info = document.createElement('div');
        info.className = 'info-jogo';

        const titulo = document.createElement('h3');
        titulo.textContent = jogo.nome;

        const chance = document.createElement('p');
        chance.textContent = `Chance de sair: ${jogo.chance.toFixed(2)}%`;

        const preco = document.createElement('strong');
        preco.className = 'preco';
        preco.textContent = formatarPreco(jogo.preco);

        info.append(titulo, chance, preco);
        card.append(capa, info);
        return card;
    }

    function travarBotoes(travar) {
        btnGirar.disabled = travar;
        btnGirarNovamente.disabled = travar;
        btnFecharSorteio.disabled = travar;
    }

    async function carregarJogos() {
        const resposta = await fetch(`${API}/listar`);
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
        jogos = await resposta.json();
    }

    async function animar(lista, vencedor) {
        const giros = 25;
        for (let i = 0; i < giros; i++) {
            const aleatorio = lista[Math.floor(Math.random() * lista.length)];
            mostrarTexto(`🎰 ${aleatorio.nome}`);
            await dormir(50 + i * i * 0.8);
        }
        resultadoSorteio.replaceChildren(criarCardResultado(vencedor));
    }

    async function girar() {
        if (girando) return;

        if (!modalSorteio.open) modalSorteio.showModal();
        girando = true;
        travarBotoes(true);

        try {
            await carregarJogos();
            const candidatos = jogos.filter(j => Number(j.quantidade) > 0 && Number(j.preco) > 0);

            if (candidatos.length === 0) {
                mostrarTexto('Nenhum jogo disponível para sortear.');
            } else {
                await animar(candidatos, sortear(candidatos));
            }
        } catch (erro) {
            console.error(erro);
            mostrarTexto('Não foi possível sortear. Verifique se a API está rodando.');
        }

        girando = false;
        travarBotoes(false);
    }

    btnGirar.addEventListener('click', girar);
    btnGirarNovamente.addEventListener('click', girar);
    btnFecharSorteio.addEventListener('click', () => modalSorteio.close());
    modalSorteio.addEventListener('cancel', evento => {
        if (girando) evento.preventDefault();
    });
})();