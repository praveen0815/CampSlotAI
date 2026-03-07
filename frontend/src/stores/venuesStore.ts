import { create } from 'zustand';
import { VenuesState, Venue } from '../types';
import { venueService } from '../services/venueService';

export const useVenuesStore = create<VenuesState>((set) => ({
  venues: [],
  isLoading: false,
  error: null,

  fetchVenues: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await venueService.getAll();
      if (response.success && response.data) {
        set({ venues: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch venues';
      set({ error: errorMessage, isLoading: false });
    }
  },

  createVenue: async (data: Partial<Venue>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await venueService.create(data);
      if (response.success && response.data) {
        set((state) => ({
          venues: [...state.venues, response.data as Venue],
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create venue';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateVenue: async (id: string, data: Partial<Venue>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await venueService.update(id, data);
      if (response.success && response.data) {
        set((state) => ({
          venues: state.venues.map((v) =>
            v._id === id ? (response.data as Venue) : v
          ),
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update venue';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteVenue: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await venueService.delete(id);
      set((state) => ({
        venues: state.venues.filter((v) => v._id !== id),
        isLoading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete venue';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },
}));
