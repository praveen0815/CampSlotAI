import { supabase } from '../config/db.js';

// Helper function to transform booking data
const transformBooking = (booking) => ({
  _id: booking.id,
  userId: booking.user ? {
    _id: booking.user.id,
    name: booking.user.name,
    email: booking.user.email
  } : null,
  sportId: booking.sport ? {
    _id: booking.sport.id,
    sportName: booking.sport.sport_name,
    icon: booking.sport.icon
  } : null,
  venueId: booking.venue ? {
    _id: booking.venue.id,
    venueName: booking.venue.venue_name,
    location: booking.venue.location
  } : null,
  slotId: booking.slot ? {
    _id: booking.slot.id,
    date: booking.slot.date,
    startTime: booking.slot.start_time,
    endTime: booking.slot.end_time
  } : null,
  bookingStatus: booking.booking_status,
  createdAt: booking.created_at
});

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
export const getBookings = async (req, res) => {
  try {
    const { userId, sportId, venueId, status } = req.query;

    let query = supabase
      .from('bookings')
      .select(`
        *,
        user:users(id, name, email),
        sport:sports(id, sport_name, icon),
        venue:venues(id, venue_name, location),
        slot:slots(id, date, start_time, end_time)
      `)
      .order('created_at', { ascending: false });

    if (userId) query = query.eq('user_id', userId);
    if (sportId) query = query.eq('sport_id', sportId);
    if (venueId) query = query.eq('venue_id', venueId);
    if (status) query = query.eq('booking_status', status);

    const { data: bookings, error } = await query;

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings.map(transformBooking)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        *,
        user:users(id, name, email),
        sport:sports(id, sport_name, icon),
        venue:venues(id, venue_name, location),
        slot:slots(id, date, start_time, end_time)
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings.map(transformBooking)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = async (req, res) => {
  try {
    const { data: booking, error } = await supabase
      .from('bookings')
      .select(`
        *,
        user:users(id, name, email),
        sport:sports(id, sport_name, icon),
        venue:venues(id, venue_name, location),
        slot:slots(id, date, start_time, end_time)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking or is admin
    if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: transformBooking(booking)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private/Student
export const createBooking = async (req, res) => {
  try {
    const { sportId, venueId, slotId } = req.body;

    // Check if slot exists and is available
    const { data: slot, error: slotError } = await supabase
      .from('slots')
      .select('*')
      .eq('id', slotId)
      .single();

    if (slotError || !slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    if (slot.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Slot is not available for booking'
      });
    }

    // Check if user already has a booking for this slot
    const { data: existingBooking } = await supabase
      .from('bookings')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('slot_id', slotId)
      .eq('booking_status', 'confirmed')
      .single();

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'You already have a booking for this slot'
      });
    }

    // Create booking
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        user_id: req.user.id,
        sport_id: sportId,
        venue_id: venueId,
        slot_id: slotId,
        booking_status: 'confirmed'
      })
      .select(`
        *,
        user:users(id, name, email),
        sport:sports(id, sport_name, icon),
        venue:venues(id, venue_name, location),
        slot:slots(id, date, start_time, end_time)
      `)
      .single();

    if (bookingError) throw bookingError;

    // Update slot status to booked
    await supabase
      .from('slots')
      .update({ status: 'booked', updated_at: new Date().toISOString() })
      .eq('id', slotId);

    res.status(201).json({
      success: true,
      data: transformBooking(booking)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res) => {
  try {
    // Get the booking first
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    if (booking.booking_status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    // Update booking status
    const { data: updatedBooking, error: updateError } = await supabase
      .from('bookings')
      .update({ 
        booking_status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select(`
        *,
        user:users(id, name, email),
        sport:sports(id, sport_name, icon),
        venue:venues(id, venue_name, location),
        slot:slots(id, date, start_time, end_time)
      `)
      .single();

    if (updateError) throw updateError;

    // Update slot status back to available
    await supabase
      .from('slots')
      .update({ status: 'available', updated_at: new Date().toISOString() })
      .eq('id', booking.slot_id);

    res.status(200).json({
      success: true,
      data: transformBooking(updatedBooking)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update booking status (admin)
// @route   PUT /api/bookings/:id
// @access  Private/Admin
export const updateBooking = async (req, res) => {
  try {
    const { bookingStatus } = req.body;

    const { data: booking, error } = await supabase
      .from('bookings')
      .update({ 
        booking_status: bookingStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select(`
        *,
        user:users(id, name, email),
        sport:sports(id, sport_name, icon),
        venue:venues(id, venue_name, location),
        slot:slots(id, date, start_time, end_time)
      `)
      .single();

    if (error || !booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      data: transformBooking(booking)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
// @access  Private/Admin
export const deleteBooking = async (req, res) => {
  try {
    // Get booking to find slot_id
    const { data: booking } = await supabase
      .from('bookings')
      .select('slot_id')
      .eq('id', req.params.id)
      .single();

    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    // Update slot status back to available
    if (booking?.slot_id) {
      await supabase
        .from('slots')
        .update({ status: 'available', updated_at: new Date().toISOString() })
        .eq('id', booking.slot_id);
    }

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get booking statistics
// @route   GET /api/bookings/stats
// @access  Private/Admin
export const getBookingStats = async (req, res) => {
  try {
    // Get total bookings count
    const { count: totalBookings } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true });

    // Get confirmed bookings count
    const { count: confirmedBookings } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('booking_status', 'confirmed');

    // Get cancelled bookings count
    const { count: cancelledBookings } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('booking_status', 'cancelled');

    // Get today's bookings
    const today = new Date().toISOString().split('T')[0];
    const { count: todayBookings } = await supabase
      .from('bookings')
      .select('*, slot:slots(date)', { count: 'exact', head: true })
      .eq('slots.date', today);

    res.status(200).json({
      success: true,
      data: {
        totalBookings: totalBookings || 0,
        confirmedBookings: confirmedBookings || 0,
        cancelledBookings: cancelledBookings || 0,
        todayBookings: todayBookings || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
