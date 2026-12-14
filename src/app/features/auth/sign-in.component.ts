import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { AuthService } from '../../core/services/auth.service';
import { apiErrorMessage } from '../../shared/api-error';

@Component({
  selector: 'app-sign-in',
  imports: [FormsModule, ButtonModule],
  template: `
    <section class="page-content auth-page">
      <div class="auth-layout">
        <div class="auth-art">
          <span class="auth-art-label">FOLIO · A PLACE FOR READERS</span>
          <div class="auth-orbit"></div>
          <div class="auth-book-stack"><span></span><span></span><span></span></div>
          <i class="pi pi-book-open"></i>
          <p>“A library is not a luxury<br />but one of the necessities<br />of life.”</p>
          <small>HENRY WARD BEECHER</small>
        </div>
        <div class="auth-form-wrap">
          <p class="eyebrow">YOUR LIBRARY, YOUR WAY</p>
          <h1>{{ registering() ? 'Join the library.' : 'Welcome back.' }}</h1>
          <p class="auth-intro">
            {{
              registering()
                ? 'Make room for a little more wonder.'
                : 'Sign in to pick up where your next story begins.'
            }}
          </p>
          <form class="auth-form" (ngSubmit)="submit()">
            @if (registering()) {
              <div class="name-fields">
                <label
                  >First name<input
                    name="firstName"
                    [(ngModel)]="firstName"
                    required
                    maxlength="50"
                    autocomplete="given-name"
                    placeholder="Jane" /></label
                ><label
                  >Last name<input
                    name="lastName"
                    [(ngModel)]="lastName"
                    required
                    maxlength="50"
                    autocomplete="family-name"
                    placeholder="Reader"
                /></label>
              </div>
            }
            <label
              >Email address<input
                name="email"
                [(ngModel)]="email"
                required
                maxlength="300"
                type="email"
                autocomplete="email"
                placeholder="you@example.com"
            /></label>
            <label
              >Password<input
                name="password"
                [(ngModel)]="password"
                required
                minlength="6"
                type="password"
                autocomplete="{{ registering() ? 'new-password' : 'current-password' }}"
                placeholder="At least 6 characters"
            /></label>
            <p class="password-hint">
              <i class="pi pi-info-circle"></i> Include uppercase and lowercase letters, a number,
              and a symbol.
            </p>
            @if (error()) {
              <div class="inline-alert"><i class="pi pi-exclamation-circle"></i>{{ error() }}</div>
            }
            <p-button
              [label]="registering() ? 'Create my member account' : 'Sign in to Folio'"
              [icon]="registering() ? 'pi pi-user-plus' : 'pi pi-arrow-right'"
              iconPos="right"
              type="submit"
              [loading]="loading()"
              [disabled]="
                !email ||
                !passwordValid() ||
                (registering() && (!firstName.trim() || !lastName.trim()))
              "
            />
          </form>
          <p class="auth-switch">
            {{ registering() ? 'Already a member?' : 'New to the library?' }}
            <button (click)="registering.update((value) => !value); error.set('')">
              {{ registering() ? 'Sign in' : 'Create a member account' }}
            </button>
          </p>
          <p class="auth-footnote">
            <i class="pi pi-lock"></i> Your account is protected by secure library access.
          </p>
        </div>
      </div>
    </section>
  `,
})
export class SignInComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly registering = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  email = '';
  password = '';
  firstName = '';
  lastName = '';

  passwordValid(): boolean {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{6,}$/.test(this.password);
  }

  submit(): void {
    this.error.set('');
    this.loading.set(true);
    if (this.registering()) {
      this.auth
        .registerMember({
          firstName: this.firstName.trim(),
          lastName: this.lastName.trim(),
          email: this.email.trim(),
          password: this.password,
        })
        .subscribe({
          next: () => {
            this.registering.set(false);
            this.loading.set(false);
            this.password = '';
            this.error.set('Account created. Sign in with your new credentials.');
          },
          error: (error: unknown) => {
            this.error.set(apiErrorMessage(error));
            this.loading.set(false);
          },
        });
      return;
    }
    this.auth.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/');
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
