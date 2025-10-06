import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types pour la base de données
export interface Artwork {
  id: string;
  qr_code: string;
  category: string;
  culture: string;
  period: string;
  origin: string;
  materials: string[];
  dimensions: {
    height: number;
    width: number;
    depth?: number;
    unit: string;
  };
  title_fr: string;
  title_en: string;
  title_wo: string;
  short_description_fr: string;
  short_description_en: string;
  short_description_wo: string;
  description_fr: string;
  description_en: string;
  description_wo: string;
  historical_context_fr: string;
  historical_context_en: string;
  historical_context_wo: string;
  cultural_significance_fr: string;
  cultural_significance_en: string;
  cultural_significance_wo: string;
  image_url: string;
  audio_url_fr?: string;
  audio_url_en?: string;
  audio_url_wo?: string;
  video_url?: string;
  tags: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
}
