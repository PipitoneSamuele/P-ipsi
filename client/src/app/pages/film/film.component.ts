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

// Tipi di ordinamento disponibili
export type SortField = 'title' | 'releaseYear' | 'rating' | 'watchDate' | 'duration' | 'director';
export type SortDirection = 'asc' | 'desc';

interface SortOption {
  value: string;
  label: string;
}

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

  sortField: SortField = 'watchDate';
  sortDirection: SortDirection = 'desc';

  readonly sortOptions: SortOption[] = [
    { value: 'watchDate_desc',   label: 'Visione recente' },
    { value: 'watchDate_asc',    label: 'Visione passata' },
    { value: 'rating_desc',      label: 'Voto desc' },
    { value: 'rating_asc',       label: 'Voto asc' },
    { value: 'releaseYear_desc', label: 'Anno desc' },
    { value: 'releaseYear_asc',  label: 'Anno asc' },
    { value: 'duration_desc',    label: 'Durata desc' },
    { value: 'duration_asc',     label: 'Durata asc' },
  ];

  // Paginazione
  readonly PAGE_SIZE = 15;      // film mostrati per volta
  visibleCount = this.PAGE_SIZE;

  // Modalità del form: 'create' | 'edit' | 'rewatch'
  formMode: 'create' | 'edit' | 'rewatch' = 'create';

  // Film in fase di modifica (null se non stiamo modificando)
  editingFilm: Film | null = null;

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
    event.stopPropagation();

    this.formMode = 'rewatch';
    this.editingFilm = null;
    this.duplicateFilm = film;
    this.newFilm = { ...this.createEmptyFilm(), ...film };
    this.newWatchEntry = this.createEmptyWatchEntry();
    this.showForm = true;
    this.tmdbResults = [];
    this.tmdbSearchTerm = '';
  }

  // Proprietà "bindabile" per la select
  get sortValue(): string {
    return `${this.sortField}_${this.sortDirection}`;
  }

  set sortValue(value: string) {
    const [field, direction] = value.split('_') as [SortField, SortDirection];
    this.sortField = field;
    this.sortDirection = direction;
    this.resetPagination();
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

  // film effettivamente mostrati nella griglia (filtrati + ordinati + paginati)
  get visibleFilms(): Film[] {
    return this.filteredFilms.slice(0, this.visibleCount);
  }

  get hasMoreFilms(): boolean {
    return this.visibleCount < this.filteredFilms.length;
  }

  get remainingFilms(): number {
    return Math.max(0, this.filteredFilms.length - this.visibleCount);
  }

  loadMore(): void {
    this.visibleCount += this.PAGE_SIZE;
  }

  // Apre il form di modifica: precompila dati film + ultima visione
  startEdit(film: Film, event: MouseEvent): void {
    event.stopPropagation();   // evita il routerLink della card

    this.editingFilm = film;
    this.duplicateFilm = null;
    this.formMode = 'edit';

    // Dati del film
    this.newFilm = {
      tmdbId: film.tmdbId,
      title: film.title,
      posterUrl: film.posterUrl,
      releaseYear: film.releaseYear,
      genre: film.genre,
      director: film.director,
      duration: film.duration,
      plot: film.plot,
      watchHistory: [],          // non modificabile da qui
      isCineForum: film.isCineForum
    };

    // Ultima visione
    const last = film.watchHistory?.[film.watchHistory.length - 1];
    this.newWatchEntry = last
      ? {
          watchDate: last.watchDate,
          rating: last.rating,
          personalReview: last.personalReview || ''
        }
      : this.createEmptyWatchEntry();

    this.showForm = true;
    this.tmdbResults = [];
    this.tmdbSearchTerm = '';
  }

  // Salva la modifica: aggiorna sia i dati del film sia l'ultima visione
  saveEdit(): void {
    if (!this.editingFilm?.id) return;
    if (!this.newFilm.title.trim()) return;

    const filmId = this.editingFilm.id;

    // 1) Aggiorna i dati del film
    const updatedFilm: Film = {
      ...this.editingFilm,
      title: this.newFilm.title.trim(),
      posterUrl: this.newFilm.posterUrl.trim() || this.DEFAULT_POSTER,
      releaseYear: this.newFilm.releaseYear,
      genre: this.newFilm.genre.trim(),
      director: this.newFilm.director.trim(),
      duration: this.newFilm.duration,
      plot: this.newFilm.plot.trim(),
      isCineForum: this.newFilm.isCineForum
      // watchHistory resta quello originale
    };

    this.filmService.updateFilm(updatedFilm).subscribe({
      next: (savedFilm) => {

        // 2) Aggiorna l'ultima visione (se esiste)
        const lastIndex = savedFilm.watchHistory.length - 1;

        if (lastIndex >= 0) {
          const watchEntry: WatchEntry = {
            ...this.newWatchEntry,
            personalReview: this.newWatchEntry.personalReview.trim()
          };

          this.filmService.updateWatch(filmId, lastIndex, watchEntry).subscribe({
            next: (finalFilm) => {
              this.films = this.films.map(f => f.id === finalFilm.id ? finalFilm : f);
              this.resetForm();
            },
            error: (error) => {
              console.error('Errore modifica visione:', error);
              // Il film è stato salvato, ma la visione no: aggiorna comunque la lista
              this.films = this.films.map(f => f.id === savedFilm.id ? savedFilm : f);
              this.errorMessage = 'Film aggiornato, ma impossibile modificare la visione.';
              this.resetForm();
            }
          });
        } else {
          // Nessuna visione da aggiornare
          this.films = this.films.map(f => f.id === savedFilm.id ? savedFilm : f);
          this.resetForm();
        }
      },
      error: (error) => {
        console.error('Errore durante la modifica del film:', error);
        this.errorMessage = 'Impossibile modificare il film.';
      }
    });
  }

  save(): void {
    switch (this.formMode) {
      case 'edit':    this.saveEdit(); break;
      case 'rewatch': this.confirmRewatch(); break;
      default:        this.addFilm(); break;
    }
  }

  get saveLabel(): string {
    switch (this.formMode) {
      case 'edit':    return 'Salva modifiche';
      case 'rewatch': return 'Registra rewatch';
      default:        return 'Salva film';
    }
  }

  get modalTitle(): string {
    switch (this.formMode) {
      case 'edit':    return 'Modifica visione';
      case 'rewatch': return 'Registra nuova visione';
      default:        return 'Aggiungi un film';
    }
  }

  get filteredFilms(): Film[] {
    const filtered = this.films.filter(film => {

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

    return this.sortFilms(filtered);
  }

  private sortFilms(films: Film[]): Film[] {
    const dir = this.sortDirection === 'asc' ? 1 : -1;

    return [...films].sort((a, b) => {
      switch (this.sortField) {

        case 'title':
          return a.title.localeCompare(b.title) * dir;

        case 'director':
          return (a.director || '').localeCompare(b.director || '') * dir;

        case 'releaseYear':
          return ((a.releaseYear || 0) - (b.releaseYear || 0)) * dir;

        case 'duration':
          return ((a.duration || 0) - (b.duration || 0)) * dir;

        case 'rating': {
          const ra = this.getLastRating(a);
          const rb = this.getLastRating(b);
          return (ra - rb) * dir;
        }

        case 'watchDate': {
          const da = this.getLastWatchDate(a);
          const db = this.getLastWatchDate(b);
          return (da.getTime() - db.getTime()) * dir;
        }

        default:
          return 0;
      }
    });
  }

  // Ultimo voto dell'ultima visione (0 se assente)
  private getLastRating(film: Film): number {
    const last = film.watchHistory?.[film.watchHistory.length - 1];
    return last?.rating ?? 0;
  }

  // Data dell'ultima visione (epoch 0 se assente)
  private getLastWatchDate(film: Film): Date {
    const last = film.watchHistory?.[film.watchHistory.length - 1];
    if (!last?.watchDate) return new Date(0);
    return new Date(last.watchDate);
  }

  toggleForm(): void {
    this.showForm = !this.showForm;

    if (this.showForm) {
      this.formMode = 'create';
      this.editingFilm = null;
      this.duplicateFilm = null;
      this.newFilm = this.createEmptyFilm();
      this.newWatchEntry = this.createEmptyWatchEntry();
      this.tmdbResults = [];
      this.tmdbSearchTerm = '';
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
      this.formMode = 'rewatch';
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
    this.editingFilm = null;
    this.formMode = 'create';
    this.tmdbResults = [];
    this.tmdbSearchTerm = '';
  }

  public resetPagination(): void {
    this.visibleCount = this.PAGE_SIZE;
  }

  deleteFilm(film: Film, event: MouseEvent): void {
    event.stopPropagation();

    if (!film.id) return;

    this.filmService.deleteFilm(film.id).subscribe({
      next: () => {
        this.films = this.films.filter(f => f.id !== film.id);
        if (this.visibleCount > this.filteredFilms.length) {
          this.visibleCount = Math.max(this.PAGE_SIZE, this.filteredFilms.length);
        }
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
    this.sortField = 'watchDate';
    this.sortDirection = 'desc';
    this.resetPagination();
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