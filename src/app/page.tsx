import ProductGrid from '@/components/product-grid';
import { getProducts } from '@/lib/mock-data';
import HomeHero from '@/components/home-hero';

export default function Home() {
  const products = getProducts();

  return (
    <div>
      <HomeHero />
      <div className="container mx-auto px-4 py-8">
        <h2 className="mb-8 text-center text-4xl font-extrabold tracking-tight text-primary lg:text-5xl font-headline">
          New Arrivals
        </h2>
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
