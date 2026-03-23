export interface Product {
  id: string;
  name: string; // Mapped from 'title' in Firestore
  price: number;
  category: string;
  image: string;
  description?: string; // Mapped from 'detail' in Firestore
  unit?: string;
  status?: 'In Stock' | 'Sold Out';
}

export interface CartItem extends Product {
  quantity: number;
}

export enum Category {
  COFFEE = 'กาแฟ',
  BAKERY = 'เบเกอรี่',
  DESSERT = 'ของหวาน'
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}