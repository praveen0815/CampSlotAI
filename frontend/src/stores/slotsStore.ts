import { create } from 'zustand';
import { SlotsState, Slot, SlotFilters, BulkSlotData } from '../types';
import { slotService } from '../services/slotService';

export const useSlotsStore = create<SlotsState>((set) => ({
  slots: [],
  isLoading: false,
  error: null,

  fetchSlots: async (filters?: SlotFilters) => {
    set({ isLoading: true, error: null });
    try {
      const response = await slotService.getAll(filters);
      if (response.success && response.data) {
        set({ slots: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch slots';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchAvailableSlots: async (filters?: SlotFilters) => {
    set({ isLoading: true, error: null });
    try {
      const response = await slotService.getAvailable(filters);
      if (response.success && response.data) {
        set({ slots: response.data, isLoading: false });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch available slots';
      set({ error: errorMessage, isLoading: false });
    }
  },

  createSlot: async (data: Partial<Slot>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await slotService.create(data);
      if (response.success && response.data) {
        set((state) => ({
          slots: [...state.slots, response.data as Slot],
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create slot';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  createBulkSlots: async (data: BulkSlotData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await slotService.createBulk(data);
      if (response.success && response.data) {
        set((state) => ({
          slots: [...state.slots, ...(response.data as Slot[])],
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create slots';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateSlot: async (id: string, data: Partial<Slot>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await slotService.update(id, data);
      if (response.success && response.data) {
        set((state) => ({
          slots: state.slots.map((s) =>
            s._id === id ? (response.data as Slot) : s
          ),
          isLoading: false,
        }));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update slot';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteSlot: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await slotService.delete(id);
      set((state) => ({
        slots: state.slots.filter((s) => s._id !== id),
        isLoading: false,
      }));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete slot';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },
}));
