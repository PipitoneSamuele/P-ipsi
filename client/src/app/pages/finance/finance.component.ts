
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Transaction } from '../../core/models/transaction';
import {
  MonthGroup,
  PillarType,
  Position,
  YearGroup
} from '../../core/models/position';
import { TransactionService } from '../../core/services/transaction.service';
import { PositionService } from '../../core/services/position.service';

import { ModalComponent } from '../../shared/modal/modal.component';

@Component({
    selector: 'app-finance',
    imports: [CommonModule, FormsModule, ModalComponent],
    templateUrl: './finance.component.html',
    styleUrl: './finance.component.sass'
})
export class FinanceComponent implements OnInit {

  transactions: Transaction[] = [];
  positions: Position[] = [];

  loading = true;
  loadingPositions = true;

  errorMessage = '';
  successMessage = '';

  // TRANSAZIONI
  newTransaction: Transaction = {
    description: '',
    amount: 0,
    type: 'EXPENSE',
    category: '',
    date: this.getToday(),
    notes: ''
  };

  // PILASTRI
  pillars: {
    id: PillarType;
    name: string;
    subtitle: string;
    description: string;
    color: string;
  }[] = [
    {
      id: 'LIQUIDITY',
      name: 'Primo pilastro',
      subtitle: 'Liquidità',
      description: 'Conti correnti, carte e contanti',
      color: 'liquidity'
    },
    {
      id: 'DEPOSITS',
      name: 'Secondo pilastro',
      subtitle: 'Conti deposito',
      description: 'Depositi liberi e vincolati',
      color: 'deposits'
    },
    {
      id: 'BONDS',
      name: 'Terzo pilastro',
      subtitle: 'Obbligazioni',
      description: 'BTP, BOT e obbligazioni',
      color: 'bonds'
    },
    {
      id: 'STOCKS_ETF',
      name: 'Quarto pilastro',
      subtitle: 'Stock e ETF',
      description: 'Azioni ed ETF',
      color: 'stocks'
    },
    {
      id: 'OTHER',
      name: 'Altro',
      subtitle: 'Altro',
      description: 'Altre posizioni non categorizzate',
      color: 'other'
    }
  ];

  readonly categories: { value: string; label: string }[] = [
    { value: 'Casa', label: 'Casa' },
    { value: 'Alimentari', label: 'Alimentari' },
    { value: 'Trasporti', label: 'Trasporti' },
    { value: 'Lavoro', label: 'Lavoro' },
    { value: 'Svago', label: 'Svago' },
    { value: 'Salute', label: 'Salute' },
    { value: 'Bollette', label: 'Bollette' },
    { value: 'Altro', label: 'Altro' },
  ];

  // FORM POSIZIONI
  editingPositionId: string | null = null;

  positionForm: Position = this.emptyPositionForm();

  // STORICO TRANSAZIONI
  expandedYears = new Set<number>([
    new Date().getFullYear()
  ]);

  expandedMonths = new Set<string>();

  showPositionModal = false;
  showTransactionModal = false;
  editingTransactionId: string | null = null;

  expandedPillars = new Set<string>();

  constructor(
    private transactionService: TransactionService,
    private positionService: PositionService
  ) {}

  ngOnInit(): void {
    this.loadTransactions();
    this.loadPositions();
  }

  togglePillar(id: string): void {
    if (this.expandedPillars.has(id)) {
      this.expandedPillars.delete(id);
    } else {
      this.expandedPillars.add(id);
    }
  }

  isPillarExpanded(id: string): boolean {
    return this.expandedPillars.has(id);
  }

  startPositionForPillar(pillar: PillarType): void {
    this.editingPositionId = null;

    this.positionForm = {
      name: '',
      institution: '',
      pillar,
      amount: 0,
      notes: ''
    };

    this.errorMessage = '';
    this.showPositionModal = true;
  }

  private getToday(): string {
    const date = new Date();
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset)
      .toISOString()
      .substring(0, 10);
  }

  private emptyPositionForm(): Position {
    return {
      name: '',
      institution: '',
      pillar: 'LIQUIDITY',
      amount: 0,
      notes: ''
    };
  }

  // ==========================
  // PATRIMONIO
  // ==========================

  loadPositions(): void {
    this.loadingPositions = true;

    this.positionService.getPositions().subscribe({
      next: (positions) => {
        this.positions = positions;
        this.loadingPositions = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Impossibile caricare le posizioni.';
        this.loadingPositions = false;
      }
    });
  }

  get totalWealth(): number {
    return this.positions.reduce(
      (total, position) => total + Number(position.amount || 0),
      0
    );
  }

  getPillarTotal(pillar: PillarType): number {
    return this.positions
      .filter(position => position.pillar === pillar)
      .reduce(
        (total, position) => total + Number(position.amount || 0),
        0
      );
  }

  getPillarPercentage(pillar: PillarType): number {
    if (this.totalWealth <= 0) {
      return 0;
    }

    return (
      this.getPillarTotal(pillar) / this.totalWealth
    ) * 100;
  }

  getPositions(pillar: PillarType): Position[] {
    return this.positions.filter(
      position => position.pillar === pillar
    );
  }

  get totalPositions(): number {
    return this.positions.length;
  }

  // ==========================
  // AGGIUNTA POSIZIONE
  // ==========================

  addPosition(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.positionForm.name.trim() ||
      !Number.isFinite(Number(this.positionForm.amount)) ||
      Number(this.positionForm.amount) < 0 ||
      !this.positionForm.pillar
    ) {
      this.errorMessage =
        'Inserisci un nome e un importo valido.';
      return;
    }

    const position: Position = {
      ...this.positionForm,
      name: this.positionForm.name.trim(),
      amount: Number(this.positionForm.amount),
      institution: this.positionForm.institution.trim(),
      notes: this.positionForm.notes.trim()
    };

    const editingId = this.editingPositionId;

    const request = editingId
      ? this.positionService.updatePosition(editingId, position)
      : this.positionService.createPosition(position);

    request.subscribe({
      next: (savedPosition) => {

        if (editingId) {
          this.positions = this.positions.map(p =>
            p.id === editingId ? savedPosition : p
          );

          this.successMessage =
            'Posizione aggiornata correttamente!';

        } else {
          this.positions = [
            ...this.positions,
            savedPosition
          ];

          this.successMessage =
            'Posizione aggiunta correttamente!';
        }
        
        this.showPositionModal = false;
        this.cancelPositionEdit();
      },

      error: (error) => {
        console.error(error);
        this.errorMessage =
          'Errore durante il salvataggio della posizione.';
      }
    });
  }

  // ==========================
  // MODIFICA POSIZIONE
  // ==========================

  editPosition(position: Position): void {
    if (!position.id) {
      return;
    }

    this.editingPositionId = position.id;

    this.positionForm = {
      name: position.name,
      institution: position.institution || '',
      pillar: position.pillar,
      amount: position.amount,
      notes: position.notes || ''
    };

    this.errorMessage = '';
    this.showPositionModal = true;
  }

  cancelPositionEdit(): void {
    this.editingPositionId = null;
    this.positionForm = this.emptyPositionForm();
  }

  // ==========================
  // ELIMINAZIONE POSIZIONE
  // ==========================

  deletePosition(id?: string): void {
    if (!id) {
      return;
    }

    this.positionService.deletePosition(id).subscribe({
      next: () => {
        this.positions = this.positions.filter(
          position => position.id !== id
        );

        if (this.editingPositionId === id) {
          this.cancelPositionEdit();
        }

        this.successMessage =
          'Posizione eliminata correttamente!';
      },

      error: (error) => {
        console.error(error);
        this.errorMessage =
          'Errore durante l’eliminazione della posizione.';
      }
    });
  }

  // ==========================
  // TRANSAZIONI
  // ==========================

  loadTransactions(): void {
    this.loading = true;

    this.transactionService.getTransactions().subscribe({
      next: (transactions) => {
        this.transactions = transactions;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage =
          'Impossibile caricare le uscite.';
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
      !this.newTransaction.category.trim() ||
      !this.newTransaction.date
    ) {
      this.errorMessage = 'Compila tutti i campi obbligatori.';
      return;
    }

    const editingId = this.editingTransactionId;

    const request = editingId
      ? this.transactionService.updateTransaction(editingId, this.newTransaction)
      : this.transactionService.createTransaction(this.newTransaction);

    request.subscribe({
      next: (savedTransaction) => {

        if (editingId) {
          this.transactions = this.transactions.map(t =>
            t.id === editingId ? savedTransaction : t
          );
          this.successMessage = 'Transazione aggiornata!';
        } else {
          this.transactions = [savedTransaction, ...this.transactions];
          this.successMessage = 'Transazione aggiunta!';
        }

        this.closeTransactionModal();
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

        this.successMessage = 'Transazione eliminata!';
      },

      error: (error) => {
        console.error(error);
        this.errorMessage =
          'Errore durante l’eliminazione.';
      }
    });
  }

  getTotal(type: 'INCOME' | 'EXPENSE'): number {
    return this.transactions
      .filter(transaction => transaction.type === type)
      .reduce(
        (total, transaction) => total + transaction.amount,
        0
      );
  }

  // ==========================
  // RAGGRUPPAMENTO TRANSAZIONI
  // ==========================

  get groupedTransactions(): YearGroup[] {

    const years = new Map<
      number,
      Map<number, Transaction[]>
    >();

    for (const transaction of this.transactions) {

      const dateParts = transaction.date
        .substring(0, 10)
        .split('-');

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

        const monthGroups: MonthGroup[] =
          Array.from(months.entries())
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

  closePositionModal(): void {
    this.showPositionModal = false;
    this.cancelPositionEdit();
  }

  openTransactionModal(): void {
    this.editingTransactionId = null;

    this.newTransaction = {
      description: '',
      amount: 0,
      type: 'EXPENSE',
      category: '',
      date: this.getToday(),
      notes: ''
    };

    this.errorMessage = '';
    this.showTransactionModal = true;
  }

  closeTransactionModal(): void {
    this.showTransactionModal = false;
    this.editingTransactionId = null;

    this.newTransaction = {
      description: '',
      amount: 0,
      type: 'EXPENSE',
      category: '',
      date: this.getToday(),
      notes: ''
    };
  }

  editTransaction(transaction: Transaction): void {
    if (!transaction.id) {
      return;
    }

    this.editingTransactionId = transaction.id;

    this.newTransaction = {
      ...transaction,
      notes: transaction.notes || ''
    };

    this.errorMessage = '';
    this.showTransactionModal = true;
  }

}
