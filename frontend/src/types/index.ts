export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatar?: string;
}

export interface Sport {
  _id: string;
  sportName: string;
  venueId: Venue;
  description?: string;
  icon: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Venue {
  _id: string;
  venueName: string;
  location: string;
  capacity?: number;
  facilities?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Slot {
  _id: string;
  sportId: Sport;
  venueId: Venue;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'disabled';
  maxBookings?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  _id: string;
  userId: User;
  sportId: Sport;
  venueId: Venue;
  slotId: Slot;
  bookingStatus: 'confirmed' | 'cancelled' | 'completed';
  bookingDate: string;
  bookingId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credential: string, role: 'student' | 'admin') => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export interface SportsState {
  sports: Sport[];
  isLoading: boolean;
  error: string | null;
  fetchSports: () => Promise<void>;
  createSport: (data: Partial<Sport>) => Promise<void>;
  updateSport: (id: string, data: Partial<Sport>) => Promise<void>;
  deleteSport: (id: string) => Promise<void>;
}

export interface VenuesState {
  venues: Venue[];
  isLoading: boolean;
  error: string | null;
  fetchVenues: () => Promise<void>;
  createVenue: (data: Partial<Venue>) => Promise<void>;
  updateVenue: (id: string, data: Partial<Venue>) => Promise<void>;
  deleteVenue: (id: string) => Promise<void>;
}

export interface SlotsState {
  slots: Slot[];
  isLoading: boolean;
  error: string | null;
  fetchSlots: (filters?: SlotFilters) => Promise<void>;
  fetchAvailableSlots: (filters?: SlotFilters) => Promise<void>;
  createSlot: (data: Partial<Slot>) => Promise<void>;
  createBulkSlots: (data: BulkSlotData) => Promise<void>;
  updateSlot: (id: string, data: Partial<Slot>) => Promise<void>;
  deleteSlot: (id: string) => Promise<void>;
}

export interface BookingsState {
  bookings: Booking[];
  myBookings: Booking[];
  stats: BookingStats | null;
  isLoading: boolean;
  error: string | null;
  fetchBookings: () => Promise<void>;
  fetchMyBookings: () => Promise<void>;
  fetchBookingStats: () => Promise<void>;
  createBooking: (data: CreateBookingData) => Promise<Booking>;
  cancelBooking: (id: string) => Promise<void>;
  deleteBooking: (id: string) => Promise<void>;
}

export interface SlotFilters {
  sportId?: string;
  venueId?: string;
  date?: string;
  status?: string;
}

export interface BulkSlotData {
  sportId: string;
  venueId: string;
  date: string;
  slots: { startTime: string; endTime: string }[];
}

export interface CreateBookingData {
  sportId: string;
  venueId: string;
  slotId: string;
}

export interface BookingStats {
  todayBookings: number;
  totalBookings: number;
  cancelledBookings: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  count?: number;
}
