export type ProjectStatus = 'draft' | 'published' | 'archived';

export type MediaType = 'photo' | 'render' | 'drawing' | 'other';

export interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category: string;
  location: string | null;
  year: number | string | null;
  status: ProjectStatus;
  cover_image_path: string | null;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string | null;
  published_at: string | null;
}

export interface ProjectMediaRow {
  id: string;
  project_id: string;
  storage_path: string;
  media_type: MediaType;
  alt_text: string | null;
  caption: string | null;
  display_order: number;
  created_at: string;
}

export interface AdminUserRow {
  id?: string;
  user_id?: string;
  email?: string;
  role?: string;
  [key: string]: unknown;
}

export type EnquiryStatus = 'new' | 'contacted' | 'in_progress' | 'completed';

export interface ContactEnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  project_type: string | null;
  location: string | null;
  budget: string | null;
  message: string;
  status: EnquiryStatus;
  created_at: string;
}

export type NewsletterStatus = 'subscribed' | 'unsubscribed';

export interface NewsletterSubscriberRow {
  id: string;
  email: string;
  status: NewsletterStatus;
  created_at: string;
}

export interface PublicMediaItem {
  id: string;
  storagePath: string;
  url: string;
  mediaType: MediaType;
  altText: string;
  caption: string;
  displayOrder: number;
}

export interface PublicProject {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  location: string;
  year: string;
  status: ProjectStatus;
  coverImagePath: string | null;
  coverImageUrl: string;
  coverAltText: string;
  isFeatured: boolean;
  displayOrder: number;
  isDemo: boolean;
  media: PublicMediaItem[];
}
