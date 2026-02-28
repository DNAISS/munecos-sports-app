import type { Product, Category } from './types';

const mockProducts: Product[] = [
  {
    id: '1',
    name: { en: 'Pro Runner 2000', es: 'Corredor Pro 2000' },
    description: {
      en: 'High-performance running shoes with advanced cushioning.',
      es: 'Zapatillas de running de alto rendimiento con amortiguación avanzada.',
    },
    price: 120.0,
    currency: 'USD',
    imageId: 'product-1',
    category: 'footwear',
  },
  {
    id: '2',
    name: { en: 'Dunk Master Jersey', es: 'Camiseta Dunk Master' },
    description: {
      en: 'Breathable basketball jersey, stay cool on the court.',
      es: 'Camiseta de baloncesto transpirable, mantente fresco en la cancha.',
    },
    price: 75.5,
    currency: 'USD',
    imageId: 'product-2',
    category: 'apparel',
  },
  {
    id: '3',
    name: { en: 'Champion League Ball', es: 'Balón Liga de Campeones' },
    description: {
      en: 'Official match ball for professional soccer.',
      es: 'Balón oficial para partidos de fútbol profesional.',
    },
    price: 99.99,
    currency: 'USD',
    imageId: 'product-3',
    category: 'equipment',
  },
  {
    id: '4',
    name: { en: 'Adventure Backpack', es: 'Mochila de Aventura' },
    description: {
      en: 'Durable and spacious backpack for all your gear.',
      es: 'Mochila duradera y espaciosa para todo tu equipamiento.',
    },
    price: 85.0,
    currency: 'USD',
    imageId: 'product-4',
    category: 'accessories',
  },
  {
    id: '5',
    name: { en: 'Grand Slam Racket', es: 'Raqueta Grand Slam' },
    description: {
      en: 'Lightweight and powerful tennis racket for all skill levels.',
      es: 'Raqueta de tenis ligera y potente para todos los niveles.',
    },
    price: 150.0,
    currency: 'USD',
    imageId: 'product-5',
    category: 'equipment',
  },
  {
    id: '6',
    name: { en: 'Home Run Cap', es: 'Gorra Home Run' },
    description: {
      en: 'Stylish and comfortable cap for everyday wear.',
      es: 'Gorra elegante y cómoda para el uso diario.',
    },
    price: 25.0,
    currency: 'USD',
    imageId: 'product-6',
    category: 'accessories',
  },
  {
    id: '7',
    name: { en: 'Zen Yoga Pants', es: 'Pantalones de Yoga Zen' },
    description: {
      en: 'Flexible and soft pants for your yoga practice.',
      es: 'Pantalones flexibles y suaves para tu práctica de yoga.',
    },
    price: 60.0,
    currency: 'USD',
    imageId: 'product-7',
    category: 'apparel',
  },
    {
    id: '8',
    name: { en: 'Chrono Sport Watch', es: 'Reloj Deportivo Crono' },
    description: {
      en: 'Water-resistant digital watch with GPS and heart rate monitor.',
      es: 'Reloj digital resistente al agua con GPS y monitor de frecuencia cardíaca.',
    },
    price: 250.0,
    currency: 'USD',
    imageId: 'product-8',
    category: 'accessories',
  },
];

const mockCategories: Category[] = [
  { id: 'footwear', name: { en: 'Footwear', es: 'Calzado' } },
  { id: 'apparel', name: { en: 'Apparel', es: 'Ropa' } },
  { id: 'equipment', name: { en: 'Equipment', es: 'Equipamiento' } },
  { id: 'accessories', name: { en: 'Accessories', es: 'Accesorios' } },
];

export const getProducts = () => mockProducts;
export const getProductById = (id: string) => mockProducts.find(p => p.id === id);
export const getCategories = () => mockCategories;
