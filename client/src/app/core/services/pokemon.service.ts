
import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  PokemonCollection,
  PokemonCard,
  NewPokemonCard,
  TcgdexSearchResult,
  TcgdexCardDetails
} from '../models/pokemon';

// =========================
// MODELLI TCGDEX
// =========================

export interface TcgdexSet {
  id: string;
  setId: string;
  name: string;
  logo: string | null;
  language: string;
}

export interface TcgdexSyncResult {
  language: string;
  synchronizedSets: number;
  totalSets: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class PokemonService {

  private readonly apiUrl = 'http://localhost:8089/api/pokemon';

  constructor(private http: HttpClient) {}

  // =========================
  // COLLEZIONI
  // =========================

  getCollections(): Observable<PokemonCollection[]> {
    return this.http.get<PokemonCollection[]>(
      `${this.apiUrl}/collections`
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

  deleteCollection(collectionId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/collections/${collectionId}`
    );
  }

  // =========================
  // CARTE DELLE COLLEZIONI
  // =========================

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

  updateCardOwnership(
    collectionId: number,
    cardId: number,
    owned: boolean
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/collections/${collectionId}/cards/${cardId}`,
      null,
      {
        params: {
          owned: String(owned)
        }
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

  // =========================
  // CATALOGO ESPANSIONI
  // =========================

  getTcgdexSets(
    language: string = 'it'
  ): Observable<TcgdexSet[]> {
    return this.http.get<TcgdexSet[]>(
      `${this.apiUrl}/tcgdex/sets`,
      {
        params: { language }
      }
    );
  }

  syncTcgdexSets(
    language: string = 'it'
  ): Observable<TcgdexSyncResult> {
    return this.http.post<TcgdexSyncResult>(
      `${this.apiUrl}/tcgdex/sets/sync`,
      {},
      {
        params: { language }
      }
    );
  }

  // =========================
  // RICERCA CARTE TCGDEX
  // =========================

  searchTcgdexCards(
    name: string,
    language: string = 'it',
    setId?: string,
    cardNumber?: string
  ): Observable<TcgdexSearchResult[]> {

    let params = new HttpParams()
      .set('language', language);

    const trimmedName = name.trim();
    const trimmedCardNumber = cardNumber?.trim();

    if (trimmedName) {
      params = params.set('name', trimmedName);
    }

    if (setId) {
      params = params.set('setId', setId);
    }

    if (trimmedCardNumber) {
      params = params.set('cardNumber', trimmedCardNumber);
    }

    return this.http.get<TcgdexSearchResult[]>(
      `${this.apiUrl}/tcgdex/cards`,
      { params }
    );
  }

  // =========================
  // DETTAGLIO CARTA TCGDEX
  // =========================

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

}
