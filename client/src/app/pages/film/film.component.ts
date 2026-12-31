
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Film } from '../../core/models/film';
import { WatchEntry } from '../../core/models/watch-entry';
import { TmdbMovie } from '../../core/models/tmdb-movie';
import { FilmService } from '../../core/services/film.service';

import { ModalComponent } from '../../shared/modal/modal.component';
import { StarRatingComponent } from '../../shared/star-rating/star-rating.component';

@Component({
    selector: 'app-film',
    imports: [FormsModule, DatePipe, RouterLink, ModalComponent, StarRatingComponent],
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

  newFilm: Omit<Film, 'id'> = this.createEmptyFilm();

  tmdbSearchTerm = '';
  tmdbResults: TmdbMovie[] = [];
  tmdbLoading = false;
  tmdbError = '';
  tmdbSearched = false;

  // Gestione duplicati e rewatch
  duplicateFilm: Film | null = null;

  // Dati della nuova visione
  newWatchEntry: WatchEntry = this.createEmptyWatchEntry();

  onlyCineForum = false;

  constructor(private filmService: FilmService) {}

  ngOnInit(): void {
    this.loadFilms();
  }

  private createEmptyFilm(): Omit<Film, 'id'> {
    return {
      tmdbId: undefined,
      title: '',
      posterUrl: '',
      releaseYear: 0,
      genre: '',
      director: '',
      duration: 0,
      plot: '',
      watchHistory: [],
      isCineForum: false
    };
  }

  private createEmptyWatchEntry(): WatchEntry {
    return {
      watchDate: new Date().toISOString().split('T')[0],
      rating: 0,
      personalReview: ''
    };
  }

  startRewatch(film: Film, event: MouseEvent): void {
    event.stopPropagation();   // evita il routerLink della card

    this.duplicateFilm = film;
    this.newFilm = { ...this.createEmptyFilm(), ...film };   // per mostrare i dati del film nel form
    this.newWatchEntry = this.createEmptyWatchEntry();
    this.showForm = true;
    this.tmdbResults = [];
    this.tmdbSearchTerm = '';
  }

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
        film.watchHistory?.some(
          watch => watch.rating === Number(this.minRatingFilter)
        );

      const matchesDecade =
        !this.decadeFilter ||
        (
          !!film.releaseYear &&
          Math.floor(film.releaseYear / 10) * 10 === Number(this.decadeFilter)
        );

      const matchesCineForum =
        !this.onlyCineForum || film.isCineForum;

      return matchesSearch &&
            matchesGenre &&
            matchesRating &&
            matchesDecade &&
            matchesCineForum;
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;

    if (this.showForm) {
      this.newFilm = this.createEmptyFilm();
      this.newWatchEntry = this.createEmptyWatchEntry();
      this.tmdbResults = [];
      this.tmdbSearchTerm = '';
      this.duplicateFilm = null;
    }
  }

  // Verifica se il film è già presente
  private findDuplicateFilm(): Film | undefined {

    if (this.newFilm.tmdbId) {
      return this.films.find(
        film => film.tmdbId === this.newFilm.tmdbId
      );
    }

    const normalizedTitle = this.newFilm.title.trim().toLowerCase();

    return this.films.find(film =>
      film.title.trim().toLowerCase() === normalizedTitle &&
      film.releaseYear === this.newFilm.releaseYear
    );
  }

  // Prepara i dati e controlla i duplicati
  addFilm(): void {

    if (!this.newFilm.title.trim()) return;

    const duplicate = this.findDuplicateFilm();

    if (duplicate) {
      this.duplicateFilm = duplicate;
      return;
    }

    const filmToSave: Omit<Film, 'id'> = {
      ...this.newFilm,
      title: this.newFilm.title.trim(),
      posterUrl: this.newFilm.posterUrl.trim() || this.DEFAULT_POSTER,
      director: this.newFilm.director.trim(),
      watchHistory: [
        {
          ...this.newWatchEntry,
          id: undefined,
          personalReview: this.newWatchEntry.personalReview.trim()
        }
      ]
    };

    this.filmService.addFilm(filmToSave).subscribe({
      next: (film) => {
        this.films.push(film);
        this.resetForm();
      },
      error: (error) => {
        console.error('Errore durante il salvataggio:', error);

        if (error.status === 400 || error.status === 409) {
          this.loadFilms();
          this.errorMessage = 'Il film risulta già presente nel catalogo.';
        } else {
          this.errorMessage = 'Errore durante il salvataggio del film.';
        }
      }
    });
  }

  setRating(rating: number): void {
    this.newWatchEntry.rating = rating;
  }

  // Conferma il rewatch
  confirmRewatch(): void {

    if (!this.duplicateFilm?.id) return;

    const watchEntry: WatchEntry = {
      ...this.newWatchEntry,
      personalReview: this.newWatchEntry.personalReview.trim()
    };

    this.filmService.addRewatch(
      this.duplicateFilm.id,
      watchEntry
    ).subscribe({
      next: (updatedFilm) => {
        this.films = this.films.map(film =>
          film.id === updatedFilm.id ? updatedFilm : film
        );

        this.resetForm();
      },
      error: (error) => {
        console.error('Errore durante il rewatch:', error);
        this.errorMessage = 'Impossibile registrare la nuova visione.';
      }
    });
  }

  private resetForm(): void {
    this.newFilm = this.createEmptyFilm();
    this.newWatchEntry = this.createEmptyWatchEntry();
    this.showForm = false;
    this.duplicateFilm = null;
    this.tmdbResults = [];
    this.tmdbSearchTerm = '';
  }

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
    this.onlyCineForum = false;
  }

  searchTmdb(): void {
    const query = this.tmdbSearchTerm.trim();

    if (!query) return;

    this.tmdbSearched = true;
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

    this.newFilm.tmdbId = movie.id;
    this.newFilm.title = movie.title;

    this.newFilm.releaseYear = movie.release_date
      ? Number(movie.release_date.substring(0, 4))
      : 0;

    this.newFilm.plot = movie.overview || '';

    this.newFilm.posterUrl = movie.poster_path
      ? 'https://image.tmdb.org/t/p/w500' + movie.poster_path
      : this.DEFAULT_POSTER;

    this.newFilm.genre = movie.genre || '';

    this.newFilm.director = '';
    this.newFilm.duration = 0;

    this.tmdbResults = [];
    this.tmdbSearchTerm = movie.title;
    this.tmdbSearched = false;

    // Controlla immediatamente se il film è già presente
    this.duplicateFilm = this.findDuplicateFilm() ?? null;

    // Se è un duplicato, non serve recuperare nuovamente i dettagli
    if (this.duplicateFilm) {
      this.newFilm.director = this.duplicateFilm.director;
      this.newFilm.duration = this.duplicateFilm.duration;
      this.newFilm.genre = this.duplicateFilm.genre;
      this.newFilm.plot = this.duplicateFilm.plot;
      this.newFilm.posterUrl = this.duplicateFilm.posterUrl;

      return;
    }

    // Recupera i dettagli solo per i nuovi film
    this.filmService.getTmdbMovieDetails(movie.id).subscribe({

      next: (details) => {
        this.newFilm.director = details.director || '';
        this.newFilm.duration = details.runtime || 0;
      },

      error: (error) => {
        console.error('Errore dettagli TMDB:', error);
      }

    });
  }

}
