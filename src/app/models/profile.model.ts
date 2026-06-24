export interface UserProfileDto {
  Id: string;
  FullName: string;
  UserName: string;
  Email: string;
  PhoneNumber: string | null;
}

export interface UpdateUserProfileDto {
  FullName: string;
  PhoneNumber: string | null;
}