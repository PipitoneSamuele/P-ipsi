
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type BookStatus = 'possessed' | 'missing';

export interface Book {
  id: number;
  title: string;
  number: number;
  series: string;
  status: BookStatus;
  color: string;
}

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
}
