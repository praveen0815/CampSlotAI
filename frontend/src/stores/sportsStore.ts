import { create } from 'zustand';
import { SportsState, Sport } from '../types';
import { sportService } from '../services/sportService';

export const useSportsStore = create<SportsState>((set) => ({
  sports: [],
  isLoading: false,
  error: null,

  fetchSports: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await sportService.getAll();
      if (response.success && response.data) {
        set({ sports: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch sports';
      set({ error: errorMessage, isLoading: false });
    }
  },

  createSport: async (data: Partial<Sport>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await sportService.create(data);
      if (response.success && response.data) {
        set((state) => ({
          sports: [...state.sports, response.data as Sport],
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create sport';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateSport: async (id: string, data: Partial<Sport>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await sportService.update(id, data);
      if (response.success && response.data) {
        set((state) => ({
          sports: state.sports.map((s) =>
            s._id === id ? (response.data as Sport) : s
          ),
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update sport';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteSport: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await sportService.delete(id);
      set((state) => ({
        sports: state.sports.filter((s) => s._id !== id),
        isLoading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete sport';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },
}));
