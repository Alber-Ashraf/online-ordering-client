import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatButtonModule, MatInputModule, MatCardModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private tokenService = inject(TokenService); 
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  public isLoading = signal(false);

  public loginForm: FormGroup = this.fb.group({
    userName: ['', [Validators.required]], 
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading.set(true);

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.snackBar.open('Welcome back!', 'Close', { duration: 3000 });
        
        const decodedToken = this.tokenService.getDecodedToken();
        const userRole = decodedToken?.role || decodedToken?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

        if (userRole === 'Administrator') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/']);
        }

        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Login Error:', err);
        const errorMsg = err.error?.Message || err.error?.message || err.message || 'Login failed.';
        this.snackBar.open(errorMsg, 'Close', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }
}