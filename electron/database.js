const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const dbPath = path.join(app.getPath('userData'), 'biblioteca.json');

function initDB() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(
      dbPath,
      JSON.stringify(
        {
          livros: [],
          emprestimos: [],
          counters: {
            livroId: 1,
            emprestimoId: 1
          }
        },
        null,
        2
      )
    );
  }
}

function readDB() {
  initDB();
  return JSON.parse(fs.readFileSync(dbPath));
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// -------------------- LIVROS --------------------
function criarLivro(data) {
  const db = readDB();

  if (db.livros.some(l => l.tombo === data.tombo)) {
    throw new Error('Tombo já cadastrado');
  }

  const novoLivro = {
    id: db.counters.livroId++,
    nome: data.nome,
    autor: data.autor,
    editora: data.editora,
    tombo: data.tombo,
    emprestado: 0,
    created_at: new Date().toISOString()
  };

  db.livros.push(novoLivro);
  writeDB(db);

  return novoLivro;
}

function atualizarLivro(id, data) {
  const db = readDB();
  const livro = db.livros.find(l => l.id === Number(id));
  if (!livro) return null;

  livro.nome = data.nome;
  livro.autor = data.autor;
  livro.editora = data.editora;
  livro.tombo = data.tombo;

  writeDB(db);
  return livro;
}

function deletarLivro(id) {
  const db = readDB();
  db.livros = db.livros.filter(l => l.id !== Number(id));
  db.emprestimos = db.emprestimos.filter(e => e.livro_id !== Number(id));
  writeDB(db);
  return true;
}

function listarLivros() {
  const db = readDB();
  return db.livros.sort((a, b) => a.nome.localeCompare(b.nome));
}

function buscarLivros(filtros = {}) {
  let livros = listarLivros();

  if (filtros.nome)
    livros = livros.filter(l => l.nome.toLowerCase().includes(filtros.nome.toLowerCase()));
  if (filtros.autor)
    livros = livros.filter(l => l.autor.toLowerCase().includes(filtros.autor.toLowerCase()));
  if (filtros.editora)
    livros = livros.filter(l => l.editora.toLowerCase().includes(filtros.editora.toLowerCase()));
  if (filtros.tombo)
    livros = livros.filter(l => l.tombo.toLowerCase().includes(filtros.tombo.toLowerCase()));
  if (typeof filtros.emprestado === 'number')
    livros = livros.filter(l => l.emprestado === filtros.emprestado);

  return livros;
}

// -------------------- EMPRÉSTIMOS --------------------
function emprestarLivro(data) {
  const db = readDB();
  const livro = db.livros.find(l => l.tombo === data.tombo);

  if (!livro) throw new Error('Livro não encontrado');
  if (livro.emprestado === 1) throw new Error('Livro já emprestado');

  const novoEmprestimo = {
    id: db.counters.emprestimoId++,
    livro_id: livro.id,
    nome_professora: data.nome_professora,
    data_pegou: data.data_pegou,
    data_entrega: data.data_entrega,
    devolvido: 0,
    created_at: new Date().toISOString()
  };

  livro.emprestado = 1;

  db.emprestimos.push(novoEmprestimo);
  writeDB(db);

  return novoEmprestimo;
}

function devolverLivro(tombo) {
  const db = readDB();
  const livro = db.livros.find(l => l.tombo === tombo);
  if (!livro) throw new Error('Livro não encontrado');

  livro.emprestado = 0;

  const emprestimo = db.emprestimos.find(e => e.livro_id === livro.id && e.devolvido === 0);
  if (emprestimo) {
    emprestimo.devolvido = 1;
  }

  writeDB(db);
  return true;
}

function listarEmprestimos() {
  const db = readDB();

  return db.emprestimos
    .map(e => {
      const livro = db.livros.find(l => l.id === e.livro_id);
      return {
        ...e,
        nome: livro?.nome,
        autor: livro?.autor,
        editora: livro?.editora,
        tombo: livro?.tombo
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function buscarEmprestimos(filtros = {}) {
  let emprestimos = listarEmprestimos();

  if (filtros.nome_professora)
    emprestimos = emprestimos.filter(e =>
      e.nome_professora.toLowerCase().includes(filtros.nome_professora.toLowerCase())
    );
  if (filtros.autor)
    emprestimos = emprestimos.filter(e =>
      e.autor?.toLowerCase().includes(filtros.autor.toLowerCase())
    );
  if (filtros.editora)
    emprestimos = emprestimos.filter(e =>
      e.editora?.toLowerCase().includes(filtros.editora.toLowerCase())
    );
  if (filtros.tombo)
    emprestimos = emprestimos.filter(e =>
      e.tombo?.toLowerCase().includes(filtros.tombo.toLowerCase())
    );
  if (typeof filtros.devolvido === 'number')
    emprestimos = emprestimos.filter(e => e.devolvido === filtros.devolvido);

  return emprestimos;
}

module.exports = {
  criarLivro,
  atualizarLivro,
  deletarLivro,
  listarLivros,
  buscarLivros,
  emprestarLivro,
  devolverLivro,
  listarEmprestimos,
  buscarEmprestimos
};
