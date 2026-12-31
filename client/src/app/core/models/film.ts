import { WatchEntry } from './watch-entry';

export interface Film {
  id: string;
  tmdbId?: number;
  title: string;
  posterUrl: string;
  releaseYear: number;
  genre: string;
  director: string;
  duration: number;
  plot: string;
  watchHistory: WatchEntry[];
  isCineForum: boolean;
}