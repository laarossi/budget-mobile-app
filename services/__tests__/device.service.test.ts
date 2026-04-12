import { deviceService } from '../device.service';
import { api } from '../api';

jest.mock('../api', () => ({
  api: {
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('DeviceService', () => {
  const fcmToken = 'test-fcm-token';

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call api.post for registerDevice', async () => {
    (api.post as jest.Mock).mockResolvedValue({ data: null, message: 'Success' });
    
    await deviceService.registerDevice(fcmToken);
    
    expect(api.post).toHaveBeenCalledWith('/devices/register', { fcmToken });
  });

  it('should call api.delete for deleteDevice', async () => {
    (api.delete as jest.Mock).mockResolvedValue({ data: null, message: 'Success' });
    
    await deviceService.deleteDevice(fcmToken);
    
    expect(api.delete).toHaveBeenCalledWith(`/devices/${fcmToken}`);
  });
});
