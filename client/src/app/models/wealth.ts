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


export type PillarType =
  | 'LIQUIDITY'
  | 'DEPOSITS'
  | 'BONDS'
  | 'STOCKS_ETF';

export interface Position {
  id?: string;
  name: string;
  institution: string;
  pillar: PillarType;
  amount: number;
  notes: string;
  updatedAt?: string;
}

export interface Pillar {
  id: PillarType;
  name: string;
  subtitle: string;
  description: string;
  color: string;
}
