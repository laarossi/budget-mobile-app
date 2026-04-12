import { api } from './api';
import { User } from './auth.service';
import { Income } from './onboarding.service';

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string;
  country: string;
  timezone: string;
  currency: string;
}

export interface ProfileResponse {
  user: User;
  incomes: Income[];
}

export const userService = {
  getCurrentUser: () =>
    api.get<User>('/users/me'),
  getUserProfile: () =>
    api.get<ProfileResponse>('/users/profile'),
  updateUser: (data: UpdateUserRequest) =>
    api.put<User>('/users/me', data)
};
