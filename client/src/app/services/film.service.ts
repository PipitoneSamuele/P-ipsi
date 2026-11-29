import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Film } from '../models/film';
import { TmdbMovie } from '../models/tmdb-movie';


@Injectable({
  providedIn: 'root'
})
export class FilmService {

  private readonly apiUrl = 'http://localhost:8080/api/films';

  constructor(private http: HttpClient) {}

  getFilms(): Observable<Film[]> {
    return this.http.get<Film[]>(this.apiUrl);
  }

  getFilmById(id: string) {
    return this.http.get<Film>(`http://localhost:8080/api/films/${id}`);
  }

  searchTmdbMovies(query: string) {
    return this.http.get<{ results: TmdbMovie[] }>(
      `${this.apiUrl}/search?query=${encodeURIComponent(query)}`
    );
  }

  addFilm(film: Omit<Film, 'id'>) {
    return this.http.post<Film>(
      'http://localhost:8080/api/films',
      film
    );
  }

  deleteFilm(id: string) {
    return this.http.delete<void>(`http://localhost:8080/api/films/${id}`);
  }

}