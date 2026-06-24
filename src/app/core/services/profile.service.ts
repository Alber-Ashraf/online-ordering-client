import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserProfileDto, UpdateUserProfileDto } from '../../models/profile.model';
import { ApiResponse } from '../../models/category.model'; 

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/UserProfile/me`;

  getProfile(): Observable<ApiResponse<UserProfileDto>> {
    return this.http.get<ApiResponse<UserProfileDto>>(this.baseUrl);
  }

  updateProfile(payload: UpdateUserProfileDto): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(this.baseUrl, payload);
  }
}