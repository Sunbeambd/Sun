export interface SiteSettings {
  companyName: string;
  tagline: string;
  shortProfile: string;
  aboutSummary: string;
  mission: string;
  vision: string;
  address: string;
  cityCountry: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  businessHours: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  logoUrl: string;
  socialLinks: {
    facebook: string;
    linkedin: string;
    youtube: string;
  };
  copyrightText: string;
  privacyPolicy: string;
  termsAndConditions: string;
  seoTitle: string;
  seoDescription: string;
  gaMeasurementId: string;
  gscVerificationCode: string;
}

export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl: string;
  active: boolean;
  order: number;
}

export interface MenuItem {
  id: string;
  label: string;
  href: string;
  order: number;
  visible: boolean;
  hasMegaMenu?: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  description: string;
  imageUrl: string;
  order: number;
}

export interface TechnicalSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  subcategoryId?: string;
  shortOverview: string;
  detailedDescription: string;
  mainImage: string;
  galleryImages: string[];
  features: string[];
  specs: TechnicalSpec[];
  applications: string[];
  benefits: string[];
  manufacturer: string;
  countryOfOrigin: string;
  brochureUrl: string;
  featured: boolean;
  status: 'published' | 'draft';
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  imageUrl: string;
  scopeItems: string[];
  order: number;
}

export interface BrandPartner {
  id: string;
  name: string;
  country: string;
  logoUrl: string;
  productCategories: string[];
  description: string;
  websiteUrl: string;
}

export type ClientSector =
  | 'Hospital'
  | 'Medical College'
  | 'Diagnostic Center'
  | 'Government Healthcare'
  | 'Private Healthcare'
  | 'Research Institution';

export interface ClientItem {
  id: string;
  name: string;
  sector: ClientSector;
  city: string;
  logoUrl: string;
  projectInfo: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  clientName: string;
  location: string;
  category: string;
  equipmentSupplied: string[];
  description: string;
  images: string[];
  completionDate: string;
}

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  publishDate: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  seoTitle: string;
  seoDescription: string;
}

export interface InquiryItem {
  id: string;
  type: 'general' | 'quotation' | 'service' | 'product';
  productId?: string;
  productName?: string;
  serviceName?: string;
  name: string;
  organization: string;
  phone: string;
  email: string;
  message: string;
  status: 'new' | 'reviewed' | 'quoted' | 'closed';
  createdAt: string;
}

export interface CMSData {
  settings: SiteSettings;
  banners: HeroBanner[];
  menus: MenuItem[];
  categories: ProductCategory[];
  products: Product[];
  services: ServiceItem[];
  brands: BrandPartner[];
  clients: ClientItem[];
  projects: ProjectItem[];
  news: NewsPost[];
  inquiries: InquiryItem[];
  updatedAt: string;
}

export type CollectionKey =
  | 'banners'
  | 'menus'
  | 'categories'
  | 'products'
  | 'services'
  | 'brands'
  | 'clients'
  | 'projects'
  | 'news';
