import { api } from './api';
import { RegisterDeviceRequest } from './api-types';

export const deviceService = {
  registerDevice: (fcmToken: string) =>
    api.post<void>('/devices', { fcmToken } as RegisterDeviceRequest),

  deleteDevice: (fcmToken: string) =>
    api.delete<void>(`/devices/${fcmToken}`),
};
