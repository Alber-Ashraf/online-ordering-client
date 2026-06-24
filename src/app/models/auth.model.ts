export interface LoginCommand {
  UserName?: string;
  Password?: string;
}

export interface RegisterUserCommand {
  FullName?: string;
  UserName?: string;
  Email?: string;
  Password?: string;
}

export interface RefreshTokenCommand {
  UserId?: string;
  RefreshToken?: string;
}

export interface AuthResponse {
  data: {
    token: string;
    refreshToken: string;
  };
  succeeded: boolean;
  message: string;
}