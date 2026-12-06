import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Transaction } from '../../models/transaction';
import { TransactionService } from '../../services/transaction.service';
import { MonthGroup, Wealth, YearGroup } from '../../models/wealth';
import { WealthService } from '../../services/wealth.service';

@Component({
  selector: 'app-finance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './finance.component.html',
  styleUrl: './finance.component.sass'
})
export class FinanceComponent {

  transactions: Transaction[] = [];

  loading = true;
  errorMessage = '';
  successMessage = '';

  newTransaction: Transaction = {
    description: '',
    amount: 0,
    type: 'EXPENSE',
    category: '',
    date: new Date().toISOString().substring(0, 10),
    notes: ''
  };

  wealth: Wealth = {
    amount: 0,
    updatedAt: null,
    history: []
  };

  editingWealth = false;
  wealthAmount = 0;

  constructor(
    private transactionService: TransactionService,
    private wealthService: WealthService) {}

  ngOnInit(): void {
    this.loadTransactions();
    this.loadWealth();
  }

  loadTransactions(): void {
    this.loading = true;

    this.transactionService.getTransactions().subscribe({
      next: (transactions) => {
        this.transactions = transactions;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Impossibile caricare le transazioni.';
        this.loading = false;
      }
    });
  }

  addTransaction(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.newTransaction.description.trim() ||
      this.newTransaction.amount <= 0 ||
      !this.newTransaction.category ||
      !this.newTransaction.date
    ) {
      this.errorMessage = 'Compila tutti i campi obbligatori.';
      return;
    }

    this.transactionService.createTransaction(this.newTransaction).subscribe({
      next: (transaction) => {
        this.transactions = [transaction, ...this.transactions];

        this.successMessage = 'Transazione aggiunta!';

        this.newTransaction = {
          description: '',
          amount: 0,
          type: 'EXPENSE',
          category: '',
          date: new Date().toISOString().substring(0, 10),
          notes: ''
        };
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Errore durante il salvataggio.';
      }
    });
  }

  deleteTransaction(id?: string): void {
    if (!id) {
      return;
    }

    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.transactions = this.transactions.filter(
          transaction => transaction.id !== id
        );
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Errore durante l’eliminazione.';
      }
    });
  }

  getTotal(type: 'INCOME' | 'EXPENSE'): number {
    return this.transactions
      .filter(transaction => transaction.type === type)
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  loadWealth(): void {
    this.wealthService.getWealth().subscribe({
      next: (wealth) => {
        this.wealth = wealth;
        this.wealthAmount = wealth.amount;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Impossibile caricare il patrimonio.';
      }
    });
  }

  editWealth(): void {
    this.wealthAmount = this.wealth.amount;
    this.editingWealth = true;
  }

  saveWealth(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.wealthAmount < 0 || !Number.isFinite(this.wealthAmount)) {
      this.errorMessage = 'Inserisci un importo valido.';
      return;
    }

    this.wealthService.updateWealth(this.wealthAmount).subscribe({
      next: (wealth) => {
        this.wealth = wealth;
        this.wealthAmount = wealth.amount;
        this.editingWealth = false;
        this.successMessage = 'Patrimonio aggiornato!';
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Errore durante l’aggiornamento del patrimonio.';
      }
    });
  }

  cancelWealthEdit(): void {
    this.editingWealth = false;
    this.wealthAmount = this.wealth.amount;
  }

  getWealthDifference(index: number): number | null {
    const history = this.wealth.history;

    // Lo storico è ordinato dal più recente al più vecchio.
    const current = history[index];
    const previous = history[index + 1];

    if (!previous) {
      return null;
    }

    return current.amount - previous.amount;
  }

  expandedYears = new Set<number>([
    new Date().getFullYear()
  ]);

  expandedMonths = new Set<string>();

  get groupedTransactions(): YearGroup[] {
    const years = new Map<number, Map<number, Transaction[]>>();

    for (const transaction of this.transactions) {
      // La data del campo input date è nel formato yyyy-MM-dd
      const dateParts = transaction.date.substring(0, 10).split('-');

      const year = Number(dateParts[0]);
      const month = Number(dateParts[1]);

      if (!year || !month) {
        continue;
      }

      if (!years.has(year)) {
        years.set(year, new Map<number, Transaction[]>());
      }

      const months = years.get(year)!;

      if (!months.has(month)) {
        months.set(month, []);
      }

      months.get(month)!.push(transaction);
    }

    return Array.from(years.entries())
      .map(([year, months]) => {
        const monthGroups: MonthGroup[] = Array.from(months.entries())
          .map(([month, transactions]) => {
            transactions.sort((a, b) =>
              b.date.localeCompare(a.date)
            );

            return {
              month,
              totalIncome: transactions
                .filter(t => t.type === 'INCOME')
                .reduce((sum, t) => sum + t.amount, 0),

              totalExpense: transactions
                .filter(t => t.type === 'EXPENSE')
                .reduce((sum, t) => sum + t.amount, 0),

              transactions
            };
          })
          .sort((a, b) => b.month - a.month);

        return {
          year,
          totalIncome: monthGroups.reduce(
            (sum, month) => sum + month.totalIncome,
            0
          ),
          totalExpense: monthGroups.reduce(
            (sum, month) => sum + month.totalExpense,
            0
          ),
          months: monthGroups
        };
      })
      .sort((a, b) => b.year - a.year);
  }

  toggleYear(year: number): void {
    if (this.expandedYears.has(year)) {
      this.expandedYears.delete(year);
    } else {
      this.expandedYears.add(year);
    }
  }

  toggleMonth(year: number, month: number): void {
    const key = `${year}-${month}`;

    if (this.expandedMonths.has(key)) {
      this.expandedMonths.delete(key);
    } else {
      this.expandedMonths.add(key);
    }
  }

  isYearExpanded(year: number): boolean {
    return this.expandedYears.has(year);
  }

  isMonthExpanded(year: number, month: number): boolean {
    return this.expandedMonths.has(`${year}-${month}`);
  }

  getMonthName(month: number): string {
    const names = [
      'Gennaio',
      'Febbraio',
      'Marzo',
      'Aprile',
      'Maggio',
      'Giugno',
      'Luglio',
      'Agosto',
      'Settembre',
      'Ottobre',
      'Novembre',
      'Dicembre'
    ];

    return names[month - 1];
  }

}
