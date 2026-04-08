import { api } from './api';
import { OnboardingStatus, AuthMethod } from '@/constants';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  authMethod: AuthMethod;
  currency: string;
  country: string;
  gender: string;
  birthDate: string;
  timezone: string;
  onboardingStatus: OnboardingStatus;
}

export interface AuthResponse {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  onboardingStatus: OnboardingStatus;
}

export interface AuthUserResponse {
  user: User;
  auth: AuthResponse;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  timezone: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export const authService = {
  register: (data: CreateUserRequest) => 
    api.post<AuthUserResponse>('/auth/register', data),
  
  login: (data: LoginRequest) => 
    api.post<AuthResponse>('/auth/login', data),
};
