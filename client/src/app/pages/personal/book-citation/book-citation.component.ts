
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BookQuote, ReadBook } from '../../../core/models/book-citation';
import { BookCitationService } from '../../../core/services/book-citation.service';
import { ModalComponent } from '../../../shared/modal/modal.component';


@Component({
  selector: 'app-book-citation',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './book-citation.component.html',
  styleUrl: './book-citation.component.sass'
})
export class BookCitationComponent implements OnInit {

  searchTerm = '';
  categoryFilter = '';

  selectedBook: ReadBook | null = null;

  showBookForm = false;
  editingBookId: string | null = null;

  showQuoteForm = false;
  editingQuoteId: string | null = null;

  loading = false;
  errorMessage = '';

  availableCategories = [
    'Narrativa',
    'Romanzi',
    'Fantasy',
    'Gialli e thriller',
    'Fantascienza',
    'Filosofia',
    'Crescita personale',
    'Storia',
    'Saggi',
    'Biografie',
    'Altro'
  ];

  books: ReadBook[] = [];

  newBook: ReadBook = this.getEmptyBook();

  newQuote: BookQuote = this.getEmptyQuote();

  constructor(
    private bookCitationService: BookCitationService
  ) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  get filteredBooks(): ReadBook[] {
    const search = this.searchTerm.toLowerCase().trim();

    return this.books.filter(book => {
      const matchesSearch =
        book.title.toLowerCase().includes(search) ||
        book.author.toLowerCase().includes(search);

      const matchesCategory =
        !this.categoryFilter ||
        book.category === this.categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }

  loadBooks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bookCitationService.getAllBooks().subscribe({
      next: books => {
        this.books = books;
        this.loading = false;

        if (this.selectedBook) {
          this.selectedBook =
            books.find(book => book.id === this.selectedBook?.id) ?? null;
        }
      },
      error: error => {
        console.error('Errore caricamento libri:', error);
        this.errorMessage = 'Impossibile caricare i libri.';
        this.loading = false;
      }
    });
  }

  getEmptyBook(): ReadBook {
    return {
      id: '',
      title: '',
      author: '',
      coverUrl: '',
      finishedDate: '',
      category: 'Narrativa',
      pages: undefined,
      personalNotes: '',
      quotes: []
    };
  }

  getEmptyQuote(): BookQuote {
    return {
      id: '',
      text: '',
      page: undefined,
      note: ''
    };
  }

  openBook(book: ReadBook): void {
    this.selectedBook = book;
    this.showBookForm = false;
    this.showQuoteForm = false;
  }

  closeBook(): void {
    this.selectedBook = null;
    this.showBookForm = false;
    this.showQuoteForm = false;
  }

  toggleBookForm(): void {
    this.showBookForm = !this.showBookForm;

    if (!this.showBookForm) {
      this.resetBookForm();
    }
  }

  editBook(book: ReadBook, event: Event): void {
    event.stopPropagation();

    this.newBook = {
      ...book,
      quotes: [...book.quotes]
    };

    this.editingBookId = book.id;
    this.showBookForm = true;
  }

  saveBook(): void {
    if (!this.newBook.title.trim() || !this.newBook.author.trim()) {
      return;
    }

    if (!this.newBook.finishedDate) {
      return;
    }

    this.errorMessage = '';

    if (this.editingBookId !== null) {

      this.bookCitationService.updateBook(
        this.editingBookId,
        this.newBook
      ).subscribe({
        next: updatedBook => {
          this.books = this.books.map(book =>
            book.id === updatedBook.id ? updatedBook : book
          );

          if (this.selectedBook?.id === updatedBook.id) {
            this.selectedBook = updatedBook;
          }

          this.showBookForm = false;
          this.resetBookForm();
        },
        error: error => {
          console.error('Errore modifica libro:', error);
          this.errorMessage = 'Impossibile modificare il libro.';
        }
      });

    } else {

      this.bookCitationService.addBook(this.newBook).subscribe({
        next: createdBook => {
          this.books = [createdBook, ...this.books];

          this.showBookForm = false;
          this.resetBookForm();
        },
        error: error => {
          console.error('Errore aggiunta libro:', error);
          this.errorMessage = 'Impossibile aggiungere il libro.';
        }
      });
    }
  }

  deleteBook(bookId: string, event: Event): void {
    event.stopPropagation();

    this.bookCitationService.deleteBook(bookId).subscribe({
      next: () => {
        this.books = this.books.filter(book => book.id !== bookId);

        if (this.selectedBook?.id === bookId) {
          this.closeBook();
        }
      },
      error: error => {
        console.error('Errore eliminazione libro:', error);
        this.errorMessage = 'Impossibile eliminare il libro.';
      }
    });
  }

  resetBookForm(): void {
    this.newBook = this.getEmptyBook();
    this.editingBookId = null;
  }

  openQuoteForm(): void {
    this.newQuote = this.getEmptyQuote();
    this.editingQuoteId = null;
    this.showQuoteForm = true;
  }

  editQuote(quote: BookQuote): void {
    this.newQuote = { ...quote };
    this.editingQuoteId = quote.id;
    this.showQuoteForm = true;
  }

  saveQuote(): void {
    if (!this.selectedBook || !this.newQuote.text.trim()) {
      return;
    }

    const bookId = this.selectedBook.id;
    const quote = { ...this.newQuote };

    if (this.editingQuoteId !== null) {

      this.bookCitationService.updateQuote(
        bookId,
        this.editingQuoteId,
        quote
      ).subscribe({
        next: updatedBook => {
          this.updateBookInList(updatedBook);
          this.selectedBook = updatedBook;

          this.showQuoteForm = false;
          this.resetQuoteForm();
        },
        error: error => {
          console.error('Errore modifica citazione:', error);
          this.errorMessage = 'Impossibile modificare la citazione.';
        }
      });

    } else {

      this.bookCitationService.addQuote(
        bookId,
        quote
      ).subscribe({
        next: updatedBook => {
          this.updateBookInList(updatedBook);
          this.selectedBook = updatedBook;

          this.showQuoteForm = false;
          this.resetQuoteForm();
        },
        error: error => {
          console.error('Errore aggiunta citazione:', error);
          this.errorMessage = 'Impossibile aggiungere la citazione.';
        }
      });
    }
  }

  deleteQuote(quoteId: string): void {
    if (!this.selectedBook) {
      return;
    }

    this.bookCitationService.deleteQuote(
      this.selectedBook.id,
      quoteId
    ).subscribe({
      next: updatedBook => {
        this.updateBookInList(updatedBook);
        this.selectedBook = updatedBook;
      },
      error: error => {
        console.error('Errore eliminazione citazione:', error);
        this.errorMessage = 'Impossibile eliminare la citazione.';
      }
    });
  }

  updateBookInList(updatedBook: ReadBook): void {
    this.books = this.books.map(book =>
      book.id === updatedBook.id ? updatedBook : book
    );
  }

  closeQuoteForm(): void {
    this.showQuoteForm = false;
    this.resetQuoteForm();
  }

  resetQuoteForm(): void {
    this.newQuote = this.getEmptyQuote();
    this.editingQuoteId = null;
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.categoryFilter = '';
  }

  formatDate(date: string): string {
    if (!date) {
      return '';
    }

    return new Date(date + 'T00:00:00').toLocaleDateString('it-IT');
  }
}
