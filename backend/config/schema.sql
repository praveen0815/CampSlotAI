-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard)
-- Go to SQL Editor > New Query > Paste this > Run

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'admin')),
  google_id VARCHAR(255) UNIQUE,
  avatar TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Venues table
CREATE TABLE IF NOT EXISTS venues (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  venue_name VARCHAR(255) UNIQUE NOT NULL,
  location VARCHAR(255),
  capacity INTEGER DEFAULT 0,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sports table
CREATE TABLE IF NOT EXISTS sports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sport_name VARCHAR(255) UNIQUE NOT NULL,
  icon VARCHAR(50) DEFAULT '⚽',
  venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  max_players INTEGER DEFAULT 10,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Slots table
CREATE TABLE IF NOT EXISTS slots (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sport_id UUID REFERENCES sports(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'booked', 'disabled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(sport_id, venue_id, date, start_time)
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sport_id UUID REFERENCES sports(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  slot_id UUID REFERENCES slots(id) ON DELETE CASCADE,
  booking_status VARCHAR(50) DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_slots_date ON slots(date);
CREATE INDEX IF NOT EXISTS idx_slots_sport ON slots(sport_id);
CREATE INDEX IF NOT EXISTS idx_slots_status ON slots(status);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_slot ON bookings(slot_id);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports ENABLE ROW LEVEL SECURITY;
ALTER TABLE slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for development - tighten for production)
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on venues" ON venues FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on sports" ON sports FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on slots" ON slots FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on bookings" ON bookings FOR ALL USING (true) WITH CHECK (true);

-- Insert sample data
INSERT INTO venues (venue_name, location, capacity, description) VALUES
  ('Main Sports Ground', 'Behind Academic Block', 200, 'Large outdoor sports ground'),
  ('Indoor Sports Complex', 'Near Hostel Block', 100, 'Indoor facility with multiple courts'),
  ('Basketball Court', 'Sports Zone A', 50, 'Outdoor basketball court')
ON CONFLICT (venue_name) DO NOTHING;

-- Insert sample sports (after venues are created)
INSERT INTO sports (sport_name, icon, venue_id, max_players, description)
SELECT 'Cricket', '🏏', v.id, 22, 'Outdoor cricket'
FROM venues v WHERE v.venue_name = 'Main Sports Ground'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description)
SELECT 'Badminton', '🏸', v.id, 4, 'Indoor badminton'
FROM venues v WHERE v.venue_name = 'Indoor Sports Complex'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description)
SELECT 'Basketball', '🏀', v.id, 10, 'Outdoor basketball'
FROM venues v WHERE v.venue_name = 'Basketball Court'
ON CONFLICT (sport_name) DO NOTHING;
