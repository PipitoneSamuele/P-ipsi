import { Component } from '@angular/core';

type BookStatus = 'possessed' | 'missing';
type StatusFilter = 'all' | BookStatus;

interface Book {
  id: number;
  title: string;
  number: number;
  series: string;
  status: BookStatus;
  color: string;
}

@Component({
  selector: 'app-piccoli-brividi',
  standalone: true,
  imports: [],
  templateUrl: './piccoli-brividi.component.html',
  styleUrl: './piccoli-brividi.component.sass'
})
export class PiccoliBrividiComponent {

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

  books: Book[] = [
    {
      id: 1,
      title: 'Il pupazzo parlante',
      number: 1,
      series: 'Serie originale',
      status: 'possessed',
      color: '#563c8d'
    },
    {
      id: 2,
      title: 'La casa della morte',
      number: 2,
      series: 'Serie originale',
      status: 'missing',
      color: '#315b62'
    },
    {
      id: 3,
      title: 'Un barattolo mostruoso',
      number: 3,
      series: 'Serie originale',
      status: 'possessed',
      color: '#8b493e'
    },
    {
      id: 4,
      title: 'Il fantasma della porta accanto',
      number: 4,
      series: 'Serie originale',
      status: 'missing',
      color: '#3e527d'
    },
    {
      id: 5,
      title: 'Il campeggio degli orrori',
      number: 1,
      series: 'Super Brividi',
      status: 'possessed',
      color: '#6c4930'
    },
    {
      id: 6,
      title: 'La notte dei mostri',
      number: 2,
      series: 'Super Brividi',
      status: 'missing',
      color: '#65436f'
    },
    {
      id: 7,
      title: 'Benvenuti a Horrorland',
      number: 1,
      series: 'Horrorland',
      status: 'possessed',
      color: '#8b303b'
    },
    {
      id: 8,
      title: 'Il parco degli orrori',
      number: 2,
      series: 'Horrorland',
      status: 'missing',
      color: '#465b35'
    },
    {
      id: 9,
      title: 'Storie da brivido',
      number: 1,
      series: 'Presenta',
      status: 'missing',
      color: '#424b66'
    }
  ];

  get totalBooks(): number {
    return this.books.length;
  }

  get ownedBooks(): number {
    return this.books.filter(book => book.status === 'possessed').length;
  }

  get missingBooks(): number {
    return this.books.filter(book => book.status === 'missing').length;
  }

  get completionPercentage(): number {
    if (!this.totalBooks) return 0;
    return Math.round((this.ownedBooks / this.totalBooks) * 100);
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
    book.status = book.status === 'possessed' ? 'missing' : 'possessed';
  }

}
