
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { BooksService } from '../../../core/services/books.service';
import { BackButtonComponent } from '../../../shared/back-button/back-button.component';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { Book, BookStatus, NewBook } from '../../../core/models/book';
import { CollectionItemComponent } from '../../../shared/collection-item/collection-item.component';

type StatusFilter = 'all' | BookStatus;

@Component({
  selector: 'app-piccoli-brividi',
  standalone: true,
  imports: [BackButtonComponent, FormsModule, ModalComponent, CollectionItemComponent],
  templateUrl: './piccoli-brividi.component.html',
  styleUrl: './piccoli-brividi.component.sass'
})
export class PiccoliBrividiComponent implements OnInit {

  selectedSeries = 'Tutte';
  selectedStatus: StatusFilter = 'all';

  series = [
    'Tutte',
    'Serie originale',
    'Super Brividi',
    'Horrorland',
    'Presenta',
    'Altre edizioni'
  ];

  books: Book[] = [];

  isLoading = true;
  errorMessage: string | null = null;

  isAddBookModalOpen = false;
  isSavingBook = false;

  newBook: NewBook = this.createEmptyBook();

  constructor(private booksService: BooksService) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  private createEmptyBook(): NewBook {
    return {
      title: '',
      number: 1,
      series: 'Serie originale',
      color: '#7c3aed',
      imageUrl: ''
    };
  }

  loadBooks(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.booksService.getAllBooks().subscribe({
      next: (books) => {
        this.books = books;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Errore caricamento libri:', error);
        this.errorMessage = 'Impossibile caricare i libri.';
        this.isLoading = false;
      }
    });
  }

  get totalBooks(): number {
    return this.books.length;
  }

  get ownedBooks(): number {
    return this.books.filter(
      book => book.status === 'possessed'
    ).length;
  }

  get missingBooks(): number {
    return this.books.filter(
      book => book.status === 'missing'
    ).length;
  }

  get completionPercentage(): number {
    if (!this.totalBooks) return 0;

    return Math.round(
      (this.ownedBooks / this.totalBooks) * 100
    );
  }

  get filteredBooks(): Book[] {
    return this.books.filter(book => {
      const matchesSeries =
        this.selectedSeries === 'Tutte' ||
        book.series === this.selectedSeries;

      const matchesStatus =
        this.selectedStatus === 'all' ||
        book.status === this.selectedStatus;

      return matchesSeries && matchesStatus;
    });
  }

  selectSeries(series: string): void {
    this.selectedSeries = series;
  }

  selectStatus(status: StatusFilter): void {
    this.selectedStatus = status;
  }

  toggleStatus(book: Book): void {
    const newStatus: BookStatus =
      book.status === 'possessed' ? 'missing' : 'possessed';

    this.booksService.updateBookStatus(book.id, newStatus).subscribe({
      next: (updatedBook) => {
        book.status = updatedBook.status;
        this.errorMessage = null;
      },
      error: (error) => {
        console.error('Errore aggiornamento stato libro:', error);
        this.errorMessage = 'Impossibile aggiornare il libro. Riprova.';
      }
    });
  }

  openAddBookModal(): void {
    this.newBook = this.createEmptyBook();
    this.errorMessage = null;
    this.isAddBookModalOpen = true;
  }

  closeAddBookModal(): void {
    if (this.isSavingBook) return;

    this.isAddBookModalOpen = false;
    this.newBook = this.createEmptyBook();
  }

  createBook(): void {
    if (this.isSavingBook) return;

    const title = this.newBook.title.trim();
    const series = this.newBook.series.trim();
    const color = this.newBook.color.trim();
    const imageUrl = this.newBook.imageUrl?.trim();

    if (!title || !series || !color) {
      this.errorMessage = 'Compila tutti i campi obbligatori.';
      return;
    }

    if (!Number.isFinite(this.newBook.number) || this.newBook.number <= 0) {
      this.errorMessage = 'Inserisci un numero valido.';
      return;
    }

    if (imageUrl) {
      try {
        const parsedUrl = new URL(imageUrl);

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          throw new Error('URL non valido');
        }
      } catch {
        this.errorMessage = 'Inserisci un URL immagine valido (http o https).';
        return;
      }
    }

    const bookToCreate: NewBook = {
      title,
      number: this.newBook.number,
      series,
      color,
      imageUrl
    };

    this.isSavingBook = true;
    this.errorMessage = null;

    this.booksService.addBook(bookToCreate).subscribe({
      next: (createdBook) => {
        this.books.push(createdBook);
        this.isSavingBook = false;
        this.isAddBookModalOpen = false;
        this.newBook = this.createEmptyBook();
        this.errorMessage = null;
      },
      error: (error) => {
        console.error('Errore aggiunta libro:', error);
        this.errorMessage = 'Impossibile aggiungere il libro. Riprova.';
        this.isSavingBook = false;
      }
    });
  }

  removeBook(book: Book): void {

    this.booksService.deleteBook(book.id).subscribe({
      next: () => {
        this.books = this.books.filter(item => item.id !== book.id);
        this.errorMessage = null;
      },
      error: (error) => {
        console.error('Errore eliminazione libro:', error);
        this.errorMessage = 'Impossibile eliminare il libro. Riprova.';
      }
    });
  }
}
