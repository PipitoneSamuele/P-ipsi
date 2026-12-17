
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Goal {
  id: number;
  year: number;
  title: string;
  completed: boolean;
  note: string;
}

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './goals.component.html',
  styleUrl: './goals.component.sass'
})
export class GoalsComponent {
  goals: Goal[] = [
    {
      id: 1,
      year: 2026,
      title: 'Leggere 12 libri',
      completed: true,
      note: 'Ho già superato metà del mio obiettivo.'
    },
    {
      id: 2,
      year: 2026,
      title: 'Imparare una nuova lingua',
      completed: false,
      note: 'Iniziare un corso entro settembre.'
    },
    {
      id: 3,
      year: 2026,
      title: 'Visitare il Giappone',
      completed: false,
      note: ''
    },
    {
      id: 4,
      year: 2025,
      title: 'Iniziare ad allenarmi con costanza',
      completed: true,
      note: 'Sono riuscito a mantenere una buona routine.'
    },
    {
      id: 5,
      year: 2025,
      title: 'Risparmiare una cifra prefissata',
      completed: true,
      note: 'Obiettivo raggiunto!'
    }
  ];

  expandedYears: number[] = [new Date().getFullYear()];

  showGoalForm = false;
  editingGoalId: number | null = null;

  goalTitle = '';
  goalYear = new Date().getFullYear();
  goalNote = '';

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
    goal.completed = !goal.completed;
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

    if (this.editingGoalId !== null) {
      const goal = this.goals.find(g => g.id === this.editingGoalId);

      if (goal) {
        goal.title = title;
        goal.year = Number(this.goalYear);
        goal.note = this.goalNote.trim();
      }
    } else {
      const newGoal: Goal = {
        id: Date.now(),
        year: Number(this.goalYear),
        title,
        completed: false,
        note: this.goalNote.trim()
      };

      this.goals.push(newGoal);
    }

    if (!this.expandedYears.includes(Number(this.goalYear))) {
      this.expandedYears.push(Number(this.goalYear));
    }

    this.closeForm();
  }

  deleteGoal(id: number): void {
    this.goals = this.goals.filter(goal => goal.id !== id);
  }

  closeForm(): void {
    this.showGoalForm = false;
    this.editingGoalId = null;
    this.goalTitle = '';
    this.goalNote = '';
  }
}
