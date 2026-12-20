
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Goal } from '../models/goal';

@Injectable({
  providedIn: 'root'
})
export class GoalsService {

  private readonly apiUrl = 'http://localhost:8090/api/goals';

  constructor(private http: HttpClient) {}

  getAllGoals(): Observable<Goal[]> {
    return this.http.get<Goal[]>(this.apiUrl);
  }

  getGoalById(id: string): Observable<Goal> {
    return this.http.get<Goal>(`${this.apiUrl}/${id}`);
  }

  addGoal(goal: Goal): Observable<Goal> {
    return this.http.post<Goal>(this.apiUrl, goal);
  }

  updateGoal(id: string, goal: Goal): Observable<Goal> {
    return this.http.put<Goal>(`${this.apiUrl}/${id}`, goal);
  }

  updateCompleted(id: string, completed: boolean): Observable<Goal> {
    return this.http.patch<Goal>(
      `${this.apiUrl}/${id}/completed`,
      completed,
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  deleteGoal(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
