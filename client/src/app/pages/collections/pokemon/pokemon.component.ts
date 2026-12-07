import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PokemonCollection } from '../../../models/pokemon';

@Component({
  selector: 'app-pokemon',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pokemon.component.html',
  styleUrl: './pokemon.component.sass'
})
export class PokemonComponent {

  collections: PokemonCollection[] = [
      {
        id: 1,
        name: 'Pokémon 151',
        description: 'Una raccolta dei Pokémon della prima generazione.',
        totalCards: 50,
        ownedCards: 32,
        image: 'assets/images/pokemon/151.jpg'
      },
      {
        id: 2,
        name: 'Carte di Charizard',
        description: 'Tutte le carte dedicate a Charizard.',
        totalCards: 15,
        ownedCards: 8,
        image: 'assets/images/pokemon/charizard.jpg'
      },
      {
        id: 3,
        name: 'Carte preferite',
        description: 'Le carte che voglio assolutamente avere.',
        totalCards: 30,
        ownedCards: 24,
        image: 'assets/images/pokemon/favorites.jpg'
      }
    ];

    get totalCards(): number {
      return this.collections.reduce(
        (total, collection) => total + collection.totalCards,
        0
      );
    }

    get ownedCards(): number {
      return this.collections.reduce(
        (total, collection) => total + collection.ownedCards,
        0
      );
    }

    get missingCards(): number {
      return this.totalCards - this.ownedCards;
    }

    get completionPercentage(): number {
      return this.totalCards
        ? Math.round((this.ownedCards / this.totalCards) * 100)
        : 0;
    }

    getCollectionPercentage(collection: PokemonCollection): number {
      return collection.totalCards
        ? Math.round(
            (collection.ownedCards / collection.totalCards) * 100
          )
        : 0;
    }
    
}
