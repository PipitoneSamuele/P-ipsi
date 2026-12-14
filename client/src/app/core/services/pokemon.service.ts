
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  PokemonCollection,
  PokemonCard,
  NewPokemonCard,
  TcgdexSearchResult,
  TcgdexCardDetails
} from '../models/pokemon';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {

  private readonly apiUrl = 'http://localhost:8089/api/pokemon';

  constructor(private http: HttpClient) {}

  getCollections(): Observable<PokemonCollection[]> {
    return this.http.get<PokemonCollection[]>(
      `${this.apiUrl}/collections`
    );
  }

  updateCardOwnership(
    collectionId: number,
    cardId: number,
    owned: boolean
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/collections/${collectionId}/cards/${cardId}`,
      null,
      { params: { owned } }
    );
  }

  addCardToCollection(
    collectionId: number,
    card: NewPokemonCard
  ): Observable<PokemonCard> {
    return this.http.post<PokemonCard>(
      `${this.apiUrl}/collections/${collectionId}/cards`,
      {
        ...card,
        owned: false
      }
    );
  }

  deleteCollection(collectionId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/collections/${collectionId}`
    );
  }

  createCollection(
    collection: Partial<PokemonCollection>
  ): Observable<PokemonCollection> {
    return this.http.post<PokemonCollection>(
      `${this.apiUrl}/collections`,
      collection
    );
  }

  searchTcgdexCards(
    name: string,
    language: string = 'it'
  ): Observable<TcgdexSearchResult[]> {
    return this.http.get<TcgdexSearchResult[]>(
      `${this.apiUrl}/tcgdex/cards`,
      {
        params: {
          name,
          language
        }
      }
    );
  }

  getTcgdexCardDetails(
    cardId: string,
    language: string = 'it'
  ): Observable<TcgdexCardDetails> {
    return this.http.get<TcgdexCardDetails>(
      `${this.apiUrl}/tcgdex/cards/${encodeURIComponent(cardId)}`,
      {
        params: { language }
      }
    );
  }

  removeCardFromCollection(
    collectionId: number,
    cardId: number
  ): Observable<PokemonCollection> {
    return this.http.delete<PokemonCollection>(
      `${this.apiUrl}/collections/${collectionId}/cards/${cardId}`
    );
  }

}
