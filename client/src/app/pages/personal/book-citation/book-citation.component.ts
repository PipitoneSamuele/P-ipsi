
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface BookQuote {
  id: number;
  text: string;
  page?: number;
  note: string;
}

export interface ReadBook {
  id: number;
  title: string;
  author: string;
  coverUrl: string;
  finishedDate: string;
  category: string;
  pages?: number;
  personalNotes: string;
  quotes: BookQuote[];
}

@Component({
  selector: 'app-book-citation',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './book-citation.component.html',
  styleUrl: './book-citation.component.sass'
})
export class BookCitationComponent {

  searchTerm = '';
  categoryFilter = '';

  selectedBook: ReadBook | null = null;

  showBookForm = false;
  editingBookId: number | null = null;

  showQuoteForm = false;
  editingQuoteId: number | null = null;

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

  books: ReadBook[] = [
    {
      id: 1,
      title: 'Il piccolo principe',
      author: 'Antoine de Saint-Exupéry',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg',
      finishedDate: '2026-06-12',
      category: 'Narrativa',
      pages: 96,
      personalNotes: 'Un libro da rileggere periodicamente. Ricco di significati e spunti di riflessione.',
      quotes: [
        {
          id: 1,
          text: 'L’essenziale è invisibile agli occhi.',
          page: 72,
          note: 'Le cose più importanti non sono sempre quelle che possiamo vedere o misurare.'
        },
        {
          id: 2,
          text: 'Tutti i grandi sono stati bambini una volta.',
          page: 15,
          note: 'Un promemoria per non perdere la curiosità e la fantasia.'
        }
      ]
    },
    {
      id: 2,
      title: '1984',
      author: 'George Orwell',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
      finishedDate: '2026-05-20',
      category: 'Fantascienza',
      pages: 328,
      personalNotes: 'Una lettura intensa, che invita a riflettere sulla libertà e sul controllo della società.',
      quotes: [
        {
          id: 3,
          text: 'La libertà è la libertà di dire che due più due fa quattro.',
          page: 84,
          note: 'La libertà di pensiero parte dalla possibilità di riconoscere la verità.'
        }
      ]
    },
    {
      id: 3,
      title: 'Siddhartha',
      author: 'Hermann Hesse',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780553208849-L.jpg',
      finishedDate: '2026-04-03',
      category: 'Filosofia',
      pages: 152,
      personalNotes: 'Un libro sulla ricerca interiore e sul valore dell’esperienza personale.',
      quotes: []
    }
  ];

  newBook: ReadBook = this.getEmptyBook();

  newQuote: BookQuote = this.getEmptyQuote();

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

  getEmptyBook(): ReadBook {
    return {
      id: 0,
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
      id: 0,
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

    if (this.editingBookId !== null) {
      const index = this.books.findIndex(
        book => book.id === this.editingBookId
      );

      if (index !== -1) {
        this.books[index] = {
          ...this.newBook,
          id: this.editingBookId,
          quotes: [...this.books[index].quotes]
        };

        if (this.selectedBook?.id === this.editingBookId) {
          this.selectedBook = this.books[index];
        }
      }
    } else {
      this.books.unshift({
        ...this.newBook,
        id: Date.now(),
        quotes: []
      });
    }

    this.showBookForm = false;
    this.resetBookForm();
  }

  deleteBook(bookId: number, event: Event): void {
    event.stopPropagation();

    if (!confirm('Vuoi davvero eliminare questo libro e tutte le sue citazioni?')) {
      return;
    }

    this.books = this.books.filter(book => book.id !== bookId);

    if (this.selectedBook?.id === bookId) {
      this.closeBook();
    }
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

    if (this.editingQuoteId !== null) {
      const index = this.selectedBook.quotes.findIndex(
        quote => quote.id === this.editingQuoteId
      );

      if (index !== -1) {
        this.selectedBook.quotes[index] = {
          ...this.newQuote,
          id: this.editingQuoteId
        };
      }
    } else {
      this.selectedBook.quotes.unshift({
        ...this.newQuote,
        id: Date.now()
      });
    }

    this.showQuoteForm = false;
    this.resetQuoteForm();
  }

  deleteQuote(quoteId: number): void {
    if (!this.selectedBook) {
      return;
    }

    if (!confirm('Vuoi davvero eliminare questa citazione?')) {
      return;
    }

    this.selectedBook.quotes =
      this.selectedBook.quotes.filter(
        quote => quote.id !== quoteId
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
