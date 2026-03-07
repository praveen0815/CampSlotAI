import api from './api';
import { ApiResponse, Booking, CreateBookingData, BookingStats } from '../types';

export const bookingService = {
  getAll: async (): Promise<ApiResponse<Booking[]>> => {
    const response = await api.get<ApiResponse<Booking[]>>('/bookings');
    return response.data;
  },

  getMyBookings: async (): Promise<ApiResponse<Booking[]>> => {
    const response = await api.get<ApiResponse<Booking[]>>('/bookings/my-bookings');
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Booking>> => {
    const response = await api.get<ApiResponse<Booking>>(`/bookings/${id}`);
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<BookingStats>> => {
    const response = await api.get<ApiResponse<BookingStats>>('/bookings/stats');
    return response.data;
  },

  create: async (data: CreateBookingData): Promise<ApiResponse<Booking>> => {
    const response = await api.post<ApiResponse<Booking>>('/bookings', data);
    return response.data;
  },

  cancel: async (id: string): Promise<ApiResponse<Booking>> => {
    const response = await api.put<ApiResponse<Booking>>(`/bookings/${id}/cancel`);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/bookings/${id}`);
    return response.data;
  },
};
