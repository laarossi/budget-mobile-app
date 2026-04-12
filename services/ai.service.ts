import { api } from './api';
import { AiConversation } from './api-types';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { Platform } from "react-native";
import EventSource from 'react-native-sse';
import { globalShowError } from './error-handler';

const getBaseUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri;
  const localhost = debuggerHost?.split(':')[0];

  const host = Platform.OS === 'android' ? (localhost || '10.0.2.2') : (localhost || 'localhost');
  return `http://${host}:8787`;
};


const BASE_HOST = getBaseUrl();
const BASE_URL = `${BASE_HOST}/api`;
const TOKEN_KEY = 'auth_token';
const CHAT_ID_KEY = 'chat_id';

export const aiService = {
  getChatHistory: async (conversationId: string) => {
    return api.get<AiConversation>(`/ai/conversations/${conversationId}`);
  },

  getSavedConversationId: async () => {
    return SecureStore.getItemAsync(CHAT_ID_KEY);
  },

  saveConversationId: async (id: string) => {
    return SecureStore.setItemAsync(CHAT_ID_KEY, id);
  },

  clearSavedConversationId: async () => {
    return SecureStore.deleteItemAsync(CHAT_ID_KEY);
  },

  /**
   * Streams chat response using react-native-sse for better standard EventSource support.
   */
  streamChat: async (
    message: string,
    conversationId: string | null,
    onEvent: (type: string, data: any) => void,
    onError: (error: any) => void
  ) => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    const url = new URL(`${BASE_URL}/ai/chat/stream`);
    url.searchParams.append('message', message);
    if (conversationId) {
      url.searchParams.append('conversationId', conversationId);
    }

    const es = new EventSource(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const streamPromise = new Promise<void>((resolve, reject) => {
      es.addEventListener('open', () => {
        console.log('[AI Stream] SSE Connection opened');
      });

      const handleEvent = (event: any) => {
        if (event.data) {
          console.log(`[AI Stream] Event Name: ${event.type || 'message'}, Content:`, event.data);
          try {
            const parsed = JSON.parse(event.data);
            // Handle completion signals
            if (parsed.type === 'done' || parsed.type === 'completion') {
              es.close();
              resolve();
              return;
            }
            if (parsed.type === 'error') {
              // Same check for named error events
              try {
                const errorData = typeof parsed.content === 'string' ? JSON.parse(parsed.content) : parsed.content;
                if (errorData.code === 'UNAUTHORIZED' || errorData.status === 401) {
                  globalShowError('Session Expired', 'You need to authenticate again.', 'AUTHENTICATION_REQUIRED');
                }
              } catch (e) {}
            }
            // The new structure has { type: "string", content: "any" }
            onEvent(parsed.type || 'message', parsed.content);
          } catch (e) {
            // Handle raw [DONE] signal often sent by LLM backends
            if (event.data === '[DONE]') {
              es.close();
              resolve();
              return;
            }
            // Fallback for non-JSON data
            onEvent('message', event.data);
          }
        }
      };

      // Add listeners for all event names used by backend
      es.addEventListener('message', handleEvent);
      es.addEventListener('conversationId', handleEvent);
      es.addEventListener('new_message_bubble', handleEvent);
      es.addEventListener('tool_use', handleEvent);
      es.addEventListener('error', handleEvent);
      es.addEventListener('done', handleEvent);
      es.addEventListener('completion', handleEvent);
      es.addEventListener('confirmation', handleEvent);

      es.addEventListener('error', (event) => {
        if (event.type === 'error') {
          let errorMessage = event.message || 'SSE request failed';
          
          // Try to parse error message if it's JSON (backend might send UNAUTHORIZED here)
          try {
            const errorData = JSON.parse(errorMessage);
            if (errorData.code === 'UNAUTHORIZED' || errorData.status === 401) {
              console.warn('[AI Stream] Unauthorized error detected in SSE');
              // Trigger global error handler for consistency with api.ts
              globalShowError('Session Expired', 'You need to authenticate again.', 'AUTHENTICATION_REQUIRED');
            }
          } catch (e) {
            // Not JSON, continue with raw message
          }

          const err = new Error(errorMessage);
          onError(err);
          reject(err);
          es.close();
        } else if (event.type === 'exception') {
          const err = new Error(event.message || 'SSE exception occurred');
          onError(err);
          reject(err);
          es.close();
        } else {
          // If we receive an generic error event without a specific message, it's safer to close it
          es.close();
          const err = new Error('SSE unknown error');
          onError(err);
          reject(err);
        }
      });

      es.addEventListener('close', () => {
        console.log('[AI Stream] Connection closed');
        es.close(); // Extra ensure to stop reconnection attempts
        resolve();
      });
    });

    return {
      promise: streamPromise,
      abort: () => {
        es.close();
      }
    };
  }
};
