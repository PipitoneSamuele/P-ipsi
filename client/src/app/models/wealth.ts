import { Transaction } from "./transaction";

export interface Wealth {
  id?: string;
  amount: number;
  updatedAt: string | null;
  history: {
    amount: number;
    updatedAt: string;
  }[];
}

export interface MonthGroup {
  month: number;
  totalIncome: number;
  totalExpense: number;
  transactions: Transaction[];
}

export interface YearGroup {
  year: number;
  totalIncome: number;
  totalExpense: number;
  months: MonthGroup[];
}