import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { Livro } from '../../models/livro';

@Component({
  selector: 'app-livro-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './livro-list.html',
  styleUrl: './livro-list.css'
})
export class LivroListComponent {
  @Input({ required: true }) livros: Livro[] = [];
  @Input({ required: true }) carregando = false;
  @Output() editar = new EventEmitter<Livro>();
  @Output() excluir = new EventEmitter<Livro>();
}