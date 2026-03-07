import { supabase } from '../config/db.js';

// @desc    Get all venues
// @route   GET /api/venues
// @access  Public
export const getVenues = async (req, res) => {
  try {
    const { data: venues, error } = await supabase
      .from('venues')
      .select('*')
      .eq('is_active', true);

    if (error) throw error;

    const transformedVenues = venues.map(venue => ({
      _id: venue.id,
      venueName: venue.venue_name,
      location: venue.location,
      capacity: venue.capacity,
      description: venue.description,
      imageUrl: venue.image_url,
      isActive: venue.is_active
    }));

    res.status(200).json({
      success: true,
      count: transformedVenues.length,
      data: transformedVenues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single venue
// @route   GET /api/venues/:id
// @access  Public
export const getVenue = async (req, res) => {
  try {
    const { data: venue, error } = await supabase
      .from('venues')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    const transformedVenue = {
      _id: venue.id,
      venueName: venue.venue_name,
      location: venue.location,
      capacity: venue.capacity,
      description: venue.description,
      imageUrl: venue.image_url,
      isActive: venue.is_active
    };

    res.status(200).json({
      success: true,
      data: transformedVenue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Create venue
// @route   POST /api/venues
// @access  Private/Admin
export const createVenue = async (req, res) => {
  try {
    const { venueName, location, capacity, description, imageUrl } = req.body;

    const { data: venue, error } = await supabase
      .from('venues')
      .insert({
        venue_name: venueName,
        location,
        capacity: capacity || 0,
        description,
        image_url: imageUrl
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({
          success: false,
          message: 'Venue already exists'
        });
      }
      throw error;
    }

    const transformedVenue = {
      _id: venue.id,
      venueName: venue.venue_name,
      location: venue.location,
      capacity: venue.capacity,
      description: venue.description,
      imageUrl: venue.image_url,
      isActive: venue.is_active
    };

    res.status(201).json({
      success: true,
      data: transformedVenue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update venue
// @route   PUT /api/venues/:id
// @access  Private/Admin
export const updateVenue = async (req, res) => {
  try {
    const { venueName, location, capacity, description, imageUrl, isActive } = req.body;

    const updateData = {};
    if (venueName) updateData.venue_name = venueName;
    if (location !== undefined) updateData.location = location;
    if (capacity !== undefined) updateData.capacity = capacity;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.image_url = imageUrl;
    if (isActive !== undefined) updateData.is_active = isActive;
    updateData.updated_at = new Date().toISOString();

    const { data: venue, error } = await supabase
      .from('venues')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    const transformedVenue = {
      _id: venue.id,
      venueName: venue.venue_name,
      location: venue.location,
      capacity: venue.capacity,
      description: venue.description,
      imageUrl: venue.image_url,
      isActive: venue.is_active
    };

    res.status(200).json({
      success: true,
      data: transformedVenue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete venue
// @route   DELETE /api/venues/:id
// @access  Private/Admin
export const deleteVenue = async (req, res) => {
  try {
    const { error } = await supabase
      .from('venues')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: 'Venue deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
