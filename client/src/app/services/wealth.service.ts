
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Wealth } from '../models/wealth';

@Injectable({
  providedIn: 'root'
})
export class WealthService {

  private apiUrl = 'http://localhost:8082/api/finance/wealth';

  constructor(private http: HttpClient) {}

  getWealth(): Observable<Wealth> {
    return this.http.get<Wealth>(this.apiUrl);
  }

  updateWealth(amount: number): Observable<Wealth> {
    return this.http.put<Wealth>(this.apiUrl, amount);
  }
}
