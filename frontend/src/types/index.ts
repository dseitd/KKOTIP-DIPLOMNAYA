export interface User {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'BRAND_OWNER' | 'ADMIN';
  avatar?: string;
  isVerified: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  isVerified: boolean;
  isActive?: boolean;
  socialLinks?: Record<string, string>;
  products?: Product[];
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  brandDescription?: string;
  price: number;
  comparePrice?: number;
  images: string[];
  videos: string[];
  sizes: string[];
  color?: string; // HEX цвет
  colorName?: string; // Название цвета
  variantGroupId?: string; // ID группы вариантов
  category?: string;
  tags: string[];
  stock: number;
  sizeStocks?: Record<string, number>;
  totalEdition?: number;
  isLimited: boolean;
  isFeatured: boolean;
  brandId: string;
  brand?: Brand;
  variants?: Product[]; // Другие цветовые варианты
  averageRating?: number | null;
  reviewCount?: number;
  sizeChartData?: { headers: string[]; rows: Array<{ size: string; values: string[] }> } | null;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
  product: Product & { brand: Pick<Brand, 'id' | 'slug' | 'name' | 'isVerified'> };
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment?: string;
  isApproved: boolean;
  createdAt: string;
  user: { id: string; name: string; avatar?: string };
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
  product: Product & { brand: Pick<Brand, 'slug' | 'name'> };
}

export interface Order {
  id: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  contactEmail: string;
  contactPhone?: string;
  createdAt: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
  product: Product;
}

export interface ShippingAddress {
  recipientName?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  label?: string;
  recipientName?: string;
  contactPhone?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryMethod = 'CDEK' | 'RUSSIAN_POST';

export interface PageSection {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children?: PageSection[];
}

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  sections: PageSection[];
  theme?: Record<string, unknown>;
  isPublished: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}
