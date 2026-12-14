import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from '../core/models/library.models';

export function apiErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse))
    return 'Something unexpected happened. Please try again.';
  if (error.status === 0)
    return 'The library server could not be reached. Check the API is running at https://localhost:7145.';
  const problem = error.error as ProblemDetails | string | null;
  if (typeof problem === 'object' && problem) {
    const fieldErrors = Object.values(problem.errors ?? {}).flat();
    return fieldErrors[0] ?? problem.detail ?? problem.title ?? `Request failed (${error.status}).`;
  }
  return typeof problem === 'string' && problem ? problem : `Request failed (${error.status}).`;
}
