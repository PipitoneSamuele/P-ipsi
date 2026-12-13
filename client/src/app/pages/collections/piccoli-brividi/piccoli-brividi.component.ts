
import { Component, OnInit } from '@angular/core';
import { Book, BooksService, BookStatus } from '../../../core/services/books.service';

import { BackButtonComponent } from '../../../shared/back-button/back-button.component';

type StatusFilter = 'all' | BookStatus;

@Component({
  selector: 'app-piccoli-brividi',
  standalone: true,
  imports: [BackButtonComponent],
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

  constructor(private booksService: BooksService) {}

  ngOnInit(): void {
    this.loadBooks();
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
}
