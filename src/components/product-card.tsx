"use client";
import Image from 'next/image';
import Link from 'next/link';

import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';
import AddToWishlistButton from './add-to-wishlist-button';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { locale, t } = useLanguage();
  const placeholder = PlaceHolderImages.find((img) => img.id === product.imageId);

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <Link href={`/product/${product.id}`} className="flex-grow">
        <CardHeader className="p-0">
          {placeholder && (
            <div className="aspect-w-3 aspect-h-4">
              <Image
                src={placeholder.imageUrl}
                alt={product.name[locale]}
                width={600}
                height={800}
                className="object-cover"
                data-ai-hint={placeholder.imageHint}
              />
            </div>
          )}
        </CardHeader>
        <CardContent className="p-4 flex-grow">
          <CardTitle className="text-lg font-semibold tracking-tight">{product.name[locale]}</CardTitle>
        </CardContent>
      </Link>
      <CardFooter className="p-4 flex items-center justify-between">
        <p className="text-xl font-bold text-primary">
          {product.price.toLocaleString(locale, { style: 'currency', currency: product.currency })}
        </p>
        <div className="flex gap-2">
          <AddToWishlistButton productId={product.id} />
          <Button size="icon" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
            <ShoppingCart className="h-5 w-5" />
            <span className="sr-only">{t('product.addToCart')}</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
