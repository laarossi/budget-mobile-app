import { api } from './api';

export interface AlertResponse {
  id: string; // UUID
  name: string;
  budgetId: string | null; // UUID
  debtId: string | null; // UUID
  savingGoalId: string | null; // UUID
  bankAccountId: string | null; // UUID
  threshold: number; // BigDecimal in backend, number in TS
  lastTriggeredAt: string | null; // ISO-8601 string
  createdAt: string; // ISO-8601 string
  updatedAt: string; // ISO-8601 string
}

export interface AlertRequest {
  name: string;
  budgetId?: string; // UUID
  debtId?: string; // UUID
  savingGoalId?: string; // UUID
  bankAccountId?: string; // UUID
  threshold: number;
}

export const alertService = {
  getAlerts: () => api.get<AlertResponse[]>('/alerts'),

  createAlert: (request: AlertRequest) => api.post<AlertResponse>('/alerts', request),

  deleteAlert: (id: string) => api.delete<void>(`/alerts/${id}`),
};
