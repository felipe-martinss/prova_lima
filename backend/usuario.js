const db = require('./db');

const login = (req, res) => {
    if (!req.body) {
        return res.status(400).json({ erro: 'Informe email e senha no corpo da requisição' });
    }
    const { email, senha } = req.body;
    
    if (!email || !senha) {
        return res.status(400).json({ erro: 'Informe email e senha' });
    }

    // Consulta que exige que o e-mail E a senha batam exatamente com o banco
    const sql = `
        SELECT id, nome, email, administrador
        FROM usuarios
        WHERE email = ? AND senha = ?
    `;
    
    db.query(sql, [email, senha], (erro, results) => {
        if (erro) {
            console.error('Erro no login:', erro);
            return res.status(500).json({ erro: 'Erro ao realizar login' });
        }

        // Se o array de resultados estiver vazio, significa que o e-mail ou a senha estão incorretos
        if (results.length === 0) {
            return res.status(401).json({ erro: 'Acesso negado, e-mail ou senha inválidos' });
        }

        const usuarioEncontrado = results[0];

        // Retorna sucesso apenas se encontrou o usuário
        return res.json({
            mensagem: 'Login realizado com sucesso',
            id: usuarioEncontrado.id,
            auth: usuarioEncontrado.administrador
        });
    });
};
const listar = (req, res) => {
  db.query('SELECT * FROM usuarios', (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
};

const buscarPorId = (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM usuarios WHERE id = ?', [id], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (rows.length === 0) return res.status(404).json({ erro: 'Registro não encontrado' });
    res.json(rows[0]);
  });
};

const criar = (req, res) => {
  const { nome, email, senha, administrador } = req.body;
  db.query(
    'INSERT INTO usuarios (nome, email, senha, administrador) VALUES (?, ?, ?, ?)',
    [nome, email, senha, administrador || false],
    (err, result) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.status(201).json({ id: result.insertId, ...req.body });
    }
  );
};

const atualizar = (req, res) => {
  const { id } = req.params;
  const { nome, email, senha, administrador } = req.body;
  db.query(
    'UPDATE usuarios SET nome = ?, email = ?, senha = ?, administrador = ? WHERE id = ?',
    [nome, email, senha, administrador, id],
    (err) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.json({ mensagem: 'Atualizado com sucesso' });
    }
  );
};

const deletar = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM usuarios WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json({ mensagem: 'Removido com sucesso' });
  });
};

module.exports = { login, listar, buscarPorId, criar, atualizar, deletar };