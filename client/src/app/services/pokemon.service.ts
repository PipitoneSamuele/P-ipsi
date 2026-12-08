import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction } from '../models/transaction';
import { PokemonCollection } from '../models/pokemon';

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
      {
        params: { owned }
      }
    );
  }


  deleteCollection(collectionId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/collections/${collectionId}`
    );
  }

  createCollection(collection: Partial<PokemonCollection>): Observable<PokemonCollection> {
    return this.http.post<PokemonCollection>(
      `${this.apiUrl}/collections`,
      collection
    );
  }

}