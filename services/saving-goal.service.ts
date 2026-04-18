import { api } from './api';
import { TransactionResponse } from './transaction.service';

export interface SavingGoalResponse {
  id: string; // UUID
  name: string;
  targetAmount: number; // BigDecimal in backend
  targetDate: string; // LocalDate (ISO-8601)
  startDate: string; // LocalDate (ISO-8601)
  initialAmount: number; // BigDecimal in backend
  totalSaved: number; // Sum of all transactions linked to this goal
  totalSavedInPeriod: number; // Sum of all transactions linked to this goal in the requested period
  totalSavedUntilPeriodInclusive: number; // Sum of all transactions linked to this goal until the end of the requested period
  deleted: boolean;
  createdAt: string; // OffsetDateTime
  updatedAt: string; // OffsetDateTime
}

export type SavingGoalDeletionStrategy = 
  | 'ONLY_SAVING_GOAL' 
  | 'SAVING_GOAL_AND_CURRENT_MONTH_TRANSACTIONS' 
  | 'SAVING_GOAL_AND_ALL_TRANSACTIONS';

export interface SavingGoalDeletionRequest {
  strategy: SavingGoalDeletionStrategy;
}

export interface CreateSavingGoalRequest {
  name: string; // Required
  targetAmount: number; // Required, Positive
  targetDate?: string | null; // Optional
  startDate?: string | null; // Optional
  initialAmount?: number | null; // Optional
}

export interface UpdateSavingGoalRequest {
  name: string; // Required
  targetAmount: number; // Required, Positive
  targetDate?: string | null; // Optional
  startDate?: string | null; // Optional
  initialAmount?: number | null; // Optional
}

export const savingGoalService = {
  getGoals: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<SavingGoalResponse[]>(`/saving-goals${queryString ? `?${queryString}` : ''}`);
  },
  createGoal: (data: CreateSavingGoalRequest) =>
    api.post<SavingGoalResponse>('/saving-goals', data),

  updateGoal: (id: string, data: UpdateSavingGoalRequest) =>
    api.put<SavingGoalResponse>(`/saving-goals/${id}`, data),

  deleteGoal: (id: string, strategy?: SavingGoalDeletionStrategy) =>
    api.delete<void>(`/saving-goals/${id}`, strategy ? { strategy } : undefined),
  
  getSavingGoalTransactions: (id: string, month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<TransactionResponse[]>(`/saving-goals/${id}/transactions${queryString ? `?${queryString}` : ''}`);
  },
};
