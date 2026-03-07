import api from './api';
import { ApiResponse, Slot, SlotFilters, BulkSlotData } from '../types';

export const slotService = {
  getAll: async (filters?: SlotFilters): Promise<ApiResponse<Slot[]>> => {
    const params = new URLSearchParams();
    if (filters?.sportId) params.append('sportId', filters.sportId);
    if (filters?.venueId) params.append('venueId', filters.venueId);
    if (filters?.date) params.append('date', filters.date);
    if (filters?.status) params.append('status', filters.status);

    const response = await api.get<ApiResponse<Slot[]>>(`/slots?${params.toString()}`);
    return response.data;
  },

  getAvailable: async (filters?: SlotFilters): Promise<ApiResponse<Slot[]>> => {
    const params = new URLSearchParams();
    if (filters?.sportId) params.append('sportId', filters.sportId);
    if (filters?.venueId) params.append('venueId', filters.venueId);
    if (filters?.date) params.append('date', filters.date);

    const response = await api.get<ApiResponse<Slot[]>>(`/slots/available?${params.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Slot>> => {
    const response = await api.get<ApiResponse<Slot>>(`/slots/${id}`);
    return response.data;
  },

  create: async (data: Partial<Slot>): Promise<ApiResponse<Slot>> => {
    const response = await api.post<ApiResponse<Slot>>('/slots', data);
    return response.data;
  },

  createBulk: async (data: BulkSlotData): Promise<ApiResponse<Slot[]>> => {
    const response = await api.post<ApiResponse<Slot[]>>('/slots/bulk', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Slot>): Promise<ApiResponse<Slot>> => {
    const response = await api.put<ApiResponse<Slot>>(`/slots/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/slots/${id}`);
    return response.data;
  },
};
