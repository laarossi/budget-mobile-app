import { api } from './api';
import { BudgetCategory, Period, Status } from '@/constants';
import { TransactionResponse } from './transaction.service';

export interface Budget {
  id: string;
  name: string;
  category: BudgetCategory;
  period: Period;
  limitAmount: number;
  totalSpent: number;
  month: number;
  year: number;
  status: Status;
  deleted: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetMetadataResponse {
  id: string;
  name: string;
  category: BudgetCategory;
  period: Period;
  limitAmount: number;
  status: Status;
  deleted: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type BudgetDeletionStrategy = 
  | 'ONLY_BUDGET' 
  | 'BUDGET_AND_CURRENT_MONTH_TRANSACTIONS' 
  | 'BUDGET_AND_ALL_TRANSACTIONS';

export interface BudgetDeletionRequest {
  strategy: BudgetDeletionStrategy;
}

export interface CreateBudgetRequest {
  name: string;
  category: BudgetCategory;
  period: Period;
  limitAmount: number;
  month?: number;
  year?: number;
  notes?: string;
}

export interface UpdateBudgetRequest extends CreateBudgetRequest {}

export const budgetService = {
  getBudgets: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<Budget[]>(`/budgets${queryString ? `?${queryString}` : ''}`);
  },
  
  getBudget: (id: string, month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<Budget>(`/budgets/${id}${queryString ? `?${queryString}` : ''}`);
  },

  createBudget: (data: CreateBudgetRequest) => 
    api.post<Budget>('/budgets', data),
  
  updateBudget: (id: string, data: UpdateBudgetRequest) => 
    api.put<Budget>(`/budgets/${id}`, data),
  
  deleteBudget: (id: string, strategy?: BudgetDeletionStrategy) => 
    api.delete<{ message: string }>(`/budgets/${id}`, strategy ? { strategy } : undefined),
  
  getBudgetTransactions: (id: string, month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return api.get<TransactionResponse[]>(`/budgets/${id}/transactions${queryString ? `?${queryString}` : ''}`);
  },

  getAiPrompt: () => 
    api.get<{ prompt: string }>('/budgets/ai-prompt'),

  getBudgetMetadata: () =>
    api.get<BudgetMetadataResponse[]>('/budget-definitions'),

  getBudgetMetadataById: (id: string) =>
    api.get<BudgetMetadataResponse>(`/budget-definitions/${id}`),
};
