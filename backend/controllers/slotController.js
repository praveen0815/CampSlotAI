import { supabase } from '../config/db.js';

// Helper function to transform slot data
const transformSlot = (slot) => ({
  _id: slot.id,
  sportId: slot.sport ? {
    _id: slot.sport.id,
    sportName: slot.sport.sport_name,
    icon: slot.sport.icon
  } : null,
  venueId: slot.venue ? {
    _id: slot.venue.id,
    venueName: slot.venue.venue_name,
    location: slot.venue.location
  } : null,
  date: slot.date,
  startTime: slot.start_time,
  endTime: slot.end_time,
  status: slot.status
});

// @desc    Get all slots
// @route   GET /api/slots
// @access  Public
export const getSlots = async (req, res) => {
  try {
    const { sportId, venueId, date, status } = req.query;

    let query = supabase
      .from('slots')
      .select(`
        *,
        sport:sports(*),
        venue:venues(*)
      `)
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (sportId) query = query.eq('sport_id', sportId);
    if (venueId) query = query.eq('venue_id', venueId);
    if (date) query = query.eq('date', date);
    if (status) query = query.eq('status', status);

    const { data: slots, error } = await query;

    if (error) throw error;

    const transformedSlots = slots.map(transformSlot);

    res.status(200).json({
      success: true,
      count: transformedSlots.length,
      data: transformedSlots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get available slots
// @route   GET /api/slots/available
// @access  Public
export const getAvailableSlots = async (req, res) => {
  try {
    const { sportId, venueId, date } = req.query;

    let query = supabase
      .from('slots')
      .select(`
        *,
        sport:sports(*),
        venue:venues(*)
      `)
      .eq('status', 'available')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (sportId) query = query.eq('sport_id', sportId);
    if (venueId) query = query.eq('venue_id', venueId);
    if (date) query = query.eq('date', date);

    const { data: slots, error } = await query;

    if (error) throw error;

    const transformedSlots = slots.map(transformSlot);

    res.status(200).json({
      success: true,
      count: transformedSlots.length,
      data: transformedSlots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single slot
// @route   GET /api/slots/:id
// @access  Public
export const getSlot = async (req, res) => {
  try {
    const { data: slot, error } = await supabase
      .from('slots')
      .select(`
        *,
        sport:sports(*),
        venue:venues(*)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    res.status(200).json({
      success: true,
      data: transformSlot(slot)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Create slot
// @route   POST /api/slots
// @access  Private/Admin
export const createSlot = async (req, res) => {
  try {
    const { sportId, venueId, date, startTime, endTime, status } = req.body;

    const { data: slot, error } = await supabase
      .from('slots')
      .insert({
        sport_id: sportId,
        venue_id: venueId,
        date,
        start_time: startTime,
        end_time: endTime,
        status: status || 'available'
      })
      .select(`
        *,
        sport:sports(*),
        venue:venues(*)
      `)
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({
          success: false,
          message: 'A slot with the same time already exists for this sport and venue'
        });
      }
      throw error;
    }

    res.status(201).json({
      success: true,
      data: transformSlot(slot)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Create multiple slots (bulk)
// @route   POST /api/slots/bulk
// @access  Private/Admin
export const createBulkSlots = async (req, res) => {
  try {
    const { sportId, venueId, date, slots: slotTimes } = req.body;

    const slotsToInsert = slotTimes.map(slotTime => ({
      sport_id: sportId,
      venue_id: venueId,
      date,
      start_time: slotTime.startTime,
      end_time: slotTime.endTime,
      status: 'available'
    }));

    const { data: createdSlots, error } = await supabase
      .from('slots')
      .insert(slotsToInsert)
      .select(`
        *,
        sport:sports(*),
        venue:venues(*)
      `);

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({
          success: false,
          message: 'Some slots already exist for this date'
        });
      }
      throw error;
    }

    res.status(201).json({
      success: true,
      count: createdSlots.length,
      data: createdSlots.map(transformSlot)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update slot
// @route   PUT /api/slots/:id
// @access  Private/Admin
export const updateSlot = async (req, res) => {
  try {
    const { sportId, venueId, date, startTime, endTime, status } = req.body;

    const updateData = {};
    if (sportId) updateData.sport_id = sportId;
    if (venueId) updateData.venue_id = venueId;
    if (date) updateData.date = date;
    if (startTime) updateData.start_time = startTime;
    if (endTime) updateData.end_time = endTime;
    if (status) updateData.status = status;
    updateData.updated_at = new Date().toISOString();

    const { data: slot, error } = await supabase
      .from('slots')
      .update(updateData)
      .eq('id', req.params.id)
      .select(`
        *,
        sport:sports(*),
        venue:venues(*)
      `)
      .single();

    if (error || !slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    res.status(200).json({
      success: true,
      data: transformSlot(slot)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete slot
// @route   DELETE /api/slots/:id
// @access  Private/Admin
export const deleteSlot = async (req, res) => {
  try {
    const { error } = await supabase
      .from('slots')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: 'Slot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
