
import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  PokemonCard,
  PokemonCollection,
  NewPokemonCard,
  TcgdexSearchResult,
  TcgdexCardDetails
} from '../../../core/models/pokemon';

import {
  PokemonService,
  TcgdexSet
} from '../../../core/services/pokemon.service';

import { ModalComponent } from '../../../shared/modal/modal.component';
import { BackButtonComponent } from '../../../shared/back-button/back-button.component';
import { CollectionItemComponent } from '../../../shared/collection-item/collection-item.component';

@Component({
    selector: 'app-pokemon',
    imports: [
        CurrencyPipe,
        FormsModule,
        ModalComponent,
        CommonModule,
        BackButtonComponent,
        CollectionItemComponent
    ],
    templateUrl: './pokemon.component.html',
    styleUrl: './pokemon.component.sass'
})
export class PokemonComponent implements OnInit {

  selectedCollection: PokemonCollection | null = null;
  collections: PokemonCollection[] = [];

  isLoading = true;
  errorMessage: string | null = null;

  showNewCollectionModal = false;
  showNewCardModal = false;

  newCollection = {
    name: '',
    description: '',
    image: ''
  };

  newCard: NewPokemonCard = {
    name: '',
    number: '',
    set: '',
    image: ''
  };

  isCreatingCollection = false;
  isCreatingCard = false;

  // Ricerca TCGdex
  searchName = '';
  selectedLanguage = 'it';

  tcgdexResults: TcgdexSearchResult[] = [];
  selectedTcgdexCard: TcgdexCardDetails | null = null;

  isSearchingCards = false;
  isLoadingCardDetails = false;
  searchError: string | null = null;
  hasSearchedCards = false;
  showCardResults = true;

  isManualEntry = false;

  searchSetId = '';
  searchCardNumber = '';

  tcgdexSets: TcgdexSet[] = [];
  isLoadingSets = false;

  // Sincronizzazione catalogo
  isSyncingSets = false;
  syncSetsMessage = '';
  syncSetsError = '';
  syncLanguage = 'it';

  // Identifica l'ultima richiesta di caricamento delle espansioni
  private setsLoadRequestId = 0;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.loadCollections();
  }

  // =========================
  // ESPANSIONI TCGDEX
  // =========================
  loadTcgdexSets(): void {
    this.isLoadingSets = true;

    this.pokemonService.getTcgdexSets(this.selectedLanguage)
      .subscribe({
        next: (sets) => {
          this.tcgdexSets = sets;
          this.isLoadingSets = false;
          console.log('Espansioni ricevute da Angular:', sets);
        },
        error: (error) => {
          console.error('Errore caricamento espansioni:', error);
          this.tcgdexSets = [];
          this.isLoadingSets = false;
        }
      });
  }

  syncTcgdexSets(): void {
    if (this.isSyncingSets) {
      return;
    }

    const language = this.syncLanguage;

    this.isSyncingSets = true;
    this.syncSetsMessage = '';
    this.syncSetsError = '';

    this.pokemonService.syncTcgdexSets(language).subscribe({
      next: result => {
        this.isSyncingSets = false;

        this.syncSetsMessage =
          `Sincronizzazione completata! ${result.synchronizedSets} espansioni aggiornate.`;

        if (language === this.selectedLanguage) {
          this.loadTcgdexSets();
        }
      },
      error: error => {
        console.error('Errore sincronizzazione espansioni:', error);

        this.isSyncingSets = false;
        this.syncSetsError =
          error.error?.error ||
          'Impossibile sincronizzare le espansioni. Riprova.';
      }
    });
  }

  // =========================
  // COLLEZIONI
  // =========================

  loadCollections(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.pokemonService.getCollections().subscribe({
      next: (collections: PokemonCollection[]) => {
        this.collections = collections.map(collection => {
          const cards = collection.cards ?? [];

          return {
            ...collection,
            cards,
            totalCards: cards.length,
            ownedCards: cards.filter(card => card.owned).length
          };
        });

        if (this.selectedCollection) {
          this.selectedCollection =
            this.collections.find(
              collection => collection.id === this.selectedCollection?.id
            ) ?? null;
        }

        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Errore caricamento collezioni Pokémon:', error);

        this.errorMessage =
          'Impossibile caricare le collezioni Pokémon.';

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
    if (!collection.totalCards) {
      return 0;
    }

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

  // =========================
  // GESTIONE CARTE
  // =========================

  toggleCard(card: PokemonCard): void {
    if (!this.selectedCollection) {
      return;
    }

    const collection = this.selectedCollection;
    const newOwnedStatus = !card.owned;

    this.pokemonService.updateCardOwnership(
      collection.id,
      card.id,
      newOwnedStatus
    ).subscribe({
      next: () => {
        card.owned = newOwnedStatus;

        collection.ownedCards = collection.cards.filter(
          currentCard => currentCard.owned
        ).length;

        this.errorMessage = null;
      },
      error: (error: any) => {
        console.error('Errore aggiornamento carta Pokémon:', error);
        this.errorMessage = 'Impossibile aggiornare la carta. Riprova.';
      }
    });
  }

  createCard(): void {
    if (!this.selectedCollection) {
      return;
    }

    if (
      !this.newCard.name.trim() ||
      !this.newCard.number.trim() ||
      !this.newCard.set.trim()
    ) {
      return;
    }

    this.isCreatingCard = true;

    const collection = this.selectedCollection;

    this.pokemonService.addCardToCollection(
      collection.id,
      this.newCard
    ).subscribe({
      next: (createdCard: PokemonCard) => {
        collection.cards = [
          ...(collection.cards ?? []),
          createdCard
        ];

        collection.totalCards = collection.cards.length;

        collection.ownedCards = collection.cards.filter(
          card => card.owned
        ).length;

        this.newCard = {
          name: '',
          number: '',
          set: '',
          image: ''
        };

        this.showNewCardModal = false;
        this.isCreatingCard = false;
        this.errorMessage = null;
      },
      error: (error: any) => {
        console.error('Errore creazione carta Pokémon:', error);

        this.errorMessage = 'Impossibile aggiungere la carta. Riprova.';
        this.isCreatingCard = false;
      }
    });
  }

  removeCard(card: PokemonCard): void {
    if (!this.selectedCollection) {
      return;
    }

    this.pokemonService.removeCardFromCollection(
      this.selectedCollection.id,
      card.id
    ).subscribe({
      next: updatedCollection => {
        this.selectedCollection = updatedCollection;

        const index = this.collections.findIndex(
          collection => collection.id === updatedCollection.id
        );

        if (index !== -1) {
          this.collections[index] = updatedCollection;
        }
      },
      error: error => {
        console.error('Errore durante la rimozione della carta:', error);
        this.errorMessage = 'Impossibile rimuovere la carta.';
      }
    });
  }

  // =========================
  // CREAZIONE COLLEZIONI
  // =========================

  createCollection(): void {
    if (!this.newCollection.name.trim()) {
      return;
    }

    this.isCreatingCollection = true;

    this.pokemonService.createCollection(this.newCollection).subscribe({
      next: createdCollection => {
        this.collections = [
          ...this.collections,
          {
            ...createdCollection,
            cards: createdCollection.cards ?? [],
            totalCards: 0,
            ownedCards: 0
          }
        ];

        this.newCollection = {
          name: '',
          description: '',
          image: ''
        };

        this.showNewCollectionModal = false;
        this.isCreatingCollection = false;
        this.errorMessage = null;
      },
      error: (error: any) => {
        console.error('Errore creazione collezione:', error);

        this.errorMessage = 'Impossibile creare la collezione.';
        this.isCreatingCollection = false;
      }
    });
  }

  deleteCollection(collection: PokemonCollection): void {
    const confirmed = window.confirm(
      `Sei sicuro di voler eliminare la collezione "${collection.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.pokemonService.deleteCollection(collection.id).subscribe({
      next: () => {
        this.collections = this.collections.filter(
          currentCollection => currentCollection.id !== collection.id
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

  // =========================
  // MODAL AGGIUNTA CARTA
  // =========================

  openNewCardModal(): void {
    this.newCard = {
      name: '',
      number: '',
      set: '',
      image: ''
    };

    this.searchName = '';
    this.searchSetId = '';
    this.searchCardNumber = '';

    this.selectedLanguage = 'it';

    this.tcgdexResults = [];
    this.tcgdexSets = [];
    this.selectedTcgdexCard = null;

    this.searchError = null;
    this.isManualEntry = false;
    this.showCardResults = true;
    this.hasSearchedCards = false;

    this.isSearchingCards = false;
    this.isLoadingCardDetails = false;

    this.showNewCardModal = true;

    this.loadTcgdexSets();
  }

  // =========================
  // RICERCA CARTE TCGDEX
  // =========================

  searchCards(): void {
    const name = this.searchName.trim();
    const cardNumber = this.searchCardNumber.trim();

    if (!name && !this.searchSetId && !cardNumber) {
      return;
    }

    this.showCardResults = true;
    this.hasSearchedCards = true;
    this.isSearchingCards = true;

    this.searchError = null;
    this.tcgdexResults = [];
    this.selectedTcgdexCard = null;
    this.isLoadingCardDetails = false;

    this.pokemonService.searchTcgdexCards(
      name,
      this.selectedLanguage,
      this.searchSetId || undefined,
      cardNumber || undefined
    ).subscribe({
      next: results => {
        this.tcgdexResults = results ?? [];
        this.isSearchingCards = false;
      },
      error: error => {
        console.error('Errore ricerca TCGdex:', error);

        this.searchError = 'Impossibile effettuare la ricerca. Riprova.';
        this.isSearchingCards = false;
      }
    });
  }

  getSearchImageUrl(image?: string): string {
    if (!image) {
      return '';
    }

    return image.replace(/\/+$/, '') + '/low.webp';
  }

  onSearchLanguageChange(): void {
    this.searchSetId = '';
    this.tcgdexSets = [];

    this.loadTcgdexSets();
  }

  selectTcgdexCard(card: TcgdexSearchResult): void {
    this.isLoadingCardDetails = true;
    this.searchError = null;

    this.pokemonService.getTcgdexCardDetails(
      card.id,
      this.selectedLanguage
    ).subscribe({
      next: details => {
        this.selectedTcgdexCard = details;

        this.newCard = {
          name: details.name,
          number: details.localId,
          set: details.set?.name ?? '',
          image: details.image ?? ''
        };

        this.isLoadingCardDetails = false;
        this.showCardResults = false;
      },
      error: error => {
        console.error('Errore recupero dettagli carta:', error);

        this.searchError =
          'Impossibile recuperare i dettagli della carta.';

        this.isLoadingCardDetails = false;
      }
    });
  }

  // =========================
  // INSERIMENTO MANUALE
  // =========================

  switchToManualEntry(): void {
    this.isManualEntry = true;
    this.searchError = null;
  }

  switchToApiSearch(): void {
    this.isManualEntry = false;
    this.selectedTcgdexCard = null;
    this.searchError = null;
  }

}
