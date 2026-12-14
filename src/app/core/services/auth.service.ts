import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LibraryRole, ReadMember } from '../models/library.models';
import { ApiService } from './api.service';

const TOKEN_KEY = 'folio_access_token';

interface JwtClaims {
  sub?: string;
  email?: string;
  role?: string | string[];
  roles?: string | string[];
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'?: string | string[];
  exp?: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly tokenState = signal(this.readStoredToken());
  readonly token = this.tokenState.asReadonly();
  readonly claims = computed(() => this.decode(this.tokenState()));
  readonly role = computed<LibraryRole | null>(() => {
    const claims = this.claims();
    const role =
      claims?.role ??
      claims?.roles ??
      claims?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    const values = Array.isArray(role) ? role : [role];
    return values.includes('Librarian') ? 'Librarian' : values.includes('Member') ? 'Member' : null;
  });
  readonly isAuthenticated = computed(() => this.tokenState() !== null);
  readonly isLibrarian = computed(() => this.role() === 'Librarian');

  login(email: string, password: string): Observable<string> {
    return this.api.loginToken(email, password).pipe(tap((token) => this.storeToken(token)));
  }

  registerMember(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }): Observable<ReadMember> {
    return this.api.post<ReadMember>('/authentication/register', payload);
  }

  registerLibrarian(payload: { email: string; password: string }): Observable<void> {
    return this.api.post<void>('/authentication/register-librarian', payload);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenState.set(null);
    void this.router.navigateByUrl('/sign-in');
  }

  private storeToken(token: string): void {
    const cleanToken = token.trim().replace(/^"|"$/g, '');
    localStorage.setItem(TOKEN_KEY, cleanToken);
    this.tokenState.set(cleanToken);
  }

  private readStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    const token = localStorage.getItem(TOKEN_KEY);
    const claims = token ? this.decode(token) : null;
    if (claims?.exp && claims.exp * 1000 <= Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return token;
  }

  private decode(token: string | null): JwtClaims | null {
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(normalized)) as JwtClaims;
    } catch {
      return null;
    }
  }
}
