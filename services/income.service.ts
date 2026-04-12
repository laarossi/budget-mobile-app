import { api } from './api';
import { IncomeSourceType, Period } from '@/constants';

export interface Income {
  id: string;
  bankAccountId: string;
  source: IncomeSourceType;
  name?: string;
  amount: number;
  frequency: Period;
  nextPaymentDate?: string;
  createdAt: string;
  updatedAt: string;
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

export const incomeService = {
  getIncomes: () => api.get<Income[]>('/incomes'),

  createIncome: (data: SetIncomeRequest) =>
    api.post<Income>('/incomes', data),

  updateIncome: (id: string, data: SetIncomeRequest) =>
    api.put<Income>(`/incomes/${id}`, data),

  deleteIncome: (id: string) =>
    api.delete<void>(`/incomes/${id}`),
};
