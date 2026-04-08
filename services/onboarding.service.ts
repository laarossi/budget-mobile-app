import { api } from './api';
import { User } from './auth.service';
import { Budget, CreateBudgetRequest } from './budget.service';
import { IncomeSourceType, BankAccountType, Period } from '@/constants';

export interface UpdatePersonalInfoRequest {
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string;
  country: string;
  timezone: string;
}

export interface SetIncomeRequest {
  amount: number;
  name?: string;
  source: IncomeSourceType;
  frequency: Period;
  bankAccountId?: string;
  nextPaymentDate?: string;
  createPastTransaction?: boolean;
}

export interface Income {
  id: string;
  source: string;
  name?: string;
  amount: number;
  frequency: string;
}

export interface AddBankAccountRequest {
  name: string;
  type: BankAccountType;
  balance: number;
}

export interface BankAccount {
  id: string;
  name: string;
  type: string;
  balance: number;
}

export const onboardingService = {
  updatePersonalInfo: (data: UpdatePersonalInfoRequest) =>
    api.post<User>('/onboarding/personal-info', data),

  setIncome: (data: SetIncomeRequest) =>
    api.post<Income>('/incomes', data),

  skipIncome: () =>
    api.post<User>('/onboarding/income/skip', {}),

  addBankAccount: (data: AddBankAccountRequest) =>
    api.post<BankAccount>('/onboarding/account', data),

  skipAccount: () =>
    api.post<User>('/onboarding/account/skip', {}),

  createBudget: (data: CreateBudgetRequest) =>
    api.post<Budget>('/onboarding/budget', data),

  deleteIncome: (id: string) =>
    api.delete<void>(`/incomes/${id}`),

  completeOnboarding: () =>
    api.post<User>('/onboarding/complete', {}),
};
