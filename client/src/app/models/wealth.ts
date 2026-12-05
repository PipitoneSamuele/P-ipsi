export interface Wealth {
  id?: string;
  amount: number;
  updatedAt: string | null;
  history: {
    amount: number;
    updatedAt: string;
  }[];
}