// DTOs para autenticación que coinciden con el backend

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user?: UserInfo;
}

export interface UserInfo {
  id?: string;
  email?: string;
  createdAt: Date;
}

export interface ApiError {
  message: string;
  errors?: { [key: string]: string[] };
}
