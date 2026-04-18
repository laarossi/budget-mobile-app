import { api } from './api';
import { ExpenseCategory, Period } from '@/constants';

export interface RecurringExpenseResponse {
    id: string; // UUID
    name: string;
    category: ExpenseCategory;
    amount: number;
    nextPaymentDate: string; // ISO-8601 OffsetDateTime
    frequency: Period;
    notes?: string;
    budgetId?: string; // Associated budget ID
    bankAccountId?: string; // Associated bank account ID
    userId: string; // Owner of the expense
    deleted: boolean;
    createdAt: string;
    updatedAt: string;
}

export type RecurringExpenseDeletionStrategy = 
  | 'ONLY_RECURRING' 
  | 'RECURRING_AND_CURRENT_MONTH_TRANSACTIONS' 
  | 'RECURRING_AND_ALL_TRANSACTIONS';

export interface RecurringExpenseDeletionRequest {
    strategy: RecurringExpenseDeletionStrategy;
}

export interface CreateRecurringExpenseRequest {
    name: string;
    category: ExpenseCategory;
    amount: number;
    nextPaymentDate: string; // ISO-8601 OffsetDateTime
    frequency: Period;
    notes?: string;
    budgetId?: string; // Optional budget association
    bankAccountId?: string; // Optional bank account association
    recordMostRecentPaymentInCurrentMonth?: boolean;
}

export interface UpdateRecurringExpenseRequest extends CreateRecurringExpenseRequest {
    updateTransactions?: boolean;
}

const API_BASE_URL = '/recurring-expenses';

export const recurringExpenseService = {
  // Get all recurring expenses
  getAll: () => api.get<RecurringExpenseResponse[]>(`${API_BASE_URL}`),

  // Get by ID
  getById: (id: string) => api.get<RecurringExpenseResponse>(`${API_BASE_URL}/${id}`),

  // Create new
  create: (data: CreateRecurringExpenseRequest) => api.post<RecurringExpenseResponse>(`${API_BASE_URL}`, data),

  // Update
  update: (id: string, data: UpdateRecurringExpenseRequest) => api.put<RecurringExpenseResponse>(`${API_BASE_URL}/${id}`, data),

  // Delete
  delete: (id: string, strategy?: RecurringExpenseDeletionStrategy) => 
    api.delete<{ message: string }>(`${API_BASE_URL}/${id}`, strategy ? { strategy } : undefined),

  // Get AI Prompt
  getAiPrompt: () => api.get<{ prompt: string }>(`${API_BASE_URL}/ai-prompt`),
};
