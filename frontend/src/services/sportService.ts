import api from './api';
import { ApiResponse, Sport } from '../types';

export const sportService = {
  getAll: async (): Promise<ApiResponse<Sport[]>> => {
    const response = await api.get<ApiResponse<Sport[]>>('/sports');
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Sport>> => {
    const response = await api.get<ApiResponse<Sport>>(`/sports/${id}`);
    return response.data;
  },

  create: async (data: Partial<Sport>): Promise<ApiResponse<Sport>> => {
    const response = await api.post<ApiResponse<Sport>>('/sports', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Sport>): Promise<ApiResponse<Sport>> => {
    const response = await api.put<ApiResponse<Sport>>(`/sports/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/sports/${id}`);
    return response.data;
  },
};
