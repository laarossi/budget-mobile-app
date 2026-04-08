import { api } from './api';
import { BankAccountType } from '@/constants';

export interface BankAccountResponse {
  id: string;
  name: string;
  type: BankAccountType;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export interface AddBankAccountRequest {
  name: string;
  type: BankAccountType;
  balance?: number;
}

export const bankAccountService = {
  getAccounts: () => api.get<BankAccountResponse[]>('/bank-accounts'),

  createAccount: (data: AddBankAccountRequest) =>
    api.post<BankAccountResponse>('/bank-accounts', data),

  updateAccount: (id: string, data: AddBankAccountRequest) =>
    api.put<BankAccountResponse>(`/bank-accounts/${id}`, data),

  deleteAccount: (id: string) =>
    api.delete<void>(`/bank-accounts/${id}`),

  getAiPrompt: () =>
    api.get<{ prompt: string }>('/bank-accounts/ai-prompt', { priority: 'low' } as RequestInit),
};
