import { ApiError } from '@/services/api-types';
import { useError } from '@/context/ErrorContext';
import { useCallback } from 'react';

/**
 * A hook that provides a wrapper for API calls with built-in error handling.
 * - Displays a modal with a customizable title for all errors
 */
export function useApiWrapper() {
  const { handleError } = useError();

  const wrapApiCall = useCallback(async <T>(
    apiCall: Promise<T> | (() => Promise<T>),
    errorTitle?: string,
    scope?: string
  ): Promise<T | undefined> => {
    try {
      let result;
      if (typeof apiCall === 'function') {
        result = await apiCall();
      } else {
        result = await apiCall;
      }
      
      // If result is undefined, return true to indicate success for void functions
      return result === undefined ? (true as unknown as T) : result;
    } catch (error) {
      if (error instanceof ApiError) {
        // We now handle all errors (including 500s) through the standard handleError
        // which uses the ErrorModal. No more redirecting to /error-page.
      }

      // Default error handling (shows modal)
      await handleError(error, errorTitle, scope);
      return undefined;
    }
  }, [handleError]);

  return { wrapApiCall };
}
