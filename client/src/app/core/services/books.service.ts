import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, BookStatus, NewBook } from '../models/book';

@Injectable({
  providedIn: 'root'
})
export class BooksService {

  private readonly apiUrl = 'http://localhost:8089/api/books';

  constructor(private http: HttpClient) {}

  getAllBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(this.apiUrl);
  }

  updateBookStatus(id: number, status: BookStatus): Observable<Book> {
    return this.http.patch<Book>(
      `${this.apiUrl}/${id}/status`,
      null,
      {
        params: { status }
      }
    );
  }

  addBook(book: NewBook): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book);
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}