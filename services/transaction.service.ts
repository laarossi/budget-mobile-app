import { api } from './api';
import { TransactionDirection, TransactionStatus } from '@/constants';

export interface TransactionResponse {
  id: string; // UUID
  bankAccountId: string | null; // UUID, nullable for manual
  direction: TransactionDirection;
  amount: number;
  currency: string;
  date: string; // ISO-8601-DATETIME
  merchant: string;
  description?: string;
  status: TransactionStatus;
  isExternal: boolean;
  budgetId?: string;
  debtId?: string;
  savingGoalId?: string;
  incomeId?: string;
  recurringExpenseId?: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRequest {
  bankAccountId: string | null;
  incomeId?: string;
  direction: TransactionDirection;
  amount: number;
  date: string;
  merchant: string;
  description?: string;
  status: TransactionStatus;
  budgetId?: string;
  debtId?: string;
  savingGoalId?: string;
}

export interface TransactionSummaryResponse {
  totalIn: number;
  totalOut: number;
}

export const transactionService = {
  getTransactionSummary: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<TransactionSummaryResponse>(`/transactions/summary${queryString ? `?${queryString}` : ''}`);
  },

  getTransactions: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<TransactionResponse[]>(`/transactions${queryString ? `?${queryString}` : ''}`);
  },
  
  getTransaction: (id: string) => api.get<TransactionResponse>(`/transactions/${id}`),

  createTransaction: (data: TransactionRequest) =>
    api.post<TransactionResponse>('/transactions', data),

  updateTransaction: (id: string, data: TransactionRequest) =>
    api.put<TransactionResponse>(`/transactions/${id}`, data),

  deleteTransaction: (id: string) =>
    api.delete<void>(`/transactions/${id}`),
};
