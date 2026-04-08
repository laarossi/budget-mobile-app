import { api } from './api';
import { DebtType, Status as DebtStatus } from '@/constants';
import { TransactionResponse } from './transaction.service';

export interface DebtResponse {
  id: string; // UUID
  bankAccountId: string; // UUID of the linked bank account
  lender: string;
  type: DebtType;
  originalAmount: number;
  totalPaid: number; // Sum of all transactions linked to this debt
  totalPaidUntilPeriodInclusive: number; // Sum of all transactions linked to this debt up to the end of the requested period
  totalPaidInPeriod: number; // Sum of all transactions linked to this debt in the requested period
  status: DebtStatus;
  createdAt: string; // ISO OffsetDateTime
  updatedAt: string; // ISO OffsetDateTime
}

export interface CreateDebtRequest {
  bankAccountId?: string | null;
  lender?: string;
  type: DebtType; // Required
  originalAmount: number; // Required
  status?: DebtStatus; // Defaults to ACTIVE if not provided
}

export interface UpdateDebtRequest {
  bankAccountId?: string | null;
  lender?: string;
  type: DebtType; // Required
  originalAmount: number; // Required
  status: DebtStatus; // Required
}

export const debtService = {
  getDebts: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<DebtResponse[]>(`/debts${queryString ? `?${queryString}` : ''}`);
  },

  createDebt: (data: CreateDebtRequest) =>
    api.post<DebtResponse>('/debts', data),

  updateDebt: (id: string, data: UpdateDebtRequest) =>
    api.put<DebtResponse>(`/debts/${id}`, data),

  deleteDebt: (id: string) =>
    api.delete<void>(`/debts/${id}`),

  getDebtTransactions: (id: string, month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<TransactionResponse[]>(`/debts/${id}/transactions${queryString ? `?${queryString}` : ''}`);
  },
};
