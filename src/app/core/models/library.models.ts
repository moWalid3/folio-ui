export interface AuthorSummary {
  id: number;
  firstName: string;
  lastName: string;
}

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

export interface ReadAuthor {
  id: number;
  firstName: string;
  lastName: string;
  yearOfBirth: number | null;
}

export interface ReadAuthorDetail extends ReadAuthor {
  books: BookSummary[];
}

export interface ReadCategory {
  id: number;
  name: string;
}

export interface ReadMember {
  id: number;
  firstName: string;
  lastName: string;
  isActive: boolean;
}

export enum LoanStatus {
  Active = 0,
  Returned = 1,
  Overdue = 2,
}

export interface ReadLoan {
  id: number;
  loanDate: string;
  dueDate: string;
  returnDate: string | null;
  status: LoanStatus;
  book: BookSummary;
  member: Pick<ReadMember, 'id' | 'firstName' | 'lastName'>;
}

export interface PageResult<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
  responseTimeMs: number | null;
}

export interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export type LibraryRole = 'Member' | 'Librarian';
