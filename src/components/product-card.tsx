"use client";
import Image from 'next/image';
import Link from 'next/link';

import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, ImageIcon } from 'lucide-react';
import AddToWishlistButton from './add-to-wishlist-button';

// The mock data is inconsistent with the Product type. This props interface handles both.
interface ProductCardProps {
  product: Product & { name?: { en: string; es: string }; currency?: string };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { locale, t } = useLanguage();

  const productTitle = product.title?.[locale] ?? product.name?.[locale] ?? 'Untitled Product';
  const currency = product.currency ?? 'USD';

  const placeholder = product.imageId ? PlaceHolderImages.find((img) => img.id === product.imageId) : undefined;
  const imageUrl = product.images?.[0] ?? placeholder?.imageUrl;

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <Link href={`/product/${product.id}`} className="flex-grow">
        <CardHeader className="p-0">
          <div className="aspect-[3/4] w-full bg-muted flex items-center justify-center">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={productTitle}
                width={600}
                height={800}
                className="object-cover w-full h-full"
                data-ai-hint={placeholder?.imageHint}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
          <CardTitle className="text-lg font-semibold tracking-tight">{productTitle}</CardTitle>
        </CardContent>
      </Link>
      <CardFooter className="p-4 flex items-center justify-between">
        <p className="text-xl font-bold text-primary">
          {product.price.toLocaleString(locale, { style: 'currency', currency: currency })}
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
