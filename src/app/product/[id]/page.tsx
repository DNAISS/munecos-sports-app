'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import Image from 'next/image';
import { useFirestore, useUser } from '@/firebase';
import { doc, onSnapshot, collection, query, where, limit, getDocs, runTransaction, serverTimestamp } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { useLanguage } from '@/hooks/use-language';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import ProductGrid from '@/components/product-grid';
import { Separator } from '@/components/ui/separator';
import AddToWishlistButton from '@/components/add-to-wishlist-button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  
  const [selectedSize, setSelectedSize] = useState<string | undefined>();
  const [selectedColor, setSelectedColor] = useState<string | undefined>();

  useEffect(() => {
    if (!firestore || !params.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const productRef = doc(firestore, 'products', params.id as string);

    const unsubscribe = onSnapshot(productRef, (docSnap) => {
      if (docSnap.exists()) {
        const productData = { id: docSnap.id, ...docSnap.data() } as Product;
        setProduct(productData);
        // Pre-select first option if available
        if (productData.sizes && productData.sizes.length > 0) {
            setSelectedSize(productData.sizes[0]);
        }
        if (productData.colors && productData.colors.length > 0) {
            setSelectedColor(productData.colors[0]);
        }
      } else {
        console.log('No such document!');
        setProduct(null);
        notFound();
      }
      setLoading(false);
    }, (error) => {
      const permissionError = new FirestorePermissionError({
        path: productRef.path,
        operation: 'get',
      });
      errorEmitter.emit('permission-error', permissionError);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, params.id]);

  useEffect(() => {
    if (!firestore || !product || !product.categoryId) {
        setRelatedProducts([]);
        return;
    };

    const fetchRelated = async () => {
      const productsRef = collection(firestore, 'products');
      const q = query(
        productsRef,
        where('categoryId', '==', product.categoryId),
        where('__name__', '!=', product.id), // Use __name__ to compare document IDs
        limit(4)
      );

      const querySnapshot = await getDocs(q);
      const fetchedProducts: Product[] = [];
      querySnapshot.forEach((doc) => {
        fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
      });
      setRelatedProducts(fetchedProducts);
    };

    fetchRelated();

  }, [firestore, product]);

  const handleAddToCart = async () => {
    if (!user) {
      router.push(`/login?redirect=/product/${product?.id}`);
      return;
    }
    if (!product || !firestore) return;
    
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
        toast({ variant: 'destructive', title: "Selection required", description: "Please select a size." });
        return;
    }
    if (product.colors && product.colors.length > 0 && !selectedColor) {
        toast({ variant: 'destructive', title: "Selection required", description: "Please select a color." });
        return;
    }

    setIsAddingToCart(true);

    try {
        await runTransaction(firestore, async (transaction) => {
            const cartRef = collection(firestore, `users/${user.uid}/cart`);
            
            let q = query(cartRef, where('productId', '==', product.id));
            if (selectedSize) {
                q = query(q, where('size', '==', selectedSize));
            }
            if (selectedColor) {
                q = query(q, where('color', '==', selectedColor));
            }
            
            const existingCartItems = await getDocs(q);

            if (existingCartItems.empty) {
                 // Add new item
                const newCartItemRef = doc(cartRef);
                transaction.set(newCartItemRef, {
                    userId: user.uid,
                    productId: product.id,
                    quantity: 1,
                    price: product.price,
                    title: product.title,
                    image: product.images[0] || '',
                    size: selectedSize,
                    color: selectedColor,
                    addedAt: serverTimestamp(),
                });
            } else {
                // Update quantity
                const itemDoc = existingCartItems.docs[0];
                const newQuantity = itemDoc.data().quantity + 1;
                transaction.update(itemDoc.ref, { quantity: newQuantity });
            }
        });
        
        toast({
            title: t('cart.added.title'),
            description: t('cart.added.description').replace('{productName}', product.title[locale]),
        });

    } catch (error) {
        console.error("Add to cart transaction failed: ", error);
        toast({ variant: 'destructive', title: t('error.title'), description: t('error.generic')});
    } finally {
        setIsAddingToCart(false);
    }
  };
  
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          <div>
            <Skeleton className="aspect-square w-full rounded-lg" />
          </div>
          <div className="flex flex-col space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/4" />
            <Separator className="my-6" />
            <Skeleton className="h-6 w-1/4 mb-2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-4">
                <Skeleton className="h-12 w-full md:w-48" />
                <Skeleton className="h-12 w-full md:w-48" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const hasMultipleImages = product.images && product.images.length > 1;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        <div>
            <Carousel className="w-full">
              <CarouselContent>
                {product.images && product.images.length > 0 ? (
                  product.images.map((img, index) => (
                    <CarouselItem key={index}>
                      <div className="aspect-square relative rounded-lg overflow-hidden border shadow-lg">
                        <Image
                          src={img}
                          alt={`${product.title[locale]} - image ${index + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                      </div>
                    </CarouselItem>
                  ))
                ) : (
                    <CarouselItem>
                        <div className="aspect-square relative rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                            <ShoppingCart className="h-24 w-24 text-muted-foreground" />
                        </div>
                    </CarouselItem>
                )}
              </CarouselContent>
              {hasMultipleImages && (
                  <>
                    <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10" />
                    <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10" />
                  </>
              )}
            </Carousel>
        </div>
        <div className="flex flex-col">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-headline">
              {product.title[locale]}
            </h1>
            <div className="flex items-baseline gap-4 mt-2">
                <p className="text-2xl font-bold text-primary">
                {product.price.toLocaleString(locale, { style: 'currency', currency: 'USD' })}
                </p>
                {product.compareAtPrice && (
                    <p className="text-lg font-medium text-muted-foreground line-through">
                    {product.compareAtPrice.toLocaleString(locale, { style: 'currency', currency: 'USD' })}
                    </p>
                )}
            </div>

            {!product.isAvailable && (
                <Badge variant="destructive" className="mt-4 w-fit">Unavailable</Badge>
            )}
            
            <Separator className="my-6" />

            <div>
                <h2 className="text-xl font-semibold font-headline">{t('product.description')}</h2>
                <p className="mt-2 text-muted-foreground whitespace-pre-wrap">{product.description[locale]}</p>
            </div>

            {product.sizes && product.sizes.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-sm font-medium text-muted-foreground">Sizes</h3>
                    <RadioGroup value={selectedSize} onValueChange={setSelectedSize} className="flex flex-wrap gap-2 mt-2">
                        {product.sizes.map(size => (
                           <Label key={size} htmlFor={`size-${size}`} className={`border rounded-md px-4 py-2 cursor-pointer ${selectedSize === size ? 'bg-primary text-primary-foreground border-primary' : 'bg-transparent'}`}>
                                <RadioGroupItem value={size} id={`size-${size}`} className="sr-only" />
                                {size}
                            </Label>
                        ))}
                    </RadioGroup>
                </div>
            )}

            {product.colors && product.colors.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-sm font-medium text-muted-foreground">Colors</h3>
                    <RadioGroup value={selectedColor} onValueChange={setSelectedColor} className="flex flex-wrap gap-2 mt-2">
                        {product.colors.map(color => (
                            <Label key={color} htmlFor={`color-${color}`} className={`border rounded-md px-4 py-2 cursor-pointer ${selectedColor === color ? 'bg-primary text-primary-foreground border-primary' : 'bg-transparent'}`}>
                                <RadioGroupItem value={color} id={`color-${color}`} className="sr-only" />
                                {color}
                            </Label>
                        ))}
                    </RadioGroup>
                </div>
            )}
            
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Button size="lg" className="w-full md:w-auto" onClick={handleAddToCart} disabled={!product.isAvailable || isAddingToCart}>
                <ShoppingCart className="mr-2 h-5 w-5" />
                {isAddingToCart ? "Adding..." : (product.isAvailable ? t('product.addToCart') : 'Unavailable')}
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
