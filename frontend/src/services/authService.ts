import api from './api';
import { ApiResponse, User } from '../types';

export interface GoogleAuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export const authService = {
  googleAuth: async (credential: string, role: 'student' | 'admin'): Promise<GoogleAuthResponse> => {
    const response = await api.post<GoogleAuthResponse>('/auth/google', {
      credential,
      role,
    });
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};
