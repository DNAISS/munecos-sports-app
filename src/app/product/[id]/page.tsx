'use client';

import { getProductById, getProducts } from '@/lib/mock-data';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useLanguage } from '@/hooks/use-language';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import ProductGrid from '@/components/product-grid';
import { Separator } from '@/components/ui/separator';
import { useUser } from '@/firebase';
import AddToWishlistButton from '@/components/add-to-wishlist-button';

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { user } = useUser();
  const { toast } = useToast();
  const product = getProductById(params.id);

  if (!product) {
    notFound();
  }

  const placeholder = PlaceHolderImages.find((img) => img.id === product.imageId);

  const relatedProducts = getProducts()
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!user) {
      router.push(`/login?redirect=/product/${product.id}`);
    } else {
      toast({
        title: t('cart.added.title'),
        description: t('cart.added.description').replace('{productName}', product.name[locale]),
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        <div>
          {placeholder && (
            <div className="aspect-square relative rounded-lg overflow-hidden border shadow-lg">
               <Image
                src={placeholder.imageUrl}
                alt={product.name[locale]}
                fill
                className="object-cover"
                data-ai-hint={placeholder.imageHint}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          )}
        </div>
        <div className="flex flex-col">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-headline">
              {product.name[locale]}
            </h1>
            <p className="mt-2 text-2xl font-bold text-primary">
              {product.price.toLocaleString(locale, { style: 'currency', currency: product.currency })}
            </p>
            
            <Separator className="my-6" />

            <div>
                <h2 className="text-xl font-semibold font-headline">{t('product.description')}</h2>
                <p className="mt-2 text-muted-foreground">{product.description[locale]}</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Button size="lg" className="w-full md:w-auto" onClick={handleAddToCart}>
                <ShoppingCart className="mr-2 h-5 w-5" />
                {t('product.addToCart')}
              </Button>
              <AddToWishlistButton productId={product.id} variant="button" />
            </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
         <div className="mt-16 md:mt-24">
            <h2 className="mb-8 text-center text-4xl font-extrabold tracking-tight text-primary lg:text-5xl font-headline">
              {t('product.relatedProducts')}
            </h2>
            <ProductGrid products={relatedProducts} />
          </div>
      )}
    </div>
  );
}
