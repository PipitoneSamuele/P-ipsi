import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Transaction } from '../../models/transaction';
import { TransactionService } from '../../services/transaction.service';
import { Wealth } from '../../models/wealth';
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

}
