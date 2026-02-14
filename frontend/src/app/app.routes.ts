import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LivrosComponent } from './livros/livros.component';
import { EmprestimosComponent } from './emprestimos/emprestimos.component';

export const appRoutes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'livros', component: LivrosComponent },
  { path: 'emprestimos', component: EmprestimosComponent },
  { path: '**', redirectTo: '' } // fallback
];
