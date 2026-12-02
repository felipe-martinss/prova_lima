const mysql = require('mysql2/promise');

const DB = { host: 'localhost', user: 'root', password: '', database: 'db_geekstore' };
const TABELA = 'produtos';

function calcularPesos(jogos) {
  return jogos.map(j => ({ ...j, peso: 1 / Math.max(Number(j.preco), 0.01) }));
}

function sortear(jogos) {
  const itens = calcularPesos(jogos);
  const total = itens.reduce((s, j) => s + j.peso, 0);
  let r = Math.random() * total;
  for (const j of itens) {
    r -= j.peso;
    if (r <= 0) return { ...j, chance: (j.peso / total) * 100 };
  }
  const ultimo = itens[itens.length - 1];
  return { ...ultimo, chance: (ultimo.peso / total) * 100 };
}

async function animar(jogos, vencedor) {
  const dormir = ms => new Promise(r => setTimeout(r, ms));
  const giros = 25;
  for (let i = 0; i < giros; i++) {
    const aleatorio = jogos[Math.floor(Math.random() * jogos.length)];
    process.stdout.write(`\r🎰 ${aleatorio.nome.padEnd(40)}`);
    await dormir(50 + i * i * 0.8);
  }
  process.stdout.write(`\r🎉 ${vencedor.nome.padEnd(40)}\n`);
}

async function main() {
  const conn = await mysql.createConnection(DB);
  try {
    const [jogos] = await conn.query(`SELECT id, nome, preco FROM ${TABELA} WHERE preco > 0`);
    if (jogos.length === 0) return console.log('Nenhum jogo encontrado.');

    const vencedor = sortear(jogos);
    await animar(jogos, vencedor);
    console.log(`Preço: R$ ${Number(vencedor.preco).toFixed(2)}`);
    console.log(`Chance de sair: ${vencedor.chance.toFixed(2)}%`);
  } finally {
    await conn.end();
  }
}

if (require.main === module) main().catch(console.error);

module.exports = { sortear, calcularPesos };