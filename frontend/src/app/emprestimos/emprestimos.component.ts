import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-emprestimos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './emprestimos.component.html',
  styleUrls: ['./emprestimos.component.scss']
})
export class EmprestimosComponent implements OnInit {

  api = (window as any).api;
  emprestimos: any[] = [];
  emprestimosFiltrados: any[] = [];
  livrosDisponiveis: any[] = [];
  filtros = { nome_professora: '', autor: '', editora: '', tombo: '', devolvido: '' };

  modalAberto = false;
  modalDevolver = false;
  emprestimoSelecionado: any = null;

  form: any = { nome_professora: '', data_pegou: '', data_entrega: '' };
  selecionado: any = null;

  ngOnInit() {
    if ((window as any).api) {
      this.api = (window as any).api;
    } else {
      this.api = {
        livros: { buscar: async () => [], criar: async () => null },
        emprestimos: { listar: async () => [], criar: async () => null, devolver: async () => null }
      };
    }
    this.buscarEmprestimos();
  }

  async buscarEmprestimos() {
    this.emprestimos = await this.api.emprestimos.listar({});
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    this.emprestimosFiltrados = this.emprestimos.filter(e => {
      const nomeProfOk = e.nome_professora.toLowerCase().includes(this.filtros.nome_professora.toLowerCase());
      const autorOk = e.autor.toLowerCase().includes(this.filtros.autor.toLowerCase());
      const editoraOk = e.editora.toLowerCase().includes(this.filtros.editora.toLowerCase());
      const tomboOk = e.tombo.toString().includes(this.filtros.tombo);
      const devolvidoOk = this.filtros.devolvido === '' || String(e.devolvido) === this.filtros.devolvido;
      return nomeProfOk && autorOk && editoraOk && tomboOk && devolvidoOk;
    });
  }

  limparFiltros() {
    this.filtros = { nome_professora: '', autor: '', editora: '', tombo: '', devolvido: '' };
    this.aplicarFiltros();
  }

  abrirCriar() {
    this.modalAberto = true;
    this.form = { nome_professora: '', data_pegou: '', data_entrega: '' };
    this.selecionado = null;
    this.buscarLivrosDisponiveis();
  }

  async buscarLivrosDisponiveis() {
    const todos = await this.api.livros.buscar({});
    this.livrosDisponiveis = todos.filter(l => l.emprestado === 0);
  }

  selecionarLivro(livro: any) {
    this.selecionado = livro;
  }

  async salvar() {
    if (!this.selecionado) return;
    await this.api.emprestimos.criar({
      nome_professora: this.form.nome_professora,
      tombo: this.selecionado.tombo,
      data_pegou: this.form.data_pegou,
      data_entrega: this.form.data_entrega
    });
    this.modalAberto = false;
    this.buscarEmprestimos();
  }

  abrirDevolver(e: any) {
    this.emprestimoSelecionado = e;
    this.modalDevolver = true;
  }

  async confirmarDevolver() {
    await this.api.emprestimos.devolver(this.emprestimoSelecionado.tombo);
    this.modalDevolver = false;
    this.buscarEmprestimos();
  }

  formatarData(data: string) {
    if (!data) return '';
    const d = new Date(data);
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }

  estaAtrasado(e: any) {
    if (!e.data_entrega) return false;
    const hoje = new Date();
    const entrega = new Date(e.data_entrega);
    return !e.devolvido && entrega < hoje;
  }
}
