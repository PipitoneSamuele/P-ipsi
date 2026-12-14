
export interface PokemonCollection {
  id: number;
  name: string;
  description: string;
  image: string;
  ownedCards: number;
  totalCards: number;
  spentAmount: number;
  currentValue: number;
  cards: PokemonCard[];
}

export interface PokemonCard {
  id: number;
  name: string;
  number: string;
  set: string;
  image: string;
  owned: boolean;
}

export interface NewPokemonCard {
  name: string;
  number: string;
  set: string;
  image: string;
}
