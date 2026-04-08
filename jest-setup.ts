import 'jest-fetch-mock';
import { fetchMock } from 'jest-fetch-mock';

fetchMock.enableMocks();

// Mock SecureStore
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Mock error-handler
jest.mock('./services/error-handler', () => ({
  globalShowError: jest.fn(),
}));
