import { supabase } from '../config/db.js';

// @desc    Get all sports
// @route   GET /api/sports
// @access  Public
export const getSports = async (req, res) => {
  try {
    const { data: sports, error } = await supabase
      .from('sports')
      .select(`
        *,
        venue:venues(*)
      `)
      .eq('is_active', true);

    if (error) throw error;

    // Transform to match frontend expectations
    const transformedSports = sports.map(sport => ({
      _id: sport.id,
      sportName: sport.sport_name,
      icon: sport.icon,
      venueId: sport.venue ? {
        _id: sport.venue.id,
        venueName: sport.venue.venue_name,
        location: sport.venue.location
      } : null,
      maxPlayers: sport.max_players,
      description: sport.description,
      isActive: sport.is_active
    }));

    res.status(200).json({
      success: true,
      count: transformedSports.length,
      data: transformedSports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single sport
// @route   GET /api/sports/:id
// @access  Public
export const getSport = async (req, res) => {
  try {
    const { data: sport, error } = await supabase
      .from('sports')
      .select(`
        *,
        venue:venues(*)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !sport) {
      return res.status(404).json({
        success: false,
        message: 'Sport not found'
      });
    }

    const transformedSport = {
      _id: sport.id,
      sportName: sport.sport_name,
      icon: sport.icon,
      venueId: sport.venue ? {
        _id: sport.venue.id,
        venueName: sport.venue.venue_name,
        location: sport.venue.location
      } : null,
      maxPlayers: sport.max_players,
      description: sport.description,
      isActive: sport.is_active
    };

    res.status(200).json({
      success: true,
      data: transformedSport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Create sport
// @route   POST /api/sports
// @access  Private/Admin
export const createSport = async (req, res) => {
  try {
    const { sportName, icon, venueId, maxPlayers, description } = req.body;

    const { data: sport, error } = await supabase
      .from('sports')
      .insert({
        sport_name: sportName,
        icon: icon || '⚽',
        venue_id: venueId,
        max_players: maxPlayers || 10,
        description
      })
      .select(`
        *,
        venue:venues(*)
      `)
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({
          success: false,
          message: 'Sport already exists'
        });
      }
      throw error;
    }

    const transformedSport = {
      _id: sport.id,
      sportName: sport.sport_name,
      icon: sport.icon,
      venueId: sport.venue ? {
        _id: sport.venue.id,
        venueName: sport.venue.venue_name,
        location: sport.venue.location
      } : null,
      maxPlayers: sport.max_players,
      description: sport.description,
      isActive: sport.is_active
    };

    res.status(201).json({
      success: true,
      data: transformedSport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update sport
// @route   PUT /api/sports/:id
// @access  Private/Admin
export const updateSport = async (req, res) => {
  try {
    const { sportName, icon, venueId, maxPlayers, description, isActive } = req.body;

    const updateData = {};
    if (sportName) updateData.sport_name = sportName;
    if (icon) updateData.icon = icon;
    if (venueId) updateData.venue_id = venueId;
    if (maxPlayers) updateData.max_players = maxPlayers;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.is_active = isActive;
    updateData.updated_at = new Date().toISOString();

    const { data: sport, error } = await supabase
      .from('sports')
      .update(updateData)
      .eq('id', req.params.id)
      .select(`
        *,
        venue:venues(*)
      `)
      .single();

    if (error || !sport) {
      return res.status(404).json({
        success: false,
        message: 'Sport not found'
      });
    }

    const transformedSport = {
      _id: sport.id,
      sportName: sport.sport_name,
      icon: sport.icon,
      venueId: sport.venue ? {
        _id: sport.venue.id,
        venueName: sport.venue.venue_name,
        location: sport.venue.location
      } : null,
      maxPlayers: sport.max_players,
      description: sport.description,
      isActive: sport.is_active
    };

    res.status(200).json({
      success: true,
      data: transformedSport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete sport
// @route   DELETE /api/sports/:id
// @access  Private/Admin
export const deleteSport = async (req, res) => {
  try {
    const { error } = await supabase
      .from('sports')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: 'Sport deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
