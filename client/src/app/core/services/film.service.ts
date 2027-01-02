
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Film } from '../models/film';
import { WatchEntry } from '../models/watch-entry';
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

  getFilmById(id: string): Observable<Film> {
    return this.http.get<Film>(`${this.apiUrl}/${id}`);
  }

  searchTmdbMovies(query: string) {
    return this.http.get<{ results: TmdbMovie[] }>(
      `${this.apiUrl}/search?query=${encodeURIComponent(query)}`
    );
  }

  getTmdbMovieDetails(movieId: number) {
    return this.http.get<TmdbMovie>(
      `${this.apiUrl}/tmdb/${movieId}`
    );
  }

  addFilm(film: Omit<Film, 'id'>): Observable<Film> {
    return this.http.post<Film>(this.apiUrl, film);
  }

  addRewatch(filmId: string, watchEntry: WatchEntry): Observable<Film> {
    return this.http.post<Film>(
      `${this.apiUrl}/${filmId}/rewatch`,
      watchEntry
    );
  }

  deleteFilm(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  updateFilm(film: Film): Observable<Film> {
    return this.http.put<Film>(`${this.apiUrl}/${film.id}`, film);
  }

  updateWatch(filmId: string, watchIndex: number, watchEntry: WatchEntry): Observable<Film> {
    return this.http.put<Film>(
      `${this.apiUrl}/${filmId}/watch/${watchIndex}`,
      watchEntry
    );
  }
}
