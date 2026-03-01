'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/hooks/use-cart';
import { useFirestore } from '@/firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, ShoppingCart, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function CartPage() {
    const { locale } = useLanguage();
    const { cartItems, loading, subtotal } = useCart();
    const firestore = useFirestore();
    const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);

    const handleQuantityChange = async (itemId: string, newQuantity: number) => {
        if (!firestore || newQuantity < 1) return;
        setUpdatingItemId(itemId);
        const itemRef = doc(firestore, 'users', cartItems[0].userId, 'cart', itemId);
        try {
            await updateDoc(itemRef, { quantity: newQuantity });
        } catch (error) {
            console.error("Error updating quantity:", error);
        } finally {
            setUpdatingItemId(null);
        }
    };

    const handleRemoveItem = async (itemId: string) => {
        if (!firestore) return;
        setUpdatingItemId(itemId);
        const itemRef = doc(firestore, 'users', cartItems[0].userId, 'cart', itemId);
        try {
            await deleteDoc(itemRef);
        } catch (error) {
            console.error("Error removing item:", error);
        } finally {
            setUpdatingItemId(null);
        }
    };
    
    if (loading) {
        return (
             <div className="container mx-auto px-4 py-8">
                <Skeleton className="h-10 w-48 mb-8" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                    <div className="lg:col-span-1">
                        <Skeleton className="h-48 w-full" />
                    </div>
                </div>
            </div>
        )
    }

    if (cartItems.length === 0) {
        return (
             <div className="container mx-auto px-4 py-8 text-center">
                <ShoppingCart className="mx-auto h-24 w-24 text-muted-foreground" />
                <h1 className="mt-6 text-3xl font-bold">Your cart is empty</h1>
                <p className="mt-2 text-muted-foreground">Looks like you haven't added anything to your cart yet.</p>
                <Button asChild className="mt-6">
                    <Link href="/">Start Shopping</Link>
                </Button>
            </div>
        )
    }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-headline mb-8">
        Your Cart
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <Card key={item.id} className="flex items-center p-4 gap-4">
               <div className="relative h-24 w-24 rounded-md overflow-hidden">
                 <Image src={item.image} alt={item.title[locale]} fill className="object-cover" />
               </div>
               <div className="flex-grow">
                 <Link href={`/product/${item.productId}`} className="font-semibold hover:underline">
                    {item.title[locale]}
                 </Link>
                 <p className="text-sm text-muted-foreground">
                    {item.size && `Size: ${item.size}`}{item.size && item.color && ', '}{item.color && `Color: ${item.color}`}
                 </p>
                 <p className="font-bold mt-1">
                    {item.price.toLocaleString(locale, { style: 'currency', currency: 'USD' })}
                 </p>
               </div>
               <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(item.id, item.quantity - 1)} disabled={updatingItemId === item.id}>-</Button>
                        <span className="w-10 text-center">{updatingItemId === item.id ? <Loader2 className="h-4 w-4 animate-spin mx-auto"/> : item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(item.id, item.quantity + 1)} disabled={updatingItemId === item.id}>+</Button>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)} disabled={updatingItemId === item.id}>
                        <Trash2 className="h-5 w-5 text-muted-foreground hover:text-destructive" />
                    </Button>
               </div>
            </Card>
          ))}
        </div>
        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{subtotal.toLocaleString(locale, { style: 'currency', currency: 'USD' })}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                        <span>Shipping</span>
                        <span>Calculated at checkout</span>
                    </div>
                     <div className="flex justify-between text-muted-foreground">
                        <span>Taxes</span>
                        <span>Calculated at checkout</span>
                    </div>
                    <Separator />
                     <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>{subtotal.toLocaleString(locale, { style: 'currency', currency: 'USD' })}</span>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" size="lg">Proceed to Checkout</Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}
