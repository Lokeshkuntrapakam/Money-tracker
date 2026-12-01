import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LocalSession } from '../../core/local-session';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule],
  templateUrl: './auth-page.html',
  styleUrl: './auth-page.css',
})
export class AuthPage {
  readonly session = inject(LocalSession);
  private readonly router = inject(Router);
  readonly nameForm = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),
  });

  createProfile(): void {
    if (this.nameForm.invalid) {
      this.nameForm.controls.fullName.markAsTouched();
      return;
    }
    if (this.session.createProfile(this.nameForm.controls.fullName.value)) {
      void this.router.navigateByUrl('/dashboard');
    }
  }

  continue(): void {
    if (this.session.continue()) void this.router.navigateByUrl('/dashboard');
  }
}
