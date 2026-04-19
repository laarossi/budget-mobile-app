export interface ApiResponse<T = any> {
  message: string;
  data: T;                // The actual payload (e.g., User, AuthResponse, etc.)
  timestamp: string;      // ISO 8601 string (OffsetDateTime)
}

export interface ErrorResponse {
  code: string;           // Machine-readable error code (e.g., "VALIDATION_ERROR")
  message: string;        // Human-readable description
  errors?: {              // Map of field names to error messages (mostly for validation)
    [key: string]: string | string[];
  };
  timestamp: string;      // ISO 8601 string (OffsetDateTime)
}

export class ApiError extends Error {
  code: string;
  status?: number;
  errors?: { [key: string]: string | string[] };
  timestamp: string;

  constructor(errorResponse: ErrorResponse, status?: number) {
    let message = errorResponse.message;

    // Support validation errors by extracting the first field error if available
    if (errorResponse.code?.toUpperCase() === 'VALIDATION_ERROR' && 
        errorResponse.errors && 
        Object.keys(errorResponse.errors).length > 0) {
      const firstKey = Object.keys(errorResponse.errors)[0];
      const firstError = errorResponse.errors[firstKey];
      if (Array.isArray(firstError) && firstError.length > 0) {
        message = firstError[0];
      } else if (typeof firstError === 'string') {
        message = firstError;
      }
    }

    super(message);
    this.name = 'ApiError';
    this.code = (errorResponse.code || 'HTTP_ERROR').toLowerCase();
    this.status = status;
    this.errors = errorResponse.errors;
    this.timestamp = errorResponse.timestamp;
  }

  get isDuplicate() {
    return this.code === 'resource_duplicate';
  }

  get isValidationError() {
    return this.code === 'validation_error';
  }

  get isInternalError() {
    return this.code === 'internal_server_error';
  }

  get isUnauthenticated() {
    return this.code === 'unauthenticated' || this.code === 'unauthorized';
  }

  get isInvalidCredentials() {
    return this.code === 'invalid_credentials';
  }

  get isUserNotFound() {
    return this.code === 'user_not_found';
  }

  get isBudgetNotFound() {
    return this.code === 'budget_not_found';
  }

  get isIncomeNotFound() {
    return this.code === 'income_not_found';
  }
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AiConversation {
  id: string;
  createdAt: string;
  messages: AiMessage[];
}

export interface NotificationResponse {
  id: string;          // UUID
  title: string;       // Notification title
  message: string;     // Notification body text
  type: NotificationType;
  read: boolean;       // Read status
  createdAt: string;   // ISO-8601 string
}

export enum NotificationType {
  INFO = 'INFO',
  WARNING = 'WARNING',
  SUCCESS = 'SUCCESS',
}

export interface RegisterDeviceRequest {
  fcmToken: string;    // The FCM token from Firebase
}
