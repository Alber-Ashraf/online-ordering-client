import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatButtonModule, MatInputModule, MatCardModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  public isLoading = signal(false);

  // FIX: Updated to perfectly match your C# DTO
  public registerForm: FormGroup = this.fb.group({
    FullName: ['', [Validators.required, Validators.minLength(3)]],
    UserName: ['', [Validators.required, Validators.minLength(3)]], 
    Email: ['', [Validators.required, Validators.email]],
    Password: ['', [Validators.required, Validators.minLength(6)]],
    ConfirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('Password')?.value;
    const confirmPassword = group.get('ConfirmPassword')?.value;
    return password === confirmPassword ? null : { passwordsMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);

    // Strip out ConfirmPassword so we only send the exact 4 fields C# wants
    const { ConfirmPassword, ...payload } = this.registerForm.value;

    this.authService.register(payload).subscribe({
      next: (res) => {
        if (res?.Succeeded === false) {
          this.snackBar.open(res.Message || 'Registration failed', 'Close', { duration: 4000 });
          this.isLoading.set(false);
          return;
        }

        this.snackBar.open('Registration successful! Please log in.', 'Close', { duration: 4000 });
        this.router.navigate(['/auth/login']);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Registration Error:', err);
        const errorMsg = err.error?.Message || err.error?.message || err.message || 'Registration failed.';
        this.snackBar.open(errorMsg, 'Close', { duration: 5000 });
        this.isLoading.set(false);
      }
    });
  }
}