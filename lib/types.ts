export interface SiteSettings {
  id: number;
  site_title: string;
  about_text: string;
  mission_text: string;
  vision_text: string;
  whatsapp_number: string;
  instagram_username: string;
  address_text: string;
}

export interface HeroSlide {
  id: string;
  image_url: string;
  caption: string;
  created_at?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  images: string[];
  status?: 'devam' | 'bitti';
  created_at?: string;
}

export const EMPTY_SETTINGS: SiteSettings = {
  id: 1,
  site_title: 'ETİC',
  about_text: '',
  mission_text: '',
  vision_text: '',
  whatsapp_number: '',
  instagram_username: '',
  address_text: '',
};
