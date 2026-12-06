DROP DATABASE IF EXISTS db_geekstore;
CREATE DATABASE db_geekstore;
USE db_geekstore;

CREATE TABLE usuarios(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    senha VARCHAR(100) NOT NULL,
    administrador BOOLEAN
);

CREATE TABLE produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    descricao TEXT NOT NULL,
    marca VARCHAR(100) NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    quantidade INT NOT NULL,
    imagem_url TEXT NOT NULL,
    data_lancamento DATE,
    condicao VARCHAR(20) NOT NULL,
    destaque BOOLEAN DEFAULT FALSE,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
 
INSERT INTO usuarios (nome, email, senha, administrador) VALUES
('João Gomes', 'joao@email.com', 'senha123', FALSE),
('Maria Oliveira', 'maria@email.com', 'maria123', FALSE),
('Pedro Santos', 'pedro@email.com', 'pedro123', FALSE),
('Administrador Principal', 'admin@email.com', 'admin123', TRUE),
('Administrador Secundário', 'admin2@email.com', 'admin456', TRUE);


INSERT INTO produtos (nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque) VALUES
('The Legend of Zelda: Ocarina of Time Remake', 'Ação-aventura', 'Versão totalmente refeitada do clássico RPG de aventura da Nintendo com gráficos modernos e nova trilha sonora.', 'Nintendo', 299.90, 50, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRz2c2fN6AAJrji3ao3N5AtpU3CTdF2FjgXhBLxk-0r1YhW6in26Wikg7w&s=10', '2026-05-15', 'Fisico e Virtual', TRUE),
('Grand Theft Auto VI', 'Ação-aventura', 'O aguardado jogo de mundo aberto ambientado em Vice City com gráficos hiper-realistas e história imersiva.', 'Rockstar Games', 349.90, 100, 'https://imgs.search.brave.com/aG4yhiR34uAkeD3HPOQBWgtAulVh2Zp6SzRFTm4fg1I/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/YWRyZW5hbGluZS5j/b20uYnIvd3AtY29u/dGVudC91cGxvYWRz/LzIwMjYvMDYvR1RB/LTYtRGF0YS1QcmUt/VmVuZGEtQ2FwYS0w/MS5qcGc', '2025-11-20', 'Virtual', TRUE),
('Hollow Knight', 'Metroidvania', 'Jogo de ação e aventura em estilo Metroidvania ambientado em Hallownest, com exploração de cenários interconectados, combates desafiadores e uma narrativa misteriosa.', 'Team Cherry', 46.99, 50, 'https://www.europanet.com.br/upload/id_produto/60_____/6001605g.jpg', '2017-02-24', 'Fisico e Virtual', FALSE),
('Hollow Knight: Silksong', 'Metroidvania', 'Continuação de Hollow Knight que acompanha Hornet em uma jornada por um reino desconhecido, com novos inimigos, habilidades, exploração e combates desafiadores.', 'Team Cherry', 89.99, 50, 'https://upload.wikimedia.org/wikipedia/pt/8/86/Hollow_Knight_Silksong_cover.jpeg?utm_source=pt.wikipedia.org&utm_campaign=index&utm_content=thumbnail_unscaled&_=20240410102131', '2025-09-04', 'Virtual', FALSE),
('Bomba Patch 2026', 'Futebol', 'Jogo de futebol modificado baseado em Pro Evolution Soccer, com clubes brasileiros e internacionais, elencos atualizados, uniformes, estádios e narrações personalizadas.', 'Bomba Patch', 49.90, 50, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSc9TswU-kDmRkLAAi3sYZILDwT1_MC1kfs9REGEo9BoNQVDbMLrlawAqN-&s=10', '2026-01-01', 'Fisico', FALSE);
