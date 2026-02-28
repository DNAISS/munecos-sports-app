import type { Product } from '@/lib/types';
import ProductCard from './product-card';

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  return (
    <div
      className="gap-6"
      style={{
        columnCount: 1,
      }}
    >
      <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
        {products.map((product) => (
           <div key={product.id} className="break-inside-avoid">
             <ProductCard product={product} />
           </div>
        ))}
      </div>
    </div>
  );
}
