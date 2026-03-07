import api from './api';
import { ApiResponse, Venue } from '../types';

export const venueService = {
  getAll: async (): Promise<ApiResponse<Venue[]>> => {
    const response = await api.get<ApiResponse<Venue[]>>('/venues');
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Venue>> => {
    const response = await api.get<ApiResponse<Venue>>(`/venues/${id}`);
    return response.data;
  },

  create: async (data: Partial<Venue>): Promise<ApiResponse<Venue>> => {
    const response = await api.post<ApiResponse<Venue>>('/venues', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Venue>): Promise<ApiResponse<Venue>> => {
    const response = await api.put<ApiResponse<Venue>>(`/venues/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/venues/${id}`);
    return response.data;
  },
};
