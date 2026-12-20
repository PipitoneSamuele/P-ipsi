
export type BookStatus = 'possessed' | 'missing';

export interface Book {
  id: number;
  title: string;
  number: number;
  series: string;
  status: BookStatus;
  color: string;
  imageUrl?: string;
}

export interface NewBook {
  title: string;
  number: number;
  series: string;
  color: string;
  imageUrl?: string;
}
