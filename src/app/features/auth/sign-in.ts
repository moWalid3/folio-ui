import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { apiErrorMessage } from '../../core/helpers/api-error';
import { AuthService } from '../../core/services/auth';
import { InlineAlertComponent } from '../../shared/inline-alert/inline-alert';

@Component({
  selector: 'app-sign-in',
  imports: [FormsModule, ButtonModule, InputTextModule, InlineAlertComponent],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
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
