import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const venues = [
  { venue_name: 'BIT Indoor Badminton Court', location: 'Indoor Sports Complex', description: 'Indoor badminton facility with 4 courts', is_active: true },
  { venue_name: 'BIT Play Field Ball Badminton Court', location: 'BIT Play Field', description: 'Outdoor ball badminton court', is_active: true },
  { venue_name: 'BIT Sports Complex Basketball Court', location: 'BIT Sports Complex', description: 'Full-size basketball court', is_active: true },
  { venue_name: 'BIT Recreation Hall', location: 'Main Building', description: 'Indoor recreation hall for board games', is_active: true },
  { venue_name: 'BIT Play Field Cricket Field', location: 'BIT Play Field', description: 'Full-size cricket ground', is_active: true },
  { venue_name: 'BIT Play Field Football Field', location: 'BIT Play Field', description: 'Standard football field', is_active: true },
  { venue_name: 'BIT Play Field Handball Court', location: 'BIT Play Field', description: 'Outdoor handball court', is_active: true },
  { venue_name: 'BIT Sports Complex Tennis Court', location: 'BIT Sports Complex', description: 'Tennis court - also used for Pickleball', is_active: true },
  { venue_name: 'BIT Play Field Hockey Field', location: 'BIT Play Field', description: 'Standard hockey field', is_active: true },
  { venue_name: 'Boys Recreation Hall', location: 'Boys Hostel Block', description: 'Indoor table tennis facility', is_active: true },
  { venue_name: 'BIT Play Field Kabaddi Court', location: 'BIT Play Field', description: 'Standard kabaddi court', is_active: true },
  { venue_name: 'BIT Play Field Kho Kho Court', location: 'BIT Play Field', description: 'Kho Kho playing field', is_active: true },
  { venue_name: 'BIT Play Field Volleyball Court', location: 'BIT Play Field', description: 'Outdoor volleyball/throwball court', is_active: true },
];

const sportsData = [
  { sport_name: 'Badminton', icon: '🏸', venue: 'BIT Indoor Badminton Court', max_players: 4, description: 'Indoor badminton - Singles and Doubles' },
  { sport_name: 'Ball Badminton', icon: '🏸', venue: 'BIT Play Field Ball Badminton Court', max_players: 10, description: 'Outdoor ball badminton' },
  { sport_name: 'Basketball', icon: '🏀', venue: 'BIT Sports Complex Basketball Court', max_players: 10, description: '5v5 basketball matches' },
  { sport_name: 'Carrom', icon: '🎯', venue: 'BIT Recreation Hall', max_players: 4, description: 'Indoor carrom board games' },
  { sport_name: 'Chess', icon: '♟️', venue: 'BIT Recreation Hall', max_players: 2, description: 'Indoor chess games' },
  { sport_name: 'Cricket', icon: '🏏', venue: 'BIT Play Field Cricket Field', max_players: 22, description: 'Full cricket matches' },
  { sport_name: 'Football', icon: '⚽', venue: 'BIT Play Field Football Field', max_players: 22, description: '11v11 football matches' },
  { sport_name: 'Handball', icon: '🤾', venue: 'BIT Play Field Handball Court', max_players: 14, description: '7v7 handball matches' },
  { sport_name: 'Pickleball', icon: '🏓', venue: 'BIT Sports Complex Tennis Court', max_players: 4, description: 'Pickleball doubles and singles' },
  { sport_name: 'Hockey', icon: '🏑', venue: 'BIT Play Field Hockey Field', max_players: 22, description: '11v11 hockey matches' },
  { sport_name: 'Table Tennis', icon: '🏓', venue: 'Boys Recreation Hall', max_players: 4, description: 'Indoor table tennis' },
  { sport_name: 'Kabaddi', icon: '🤼', venue: 'BIT Play Field Kabaddi Court', max_players: 14, description: '7v7 kabaddi matches' },
  { sport_name: 'Kho Kho', icon: '🏃', venue: 'BIT Play Field Kho Kho Court', max_players: 18, description: '9v9 kho kho matches' },
  { sport_name: 'Tennis', icon: '🎾', venue: 'BIT Sports Complex Tennis Court', max_players: 4, description: 'Tennis singles and doubles' },
  { sport_name: 'Throwball', icon: '🏐', venue: 'BIT Play Field Volleyball Court', max_players: 14, description: '7v7 throwball matches' },
  { sport_name: 'Volleyball', icon: '🏐', venue: 'BIT Play Field Volleyball Court', max_players: 12, description: '6v6 volleyball matches' },
];

async function seedDatabase() {
  console.log('🌱 Starting database seed...\n');

  // Insert venues
  console.log('📍 Inserting venues...');
  for (const venue of venues) {
    const { data, error } = await supabase
      .from('venues')
      .upsert(venue, { onConflict: 'venue_name' })
      .select();
    
    if (error) {
      console.log(`  ❌ Error inserting ${venue.venue_name}:`, error.message);
    } else {
      console.log(`  ✓ ${venue.venue_name}`);
    }
  }

  // Get all venues to map IDs
  const { data: allVenues } = await supabase.from('venues').select('id, venue_name');
  const venueMap = new Map(allVenues?.map(v => [v.venue_name, v.id]) || []);

  // Insert sports
  console.log('\n🏆 Inserting sports...');
  for (const sport of sportsData) {
    const venueId = venueMap.get(sport.venue);
    if (!venueId) {
      console.log(`  ⚠️ Venue not found for ${sport.sport_name}: ${sport.venue}`);
      continue;
    }

    const { error } = await supabase
      .from('sports')
      .upsert({
        sport_name: sport.sport_name,
        icon: sport.icon,
        venue_id: venueId,
        max_players: sport.max_players,
        description: sport.description,
        is_active: true,
      }, { onConflict: 'sport_name' });
    
    if (error) {
      console.log(`  ❌ Error inserting ${sport.sport_name}:`, error.message);
    } else {
      console.log(`  ✓ ${sport.icon} ${sport.sport_name}`);
    }
  }

  // Verify data
  console.log('\n📊 Verifying data...');
  const { count: venueCount } = await supabase.from('venues').select('*', { count: 'exact', head: true });
  const { count: sportCount } = await supabase.from('sports').select('*', { count: 'exact', head: true });
  
  console.log(`  ✓ ${venueCount} venues in database`);
  console.log(`  ✓ ${sportCount} sports in database`);

  console.log('\n✅ Database seeding complete!');
  console.log('You can now start the application and see all sports and venues.');
}

seedDatabase().catch(console.error);
