
export type CoinType = 'ordinary' | 'commemorative';
export type CoinStatus = 'possessed' | 'missing';

export interface Coin {
  id: number;
  country: string;
  year: number;
  value: string;
  type: CoinType;
  status: CoinStatus;
  theme: string;
  color: string;
  symbol: string;
  imageUrl?: string;
}

export interface NewCoin {
  country: string;
  year: number;
  value: string;
  type: CoinType;
  theme: string;
  color: string;
  symbol: string;
  imageUrl: string;
}
