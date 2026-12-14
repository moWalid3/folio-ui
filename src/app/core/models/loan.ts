import { BookSummary } from './book';
import { LoanStatus } from './loan-status';
import { ReadMember } from './member';

export interface ReadLoan {
  id: number;
  loanDate: string;
  dueDate: string;
  returnDate: string | null;
  status: LoanStatus;
  book: BookSummary;
  member: Pick<ReadMember, 'id' | 'firstName' | 'lastName'>;
}