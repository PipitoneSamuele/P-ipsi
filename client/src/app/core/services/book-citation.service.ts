
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BookQuote, ReadBook } from '../models/book-citation';


@Injectable({
  providedIn: 'root'
})
export class BookCitationService {

  private readonly apiUrl = 'http://localhost:8090/api/books';

  constructor(private http: HttpClient) {}

  getAllBooks(): Observable<ReadBook[]> {
    return this.http.get<ReadBook[]>(this.apiUrl);
  }

  getBookById(id: string): Observable<ReadBook> {
    return this.http.get<ReadBook>(`${this.apiUrl}/${id}`);
  }

  addBook(book: ReadBook): Observable<ReadBook> {
    return this.http.post<ReadBook>(this.apiUrl, book);
  }

  updateBook(id: string, book: ReadBook): Observable<ReadBook> {
    return this.http.put<ReadBook>(`${this.apiUrl}/${id}`, book);
  }

  deleteBook(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  addQuote(bookId: string, quote: BookQuote): Observable<ReadBook> {
    return this.http.post<ReadBook>(
      `${this.apiUrl}/${bookId}/quotes`,
      quote
    );
  }

  updateQuote(
    bookId: string,
    quoteId: string,
    quote: BookQuote
  ): Observable<ReadBook> {
    return this.http.put<ReadBook>(
      `${this.apiUrl}/${bookId}/quotes/${quoteId}`,
      quote
    );
  }

  deleteQuote(bookId: string, quoteId: string): Observable<ReadBook> {
    return this.http.delete<ReadBook>(
      `${this.apiUrl}/${bookId}/quotes/${quoteId}`
    );
  }
}
