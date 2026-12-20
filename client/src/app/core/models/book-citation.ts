export interface BookQuote {
  id: string;
  text: string;
  page?: number;
  note: string;
}

export interface ReadBook {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  finishedDate: string;
  category: string;
  pages?: number;
  personalNotes: string;
  quotes: BookQuote[];
}