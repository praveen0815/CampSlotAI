import jwt from 'jsonwebtoken';
import { supabase } from '../config/db.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// @desc    Google OAuth authentication
// @route   POST /api/auth/google
// @access  Public
export const googleAuth = async (req, res) => {
  try {
    const { credential, role } = req.body;

    if (!credential || !role) {
      return res.status(400).json({
        success: false,
        message: 'Credential and role are required'
      });
    }

    // Verify Google access token by fetching user info
    let userInfo;
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${credential}` }
      });
      
      if (!response.ok) {
        throw new Error('Invalid token');
      }
      
      userInfo = await response.json();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Google credential'
      });
    }

    const { email, name, picture, sub: googleId } = userInfo;

    // Validate email domain based on role
    const isBitsathyEmail = email.endsWith('@bitsathy.ac.in');

    if (role === 'student') {
      if (!isBitsathyEmail) {
        return res.status(403).json({
          success: false,
          message: 'Only BIT Sathy student email IDs are allowed.'
        });
      }
    } else if (role === 'admin') {
      if (isBitsathyEmail) {
        return res.status(403).json({
          success: false,
          message: 'Students cannot access the admin dashboard.'
        });
      }
    }

    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    let user;

    if (existingUser) {
      // Check if user role matches
      if (existingUser.role !== role) {
        return res.status(403).json({
          success: false,
          message: `This email is registered as ${existingUser.role}. Please use the correct login option.`
        });
      }
      user = existingUser;
    } else {
      // Create new user
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          name,
          email,
          role,
          google_id: googleId,
          avatar: picture
        })
        .select()
        .single();

      if (createError) {
        console.error('Create user error:', createError);
        throw new Error('Failed to create user');
      }
      user = newUser;
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during authentication'
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};
