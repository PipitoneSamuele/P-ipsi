import { Component, Input, output } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  imports: [],
  templateUrl: './star-rating.component.html',
  styleUrl: './star-rating.component.sass',
})
export class StarRatingComponent {

  /** Valore corrente (0 → 5, step 0.5) */
  @Input() rating = 0;

  /** Numero di stelle */
  @Input() max = 5;

  /** Se true, il rating è solo visualizzato (es. nelle card) */
  @Input() readonly = false;

  /** Dimensione: 'sm' | 'md' | 'lg' */
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  /** Evento emesso quando l'utente seleziona un voto */
  readonly ratingChange = output<number>();

  /** Valore "anteprima" durante l'hover */
  hoverValue: number | null = null;

  /** Valore effettivamente mostrato (hover se presente, altrimenti rating) */
  get displayValue(): number {
    return this.hoverValue ?? this.rating;
  }

  /** Restituisce lo stato di ogni stella in base al valore mostrato */
  get stars(): ('full' | 'half' | 'empty')[] {
    const value = this.displayValue;
    return Array.from({ length: this.max }, (_, i) => {
      const diff = value - i;
      if (diff >= 1) return 'full';
      if (diff >= 0.5) return 'half';
      return 'empty';
    });
  }

  /** Calcola il valore (con step 0.5) in base alla posizione X del mouse */
  private valueFromEvent(event: MouseEvent, starIndex: number): number {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const isLeftHalf = x < rect.width / 2;
    return starIndex + (isLeftHalf ? 0.5 : 1);
  }

  onMouseMove(event: MouseEvent, starIndex: number): void {
    if (this.readonly) return;
    this.hoverValue = this.valueFromEvent(event, starIndex);
  }

  onMouseLeave(): void {
    if (this.readonly) return;
    this.hoverValue = null;
  }

  onClick(event: MouseEvent, starIndex: number): void {
    if (this.readonly) return;
    const value = this.valueFromEvent(event, starIndex);

    // Click sulla stessa metà → azzera (toggle)
    if (value === this.rating) {
      this.rating = 0;
    } else {
      this.rating = value;
    }

    this.ratingChange.emit(this.rating);
  }
}