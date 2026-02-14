import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-livros',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './livros.component.html',
  styleUrls: ['./livros.component.scss']
})
export class LivrosComponent implements OnInit {

  api = (window as any).api;

  livros: any[] = [];

  filtros = {
    nome: '',
    autor: '',
    editora: '',
    tombo: '',
    emprestado: ''
  };

  modalAberto = false;
  modalExcluir = false;
  editando = false;

  livroSelecionado: any = null;

  form = {
    nome: '',
    autor: '',
    editora: '',
    tombo: ''
  };

  ngOnInit() {
    if ((window as any).api) {
      console.info('Rodando dentro do Electron - usando API real');
      this.api = (window as any).api;
    } else {
      console.info('Rodando no navegador - usando mock da API');
      this.api = {
        livros: {
          buscar: async () => [],
          criar: async () => null,
          atualizar: async () => null,
          deletar: async () => null
        },
        emprestimos: {
          listar: async () => [],
          criar: async () => null,
          devolver: async () => null
        }
      };
    }

    this.buscarLivros();
  }


  async buscarLivros() {
    const filtrosFormatados: any = { ...this.filtros };
    if (filtrosFormatados.emprestado !== '') filtrosFormatados.emprestado = Number(filtrosFormatados.emprestado);
    else delete filtrosFormatados.emprestado;

    try {
      // await aqui para resolver a Promise antes de atribuir
      this.livros = await this.api.livros.buscar(filtrosFormatados);
    } catch (err) {
      console.error('Erro ao buscar livros', err);
      this.livros = [];
    }
  }


  limparFiltros() {
    this.filtros = {
      nome: '',
      autor: '',
      editora: '',
      tombo: '',
      emprestado: ''
    };
    this.buscarLivros();
  }

  abrirCriar() {
    this.editando = false;
    this.form = { nome: '', autor: '', editora: '', tombo: '' };
    this.modalAberto = true;
  }

  abrirEditar(livro: any) {
    this.editando = true;
    this.livroSelecionado = livro;
    this.form = { ...livro };
    this.modalAberto = true;
  }

  salvar() {
    if (this.editando) {
      this.api.livros.atualizar(this.livroSelecionado.id, this.form);
    } else {
      this.api.livros.criar(this.form);
    }

    this.modalAberto = false;
    this.buscarLivros();
  }

  abrirExcluir(livro: any) {
    this.livroSelecionado = livro;
    this.modalExcluir = true;
  }

  confirmarExcluir() {
    this.api.livros.deletar(this.livroSelecionado.id);
    this.modalExcluir = false;
    this.buscarLivros();
  }

}
