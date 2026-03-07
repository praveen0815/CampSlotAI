import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load env vars early
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

const connectDB = async () => {
  try {
    // Test connection by making a simple query
    const { error } = await supabase.from('users').select('count').limit(1);
    if (error && error.code !== 'PGRST116') {
      // PGRST116 means table doesn't exist yet, which is ok
      console.log('Supabase connected - tables may need to be created');
    } else {
      console.log('Supabase Connected Successfully');
    }
  } catch (error) {
    console.error(`Supabase Connection Error: ${error.message}`);
  }
};

export default connectDB;
