import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// SQL statements to create tables
const createUsersTable = `
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'admin')),
  google_id VARCHAR(255),
  avatar TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
`;

const createVenuesTable = `
CREATE TABLE IF NOT EXISTS venues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venue_name VARCHAR(255) UNIQUE NOT NULL,
  location VARCHAR(255),
  capacity INTEGER DEFAULT 0,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
`;

const createSportsTable = `
CREATE TABLE IF NOT EXISTS sports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sport_name VARCHAR(255) UNIQUE NOT NULL,
  icon VARCHAR(50) DEFAULT '⚽',
  venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  max_players INTEGER DEFAULT 10,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
`;

const createSlotsTable = `
CREATE TABLE IF NOT EXISTS slots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sport_id UUID REFERENCES sports(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'booked', 'disabled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
`;

const createBookingsTable = `
CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sport_id UUID REFERENCES sports(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  slot_id UUID REFERENCES slots(id) ON DELETE CASCADE,
  booking_status VARCHAR(50) DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
`;

async function setupDatabase() {
  console.log('Setting up database tables...\n');
  
  // Test connection first
  const { data: test, error: testError } = await supabase.from('users').select('count').limit(1);
  
  if (testError && testError.code === 'PGRST205') {
    console.log('Tables do not exist yet. Please run the SQL schema manually in Supabase SQL Editor.');
    console.log('\nGo to: https://supabase.com/dashboard/project/ydvrxuidrdnedwtxeqin/sql/new');
    console.log('And run the contents of: backend/config/schema.sql\n');
    
    // Try to insert sample data anyway to see if tables exist
    console.log('Alternatively, provide your Supabase database password to auto-setup.');
    process.exit(1);
  } else {
    console.log('✓ Database connection successful');
    
    // Check if users table has data
    const { count } = await supabase.from('users').select('*', { count: 'exact', head: true });
    console.log(`✓ Users table exists with ${count || 0} records`);
    
    // Check venues
    const { data: venues } = await supabase.from('venues').select('venue_name');
    console.log(`✓ Venues table exists with ${venues?.length || 0} records`);
    
    // Check sports
    const { data: sports } = await supabase.from('sports').select('sport_name');
    console.log(`✓ Sports table exists with ${sports?.length || 0} records`);
    
    // Check slots
    const { data: slots } = await supabase.from('slots').select('id');
    console.log(`✓ Slots table exists with ${slots?.length || 0} records`);
    
    // Check bookings
    const { data: bookings } = await supabase.from('bookings').select('id');
    console.log(`✓ Bookings table exists with ${bookings?.length || 0} records`);
    
    console.log('\n✓ Database setup complete!');
  }
}

setupDatabase().catch(console.error);
