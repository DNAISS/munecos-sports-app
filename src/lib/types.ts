import type { User as FirebaseUser } from 'firebase/auth';

// Extending the base Firebase user with our custom fields
export interface User extends Partial<FirebaseUser> {
  uid: string;
  email: string | null;
  role?: 'client' | 'admin';
  firstName?: string;
  lastName?: string;
  displayName?: string | null;
  phone?: string;
  photoURL?: string | null;
  defaultAddressId?: string;
  createdAt?: any; // Should be a Timestamp
}

export interface Address {
  id?: string;
  userId: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Category {
  id: string;
  name: {
    en: string;
    es: string;
  };
  imageUrl?: string;
  isActive: boolean;
}

export interface Product {
  id: string;
  title: {
    en: string;
    es: string;
  };
  description: {
    en: string;
    es: string;
  };
  price: number;
  compareAtPrice?: number;
  images: string[]; // URLs from Firebase Storage
  imageId: string; // From placeholder-images
  categoryId: string;
  sizes?: string[];
  colors?: string[];
  isAvailable: boolean;
  createdAt: any; // Should be a Timestamp
}

export interface Order {
  id?: string;
  userId: string;
  items: {
    productId: string;
    quantity: number;
    price: number;
    size?: string;
    title: { en: string; es: string }; // Denormalized for display
  }[];
  totalAmount: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  shippingAddress: Address;
  stripeSessionId?: string;
  createdAt: any; // Should be a Timestamp
}

export interface Wishlist {
  id: string;
  userId: string;
  name: string;
  createdAt: any; // Should be a Timestamp
}

export interface WishlistItem {
  productId: string; // Corresponds to the document ID in the items subcollection
  addedAt: any; // Should be a Timestamp
  product?: Product; // Optional: denormalized product data for UI
}

export interface CartItem {
  id: string; // Document ID from the cart subcollection
  userId: string;
  productId: string;
  quantity: number;
  price: number;
  title: { en: string; es: string };
  image: string;
  size?: string;
  color?: string;
  addedAt: any; // Timestamp
}
