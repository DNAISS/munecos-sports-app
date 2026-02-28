'use client';

import ProductGrid from '@/components/product-grid';
import { getProducts } from '@/lib/mock-data';
import HomeHero from '@/components/home-hero';
import { useLanguage } from '@/hooks/use-language';

export default function Home() {
  const products = getProducts();
  const { t } = useLanguage();

  return (
    <div>
      <HomeHero />
      <div className="container mx-auto px-4 py-8">
        <h2 className="mb-8 text-center text-4xl font-extrabold tracking-tight text-primary lg:text-5xl font-headline">
          {t('home.newArrivals')}
        </h2>
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
