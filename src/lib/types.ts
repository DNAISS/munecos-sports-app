export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role?: 'admin' | 'customer';
}

export interface Product {
  id: string;
  name: {
    en: string;
    es: string;
  };
  description: {
    en: string;
    es: string;
  };
  price: number;
  currency: string;
  imageId: string;
  category: string;
}

export interface Category {
  id: string;
  name: {
    en: string;
    es: string;
  };
}

export interface Order {
  id: string;
  userId: string;
  items: {
    productId: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: any;
  createdAt: Date;
}
