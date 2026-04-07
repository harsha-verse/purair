import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/**
 * PURAIR Supabase Client
 * Powering the B2B Intelligence OS persistence tier.
 */
export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

/**
 * SQL SCHEMA FOR SUPABASE
 * -----------------------
 * Run these in your Supabase SQL Editor:
 * 
 * -- 1. Farm Setup Table
 * create table farm_setup (
 *   id uuid default uuid_generate_v4() primary key,
 *   name text,
 *   breed text,
 *   bird_count integer,
 *   storage_capacity integer,
 *   created_at timestamp with time zone default now()
 * );
 * 
 * -- 2. Daily Operational Logs (Physical & Biological Synthesis)
 * create table daily_logs (
 *   id uuid default uuid_generate_v4() primary key,
 *   date date unique not null,
 *   eggs_produced integer default 0,
 *   eggs_sold integer default 0,
 *   eggs_broken integer default 0,
 *   eggs_expired integer default 0,
 *   eggs_returned integer default 0,
 *   egg_price numeric(10, 2),
 *   feed_consumed numeric(10, 2),
 *   mortality integer default 0,
 *   temp_avg numeric(4, 1),
 *   humidity_avg numeric(4, 1),
 *   immunity_score integer default 85,
 *   wholesale_price numeric(10, 2),
 *   created_at timestamp with time zone default now()
 * );
 */
function checkStatus() {
  if (!supabaseUrl || !supabaseKey) {
    console.error("PURAIR BACKEND ERROR: Missing Supabase credentials in .env");
  }
}

checkStatus();
