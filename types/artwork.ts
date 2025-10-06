export interface Artwork {
  id: string;
  title: {
    fr: string;
    en: string;
    wo: string;
  };
  description: {
    fr: string;
    en: string;
    wo: string;
  };
  shortDescription: {
    fr: string;
    en: string;
    wo: string;
  };
  culture: string;
  period: string;
  origin: string;
  materials: string[];
  dimensions: {
    height: number;
    width: number;
    depth?: number;
    unit: 'cm' | 'm';
  };
  imageUrl: string;
  audioUrl?: {
    fr?: string;
    en?: string;
    wo?: string;
  };
  videoUrl?: string;
  qrCode: string;
  category: string;
  historicalContext: {
    fr: string;
    en: string;
    wo: string;
  };
  culturalSignificance: {
    fr: string;
    en: string;
    wo: string;
  };
  tags: string[];
  featured?: boolean;
}

export interface ArtworkCategory {
  id: string;
  name: {
    fr: string;
    en: string;
    wo: string;
  };
  description: {
    fr: string;
    en: string;
    wo: string;
  };
}