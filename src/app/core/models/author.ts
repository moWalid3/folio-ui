import { BookSummary } from './book';

export interface AuthorSummary {
  id: number;
  firstName: string;
  lastName: string;
}

export interface ReadAuthor {
  id: number;
  firstName: string;
  lastName: string;
  yearOfBirth: number | null;
}

export interface ReadAuthorDetail extends ReadAuthor {
  books: BookSummary[];
}