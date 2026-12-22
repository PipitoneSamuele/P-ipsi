
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Goal } from '../../../core/models/goal';
import { GoalsService } from '../../../core/services/goal.service';
import { ModalComponent } from '../../../shared/modal/modal.component';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './goals.component.html',
  styleUrl: './goals.component.sass'
})
export class GoalsComponent implements OnInit {

  goals: Goal[] = [];

  expandedYears: number[] = [new Date().getFullYear()];

  showGoalForm = false;
  editingGoalId: string | null = null;

  goalTitle = '';
  goalYear = new Date().getFullYear();
  goalNote = '';

  loading = false;
  errorMessage = '';

  constructor(private goalsService: GoalsService) {}

  ngOnInit(): void {
    this.loadGoals();
  }

  loadGoals(): void {
    this.loading = true;
    this.errorMessage = '';

    this.goalsService.getAllGoals().subscribe({
      next: (goals) => {
        this.goals = goals;
        this.loading = false;
      },
      error: (error) => {
        console.error('Errore caricamento obiettivi:', error);
        this.errorMessage = 'Impossibile caricare gli obiettivi.';
        this.loading = false;
      }
    });
  }

  get years(): number[] {
    return [...new Set(this.goals.map(goal => goal.year))]
      .sort((a, b) => b - a);
  }

  getGoalByYear(year: number): Goal[] {
    return this.goals.filter(goal => goal.year === year);
  }

  getCompletedCount(year: number): number {
    return this.getGoalByYear(year)
      .filter(goal => goal.completed).length;
  }

  isYearExpanded(year: number): boolean {
    return this.expandedYears.includes(year);
  }

  toggleYear(year: number): void {
    if (this.isYearExpanded(year)) {
      this.expandedYears = this.expandedYears.filter(y => y !== year);
    } else {
      this.expandedYears = [...this.expandedYears, year];
    }
  }

  toggleCompleted(goal: Goal): void {
    const newCompletedStatus = !goal.completed;

    this.goalsService.updateCompleted(goal.id, newCompletedStatus).subscribe({
      next: (updatedGoal) => {
        const index = this.goals.findIndex(g => g.id === updatedGoal.id);

        if (index !== -1) {
          this.goals[index] = updatedGoal;
        }
      },
      error: (error) => {
        console.error('Errore aggiornamento stato obiettivo:', error);
        this.errorMessage = 'Impossibile aggiornare lo stato dell’obiettivo.';
      }
    });
  }

  openAddForm(year?: number): void {
    this.editingGoalId = null;
    this.goalTitle = '';
    this.goalYear = year ?? new Date().getFullYear();
    this.goalNote = '';
    this.showGoalForm = true;
  }

  openEditForm(goal: Goal): void {
    this.editingGoalId = goal.id;
    this.goalTitle = goal.title;
    this.goalYear = goal.year;
    this.goalNote = goal.note;
    this.showGoalForm = true;
  }

  saveGoal(): void {
    const title = this.goalTitle.trim();

    if (!title || !this.goalYear) {
      return;
    }

    const goalData: Goal = {
      id: this.editingGoalId ?? '',
      title,
      year: Number(this.goalYear),
      completed: false,
      note: this.goalNote.trim()
    };

    if (this.editingGoalId !== null) {
      const existingGoal = this.goals.find(
        goal => goal.id === this.editingGoalId
      );

      if (existingGoal) {
        goalData.completed = existingGoal.completed;
      }

      this.goalsService.updateGoal(this.editingGoalId, goalData).subscribe({
        next: (updatedGoal) => {
          const index = this.goals.findIndex(
            goal => goal.id === updatedGoal.id
          );

          if (index !== -1) {
            this.goals[index] = updatedGoal;
          }

          this.expandYear(updatedGoal.year);
          this.closeForm();
        },
        error: (error) => {
          console.error('Errore modifica obiettivo:', error);
          this.errorMessage = 'Impossibile modificare l’obiettivo.';
        }
      });
    } else {
      this.goalsService.addGoal(goalData).subscribe({
        next: (newGoal) => {
          this.goals = [...this.goals, newGoal];
          this.expandYear(newGoal.year);
          this.closeForm();
        },
        error: (error) => {
          console.error('Errore creazione obiettivo:', error);
          this.errorMessage = 'Impossibile salvare il nuovo obiettivo.';
        }
      });
    }
  }

  deleteGoal(id: string): void {
    this.goalsService.deleteGoal(id).subscribe({
      next: () => {
        this.goals = this.goals.filter(goal => goal.id !== id);
      },
      error: (error) => {
        console.error('Errore eliminazione obiettivo:', error);
        this.errorMessage = 'Impossibile eliminare l’obiettivo.';
      }
    });
  }

  expandYear(year: number): void {
    if (!this.expandedYears.includes(year)) {
      this.expandedYears = [...this.expandedYears, year];
    }
  }

  closeForm(): void {
    this.showGoalForm = false;
    this.editingGoalId = null;
    this.goalTitle = '';
    this.goalNote = '';
  }
}
