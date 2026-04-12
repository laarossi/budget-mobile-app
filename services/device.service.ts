import { api } from './api';

export interface RegisterDeviceRequest {
  fcmToken: string;
}

export const deviceService = {
  registerDevice: (fcmToken: string) =>
    api.post<void>('/devices/register', { fcmToken }),

  deleteDevice: (fcmToken: string) =>
    api.delete<void>(`/devices/${fcmToken}`),
};
