import { create } from 'zustand';
import { BookingsState, Booking, CreateBookingData } from '../types';
import { bookingService } from '../services/bookingService';

export const useBookingsStore = create<BookingsState>((set) => ({
  bookings: [],
  myBookings: [],
  stats: null,
  isLoading: false,
  error: null,

  fetchBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingService.getAll();
      if (response.success && response.data) {
        set({ bookings: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch bookings';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchMyBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingService.getMyBookings();
      if (response.success && response.data) {
        set({ myBookings: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch bookings';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchBookingStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingService.getStats();
      if (response.success && response.data) {
        set({ stats: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch stats';
      set({ error: errorMessage, isLoading: false });
    }
  },

  createBooking: async (data: CreateBookingData): Promise<Booking> => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingService.create(data);
      if (response.success && response.data) {
        set((state) => ({
          myBookings: [response.data as Booking, ...state.myBookings],
          isLoading: false,
        }));
        return response.data;
      }
      throw new Error('Failed to create booking');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create booking';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  cancelBooking: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingService.cancel(id);
      if (response.success) {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b._id === id ? { ...b, bookingStatus: 'cancelled' as const } : b
          ),
          myBookings: state.myBookings.map((b) =>
            b._id === id ? { ...b, bookingStatus: 'cancelled' as const } : b
          ),
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cancel booking';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteBooking: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await bookingService.delete(id);
      set((state) => ({
        bookings: state.bookings.filter((b) => b._id !== id),
        isLoading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete booking';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },
}));
