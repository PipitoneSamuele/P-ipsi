import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Transaction } from '../../models/transaction';
import { TransactionService } from '../../services/transaction.service';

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

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.loadTransactions();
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
}
