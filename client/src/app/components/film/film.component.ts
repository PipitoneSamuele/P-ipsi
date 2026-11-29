
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

import { Film } from '../../models/film';
import { FilmService } from '../../services/film.service';
import { RouterLink } from '@angular/router';
import { TmdbMovie } from '../../models/tmdb-movie';

@Component({
  selector: 'app-film',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink],
  templateUrl: './film.component.html',
  styleUrl: './film.component.sass'
})
export class FilmComponent implements OnInit {

  private readonly DEFAULT_POSTER = 'https://placehold.co/300x450';

  films: Film[] = [];
  searchTerm = '';
  genreFilter = '';
  minRatingFilter = 0;
  decadeFilter = '';

  loading = false;
  errorMessage = '';

  showForm = false;

  newFilm: Film = this.createEmptyFilm();

  tmdbSearchTerm = '';
  tmdbResults: TmdbMovie[] = [];
  tmdbLoading = false;
  tmdbError = '';

  constructor(private filmService: FilmService) {}

  ngOnInit(): void {
    this.loadFilms();
  }

  // Crea un nuovo oggetto film vuoto
  private createEmptyFilm(): Film {
    return {
      id: '',
      title: '',
      posterUrl: '',
      rating: 0,
      watchDate: '',

      releaseYear: 0,
      genre: '',
      director: '',
      duration: 0,
      plot: '',
      personalReview: ''
    };
  }

  // Carica i film dal backend
  loadFilms(): void {
    this.loading = true;
    this.errorMessage = '';

    this.filmService.getFilms().subscribe({
      next: (films) => {
        this.films = films;
        this.loading = false;
      },
      error: (error) => {
        console.error('Errore durante il caricamento:', error);
        this.errorMessage = 'Impossibile caricare i film.';
        this.loading = false;
      }
    });
  }

  // Filtra i film in base ad alcuni criteri
  get filteredFilms(): Film[] {
    return this.films.filter(film => {

      const search = this.searchTerm.toLowerCase().trim();

      const matchesSearch =
        film.title.toLowerCase().includes(search) ||
        film.director?.toLowerCase().includes(search);

      const matchesGenre =
        !this.genreFilter ||
        film.genre
          .split(',')
          .map(genre => genre.trim())
          .includes(this.genreFilter);

      const matchesRating =
        !this.minRatingFilter ||
        film.rating === Number(this.minRatingFilter);

      const matchesDecade =
        !this.decadeFilter ||
        (
          !!film.releaseYear &&
          Math.floor(film.releaseYear / 10) * 10 === Number(this.decadeFilter)
        );

      return matchesSearch &&
            matchesGenre &&
            matchesRating &&
            matchesDecade;
    });
  }

  // Genera le stelle della valutazione
  getStars(rating: number): string[] {
    return Array.from({ length: 5 }, (_, index) =>
      index < rating ? '★' : '☆'
    );
  }

  // Mostra o nasconde il form
  toggleForm(): void {
    this.showForm = !this.showForm;
  }

  // Aggiunge un film
  addFilm(): void {
    const filmToSave = {
      title: this.newFilm.title.trim(),
      posterUrl: this.newFilm.posterUrl.trim() || this.DEFAULT_POSTER,
      rating: this.newFilm.rating,
      watchDate: this.newFilm.watchDate,

      releaseYear: this.newFilm.releaseYear,
      genre: this.newFilm.genre,
      director: this.newFilm.director.trim(),
      duration: this.newFilm.duration,
      plot: this.newFilm.plot.trim(),
      personalReview: this.newFilm.personalReview.trim()
    };

    this.filmService.addFilm(filmToSave).subscribe({
      next: (film) => {
        this.films.push(film);
        this.newFilm = this.createEmptyFilm();
        this.showForm = false;
      },
      error: (error) => {
        console.error('Errore durante il salvataggio:', error);
      }
    });
  }

  // Elimina un film
  deleteFilm(film: Film, event: MouseEvent): void {
    event.stopPropagation();

    if (!film.id) return;

    this.filmService.deleteFilm(film.id).subscribe({
      next: () => {
        this.films = this.films.filter(f => f.id !== film.id);
      },
      error: (error) => {
        console.error('Errore durante l\'eliminazione:', error);
      }
    });
  }

  get availableGenres(): string[] {
    return [
      ...new Set(
        this.films
          .flatMap(film => film.genre.split(','))
          .map(genre => genre.trim())
          .filter(genre => genre !== '')
      )
    ].sort();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.genreFilter = '';
    this.minRatingFilter = 0;
    this.decadeFilter = '';
  }

  searchTmdb(): void {
    const query = this.tmdbSearchTerm.trim();

    if (!query) return;

    this.tmdbLoading = true;
    this.tmdbError = '';
    this.tmdbResults = [];

    this.filmService.searchTmdbMovies(query).subscribe({
      next: (response) => {
        this.tmdbResults = response.results;
        this.tmdbLoading = false;
      },
      error: (error) => {
        console.error('Errore ricerca TMDB:', error);
        this.tmdbError = 'Errore durante la ricerca dei film.';
        this.tmdbLoading = false;
      }
    });
  }

  selectTmdbMovie(movie: TmdbMovie): void {
    this.newFilm.title = movie.title;

    this.newFilm.releaseYear = movie.release_date
      ? Number(movie.release_date.substring(0, 4))
      : 0;

    this.newFilm.plot = movie.overview || '';

    this.newFilm.posterUrl = movie.poster_path
      ? 'https://image.tmdb.org/t/p/w500' + movie.poster_path
      : this.DEFAULT_POSTER;

    this.newFilm.genre = movie.genre || '';

    this.tmdbResults = [];
    this.tmdbSearchTerm = movie.title;
  }

}
