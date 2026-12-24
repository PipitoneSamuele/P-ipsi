
import { Component, OnInit } from '@angular/core';
import { Film } from '../../core/models/film';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FilmService } from '../../core/services/film.service';
import { StarRatingComponent } from '../../shared/star-rating/star-rating.component';

@Component({
    selector: 'app-film-detail',
    imports: [DatePipe, RouterLink, StarRatingComponent ],
    templateUrl: './film-detail.component.html',
    styleUrl: './film-detail.component.sass'
})
export class FilmDetailComponent implements OnInit {

  film: Film | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private filmService: FilmService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage = 'ID del film non valido.';
      this.loading = false;
      return;
    }

    this.filmService.getFilmById(id).subscribe({
      next: (film) => {
        this.film = {
          ...film,
          watchHistory: film.watchHistory ?? []
        };

        // Mostra prima le visioni più recenti
        this.film.watchHistory.sort((a, b) =>
          (b.watchDate || '').localeCompare(a.watchDate || '')
        );

        this.loading = false;
      },
      error: (error) => {
        console.error('Errore durante il caricamento:', error);
        this.errorMessage = 'Impossibile caricare il film.';
        this.loading = false;
      }
    });
  }

  getStars(rating: number): string[] {
    return Array.from({ length: 5 }, (_, index) =>
      index < rating ? '★' : '☆'
    );
  }
}
