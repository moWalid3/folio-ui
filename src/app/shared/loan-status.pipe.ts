import { Pipe, PipeTransform } from '@angular/core';
import { LoanStatus } from '../core/models/library.models';

@Pipe({ name: 'loanStatus' })
export class LoanStatusPipe implements PipeTransform {
  transform(status: LoanStatus): string {
    return LoanStatus[status] ?? 'Unknown';
  }
}
