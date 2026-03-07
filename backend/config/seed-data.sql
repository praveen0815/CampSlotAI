-- Run this in Supabase SQL Editor to add all sports and venues

-- Insert all venues
INSERT INTO venues (venue_name, location, description, is_active) VALUES
  ('BIT Indoor Badminton Court', 'Indoor Sports Complex', 'Indoor badminton facility with 4 courts', true),
  ('BIT Play Field Ball Badminton Court', 'BIT Play Field', 'Outdoor ball badminton court', true),
  ('BIT Sports Complex Basketball Court', 'BIT Sports Complex', 'Full-size basketball court', true),
  ('BIT Recreation Hall', 'Main Building', 'Indoor recreation hall for board games', true),
  ('BIT Play Field Cricket Field', 'BIT Play Field', 'Full-size cricket ground', true),
  ('BIT Play Field Football Field', 'BIT Play Field', 'Standard football field', true),
  ('BIT Play Field Handball Court', 'BIT Play Field', 'Outdoor handball court', true),
  ('BIT Sports Complex Tennis Court', 'BIT Sports Complex', 'Tennis court - also used for Pickleball', true),
  ('BIT Play Field Hockey Field', 'BIT Play Field', 'Standard hockey field', true),
  ('Boys Recreation Hall', 'Boys Hostel Block', 'Indoor table tennis facility', true),
  ('BIT Play Field Kabaddi Court', 'BIT Play Field', 'Standard kabaddi court', true),
  ('BIT Play Field Kho Kho Court', 'BIT Play Field', 'Kho Kho playing field', true),
  ('BIT Play Field Volleyball Court', 'BIT Play Field', 'Outdoor volleyball/throwball court', true)
ON CONFLICT (venue_name) DO NOTHING;

-- Insert all sports with venue associations
INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Badminton', '🏸', v.id, 4, 'Indoor badminton - Singles and Doubles', true
FROM venues v WHERE v.venue_name = 'BIT Indoor Badminton Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Ball Badminton', '🏸', v.id, 10, 'Outdoor ball badminton', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Ball Badminton Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Basketball', '🏀', v.id, 10, '5v5 basketball matches', true
FROM venues v WHERE v.venue_name = 'BIT Sports Complex Basketball Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Carrom', '🎯', v.id, 4, 'Indoor carrom board games', true
FROM venues v WHERE v.venue_name = 'BIT Recreation Hall'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Chess', '♟️', v.id, 2, 'Indoor chess games', true
FROM venues v WHERE v.venue_name = 'BIT Recreation Hall'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Cricket', '🏏', v.id, 22, 'Full cricket matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Cricket Field'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Football', '⚽', v.id, 22, '11v11 football matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Football Field'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Handball', '🤾', v.id, 14, '7v7 handball matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Handball Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Pickleball', '🏓', v.id, 4, 'Pickleball doubles and singles', true
FROM venues v WHERE v.venue_name = 'BIT Sports Complex Tennis Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Hockey', '🏑', v.id, 22, '11v11 hockey matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Hockey Field'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Table Tennis', '🏓', v.id, 4, 'Indoor table tennis', true
FROM venues v WHERE v.venue_name = 'Boys Recreation Hall'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Kabaddi', '🤼', v.id, 14, '7v7 kabaddi matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Kabaddi Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Kho Kho', '🏃', v.id, 18, '9v9 kho kho matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Kho Kho Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Tennis', '🎾', v.id, 4, 'Tennis singles and doubles', true
FROM venues v WHERE v.venue_name = 'BIT Sports Complex Tennis Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Throwball', '🏐', v.id, 14, '7v7 throwball matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Volleyball Court'
ON CONFLICT (sport_name) DO NOTHING;

INSERT INTO sports (sport_name, icon, venue_id, max_players, description, is_active)
SELECT 'Volleyball', '🏐', v.id, 12, '6v6 volleyball matches', true
FROM venues v WHERE v.venue_name = 'BIT Play Field Volleyball Court'
ON CONFLICT (sport_name) DO NOTHING;

-- Verify data
SELECT s.sport_name, s.icon, v.venue_name 
FROM sports s 
LEFT JOIN venues v ON s.venue_id = v.id 
ORDER BY s.sport_name;
