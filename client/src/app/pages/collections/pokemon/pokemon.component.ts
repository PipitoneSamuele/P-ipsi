
import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, NgIf } from '@angular/common';
import { PokemonCard, PokemonCollection } from '../../../core/models/pokemon';
import { FormsModule } from '@angular/forms';
import { PokemonService } from '../../../core/services/pokemon.service';

import { ModalComponent } from '../../../shared/modal/modal.component';
import { BackButtonComponent } from '../../../shared/back-button/back-button.component';

@Component({
  selector: 'app-pokemon',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, ModalComponent, NgIf, BackButtonComponent],
  templateUrl: './pokemon.component.html',
  styleUrl: './pokemon.component.sass'
})
export class PokemonComponent implements OnInit {

  selectedCollection: PokemonCollection | null = null;

  collections: PokemonCollection[] = [];

  isLoading = true;
  errorMessage: string | null = null;

  showNewCollectionModal = false;

  newCollection = {
    name: '',
    description: '',
    image: '',
    totalCards: 0
  };

  isCreatingCollection = false;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.loadCollections();
  }

  loadCollections(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.pokemonService.getCollections().subscribe({
      next: (collections: PokemonCollection[]) => {
        this.collections = collections;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Errore caricamento collezioni Pokémon:', error);
        this.errorMessage = 'Impossibile caricare le collezioni Pokémon.';
        this.isLoading = false;
      }
    });
  }

  get totalSpent(): number {
    return this.collections.reduce(
      (total, collection) => total + collection.spentAmount,
      0
    );
  }

  get totalValue(): number {
    return this.collections.reduce(
      (total, collection) => total + collection.currentValue,
      0
    );
  }

  get totalDifference(): number {
    return this.totalValue - this.totalSpent;
  }

  getCollectionPercentage(collection: PokemonCollection): number {
    if (!collection.totalCards) return 0;

    return Math.round(
      (collection.ownedCards / collection.totalCards) * 100
    );
  }

  openCollection(collection: PokemonCollection): void {
    if (this.selectedCollection?.id === collection.id) {
      this.selectedCollection = null;
      return;
    }

    this.selectedCollection = collection;
  }

  closeCollection(): void {
    this.selectedCollection = null;
  }

  get ownedCards(): PokemonCard[] {
    return this.selectedCollection?.cards.filter(card => card.owned) ?? [];
  }

  get missingCards(): PokemonCard[] {
    return this.selectedCollection?.cards.filter(card => !card.owned) ?? [];
  }

  toggleCard(card: PokemonCard): void {
    if (!this.selectedCollection) return;

    const collection = this.selectedCollection;
    const newOwnedStatus = !card.owned;

    this.pokemonService.updateCardOwnership(
      collection.id,
      card.id,
      newOwnedStatus
    ).subscribe({
      next: () => {
        card.owned = newOwnedStatus;

        collection.ownedCards += newOwnedStatus ? 1 : -1;

        this.errorMessage = null;
      },
      error: (error: any) => {
        console.error('Errore aggiornamento carta Pokémon:', error);
        this.errorMessage = 'Impossibile aggiornare la carta. Riprova.';
      }
    });
  }

  deleteCollection(collection: PokemonCollection): void {

    const confirmed = window.confirm(
      `Sei sicuro di voler eliminare la collezione "${collection.name}"?`
    );

    if (!confirmed) return;

    this.pokemonService.deleteCollection(collection.id).subscribe({

      next: () => {

        this.collections = this.collections.filter(
          c => c.id !== collection.id
        );

        if (this.selectedCollection?.id === collection.id) {
          this.selectedCollection = null;
        }

        this.errorMessage = null;

      },

      error: (error: any) => {

        console.error('Errore eliminazione collezione Pokémon:', error);

        this.errorMessage = 'Impossibile eliminare la collezione. Riprova.';

      }

    });
  }

  createCollection(): void {
    if (
      !this.newCollection.name.trim() ||
      this.newCollection.totalCards < 0
    ) {
      return;
    }

    this.isCreatingCollection = true;

    this.pokemonService.createCollection(this.newCollection).subscribe({
      next: (createdCollection) => {
        this.collections = [...this.collections, createdCollection];

        this.newCollection = {
          name: '',
          description: '',
          image: '',
          totalCards: 0
        };

        this.showNewCollectionModal = false;
        this.isCreatingCollection = false;
        this.errorMessage = null;
      },
      error: (error) => {
        console.error('Errore creazione collezione:', error);
        this.errorMessage = 'Impossibile creare la collezione.';
        this.isCreatingCollection = false;
      }
    });
  }

}
