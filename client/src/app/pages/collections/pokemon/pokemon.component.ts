
import { Component } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { PokemonCard, PokemonCollection } from '../../../models/pokemon';

@Component({
  selector: 'app-pokemon',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './pokemon.component.html',
  styleUrl: './pokemon.component.sass'
})
export class PokemonComponent {

  selectedCollection: PokemonCollection | null = null;

  collections: PokemonCollection[] = [
    {
      id: 1,
      name: 'Scarlatto e Violetto',
      description: 'La mia collezione principale',
      image: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=600',
      ownedCards: 45,
      totalCards: 198,
      spentAmount: 320,
      currentValue: 410,
      cards: [
        {
          id: 1,
          name: 'Pikachu',
          number: '025',
          set: 'Scarlatto e Violetto',
          image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400',
          owned: true,
          price: 5,
          value: 8
        },
        {
          id: 2,
          name: 'Charizard',
          number: '006',
          set: 'Scarlatto e Violetto',
          image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400',
          owned: false,
          price: 0,
          value: 25
        },
        {
          id: 3,
          name: 'Mewtwo',
          number: '150',
          set: 'Scarlatto e Violetto',
          image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400',
          owned: true,
          price: 12,
          value: 15
        }
      ]
    },
    {
      id: 2,
      name: 'Pokémon 151',
      description: 'I primi 151 Pokémon',
      image: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=600',
      ownedCards: 80,
      totalCards: 207,
      spentAmount: 250,
      currentValue: 290,
      cards: [
        {
          id: 4,
          name: 'Bulbasaur',
          number: '001',
          set: 'Pokémon 151',
          image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400',
          owned: true,
          price: 4,
          value: 5
        },
        {
          id: 5,
          name: 'Squirtle',
          number: '007',
          set: 'Pokémon 151',
          image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400',
          owned: false,
          price: 0,
          value: 6
        }
      ]
    },
    {
      id: 3,
      name: 'Spada e Scudo',
      description: 'Le espansioni della serie',
      image: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=600',
      ownedCards: 120,
      totalCards: 300,
      spentAmount: 180,
      currentValue: 210,
      cards: [
        {
          id: 6,
          name: 'Eevee',
          number: '133',
          set: 'Spada e Scudo',
          image: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=400',
          owned: true,
          price: 3,
          value: 4
        }
      ]
    }
  ];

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

    card.owned = !card.owned;

    // Aggiorna il totale senza sostituirlo con il numero
    // delle sole carte dimostrative presenti nel mock.
    this.selectedCollection.ownedCards += card.owned ? 1 : -1;
  }
}
