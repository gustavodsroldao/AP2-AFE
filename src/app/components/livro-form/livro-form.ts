import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Livro } from '../../models/livro';

@Component({
  selector: 'app-livro-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './livro-form.html',
  styleUrl: './livro-form.css'
})
export class LivroFormComponent implements OnChanges {
  @Input() livroSelecionado: Livro | null = null;
  @Output() salvar = new EventEmitter<Livro>();
  @Output() cancelar = new EventEmitter<void>();

  private readonly formBuilder = inject(FormBuilder);

  protected readonly livroForm = this.formBuilder.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    autor: ['', [Validators.required, Validators.minLength(3)]],
    categoria: ['', [Validators.required, Validators.minLength(3)]],
    anoPublicacao: [new Date().getFullYear(), [Validators.required, Validators.min(1000)]],
    disponivel: [true],
    paginas: [100, [Validators.required, Validators.min(1)]]
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['livroSelecionado']) {
      this.preencherFormulario();
    }
  }

  protected enviar(): void {
    if (this.livroForm.invalid) {
      this.livroForm.markAllAsTouched();
      return;
    }

    const valor = this.livroForm.getRawValue();
    const livro: Livro = {
      id: this.livroSelecionado?.id,
      titulo: valor.titulo!.trim(),
      autor: valor.autor!.trim(),
      categoria: valor.categoria!.trim(),
      anoPublicacao: Number(valor.anoPublicacao),
      disponivel: Boolean(valor.disponivel),
      paginas: Number(valor.paginas)
    };

    this.salvar.emit(livro);

    if (!this.livroSelecionado) {
      this.livroForm.reset({
        titulo: '',
        autor: '',
        categoria: '',
        anoPublicacao: new Date().getFullYear(),
        disponivel: true,
        paginas: 100
      });
    }
  }

  protected limparEdicao(): void {
    this.livroForm.reset({
      titulo: '',
      autor: '',
      categoria: '',
      anoPublicacao: new Date().getFullYear(),
      disponivel: true,
      paginas: 100
    });
    this.cancelar.emit();
  }

  protected campoInvalido(nome: string): boolean {
    const controle = this.livroForm.get(nome);
    return Boolean(controle && controle.invalid && (controle.dirty || controle.touched));
  }

  private preencherFormulario(): void {
    if (this.livroSelecionado) {
      this.livroForm.patchValue({
        titulo: this.livroSelecionado.titulo,
        autor: this.livroSelecionado.autor,
        categoria: this.livroSelecionado.categoria,
        anoPublicacao: this.livroSelecionado.anoPublicacao,
        disponivel: this.livroSelecionado.disponivel,
        paginas: this.livroSelecionado.paginas
      });
      return;
    }

    this.livroForm.reset({
      titulo: '',
      autor: '',
      categoria: '',
      anoPublicacao: new Date().getFullYear(),
      disponivel: true,
      paginas: 100
    });
  }
}