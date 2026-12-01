DROP DATABASE IF EXISTS db_geekstore;
CREATE DATABASE db_geekstore;
USE db_geekstore;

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
    condicao VARCHAR(10) NOT NULL,
    destaque BOOLEAN DEFAULT FALSE,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO produtos (nome, categoria, descricao, marca, preco, quantidade, imagem_url, data_lancamento, condicao, destaque) VALUES
('The Legend of Zelda: Ocarina of Time Remake', 'Jogos', 'Versão totalmente refeitada do clássico RPG de aventura da Nintendo com gráficos modernos e nova trilha sonora.', 'Nintendo', 299.90, 50, '', '2026-05-15', 'Novo', TRUE),
('Grand Theft Auto VI', 'Jogos', 'O aguardado jogo de mundo aberto ambientado em Vice City com gráficos hiper-realistas e história imersiva.', 'Rockstar Games', 349.90, 100, '', '2025-11-20', 'Novo', TRUE),
('Baldurs Gate 3', 'Jogos', 'Aclamado RPG de turnos baseado em Dungeons & Dragons com escolhas profundas e narrativa rica.', 'Larian Studios', 199.90, 30, '', '2023-08-03', 'Novo', TRUE);