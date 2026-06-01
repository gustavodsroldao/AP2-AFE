import { Component, OnInit, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { Livro } from './models/livro';
import { LivroService } from './services/livro.service';
import { NavbarComponent } from './components/navbar/navbar';
import { LivroFormComponent } from './components/livro-form/livro-form';
import { LivroListComponent } from './components/livro-list/livro-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, LivroFormComponent, LivroListComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly livros = signal<Livro[]>([]);
  protected readonly carregando = signal(true);
  protected readonly mensagem = signal('');
  protected readonly erro = signal('');
  protected readonly livroSelecionado = signal<Livro | null>(null);
  private readonly livroService = inject(LivroService);

  ngOnInit(): void {
    this.carregarLivros();
  }

  protected carregarLivros(): void {
    this.carregando.set(true);
    this.erro.set('');

    this.livroService
      .listar()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (livros) => this.livros.set(livros),
        error: () => this.erro.set('Não foi possível carregar os livros. Verifique se o JSON Server está ativo.')
      });
  }

  protected salvarLivro(livro: Livro): void {
    this.erro.set('');
    this.mensagem.set('');

    const operacao = livro.id
      ? this.livroService.atualizar(livro.id, livro)
      : this.livroService.criar(livro);

    operacao.subscribe({
      next: () => {
        this.mensagem.set(livro.id ? 'Livro atualizado com sucesso.' : 'Livro cadastrado com sucesso.');
        this.livroSelecionado.set(null);
        this.carregarLivros();
      },
      error: () => this.erro.set('Não foi possível salvar o livro.')
    });
  }

  protected editarLivro(livro: Livro): void {
    this.mensagem.set('');
    this.livroSelecionado.set({ ...livro });
  }

  protected excluirLivro(livro: Livro): void {
    const confirmado = confirm(`Deseja excluir o livro \"${livro.titulo}\"?`);

    if (!confirmado || livro.id === undefined || livro.id === null) {
      return;
    }

    this.erro.set('');
    this.livroService.excluir(livro.id).subscribe({
      next: () => {
        this.mensagem.set('Livro excluído com sucesso.');
        if (this.livroSelecionado()?.id === livro.id) {
          this.livroSelecionado.set(null);
        }
        this.carregarLivros();
      },
      error: () => this.erro.set('Não foi possível excluir o livro.')
    });
  }

  protected cancelarEdicao(): void {
    this.livroSelecionado.set(null);
  }
}
