export interface LoginDto {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  roles?: string[];
}

export interface AuthResponse {
  token: string;
  expiresAt?: string;
  refreshToken?: string;
  user?: UserProfile;
}


