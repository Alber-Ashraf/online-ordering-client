import { Component, OnInit, inject, DestroyRef, ChangeDetectorRef } from '@angular/core'; // <-- Import ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProfileService } from '../../../core/services/profile.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserProfileDto } from '../../../models/profile.model';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, 
    MatCardModule, MatFormFieldModule, MatInputModule, 
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.scss']
})
export class ProfilePageComponent implements OnInit {
  private fb = inject(FormBuilder);
  private profileService = inject(ProfileService);
  private notification = inject(NotificationService);
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService); 
  private cdr = inject(ChangeDetectorRef); // <-- Inject CDR
  
  isLoading = true;
  isUpdating = false;
  userProfile: UserProfileDto | null = null;

  profileForm: FormGroup = this.fb.group({
    FullName: ['', [Validators.required, Validators.minLength(3)]],
    PhoneNumber: ['', [Validators.pattern('^[0-9]{10,15}$')]] 
  });

  ngOnInit(): void {
    this.fetchProfile();
  }

  fetchProfile(): void {
    this.profileService.getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.userProfile = res.Data;
          
          if (this.userProfile) {
            this.profileForm.patchValue({
              FullName: this.userProfile.FullName,
              PhoneNumber: this.userProfile.PhoneNumber
            });
          }

          this.profileForm.enable();
          this.isLoading = false;
          this.cdr.detectChanges(); // <-- Force redraw
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges(); // <-- Force redraw
        }
      });
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;

    this.isUpdating = true;
    this.profileForm.disable(); 

    const payload = this.profileForm.value;

    this.profileService.updateProfile(payload).subscribe({
      next: () => {
        this.notification.success('Profile updated successfully!');
        this.isUpdating = false;
        this.profileForm.enable();
        
        if (this.userProfile) {
          this.userProfile.FullName = payload.FullName;
          this.userProfile.PhoneNumber = payload.PhoneNumber;
        }
        this.cdr.detectChanges(); 
      },
      error: () => {
        this.isUpdating = false;
        this.profileForm.enable();
        this.cdr.detectChanges(); 
      }
    });
  }
}