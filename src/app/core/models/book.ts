import { AuthorSummary } from './author';

export interface BookSummary {
  id: number;
  title: string;
}

export interface ReadBook {
  id: number;
  title: string;
  availableCopies: number;
  totalCopies: number;
  categoryId: number;
  categoryName: string;
  authors: AuthorSummary[];
}