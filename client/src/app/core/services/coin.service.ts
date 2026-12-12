
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Coin, CoinStatus } from '../models/coin';

@Injectable({
  providedIn: 'root'
})
export class CoinsService {

  private readonly apiUrl = 'http://localhost:8089/api/coins';

  constructor(private http: HttpClient) {}

  getAllCoins(): Observable<Coin[]> {
    return this.http.get<Coin[]>(this.apiUrl);
  }

  updateCoinStatus(id: number, status: CoinStatus): Observable<Coin> {
    return this.http.patch<Coin>(
      `${this.apiUrl}/${id}/status`,
      null,
      {
        params: { status }
      }
    );
  }
}
