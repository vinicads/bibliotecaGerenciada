import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {

  api = (window as any).api;
  totalLivros = 0;
  emprestados = 0;
  devolvidos = 0;
  atrasados = 0;
  emprestimos: any[] = [];
  livros: any[] = [];

  @ViewChild('dashboardChart') chartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | null = null;

  ngOnInit() {
    this.carregarDados();
  }

  async carregarDados() {
    this.livros = await this.api.livros.buscar({});
    this.emprestimos = await this.api.emprestimos.listar();

    this.totalLivros = this.livros.length;
    this.emprestados = this.emprestimos.filter(e => !e.devolvido).length;
    this.devolvidos = this.emprestimos.filter(e => e.devolvido).length;
    this.atrasados = this.emprestimos.filter(e => !e.devolvido && new Date(e.data_entrega) < new Date()).length;

    this.montarGrafico();
  }

  montarGrafico() {
    if (this.chart) {
      this.chart.destroy();
    }

    const data = {
      labels: ['Livros Cadastrados', 'Emprestados', 'Devolvidos', 'Atrasados'],
      datasets: [{
        label: 'Resumo Biblioteca',
        data: [this.totalLivros, this.emprestados, this.devolvidos, this.atrasados],
        backgroundColor: ['#3b82f6','#16a34a','#facc15','#ef4444'],
        borderRadius: 6
      }]
    };

    const config: ChartConfiguration = {
      type: 'bar',
      data: data,
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    };

    this.chart = new Chart(this.chartRef.nativeElement, config);
  }
}
